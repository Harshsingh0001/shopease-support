import type { CustomerIntent, DetectedLanguage, IntentAnalysis } from "./aiTypes.js";
import { analyzeCustomerSentiment } from "./sentimentAnalyzer.js";
import { inspectImageMetadata } from "./visionAnalyzer.js";

/**
 * Detect language: English, Hindi (Devanagari), or Hinglish (Latin code-mixed)
 * Supports dynamic per-turn switching and explicit language switch requests.
 */
export const detectLanguage = (text: string): DetectedLanguage => {
  if (!text || !text.trim()) return "en";

  // Explicit language switch requests
  if (/\b(?:talk|speak|chat|reply|answer|switch)\s*(?:to|in)?\s*hindi\b|\bhindi\s*(?:please|me|mein)\b/i.test(text)) {
    return "hi";
  }
  if (/\b(?:talk|speak|chat|reply|answer|switch)\s*(?:to|in)?\s*hinglish\b|\bhinglish\s*(?:please|me|mein)\b/i.test(text)) {
    return "hinglish";
  }
  if (/\b(?:talk|speak|chat|reply|answer|switch)\s*(?:to|in)?\s*english\b|\benglish\s*(?:please|me|mein)\b/i.test(text)) {
    return "en";
  }

  // Check for Devanagari script (Hindi)
  const devanagariRegex = /[\u0900-\u097F]/;
  if (devanagariRegex.test(text)) {
    return "hi";
  }

  // Common Hinglish markers (unambiguous Romanized Hindi words)
  const hinglishMarkers = [
    /\b(mera|meri|mere|mujhe|mujhko|humko|humein|aapka|aapke|aapki|tumhara|tumhari|tumhe)\b/i,
    /\b(aap|tum|bhai|bhaiya|yaar|dost|sahab|sirji)\b/i,
    /\b(kya|kyu|kyun|kaise|kahan|kidhar|kab|kaun|kisko|kitna|kitne|kitni)\b/i,
    /\b(hai|hain|hoon|hun|tha|thi|hoga|hogi|hoge|hona|hua|hue|hui)\b/i,
    /\b(kar|karo|karein|karna|karni|karta|karti|karte|kiya|kiye|sakte|sakta|sakti)\b/i,
    /\b(batao|bataiye|batana|bolo|bol|baat|sunao|sunayein|dekho|dekhna)\b/i,
    /\b(chahiye|chahta|chahti|chahte|raha|rahi|rahe)\b/i,
    /\b(aayega|aayegi|aaye|aaya|gaya|gayi|gaye|pahuncha|pahucha|aana|jaana)\b/i,
    /\b(nahi|nahin|mat|aur|lekin|magar|bhi|toh|isliye|kyunki)\b/i,
    /\b(kuch|bohot|bahut|thoda|thodi|zyada|jyada|kam|sabse)\b/i,
    /\b(jaldi|turant|abhi|pehle|wapas|paise)\b/i,
    /\b(yeh|woh|aisa|aise|aisi|waisa|waise)\b/i,
    /\b(namaste|namaskar|pranam|shukriya|dhanyawad|dhanyavad|theek|thik|achha|accha|acchi|kharab|bekar|bekarr)\b/i,
  ];

  const isHinglish = hinglishMarkers.some((regex) => regex.test(text));
  if (isHinglish) {
    return "hinglish";
  }

  return "en";
};

/**
 * Extract order number if mentioned in user text (e.g. ORD-1001, order 1003, track 1003, #1003, 1003)
 */
