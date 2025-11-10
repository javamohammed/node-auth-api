import rateLimit from "express-rate-limit";

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // global requests per IP in window
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8, // allow fewer attempts for auth endpoints
  message: { message: "Too many attempts from this IP, try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});
