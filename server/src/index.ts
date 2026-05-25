/**
 * src/index.ts
 * Application entry point.
 * Sets up Express, mounts routes, attaches Socket.IO, and starts the server.
 */
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import http from "http";

import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import authRoutes from "./routes/auth.routes";
import quizRoutes from "./routes/quiz.routes";
import sessionRoutes from "./routes/session.routes";
import { initializeSocket } from "./socket";

// ─── Create Express App ────────────────────────────────────
const app = express();

// ─── Middleware ─────────────────────────────────────────────
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));

// ─── Health Check ──────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── API Routes ────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/sessions", sessionRoutes);

// ─── Global Error Handler ──────────────────────────────────
app.use(errorHandler);

// ─── Create HTTP Server & Attach Socket.IO ─────────────────
const httpServer = http.createServer(app);
const io = initializeSocket(httpServer);

// ─── Start Server ──────────────────────────────────────────
httpServer.listen(env.PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║           🎯 Quiz App Server Running             ║
╠══════════════════════════════════════════════════╣
║  HTTP:   http://localhost:${env.PORT}                  ║
║  Socket: ws://localhost:${env.PORT}                    ║
║  Client: ${env.CLIENT_URL}                  ║
╚══════════════════════════════════════════════════╝
  `);
});

// ─── Graceful Shutdown ─────────────────────────────────────
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received. Shutting down gracefully...");
  io.close();
  httpServer.close(() => {
    console.log("👋 Server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\n🛑 SIGINT received. Shutting down gracefully...");
  io.close();
  httpServer.close(() => {
    console.log("👋 Server closed.");
    process.exit(0);
  });
});

export { app, httpServer, io };
