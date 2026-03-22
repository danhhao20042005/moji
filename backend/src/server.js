import express from 'express'
import dotenv from 'dotenv'
import { connectDB } from './lib/db.js'
import authRoute from './routes/authRoute.js'
import cookieParser from 'cookie-parser'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5001

//middleware
app.use(express.json())
app.use(cookieParser)

//public route
app.use('/api/auth', authRoute)

//private route
connectDB().then(() => {
    app.listen(PORT,() => {
        console.log(`server start in port ${PORT}`)
    })  
})
