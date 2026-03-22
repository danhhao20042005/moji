import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    hashedPassword: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    displayName: {
        type: String,
        required: true
    },
    avatarUrl: {
        type: String, //link to the avatar image
    },   
    avatarId: {
        type: String, //cloudinary public_id for the avatar image => delete the image 
    },
    bio: {
        type: String,
        maxlength: 500 // limit the bio to 500 characters
    },
    phone: {
        type: String,
        sparse: true, // allow null values but not same value
    }
}, {
    timestamps: true //mongoose will automatically add createdAt and updatedAt fields    
});

const User = mongoose.model('User', userSchema);

export default User;
