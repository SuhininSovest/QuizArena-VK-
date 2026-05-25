/**
 * src/routes/session.routes.ts
 * Session query routes. All require authentication.
 */
import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import * as sessionController from "../controllers/session.controller";

const router = Router();

// All session routes require authentication
router.use(authMiddleware);

router.get("/", sessionController.listSessions);
router.get("/:id", sessionController.getSession);

export default router;
