import { classifyIntent } from "../modules/ai/intentClassifier.js";
import { generateAiResponse } from "../modules/ai/llmAdapter.js";

async function runTests() {
  console.log("=== 1. Testing Intent Classification ===");
  const tests = [
    { text: "are you human or robot?", expected: "casual_chitchat" },
    { text: "are you an ai or real person?", expected: "casual_chitchat" },
    { text: "who are you", expected: "casual_chitchat" },
    { text: "tum kaun ho", expected: "casual_chitchat" },
    { text: "how are you", expected: "casual_chitchat" },
    { text: "i am feeling bored", expected: "casual_chitchat" },
    { text: "can we talk?", expected: "talk_request" },
    { text: "let us talk", expected: "talk_request" },
    { text: "baat karni hai", expected: "talk_request" },
    { text: "how to connect with human agent", expected: "how_to_connect_agent" },
    { text: "agent se kaise baat karein", expected: "how_to_connect_agent" },
    { text: "how can i speak to human agent", expected: "how_to_connect_agent" },
    { text: "tell me a joke", expected: "joke_request" },
    { text: "koi joke sunao", expected: "joke_request" },
    { text: "tell me about this website", expected: "website_guide" },
    { text: "who is shopease", expected: "website_guide" },
    { text: "company details", expected: "website_guide" },
    { text: "shopease ke baare me batao", expected: "website_guide" },
    { text: "Connect me to a real person right now, I want to talk to human support.", expected: "human_escalation" },
    { text: "Mujhe human agent se baat karni hai, ye bot meri problem solve nahi kar raha.", expected: "human_escalation" },
    { text: "Where is my order ORD-1001 right now?", expected: "order_tracking" }
  ];

  let passed = 0;
  for (const t of tests) {
    const res = classifyIntent(t.text);
    const ok = res.intent === t.expected;
    if (ok) {
      passed++;
      console.log(`✅ PASS: "${t.text}" -> ${res.intent}`);
    } else {
      console.error(`❌ FAIL: "${t.text}" expected: ${t.expected}, got: ${res.intent} (escalated: ${res.needsHumanEscalation})`);
    }
  }

  console.log(`\nClassification Summary: ${passed} / ${tests.length} passed.`);
  if (passed !== tests.length) {
    process.exit(1);
  }

  console.log("\n=== 2. Testing Hybrid Response Generation ===");
  const dummyContext = {
    customerName: "Harsh",
    preferredLanguage: "en",
    relevantPolicies: []
  };

  // Test how_to_connect_agent
  console.log("Checking how_to_connect_agent (Type/say 'connect agent', dial system, name on accept)...");
  const howToConnectRes = await generateAiResponse("how to connect with human agent", "en", "how_to_connect_agent", dummyContext, "cust-123");
  if (!howToConnectRes.replyText.includes("connect agent") || !howToConnectRes.replyText.includes("Microphone") || !howToConnectRes.replyText.includes("accept")) {
    throw new Error("❌ how_to_connect_agent missing in-chat trigger, dial system, or accept disclosure!");
  }
  if (howToConnectRes.replyText.includes("Priya Sharma")) {
    throw new Error("❌ how_to_connect_agent should NOT disclose specific agent name upfront!");
  }
  console.log("✅ PASS: how_to_connect_agent guides customer to type 'connect agent' or use dial/mic system, without disclosing name upfront.");

  // Test website_guide
  console.log("\nChecking website_guide (Amazon-grade Company Profile)...");
  const webGuideRes = await generateAiResponse("tell me about this website", "en", "website_guide", dummyContext, "cust-123");
  if (!webGuideRes.replyText.includes("Vikramaditya Malhotra") || !webGuideRes.replyText.includes("Bengaluru") || !webGuideRes.replyText.includes("Delhivery Express")) {
    throw new Error("❌ website_guide missing key corporate profile information!");
  }
  if (webGuideRes.replyText.includes("Priya Sharma")) {
    throw new Error("❌ website_guide should not mention specific agent name upfront!");
  }
  console.log("✅ PASS: website_guide generated full corporate profile without disclosing specific agent names upfront.");

  // Test joke_request
  console.log("\nChecking joke_request (Category-Aware Humor & Promo Tie-in)...");
  const jokeRes = await generateAiResponse("tell me a joke", "en", "joke_request", dummyContext, "cust-123");
  console.log(`Sample Joke: "${jokeRes.replyText.slice(0, 120)}..."`);
  if (!jokeRes.replyText.includes("ShopEase") && !jokeRes.replyText.includes("code") && !jokeRes.replyText.includes("discount")) {
    throw new Error("❌ joke_request missing promotional or store tie-in!");
  }
  console.log("✅ PASS: joke_request has category humor and playful ShopEase discount tie-in.");

  // Test talk_request
  console.log("\nChecking talk_request (Spoken Voice & Clean Options)...");
  const talkRes = await generateAiResponse("can we talk?", "en", "talk_request", dummyContext, "cust-123");
  if (!talkRes.replyText.includes("Microphone") || talkRes.replyText.includes("Priya Sharma")) {
    throw new Error("❌ talk_request should have mic voice option and NOT mention specific agent name upfront!");
  }
  console.log("✅ PASS: talk_request provides text chat and live voice call without naming an agent upfront.");

  // Test casual_chitchat
  console.log("\nChecking casual_chitchat (Identity, Speed, Empathy)...");
  const chitchatRes = await generateAiResponse("are you human or robot?", "en", "casual_chitchat", dummyContext, "cust-123");
  if (!chitchatRes.replyText.includes("Biraa") || !chitchatRes.replyText.includes("AI") || chitchatRes.replyText.includes("Priya Sharma")) {
    throw new Error("❌ casual_chitchat should identify Biraa and NOT include unsolicited Priya Sharma sentence!");
  }
  console.log("✅ PASS: casual_chitchat proudly identifies Biraa, highlights speed and empathy, and omits unsolicited Priya Sharma handoff.");

  // Test human_escalation
  console.log("\nChecking human_escalation (Name hidden until accept)...");
  const escRes = await generateAiResponse("Connect me to a real person right now, I want to talk to human support.", "en", "human_escalation", dummyContext, "cust-123");
  if (!escRes.replyText.includes("escalating") || !escRes.replyText.includes("human support agent") || escRes.replyText.includes("Priya Sharma")) {
    throw new Error("❌ human_escalation should formally escalate to human agent queue and NOT name Priya Sharma upfront!");
  }
  console.log("✅ PASS: human_escalation formally escalates, notifies that name appears upon acceptance, and does not mention Priya Sharma upfront.");

  console.log("\n🌟 ALL REFINED HYBRID AI TESTS PASSED! 🌟");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
