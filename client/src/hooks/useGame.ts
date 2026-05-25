'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { GameState, GamePhase, LeaderboardEntry } from '@/types';
import { getSocket } from '@/lib/socket';

const initialGameState: GameState = {
  phase: 'lobby',
  playerCount: 0,
  players: [],
};

export function useGame() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    // Room events
    socket.on('room-created', ({ roomCode, sessionId }) => {
      setGameState((prev) => ({
        ...prev,
        phase: 'lobby',
        roomCode,
        sessionId,
      }));
    });

    socket.on('joined', ({ sessionId, quizTitle, playerCount }) => {
      setGameState((prev) => ({
        ...prev,
        phase: 'lobby',
        sessionId,
        quizTitle,
        playerCount,
      }));
    });

    socket.on('player-joined', ({ playerName, playerCount }) => {
      setGameState((prev) => ({
        ...prev,
        playerCount,
        players: [...(prev.players || []), playerName],
      }));
    });

    socket.on('player-left', ({ playerName, playerCount }) => {
      setGameState((prev) => ({
        ...prev,
        playerCount,
        players: (prev.players || []).filter((p) => p !== playerName),
      }));
    });

    // Question events
    socket.on('question', ({ question, index, total, timeLimit }) => {
      setSelectedAnswers([]);
      setHasSubmitted(false);
      setGameState((prev) => ({
        ...prev,
        phase: 'question',
        question,
        questionIndex: index,
        totalQuestions: total,
        timeRemaining: timeLimit,
        timeLimit: timeLimit,
        correctIds: undefined,
        answerResult: undefined,
        answeredCount: 0,
      }));

      // Start local timer countdown
      if (timerRef.current) clearInterval(timerRef.current);
      let remaining = timeLimit;
      timerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          setGameState((prev) => ({ ...prev, timeRemaining: 0 }));
        } else {
          setGameState((prev) => ({ ...prev, timeRemaining: remaining }));
        }
      }, 1000);
    });

    socket.on('answer-result', ({ isCorrect, score, correctIds, totalScore }) => {
      setGameState((prev) => ({
        ...prev,
        answerResult: { isCorrect, score, correctIds, totalScore },
        myScore: totalScore,
      }));
    });

    socket.on('answer-received', ({ answeredCount, totalPlayers }) => {
      setGameState((prev) => ({
        ...prev,
        answeredCount,
        totalPlayers,
      }));
    });

    socket.on('question-results', ({ correctIds, stats, leaderboard }) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameState((prev) => ({
        ...prev,
        phase: 'results',
        correctIds,
        leaderboard,
      }));
    });

    socket.on('time-up', () => {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameState((prev) => ({ ...prev, timeRemaining: 0 }));
    });

    socket.on('quiz-finished', ({ leaderboard, yourScore, yourRank }) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameState((prev) => ({
        ...prev,
        phase: 'finished',
        leaderboard,
        myScore: yourScore,
        myRank: yourRank,
      }));
    });

    socket.on('error', ({ message }) => {
      setError(message);
    });

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      socket.off('room-created');
      socket.off('joined');
      socket.off('player-joined');
      socket.off('player-left');
      socket.off('question');
      socket.off('answer-result');
      socket.off('answer-received');
      socket.off('question-results');
      socket.off('time-up');
      socket.off('quiz-finished');
      socket.off('error');
    };
  }, []);

  const createRoom = useCallback((quizId: string) => {
    socketRef.current?.emit('create-room', { quizId });
  }, []);

  const joinRoom = useCallback((roomCode: string) => {
    socketRef.current?.emit('join-room', { roomCode });
  }, []);

  const startQuiz = useCallback(() => {
    socketRef.current?.emit('start-quiz');
  }, []);

  const submitAnswer = useCallback((questionId: string, selectedIds: string[]) => {
    socketRef.current?.emit('submit-answer', { questionId, selectedIds });
    setHasSubmitted(true);
  }, []);

  const nextQuestion = useCallback(() => {
    socketRef.current?.emit('next-question');
  }, []);

  const toggleAnswer = useCallback((optionId: string, answerType: 'SINGLE' | 'MULTIPLE') => {
    setSelectedAnswers((prev) => {
      if (answerType === 'SINGLE') {
        return [optionId];
      }
      if (prev.includes(optionId)) {
        return prev.filter((id) => id !== optionId);
      }
      return [...prev, optionId];
    });
  }, []);

  const resetGame = useCallback(() => {
    setGameState(initialGameState);
    setSelectedAnswers([]);
    setHasSubmitted(false);
    setError(null);
  }, []);

  return {
    gameState,
    selectedAnswers,
    hasSubmitted,
    error,
    createRoom,
    joinRoom,
    startQuiz,
    submitAnswer,
    nextQuestion,
    toggleAnswer,
    resetGame,
    clearError: () => setError(null),
  };
}
