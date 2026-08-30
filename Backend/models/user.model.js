import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { lowercase, minLength } from "zod";


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        maxlength: [50, "Name too long"],
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minLength:[8, "Password must be at least 8 characters"],
    },
    role: {
        type: String,
        enum: ["attendee", "organizer", "admin"],
        default: "attendee",
    },
    avatar: {
        type: String,
        default: "",
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    verificationToken: {
        type: String,
    },
    resetPasswordToken: {
        type:String,
    },
    resetPasswordExpiry: {
        type:Date,
    },
    refreshToken: {
        type: String,
    },
}, {timestamps:true})


userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next()
    this.password = await bcrypt.hash(this.password, 10)
})


userSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password)
}


const User = mongoose.model("User", userSchema)

export default User