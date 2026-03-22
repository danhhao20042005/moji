import bcrypt from 'bcrypt'
import User from '../models/user.js'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import session from '../models/session.js'

const ACCESS_TOKEN_TTL = '30m'
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000 //14 ngày

export const signUp = async (req, res) => {
    try {
        const { username, password, email, firstName, lastName } = req.body
        if (!username || !password || !email || !firstName || !lastName) {
            return res.status(400).json({ message: 'All fields are required' })
        }
        //check if the user already exists
        const duplicate = await User.findOne({username})
        if (duplicate) {
            return res.status(409).json({ message: 'Username already exists' })
        }
        
        //hash the password
        const hashedPassword = await bcrypt.hash(password, 10)
         //salt = 10, bcrypt trộn muối với pass sau đó mới tiến hành mã hoá, 
         // 10 ở đây tức là brypt sẽ thực hiện tính toán 2^10 lần để tạo ra hash,
         //  càng cao thì càng an toàn nhưng cũng tốn thời gian hơn,
         //  dó đó nếu 2 người đều có chung mật khẩu nhưng hash tạo ra sẽ khác nhau do có muối được trộn vào,
         //  điều này giúp tăng cường bảo mật và chống lại các cuộc tấn công bằng cách sử dụng bảng băm trước (rainbow table attacks)

         //create the user
         await User.create({
            username,
            hashedPassword,
            email,
            displayName: `${firstName} ${lastName}`
         })
         return res.sendStatus(204)
     } catch (error) {
        console.log('Error:', error)
        return res.status(500).json({ message: 'Internal server error' })
    }
}

export const signIn = async (req, res) => {
    try {
    //lấy username và password từ request body
    const { username, password } = req.body
    //kiểm tra nếu thiếu username hoặc password thì trả về lỗi
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' })
    }
    //so sánh username với database để tìm user
    const user = await User.findOne({ username })
    if(!user) {
        return res.status(401).json({ message: 'Invalid username or password' })
    }
    //so sánh password với hashedPassword trong database
    const correctPassword = await bcrypt.compare(password, user.hashedPassword)
    if (!correctPassword) {
        return res.status(401).json({ message: 'Invalid username or password' })
    }
    //nếu đúng tạo access token và trả về cho client
    const accessToken = jwt.sign(
        { userId: user._id },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: ACCESS_TOKEN_TTL }
    )
    //tạo refresh token và lưu vào database
    const refreshToken = crypto.randomBytes(64).toString('hex')

    //tạo session mới trong database
    await session.create({
        userId: user._id,
        refreshToken,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL)
    })

    //trả về refresh token về cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true, //chỉ cho phép truy cập cookie từ server, không cho phép truy cập từ client (javascript)
        secure: true, //chỉ gửi cookie qua kết nối HTTPS, nếu sử dụng HTTP sẽ không gửi cookie này
        sameSite: 'none', //cho phép gửi cookie trong các yêu cầu cross-site, cần thiết khi frontend và backend ở domain khác nhau
        maxAge: REFRESH_TOKEN_TTL
    })

    //trả về access token cho client
    return res.status(200).json({message: 'Sign in successful', accessToken })

    } catch (error) {
        console.log('Error:', error)
        return res.status(500).json({ message: 'Internal server error' })
    }
}

export const signOut = async (req, res) => {
    try {
        //lấy refresh token từ cookie
        const refreshToken = req.cookies?.refreshToken
        if (refreshToken) {
            //xóa session khỏi database
            await session.deleteOne({ refreshToken })
            //xóa cookie refresh token
            res.clearCookie('refreshToken')
        }
        return res.sendStatus(204)
    } catch (error) {
        console.log('Error:', error)
        return res.status(500).json({ message: 'Internal server error' })
    }
}