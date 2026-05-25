/**
 * src/socket/index.ts
 * Socket.IO server initialization and handler registration.
 */
import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { env } from "../config/env";
import { socketAuthMiddleware } from "./middleware/socketAuth";
import { registerRoomHandlers } from "./handlers/room.handler";
import { registerGameHandlers } from "./handlers/game.handler";
import { registerDisconnectHandler } from "./handlers/disconnect.handler";

export function initializeSocket(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Apply authentication middleware to all socket connections
  io.use(socketAuthMiddleware);

  // Handle new connections
  io.on("connection", (socket) => {
    const user = socket.data.user;
    console.log(`🔗 Socket connected: ${user.email} (${socket.id})`);

    // Register all event handlers
    registerRoomHandlers(socket, io);
    registerGameHandlers(socket, io);
    registerDisconnectHandler(socket, io);
  });

  console.log("🔌 Socket.IO initialized");
  return io;
}
