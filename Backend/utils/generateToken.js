import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// Tokens are stored hashed: a leaked database cannot be used to hijack sessions
// or reset passwords.
export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const generateTokens = async (userId) => {
    const accessToken = jwt.sign(
        { _id: userId },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
    )

    // jwtid keeps two tokens issued within the same second distinct, which
    // refresh token rotation depends on.
    const refreshToken = jwt.sign(
        { _id: userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY, jwtid: crypto.randomUUID() }
    )

    await User.findByIdAndUpdate(userId, { refreshToken: hashToken(refreshToken) })

    return { accessToken, refreshToken }
}

export default generateTokens
