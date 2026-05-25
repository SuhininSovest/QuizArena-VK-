/**
 * prisma/seed.ts
 * Seeds the database with sample users, a quiz, questions, and options.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ── Create Users ─────────────────────────────────────────
  const passwordHash = await bcrypt.hash("password123", 10);

  const organizer = await prisma.user.upsert({
    where: { email: "organizer@test.com" },
    update: {},
    create: {
      email: "organizer@test.com",
      passwordHash,
      name: "Quiz Master",
      role: "ORGANIZER",
    },
  });
  console.log(`  ✅ Organizer: ${organizer.email} (${organizer.id})`);

  const participant = await prisma.user.upsert({
    where: { email: "player@test.com" },
    update: {},
    create: {
      email: "player@test.com",
      passwordHash,
      name: "Player One",
      role: "PARTICIPANT",
    },
  });
  console.log(`  ✅ Participant: ${participant.email} (${participant.id})`);

  // ── Create Sample Quiz ───────────────────────────────────
  // Delete existing quizzes by this organizer to avoid duplicates on re-seed
  await prisma.quiz.deleteMany({ where: { authorId: organizer.id } });

  const quiz = await prisma.quiz.create({
    data: {
      title: "General Knowledge Quiz",
      description: "Test your general knowledge with these fun questions!",
      category: "General",
      timeLimit: 30,
      isPublished: true,
      authorId: organizer.id,
      questions: {
        create: [
          {
            text: "What is the capital of France?",
            type: "TEXT",
            answerType: "SINGLE",
            order: 0,
            points: 10,
            options: {
              create: [
                { text: "London", isCorrect: false },
                { text: "Berlin", isCorrect: false },
                { text: "Paris", isCorrect: true },
                { text: "Madrid", isCorrect: false },
              ],
            },
          },
          {
            text: "Which of the following are programming languages?",
            type: "TEXT",
            answerType: "MULTIPLE",
            order: 1,
            points: 15,
            options: {
              create: [
                { text: "Python", isCorrect: true },
                { text: "HTML", isCorrect: false },
                { text: "JavaScript", isCorrect: true },
                { text: "Photoshop", isCorrect: false },
              ],
            },
          },
          {
            text: "What is the largest planet in our solar system?",
            type: "TEXT",
            answerType: "SINGLE",
            order: 2,
            points: 10,
            options: {
              create: [
                { text: "Mars", isCorrect: false },
                { text: "Jupiter", isCorrect: true },
                { text: "Saturn", isCorrect: false },
                { text: "Neptune", isCorrect: false },
              ],
            },
          },
        ],
      },
    },
    include: {
      questions: { include: { options: true } },
    },
  });

  console.log(`  ✅ Quiz: "${quiz.title}" with ${quiz.questions.length} questions`);
  console.log("\n🎉 Seed completed successfully!");
  console.log("\n📋 Test credentials:");
  console.log("   Organizer  →  organizer@test.com / password123");
  console.log("   Player     →  player@test.com    / password123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
