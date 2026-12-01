import fetch from "node-fetch";

async function runTests() {
  const cases = [
    { label: "1. English Joke Request", text: "tell me a joke", expectedLang: "en" },
    { label: "2. Hindi Devanagari Joke", text: "मुझे एक जोक सुनाओ", expectedLang: "hi" },
    { label: "3. Hinglish Roman Joke", text: "mujhe ek joke sunao", expectedLang: "hinglish" },
    { label: "4. Turn 1 (Start with Hindi)", text: "क्या हम बात कर सकते हैं?", expectedLang: "hi" },
    { label: "5. Turn 2 (Switch to English)", text: "can we talk?", expectedLang: "en" },
    { label: "6. Turn 3 (Switch to Hinglish)", text: "kuch naya batao", expectedLang: "hinglish" },
    { label: "7. Turn 4 (Switch back to English)", text: "what is this website about", expectedLang: "en" },
    { label: "8. Turn 5 (Explicit switch to Hindi)", text: "hindi me baat karo", expectedLang: "hi" },
  ];

  console.log("=====================================================");
  console.log("🧪 TESTING LIVE GEMINI MULTI-LINGUAL AUTO-SWITCH");
  console.log("=====================================================\n");

  let allPass = true;
  for (const c of cases) {
    try {
      const res = await fetch("http://localhost:5000/api/v1/support/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: c.text, customerId: "CUST-1001" }),
      });
      const data = await res.json();
      const detected = data.analysis?.language;
      const pass = detected === c.expectedLang;
      if (!pass) allPass = false;

      console.log(`[${pass ? "✅ PASS" : "❌ FAIL"}] ${c.label}`);
      console.log(`   User Query:  "${c.text}"`);
      console.log(`   Detected:    ${detected} (Expected: ${c.expectedLang})`);
      console.log(`   Model Used:  ${data.agentThoughtProcess?.[0] || "Grounded Engine"}`);
      console.log(`   AI Output:   ${data.reply ? data.reply.substring(0, 160).replace(/\n/g, " ") : "NO REPLY"}...\n`);
    } catch (err) {
      console.error(`❌ Error on ${c.label}:`, err.message);
      allPass = false;
    }
  }

  console.log("=====================================================");
  console.log(allPass ? "🎉 ALL LANGUAGE AUTO-SWITCH TESTS PASSED!" : "⚠️ SOME TESTS FAILED");
  console.log("=====================================================");
}

runTests();
