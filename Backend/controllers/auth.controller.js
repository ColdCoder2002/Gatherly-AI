import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import generateTokens from "../utils/generateToken.js";



const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
}


const register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    const existUser = await User.findOne({ email });
    if (existUser) throw new ApiError(400, "Email Already Exist");

    const user = await User.create({ name, email, password, role });

    const { accessToken, refreshToken } = await generateTokens(user._id);

    const loggedIn = await User.findById(user._id).select("-password -refreshToken");

    res
        .status(201)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(201, { user: loggedIn }, "Registered successfully"))


})


const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) throw new ApiError(404, "User Not Found!");

    const isPassword = await user.comparePassword(password);
    if (!isPassword) throw new ApiError(401, "Invalid credentials");

    const { accessToken, refreshToken } = await generateTokens(user._id);

    const loggedIn = await User.findById(user._id).select("-password -refreshToken")

    res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(200, { data: loggedIn }, "Login sccessful!"))
})


const logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, 
        {$unset: {refreshToken: 1}},
    )

    res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, {}, "Logged out Successfully!"))
})


const refreshToken = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) throw new ApiError(401, "Unauthorized, Please login!")
    
    const decode = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET)

    const user = await User.findById(decode._id);
    if (!user) throw new ApiError(401, "Invalid Token")
    if (user.refreshToken !== token) throw ApiError(401, "Token mismatch")
    
    const { accessToken, refreshToken: newRefreshToken } = await generateTokens(user._id);

    res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", newRefreshToken, cookieOptions)
        .json(new ApiResponse(200, {}, "refreshed"))
})


export { register, login, logout, refreshToken }