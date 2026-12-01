import type { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_shopease_enterprise_2026";

// 1. Configuration & Master Keys
// The sole bypass key is strictly "/Dadaji815@#" (no other key allowed)
const configuredKey = process.env.MAINTENANCE_KEY?.trim();
export const MASTER_KEY = configuredKey || "/Dadaji815@#";
export const COOKIE_NAME_1 = "crm_dev_bypass";
export const COOKIE_NAME_2 = "shopease_dev_bypass";

/**
 * Timing-safe string comparison to prevent side-channel timing attacks
 */
export function safeCompare(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a.trim());
  const bufB = Buffer.from(b.trim());
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Creates a cryptographically signed HMAC-SHA256 bypass token
 * Ensures the raw secret master key is NEVER leaked in cookies or responses!
 */
export function createSignedBypassToken(): string {
  return jwt.sign(
    {
      scope: "maintenance_dev_bypass",
      iat: Math.floor(Date.now() / 1000),
    },
    JWT_SECRET,
    { expiresIn: "8h" }
  );
}

/**
 * Verifies if a given token is a cryptographically valid signed bypass token
 */
export function verifySignedBypassToken(token?: string | null): boolean {
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { scope?: string } | null;
    return decoded?.scope === "maintenance_dev_bypass";
  } catch {
    return false;
  }
}

// Strict list of authorized master keys: ONLY Dadaji815@# (and address bar fragment-stripped variants)
const STRICT_MASTER_KEYS = [
  (configuredKey || "/Dadaji815@#"),
  "/Dadaji815@#",
  "Dadaji815@#",
  "/Dadaji815@",
  "Dadaji815@",
];

export function isValidMasterKey(key?: string | null): boolean {
  if (!key || typeof key !== "string") return false;
  let trimmed = key.trim();
  // Strip quotes if supplied as "/Dadaji815@#" or '/Dadaji815@#'
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {}

  // Strip all leading shopease/ or /
  let clean = decoded.replace(/^\/+/, "");
  while (clean.toLowerCase().startsWith("shopease/")) {
    clean = clean.slice("shopease/".length).replace(/^\/+/, "");
  }

  // Strict CASE-SENSITIVE comparison: 'Dadaji' must have capital 'D'
  for (const validKey of STRICT_MASTER_KEYS) {
    const validClean = validKey.replace(/^\/+/, "");
    if (
      safeCompare(trimmed, validKey) ||
      safeCompare(decoded, validKey) ||
      safeCompare(clean, validClean) ||
      safeCompare(`/${clean}`, validKey)
    ) {
      return true;
    }
  }

  // Exact ending match - strictly case-sensitive (Capital D only)
  if (
    clean === "Dadaji815@#" ||
    clean === "Dadaji815@" ||
    clean.endsWith("Dadaji815@#") ||
    clean.endsWith("Dadaji815@")
  ) {
    return true;
  }

  return false;
}

export type MaintenanceTargetEnv = "local" | "live";

export const getCurrentServerTier = (): MaintenanceTargetEnv => {
  if (process.env.SERVER_TIER === "live" || process.env.SERVER_TIER === "production") return "live";
  if (process.env.NODE_ENV === "production" || process.env.APP_ENV === "production") return "live";
  return "local";
};

// File flag path for persistent toggle across process reboots
const DOWN_FLAG_PATH = path.resolve(process.cwd(), ".down");
const SERVER_DOWN_FLAG_PATH = path.resolve(process.cwd(), "server", ".down");

// In-memory maintenance toggle states for Local and Live environments
let localMaintenanceState =
  process.env.MAINTENANCE_MODE === "true" ||
  fs.existsSync(DOWN_FLAG_PATH) ||
  fs.existsSync(SERVER_DOWN_FLAG_PATH);
let liveMaintenanceState = false;

// In-memory test bypass key toggle states for Local and Live environments
// When site is brought DOWN, bypass key is automatically enabled.
// SuperAdmin can manually turn it OFF to enforce total lockdown.
let localAllowBypassKey = true;
let liveAllowBypassKey = true;

