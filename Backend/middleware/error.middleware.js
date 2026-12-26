import multer from "multer";
import ApiError from "../utils/ApiError.js";

// Translates known library errors into the ApiError shape so the client always
// receives a meaningful status code instead of a generic 500.
const normalizeError = (err) => {
    if (err instanceof ApiError) return err

    // An expired access token must be a 401: the frontend relies on that status
    // to trigger the silent refresh flow.
    if (err.name === "TokenExpiredError") return new ApiError(401, "Session expired")
    if (err.name === "JsonWebTokenError") return new ApiError(401, "Invalid token")

    if (err.name === "CastError") return new ApiError(400, `Invalid ${err.path}`)
    if (err.name === "ValidationError") {
        return new ApiError(400, Object.values(err.errors).map((e) => e.message).join(", "))
    }
    if (err.code === 11000) {
        return new ApiError(409, `${Object.keys(err.keyValue || {}).join(", ")} already exists`)
    }

    if (err instanceof multer.MulterError) {
        return new ApiError(400, err.code === "LIMIT_FILE_SIZE" ? "Image must be smaller than 4 MB" : err.message)
    }

    // Body-parser errors (malformed JSON, payload too large) carry their own status.
    if (err.expose && err.status >= 400 && err.status < 500) return new ApiError(err.status, err.message)

    return null
}

const errorMiddleware = (err, req, res, next) => {
    // A streaming response has already sent its headers; let Express close it.
    if (res.headersSent) return next(err)

    const known = normalizeError(err)
    if (!known) console.error(err)

    const statusCode = known?.statusCode ?? 500

    res.status(statusCode).json({
        success: false,
        statusCode,
        message: known?.message ?? "Internal Server Error",
        ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    })
}

export default errorMiddleware
