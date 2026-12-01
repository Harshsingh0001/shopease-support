import http from "http";
import app from "../app.js";
import connectDB from "../config/db.js";
import { setMaintenanceMode, ipAttemptTracker } from "../middleware/maintenanceGuard.js";

async function test() {
  await connectDB();
  ipAttemptTracker.clear();

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as any;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  console.log("==========================================");
  console.log("  VERIFYING BITMAX BYPASS CAPABILITIES   ");
  console.log("==========================================");

  // Turn maintenance ON (DOWN 503)
  setMaintenanceMode(true);

  // 1. Header bypass with bitmax
  const resHeader = await fetch(`${baseUrl}/api/v1/products`, {
    headers: { "x-dev-bypass": "bitmax" },
  });
  console.log(`1. Header 'x-dev-bypass: bitmax' -> HTTP Status: ${resHeader.status} (${resHeader.status === 200 ? "PASS" : "FAIL"})`);

  // 2. Query param bypass with ?key=bitmax
  const resQueryKey = await fetch(`${baseUrl}/api/v1/products?key=bitmax`);
  console.log(`2. Query param '?key=bitmax' -> HTTP Status: ${resQueryKey.status} (${resQueryKey.status === 200 ? "PASS" : "FAIL"})`);

  // 3. Query param bypass with ?bypass=bitmax
  const resQueryBypass = await fetch(`${baseUrl}/api/v1/products?bypass=bitmax`);
  console.log(`3. Query param '?bypass=bitmax' -> HTTP Status: ${resQueryBypass.status} (${resQueryBypass.status === 200 ? "PASS" : "FAIL"})`);

  // 4. Cookie bypass with crm_dev_bypass=bitmax
  const resCookie = await fetch(`${baseUrl}/api/v1/products`, {
    headers: { Cookie: "crm_dev_bypass=bitmax" },
  });
  console.log(`4. Cookie 'crm_dev_bypass=bitmax' -> HTTP Status: ${resCookie.status} (${resCookie.status === 200 ? "PASS" : "FAIL"})`);

  // 5. Dev Unlock endpoint with key=bitmax
  const resUnlock = await fetch(`${baseUrl}/dev-unlock?key=bitmax&json=true`);
  const unlockData = await resUnlock.json().catch(() => ({}));
  console.log(`5. Endpoint '/dev-unlock?key=bitmax' -> HTTP Status: ${resUnlock.status}, Bypassed: ${unlockData.bypassed}`);

  // 6. SuperAdmin Header with bitmax
  const resSuperKey = await fetch(`${baseUrl}/api/v1/products`, {
    headers: { "x-superadmin-key": "bitmax" },
  });
  console.log(`6. Header 'x-superadmin-key: bitmax' -> HTTP Status: ${resSuperKey.status} (${resSuperKey.status === 200 ? "PASS" : "FAIL"})`);

  // 7. Verify normal public requests are STILL BLOCKED with 503
  const resBlocked = await fetch(`${baseUrl}/api/v1/products`);
  console.log(`7. Public request without key -> HTTP Status: ${resBlocked.status} (MUST BE 503)`);

  // Clean up
  setMaintenanceMode(false);
  server.close();
  process.exit(0);
}

test();
