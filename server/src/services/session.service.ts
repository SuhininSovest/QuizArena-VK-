/**
 * src/services/session.service.ts
 * Business logic for querying quiz sessions and leaderboards.
 */
import { prisma } from "../config/prisma";

// ─── List Sessions for a User ────────────────────────────────
export async function listSessions(userId: string, role: string) {
  if (role === "ORGANIZER") {
    // Organizers see sessions for their own quizzes
    return prisma.session.findMany({
      where: { quiz: { authorId: userId } },
      include: {
        quiz: { select: { id: true, title: true } },
        _count: { select: { players: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // Participants see sessions they have joined
  return prisma.session.findMany({
    where: { players: { some: { userId } } },
    include: {
      quiz: { select: { id: true, title: true } },
      _count: { select: { players: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

// ─── Get Session Detail with Leaderboard ─────────────────────
export async function getSessionById(sessionId: string) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      quiz: {
        select: { id: true, title: true, description: true, category: true, timeLimit: true },
      },
      players: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { score: "desc" },
      },
      answers: {
        orderBy: { answeredAt: "asc" },
      },
    },
  });

  if (!session) {
    const err = new Error("Session not found.");
    (err as any).statusCode = 404;
    throw err;
  }

  // Build leaderboard from players
  const leaderboard = session.players.map((p, index) => ({
    rank: index + 1,
    userId: p.userId,
    name: p.user.name,
    score: p.score,
  }));

  return { ...session, leaderboard };
}
