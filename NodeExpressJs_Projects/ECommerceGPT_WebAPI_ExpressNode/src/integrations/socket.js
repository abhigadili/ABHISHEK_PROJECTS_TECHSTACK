/**
 * Socket.IO real-time gateway. JWT handshake (auth.token or Authorization header), rooms: user:{id}, order:{id}, role:{name}.
 * Server events: notification, order:status, shipment:status, inventory:low. Client may `track:order` {orderId} (access checked) to join an order room.
 * With Redis available the Redis adapter is attached so several cluster workers share rooms.
 */
import { Server } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import { config } from "../config/environment.js";
import { redis, redisDuplicate } from "../config/redis.js";
import { verifyAccessToken } from "../middleware/auth.js";
import { logger } from "../config/logger.js";

export class SocketGateway {
  io = null;
  attach(httpServer, { orderService }) {
    this.io = new Server(httpServer, {
      cors: { origin: config.corsOrigins, credentials: true },
      path: "/socket.io",
    });
    if (config.redis.enabled) {
      const pub = redis();
      const sub = redisDuplicate();
      this.io.adapter(createAdapter(pub, sub));
    }
    this.io.use(async (socket, next) => {
      try {
        const raw =
          socket.handshake.auth?.token ??
          String(socket.handshake.headers.authorization ?? "").replace(
            /^Bearer /i,
            "",
          );
        if (!raw) return next(new Error("unauthorized"));
        socket.data.user = await verifyAccessToken(raw);
        next();
      } catch {
        next(new Error("unauthorized"));
      }
    });
    this.io.on("connection", (socket) => {
      const u = socket.data.user;
      socket.join(`user:${u.id}`);
      for (const r of u.roles) socket.join(`role:${r}`);
      socket.emit("ready", { userId: u.id, roles: u.roles });
      socket.on("track:order", async ({ orderId }, ack) => {
        try {
          await orderService.assertAccess(Number(orderId), u);
          socket.join(`order:${orderId}`);
          ack?.({ ok: true });
        } catch {
          ack?.({ ok: false, error: "forbidden" });
        }
      });
      socket.on("untrack:order", ({ orderId }) =>
        socket.leave(`order:${orderId}`),
      );
    });
    logger.info("socket.io attached");
    return this.io;
  }
  toUser(id, event, data) {
    this.io?.to(`user:${id}`).emit(event, data);
  }
  toOrder(id, event, data) {
    this.io?.to(`order:${id}`).emit(event, data);
  }
  toRole(role, event, data) {
    this.io?.to(`role:${role}`).emit(event, data);
  }
  async close() {
    await new Promise((r) => (this.io ? this.io.close(r) : r()));
  }
}
