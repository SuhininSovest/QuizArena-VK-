// ==================== User ====================
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ORGANIZER' | 'PARTICIPANT';
}

// ==================== Quiz ====================
export interface Option {
  id?: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  id?: string;
  text: string;
  type: 'TEXT' | 'IMAGE';
  imageUrl?: string;
  answerType: 'SINGLE' | 'MULTIPLE';
  order?: number;
  points: number;
  options: Option[];
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  category?: string;
  timeLimit: number;
  isPublished?: boolean;
  questions?: Question[];
  createdAt?: string;
}

// ==================== Session ====================
export interface Session {
  id: string;
  roomCode: string;
  status: 'WAITING' | 'ACTIVE' | 'FINISHED';
  quiz?: Quiz;
  players?: { id: string; name: string; score: number }[];
  createdAt?: string;
}

// ==================== Leaderboard ====================
export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
  delta?: number;
}

// ==================== Game State ====================
export type GamePhase = 'lobby' | 'question' | 'results' | 'finished';

export interface GameQuestion {
  id: string;
  text: string;
  type: 'TEXT' | 'IMAGE';
  imageUrl?: string;
  answerType: 'SINGLE' | 'MULTIPLE';
  points: number;
  options: { id: string; text: string }[];
}

export interface GameState {
  phase: GamePhase;
  question?: GameQuestion;
  questionIndex?: number;
  totalQuestions?: number;
  timeRemaining?: number;
  timeLimit?: number;
  leaderboard?: LeaderboardEntry[];
  myScore?: number;
  myRank?: number;
  correctIds?: string[];
  answerResult?: {
    isCorrect: boolean;
    score: number;
    correctIds: string[];
    totalScore: number;
  };
  answeredCount?: number;
  totalPlayers?: number;
  playerCount?: number;
  players?: string[];
  roomCode?: string;
  sessionId?: string;
  quizTitle?: string;
}
