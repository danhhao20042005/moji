import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
        index: true
    },
    refreshToken: {
        type: String,
        required: true,
        unique: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
},    
    {
        timestamps: true //mongoose will automatically add createdAt and updatedAt fields
    }
)

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }) //auto delete expired sessions

export default mongoose.model('session', sessionSchema)