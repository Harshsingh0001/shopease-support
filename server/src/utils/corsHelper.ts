import { env } from "../config/env.js";

/**
 * Validates whether an incoming HTTP/WebSocket request origin is permitted
 * Supports localhost, local network IPs, configured CLIENT_URL (supports comma-separated list),
 * and standard cloud hosting platforms (Vercel, Netlify, Render, Railway).
 */
export function isAllowedOrigin(origin?: string): boolean {
  // Allow requests with no origin (e.g. mobile apps, curl, Postman, server-to-server)
  if (!origin) return true;

  // Allow localhost / loopback on any port (5173, 5174, 4173, 3000, etc.)
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return true;
  }

  // Non-production allows all origins for seamless local and LAN testing
  if (env.NODE_ENV !== "production") {
    return true;
  }

  // Check configured CLIENT_URL (supports comma-separated origins, wildcard '*')
  const allowed = env.CLIENT_URL.split(",").map((s) => s.trim().replace(/\/+$/, ""));
  const cleanOrigin = origin.replace(/\/+$/, "");
  if (allowed.includes("*") || allowed.includes(cleanOrigin)) {
    return true;
  }

  // Auto-allow standard production & preview deployment domains
  try {
    const hostname = new URL(origin).hostname;
    if (/\.(vercel\.app|netlify\.app|onrender\.com|railway\.app)$/.test(hostname)) {
      return true;
    }
  } catch {
    // Malformed URL, reject
    return false;
  }

  return false;
}
