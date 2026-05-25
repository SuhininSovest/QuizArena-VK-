/**
 * src/controllers/session.controller.ts
 * Handles HTTP requests for session query endpoints.
 */
import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import * as sessionService from "../services/session.service";

/** GET /api/sessions */
export async function listSessions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const sessions = await sessionService.listSessions(req.user!.id, req.user!.role);
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
}

/** GET /api/sessions/:id */
export async function getSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const session = await sessionService.getSessionById(req.params.id);
    res.json({ session });
  } catch (error) {
    next(error);
  }
}
