import mongoose from "mongoose";
import bcrypt from "bcrypt";

// Fields that must never leave the server.
const PRIVATE_FIELDS = [
    "password",
    "refreshToken",
    "verificationToken",
    "verificationTokenExpiry",
    "resetPasswordToken",
    "resetPasswordExpiry",
    "__v",
]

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
        minLength: [8, "Password must be at least 8 characters"],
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
    verificationToken: String,
    verificationTokenExpiry: Date,
    resetPasswordToken: String,
    resetPasswordExpiry: Date,
    refreshToken: String,
}, {
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            PRIVATE_FIELDS.forEach((field) => delete ret[field])
            return ret
        },
    },
})


userSchema.pre("save", async function () {
    if (!this.isModified("password")) return
    this.password = await bcrypt.hash(this.password, 10)
})


userSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password)
}


const User = mongoose.model("User", userSchema)

export default User
