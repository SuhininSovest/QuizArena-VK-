/**
 * src/socket/handlers/disconnect.handler.ts
 * Handles player disconnections gracefully.
 * The player's data is kept in the session so their scores persist.
 */
import { Socket, Server as SocketServer } from "socket.io";
import { prisma } from "../../config/prisma";
import { PlayerInfo } from "../../types";

export function registerDisconnectHandler(socket: Socket, io: SocketServer) {
  socket.on("disconnect", async (reason: string) => {
    const user = socket.data.user;
    const roomCode = socket.data.roomCode;
    const sessionId = socket.data.sessionId;

    console.log(`🔌 ${user?.email ?? "Unknown"} disconnected (reason: ${reason})`);

    // If the player was in a room, notify remaining players
    if (roomCode && sessionId) {
      try {
        // Get the player's name
        const playerUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { name: true },
        });

        // Get remaining players in the session
        const remainingPlayers = await prisma.sessionPlayer.findMany({
          where: { sessionId },
          include: { user: { select: { id: true, name: true } } },
        });

        const players: PlayerInfo[] = remainingPlayers.map((p) => ({
          userId: p.userId,
          name: p.user.name,
          score: p.score,
        }));

        // Notify the room that a player left
        // NOTE: We do NOT delete the SessionPlayer — their score data is preserved
        socket.to(roomCode).emit("player-left", {
          userId: user.id,
          playerName: playerUser?.name ?? "Unknown",
          players,
        });

        console.log(`  → Notified room ${roomCode} about departure`);
      } catch (error: any) {
        console.error("Error handling disconnect:", error.message);
      }
    }
  });
}
