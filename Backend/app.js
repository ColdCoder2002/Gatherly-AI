import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import passport from "./config/passport.js";
import { createQueueBoard, emailQueue, QUEUE_BOARD_PATH } from "./config/bull.js";
import { isAdmin, verifyJWT } from "./middleware/auth.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";
import authRouter from "./routes/auth.routes.js";
import eventRouter from "./routes/event.routes.js";
import ticketTypeRouter from "./routes/ticketType.routes.js";
import orderRouter from "./routes/order.routes.js";
import paymentRouter from "./routes/payment.routes.js";
import checkinRouter from "./routes/checkin.routes.js";
import analyticsRouter from "./routes/analytics.routes.js";
import notificationRouter from "./routes/notification.routes.js";
import subscriptionRouter from "./routes/subscription.routes.js";
import cronRouter from "./routes/cron.routes.js";
import ApiError from "./utils/ApiError.js";

const app = express();

// The app runs behind one hosting proxy; trust it so rate limiting sees the real client IP.
app.set("trust proxy", 1)

app.use(helmet())

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))

const createLimiter = (limit) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests, please try again later"
    }
})
app.use(createLimiter(1000))

// Credential endpoints get a much tighter limit to slow down brute-force attempts.
app.use(
    ["/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/forgot-password"],
    createLimiter(30)
)

app.use(express.json({
    // Large enough for Razorpay webhooks, small enough to stop abuse.
    limit: "100kb",
    // Webhook signatures are calculated over the untouched body.
    verify: (req, res, buffer) => { req.rawBody = buffer }
}))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser());
app.use(passport.initialize());

//* Auth-Router
app.use("/api/v1/auth", authRouter);

//* Event-Router
app.use("/api/v1/events", eventRouter)

//* Ticket-Type-Router
app.use("/api/v1", ticketTypeRouter)

//* Order-Router
app.use("/api/v1", orderRouter)

//* Payment-Router
app.use("/api/v1/payments", paymentRouter)

//* Check-in-Router
app.use("/api/v1", checkinRouter)

//* Analytics-Router
app.use("/api/v1", analyticsRouter)

//* Notification-Router
app.use("/api/v1/notifications", notificationRouter)

//* Subscription-Router
app.use("/api/v1/subscriptions", subscriptionRouter)

//* Cron-Router (called by the hosting scheduler)
app.use("/api/v1/cron", cronRouter)

//* Queue dashboard (admins only)
if (emailQueue) app.use(QUEUE_BOARD_PATH, verifyJWT, isAdmin, createQueueBoard())

app.get("/health", (req, res) => {
    res.status(200).json({ success: true, message: "Server is running!" })
});

app.use((req, res, next) => next(new ApiError(404, "Route not found")))

app.use(errorMiddleware)


export default app