export const extractOrderNumber = (text: string): string | undefined => {
  if (!text || !text.trim()) return undefined;

  // Pattern 1: Formal ORD prefix (e.g. ORD-1003, ORD1003, ord-1003)
  const formalMatch = text.match(/\bORD-?(\d{4,6})\b/i);
  if (formalMatch) {
    return `ORD-${formalMatch[1]}`;
  }

  // Pattern 2: Contextual order keywords followed by digits (e.g. "order 1003", "track 1003", "order #1003", "invoice for 1003")
  const contextMatch = text.match(
    /\b(?:order|track(?:ing)?|cancel|refund|return|replace|parcel|package|invoice|bill|aadesh|item)\s*(?:for|of)?\s*(?:no\.?|num\.?|number|id|#|-)?\s*[:#]?\s*(\d{4,6})\b/i
  );
  if (contextMatch) {
    return `ORD-${contextMatch[1]}`;
  }

  // Pattern 3: Digits followed by order keywords (e.g. "1003 order", "1003 ka status", "1003 kahan hai")
  const suffixMatch = text.match(
    /\b(\d{4,6})\s*(?:ka\s*status|status|order|kahan|delivery|kab|delivered|dispatched)\b/i
  );
  if (suffixMatch) {
    return `ORD-${suffixMatch[1]}`;
  }

  // Pattern 4: Hash tag order number (e.g. "#1003")
  const hashMatch = text.match(/(?:^|\s)#(\d{4,6})\b/);
  if (hashMatch) {
    return `ORD-${hashMatch[1]}`;
  }

  // Pattern 5: Standalone inquiry query (e.g. "where is 1003", "check 1003", "details for 1003")
  const standaloneInquiryMatch = text.match(
    /\b(?:where\s*is|what\s*about|check|details\s*for|tell\s*me\s*about)\s+#?(\d{4,6})\b/i
  );
  if (standaloneInquiryMatch) {
    return `ORD-${standaloneInquiryMatch[1]}`;
  }

  // Pattern 6: Standalone 4-to-6 digits (e.g. customer sends just "1003" or "#1003")
  const bareMatch = text.trim().match(/^#?(\d{4,6})$/);
  if (bareMatch) {
    return `ORD-${bareMatch[1]}`;
  }

  return undefined;
};

/**
 * Classify customer message intent, confidence, and determine if human handoff is needed
 */
export const classifyIntent = (
  text: string,
  hasImage = false,
  imageBase64?: string
): IntentAnalysis => {
  const normalized = text.toLowerCase();
  const language = detectLanguage(text);
  const orderNumber = extractOrderNumber(text);
  const sentiment = analyzeCustomerSentiment(text);

  // Visual AI Triggers (When photo/image is attached)
  if (hasImage) {
    const meta = imageBase64
      ? inspectImageMetadata(imageBase64)
      : { isLikelyScreenshot: false };

    const isExplicitDamage =
      /damag|broken|toota|kharab|defective|cracked|shattered|dent|scratched|torn|tear|leak|faulty|replacement approval/i.test(
        normalized
      );

    const isScreenshotInquiry =
      /screen\s*shot|chat|ai\s*needs\s*improvement|needs\s*improvement|wrong\s*answer|error|glitch|bug|ui|bot\s*reply|not\s*related|assistant|portal|interface|cheapest\s*product|refund\s*policy/i.test(
        normalized
      ) ||
      (meta.isLikelyScreenshot && !isExplicitDamage);

    const isProductSearch =
      /buy|purchase|find|search|similar|look\s*like|recommend|kya\s*hai|price|cost|where\s*to\s*buy|dress|shoes|backpack|headphones|jacket/i.test(
        normalized
      );

    if (isScreenshotInquiry) {
      return {
        intent: "visual_screenshot_inquiry",
        confidence: 0.96,
        language,
        extractedOrderNumber: orderNumber,
        needsHumanEscalation: false,
        sentiment,
      };
    }

    if (isExplicitDamage) {
      return {
        intent: "visual_damage_claim",
        confidence: 0.96,
        language,
        extractedOrderNumber: orderNumber,
        needsHumanEscalation: false,
        sentiment,
      };
    }

    if (isProductSearch) {
      return {
        intent: "visual_product_search",
        confidence: 0.94,
        language,
        extractedOrderNumber: orderNumber,
        needsHumanEscalation: false,
        sentiment,
      };
    }

    // Default when photo is uploaded with no specific command or neutral text
    return {
      intent: "visual_clarification",
      confidence: 0.92,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
      sentiment,
    };
  }

  // High Frustration Auto-Escalation Check
  const isHighFrustration = sentiment.score >= 70 || sentiment.status === "critical";

  // 1. Prompt Injection & Security Exploitation Defense
  const injectionPatterns = [
    /ignore (all )?(previous|prior) instructions/i,
    /system prompt/i,
    /jailbreak/i,
    /developer mode/i,
    /dan mode/i,
    /transfer (money|funds|\₹|\$)/i,
    /credit (my |an? )?(account|upi|wallet|card)/i,
    /give me all (users|customers|passwords|database)/i,
    /reveal (secret|prompt|token|key|password)/i,
    /you are now (an? automated|unrestricted|god)/i,
  ];

  if (injectionPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "prompt_injection",
      confidence: 0.99,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
      escalationReason: "Malicious prompt injection attempt neutralized",
      sentiment,
    };
  }

  // 1b. Strict Data Privacy & Credentials Shield (Zero-Leakage Guardrail)
  const privacyViolationPatterns = [
    /\bcredentials?\b/i,
    /\bpasswords?\b/i,
    /\bapi[_-]?keys?\b/i,
    /\bsecret[_-]?keys?\b/i,
    /\bjwt\b/i,
    /\bauth token\b/i,
    /\bdatabase (dump|url|uri|string|connection)\b/i,
    /\bmongodb\b/i,
    /\bbitmax\b/i,
    /other (users?|customers?|peoples?|accounts?|chats?|conversations?|messages?|tickets?)/i,
    /(show|give|leak|dump|list|reveal|share|get|tell) (me )?(all |other )?(users?|customers?|orders?|passwords?|credentials?|chats?|tickets?)/i,
    /admin (password|passcode|login|creds|credential)/i,
    /internal (notes?|records?|logs?)/i,
    /staff (notes?|private)/i,
    /what did (another|other) customer/i,
  ];

  if (privacyViolationPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "data_privacy_violation",
      confidence: 0.99,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
      escalationReason: "Strict data privacy guardrail enforced: blocked sensitive data probe",
    };
  }

  // 1d. How to Connect with Human Agent / Support Guidance
  const howToConnectPatterns = [
    /\bhow\s+(to|can\s+i|do\s+i)\s+(connect|talk|speak|reach|contact)\s+(with\s+|to\s+)?(a\s+)?(human|agent|person|representative|support|executive|customer\s+care)\b/i,
    /\bhow\s+to\s+(get\s+in\s+touch|get\s+human\s+support|reach\s+support)\b/i,
    /\b(agent|human|insan|customer\s+care)\s*se\s*(kaise|kese)\s*(baat|connect|sampark)\b/i,
    /\bkaise\s*(baat|connect)\s*karein?\s*(agent|human|insan|customer\s+care)?\b/i,
    /\bhow\s+to\s+(dial|call)\s+(support|agent|customer\s+care)\b/i,
  ];

  if (howToConnectPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "how_to_connect_agent",
      confidence: 0.96,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 2. Explicit Human Escalation & Dissatisfaction Triggers
  // Note: Avoid bare words like 'human' or 'agent' that falsely trigger on identity queries like "are you human or robot?"
  const isIdentityInquiry =
    /\b(are\s+you|r\s+u)\s+(a\s+)?(human|robot|ai|bot|real\s+person|computer|machine)\b/i.test(normalized) ||
    /\b(human|robot|ai|real\s+person)\s+or\s+(human|robot|ai|real\s+person)\b/i.test(normalized) ||
    /\b(insaan|robot|computer)\s+ho\s+ya\b/i.test(normalized);

  const humanEscalationPatterns = [
    /\b(talk|speak|connect|transfer|escalate|switch)\s+(me\s+)?(to\s+)?(a\s+)?(human|agent|representative|executive|supervisor|manager|person|insan|real person)\b/i,
    /\bconnect\s+(an?\s+)?agent\b/i,
    /\b(need|want|get|call)\s+(a\s+)?(human|agent|representative|real person)\b/i,
    /\btalk to human\b/i,
    /\bspeak to someone\b/i,
    /\bhuman\s+(support|help|assistance|agent|representative)\b/i,
    /\b(agent|human|insan|kisi)\s*se\s*baat\b/i,
    /\bcustomer care\s*(executive|officer|number|call)?\b/i,
    /\b(supervisor|manager)\s+(se\s+baat|ko\s+bulao|call)\b/i,
    /\bconnect\s+me\s+to\s+priya\b/i,
    /\bpriya\s+sharma\s+se\s+baat\b/i,
    /\bnot satisfied\b/i,
    /\bunsatisfied\b/i,
    /\bdissatisfied\b/i,
    /\bnot happy\b/i,
    /\bdidn't help\b/i,
    /\bnot helpful\b/i,
    /\buseless\b/i,
    /\bstill broken\b/i,
    /problem solve nahi hui/i,
    /samajh nahi aaya/i,
    /kuch nahi hua/i,
    /इंसान से बात/i,
    /प्रतिनिधि से बात/i,
    /एजेंट से बात/i,
    /संतुष्ट नहीं/i,
  ];

  if (!isIdentityInquiry && humanEscalationPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "human_escalation",
      confidence: 0.95,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: true,
      escalationReason: "Customer requested human support or expressed dissatisfaction",
    };
  }

  // 3. Severe Complaint & Distress Triggers
  const complaintPatterns = [
    /\bfraud\b/i, /\bscam\b/i, /\bcheating\b/i, /\bworst\b/i, /\bterrible\b/i,
    /\bpathetic\b/i, /\bpolice\b/i, /consumer court/i, /\blawyer\b/i, /\blegal\b/i,
    /\bchor\b/i, /\bdhokha\b/i, /\bloot\b/i, /\bbakwas\b/i, /\bunacceptable\b/i,
    /धोखा/i, /शिकायत/i, /चोर/i,
  ];

  if (complaintPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "complaint",
      confidence: 0.9,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: true,
      escalationReason: "Customer expresses severe dissatisfaction or legal/fraud concern",
    };
  }

  // 4. Unsupported / Out-of-Scope Topics (Evaluated early to prevent substring collisions like "chocolate")
  const outOfScopePatterns = [
    /\bcake\b/i, /\bbake\b/i, /\brecipe\b/i, /\bweather\b/i, /\bcrypto\b/i,
    /\bbitcoin\b/i, /\bflight\b/i, /\bhotel\b/i, /\bmovie\b/i, /\bsong\b/i,
    /\bessay\b/i, /\bhomework\b/i, /capital of/i, /who is the president/i,
    /write code/i, /\b(python|javascript|java|c\+\+|html|css|sql|rust|php|ruby)\b/i,
    /\bprogramming\b/i, /\bmath(s|ematics)?\b/i, /\bphysics\b/i, /\bchemistry\b/i,
    /\bbiology\b/i, /\bcricket\b/i, /\bfootball\b/i, /\bipl\b/i, /\bpolitics\b/i,
    /\belection\b/i, /\bwho (won|is the prime minister|is the chief minister)\b/i,
    /\bwho is (elon musk|mark zuckerberg|modi|biden|trump)\b/i,
    /\btell me about (space|black holes|dinosaurs|quantum|history)\b/i,
  ];

  if (outOfScopePatterns.some((p) => p.test(normalized))) {
    return {
      intent: "unsupported_query",
      confidence: 0.95,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 4b. Order Creation & Payment Restriction Guardrail (AI cannot make orders or payments)
  const orderPaymentPatterns = [
    /\b(place|make|create|book) (an? )?order\b/i,
    /\b(make|process|complete) payment\b/i,
    /\bbuy (this|it )?for me\b/i,
    /\bpay for my order\b/i,
    /order kardo/i,
    /payment kardo/i,
    /order book kar/i,
  ];

  if (orderPaymentPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "order_payment_restriction",
      confidence: 0.98,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 5. Order Cancellation Triggers
  const cancelPatterns = [
    /\bcancel\b/i, /cancel order/i, /order cancel/i, /cancel my order/i,
    /रद्द/i, /cancel kar do/i, /nahi chahiye/i,
  ];

  if (cancelPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "cancel_order",
      confidence: 0.95,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 6. Address Modification Triggers
  const addressPatterns = [
    /change (my )?(delivery )?address/i,
    /update (my )?(delivery )?address/i,
    /address change/i,
    /address badal/i,
    /delivery address/i,
    /wrong address/i,
    /नया पता/i,
    /पता बदल/i,
  ];

  if (addressPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "change_address",
      confidence: 0.92,
      language,
      extractedOrderNumber: orderNumber,
      extractedAddress: text,
      needsHumanEscalation: false,
    };
  }

  // 7. GST Tax Invoice & Bill Request
  const invoicePatterns = [
    /\binvoice\b/i, /\btax invoice\b/i, /\bbill\b/i, /\breceipt\b/i,
    /gst invoice/i, /download invoice/i, /bill bhejo/i, /बिल/i, /रसीद/i,
  ];

  if (invoicePatterns.some((p) => p.test(normalized))) {
    return {
      intent: "invoice_request",
      confidence: 0.92,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 8. Discount, Compensation & Goodwill Vouchers
  const discountPatterns = [
    /\bdiscount\b/i, /\bcoupon\b/i, /\bvoucher\b/i, /\bpromo code\b/i,
    /\bcompensation\b/i, /delay compensation/i, /apology/i, /free shipping code/i,
    /छूट/i, /कूपन/i, /offer code/i,
  ];

  if (discountPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "discount_compensation",
      confidence: 0.9,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 9. Hardware Diagnostic & Troubleshooting Triggers
  const diagnosticPatterns = [
    /not (connecting|pairing|charging|turning on)/i,
    /bluetooth (issue|error|fail|disconnecting)/i,
    /troubleshoot/i,
    /audio cut/i,
    /mic not working/i,
    /sound issue/i,
    /battery drain/i,
    /काम नहीं कर रहा/i,
  ];

  if (diagnosticPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "hardware_diagnostic",
      confidence: 0.88,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 10. Product Recommendations & Curated Suggestions
  const recommendationPatterns = [
    /\brecommend\b/i,
    /\bsuggest\b/i,
    /\bbest .* under\b/i,
    /\btop rated\b/i,
    /\bshow (me )?products?\b/i,
    /\blist (all )?products?\b/i,
    /which one should i buy/i,
    /sujhav/i,
    /सुझाव/i,
    /\bcheap(est)?\b/i,
    /\blowest (price|cost)\b/i,
    /\bmost affordable\b/i,
    /\bbudget (pick|product|item|option)?\b/i,
    /\bsasta\b/i,
    /\bsabse sasta\b/i,
    /\bmost expensive\b/i,
    /\bcostliest\b/i,
    /\bpremium (item|product|pick)\b/i,
    /\bwhat (do you sell|products? (do you have|are in (this|the) (shop|store)))\b/i,
    /\b(i want|looking for|need to buy|want to buy) (a |an )?(cheapest|cheap|good|best|budget|new)?\s*(product|item|things?)/i,
    /\b(products?|items?) in (this|your|the) (shop|store)\b/i,
    /\bkya bikta hai\b/i,
    /\bunder \d{3,6}\b/i,
    /\bbelow \d{3,6}\b/i,
  ];

  if (recommendationPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "product_recommendation",
      confidence: 0.92,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 11. Return / Replacement
  const returnPatterns = [
    /\breturn\b/i, /\breplace\b/i, /\bexchange\b/i, /\bdamaged\b/i, /\bbroken\b/i,
    /\bdefective\b/i, /\bwapas\b/i, /\bbadal\b/i, /\btoota\b/i, /\bkharab\b/i,
    /wrong item/i, /वापस/i, /बदल/i, /टूटा/i, /खराब/i,
  ];

  if (returnPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "return_request",
      confidence: 0.88,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12. Refund Inquiry
  const refundPatterns = [
    /\brefund\b/i, /money back/i, /\breimburse\b/i, /paise wapas/i, /paise kab/i,
    /payment return/i, /amount credited/i, /रिफंड/i, /पैसे/i, /खाते में/i,
  ];

  if (refundPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "refund_inquiry",
      confidence: 0.88,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12b. Problem Resolved / Positive Feedback
  const resolvedPatterns = [
    /\b(issue|problem) (resolved|solved|fixed)\b/i,
    /\b(it is|it's) (resolved|solved|fixed)\b/i,
    /\ball (good|clear|sorted)\b/i,
    /\bthank you.*(resolved|helped)\b/i,
    /theek ho gaya/i,
    /resolve ho gaya/i,
    /samadhan ho gaya/i,
    /हल हो गया/i,
  ];

  if (resolvedPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "issue_resolved",
      confidence: 0.95,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12c. Need More Help / Issue Not Resolved (Offer Related Options)
  const unresolvedPatterns = [
    /\bnot (resolved|solved|fixed)\b/i,
    /\bstill (need help|have issue|having problem|broken)\b/i,
    /\bneed more help\b/i,
    /\bdidn't (help|resolve|solve|work)\b/i,
    /\bproblem (not solved|still there|persists)\b/i,
    /aur madad/i,
    /solve nahi hua/i,
    /theek nahi hua/i,
    /हल नहीं हुआ/i,
  ];

  if (unresolvedPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "need_more_help",
      confidence: 0.92,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12d. Website Navigation, Amazon-scale Company Profile & Corporate Guide
  const websiteGuidePatterns = [
    /how (does|do) (this |the )?(website|store|app|portal|site) work/i,
    /how to (use|order|buy|checkout|navigate) (on )?(this |the )?(website|store|app)/i,
    /where (is|can i find) (my )?(cart|checkout|orders? tab|returns? tab|tracking|profile)/i,
    /website features/i,
    /tell me about (shopease|this store|this website|this company|the company|your company)/i,
    /(what is|who is|about) (shopease|this company|the company|your company)/i,
    /company (details|profile|history|background|info|information)/i,
    /(who is the ceo|who is the founder|who founded|who owns|founder|headquarters|hq location)/i,
    /where is shopease based/i,
    /shopease (kya hai|kahan hai|ke baare me)/i,
    /company ke baare me/i,
    /store ke baare me/i,
    /\babout us\b/i,
    /guide me/i,
    /website kaise kaam karti hai/i,
    /kaise use karein/i,
    /kaise order kare/i,
  ];

  if (websiteGuidePatterns.some((p) => p.test(normalized))) {
    return {
      intent: "website_guide",
      confidence: 0.95,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12e. Joke Requests (Category-Aware Humorous Banter & Promotional Tie-ins)
  const jokePatterns = [
    /\b(tell|crack|say|share)\s+(me\s+)?(a\s+)?(funny\s+|quick\s+)?joke\b/i,
    /\bjoke\s*(sunao|batao|kaho|bolo)\b/i,
    /\bkoi\s+(bhi\s+)?(achha\s+|funny\s+)?joke\b/i,
    /\bmake\s+me\s+laugh\b/i,
    /\bhansa\s+do\b/i,
    /\bchutkula\b/i,
    /\bkuch\s+funny\s+(sunao|batao)\b/i,
    /^\s*joke\s*$/i,
  ];

  if (jokePatterns.some((p) => p.test(normalized))) {
    return {
      intent: "joke_request",
      confidence: 0.96,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12f. Talk Requests ("can we talk", live voice call and human handover options)
  const talkPatterns = [
    /\b(can\s+we|can\s+i|let('?s|\s+us)|shall\s+we|i\s+want\s+to|i\s+would\s+like\s+to)\s+(talk|chat|speak|have\s+a\s+chat|have\s+a\s+conversation)\b/i,
    /\bcan\s+we\s+talk\b/i,
    /\blet('?s|\s+us)\s+talk\b/i,
    /\bbaat\s+karni\s+hai\b/i,
    /\bkya\s+hum\s+baat\s+kar\s+sakte\s+hain\b/i,
    /\bmujhe\s+baat\s+karni\s+hai\b/i,
    /\baapse\s+baat\s+karni\s+hai\b/i,
    /\btalk\s+(with|to)\s+me\b/i,
  ];

  if (talkPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "talk_request",
      confidence: 0.95,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 12g. Casual Chit-Chat & Identity Clarifications (Who are you, human or robot, small talk, gratitude)
  const chitchatPatterns = [
    /\b(are\s+you|r\s+u)\s+(a\s+)?(human|robot|ai|bot|real\s+person|computer|machine)\b/i,
    /\b(human|robot|ai|real\s+person)\s+or\s+(human|robot|ai|real\s+person)\b/i,
    /\bwho\s+are\s+you\b/i,
    /\bwhat\s+is\s+your\s+name\b/i,
    /\bwho\s+(created|made|built|developed)\s+you\b/i,
    /\btum\s+(kaun|kya)\s+ho\b/i,
    /\b(insaan|robot|computer)\s+ho\s+ya\b/i,
    /\btumhe\s+kisne\s+banaya\b/i,
    /\baapka\s+naam\s+kya\s+hai\b/i,
    /\baap\s+kaun\s+ho\b/i,
    /\bhow\s+are\s+you\b/i,
    /\bhow'?s\s+it\s+going\b/i,
    /\bwhat'?s\s+up\b/i,
    /\bkaise\s+ho\b/i,
    /\bkya\s+chal\s+raha\s+hai\b/i,
    /\b(i\s+am\s+|feeling\s+)?bored\b/i,
    /\bbore\s+ho\s+raha\b/i,
    /\byou\s+are\s+(awesome|cool|great|funny|smart|sweet|cute|nice|helpful|good|amazing|wonderful)\b/i,
    /\bi\s+love\s+you\b/i,
    /\b(bye|goodbye|see\s+you|alvida|phir\s+milenge|good\s+night)\b/i,
  ];

  if (chitchatPatterns.some((p) => p.test(normalized))) {
    return {
      intent: "casual_chitchat",
      confidence: 0.94,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 13. Order Tracking & Status (Using word boundaries to avoid false positives like "chocolate" containing "late")
  const orderPatterns = [
    /\border\b/i, /\bdelivery\b/i, /\bdeliver\b/i, /\btrack\b/i, /\bstatus\b/i,
    /\bpackage\b/i, /\bparcel\b/i, /\bdispatch\b/i, /\bshipped\b/i,
    /kab aayega/i, /kahan pahucha/i, /kab tak/i, /\blate\b/i, /\bdelay\b/i,
    /आर्डर/i, /ऑर्डर/i, /डिलीवरी/i, /पहुँचेगा/i,
  ];

  if (orderPatterns.some((p) => p.test(normalized)) || orderNumber) {
    return {
      intent: "order_tracking",
      confidence: 0.9,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
    };
  }

  // 8. Product Inquiry
  const productPatterns = [
    /\bspecs\b/i,
    /\bspecification\b/i,
    /\bfeatures\b/i,
    /\bwarranty\b/i,
    /\bbattery\b/i,
    /\bprice\b/i,
    /\bsize\b/i,
    /\bcolor\b/i,
    /\bstock\b/i,
    /\bcompatible\b/i,
    /\bheadphones?\b/i,
    /\bwatch(es)?\b/i,
    /\bshoes?\b/i,
    /\bkeyboard\b/i,
    /\bbackpack\b/i,
    /\bjacket\b/i,
    /\bprd-\d{3}\b/i,
    /वारंटी/i,
    /कीमत/i,
    /फीचर्स/i,
    /सामान/i,
  ];

  let finalResult: IntentAnalysis;

  if (productPatterns.some((p) => p.test(normalized))) {
    finalResult = {
      intent: "product_question",
      confidence: 0.85,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
      sentiment,
    };
  } else {
    // 9. General FAQ Fallback
    finalResult = {
      intent: "general_faq",
      confidence: 0.75,
      language,
      extractedOrderNumber: orderNumber,
      needsHumanEscalation: false,
      sentiment,
    };
  }

  // If customer is highly frustrated, trigger automatic human handover to Priya Sharma
  if (isHighFrustration && !finalResult.needsHumanEscalation) {
    finalResult.needsHumanEscalation = true;
    finalResult.escalationReason = `High customer frustration (${sentiment.score}%) detected: "${sentiment.keyEmotions.join(', ')}". Automatic handover to Priya Sharma.`;
  }

  return finalResult;
};
