/**
 * src/config/env.ts
 * Validates and exports environment variables.
 */
import dotenv from "dotenv";
dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  PORT: parseInt(requireEnv("PORT", "4000"), 10),
  DATABASE_URL: requireEnv("DATABASE_URL"),
  JWT_SECRET: requireEnv("JWT_SECRET"),
  CLIENT_URL: requireEnv("CLIENT_URL", "http://localhost:3000"),
} as const;
