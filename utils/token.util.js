import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwtAccessSecret, { expiresIn: "15m" });
};

export const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwtRefreshSecret, { expiresIn: "7d" });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwtAccessSecret);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.jwtRefreshSecret);
};
