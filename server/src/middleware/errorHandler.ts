/**
 * src/middleware/errorHandler.ts
 * Global Express error handler — catches all unhandled errors and returns JSON.
 */
import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error("🔥 Unhandled error:", err.message);
  if (process.env.NODE_ENV === "development") {
    console.error(err.stack);
  }

  const statusCode = (err as any).statusCode ?? 500;
  res.status(statusCode).json({
    error: err.message || "Internal server error",
  });
}
