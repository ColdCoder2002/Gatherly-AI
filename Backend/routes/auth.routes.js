import express from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../schemas/auth.schema.js";
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  getSocketToken,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleAuthCallback,
} from "../controllers/auth.controller.js";
import passport, { isGoogleEnabled } from "../config/passport.js";
import ApiError from "../utils/ApiError.js";

const router = express.Router();

const requireGoogle = (req, res, next) =>
  next(isGoogleEnabled ? undefined : new ApiError(503, "Google login is not configured"));

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

router.post("/logout", verifyJWT, logout);

router.get("/me", verifyJWT, getMe);

router.get("/socket-token", verifyJWT, getSocketToken);

router.post("/refresh-token", refreshToken);

router.get("/verify-email/:token", verifyEmail);

router.post("/forgot-password", validate(forgotPasswordSchema), forgetPassword);

router.post(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  resetPassword,
);

router.get(
  "/google",
  requireGoogle,
  passport.authenticate("google", { scope: ["profile", "email"], session: false }),
);

router.get(
  "/google/callback",
  requireGoogle,
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=google`,
    session: false,
  }),
  googleAuthCallback,
);

export default router;
