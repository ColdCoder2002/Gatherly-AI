import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import generateTokens, { hashToken } from "../utils/generateToken.js";
import sendEmail from "../utils/sendEmail.js";

const DAY = 24 * 60 * 60 * 1000;

// The browser reaches the API through the frontend's own domain (a proxy rewrite
// in production), so these are first-party cookies and "lax" is enough.
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

const setAuthCookies = (res, { accessToken, refreshToken }) =>
  res
    .cookie("accessToken", accessToken, { ...cookieOptions, maxAge: DAY })
    .cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: 7 * DAY });

const createToken = () => crypto.randomBytes(32).toString("hex");

// Email outages should not fail the request that triggered them.
const sendEmailSafely = (mail) =>
  sendEmail(mail).catch((error) => console.error(`Email failed: ${error.message}`));

// User-supplied names end up inside email markup.
const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (await User.exists({ email })) throw new ApiError(409, "Email already exists");

  const verificationToken = createToken();

  const user = await User.create({
    name,
    email,
    password,
    role,
    verificationToken: hashToken(verificationToken),
    verificationTokenExpiry: Date.now() + DAY,
  });

  await sendEmailSafely({
    to: email,
    subject: "Verify your Gatherly account",
    html: `
        <h2>Welcome to Gatherly, ${escapeHtml(name)}!</h2>
        <p>Click the link below to verify your email:</p>
        <a href="${process.env.FRONTEND_URL}/verify-email/${verificationToken}">Verify Email</a>
        <p>This link will expire in 24 hours.</p>
        `,
  });

  setAuthCookies(res, await generateTokens(user._id))
    .status(201)
    .json(new ApiResponse(201, { user }, "Registered successfully - check your email"));
});

const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    verificationToken: hashToken(req.params.token),
    verificationTokenExpiry: { $gt: Date.now() },
  });
  if (!user) throw new ApiError(400, "Invalid or expired verification token");

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, {}, "Email verified successfully"));
});

const forgetPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (user) {
    const resetToken = createToken();
    user.resetPasswordToken = hashToken(resetToken);
    user.resetPasswordExpiry = Date.now() + 10 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    await sendEmailSafely({
      to: email,
      subject: "Reset your Gatherly password",
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${process.env.FRONTEND_URL}/reset-password/${resetToken}">Reset Password</a>
        <p>This link will expire in 10 minutes.</p>
        <p>If you didn't request this, ignore this email.</p>
      `,
    });
  }

  // The answer is identical for unknown addresses, so this endpoint cannot be
  // used to discover who has an account.
  res
    .status(200)
    .json(new ApiResponse(200, {}, "If that account exists, a reset link has been sent"));
});

const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.params.token),
    resetPasswordExpiry: { $gt: Date.now() },
  });
  if (!user) throw new ApiError(400, "Invalid or expired reset token");

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpiry = undefined;
  // Existing sessions can no longer be refreshed once the password changes.
  user.refreshToken = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, {}, "Password reset successfully"));
});

const googleAuthCallback = asyncHandler(async (req, res) => {
  setAuthCookies(res, await generateTokens(req.user._id)).redirect(
    `${process.env.FRONTEND_URL}/dashboard`,
  );
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  // One message for both cases, so the form does not reveal which part was wrong.
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Enable this once a real SMTP provider is configured.
  if (process.env.REQUIRE_EMAIL_VERIFICATION === "true" && !user.isVerified) {
    throw new ApiError(403, "Please verify your email first");
  }

  setAuthCookies(res, await generateTokens(user._id))
    .status(200)
    .json(new ApiResponse(200, { user }, "Login successful"));
});

// Lets the frontend restore the session after a page reload.
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: req.user }, "Current user"));
});

const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

  res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, "Unauthorized, Please login!");

  const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

  const user = await User.findById(decoded._id);
  if (!user) throw new ApiError(401, "Invalid Token");
  if (user.refreshToken !== hashToken(token)) throw new ApiError(401, "Token mismatch");

  setAuthCookies(res, await generateTokens(user._id))
    .status(200)
    .json(new ApiResponse(200, {}, "Session refreshed"));
});

export {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleAuthCallback,
};
