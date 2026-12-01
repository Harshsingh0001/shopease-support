import http from "http";
import app from "../app.js";
import connectDB from "../config/db.js";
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

async function runAuthSecurityTests() {
  console.log("=================================================");
  console.log("   AUTH & MAINTENANCE SECURITY ISOLATION SUITE   ");
  console.log("=================================================\n");

  await connectDB();

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as any;
  console.log(`[TEST] Test server active on port ${address.port}\n`);

  let passed = 0;

  try {
    // -----------------------------------------------------------------------
    // PHASE A: WHEN MAINTENANCE IS OFF (NORMAL OPERATIONS)
    // -----------------------------------------------------------------------
    setMaintenanceMode(false);
    console.log("--- PHASE A: Site is UP (200 OK) ---");

    // 1. Customer Login
    const custRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "customer@shopease.local", password: "Password123!" },
    });
    if (custRes.statusCode === 200 && custRes.json?.user?.role === "customer") {
      console.log("  [PASS] Test 1: Customer (Harsh) login succeeds (200 OK)");
      passed++;
    } else {
      console.error("  [FAIL] Test 1: Customer login failed:", custRes.body);
    }

    // 2. Agent Login
    const agentRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "agent@shopease.local", password: "Password123!" },
    });
    if (agentRes.statusCode === 200 && agentRes.json?.user?.role === "agent") {
      console.log("  [PASS] Test 2: Support Agent (Priya Sharma) login succeeds (200 OK)");
      passed++;
    } else {
      console.error("  [FAIL] Test 2: Agent login failed:", agentRes.body);
    }

    // 3. Supervisor Login
    const superRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "supervisor@shopease.local", password: "Password123!" },
    });
    if (superRes.statusCode === 200 && superRes.json?.user?.role === "supervisor") {
      console.log("  [PASS] Test 3: Supervisor (Aditi Verma) login succeeds (200 OK)");
      passed++;
    } else {
      console.error("  [FAIL] Test 3: Supervisor login failed:", superRes.body);
    }

    // 4. Admin Login
    const adminRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "admin@shopease.local", password: "Password123!" },
    });
    if (adminRes.statusCode === 200 && adminRes.json?.user?.role === "admin") {
      console.log("  [PASS] Test 4: Administrator (Vikram Mehta) login succeeds (200 OK)");
      passed++;
    } else {
      console.error("  [FAIL] Test 4: Admin login failed:", adminRes.body);
    }

    // 5. SuperAdmin Login with Email & Password
    const superAdminRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/login",
      body: { email: "superadmin@shopease.ai", password: "bitmax#super" },
    });
    if (superAdminRes.statusCode === 200 && superAdminRes.json?.role === "superadmin") {
      console.log("  [PASS] Test 5: SuperAdmin enterprise login with email & password succeeds (200 OK)");
      passed++;
    } else {
      console.error("  [FAIL] Test 5: SuperAdmin email/password login failed:", superAdminRes.body);
    }

    // -----------------------------------------------------------------------
    // PHASE B: WHEN MAINTENANCE IS ON (DOWN 503)
    // -----------------------------------------------------------------------
    setMaintenanceMode(true);
    console.log("\n--- PHASE B: Site is DOWN (503 MAINTENANCE) ---");

    // 6. Customer Login blocked with 503
    const custDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "customer@shopease.local", password: "Password123!" },
    });
    if (custDownRes.statusCode === 503 && custDownRes.json?.code === "MAINTENANCE_ACTIVE") {
      console.log("  [PASS] Test 6: Customer login correctly blocked with HTTP 503 during maintenance");
      passed++;
    } else {
      console.error("  [FAIL] Test 6: Customer not blocked with 503:", custDownRes.statusCode);
    }

    // 7. Agent Login blocked with 503
    const agentDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "agent@shopease.local", password: "Password123!" },
    });
    if (agentDownRes.statusCode === 503 && agentDownRes.json?.code === "MAINTENANCE_ACTIVE") {
      console.log("  [PASS] Test 7: Support Agent login correctly blocked with HTTP 503 during maintenance");
      passed++;
    } else {
      console.error("  [FAIL] Test 7: Agent not blocked with 503:", agentDownRes.statusCode);
    }

    // 8. Supervisor Login blocked with 503
    const supervisorDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "supervisor@shopease.local", password: "Password123!" },
    });
    if (supervisorDownRes.statusCode === 503 && supervisorDownRes.json?.code === "MAINTENANCE_ACTIVE") {
      console.log("  [PASS] Test 8: Supervisor login correctly blocked with HTTP 503 during maintenance");
      passed++;
    } else {
      console.error("  [FAIL] Test 8: Supervisor not blocked with 503:", supervisorDownRes.statusCode);
    }

    // 9. Admin Vikram Mehta blocked with 503
    const adminDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/auth/login",
      body: { email: "admin@shopease.local", password: "Password123!" },
    });
    if (adminDownRes.statusCode === 503 && adminDownRes.json?.code === "MAINTENANCE_ACTIVE") {
      console.log("  [PASS] Test 9: Administrator Vikram Mehta correctly blocked with HTTP 503 during maintenance");
      passed++;
    } else {
      console.error("  [FAIL] Test 9: Admin not blocked with 503:", adminDownRes.statusCode);
    }

    // 10. Store APIs (Products) blocked with 503
    const prodDownRes = await makeRequest(server, { path: "/api/v1/products" });
    if (prodDownRes.statusCode === 503 && prodDownRes.json?.code === "MAINTENANCE_ACTIVE") {
      console.log("  [PASS] Test 10: Store product APIs blocked with HTTP 503 (No data fetch allowed)");
      passed++;
    } else {
      console.error("  [FAIL] Test 10: Product API not blocked with 503:", prodDownRes.statusCode);
    }

    // 11. SuperAdmin Portal is 24/7 ACCESSIBLE even when maintenance is DOWN
    const superAdminDownRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/login",
      body: { email: "superadmin@shopease.ai", password: "bitmax#super" },
    });
    if (superAdminDownRes.statusCode === 200 && superAdminDownRes.json?.token) {
      console.log("  [PASS] Test 11: SuperAdmin remains 24/7 accessible at /superadmin while site is DOWN");
      passed++;
    } else {
      console.error("  [FAIL] Test 11: SuperAdmin blocked during maintenance:", superAdminDownRes.body);
    }

    // 12. SuperAdmin restores system to UP
    const restoreRes = await makeRequest(server, {
      method: "POST",
      path: "/api/v1/superadmin/toggle",
      headers: { Authorization: `Bearer ${superAdminDownRes.json?.token}` },
      body: { active: false, reason: "Restoring service" },
    });
    if (restoreRes.statusCode === 200 && restoreRes.json?.maintenance === false) {
      console.log("  [PASS] Test 12: SuperAdmin successfully restored system back to UP (200 OK)");
      passed++;
    } else {
      console.error("  [FAIL] Test 12: Restore failed:", restoreRes.body);
    }

    // Clean up
    setMaintenanceMode(false);

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passed}/12 PASSED (${Math.round((passed / 12) * 100)}%)`);
    console.log("=================================================\n");

    if (passed === 12) {
      console.log("🎉 All Authentication & Maintenance Isolation tests passed 100%!");
      process.exit(0);
    } else {
      console.error("💥 Some tests failed.");
      process.exit(1);
    }
  } catch (err) {
    console.error("Error running auth tests:", err);
    process.exit(1);
  } finally {
    server.close();
  }
}

runAuthSecurityTests();
