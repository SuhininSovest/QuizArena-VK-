'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useGame } from '@/hooks/useGame';
import Lobby from '@/components/game/Lobby';
import QuestionDisplay from '@/components/game/QuestionDisplay';
import AnswerOptions from '@/components/game/AnswerOptions';
import Leaderboard from '@/components/game/Leaderboard';
import Timer from '@/components/ui/Timer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

export default function GameRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = (params.roomCode as string)?.toUpperCase();
  const { user } = useAuth();
  const {
    gameState,
    selectedAnswers,
    hasSubmitted,
    error,
    startQuiz,
    submitAnswer,
    nextQuestion,
    toggleAnswer,
    clearError,
  } = useGame();

  const isOrganizer = user?.role === 'ORGANIZER';

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(clearError, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const handleSubmitAnswer = () => {
    if (gameState.question && selectedAnswers.length > 0) {
      submitAnswer(gameState.question.id, selectedAnswers);
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Floating orbs for ambiance */}
      <div className="orb orb-1 opacity-10" />
      <div className="orb orb-2 opacity-10" />

      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-white">
              Quiz<span className="text-purple-400">Arena</span>
            </span>
            {roomCode && (
              <span className="hidden sm:inline-block px-2.5 py-0.5 bg-white/10 rounded-full text-xs text-gray-300 font-mono">
                {roomCode}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="text-sm text-gray-400">
                {user.name}
                <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                  isOrganizer
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'bg-indigo-500/20 text-indigo-300'
                }`}>
                  {isOrganizer ? 'Host' : 'Player'}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Error toast */}
      {error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
          <div className="px-6 py-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-400 text-sm backdrop-blur-xl shadow-lg">
            ⚠️ {error}
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
        {/* ========== LOBBY PHASE ========== */}
        {gameState.phase === 'lobby' && (
          <Lobby
            roomCode={roomCode || gameState.roomCode || '------'}
            playerCount={gameState.playerCount || 0}
            players={gameState.players || []}
            isOrganizer={isOrganizer}
            quizTitle={gameState.quizTitle}
            onStart={startQuiz}
          />
        )}

        {/* ========== QUESTION PHASE ========== */}
        {gameState.phase === 'question' && gameState.question && (
          <div className="animate-fade-in">
            {/* Timer + Question Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <QuestionDisplay
                  question={gameState.question}
                  questionIndex={gameState.questionIndex || 0}
                  totalQuestions={gameState.totalQuestions || 0}
                />
              </div>

              <div className="flex-shrink-0 ml-4">
                <Timer
                  timeRemaining={gameState.timeRemaining || 0}
                  totalTime={gameState.timeLimit || 30}
                  size={100}
                />
              </div>
            </div>

            {/* Answer Options */}
            <div className="mb-6">
              <AnswerOptions
                options={gameState.question.options}
                selectedIds={selectedAnswers}
                answerType={gameState.question.answerType}
                disabled={hasSubmitted || (gameState.timeRemaining || 0) <= 0}
                showResults={false}
                onToggle={(optionId) => toggleAnswer(optionId, gameState.question!.answerType)}
              />
            </div>

            {/* Submit / Status area */}
            <div className="flex items-center justify-between">
              <div>
                {hasSubmitted ? (
                  <div className="flex items-center gap-2 animate-fade-in">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-emerald-400 text-sm font-medium">Answer submitted!</span>
                    {gameState.answerResult && (
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        gameState.answerResult.isCorrect
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}>
                        {gameState.answerResult.isCorrect ? `+${gameState.answerResult.score} pts` : 'Incorrect'}
                      </span>
                    )}
                  </div>
                ) : (gameState.timeRemaining || 0) <= 0 ? (
                  <span className="text-amber-400 text-sm font-medium">⏰ Time&apos;s up!</span>
                ) : null}
              </div>

              <div className="flex items-center gap-3">
                {/* Answer count (organizer) */}
                {isOrganizer && gameState.answeredCount !== undefined && (
                  <span className="text-xs text-gray-500">
                    {gameState.answeredCount}/{gameState.totalPlayers || gameState.playerCount || 0} answered
                  </span>
                )}

                {!hasSubmitted && (gameState.timeRemaining || 0) > 0 && (
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={selectedAnswers.length === 0}
                    size="lg"
                  >
                    Submit Answer
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========== RESULTS PHASE ========== */}
        {gameState.phase === 'results' && (
          <div className="animate-fade-in space-y-6">
            {/* Answer result banner */}
            {gameState.answerResult && (
              <div className={`text-center p-6 rounded-2xl border ${
                gameState.answerResult.isCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/20'
                  : 'bg-red-500/10 border-red-500/20'
              } animate-bounce-in`}>
                <span className="text-4xl mb-2 block">
                  {gameState.answerResult.isCorrect ? '🎉' : '😔'}
                </span>
                <h3 className={`text-xl font-bold mb-1 ${
                  gameState.answerResult.isCorrect ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {gameState.answerResult.isCorrect ? 'Correct!' : 'Not quite...'}
                </h3>
                {gameState.answerResult.isCorrect && (
                  <p className="text-emerald-300/70">+{gameState.answerResult.score} points</p>
                )}
                <p className="text-sm text-gray-400 mt-2">
                  Total Score: <span className="text-white font-semibold">{gameState.answerResult.totalScore}</span>
                </p>
              </div>
            )}

            {/* Correct answers */}
            {gameState.question && gameState.correctIds && (
              <Card>
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Correct Answer(s)</h3>
                <AnswerOptions
                  options={gameState.question.options}
                  selectedIds={selectedAnswers}
                  correctIds={gameState.correctIds}
                  answerType={gameState.question.answerType}
                  disabled={true}
                  showResults={true}
                  onToggle={() => {}}
                />
              </Card>
            )}

            {/* Leaderboard (top 5) */}
            {gameState.leaderboard && gameState.leaderboard.length > 0 && (
              <Card>
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">🏆 Leaderboard</h3>
                <Leaderboard
                  entries={gameState.leaderboard.slice(0, 5)}
                  currentUserName={user?.name}
                />
              </Card>
            )}

            {/* Next question button (organizer) */}
            {isOrganizer && (
              <div className="flex justify-center pt-2">
                <Button onClick={nextQuestion} size="lg">
                  Next Question →
                </Button>
              </div>
            )}

            {/* Waiting message (participant) */}
            {!isOrganizer && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
                <p className="text-sm text-gray-400">Waiting for the next question...</p>
              </div>
            )}
          </div>
        )}

        {/* ========== FINISHED PHASE ========== */}
        {gameState.phase === 'finished' && (
          <div className="animate-fade-in">
            {/* Title */}
            <div className="text-center mb-8">
              <span className="text-6xl block mb-4 animate-bounce-in">🏆</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">Quiz Complete!</h1>
              <p className="text-gray-400">Here are the final results</p>
            </div>

            {/* Player's own score */}
            {gameState.myScore !== undefined && (
              <div className="text-center mb-8 animate-slide-up">
                <Card className="inline-block px-8 py-6">
                  <p className="text-sm text-gray-400 mb-1">Your Score</p>
                  <p className="text-4xl font-extrabold gradient-text mb-1">{gameState.myScore}</p>
                  {gameState.myRank && (
                    <p className="text-sm text-gray-400">
                      Rank: <span className="text-white font-semibold">#{gameState.myRank}</span>
                    </p>
                  )}
                </Card>
              </div>
            )}

            {/* Full Leaderboard with podium */}
            {gameState.leaderboard && gameState.leaderboard.length > 0 && (
              <Card className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 text-center">Final Standings</h3>
                <Leaderboard
                  entries={gameState.leaderboard}
                  currentUserName={user?.name}
                  showPodium={true}
                />
              </Card>
            )}

            {/* Back button */}
            <div className="flex justify-center">
              <Button onClick={() => router.push('/dashboard')} size="lg" variant="secondary">
                ← Back to Dashboard
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
