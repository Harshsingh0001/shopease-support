import { Server as HttpServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { isAllowedOrigin } from "../utils/corsHelper.js";
import User, { type UserRole } from "../models/User.js";
import Ticket from "../models/Ticket.js";
import {
  isMaintenanceModeActive,
  getCurrentServerTier,
  isAnyServerDown,
} from "../middleware/maintenanceGuard.js";

export interface SocketUser {
  id: string;
  name: string;
  role: UserRole;
}

export interface AuthenticatedSocket extends Socket {
  data: {
    user?: SocketUser | null;
  };
}

let io: SocketIOServer | null = null;

export const initSocketServer = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not allowed by CORS`), false);
        }
      },
      credentials: true,
    },
    pingTimeout: 20000,
    pingInterval: 10000,
  });

  // 1. Authentication Middleware for WebSockets (Supports Authenticated & Guest connections)
  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization
        ? socket.handshake.headers.authorization.replace("Bearer ", "")
        : null);

    const isGuest = Boolean(socket.handshake.auth?.guest) || Boolean(socket.handshake.query?.guest);

    if (!token) {
      if (isGuest) {
        // Allow unauthenticated guest connections for public system broadcasts (e.g. maintenance state)
        (socket as AuthenticatedSocket).data.user = null;
        return next();
      }
      return next(new Error("Authentication token required"));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string; role: UserRole };
      const user = await User.findById(decoded.sub).select("name role status").lean();

      if (!user || user.status === "suspended") {
        return next(new Error("Account suspended or not found"));
      }

      (socket as AuthenticatedSocket).data.user = {
        id: user._id.toString(),
        name: user.name,
        role: user.role,
      };

      next();
    } catch {
      return next(new Error("Invalid or expired authentication token"));
    }
  });

  // 2. Connection and Room Management
  io.on("connection", (socketRaw) => {
    const socket = socketRaw as AuthenticatedSocket;
    const user = socket.data?.user;

    // Immediately notify the newly connected client of current real-time maintenance status
    try {
      const tier = getCurrentServerTier();
      socket.emit("system:maintenance", {
        maintenance: isMaintenanceModeActive(tier),
        targetEnv: tier,
        isLocalDown: isMaintenanceModeActive("local"),
        isLiveDown: isMaintenanceModeActive("live"),
        isAnyServerDown: isAnyServerDown(),
        timestamp: new Date().toISOString(),
      });
    } catch (e) {
      console.warn("⚠️ [Socket] Error sending initial maintenance status:", e);
    }

    if (user) {
      const { id, role } = user;
      // Direct personal channel for notifications
      socket.join(`user:${id}`);

      // Staff channel for operational announcements & tickets
      if (role === "agent" || role === "supervisor" || role === "admin") {
        socket.join("channel:staff");
        socket.join(`role:${role}`);
      }
    }

    // Join isolated ticket room
    socket.on("ticket:join", async ({ ticketId }: { ticketId: string }) => {
      if (!user) {
        return socket.emit("error", { message: "Authentication required to join ticket chat" });
      }
      const { id, role } = user;
      try {
        const ticket = await Ticket.findById(ticketId).lean();
        if (!ticket) {
          return socket.emit("error", { message: "Ticket not found" });
        }

        // Customer Permission Check: Customers can only join their own ticket room
        if (role === "customer" && ticket.customerId.toString() !== id) {
          return socket.emit("error", { message: "Unauthorized ticket access" });
        }

        // Public room for ticket participants
        socket.join(`ticket:${ticketId}`);

        // Staff-only room for confidential internal notes
        if (role === "agent" || role === "supervisor" || role === "admin") {
          socket.join(`ticket:${ticketId}:staff`);
        }

        socket.emit("ticket:joined", { ticketId });
      } catch (err) {
        socket.emit("error", { message: "Failed to join ticket room" });
      }
    });

    // Leave ticket room
    socket.on("ticket:leave", ({ ticketId }: { ticketId: string }) => {
      socket.leave(`ticket:${ticketId}`);
      socket.leave(`ticket:${ticketId}:staff`);
      socket.emit("ticket:left", { ticketId });
    });

    // Typing Indicators
    socket.on("typing:start", ({ ticketId }: { ticketId: string }) => {
      if (!user) return;
      socket.to(`ticket:${ticketId}`).emit("typing:update", {
        ticketId,
        userName: user.name,
        userRole: user.role,
        isTyping: true,
      });
    });

    socket.on("typing:stop", ({ ticketId }: { ticketId: string }) => {
      if (!user) return;
      socket.to(`ticket:${ticketId}`).emit("typing:update", {
        ticketId,
        userName: user.name,
        userRole: user.role,
        isTyping: false,
      });
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error("Socket.io has not been initialized yet!");
  }
  return io;
};

export interface MaintenanceBroadcastPayload {
  maintenance: boolean;
  targetEnv: string;
  isMaintenanceActive?: boolean;
  isLocalDown?: boolean;
  isLiveDown?: boolean;
  isAnyServerDown?: boolean;
  announcementMessage?: string;
  estimatedDowntime?: string;
  timestamp?: string;
}

/**
 * Broadcast real-time system maintenance changes to all connected clients
 * Allows immediate transition into/out of maintenance screen without page refresh
 */
export const emitMaintenanceState = (payload: MaintenanceBroadcastPayload): void => {
  if (!io) return;
  console.log(
    `⚡ [WebSocket Broadcast] system:maintenance -> maintenance=${payload.maintenance} env=${payload.targetEnv}`
  );
  io.emit("system:maintenance", {
    ...payload,
    isMaintenanceActive: payload.maintenance,
    timestamp: payload.timestamp || new Date().toISOString(),
  });
};

/**
 * Broadcast new message with strict privacy barriers:
 * - Public messages: Broadcast to room `ticket:${ticketId}`
 * - Internal notes: Broadcast ONLY to `ticket:${ticketId}:staff`
 */
export const emitNewMessage = (ticketId: string, message: unknown): void => {
  if (!io) return;

  const msg = message as { visibility?: string };

  if (msg.visibility === "internal_note") {
    // ONLY staff receives confidential internal notes
    io.to(`ticket:${ticketId}:staff`).emit("message:new", message);
  } else {
    // Both customer and staff receive public messages
    io.to(`ticket:${ticketId}`).emit("message:new", message);
  }
};

/**
 * Broadcast newly created ticket to staff
 */
export const emitTicketCreated = (ticket: unknown): void => {
  if (!io) return;
  io.emit("ticket:created", ticket);
};

/**
 * Broadcast ticket status/priority changes
 */
export const emitTicketUpdated = (ticketId: string, ticket: unknown): void => {
  if (!io) return;
  io.to(`ticket:${ticketId}`).emit("ticket:updated", ticket);
};

export interface NotificationPayload {
  id: string;
  type:
    | "ticket_message"
    | "ticket_created"
    | "ticket_status"
    | "order_created"
    | "order_status"
    | "escalation"
    | "return_request";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkAction?: {
    panel: "customer" | "admin";
    view?: string;
    adminTab?: string;
    ticketId?: string;
    ticketNumber?: string;
    orderId?: string;
    orderNumber?: string;
  };
  metadata?: Record<string, unknown>;
}

/**
 * Emit real-time notification to a specific user (customer, agent, etc.)
 */
export const emitNotificationToUser = (
  userId: string,
  notification: NotificationPayload
): void => {
  if (!io) return;
  io.to(`user:${userId}`).emit("notification:new", notification);
};

/**
 * Emit real-time notification to all connected staff members (agents, supervisors, admins)
 */
export const emitNotificationToStaff = (
  notification: NotificationPayload
): void => {
  if (!io) return;
  io.to("channel:staff").emit("notification:new", notification);
};

/**
 * Broadcast newly placed order to staff
 */
export const emitOrderCreated = (order: unknown): void => {
  if (!io) return;
  io.to("channel:staff").emit("order:created", order);
};

/**
 * Broadcast order status/carrier updates
 */
export const emitOrderStatusUpdated = (
  customerId: string,
  order: unknown
): void => {
  if (!io) return;
  io.to(`user:${customerId}`).emit("order:status_updated", order);
  io.to("channel:staff").emit("order:status_updated", order);
};
