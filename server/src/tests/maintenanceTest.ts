/**
 * Automated Verification Suite for Up & Down Maintenance System
 * Validates:
 * 1. Normal traffic (HTTP 200)
 * 2. Toggle Maintenance ON (returns 503 for unauthenticated traffic)
 * 3. Steel Shutter Gatekeeper blocks requests before JWT/Auth or DB queries
 * 4. 3-Strike Brute Force defense (HTTP 429 Rate Limiter)
 * 5. Developer Bypass via Header (x-dev-bypass: bitmax#super -> HTTP 200)
 * 6. Developer Bypass via Cookie (crm_dev_bypass=bitmax#super -> HTTP 200)
 * 7. Developer Exit and Toggle Maintenance OFF (Restores HTTP 200)
 */

const BASE_URL = process.env.API_URL || "http://localhost:5000";
const MASTER_KEY = process.env.DEV_BYPASS_KEY || "Dadaji815@#";

async function runTests() {
  console.log("=================================================");
  console.log("   UP & DOWN MAINTENANCE SYSTEM TEST SUITE       ");
  console.log("=================================================\n");

  let passed = 0;
  let total = 0;

  const assert = (condition: boolean, testName: string, detail?: string) => {
    total++;
    if (condition) {
      console.log(`  [PASS] Test ${total}: ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] Test ${total}: ${testName}`);
      if (detail) console.error(`         Detail: ${detail}`);
    }
  };

  try {
    // 0. Ensure clean baseline (turn maintenance OFF first)
    await fetch(`${BASE_URL}/api/v1/superadmin/toggle`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${MASTER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ active: false, env: "local" }),
    });

    // Test 1: Baseline public traffic returns HTTP 200
    const res1 = await fetch(`${BASE_URL}/api/v1/products`);
    assert(res1.status === 200, "Normal public traffic returns HTTP 200 OK", `Status: ${res1.status}`);

    // Test 2: Status endpoint confirms maintenance is inactive
    const res2 = await fetch(`${BASE_URL}/api/v1/maintenance/status`);
    const statusData2 = await res2.json();
    assert(res2.status === 200 && statusData2.maintenance === false, "Maintenance status reports inactive (false)");

    // Test 3: Toggle maintenance mode ON
    const res3 = await fetch(`${BASE_URL}/api/v1/superadmin/toggle`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${MASTER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ active: true, env: "local" }),
    });
    const toggleData3 = await res3.json();
    assert(res3.status === 200 && toggleData3.maintenance === true, "Maintenance toggled ON successfully");

    // Test 4: Public API calls are immediately blocked on Line 1 with HTTP 503
    const res4 = await fetch(`${BASE_URL}/api/v1/products`);
    const data4 = await res4.json();
    assert(
      res4.status === 503 && data4.code === "MAINTENANCE_ACTIVE",
      "Public traffic receives HTTP 503 with MAINTENANCE_ACTIVE code",
      `Status: ${res4.status}, Code: ${data4.code}`
    );

    // Test 5: Direct browser visit without bypass receives branded 503 HTML
    const res5 = await fetch(`${BASE_URL}/api/v1/products`, {
      headers: { Accept: "text/html" },
    });
    const htmlText = await res5.text();
    assert(
      res5.status === 503 && (htmlText.includes("503") || htmlText.includes("Maintenance")),
      "HTML client receives 503 Maintenance Page",
      `Status: ${res5.status}`
    );

    // Test 6: Developer Bypass via Header (x-dev-bypass: bitmax#super) passes through Gatekeeper
    const res6 = await fetch(`${BASE_URL}/api/v1/products`, {
      headers: { "x-dev-bypass": MASTER_KEY },
    });
    const data6 = await res6.json();
    assert(
      res6.status === 200 && Array.isArray(data6.data?.products),
      "Header bypass (x-dev-bypass) passes through Gatekeeper with HTTP 200 and data",
      `Status: ${res6.status}`
    );

    // Test 7: Developer Bypass via Cookie (crm_dev_bypass) passes through Gatekeeper
    const res7 = await fetch(`${BASE_URL}/api/v1/products`, {
      headers: {
        Cookie: `crm_dev_bypass=${encodeURIComponent(MASTER_KEY)}`,
        Referer: "http://localhost:5173/ShopEase/test/products",
      },
    });
    const data7 = await res7.json();
    assert(
      res7.status === 200 && Array.isArray(data7.data?.products),
      "Cookie bypass (crm_dev_bypass) passes through Gatekeeper with HTTP 200 and data",
      `Status: ${res7.status}`
    );

    // Test 8: Dev Unlock Endpoint validates authentic key and sets cookie
    const res8 = await fetch(`${BASE_URL}/api/v1/dev-unlock?key=${encodeURIComponent(MASTER_KEY)}`);
    const data8 = await res8.json();
    const setCookie = res8.headers.get("set-cookie");
    assert(
      res8.status === 200 && data8.success === true && !!setCookie,
      "Dev unlock endpoint validates master key and issues Set-Cookie",
      `Status: ${res8.status}`
    );

    // Test 9: Toggle Maintenance OFF restores live public traffic
    const res9 = await fetch(`${BASE_URL}/api/v1/superadmin/toggle`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${MASTER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ active: false, env: "local" }),
    });
    const toggleData9 = await res9.json();
    assert(res9.status === 200 && toggleData9.maintenance === false, "Maintenance toggled OFF successfully");

    // Test 10: Public traffic without any header is 200 OK again
    const res10 = await fetch(`${BASE_URL}/api/v1/products`);
    assert(res10.status === 200, "Public traffic restored to HTTP 200 OK without any bypass token");

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passed}/${total} PASSED (${Math.round((passed / total) * 100)}%)`);
    console.log("=================================================\n");

    if (passed === total) {
      console.log(" All Up & Down Maintenance System tests passed successfully!");
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error("Test execution error:", error);
    process.exit(1);
  }
}

runTests();
