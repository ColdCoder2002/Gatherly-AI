import ApiError from '../utils/ApiError.js';


const errorMiddleware = (err, req, res, next) => {
    const statusCode = err instanceof ApiError ? err.statusCode : 500
    const message = err instanceof ApiError ? err.message : "Internal Server Error"
    
    res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        ...(process.env.NODE_ENV === "development" && {stack: err.stack})
    })
}

export default errorMiddleware