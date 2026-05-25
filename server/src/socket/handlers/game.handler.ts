/**
 * src/socket/handlers/game.handler.ts
 * Handles the real-time quiz game flow:
 *   start-quiz → question → submit-answer → next-question → quiz-finished
 *
 * GAME FLOW:
 * 1. Organizer emits "start-quiz" → server sends "question" (no correct answers) to all
 * 2. Players submit answers during timeLimit → server scores and sends "answer-result" privately
 * 3. Timer expires OR organizer clicks next → server emits "question-results" (with correct answers)
 * 4. Organizer clicks next again → server sends next "question" or "quiz-finished"
 */
import { Socket, Server as SocketServer } from "socket.io";
import { prisma } from "../../config/prisma";
import { calculateScore } from "../../utils/scoring";
import {
  StartQuizPayload,
  SubmitAnswerPayload,
  NextQuestionPayload,
  QuestionPayload,
  LeaderboardEntry,
} from "../../types";

// Track active timers per session so we can cancel them
const sessionTimers = new Map<string, NodeJS.Timeout>();

// Track which phase the session is in: "question" or "results"
const sessionPhase = new Map<string, "question" | "results">();

export function registerGameHandlers(socket: Socket, io: SocketServer) {
  const user = socket.data.user;

  // ─── Start Quiz ──────────────────────────────────────────
  socket.on("start-quiz", async (payload: StartQuizPayload) => {
    try {
      const { sessionId } = payload;

      // Verify session exists and user is the organizer
      const session = await prisma.session.findUnique({
        where: { id: sessionId },
        include: { quiz: { include: { questions: { orderBy: { order: "asc" }, include: { options: true } } } } },
      });

      if (!session) {
        socket.emit("error", { message: "Session not found." });
        return;
      }

      if (session.quiz.authorId !== user.id) {
        socket.emit("error", { message: "Only the quiz organizer can start the quiz." });
        return;
      }

      if (session.status !== "LOBBY") {
        socket.emit("error", { message: "Quiz has already started or finished." });
        return;
      }

      if (session.quiz.questions.length === 0) {
        socket.emit("error", { message: "Quiz has no questions." });
        return;
      }

      // Update session status
      await prisma.session.update({
        where: { id: sessionId },
        data: { status: "ACTIVE", startedAt: new Date(), currentQ: 0 },
      });

      console.log(`🎮 Quiz started in room ${session.roomCode}`);

      // Send first question
      const question = session.quiz.questions[0];
      sendQuestion(io, session.roomCode, question, 0, session.quiz.questions.length, session.quiz.timeLimit, sessionId);
    } catch (error: any) {
      console.error("Error starting quiz:", error.message);
      socket.emit("error", { message: "Failed to start quiz." });
    }
  });

  // ─── Submit Answer ───────────────────────────────────────
  socket.on("submit-answer", async (payload: SubmitAnswerPayload) => {
    try {
      const { sessionId, questionId, selectedOptionIds, timeTaken } = payload;

      // Verify session is active
      const session = await prisma.session.findUnique({
        where: { id: sessionId },
        include: { quiz: true },
      });

      if (!session || session.status !== "ACTIVE") {
        socket.emit("error", { message: "Session is not active." });
        return;
      }

      // Check if player already answered this question
      const existingAnswer = await prisma.playerAnswer.findUnique({
        where: {
          sessionId_userId_questionId: {
            sessionId,
            userId: user.id,
            questionId,
          },
        },
      });

      if (existingAnswer) {
        socket.emit("error", { message: "You have already answered this question." });
        return;
      }

      // Get the question with correct options
      const question = await prisma.question.findUnique({
        where: { id: questionId },
        include: { options: true },
      });

      if (!question) {
        socket.emit("error", { message: "Question not found." });
        return;
      }

      // Determine correctness
      const correctOptionIds = question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id)
        .sort();

      const sortedSelected = [...selectedOptionIds].sort();

      const isCorrect =
        correctOptionIds.length === sortedSelected.length &&
        correctOptionIds.every((id, i) => id === sortedSelected[i]);

      // Calculate score
      const score = calculateScore(question.points, timeTaken, session.quiz.timeLimit, isCorrect);

      // Save the answer
      await prisma.playerAnswer.create({
        data: {
          sessionId,
          userId: user.id,
          questionId,
          selectedIds: JSON.stringify(selectedOptionIds),
          isCorrect,
          score,
          timeTaken,
        },
      });

      // Update player's total score
      if (isCorrect) {
        await prisma.sessionPlayer.update({
          where: {
            sessionId_userId: { sessionId, userId: user.id },
          },
          data: { score: { increment: score } },
        });
      }

      // Get updated total score for the player
      const playerSession = await prisma.sessionPlayer.findUnique({
        where: { sessionId_userId: { sessionId, userId: user.id } },
      });

      // Send result to the player privately
      socket.emit("answer-result", {
        isCorrect,
        score,
        totalScore: playerSession?.score ?? 0,
        correctOptionIds,
      });

      // Notify the organizer about the received answer
      const totalPlayers = await prisma.sessionPlayer.count({ where: { sessionId } });
      const answeredCount = await prisma.playerAnswer.count({
        where: { sessionId, questionId },
      });

      const playerUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { name: true },
      });

      // Emit to the room (organizer will listen for this)
      io.to(session.roomCode).emit("answer-received", {
        userId: user.id,
        playerName: playerUser?.name ?? "Unknown",
        answeredCount,
        totalPlayers,
      });

      console.log(
        `📝 ${playerUser?.name} answered Q${session.currentQ + 1}: ${isCorrect ? "✅" : "❌"} (+${score})`
      );
    } catch (error: any) {
      console.error("Error submitting answer:", error.message);
      socket.emit("error", { message: "Failed to submit answer." });
    }
  });

  // ─── Next Question / Show Results ────────────────────────
  socket.on("next-question", async (payload: NextQuestionPayload) => {
    try {
      const { sessionId } = payload;

      const session = await prisma.session.findUnique({
        where: { id: sessionId },
        include: {
          quiz: {
            include: {
              questions: { orderBy: { order: "asc" }, include: { options: true } },
            },
          },
          players: {
            include: { user: { select: { id: true, name: true } } },
            orderBy: { score: "desc" },
          },
        },
      });

      if (!session) {
        socket.emit("error", { message: "Session not found." });
        return;
      }

      if (session.quiz.authorId !== user.id) {
        socket.emit("error", { message: "Only the organizer can advance the quiz." });
        return;
      }

      if (session.status !== "ACTIVE") {
        socket.emit("error", { message: "Session is not active." });
        return;
      }

      // Clear any existing timer for this session
      clearSessionTimer(sessionId);

      const currentPhase = sessionPhase.get(sessionId) || "question";
      const currentQ = session.currentQ;
      const questions = session.quiz.questions;
      const currentQuestion = questions[currentQ];

      if (currentPhase === "question") {
        // Phase transition: question → results
        // Show results for the current question (with correct answers)
        sessionPhase.set(sessionId, "results");

        const answers = await prisma.playerAnswer.findMany({
          where: { sessionId, questionId: currentQuestion.id },
        });

        const correctAnswers = answers.filter((a) => a.isCorrect).length;
        const avgTime =
          answers.length > 0
            ? answers.reduce((sum, a) => sum + a.timeTaken, 0) / answers.length
            : 0;

        // Build leaderboard
        const leaderboard: LeaderboardEntry[] = session.players.map((p, i) => ({
          rank: i + 1,
          userId: p.userId,
          name: p.user.name,
          score: p.score,
        }));

        io.to(session.roomCode).emit("question-results", {
          questionIndex: currentQ,
          question: {
            id: currentQuestion.id,
            text: currentQuestion.text,
            options: currentQuestion.options.map((o) => ({
              id: o.id,
              text: o.text,
              isCorrect: o.isCorrect,
            })),
          },
          stats: {
            totalAnswers: answers.length,
            correctAnswers,
            averageTime: Math.round(avgTime * 10) / 10,
          },
          leaderboard,
        });

        console.log(`📊 Results shown for Q${currentQ + 1} in room ${session.roomCode}`);
      } else {
        // Phase transition: results → next question OR finish
        sessionPhase.set(sessionId, "question");

        const nextQ = currentQ + 1;

        if (nextQ >= questions.length) {
          // Quiz is finished!
          await prisma.session.update({
            where: { id: sessionId },
            data: { status: "FINISHED", finishedAt: new Date() },
          });

          // Refetch players with updated scores for final leaderboard
          const finalPlayers = await prisma.sessionPlayer.findMany({
            where: { sessionId },
            include: { user: { select: { id: true, name: true } } },
            orderBy: { score: "desc" },
          });

          const leaderboard: LeaderboardEntry[] = finalPlayers.map((p, i) => ({
            rank: i + 1,
            userId: p.userId,
            name: p.user.name,
            score: p.score,
          }));

          io.to(session.roomCode).emit("quiz-finished", {
            sessionId,
            leaderboard,
          });

          sessionPhase.delete(sessionId);
          console.log(`🏁 Quiz finished in room ${session.roomCode}`);
        } else {
          // Send next question
          await prisma.session.update({
            where: { id: sessionId },
            data: { currentQ: nextQ },
          });

          const nextQuestion = questions[nextQ];
          sendQuestion(
            io,
            session.roomCode,
            nextQuestion,
            nextQ,
            questions.length,
            session.quiz.timeLimit,
            sessionId
          );

          console.log(`➡️ Advancing to Q${nextQ + 1} in room ${session.roomCode}`);
        }
      }
    } catch (error: any) {
      console.error("Error advancing question:", error.message);
      socket.emit("error", { message: "Failed to advance to next question." });
    }
  });
}

