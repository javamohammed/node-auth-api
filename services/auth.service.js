import bcrypt from "bcrypt";
import { User } from "../models/user.model.js";
import { generateToken } from "../utils/crypto.util.js";
import { verifyRefreshToken, generateAccessToken, generateRefreshToken } from "../utils/token.util.js";
import { sendVerificationEmail } from "../utils/email.util.js";

const resetRequestTracker = new Map(); // Tracks requests by user/email and IP


export const AuthService = {
  async registerUser({ email, password }) {
    // Check existing user
    const existing = await User.findOne({ where: { email } });
    if (existing) throw new Error("Email already in use");

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate email verification token
    const verificationToken = generateToken();

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      verificationToken,
      isVerified: false,
    });

    // Send verification email
    await sendVerificationEmail(email, verificationToken);

    return { message: "User registered. Verification email sent." };
  },

  async loginUser({ email, password }) {
      // 1. Find user
      const user = await User.findOne({ where: { email } });
      if (!user) throw new Error("Invalid email or password");

      // 2. Check if verified
      if (!user.isVerified) throw new Error("Please verify your email before logging in");

      // 3. Compare passwords
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) throw new Error("Invalid email or password");

      // 4. Generate tokens
      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      // 5. Store refresh token in DB
      user.refreshToken = refreshToken;
      await user.save();

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          isVerified: user.isVerified,
        },
      };
    },


    async refreshTokens(refreshToken) {
    if (!refreshToken) throw new Error("Refresh token missing");

    // 1. Verify refresh token
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new Error("Invalid refresh token");
    }

    // 2. Find user in DB
    const user = await User.findByPk(payload.id);
    if (!user || user.refreshToken !== refreshToken) {
      throw new Error("Invalid or expired refresh token");
    }

    // 3. Generate new tokens
    const newAccessToken = generateAccessToken(user.id);
    const newRefreshToken = generateRefreshToken(user.id);

    // 4. Rotate refresh token (security best practice)
    user.refreshToken = newRefreshToken;
    await user.save();

    return { newAccessToken, newRefreshToken, user };
  },

   // 🆕 Forgot password
  async requestPasswordReset(email) {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error("User not found");

    const resetToken = generateToken();
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

    user.resetToken = resetToken;
    user.resetTokenExpires = resetTokenExpires;
    await user.save();

    await sendPasswordResetEmail(email, resetToken);

    return { message: "Password reset email sent" };
  },

  // 🆕 Reset password
async resetPassword(token, newPassword) {
    const hashedToken = hashToken(token);

    const user = await User.findOne({
      where: {
        resetToken: hashedToken,
        resetTokenExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) throw new Error("Invalid or expired reset token");

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetToken = null;
    user.resetTokenExpires = null;
    await user.save();

    return { message: "Password reset successful" };
  },
  
   async requestPasswordReset(email, ipAddress) {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error("User not found");

    // ---- RATE LIMITING ----
    const now = Date.now();
    const windowMs = 60 * 60 * 1000; // 1 hour
    const maxRequestsPerUser = 3;
    const maxRequestsPerIP = 5;

    // Clean old entries
    for (const [key, data] of resetRequestTracker) {
      if (now - data.lastRequest > windowMs) resetRequestTracker.delete(key);
    }

    // Check per-user limit
    const userKey = `user:${email}`;
    const userData = resetRequestTracker.get(userKey) || { count: 0, lastRequest: now };
    if (userData.count >= maxRequestsPerUser) {
      throw new Error("Too many password reset requests. Try again later.");
    }

    // Check per-IP limit
    const ipKey = `ip:${ipAddress}`;
    const ipData = resetRequestTracker.get(ipKey) || { count: 0, lastRequest: now };
    if (ipData.count >= maxRequestsPerIP) {
      throw new Error("Too many password reset attempts from this IP. Try again later.");
    }

    // Update counters
    userData.count++;
    userData.lastRequest = now;
    ipData.count++;
    ipData.lastRequest = now;
    resetRequestTracker.set(userKey, userData);
    resetRequestTracker.set(ipKey, ipData);

    // ---- GENERATE & HASH RESET TOKEN ----
    const rawResetToken = generateToken();
    const hashedResetToken = hashToken(rawResetToken);
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

    // Store only hashed token
    user.resetToken = hashedResetToken;
    user.resetTokenExpires = resetTokenExpires;
    await user.save();

    // Send the *raw* token by email
    await sendPasswordResetEmail(email, rawResetToken);

    return { message: "Password reset email sent" };
  },

};
 


