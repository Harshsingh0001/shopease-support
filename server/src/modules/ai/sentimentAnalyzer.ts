export type SentimentLabel =
  | "delighted"
  | "positive"
  | "neutral"
  | "anxious"
  | "frustrated"
  | "furious";

export interface SentimentResult {
  score: number; // 0 to 100
  label: SentimentLabel;
  status: "low" | "medium" | "high" | "critical";
  keyEmotions: string[];
}

/**
 * Real-time Customer Sentiment & Frustration Scoring Engine
 * Analyzes lexical affect, tone intensity, urgent markers, and punctuation.
 */
export const analyzeCustomerSentiment = (text: string): SentimentResult => {
  if (!text || !text.trim()) {
    return {
      score: 15,
      label: "neutral",
      status: "low",
      keyEmotions: ["Neutral"],
    };
  }

  const normalized = text.toLowerCase();
  let score = 20; // baseline neutral
  const keyEmotions: string[] = [];

  // Positive / Gratitude Triggers
  const positiveMarkers = [
    /\b(thank\s*you|thanks|thx|shukriya|dhanyawad)\b/i,
    /\b(awesome|great|excellent|love|perfect|superb|brilliant|wonderful)\b/i,
    /\b(helpful|fast|quick|good job|solved|fixed|clear)\b/i,
  ];

  if (positiveMarkers.some((r) => r.test(text))) {
    score = Math.max(5, score - 15);
    keyEmotions.push("Gratitude / Satisfaction");
    return {
      score,
      label: score <= 10 ? "delighted" : "positive",
      status: "low",
      keyEmotions,
    };
  }

  // Anxious / Impatience Triggers (+20 to +30)
  const anxiousMarkers = [
    /\b(delayed?|late|still waiting|not delivered|holding)\b/i,
    /\b(kab aayega|kitna time|jaldi karo|waiting for days|urgent|asap)\b/i,
    /\b(confused|worried|nervous|concerned|lost)\b/i,
  ];
  if (anxiousMarkers.some((r) => r.test(normalized))) {
    score += 25;
    keyEmotions.push("Impatience / Delivery Anxiety");
  }

  // High Frustration Triggers (+35 to +45)
  const frustrationMarkers = [
    /\b(unacceptable|useless|horrible|terrible|pathetic|worst|ridiculous)\b/i,
    /\b(waste of time|disappointed|angry|annoyed|fed up|sick of this)\b/i,
    /\b(bakwas|ghatiya|bekaar|chutiya|faltu|kuch nahi kar rahe)\b/i,
    /\b(still broken|didn't help|not helpful|not working)\b/i,
  ];
  if (frustrationMarkers.some((r) => r.test(normalized))) {
    score += 40;
    keyEmotions.push("Product / Service Frustration");
  }

  // Critical / Fury / Legal / Fraud Markers (+50 to +60)
  const furiousMarkers = [
    /\b(fraud|scam|cheating|cheats?|thieves|chor|loot)\b/i,
    /\b(consumer court|police|lawyer|legal notice|fir|sue you)\b/i,
    /\b(dhokha|loot liya|mental harassment|robbery)\b/i,
    /\b(give my money back now|stolen my money)\b/i,
  ];
  if (furiousMarkers.some((r) => r.test(normalized))) {
    score += 55;
    keyEmotions.push("Severe Distress / Legal & Fraud Claim");
  }

  // Punctuation & Typography Intensity
  const multipleExclamation = (text.match(/!{2,}/g) || []).length;
  const multipleQuestions = (text.match(/\?{2,}/g) || []).length;
  if (multipleExclamation > 0) score += 10;
  if (multipleQuestions > 0) score += 8;

  // ALL CAPS detection (shouting)
  const words = text.split(/\s+/);
  const capsWords = words.filter(
    (w) => w.length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w)
  );
  if (capsWords.length >= 2) {
    score += 15;
    keyEmotions.push("Vocal Intensity / Shouting");
  }

  // Clamp score between 0 and 100
  score = Math.min(100, Math.max(0, score));

  // Determine Label & Status
  let label: SentimentLabel = "neutral";
  let status: "low" | "medium" | "high" | "critical" = "low";

  if (score >= 80) {
    label = "furious";
    status = "critical";
  } else if (score >= 60) {
    label = "frustrated";
    status = "high";
  } else if (score >= 40) {
    label = "anxious";
    status = "medium";
  } else if (score >= 20) {
    label = "neutral";
    status = "low";
  } else {
    label = "positive";
    status = "low";
  }

  if (keyEmotions.length === 0) {
    keyEmotions.push(label.charAt(0).toUpperCase() + label.slice(1));
  }

  return {
    score,
    label,
    status,
    keyEmotions,
  };
};
