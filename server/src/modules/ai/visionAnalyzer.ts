import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env.js";

export interface ImageMetadata {
  format: "jpeg" | "png" | "webp" | "unknown";
  width: number;
  height: number;
  aspectRatio: number;
  isLikelyScreenshot: boolean;
}

/**
 * Fast binary header inspection to determine image dimensions & aspect ratio
 */
export const inspectImageMetadata = (dataUrlOrBase64: string): ImageMetadata => {
  try {
    const parts = dataUrlOrBase64.split(",");
    const b64 = parts[1] || parts[0];
    const buf = Buffer.from(b64, "base64");

    let format: "jpeg" | "png" | "webp" | "unknown" = "unknown";
    let width = 0;
    let height = 0;

    // PNG Header: 89 50 4E 47
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      format = "png";
      width = buf.readUInt32BE(16);
      height = buf.readUInt32BE(20);
    }
    // JPEG Header: FF D8 FF
    else if (buf[0] === 0xff && buf[1] === 0xd8) {
      format = "jpeg";
      let i = 2;
      while (i < buf.length - 8) {
        if (buf[i] === 0xff && (buf[i + 1] === 0xc0 || buf[i + 1] === 0xc2)) {
          height = buf.readUInt16BE(i + 5);
          width = buf.readUInt16BE(i + 7);
          break;
        }
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }

    const aspectRatio = height > 0 ? width / height : 1.0;

    // Typical desktop or mobile screen aspect ratios:
    // Desktop: 16:9 (~1.77), 16:10 (~1.60), 3:2 (~1.50), 21:9 (~2.33)
    // Mobile: 19.5:9 (~0.46), 20:9 (~0.45), 9:16 (~0.56)
    const isLikelyScreenshot =
      (aspectRatio >= 1.45 && aspectRatio <= 2.4) ||
      (aspectRatio >= 0.44 && aspectRatio <= 0.65);

    return { format, width, height, aspectRatio, isLikelyScreenshot };
  } catch (err) {
    return {
      format: "unknown",
      width: 0,
      height: 0,
      aspectRatio: 1.0,
      isLikelyScreenshot: false,
    };
  }
};

export interface VisionAnalysisResult {
  category: "screenshot_ui" | "damage_claim" | "product_photo" | "general";
  isScreenshot: boolean;
  notes: string;
  suggestedTopic?: string;
}

/**
 * Intelligent Visual AI Analyzer
 * Supports Google Gemini multimodal API when key is configured,
 * with deterministic structural fallback.
 */
export const analyzeUploadedImage = async (
  imageBase64: string,
  userMessage = ""
): Promise<VisionAnalysisResult> => {
  const meta = inspectImageMetadata(imageBase64);
  const normalized = userMessage.toLowerCase();

  // If Gemini API Key is available, run multimodal inference
  if (env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      const parts = imageBase64.split(",");
      const rawBase64 = parts[1] || parts[0];
      const mime = imageBase64.includes("image/png") ? "image/png" : "image/jpeg";

      const prompt = `You are ShopEase E-Commerce Support AI.
Examine this customer upload in the context of their message: "${userMessage}".
Classify this image into one of these categories:
1. "screenshot_ui" (if it is a digital screen capture of an app, chat, website, error, or payment gateway)
2. "damage_claim" (if it shows a physical defect, dent, break, crack, or damaged physical delivery)
3. "product_photo" (if it shows an intact item the customer wants to find, buy, or check specs for)
4. "general" (other photo)

Respond ONLY with valid JSON in this exact structure:
{"category": "screenshot_ui"|"damage_claim"|"product_photo"|"general", "notes": "1-2 sentence description of what is shown"}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [
          {
            role: "user",
            parts: [
              { inlineData: { mimeType: mime, data: rawBase64 } },
              { text: prompt },
            ],
          },
        ],
      });

      const responseText = response.text || "";
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          category: parsed.category || (meta.isLikelyScreenshot ? "screenshot_ui" : "general"),
          isScreenshot: parsed.category === "screenshot_ui" || meta.isLikelyScreenshot,
          notes: parsed.notes || "Analyzed via Gemini Vision",
        };
      }
    } catch (apiErr) {
      console.warn("Gemini vision API call failed, falling back to structural analyzer:", apiErr);
    }
  }

  // Structural & Semantic Fallback Analyzer
  const hasScreenshotKeywords =
    /screen\s*shot|chat|ai\s*needs\s*improvement|needs\s*improvement|wrong\s*answer|error|glitch|bug|ui|bot\s*reply|not\s*related|assistant|portal|interface|cheapest\s*product|refund\s*policy/i.test(
      normalized
    );

  const hasPhysicalDamageKeywords =
    /damag|broken|toota|kharab|defective|replace|tear|torn|scratch|dent|faulty|cracked|shattered|leak|wapas|badal/i.test(
      normalized
    );

  const hasShoppingKeywords =
    /buy|purchase|find|search|similar|look\s*like|recommend|kya\s*hai|price|cost|where\s*to\s*buy|dress|shoes|backpack|headphones|jacket/i.test(
      normalized
    );

  if (hasScreenshotKeywords || (meta.isLikelyScreenshot && !hasPhysicalDamageKeywords)) {
    return {
      category: "screenshot_ui",
      isScreenshot: true,
      notes: "Detected application interface / conversation screenshot",
    };
  }

  if (hasPhysicalDamageKeywords) {
    return {
      category: "damage_claim",
      isScreenshot: false,
      notes: "Customer reported physical defect or damage claim",
    };
  }

  if (hasShoppingKeywords) {
    return {
      category: "product_photo",
      isScreenshot: false,
      notes: "Product catalogue visual search request",
    };
  }

  return {
    category: meta.isLikelyScreenshot ? "screenshot_ui" : "general",
    isScreenshot: meta.isLikelyScreenshot,
    notes: meta.isLikelyScreenshot ? "Detected digital screenshot" : "General photo attachment",
  };
};
