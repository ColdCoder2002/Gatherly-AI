// Serverless entry point for Vercel. Always-on hosts start Backend/server.js instead,
// which also runs Socket.io, the email worker and the cron jobs.
import app from "../Backend/app.js";
import connectDB from "../Backend/config/db.js";

// Warm invocations reuse this promise, so one instance opens one connection.
let connection = null

export default async function handler(req, res) {
    try {
        connection ??= connectDB()
        await connection
    } catch (error) {
        // Forget the failure, so the next request tries to connect again.
        connection = null
        console.error(`Database connection failed: ${error.message}`)

        res.statusCode = 503
        res.setHeader("Content-Type", "application/json")
        return res.end(JSON.stringify({
            success: false,
            statusCode: 503,
            message: "The service is temporarily unavailable. Please try again soon",
        }))
    }
    return app(req, res)
}
