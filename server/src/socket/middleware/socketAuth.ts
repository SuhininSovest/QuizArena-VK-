/**
 * src/socket/middleware/socketAuth.ts
 * Socket.IO middleware that authenticates connections via JWT.
 */
import { Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AuthPayload } from "../../types";

/**
 * Verifies the JWT token from socket.handshake.auth.token
 * and attaches user data to socket.data.
 */
export function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void) {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required. Provide a token in handshake.auth.token."));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;

    // Attach user info to socket.data so handlers can access it
    socket.data.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(new Error("Invalid or expired token."));
  }
}
