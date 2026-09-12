import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/AsyncHandler.js";
import User from "../models/user.model.js";


const verifyJWT = asyncHandler(async (req, res, next) => {

    const token = req.cookies?.accessToken
        || req.headers?.authorization
            ?.replace("Bearer ", "");
    if (!token) throw new ApiError(401, "Unauthorized - Please login!");

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded._id).select("-password -refreshToken");
    if (!user) throw new ApiError(401, "Invalid Token");

    req.user = user;
    next();
});


const isOrganizer = asyncHandler(async (req, res, next) => {
    if (req.user.role !== "organizer") {
        throw new ApiError(403, "You don't have permission")
    }

    next()
})

export { verifyJWT, isOrganizer }