// ─── Helper: Send a question to the room ───────────────────
function sendQuestion(
  io: SocketServer,
  roomCode: string,
  question: any,
  questionIndex: number,
  totalQuestions: number,
  timeLimit: number,
  sessionId: string
) {
  // Set phase to "question"
  sessionPhase.set(sessionId, "question");

  // Build the question payload WITHOUT correct answers
  const payload: QuestionPayload = {
    questionIndex,
    totalQuestions,
    question: {
      id: question.id,
      text: question.text,
      type: question.type,
      imageUrl: question.imageUrl,
      answerType: question.answerType,
      points: question.points,
      options: question.options.map((o: any) => ({
        id: o.id,
        text: o.text,
        // NOTE: isCorrect is intentionally OMITTED here!
      })),
    },
    timeLimit,
  };

  io.to(roomCode).emit("question", payload);

  // Start a timer for this question
  clearSessionTimer(sessionId);

  const timer = setTimeout(() => {
    // Time's up — emit to room and auto-transition to results phase
    io.to(roomCode).emit("time-up", { questionIndex });
    console.log(`⏰ Time up for Q${questionIndex + 1} in room ${roomCode}`);
  }, timeLimit * 1000);

  sessionTimers.set(sessionId, timer);
}

// ─── Helper: Clear session timer ───────────────────────────
function clearSessionTimer(sessionId: string) {
  const existing = sessionTimers.get(sessionId);
  if (existing) {
    clearTimeout(existing);
    sessionTimers.delete(sessionId);
  }
}