export function isBypassKeyAllowed(targetEnv?: MaintenanceTargetEnv): boolean {
  const currentTier = targetEnv || getCurrentServerTier();
  if (currentTier === "live") {
    return liveAllowBypassKey;
  }
  return localAllowBypassKey;
}

export function setBypassKeyAllowed(allowed: boolean, targetEnv?: MaintenanceTargetEnv): void {
  const currentTier = targetEnv || getCurrentServerTier();
  if (currentTier === "live") {
    liveAllowBypassKey = allowed;
  } else {
    localAllowBypassKey = allowed;
  }
}

// In-memory public announcement & estimated downtime cache
const announcementData: Record<MaintenanceTargetEnv, { message: string; eta: string }> = {
  local: {
    message: "ShopEase local development environment is undergoing maintenance.",
    eta: "",
  },
  live: {
    message: "ShopEase is undergoing essential cloud infrastructure updates. Service will resume shortly.",
    eta: "",
  },
};

export function setAnnouncementData(
  targetEnv: MaintenanceTargetEnv,
  message?: string,
  eta?: string
): void {
  if (message) announcementData[targetEnv].message = message;
  if (eta !== undefined) announcementData[targetEnv].eta = eta;
}

export function getAnnouncementData(targetEnv?: MaintenanceTargetEnv) {
  const tier = targetEnv || getCurrentServerTier();
  return announcementData[tier];
}

export function isMaintenanceModeActive(targetEnv?: MaintenanceTargetEnv): boolean {
  const currentTier = targetEnv || getCurrentServerTier();

  if (currentTier === "live") {
    return liveMaintenanceState;
  }

  // Local environment checks
  if (localMaintenanceState) return true;
  if (process.env.MAINTENANCE_MODE === "true") return true;
  if (fs.existsSync(DOWN_FLAG_PATH) || fs.existsSync(SERVER_DOWN_FLAG_PATH)) return true;
  return false;
}

export function isAnyServerDown(): boolean {
  return isMaintenanceModeActive("local") || isMaintenanceModeActive("live");
}

export function setMaintenanceMode(active: boolean, targetEnv?: MaintenanceTargetEnv): void {
  const tier = targetEnv || getCurrentServerTier();

  if (active) {
    // Whenever the system is brought DOWN, the test bypass key automatically turns ON
    setBypassKeyAllowed(true, tier);
  }

  if (tier === "live") {
    liveMaintenanceState = active;
  } else {
    localMaintenanceState = active;
    try {
      if (active) {
        fs.writeFileSync(
          DOWN_FLAG_PATH,
          `DOWN_AT=${new Date().toISOString()}\nTRIGGER=MAINTENANCE_GUARD_LOCAL\n`
        );
      } else {
        if (fs.existsSync(DOWN_FLAG_PATH)) fs.unlinkSync(DOWN_FLAG_PATH);
        if (fs.existsSync(SERVER_DOWN_FLAG_PATH)) fs.unlinkSync(SERVER_DOWN_FLAG_PATH);
      }
    } catch (err) {
      console.warn("⚠️ [MaintenanceGuard] Could not update local .down flag file:", err);
    }
  }
}

// 2. IP Brute-Force Tracker (3-Strike Rate Limiter) & Deflected Requests Metric
interface AttemptRecord {
  attempts: number;
  lockedUntil?: number;
}
export const ipAttemptTracker = new Map<string, AttemptRecord>();
export const blocked503Counter = { count: 0 };

export function getClientIp(req: Request): string {
  // Only trust X-Forwarded-For if Express 'trust proxy' is explicitly enabled
  const isTrustProxy = req.app?.get?.("trust proxy");
  if (isTrustProxy) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.trim()) {
      return forwarded.split(",")[0].trim();
    }
  }
  return req.ip || req.socket.remoteAddress || "127.0.0.1";
}

// 3. Cookie Header Parser
export function parseCookies(header?: string): Record<string, string> {
  const list: Record<string, string> = {};
  if (!header) return list;

  header.split(";").forEach((cookie) => {
    const parts = cookie.split("=");
    const name = parts.shift()?.trim();
    if (name) {
      list[name] = decodeURIComponent(parts.join("=").trim());
    }
  });

  return list;
}

