/**
 * speechVoice.ts
 * Unified Speech Synthesis utility locked exclusively to the Authentic Indian Voice
 * for Biraa (Microsoft Heera / en-IN / Indian English & Hindi neural voice).
 */

export interface VoicePreset {
  id: string;
  name: string;
  description: string;
  tag: string;
  accent: string;
  sampleText: string;
  preferredVoiceMatchers: string[];
  preferredLangPrefix?: string;
  defaultPitch: number;
  defaultRate: number;
}

export const VOICE_PRESETS: VoicePreset[] = [
  {
    id: "biraa-indian",
    name: "Biraa Authentic Indian Voice (Locked)",
    description: "Warm, natural Indian-accented English and Hindi voice specialist for ShopEase.",
    tag: "Indian English • Authentic",
    accent: "🇮🇳 Indian English / Hindi",
    sampleText: "Namaste! I am Biraa, your customer support specialist from ShopEase India. How does this Indian voice sound to you?",
    preferredVoiceMatchers: [
      "heera",      // Microsoft Heera (Windows Indian English Female - Highest Priority)
      "neerja",     // Microsoft Neerja (Indian English Natural Female)
      "aditi",      // Amazon Polly Aditi / Indian Female
      "kavita",     // Microsoft Kavita
      "kalpana",    // Microsoft Kalpana (Hindi Female)
      "swara",      // Microsoft Swara (Hindi Female)
      "veena",      // Apple Veena (Indian English Female)
      "priya",
      "geeta",
      "ananya",
      "india",
      "hindi",
    ],
    preferredLangPrefix: "en-IN",
    defaultPitch: 1.15,
    defaultRate: 1.0,
  },
];

// Names that are strictly male to prevent accidental selection
const MALE_VOICE_NAMES = [
  "david", "ravi", "mark", "george", "richard", "james", "john", "michael",
  "guy", "prabhat", "madhav", "mohan", "male", "man", "boy", "daniel",
  "oliver", "alex", "fred", "tom", "bruce", "ralph", "bernard",
];

const isStrictlyMale = (voiceName: string): boolean => {
  const lower = voiceName.toLowerCase();
  return MALE_VOICE_NAMES.some((m) => {
    const regex = new RegExp(`\\b${m}\\b`, "i");
    return regex.test(lower) || lower.includes(` ${m} `) || lower.startsWith(`${m} `) || lower.endsWith(` ${m}`);
  });
};

/**
 * Retrieve user's stored voice settings
 */
export const getStoredVoiceSettings = (): {
  presetId: string;
  customVoiceURI: string | null;
  pitch: number;
  rate: number;
} => {
  if (typeof window === "undefined") {
    return { presetId: "biraa-indian", customVoiceURI: null, pitch: 1.15, rate: 1.0 };
  }
  const storedPitch = localStorage.getItem("shopease_voice_pitch");
  const storedRate = localStorage.getItem("shopease_voice_rate");
  const customVoiceURI = localStorage.getItem("shopease_voice_uri") || null;

  return {
    presetId: "biraa-indian",
    customVoiceURI,
    pitch: storedPitch ? parseFloat(storedPitch) : 1.15,
    rate: storedRate ? parseFloat(storedRate) : 1.0,
  };
};

/**
 * Save user's voice settings
 */
export const saveVoiceSettings = (settings: {
  presetId?: string;
  customVoiceURI?: string | null;
  pitch?: number;
  rate?: number;
}) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("shopease_voice_preset", "biraa-indian");

  if (settings.customVoiceURI !== undefined) {
    if (settings.customVoiceURI) {
      localStorage.setItem("shopease_voice_uri", settings.customVoiceURI);
    } else {
      localStorage.removeItem("shopease_voice_uri");
    }
  }
  if (settings.pitch !== undefined) {
    localStorage.setItem("shopease_voice_pitch", settings.pitch.toString());
  }
  if (settings.rate !== undefined) {
    localStorage.setItem("shopease_voice_rate", settings.rate.toString());
  }
};

/**
 * Resolve effective SpeechSynthesisVoice locked strictly to the Indian voice
 */
