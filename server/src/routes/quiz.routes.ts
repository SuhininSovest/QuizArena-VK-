/**
 * src/routes/quiz.routes.ts
 * Quiz CRUD routes. All require authentication.
 * Create/update/delete additionally require ORGANIZER role.
 */
import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import * as quizController from "../controllers/quiz.controller";

const router = Router();

// All quiz routes require authentication
router.use(authMiddleware);

// List & read — any authenticated user
router.get("/", quizController.listQuizzes);
router.get("/:id", quizController.getQuiz);

// Write operations — ORGANIZER only
router.post("/", requireRole("ORGANIZER"), quizController.createQuiz);
router.put("/:id", requireRole("ORGANIZER"), quizController.updateQuiz);
router.delete("/:id", requireRole("ORGANIZER"), quizController.deleteQuiz);

// Question sub-routes
router.post("/:id/questions", requireRole("ORGANIZER"), quizController.addQuestion);
router.put("/questions/:questionId", requireRole("ORGANIZER"), quizController.updateQuestion);
router.delete("/questions/:questionId", requireRole("ORGANIZER"), quizController.deleteQuestion);

export default router;
