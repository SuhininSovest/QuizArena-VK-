/**
 * src/services/auth.service.ts
 * Business logic for user authentication: register, login, getMe.
 */
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { AuthPayload } from "../types";

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = "7d";

/** Generate a signed JWT for the given user */
function generateToken(user: { id: string; email: string; role: string }): string {
  const payload: AuthPayload = { id: user.id, email: user.email, role: user.role };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/** Register a new user */
export async function register(data: {
  email: string;
  password: string;
  name: string;
  role: string;
}) {
  // Check if email is already taken
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    const err = new Error("Email is already registered.");
    (err as any).statusCode = 409;
    throw err;
  }

  // Validate role
  if (!["ORGANIZER", "PARTICIPANT"].includes(data.role)) {
    const err = new Error('Role must be "ORGANIZER" or "PARTICIPANT".');
    (err as any).statusCode = 400;
    throw err;
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      name: data.name,
      role: data.role,
    },
  });

  const token = generateToken(user);

  return {
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  };
}

/** Login with email + password */
export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error("Invalid email or password.");
    (err as any).statusCode = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error("Invalid email or password.");
    (err as any).statusCode = 401;
    throw err;
  }

  const token = generateToken(user);

  return {
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  };
}

/** Get the current user profile by ID */
export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  if (!user) {
    const err = new Error("User not found.");
    (err as any).statusCode = 404;
    throw err;
  }

  return user;
}
