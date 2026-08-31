import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js"
import {
    registerSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} from "../schemas/auth.schema.js";
import {
    register,
    login,
    logout,
    refreshToken,
    verifyEmail,
    forgetPassword,
    resetPassword,
    googleAuthCallback
} from "../controllers/auth.controller.js";
import passport from "../config/passport.js";


const router = express.Router();

router.post(
    "/register",
    validate(registerSchema),
    register
);

router.post(
    "/login",
    validate(loginSchema),
    login
);

router.post(
    "/logout",
    verifyJWT,
    logout
);

router.post(
    "/refresh-token",
    refreshToken
);

router.get(
    "/verify-email/:token",
    verifyEmail
);

router.post(
    "/forget-password",
    validate(forgotPasswordSchema),
    forgetPassword
);

router.post(
    "/reset-password/:token",
    validate(resetPasswordSchema),
    resetPassword
);


router.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/login", session: false }),
    googleAuthCallback
);

export default router