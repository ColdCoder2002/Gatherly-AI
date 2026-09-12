import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import "./config/passport.js";
import passport from "passport";
import errorMiddleware from "./middleware/error.middleware.js";
import authRouter from "./routes/auth.routes.js";
import eventRouter from "./routes/event.routes.js"

const app = express();


app.use(helmet())


app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        message: "Too many requests, please try again later"
    }
})
app.use(limiter)


app.use(express.json({ limit: "10kb" }))
app.use(express.urlencoded({extended:true}))
app.use(cookieParser());
app.use(passport.initialize());

//* Auth-Router
app.use("/api/v1/auth", authRouter);

//* Event-Router
app.use("/api/v1/events", eventRouter)

app.get("/health", (req, res) => {
    res.status(200).json({success: true, message: "Server is running!"})
});


app.use(errorMiddleware)


export default app