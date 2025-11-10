import Joi from "joi";
import { AuthService } from "../services/auth.service.js";
import { User } from "../models/user.model.js";


export const register = async (req, res, next) => {
  try {
    // Validate input
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
    });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    // Register user
    const result = await AuthService.registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({ where: { verificationToken: token } });

    if (!user) return res.status(400).json({ message: "Invalid or expired token" });

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (err) {
    next(err);
  }
};


export const login = async (req, res, next) => {
  try {
    // Validate input
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
    });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    // Authenticate user
    const { accessToken, refreshToken, user } = await AuthService.loginUser(req.body);

    // Send tokens via cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false, // change to true in production with HTTPS
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (err) {
    next(err);
  }
};


export const logout = async (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.status(200).json({ message: "Logged out successfully" });
};


export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    const { newAccessToken, newRefreshToken, user } = await AuthService.refreshTokens(refreshToken);

    // Set new cookies
    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: "Tokens refreshed successfully",
      user,
    });
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
};



// 🆕 Forgot password
export const forgotPassword = async (req, res, next) => {
  try {
    const schema = Joi.object({ email: Joi.string().email().required() });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const ipAddress =
      req.headers["x-forwarded-for"]?.split(",")[0] || req.connection.remoteAddress;

    const result = await AuthService.requestPasswordReset(req.body.email, ipAddress);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

// 🆕 Reset password
export const resetPassword = async (req, res, next) => {
  try {
    const schema = Joi.object({
      token: Joi.string().required(),
      newPassword: Joi.string().min(6).required(),
    });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const result = await AuthService.resetPassword(req.body.token, req.body.newPassword);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};