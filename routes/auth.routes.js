import express from "express";
import { register, verifyEmail , login, refresh, logout, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.get("/verify/:token", verifyEmail);
router.post("/login", login);
router.post("/logout", logout);
router.post("/refresh", refresh);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.get("/me", authenticate, (req, res) => {
  res.json({ message: "Protected route accessed", userId: req.user.id });
});

export default router;