export const resolveVoiceForPreset = (
  _presetId?: string,
  customURI?: string | null
): { voice: SpeechSynthesisVoice | null; pitch: number; rate: number } => {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return { voice: null, pitch: 1.15, rate: 1.0 };
  }

  const voices = window.speechSynthesis.getVoices();
  const settings = getStoredVoiceSettings();
  const preset = VOICE_PRESETS[0];

  // 1. If explicit custom URI is selected by user, check it
  if (customURI) {
    const customMatch = voices.find((v) => v.voiceURI === customURI);
    if (customMatch) {
      return { voice: customMatch, pitch: settings.pitch, rate: settings.rate };
    }
  }

  if (voices.length === 0) {
    return { voice: null, pitch: settings.pitch, rate: settings.rate };
  }

  // 2. Highest Priority: Look for Windows Native Indian Female Voice (Microsoft Heera / Neerja / Aditi / Kavita)
  const indianFemale = voices.find((v) => {
    const lower = v.name.toLowerCase();
    const isIndianName = preset.preferredVoiceMatchers.some((m) => lower.includes(m));
    const isIndianLang = v.lang.toLowerCase().includes("in") || lower.includes("india") || lower.includes("hindi");
    return (isIndianName || isIndianLang) && !isStrictlyMale(lower);
  });

  if (indianFemale) {
    return { voice: indianFemale, pitch: settings.pitch, rate: settings.rate };
  }

  // 3. Any en-IN or hi-IN voice
  const indianLangVoice = voices.find(
    (v) => (v.lang.toLowerCase().startsWith("en-in") || v.lang.toLowerCase().startsWith("hi")) && !isStrictlyMale(v.name)
  );
  if (indianLangVoice) {
    return { voice: indianLangVoice, pitch: settings.pitch, rate: settings.rate };
  }

  // 4. Fallback: Any non-male voice with higher pitch for warm tone
  const nonMaleVoice = voices.find((v) => !isStrictlyMale(v.name));
  return { voice: nonMaleVoice || voices[0] || null, pitch: settings.pitch, rate: settings.rate };
};

/**
 * Backward compatible getter for current female voice
 */
export const getFemaleVoice = (): SpeechSynthesisVoice | null => {
  const settings = getStoredVoiceSettings();
  const { voice } = resolveVoiceForPreset(settings.presetId, settings.customVoiceURI);
  return voice;
};

/**
 * Clean markdown symbols, emoji icons, and technical tags for smooth, natural speech.
 */
export const cleanTextForSpeech = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/[^\s]+/g, "")
    .replace(/[*_#~>]/g, "")
    .replace(/[\u2022\u25cf\u25aa\u25a0\u2705\u274c\u{1f4e6}\u{1f680}\u2b50\u{1f6cb}\ufe0f\u{1f4a1}\u{1f527}\u26a0\ufe0f\u2728\u{1f4f8}\u{1f4de}]/gu, "")
    .replace(/ORD-(\d+)/g, "ORD $1")
    .replace(/\s+/g, " ")
    .trim();
};

let currentAudioElement: HTMLAudioElement | null = null;

export const stopSpeech = () => {
  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
      currentAudioElement.currentTime = 0;
    } catch {}
    currentAudioElement = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

/**
 * Preview the authentic Indian voice preset (matches heera_indian_english.mp3)
 */
export const previewVoicePreset = (
  _presetId?: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
  }
) => {
  return playFemaleSpeech(
    "Namaste! I am Biraa, your customer support specialist from ShopEase India. How does this Indian voice sound to you?",
    callbacks
  );
};

/**
 * Preview custom voice tuning
 */
export const previewCustomVoice = (
  voiceURI: string | null,
  pitch: number,
  rate: number,
  sampleText?: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
  }
): SpeechSynthesisUtterance | null => {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    callbacks?.onEnd?.();
    return null;
  }

  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const voice = voiceURI ? voices.find((v) => v.voiceURI === voiceURI) || null : null;

  const textToSpeak =
    sampleText ||
    "Namaste! This is your Indian voice preview with custom pitch and speed settings. How does it sound?";

  const utterance = new SpeechSynthesisUtterance(textToSpeak);
  utterance.lang = "en-IN";
  if (voice) utterance.voice = voice;
  utterance.pitch = pitch;
  utterance.rate = rate;

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = (e) => {
    callbacks?.onError?.(e);
    callbacks?.onEnd?.();
  };

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  window.speechSynthesis.speak(utterance);
  return utterance;
};

/**
 * Speak text using the locked authentic Indian voice (streams heera_indian_english.mp3 neural voice)
 */
export const playFemaleSpeech = (
  text: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
  }
) => {
  stopSpeech();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    callbacks?.onEnd?.();
    return null;
  }

  const isHindi = /[\u0900-\u097F]/.test(cleaned);
  const lang = isHindi ? "hi" : "en-IN";

  // 1. Primary Engine: Stream the EXACT authentic Indian neural voice matching heera_indian_english.mp3
  try {
    const ttsUrl = `/api/v1/voice/tts?text=${encodeURIComponent(cleaned.slice(0, 500))}&lang=${lang}`;
    const audio = new Audio(ttsUrl);
    currentAudioElement = audio;

    audio.onplay = () => callbacks?.onStart?.();
    audio.onended = () => {
      currentAudioElement = null;
      callbacks?.onEnd?.();
    };
    audio.onerror = () => {
      currentAudioElement = null;
      fallbackToSpeechSynthesis();
    };

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        fallbackToSpeechSynthesis();
      });
    }
    return audio;
  } catch {
    return fallbackToSpeechSynthesis();
  }

  function fallbackToSpeechSynthesis() {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      callbacks?.onEnd?.();
      return null;
    }
    const { voice, pitch, rate } = resolveVoiceForPreset();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = isHindi ? "hi-IN" : "en-IN";
    if (voice) utterance.voice = voice;
    utterance.pitch = pitch;
    utterance.rate = rate;

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = (e) => {
      callbacks?.onError?.(e);
      callbacks?.onEnd?.();
    };

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
    return utterance;
  }
};
