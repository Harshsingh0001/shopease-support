import { describe, it, before, after } from "node:test";
import assert from "node:assert";
import http from "node:http";
import jwt from "jsonwebtoken";
import app from "../app.js";
import {
  setMaintenanceMode,
  isValidMasterKey,
  isBypassKeyAllowed,
  setBypassKeyAllowed,
} from "../middleware/maintenanceGuard.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_shopease_enterprise_2026";

function makeRequest(
  options: http.RequestOptions,
  bodyData?: string
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode || 0, headers: res.headers, body: data }));
    });
    req.on("error", reject);
    if (bodyData) req.write(bodyData);
    req.end();
  });
}

describe("Dadaji815@# & Dadaji814@# Direct Path Bypass, /test/login Navigation & SuperAdmin Toggle Tests", () => {
  let server: http.Server;
  let port: number;

  before(async () => {
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, () => {
        const addr = server.address();
        if (addr && typeof addr === "object") {
          port = addr.port;
        }
        resolve();
      });
    });
    // Turn maintenance ON - auto-enables bypass key
    setMaintenanceMode(true);
  });

  after(async () => {
    // Reset maintenance to OFF and restore bypass key allowed
    setMaintenanceMode(false);
    setBypassKeyAllowed(true);
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("1. isValidMasterKey strictly recognizes ONLY /Dadaji815@# (Case Sensitive) and rejects other keys", () => {
    assert.strictEqual(isValidMasterKey("/Dadaji815@#"), true);
    assert.strictEqual(isValidMasterKey("Dadaji815@#"), true);
    assert.strictEqual(isValidMasterKey('"/Dadaji815@#"'), true);

    // Lowercase 'd' MUST BE REJECTED (Strict case sensitivity)
    assert.strictEqual(isValidMasterKey("/dadaji815@#"), false, "Must reject lowercase dadaji815@#");
    assert.strictEqual(isValidMasterKey("dadaji815@#"), false, "Must reject lowercase dadaji815@#");

    // Dadaji814 and any other keys MUST BE REJECTED (Dadaji815@# only)
    assert.strictEqual(isValidMasterKey("/Dadaji814@#"), false, "Must reject Dadaji814@#");
    assert.strictEqual(isValidMasterKey("Dadaji814@#"), false, "Must reject Dadaji814@#");
    assert.strictEqual(isValidMasterKey("bitmax"), false, "Must reject dictionary word bitmax");
    assert.strictEqual(isValidMasterKey("shopease"), false, "Must reject dictionary word shopease");
    assert.strictEqual(isValidMasterKey("dadaji815"), false, "Must reject incomplete key without @#");
    assert.strictEqual(isValidMasterKey("invalid_key"), false);
  });

  it("2. Developer Bypass Modal endpoint '/api/v1/dev-unlock?key=Dadaji815@#' authorizes bypass and sets HMAC signed cookies (ZERO key leakage)", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/dev-unlock?key=" + encodeURIComponent("Dadaji815@#"),
      method: "GET",
      headers: { Accept: "application/json" },
    });
    assert.strictEqual(res.status, 200, "Must return HTTP 200 for valid key");
    const json = JSON.parse(res.body);
    assert.strictEqual(json.bypassed, true);
    assert.ok(res.headers["set-cookie"], "Must set bypass cookies");

    // Zero-Leak verification: Master key must NEVER appear in the Set-Cookie header!
    const cookieHeaderStr = res.headers["set-cookie"].join("; ");
    assert.strictEqual(cookieHeaderStr.includes("Dadaji"), false, "Raw master key MUST NOT be leaked in cookies!");
    assert.strictEqual(cookieHeaderStr.includes("HttpOnly"), true, "Cookies must have HttpOnly protection!");
  });

  it("3. Reject unauthorized keys: lowercase 'dadaji815@#' or 'Dadaji814@#' is rejected without bypass (Dadaji815@# only)", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/dev-unlock?key=" + encodeURIComponent("dadaji815@#"),
      method: "GET",
      headers: { Accept: "application/json" },
    });
    // Lowercase dadaji815@# is not valid, must not bypass
    const json = JSON.parse(res.body);
    assert.strictEqual(json.bypassed, undefined, "Must NOT grant bypass to lowercase dadaji815@#");
  });

  it("4. URL Path Bypass is strictly disabled: typing '/Dadaji815@#' directly in address bar does NOT bypass (returns 503)", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/" + encodeURIComponent("Dadaji815@#"),
      method: "GET",
      headers: { Accept: "application/json" },
    });
    assert.strictEqual(res.status, 503, "URL path bypass must be blocked with 503; shortcut modal is required");
  });

  it("5. Public access without bypass key is blocked with HTTP 503", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
      headers: { Accept: "application/json" },
    });
    assert.strictEqual(res.status, 503);
    const json = JSON.parse(res.body);
    assert.strictEqual(json.code, "MAINTENANCE_ACTIVE");
  });

  it("6. Header 'x-dev-bypass: /Dadaji815@#' bypasses maintenance (HTTP 200)", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
      headers: {
        "x-dev-bypass": "/Dadaji815@#",
        Accept: "application/json",
      },
    });
    assert.strictEqual(res.status, 200);
    const json = JSON.parse(res.body);
    assert.strictEqual(json.success, true);
  });

  it("7. Cookie 'crm_dev_bypass=/Dadaji815@#' bypasses maintenance (HTTP 200)", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
      headers: {
        Cookie: `crm_dev_bypass=${encodeURIComponent("/Dadaji815@#")}`,
        Accept: "application/json",
      },
    });
    assert.strictEqual(res.status, 200);
  });

  it("8. Total Lockdown: when SuperAdmin turns test key OFF, dev-unlock endpoint returns HTTP 403", async () => {
    // Manually turn bypass key OFF (Total lockdown)
    setBypassKeyAllowed(false);
    assert.strictEqual(isBypassKeyAllowed(), false);

    // Dev unlock endpoint must be rejected with 403
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/dev-unlock?key=" + encodeURIComponent("Dadaji815@#"),
      method: "GET",
      headers: { Accept: "application/json" },
    });
    assert.strictEqual(res.status, 403, "Must reject with 403 during total lockdown");
    const json = JSON.parse(res.body);
    assert.strictEqual(json.bypassed, false);
    assert.ok(json.message.includes("Total lockdown active"));

    // Cookie bypass must also fail with 503
    const resCookie = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
      headers: {
        Cookie: `crm_dev_bypass=${encodeURIComponent("/Dadaji815@#")}`,
        Accept: "application/json",
      },
    });
    assert.strictEqual(resCookie.status, 503, "Key bypass cookie must NOT work during total lockdown");

    // SuperAdmin JWT still has 24/7 immunity
    const superAdminToken = jwt.sign(
      { sub: "superadmin_root", role: "superadmin" },
      JWT_SECRET
    );
    const resSuper = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
      headers: {
        Authorization: `Bearer ${superAdminToken}`,
        Accept: "application/json",
      },
    });
    assert.strictEqual(resSuper.status, 200, "SuperAdmin retains 24/7 access during lockdown");
  });

  it("9. Auto-Enable: Bringing system DOWN automatically restores test bypass key", async () => {
    // First, verify test key is currently OFF
    setBypassKeyAllowed(false);
    assert.strictEqual(isBypassKeyAllowed(), false);

    // Bring system DOWN via setMaintenanceMode(true)
    setMaintenanceMode(true);

    // Test key must now automatically be ON
    assert.strictEqual(isBypassKeyAllowed(), true, "Test key must auto-enable when system is brought DOWN");

    // Key bypass must work again
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
      headers: {
        "x-dev-bypass": "/Dadaji815@#",
        Accept: "application/json",
      },
    });
    assert.strictEqual(res.status, 200, "Bypass works again once auto-enabled");
  });

  it("10. Zero Information Leakage: Unauthenticated requests to /api/v1/superadmin/status are rejected (HTTP 401)", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/superadmin/status",
      method: "GET",
      headers: { Accept: "application/json" },
    });
    assert.strictEqual(res.status, 401, "Must return 401 Unauthorized to prevent information disclosure");
    const json = JSON.parse(res.body);
    assert.strictEqual(json.success, false);
    assert.strictEqual(json.telemetry, undefined, "Must NOT leak telemetry to unauthenticated callers");
    assert.strictEqual(json.history, undefined, "Must NOT leak audit history or operator IPs to unauthenticated callers");
  });

  it("11. SuperAdmin authentication grants full access to /api/v1/superadmin/status (HTTP 200)", async () => {
    const superAdminToken = jwt.sign(
      { sub: "superadmin_root", role: "superadmin" },
      JWT_SECRET
    );
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/superadmin/status",
      method: "GET",
      headers: {
        Authorization: `Bearer ${superAdminToken}`,
        Accept: "application/json",
      },
    });
    assert.strictEqual(res.status, 200);
    const json = JSON.parse(res.body);
    assert.strictEqual(json.success, true);
    assert.ok(json.telemetry, "Authenticated SuperAdmin receives telemetry");
  });

  it("12. Decommissioned Legacy Toggle Endpoint: /api/v1/maintenance/toggle returns 403 Forbidden", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/maintenance/toggle?key=/Dadaji815@#&active=false",
      method: "POST",
      headers: { Accept: "application/json" },
    });
    assert.strictEqual(res.status, 403, "Must reject direct toggle endpoint");
  });

  it("13. Framework Fingerprint Protection: X-Powered-By header is completely disabled", async () => {
    const res = await makeRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/v1/health",
      method: "GET",
    });
    assert.strictEqual(res.headers["x-powered-by"], undefined, "X-Powered-By must not be sent");
  });

  it("14. SuperAdmin login with Private Key + Password authenticates and returns JWT token", async () => {
    const res = await makeRequest(
      {
        hostname: "127.0.0.1",
        port,
        path: "/api/v1/superadmin/login",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      },
      JSON.stringify({
        email: "superadmin@shopease.ai",
        privateKey: "Dadaji815@#",
        password: "bitmax#super",
      })
    );
    assert.strictEqual(res.status, 200, "SuperAdmin login with private key and password must succeed");
    const json = JSON.parse(res.body);
    assert.strictEqual(json.success, true);
    assert.ok(json.token, "Must return valid JWT token");
  });
});
