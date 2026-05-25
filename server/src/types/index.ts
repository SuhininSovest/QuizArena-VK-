/**
 * src/types/index.ts
 * Shared TypeScript interfaces used across the application.
 */
import { Request } from "express";

// ─── JWT / Auth Payload ──────────────────────────────────────
export interface AuthPayload {
  id: string;
  email: string;
  role: string;
}

// ─── Extend Express Request to include authenticated user ────
export interface AuthRequest extends Request {
  user?: AuthPayload;
}

// ─── Socket Event Payloads ───────────────────────────────────

/** Client → Server: create a new room */
export interface CreateRoomPayload {
  quizId: string;
}

/** Server → Client: room was created */
export interface RoomCreatedPayload {
  sessionId: string;
  roomCode: string;
}

/** Client → Server: join an existing room */
export interface JoinRoomPayload {
  roomCode: string;
}

/** Server → Client: player joined successfully */
export interface JoinedPayload {
  sessionId: string;
  roomCode: string;
  players: PlayerInfo[];
}

/** Server → Room: a new player joined */
export interface PlayerJoinedPayload {
  player: PlayerInfo;
  players: PlayerInfo[];
}

/** Server → Room: a player left */
export interface PlayerLeftPayload {
  userId: string;
  playerName: string;
  players: PlayerInfo[];
}

/** Client → Server: organizer starts the quiz */
export interface StartQuizPayload {
  sessionId: string;
}

/** Server → Room: a question to answer (no correct answers!) */
export interface QuestionPayload {
  questionIndex: number;
  totalQuestions: number;
  question: {
    id: string;
    text: string;
    type: string;
    imageUrl: string;
    answerType: string;
    points: number;
    options: { id: string; text: string }[]; // NO isCorrect!
  };
  timeLimit: number;
}

/** Client → Server: player submits an answer */
export interface SubmitAnswerPayload {
  sessionId: string;
  questionId: string;
  selectedOptionIds: string[];
  timeTaken: number; // seconds
}

/** Server → Player: result of their answer */
export interface AnswerResultPayload {
  isCorrect: boolean;
  score: number;
  totalScore: number;
  correctOptionIds: string[];
}

/** Server → Organizer: an answer was received from a player */
export interface AnswerReceivedPayload {
  userId: string;
  playerName: string;
  answeredCount: number;
  totalPlayers: number;
}

/** Client → Server: organizer moves to next question */
export interface NextQuestionPayload {
  sessionId: string;
}

/** Server → Room: results for the current question (with correct answers) */
export interface QuestionResultsPayload {
  questionIndex: number;
  question: {
    id: string;
    text: string;
    options: { id: string; text: string; isCorrect: boolean }[];
  };
  stats: {
    totalAnswers: number;
    correctAnswers: number;
    averageTime: number;
  };
  leaderboard: LeaderboardEntry[];
}

/** Server → Room: quiz is finished */
export interface QuizFinishedPayload {
  sessionId: string;
  leaderboard: LeaderboardEntry[];
}

/** Server → Room: time is up for the current question */
export interface TimeUpPayload {
  questionIndex: number;
}

// ─── Shared Helper Types ─────────────────────────────────────
export interface PlayerInfo {
  userId: string;
  name: string;
  score: number;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  score: number;
  rank: number;
}
