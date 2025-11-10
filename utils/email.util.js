import nodemailer from "nodemailer";
import { config } from "../config/env.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.email.user,
    pass: config.email.pass,
  },
});

export const sendVerificationEmail = async (to, token) => {
  const verifyUrl = `${config.clientUrl}/verify-email/${token}`;

  const html = `
    <h2>Verify your email</h2>
    <p>Click below to verify your email address:</p>
    <a href="${verifyUrl}" style="padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none;">Verify Email</a>
  `;
  await transporter.sendMail({
    from: `"Auth System" <${config.email.user}>`,
    to,
    subject: "Verify your email address",
    html,
  });
};


export const sendPasswordResetEmail = async (to, token) => {
  const resetUrl = `${config.clientUrl}/reset-password/${token}`;
  const html = `
    <h2>Reset your password</h2>
    <p>Click below to set a new password. This link will expire in 1 hour.</p>
    <a href="${resetUrl}" style="padding:10px 20px; background-color:#f44336; color:white; text-decoration:none;">Reset Password</a>
  `;
  await transporter.sendMail({
    from: `"Auth System" <${config.email.user}>`,
    to,
    subject: "Reset your password",
    html,
  });
};