import { io, Socket } from "socket.io-client";

const SOCKET_SERVER_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:5000");

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  const token = localStorage.getItem("shopease_token");

  if (!socket) {
    socket = io(SOCKET_SERVER_URL, {
      auth: { token: token || undefined, guest: !token },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("⚡ Real-time WebSocket connected:", socket?.id);
    });

    socket.on("connect_error", (err) => {
      console.warn("⚠️ WebSocket connection warning:", err.message);
    });

    socket.on("disconnect", (reason) => {
      console.log("🔌 WebSocket disconnected:", reason);
    });

    // Global listener for instant system maintenance broadcasts
    socket.on("system:maintenance", (data) => {
      console.log("⚡ [WebSocket] Real-time system:maintenance event:", data);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("shopease:maintenance_toggled", { detail: data })
        );
      }
    });
  } else if (socket.disconnected) {
    socket.auth = { token: token || undefined };
    socket.connect();
  }

  return socket;
};

export const updateSocketAuth = (token: string | null): void => {
  if (socket) {
    socket.auth = { token: token || undefined };
    if (socket.connected) {
      socket.disconnect().connect();
    }
  }
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
