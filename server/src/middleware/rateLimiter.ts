import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const isTestEnv = env.NODE_ENV === "test";

/**
 * Global API rate limiter:
 * 2000 requests per 15-minute window (unlimited in development / localhost)
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 0 : (env.NODE_ENV === "production" ? 2000 : 20000),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: "fail",
    message: "Too many requests from this IP. Please try again after 15 minutes.",
  },
  skip: (req) => {
    if (isTestEnv || env.NODE_ENV !== "production") return true;
    const clientIp = req.ip || req.socket.remoteAddress || "";
    return clientIp.includes("127.0.0.1") || clientIp === "::1" || clientIp.includes("localhost");
  },
});

/**
 * Strict Auth rate limiter:
 * Protects against brute force while exempting local development and official demo accounts
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 0 : (env.NODE_ENV === "production" ? 50 : 5000),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: "fail",
    message: "Too many authentication attempts. Please try again after 15 minutes.",
  },
  skip: (req) => {
    if (isTestEnv || env.NODE_ENV !== "production") return true;
    const clientIp = req.ip || req.socket.remoteAddress || "";
    if (clientIp.includes("127.0.0.1") || clientIp === "::1" || clientIp.includes("localhost")) {
      return true;
    }
    const email = req.body?.email;
    if (typeof email === "string" && email.endsWith("@shopease.local")) {
      return true;
    }
    return false;
  },
});

/**
 * AI Query rate limiter:
 * 60 queries per minute
 * Protects LLM quotas, token usage, and prevents automated spam
 */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTestEnv ? 0 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: "fail",
    message: "AI query rate limit reached. Please wait a moment before asking again.",
  },
  skip: () => isTestEnv,
});
