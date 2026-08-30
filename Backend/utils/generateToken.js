import jwt from "jsonwebtoken";
import User from "../models/user.model.js";


const generateTokens = async (userId) => {
    const accessToken = jwt.sign(
        { _id: userId },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn: process.env.ACCESS_TOKEN_EXPIRY}
    )

    const refreshToken = jwt.sign(
        { _id: userId },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn: process.env.REFRESH_TOKEN_EXPIRY}
    )

    await User.findByIdAndUpdate(userId, { refreshToken })
    
    return {accessToken, refreshToken}
}

export default generateTokens