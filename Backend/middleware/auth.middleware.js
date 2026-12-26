import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/AsyncHandler.js";
import User from "../models/user.model.js";

const readToken = (req) =>
    req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "");

const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = readToken(req);
    if (!token) throw new ApiError(401, "Unauthorized - Please login!");

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded._id).select("-password -refreshToken");
    if (!user) throw new ApiError(401, "Invalid Token");

    req.user = user;
    next();
});

// Attaches req.user when a valid token is present but never blocks the request.
// Used on public routes that show extra data to the owner (e.g. draft events).
const optionalAuth = asyncHandler(async (req, res, next) => {
    try {
        const token = readToken(req);
        if (token) {
            const { _id } = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
            req.user = await User.findById(_id).select("-password -refreshToken");
        }
    } catch {
        req.user = undefined;
    }
    next();
});

const requireRole = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
        return next(new ApiError(403, "You don't have permission"))
    }
    next()
}

// Admins can do everything an organizer can.
const isOrganizer = requireRole("organizer", "admin");
const isAdmin = requireRole("admin");

export { verifyJWT, optionalAuth, isOrganizer, isAdmin }
