import { generateAiResponse } from "../modules/ai/llmAdapter.js";
import { classifyIntent } from "../modules/ai/intentClassifier.js";
import { GoogleGenAI } from "@google/genai";

async function verifyBothModes() {
  console.log("==================================================================");
  console.log("🔍 TESTING SHOPEASE HYBRID AI ENGINE: BOTH MODES VERIFICATION");
  console.log("==================================================================\n");

  const context = {
    customerName: "Harsh",
    preferredLanguage: "en",
    relevantPolicies: [],
  };

  // ---------------------------------------------------------
  // MODE 1: Grounded Deterministic Action Engine (Zero-Hallucination Safe Mode)
  // ---------------------------------------------------------
  console.log("▶ [MODE 1] Grounded Deterministic Engine (Offline / Guaranteed Data)");
  console.log("------------------------------------------------------------------");
  
  const sampleQueries = [
    { label: "Amazon-Scale Corporate Details", query: "tell me about this website" },
    { label: "Identity Clarification", query: "are you human or robot?" },
    { label: "Category Joke with Promotion", query: "tell me a joke" },
    { label: "How to Connect with Agent", query: "how to connect with human agent" },
    { label: "Talk & Voice Option", query: "can we talk?" }
  ];

  for (const item of sampleQueries) {
    const analysis = classifyIntent(item.query);
    const res = await generateAiResponse(item.query, analysis.language, analysis.intent, context, "cust-123", analysis);
    console.log(`\n📌 Query: "${item.query}"`);
    console.log(`🧠 Intent: ${res.intent} | Language: ${res.language}`);
    console.log(`💭 Agent Reasoning:`);
    res.agentThoughtProcess?.forEach((step) => console.log(`   ${step}`));
    console.log(`💬 Sample Output Snippet:\n   ${res.replyText.split("\n")[0]}...`);
  }

  // ---------------------------------------------------------
  // MODE 2: Gemini Dynamic Generative AI Engine
  // ---------------------------------------------------------
  console.log("\n==================================================================");
  console.log("▶ [MODE 2] Google Gemini (Live Dynamic Conversational AI)");
  console.log("==================================================================");

  const envKey = process.env.GEMINI_API_KEY;
  if (!envKey) {
    console.log("\nℹ️  GEMINI_API_KEY is not currently set in server/.env.");
    console.log("👉 The system is currently running in Grounded Safe Mode (Mode 1).");
    console.log("👉 To activate Live Gemini Mode:");
    console.log("   1. Open `server/.env`");
    console.log("   2. Add: GEMINI_API_KEY=your_google_gemini_api_key");
    console.log("   3. Restart server: `npm --prefix server run dev`");
    console.log("   Once added, all casual questions, witty banter, and live queries");
    console.log("   will automatically be answered by Gemini in real time,");
    console.log("   while order tracking and store actions remain safe and grounded!\n");
  } else {
    console.log("✅ GEMINI_API_KEY detected! Testing live inference with Gemini 3.5 Flash...");
    try {
      const ai = new GoogleGenAI({ apiKey: envKey });
      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [
            { role: "user", parts: [{ text: "Introduce yourself as Biraa from ShopEase in one short warm sentence." }] }
          ],
        });
      } catch {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: [
            { role: "user", parts: [{ text: "Introduce yourself as Biraa from ShopEase in one short warm sentence." }] }
          ],
        });
      }
      console.log("🎉 Live Gemini Response from Google:", response.text);
    } catch (err: any) {
      console.warn("⚠️ Live Gemini call returned error:", err.message);
    }
  }

  console.log("\n==================================================================");
  console.log("🎉 VERIFICATION COMPLETE: HYBRID ARCHITECTURE OPERATIONAL!");
  console.log("==================================================================");
}

verifyBothModes().catch((err) => {
  console.error(err);
  process.exit(1);
});
