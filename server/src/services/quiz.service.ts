/**
 * src/services/quiz.service.ts
 * Business logic for quiz CRUD operations.
 */
import { prisma } from "../config/prisma";

// ─── List Quizzes ────────────────────────────────────────────
export async function listQuizzes(userId: string, role: string) {
  if (role === "ORGANIZER") {
    // Organizers see their own quizzes
    return prisma.quiz.findMany({
      where: { authorId: userId },
      include: {
        _count: { select: { questions: true, sessions: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // Participants see only published quizzes
  return prisma.quiz.findMany({
    where: { isPublished: true },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

// ─── Get Quiz By ID ──────────────────────────────────────────
export async function getQuizById(quizId: string, userId: string, role: string) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      author: { select: { id: true, name: true, email: true } },
      questions: {
        include: { options: true },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!quiz) {
    const err = new Error("Quiz not found.");
    (err as any).statusCode = 404;
    throw err;
  }

  // Participants can only see published quizzes
  if (role === "PARTICIPANT" && !quiz.isPublished) {
    const err = new Error("Quiz not found.");
    (err as any).statusCode = 404;
    throw err;
  }

  // Non-owner organizers can only see published quizzes
  if (role === "ORGANIZER" && quiz.authorId !== userId && !quiz.isPublished) {
    const err = new Error("Quiz not found.");
    (err as any).statusCode = 404;
    throw err;
  }

  return quiz;
}

// ─── Create Quiz ─────────────────────────────────────────────
export async function createQuiz(
  authorId: string,
  data: {
    title: string;
    description?: string;
    category?: string;
    timeLimit?: number;
    isPublished?: boolean;
    questions?: {
      text: string;
      type?: string;
      imageUrl?: string;
      answerType?: string;
      order: number;
      points?: number;
      options: { text: string; isCorrect: boolean }[];
    }[];
  }
) {
  if (!data.title || data.title.trim().length === 0) {
    const err = new Error("Quiz title is required.");
    (err as any).statusCode = 400;
    throw err;
  }

  return prisma.quiz.create({
    data: {
      title: data.title,
      description: data.description ?? "",
      category: data.category ?? "",
      timeLimit: data.timeLimit ?? 30,
      isPublished: data.isPublished ?? false,
      authorId,
      questions: data.questions
        ? {
            create: data.questions.map((q) => ({
              text: q.text,
              type: q.type ?? "TEXT",
              imageUrl: q.imageUrl ?? "",
              answerType: q.answerType ?? "SINGLE",
              order: q.order,
              points: q.points ?? 10,
              options: {
                create: q.options.map((o) => ({
                  text: o.text,
                  isCorrect: o.isCorrect,
                })),
              },
            })),
          }
        : undefined,
    },
    include: {
      questions: {
        include: { options: true },
        orderBy: { order: "asc" },
      },
    },
  });
}

// ─── Update Quiz ─────────────────────────────────────────────
export async function updateQuiz(
  quizId: string,
  authorId: string,
  data: {
    title?: string;
    description?: string;
    category?: string;
    timeLimit?: number;
    isPublished?: boolean;
    questions?: {
      id?: string; // existing question to update; omit to create new
      text: string;
      type?: string;
      imageUrl?: string;
      answerType?: string;
      order: number;
      points?: number;
      options: { id?: string; text: string; isCorrect: boolean }[];
    }[];
  }
) {
  // Verify ownership
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) {
    const err = new Error("Quiz not found.");
    (err as any).statusCode = 404;
    throw err;
  }
  if (quiz.authorId !== authorId) {
    const err = new Error("You can only edit your own quizzes.");
    (err as any).statusCode = 403;
    throw err;
  }

  // If questions are provided, replace them all (simpler than diffing)
  if (data.questions) {
    // Delete old questions (cascade deletes options too)
    await prisma.question.deleteMany({ where: { quizId } });

    // Create new questions
    for (const q of data.questions) {
      await prisma.question.create({
        data: {
          text: q.text,
          type: q.type ?? "TEXT",
          imageUrl: q.imageUrl ?? "",
          answerType: q.answerType ?? "SINGLE",
          order: q.order,
          points: q.points ?? 10,
          quizId,
          options: {
            create: q.options.map((o) => ({
              text: o.text,
              isCorrect: o.isCorrect,
            })),
          },
        },
      });
    }
  }

  // Update quiz metadata
  return prisma.quiz.update({
    where: { id: quizId },
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      timeLimit: data.timeLimit,
      isPublished: data.isPublished,
    },
    include: {
      questions: {
        include: { options: true },
        orderBy: { order: "asc" },
      },
    },
  });
}

// ─── Delete Quiz ─────────────────────────────────────────────
export async function deleteQuiz(quizId: string, authorId: string) {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) {
    const err = new Error("Quiz not found.");
    (err as any).statusCode = 404;
    throw err;
  }
  if (quiz.authorId !== authorId) {
    const err = new Error("You can only delete your own quizzes.");
    (err as any).statusCode = 403;
    throw err;
  }

  // Delete questions first (cascade), then quiz
  await prisma.question.deleteMany({ where: { quizId } });
  await prisma.quiz.delete({ where: { id: quizId } });

  return { message: "Quiz deleted successfully." };
}

// ─── Add Question to Quiz ────────────────────────────────────
export async function addQuestion(
  quizId: string,
  authorId: string,
  data: {
    text: string;
    type?: string;
    imageUrl?: string;
    answerType?: string;
    order: number;
    points?: number;
    options: { text: string; isCorrect: boolean }[];
  }
) {
  // Verify ownership
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) {
    const err = new Error("Quiz not found.");
    (err as any).statusCode = 404;
    throw err;
  }
  if (quiz.authorId !== authorId) {
    const err = new Error("You can only add questions to your own quizzes.");
    (err as any).statusCode = 403;
    throw err;
  }

  return prisma.question.create({
    data: {
      text: data.text,
      type: data.type ?? "TEXT",
      imageUrl: data.imageUrl ?? "",
      answerType: data.answerType ?? "SINGLE",
      order: data.order,
      points: data.points ?? 10,
      quizId,
      options: {
        create: data.options.map((o) => ({
          text: o.text,
          isCorrect: o.isCorrect,
        })),
      },
    },
    include: { options: true },
  });
}

// ─── Update Question ─────────────────────────────────────────
export async function updateQuestion(
  questionId: string,
  authorId: string,
  data: {
    text?: string;
    type?: string;
    imageUrl?: string;
    answerType?: string;
    order?: number;
    points?: number;
    options?: { text: string; isCorrect: boolean }[];
  }
) {
  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: { quiz: true },
  });
  if (!question) {
    const err = new Error("Question not found.");
    (err as any).statusCode = 404;
    throw err;
  }
  if (question.quiz.authorId !== authorId) {
    const err = new Error("You can only edit questions in your own quizzes.");
    (err as any).statusCode = 403;
    throw err;
  }

  // If options are provided, replace them all
  if (data.options) {
    await prisma.option.deleteMany({ where: { questionId } });
    await Promise.all(
      data.options.map((o) =>
        prisma.option.create({
          data: { text: o.text, isCorrect: o.isCorrect, questionId },
        })
      )
    );
  }

  return prisma.question.update({
    where: { id: questionId },
    data: {
      text: data.text,
      type: data.type,
      imageUrl: data.imageUrl,
      answerType: data.answerType,
      order: data.order,
      points: data.points,
    },
    include: { options: true },
  });
}

// ─── Delete Question ─────────────────────────────────────────
export async function deleteQuestion(questionId: string, authorId: string) {
  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: { quiz: true },
  });
  if (!question) {
    const err = new Error("Question not found.");
    (err as any).statusCode = 404;
    throw err;
  }
  if (question.quiz.authorId !== authorId) {
    const err = new Error("You can only delete questions in your own quizzes.");
    (err as any).statusCode = 403;
    throw err;
  }

  await prisma.question.delete({ where: { id: questionId } });
  return { message: "Question deleted successfully." };
}