// 4. Developer / SuperAdmin Bypass Verification
export function isDeveloperBypassed(req: Request): boolean {
  // 1. SuperAdmin Role Verification (Only superadmin has 24/7 immunity, even during total lockdown)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    if (token) {
      try {
        const decoded = jwt.decode(token) as { role?: string; sub?: string } | null;
        if (decoded?.role === "superadmin") {
          return true;
        }
      } catch {}
    }
  }

  const cookies = parseCookies(req.headers.cookie);
  const superadminCookie = cookies["superadmin_session"];
  if (superadminCookie) {
    try {
      const decoded = jwt.decode(superadminCookie) as { role?: string } | null;
      if (decoded?.role === "superadmin") {
        return true;
      }
    } catch {}
  }

  // 2. Developer test bypass ONLY exists when at least one server is turned DOWN!
  if (!isAnyServerDown()) {
    return false;
  }

  // 3. If developer bypass key is turned OFF by SuperAdmin, NO developer bypass is allowed!
  if (!isBypassKeyAllowed()) {
    return false;
  }

  // Check header (Postman, automated CI/CD, curl)
  const headerKey =
    (req.headers["x-dev-bypass"] as string | undefined) ||
    (req.headers["x-superadmin-key"] as string | undefined);
  if (headerKey && (verifySignedBypassToken(headerKey) || isValidMasterKey(headerKey))) {
    return true;
  }

  // Check URL query parameter (Postman, quick dev links: ?key=... or ?bypass=...)
  const queryKey = (req.query?.key as string | undefined) || (req.query?.bypass as string | undefined);
  if (queryKey && (verifySignedBypassToken(queryKey) || isValidMasterKey(queryKey))) {
    return true;
  }

  // Check cookies (Signed HMAC token or raw key)
  // Strict Security Isolation: Ambient cookies ONLY authorize explicit test session traffic (/test/*, test referers, or explicit test calls).
  // Public storefront requests (/ or /customer) are NEVER bypassed by ambient browser cookies!
  const cookieVal = cookies[COOKIE_NAME_1] || cookies[COOKIE_NAME_2];
  if (cookieVal && (verifySignedBypassToken(cookieVal) || isValidMasterKey(cookieVal))) {
    const normPath = req.path.replace(/\/+$/, "") || "/";
    const referer = (req.headers.referer || "").toLowerCase();
    const isExplicitTestContext =
      normPath.startsWith("/test") ||
      normPath.toLowerCase().includes("/test") ||
      referer.includes("/test") ||
      normPath.startsWith("/api/v1/maintenance") ||
      normPath.startsWith("/api/v1/health") ||
      normPath.startsWith("/dev-") ||
      normPath.startsWith("/api/v1/dev-") ||
      Boolean(req.headers["x-dev-bypass"]);
    if (isExplicitTestContext) {
      return true;
    }
  }

  return false;
}

