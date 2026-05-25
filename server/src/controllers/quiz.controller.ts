/**
 * src/controllers/quiz.controller.ts
 * Handles HTTP requests for quiz CRUD endpoints.
 */
import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import * as quizService from "../services/quiz.service";

/** GET /api/quizzes */
export async function listQuizzes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quizzes = await quizService.listQuizzes(req.user!.id, req.user!.role);
    res.json({ quizzes });
  } catch (error) {
    next(error);
  }
}

/** GET /api/quizzes/:id */
export async function getQuiz(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.getQuizById(req.params.id, req.user!.id, req.user!.role);
    res.json({ quiz });
  } catch (error) {
    next(error);
  }
}

/** POST /api/quizzes */
export async function createQuiz(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.createQuiz(req.user!.id, req.body);
    res.status(201).json({ quiz });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/quizzes/:id */
export async function updateQuiz(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.updateQuiz(req.params.id, req.user!.id, req.body);
    res.json({ quiz });
  } catch (error) {
    next(error);
  }
}

/** DELETE /api/quizzes/:id */
export async function deleteQuiz(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await quizService.deleteQuiz(req.params.id, req.user!.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/** POST /api/quizzes/:id/questions */
export async function addQuestion(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const question = await quizService.addQuestion(req.params.id, req.user!.id, req.body);
    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/quizzes/questions/:questionId */
export async function updateQuestion(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const question = await quizService.updateQuestion(
      req.params.questionId,
      req.user!.id,
      req.body
    );
    res.json({ question });
  } catch (error) {
    next(error);
  }
}

/** DELETE /api/quizzes/questions/:questionId */
export async function deleteQuestion(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await quizService.deleteQuestion(req.params.questionId, req.user!.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
