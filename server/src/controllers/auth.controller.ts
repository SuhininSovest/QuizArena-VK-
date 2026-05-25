/**
 * src/controllers/auth.controller.ts
 * Handles HTTP requests for authentication endpoints.
 */
import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import * as authService from "../services/auth.service";

/** POST /api/auth/register */
export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password, name, role } = req.body;

    // Basic validation
    if (!email || !password || !name || !role) {
      res.status(400).json({ error: "email, password, name, and role are required." });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters." });
      return;
    }

    const result = await authService.register({ email, password, name, role });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

/** POST /api/auth/login */
export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "email and password are required." });
      return;
    }

    const result = await authService.login(email, password);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/** GET /api/auth/me */
export async function getMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    const user = await authService.getMe(req.user.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}
