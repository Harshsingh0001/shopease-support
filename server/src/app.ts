import path from "path";
import fs from "fs";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { isAllowedOrigin } from "./utils/corsHelper.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { globalLimiter } from "./middleware/rateLimiter.js";
import { AppError } from "./utils/AppError.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import knowledgeRoutes from "./routes/knowledgeRoutes.js";
import adminKnowledgeRoutes from "./routes/adminKnowledgeRoutes.js";
import supportAiRoutes from "./routes/supportAiRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import voiceRoutes from "./routes/voiceRoutes.js";
import superAdminRoutes from "./routes/superAdminRoutes.js";
import { maintenanceGuard } from "./middleware/maintenanceGuard.js";

const app = express();

// Disable X-Powered-By to prevent framework fingerprinting in Postman / curl
app.disable("x-powered-by");

// Security HTTP headers with cross-origin resource policy enabled
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    hidePoweredBy: true,
  })
);

// Cross-Origin Resource Sharing (supports dev ports, configured domains, Vercel/Netlify/Render previews)
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "x-dev-bypass", "x-superadmin-key"],
  })
);

// Body parser (JSON and URL-encoded for telephony webhooks & maintenance unlock)
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// =========================================================================
// LINE 1 GATEKEEPER: Up & Down Maintenance Guard (The Steel Shutter Model)
// Intercepts all traffic before auth, routes, or controllers
// =========================================================================
app.use(maintenanceGuard);

// Health-check endpoint
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ShopEase AI Support API is running smoothly",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// Rate limiting for API stability and abuse prevention
app.use("/api/v1", globalLimiter);

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/tickets", ticketRoutes);
app.use("/api/v1/knowledge", knowledgeRoutes);
app.use("/api/v1/admin/knowledge", adminKnowledgeRoutes);
app.use("/api/v1/support", supportAiRoutes);
app.use("/api/v1/conversations", conversationRoutes);
app.use("/api/v1/voice", voiceRoutes);
app.use("/api/v1/superadmin", superAdminRoutes);

// Serve built client SPA assets when client/dist exists (production fullstack support)
const clientDistPath = path.resolve(process.cwd(), "client", "dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get("/*splat", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

// 404 Route Handler for any unmatched route
app.use((req, _res, next) => {
  next(AppError.notFound(`Cannot find route ${req.method} ${req.originalUrl} on this server`));
});

// Centralized Error Handling Middleware (must be last)
app.use(errorHandler);

export default app;
