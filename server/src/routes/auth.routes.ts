/**
 * src/routes/auth.routes.ts
 * Authentication routes: register, login, get current user.
 */
import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import * as authController from "../controllers/auth.controller";

const router = Router();

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected route
router.get("/me", authMiddleware, authController.getMe);

export default router;
