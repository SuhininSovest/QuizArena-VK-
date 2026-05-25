/**
 * src/socket/handlers/room.handler.ts
 * Handles room lifecycle events: creating and joining quiz rooms.
 */
import { Socket, Server as SocketServer } from "socket.io";
import { prisma } from "../../config/prisma";
import { generateUniqueRoomCode } from "../../utils/roomCode";
import {
  CreateRoomPayload,
  JoinRoomPayload,
  PlayerInfo,
} from "../../types";

export function registerRoomHandlers(socket: Socket, io: SocketServer) {
  const user = socket.data.user;

  // ─── Create Room ─────────────────────────────────────────
  socket.on("create-room", async (payload: CreateRoomPayload) => {
    try {
      const { quizId } = payload;

      // Verify the quiz exists and belongs to this organizer
      const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
      if (!quiz) {
        socket.emit("error", { message: "Quiz not found." });
        return;
      }
      if (quiz.authorId !== user.id) {
        socket.emit("error", { message: "Only the quiz author can create a room." });
        return;
      }

      // Generate a unique room code
      const roomCode = await generateUniqueRoomCode();

      // Create session in DB
      const session = await prisma.session.create({
        data: {
          roomCode,
          status: "LOBBY",
          quizId,
        },
      });

      // Store session info on the socket for later use
      socket.data.sessionId = session.id;
      socket.data.roomCode = roomCode;

      // Join the socket.io room
      socket.join(roomCode);

      console.log(`🏠 Room ${roomCode} created by ${user.email} for quiz "${quiz.title}"`);

      socket.emit("room-created", {
        sessionId: session.id,
        roomCode,
      });
    } catch (error: any) {
      console.error("Error creating room:", error.message);
      socket.emit("error", { message: "Failed to create room." });
    }
  });

  // ─── Join Room ───────────────────────────────────────────
  socket.on("join-room", async (payload: JoinRoomPayload) => {
    try {
      const { roomCode } = payload;

      // Find the session
      const session = await prisma.session.findUnique({
        where: { roomCode },
        include: {
          players: {
            include: { user: { select: { id: true, name: true } } },
          },
        },
      });

      if (!session) {
        socket.emit("error", { message: "Room not found. Check the room code." });
        return;
      }

      if (session.status !== "LOBBY" && session.status !== "ACTIVE") {
        socket.emit("error", { message: "This session is no longer accepting players." });
        return;
      }

      // Check if player is already in the session
      const existingPlayer = session.players.find((p) => p.userId === user.id);

      if (!existingPlayer) {
        // Add player to the session
        await prisma.sessionPlayer.create({
          data: {
            sessionId: session.id,
            userId: user.id,
          },
        });
      }

      // Store session info on the socket
      socket.data.sessionId = session.id;
      socket.data.roomCode = roomCode;

      // Join the socket.io room
      socket.join(roomCode);

      // Fetch updated player list
      const updatedPlayers = await prisma.sessionPlayer.findMany({
        where: { sessionId: session.id },
        include: { user: { select: { id: true, name: true } } },
      });

      const players: PlayerInfo[] = updatedPlayers.map((p) => ({
        userId: p.userId,
        name: p.user.name,
        score: p.score,
      }));

      // Fetch player name
      const playerUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { name: true },
      });

      console.log(`👤 ${playerUser?.name ?? user.email} joined room ${roomCode}`);

      // Send confirmation to the joining player
      socket.emit("joined", {
        sessionId: session.id,
        roomCode,
        players,
      });

      // Notify all other players in the room
      socket.to(roomCode).emit("player-joined", {
        player: {
          userId: user.id,
          name: playerUser?.name ?? "Unknown",
          score: 0,
        },
        players,
      });
    } catch (error: any) {
      console.error("Error joining room:", error.message);
      socket.emit("error", { message: "Failed to join room." });
    }
  });
}
