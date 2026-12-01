import http from "http";
import app from "../app.js";
import connectDB from "../config/db.js";
import SystemConfig from "../models/SystemConfig.js";
import { setMaintenanceMode, MASTER_KEY } from "../middleware/maintenanceGuard.js";

async function makeRequest(
  server: http.Server,
  options: {
    method?: string;
    path: string;
    headers?: Record<string, string>;
    body?: any;
  }
): Promise<{ statusCode: number; json?: any; body: string }> {
  return new Promise((resolve, reject) => {
    const address = server.address() as any;
    const req = http.request(
      {
        host: "127.0.0.1",
        port: address.port,
        path: options.path,
        method: options.method || "GET",
        headers: {
          Accept: "application/json",
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers,
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          let json: any = null;
          try {
            json = JSON.parse(raw);
          } catch {}
          resolve({ statusCode: res.statusCode || 0, json, body: raw });
        });
      }
    );
    req.on("error", reject);
    if (options.body) {
      req.write(typeof options.body === "string" ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runSuperAdminTests() {
  console.log("=================================================");
  console.log("   SUPERADMIN 24/7 UP & DOWN OPERATIONS SUITE    ");
  console.log("=================================================\n");

  await connectDB();

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as any;
  console.log(`[TEST] Test server active on port ${address.port}\n`);

  let passed = 0;

  try {
    // 1. Initial State: UP
    setMaintenanceMode(false);

    // TEST 1: SuperAdmin status endpoint is 24/7 accessible
    const statusRes = await makeRequest(server, { path: "/api/v1/superadmin/status" });
    if (statusRes.statusCode === 200 && statusRes.json?.telemetry) {
      console.log("  [PASS] Test 1: SuperAdmin status endpoint returns 200 with live telemetry");
      passed++;
    } else {
      console.error("  [FAIL] Test 1: Status endpoint returned:", statusRes.body);
    }

    // TEST 2: SuperAdmin login with invalid key is rejected (401)
    const badLoginRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/login",
      body: { key: "wrong_passkey_123" },
    });
    if (badLoginRes.statusCode === 401) {
      console.log("  [PASS] Test 2: Invalid passkey rejected with HTTP 401");
      passed++;
    } else {
      console.error("  [FAIL] Test 2: Expected 401, got:", badLoginRes.statusCode);
    }

    // TEST 3: SuperAdmin login with valid key returns 200 with JWT token
    const goodLoginRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/login",
      body: { key: MASTER_KEY },
    });
    const superToken = goodLoginRes.json?.token;
    if (goodLoginRes.statusCode === 200 && superToken && goodLoginRes.json?.role === "superadmin") {
      console.log("  [PASS] Test 3: Valid passkey returns HTTP 200 and SuperAdmin JWT session");
      passed++;
    } else {
      console.error("  [FAIL] Test 3: Login failed:", goodLoginRes.body);
    }

    // TEST 4: Unauthorized toggle is blocked (403)
    const unauthToggleRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/toggle",
      body: { active: true },
    });
    if (unauthToggleRes.statusCode === 403) {
      console.log("  [PASS] Test 4: Unauthorized toggle blocked with HTTP 403");
      passed++;
    } else {
      console.error("  [FAIL] Test 4: Expected 403, got:", unauthToggleRes.statusCode);
    }

    // TEST 5: SuperAdmin toggles system DOWN (503)
    const toggleDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/toggle",
      headers: { Authorization: `Bearer ${superToken}` },
      body: {
        active: true,
        reason: "Test Maintenance Lockdown",
        announcementMessage: "Test emergency maintenance in progress",
      },
    });
    if (toggleDownRes.statusCode === 200 && toggleDownRes.json?.maintenance === true) {
      console.log("  [PASS] Test 5: SuperAdmin successfully toggled system DOWN (503)");
      passed++;
    } else {
      console.error("  [FAIL] Test 5: Toggle DOWN failed:", toggleDownRes.body);
    }

    // TEST 6: Public and customer API calls return 503 when DOWN
    const publicProdRes = await makeRequest(server, { path: "/api/v1/products" });
    if (publicProdRes.statusCode === 503 && publicProdRes.json?.code === "MAINTENANCE_ACTIVE") {
      console.log("  [PASS] Test 6: Public API calls correctly receive HTTP 503 MAINTENANCE_ACTIVE");
      passed++;
    } else {
      console.error("  [FAIL] Test 6: Expected 503 for public API, got:", publicProdRes.statusCode);
    }

    // TEST 7: Regular Admin Vikram Mehta is restricted when DOWN (like others)
    const adminLoginRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "admin@shopease.local", password: "Password123!" },
    });
    if (adminLoginRes.statusCode === 503) {
      console.log("  [PASS] Test 7: Regular Admin Vikram Mehta is restricted with HTTP 503 when DOWN");
      passed++;
    } else {
      console.error("  [FAIL] Test 7: Expected Admin login to be restricted (503), got:", adminLoginRes.statusCode);
    }

    // TEST 8: SuperAdmin endpoint remains accessible 24/7 even while system is DOWN
    const superCheckRes = await makeRequest(server, {
      path: "/api/v1/superadmin/status",
      headers: { Authorization: `Bearer ${superToken}` },
    });
    if (superCheckRes.statusCode === 200 && superCheckRes.json?.maintenance === true) {
      console.log("  [PASS] Test 8: SuperAdmin portal is 24/7 accessible while site is DOWN");
      passed++;
    } else {
      console.error("  [FAIL] Test 8: SuperAdmin blocked during maintenance:", superCheckRes.body);
    }

    // TEST 9: SuperAdmin updates announcement message
    const announceRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/announcement",
      headers: { Authorization: `Bearer ${superToken}` },
      body: {
        announcementMessage: "Scheduled database upgrade. ETA: 15 mins",
        estimatedDowntime: "15 mins",
      },
    });
    const dbDoc = await SystemConfig.findOne({ key: "maintenance_mode" });
    if (announceRes.statusCode === 200 && dbDoc?.estimatedDowntime === "15 mins") {
      console.log("  [PASS] Test 9: SuperAdmin successfully updated announcement in MongoDB SystemConfig");
      passed++;
    } else {
      console.error("  [FAIL] Test 9: Announcement update failed:", announceRes.body);
    }

    // TEST 10: SuperAdmin toggles system back UP (200)
    const toggleUpRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/toggle",
      headers: { Authorization: `Bearer ${superToken}` },
      body: { active: false, reason: "Restored to full operation", env: "local" },
    });
    const restoredProdRes = await makeRequest(server, { path: "/api/v1/products" });
    if (
      toggleUpRes.statusCode === 200 &&
      toggleUpRes.json?.maintenance === false &&
      restoredProdRes.statusCode === 200
    ) {
      console.log("  [PASS] Test 10: SuperAdmin toggled system UP; store APIs restored to HTTP 200");
      passed++;
    } else {
      console.error("  [FAIL] Test 10: Failed to restore system:", toggleUpRes.body);
    }

    // TEST 11: Multi-Environment: Toggle Live production independently without affecting Local
    const liveToggleDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/toggle",
      headers: { Authorization: `Bearer ${superToken}` },
      body: { active: true, env: "live", reason: "Live cloud maintenance window" },
    });
    const liveDbDoc = await SystemConfig.findOne({ key: "maintenance_live" });
    const localDbDoc = await SystemConfig.findOne({ key: "maintenance_local" });
    if (
      liveToggleDownRes.statusCode === 200 &&
      liveToggleDownRes.json?.targetEnv === "live" &&
      liveDbDoc?.maintenanceActive === true &&
      localDbDoc?.maintenanceActive === false
    ) {
      console.log("  [PASS] Test 11: Multi-Environment: Live toggled DOWN independently in MongoDB without affecting Local (Local=UP, Live=DOWN)");
      passed++;
    } else {
      console.error("  [FAIL] Test 11: Live independent toggle failed:", liveToggleDownRes.body);
    }

    // Restore Live back to UP
    await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/toggle",
      headers: { Authorization: `Bearer ${superToken}` },
      body: { active: false, env: "live", reason: "Live maintenance complete" },
    });

    // TEST 12: Zero-Leak Security Check: /api/v1/maintenance/status strictly omits triggerWord and secrets
    const statusLeakCheck = await makeRequest(server, { path: "/api/v1/maintenance/status" });
    const statusBody = JSON.stringify(statusLeakCheck.json || {});
    const hasTriggerLeak = statusBody.includes("triggerWord") || statusBody.includes("bitmax") || statusBody.includes("shopease#super");
    if (statusLeakCheck.statusCode === 200 && !hasTriggerLeak && statusLeakCheck.json?.currentServerTier) {
      console.log("  [PASS] Test 12: Zero-Leak verification: /api/v1/maintenance/status has 0 secret credential/knock leakage");
      passed++;
    } else {
      console.error("  [FAIL] Test 12: Secret leak detected in status endpoint:", statusLeakCheck.body);
    }

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passed}/12 PASSED (${Math.round((passed / 12) * 100)}%)`);
    console.log("=================================================\n");

    if (passed === 12) {
      console.log("🎉 All SuperAdmin Up & Down Operations tests verified 100%!");
      process.exit(0);
    } else {
      console.error("💥 Some SuperAdmin tests failed.");
      process.exit(1);
    }
  } catch (err) {
    console.error("Error running SuperAdmin tests:", err);
    process.exit(1);
  } finally {
    server.close();
  }
}

runSuperAdminTests();
