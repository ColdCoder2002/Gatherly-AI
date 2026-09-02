import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import generateTokens from "../utils/generateToken.js";
import sendEmail from "../utils/sendEmail.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existUser = await User.findOne({ email });
  if (existUser) throw new ApiError(400, "Email Already Exist");

  const verificationToken = crypto.randomBytes(32).toString("hex");

  const user = await User.create({
    name,
    email,
    password,
    role,
    verificationToken,
  });

  const verificationLink = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

  await sendEmail({
    to: email,
    subject: "Verify your Gatherly account",
    html: `
        <h2>Welcome to Gatherly, ${name}!</h2>
        <p>Clink the link below to verify your email:</p>
        <a href="${verificationLink}">Verify Email</a>
        <p>This link will expire in 24 hours.</p>
        `,
  });

  const { accessToken, refreshToken } = await generateTokens(user._id);

  const loggedIn = await User.findById(user._id).select(
    "-password -refreshToken -verificationToken",
  );

  res
    .status(201)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        201,
        { user: loggedIn },
        "Registered successfully - check your email",
      ),
    );
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const user = await User.findOne({ verificationToken: token });
  if (!user) throw new ApiError(400, "Invalid or expired verification token");

  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, {}, "Email verified successfully"));
});

const forgetPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found");

  const resetToken = crypto.randomBytes(32).toString("hex");

  user.resetPasswordToken = resetToken;
  user.resetPasswordExpiry = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  await sendEmail({
    to: email,
    subject: "Reset your Gatherly password",
    html: `
      <h2>Password Reset Request</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}">Reset Password</a>
      <p>This link will expire in 10 minutes.</p>
      <p>If you didn't request this, ignore this email.</p>
    `,
  });

  res.status(200).json(new ApiResponse(200, {}, "Password reset email sent"));
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpiry: { $gt: Date.now() },
  });

  if (!user) throw new ApiError(400, "Invalid or expired reset token");

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, {}, "Password reset successfully"));
});

const googleAuthCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  const { accessToken, refreshToken } = await generateTokens(user._id);

  res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .redirect(`${process.env.FRONTEND_URL}/dashboard`);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User Not Found!");

  // if (!user.isVerified)
  //   throw new ApiError(403, "Please verify your email first");

  const isPassword = await user.comparePassword(password);
  if (!isPassword) throw new ApiError(401, "Invalid credentials");

  const { accessToken, refreshToken } = await generateTokens(user._id);

  const loggedIn = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(200, { data: loggedIn }, "Login sccessful!"));
});

const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

  res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Logged out Successfully!"));
});

const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, "Unauthorized, Please login!");

  const decode = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

  const user = await User.findById(decode._id);
  if (!user) throw new ApiError(401, "Invalid Token");
  if (user.refreshToken !== token) throw ApiError(401, "Token mismatch");

  const { accessToken, refreshToken: newRefreshToken } = await generateTokens(
    user._id,
  );

  res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", newRefreshToken, cookieOptions)
    .json(new ApiResponse(200, {}, "refreshed"));
});

export {
  register,
  login,
  logout,
  refreshToken,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleAuthCallback,
};
