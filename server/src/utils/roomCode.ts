/**
 * src/utils/roomCode.ts
 * Generates unique 6-character uppercase alphanumeric room codes.
 */
import { prisma } from "../config/prisma";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CODE_LENGTH = 6;

/** Generate a random room code string */
function generate(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
  }
  return code;
}

/**
 * Generate a unique room code that doesn't collide with any active session.
 * Retries up to 10 times (collision is extremely unlikely with 36^6 ≈ 2 billion combos).
 */
export async function generateUniqueRoomCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = generate();
    const existing = await prisma.session.findUnique({ where: { roomCode: code } });
    if (!existing) return code;
  }
  throw new Error("Failed to generate a unique room code after 10 attempts");
}
