import test from "node:test";
import assert from "node:assert/strict";

// Mirror of the client's classifyRoute logic
function classifyRoute(rawPath: string) {
  let path = (rawPath || "").trim();
  path = path.split("?")[0].split("#")[0];
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  const lower = path.toLowerCase();

  // 1. Dedicated SuperAdmin Route (24/7 Access, Immune to Maintenance)
  if (
    lower === "/superadmin" ||
    lower.startsWith("/superadmin/") ||
    lower === "/shopease/superadmin" ||
    lower.startsWith("/shopease/superadmin/")
  ) {
    return {
      isValid: true,
      type: "superadmin",
      isTest: false,
      cleanPath: "/ShopEase/superadmin",
    };
  }

  let stripped = lower;
  if (stripped.startsWith("/shopease")) {
    stripped = stripped.slice("/shopease".length) || "/";
  } else if (stripped.startsWith("/shopname")) {
    stripped = stripped.slice("/shopname".length) || "/";
  }

  const isTest = stripped.startsWith("/test");
  if (isTest) {
    stripped = stripped.replace(/^\/test/, "") || "/";
  }

  if (stripped === "/" || stripped === "") {
    return {
      isValid: true,
      type: isTest ? "test_landing" : "landing",
      isTest,
      cleanPath: isTest ? "/ShopEase/test" : "/ShopEase",
    };
  }

  if (stripped === "/login") {
    return {
      isValid: true,
      type: isTest ? "test_login" : "login",
      isTest,
      cleanPath: isTest ? "/ShopEase/test/login" : "/ShopEase/login",
    };
  }

  const validCustomerSubviews = [
    "home",
    "catalogue",
    "orders",
    "track",
    "returns",
    "dashboard",
    "ai-assistant",
    "support",
    "policies",
    "profile",
  ];

  if (stripped === "/customer") {
    return {
      isValid: true,
      type: isTest ? "test_customer" : "customer",
      isTest,
      cleanPath: isTest ? "/ShopEase/test/customer" : "/ShopEase/customer",
    };
  }

  if (stripped.startsWith("/customer/")) {
    const sub = stripped.slice("/customer/".length).split("/")[0];
    if (validCustomerSubviews.includes(sub)) {
      return {
        isValid: true,
        type: isTest ? "test_customer" : "customer",
        isTest,
        cleanPath: isTest ? `/ShopEase/test/customer/${sub}` : `/ShopEase/customer/${sub}`,
      };
    }
  }

  const validAdminSubviews = [
    "dashboard",
    "tickets",
    "orders",
    "knowledge",
    "voice",
    "inbox",
    "customers",
    "conversations",
    "returns",
    "analytics",
    "settings",
  ];

  if (stripped === "/admin") {
    return {
      isValid: true,
      type: isTest ? "test_admin" : "admin",
      isTest,
      cleanPath: isTest ? "/ShopEase/test/admin" : "/ShopEase/admin",
    };
  }

  if (stripped.startsWith("/admin/")) {
    const sub = stripped.slice("/admin/".length).split("/")[0];
    if (validAdminSubviews.includes(sub)) {
      return {
        isValid: true,
        type: isTest ? "test_admin" : "admin",
        isTest,
        cleanPath: isTest ? `/ShopEase/test/admin/${sub}` : `/ShopEase/admin/${sub}`,
      };
    }
  }

  return {
    isValid: false,
    type: "invalid",
    isTest,
    cleanPath: path,
  };
}

test("1. Master Pass Key in URL path is strictly disabled (typing keys in URL returns 404; shortcut Ctrl+Shift+/ is used instead)", () => {
  // URLs containing Dadaji are NO LONGER recognized as route paths and return isValid: false (404 NotFoundView)
  assert.equal(classifyRoute("/ShopEase/Dadaji815@#").isValid, false);
  assert.equal(classifyRoute("/Dadaji815@#").isValid, false);
  assert.equal(classifyRoute("/ShopEase/Dadaji815@").isValid, false);
  assert.equal(classifyRoute("/ShopEase/dadaji815@#").isValid, false);
  assert.equal(classifyRoute("/dadaji815@#").isValid, false);
  assert.equal(classifyRoute("/ShopEase/Dadaji814@#").isValid, false);
});

test("2. SuperAdmin strictly recognized 24/7", () => {
  assert.equal(classifyRoute("/ShopEase/superadmin").type, "superadmin");
  assert.equal(classifyRoute("/superadmin").type, "superadmin");
  assert.equal(classifyRoute("/ShopEase/superadmin/").type, "superadmin");
});

test("3. Valid public storefront and customer routes", () => {
  assert.equal(classifyRoute("/ShopEase").type, "landing");
  assert.equal(classifyRoute("/").type, "landing");
  assert.equal(classifyRoute("/ShopEase/login").type, "login");
  assert.equal(classifyRoute("/ShopEase/customer").type, "customer");
  assert.equal(classifyRoute("/ShopEase/customer/orders").type, "customer");
  assert.equal(classifyRoute("/ShopEase/admin").type, "admin");
});

test("4. Valid test routes strictly segregated", () => {
  assert.equal(classifyRoute("/ShopEase/test/login").type, "test_login");
  assert.equal(classifyRoute("/ShopEase/test/customer").type, "test_customer");
  assert.equal(classifyRoute("/ShopEase/test/admin").type, "test_admin");
  assert.equal(classifyRoute("/ShopEase/test").type, "test_landing");
});

test("5. Invalid and tampered routes strictly rejected with isValid: false (404)", () => {
  // The exact URL from user screenshot:
  const screenshotRoute = classifyRoute("/ShopEase/test/shopease");
  assert.equal(screenshotRoute.isValid, false);
  assert.equal(screenshotRoute.type, "invalid");

  assert.equal(classifyRoute("/ShopEase/random").isValid, false);
  assert.equal(classifyRoute("/test/random").isValid, false);
  assert.equal(classifyRoute("/ShopEase/customer/fakeview").isValid, false);
  assert.equal(classifyRoute("/something/else").isValid, false);
});