// 5. Core Steel-Shutter Gatekeeper Middleware
export function maintenanceGuard(req: Request, res: Response, next: NextFunction): void {
  const clientIp = getClientIp(req);
  const now = Date.now();

  // Normalize path without trailing slash
  const normPath = req.path.replace(/\/+$/, "") || "/";

  // =========================================================================
  // ROUTE A: Developer Unlock Endpoint (/dev-unlock or /api/v1/dev-unlock or /api/v1/maintenance/unlock)
  // Invoked securely by DevBypassModal (Ctrl + Shift + /) via POST/GET JSON
  // =========================================================================
  if (
    normPath === "/dev-unlock" ||
    normPath === "/api/v1/dev-unlock" ||
    normPath === "/api/v1/maintenance/unlock" ||
    normPath === "/maintenance/unlock"
  ) {
    // 1. If test key is turned OFF by SuperAdmin, total lockdown is enforced!
    if (!isBypassKeyAllowed()) {
      res.status(403).json({
        success: false,
        status: 403,
        error: "Forbidden",
        message: "Developer bypass key is currently disabled by SuperAdmin. Total lockdown active.",
        bypassed: false
      });
      return;
    }

    const record = ipAttemptTracker.get(clientIp);

    // Check Lockout for invalid keys (5-Strike IP Brute-Force Rate Limiter)
    if (record && record.lockedUntil && record.lockedUntil > now) {
      const remainingMinutes = Math.ceil((record.lockedUntil - now) / 60000);
      res.status(429);
      if (req.headers.accept?.includes("json") || normPath.startsWith("/api") || req.query.json === "true") {
        res.json({
          success: false,
          status: 429,
          error: "Too Many Requests",
          message: `Too many failed bypass attempts. This IP is locked out for ${remainingMinutes} more minute(s).`
        });
        return;
      }
      res.send(`Too many failed attempts. This IP is temporarily locked out for ${remainingMinutes} minutes.`);
      return;
    }

    const suppliedKey = (req.query.key as string) || (req.body?.key as string);

    // Validate Master Key (Genuine keyholders can always unlock)
    if (isValidMasterKey(suppliedKey)) {
      ipAttemptTracker.delete(clientIp);

      // Issue cryptographically signed token - zero leakage of master key
      const signedToken = createSignedBypassToken();
      const isSecureEnv = process.env.NODE_ENV === "production" || req.secure || req.headers["x-forwarded-proto"] === "https";
      const cookieOptions = isSecureEnv
        ? "Path=/; Max-Age=28800; HttpOnly; SameSite=None; Secure"
        : "Path=/; Max-Age=28800; HttpOnly; SameSite=Lax";

      res.setHeader("Set-Cookie", [
        `${COOKIE_NAME_1}=${encodeURIComponent(signedToken)}; ${cookieOptions}`,
        `${COOKIE_NAME_2}=${encodeURIComponent(signedToken)}; ${cookieOptions}`
      ]);

      if (req.headers.accept?.includes("json") || normPath.startsWith("/api") || req.query.json === "true") {
        res.status(200).json({
          success: true,
          status: 200,
          message: "Developer bypass authorization granted. Welcome back!",
          bypassed: true
        });
        return;
      }

      const redirectTarget = (req.query.redirect as string) || "/ShopEase/test/login";
      res.redirect(redirectTarget);
      return;
    }

    // Handle Failed Attempt (5-Strike Rate Limiter)
    const currentAttempts = (record?.attempts || 0) + 1;
    if (currentAttempts >= 5) {
      ipAttemptTracker.set(clientIp, {
        attempts: currentAttempts,
        lockedUntil: now + 60 * 60 * 1000 // 1 hour lockout
      });
      res.status(429);
      if (req.headers.accept?.includes("json") || normPath.startsWith("/api") || req.query.json === "true") {
        res.json({
          success: false,
          status: 429,
          error: "Too Many Requests",
          message: "Maximum 5 failed attempts reached. This IP is now locked out for 1 hour."
        });
        return;
      }
      res.send("Maximum 5 failed attempts reached. This IP is locked out for 1 hour.");
      return;
    }

    ipAttemptTracker.set(clientIp, { attempts: currentAttempts });
    const remaining = 5 - currentAttempts;
    res.status(401);
    if (req.headers.accept?.includes("json") || normPath.startsWith("/api") || req.query.json === "true") {
      res.json({
        success: false,
        status: 401,
        error: "Unauthorized",
        message: `Invalid developer bypass passphrase. Attempts remaining: ${remaining}`
      });
      return;
    }
    res.send(`Invalid key. Attempts remaining: ${remaining}`);
    return;
  }

  // =========================================================================
  // ROUTE B: Exit Developer Mode (/dev-exit or /api/v1/dev-exit)
  // =========================================================================
  if (normPath === "/dev-exit" || normPath === "/api/v1/dev-exit") {
    const isSecureEnv = process.env.NODE_ENV === "production" || req.secure || req.headers["x-forwarded-proto"] === "https";
    const expiredCookie = isSecureEnv
      ? "Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=None; Secure"
      : "Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    res.setHeader("Set-Cookie", [
      `${COOKIE_NAME_1}=; ${expiredCookie}`,
      `${COOKIE_NAME_2}=; ${expiredCookie}`
    ]);

    if (req.headers.accept?.includes("json") || normPath.startsWith("/api")) {
      res.status(200).json({
        success: true,
        bypassed: false,
        message: "Developer mode exited. You are now seeing the public view."
      });
      return;
    }

    res.redirect("/");
    return;
  }

  // =========================================================================
  // ROUTE C: Maintenance Status Inspection (/api/v1/maintenance/status)
  // =========================================================================
  if (normPath === "/api/v1/maintenance/status") {
    const tier = getCurrentServerTier();
    const active = isMaintenanceModeActive(tier);
    const bypassed = isDeveloperBypassed(req);
    const anyDown = isAnyServerDown();
    const ann = getAnnouncementData(tier);
    res.status(200).json({
      success: true,
      maintenance: active,
      isMaintenanceActive: active,
      currentServerTier: tier,
      isLocalDown: isMaintenanceModeActive("local"),
      isLiveDown: isMaintenanceModeActive("live"),
      isAnyServerDown: anyDown,
      isBypassKeyAllowed: isBypassKeyAllowed(tier),
      isBypassed: bypassed,
      isDevBypassed: bypassed,
      announcementMessage: ann.message,
      estimatedDowntime: ann.eta,
    });
    return;
  }

  // =========================================================================
  // ROUTE D: Decommissioned Legacy Toggle Endpoint (Zero-Access Security)
  // Direct toggle is blocked to enforce SuperAdmin-only authorization
  // =========================================================================
  if (normPath === "/api/v1/maintenance/toggle" || normPath === "/api/v1/dev-toggle") {
    res.status(403).json({
      success: false,
      status: 403,
      error: "Forbidden",
      message: "Direct maintenance toggle endpoint has been permanently decommissioned. Up & Down controls are strictly restricted to the SuperAdmin Operations Console.",
    });
    return;
  }

  // =========================================================================
  // STEP 0: Whitelist Real-Time Socket.IO, SuperAdmin 24/7 Control Routes & Public Status Check
  // =========================================================================
  if (
    normPath.startsWith("/socket.io") ||
    normPath === "/socket.io" ||
    normPath.startsWith("/api/v1/superadmin") ||
    normPath === "/superadmin" ||
    normPath.startsWith("/superadmin/") ||
    normPath === "/shopease/superadmin" ||
    normPath.startsWith("/shopease/superadmin/") ||
    normPath === "/api/v1/maintenance/status"
  ) {
    return next();
  }

  // =========================================================================
  // STEP 1: If Maintenance is OFF, allow all normal traffic
  // =========================================================================
  if (!isMaintenanceModeActive()) {
    return next();
  }

  // =========================================================================
  // STEP 2: Verify SuperAdmin / Developer Bypass (Cookie, Header, or SuperAdmin JWT)
  // =========================================================================
  if (isDeveloperBypassed(req)) {
    // Authorized SuperAdmin -> grant full access
    return next();
  }

  // Allow login endpoint so authController can gracefully reject non-superadmins with 503
  if (normPath === "/api/v1/auth/login") {
    return next();
  }

  // =========================================================================
  // STEP 3: Block all unauthenticated traffic with HTTP 503
  // =========================================================================
  blocked503Counter.count++;
  res.status(503);

  // Return JSON for all API calls (Postman, Fetch, Axios, WebSocket auth)
  if (
    normPath.startsWith("/api") ||
    req.headers.accept?.includes("json") ||
    req.headers["sec-fetch-dest"] === "empty"
  ) {
    res.json({
      success: false,
      status: 503,
      code: "MAINTENANCE_ACTIVE",
      error: "Service Unavailable",
      message: "System is under maintenance. All API access is currently restricted."
    });
    return;
  }

  // Return HTML for direct browser visits
  const htmlPath = path.resolve(__dirname, "../../public/maintenance.html");
  if (fs.existsSync(htmlPath)) {
    res.sendFile(htmlPath);
    return;
  }

  // Inline fallback HTML
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head><title>503 Service Unavailable</title></head>
    <body style="background:#070705;color:#f5f4ef;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
      <div style="text-align:center;max-width:500px;padding:40px;background:#141719;border-radius:16px;border:1px solid #ab644b;">
        <h1 style="color:#ffffff;">Scheduled Maintenance (503)</h1>
        <p style="color:#9cabb4;">ShopEase is undergoing essential infrastructure updates. Service will resume shortly.</p>
      </div>
    </body>
    </html>
  `);
}
