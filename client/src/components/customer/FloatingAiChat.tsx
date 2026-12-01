import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Bot,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle,
  Minimize2,
  PhoneCall,
  PhoneOff,
  UserCheck,
  Radio,
  Camera,
  X,
  Flame,
  Sliders,
} from "lucide-react";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import type { Product } from "../../types";
import { AiActionWidget } from "./AiActionWidget";
import { ErrorBoundary } from "../common/ErrorBoundary";
import { playFemaleSpeech, stopSpeech } from "../../utils/speechVoice";
import { VoiceSettingsModal } from "./VoiceSettingsModal";

interface ChatMessage {
  id: string;
  sender: "customer" | "ai" | "system";
  text: string;
  imageUrl?: string;
  timestamp: string;
  groundedSources?: string[];
  isEscalated?: boolean;
  intent?: string;
  suggestedAction?: string;
  agentThoughtProcess?: string[];
  actionPayload?: {
    type:
      | "carrier_telemetry"
      | "product_recommendations"
      | "cancellation_approval_request"
      | "address_change_approval_request"
      | "agent_transfer"
      | "tax_invoice"
      | "device_troubleshooter"
      | "related_options"
      | "visual_damage_inspection"
      | "visual_screenshot_action"
      | "visual_clarification_options";
    data: Record<string, any>;
  };
}

interface FloatingAiChatProps {
  isOpen: boolean;
  onToggle: () => void;
  initialQuery?: string;
  onAddToCart?: (product: Product) => void;
  onOpenTicketModal?: (ticketIdOrNumber: string) => void;
  autoStartCall?: boolean;
  hideLauncher?: boolean;
}

export const FloatingAiChat: React.FC<FloatingAiChatProps> = ({
  isOpen,
  onToggle,
  initialQuery,
  onAddToCart,
  onOpenTicketModal,
  autoStartCall,
  hideLauncher: _hideLauncher = false,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-1",
      sender: "ai",
      text: user
        ? `Hello ${user.name}! Welcome to ShopEase. I'm Biraa, your AI assistant. I can help you track your orders, explain returns & warranties, or recommend products. How may I help you today?`
        : "Hello! Welcome to ShopEase. I'm Biraa, your AI shopping specialist. You can explore our catalog, check prices, compare products, or ask about store policies, guarantees, and features. How may I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoVoiceReply, setAutoVoiceReply] = useState(false);
  const [isVoiceCallActive, setIsVoiceCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [selectedImage, setSelectedImage] = useState<{ base64: string; name: string } | null>(null);
  const [customerSentiment, setCustomerSentiment] = useState<{ score: number; label: string } | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WebP)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage({
        base64: reader.result as string,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  // Close / Collapse on Outside Click or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onToggle();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onToggle();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onToggle]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // Handle initialQuery if passed from Product Details or Dashboard
  useEffect(() => {
    if (initialQuery && isOpen) {
      sendMessage(initialQuery);
    }
  }, [initialQuery, isOpen]);

  // Handle auto-starting voice call if launched from header or call button
  useEffect(() => {
    if (autoStartCall && isOpen && !isVoiceCallActive) {
      startVoiceCall();
    }
  }, [autoStartCall, isOpen]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang =
        user?.preferredLanguage === "hi"
          ? "hi-IN"
          : user?.preferredLanguage === "hinglish"
          ? "hi-IN"
          : "en-US";

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0]?.transcript;
        if (transcript) {
          setInput(transcript);
          setIsListening(false);
          // Auto-send voice query and vocalize response
          sendMessage(transcript, true);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [user]);

  // Voice Call Timer
  useEffect(() => {
    let timer: any;
    if (isVoiceCallActive) {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [isVoiceCallActive]);

  const speakText = (id: string, rawText: string) => {
    setSpeakingId(id);
    playFemaleSpeech(rawText, {
      onEnd: () => setSpeakingId((curr) => (curr === id ? null : curr)),
      onError: () => setSpeakingId((curr) => (curr === id ? null : curr)),
    });
  };

  const toggleSpeechRecognition = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech recognition error", err);
      }
    }
  };

  const toggleSpeechSynthesis = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }

    speakText(id, text);
  };

  const startVoiceCall = () => {
    setIsVoiceCallActive(true);
    setAutoVoiceReply(true);

    const greeting = user
      ? `Thank you for calling ShopEase Support. Hello ${user.name}! My name is Biraa. How may I assist you with your orders or shopping today?`
      : "Thank you for calling ShopEase Support. My name is Biraa, your AI support specialist. How can I help you explore our products, top deals, or store policies today?";
    const callStartMsg: ChatMessage = {
      id: `call-start-${Date.now()}`,
      sender: "ai",
      text: greeting,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, callStartMsg]);
    speakText(callStartMsg.id, greeting);

    // Prompt user to speak
    setTimeout(() => {
      if (recognitionRef.current && !isListening) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch {}
      }
    }, 3500);
  };

  const endVoiceCall = () => {
    stopSpeech();
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
    setSpeakingId(null);
    setIsListening(false);
    setIsVoiceCallActive(false);

    const minutes = Math.floor(callDuration / 60);
    const seconds = String(callDuration % 60).padStart(2, "0");

    setMessages((prev) => [
      ...prev,
      {
        id: `call-end-${Date.now()}`,
        sender: "system",
        text: `Voice call completed (${minutes}:${seconds}). Transcript saved to your account.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const sendMessage = async (textToSend?: string, isVoice = false) => {
    const query = (textToSend || input).trim();
    if ((!query && !selectedImage) || loading) return;

    if (speakingId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }

    const stagedImage = selectedImage;
    setSelectedImage(null);

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "customer",
      text: query || (stagedImage ? "📸 Attached image" : ""),
      imageUrl: stagedImage?.base64,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const isCall = isVoiceCallActive;
    try {
      const res: any = await api.ai.ask({
        message: query || "Attached image",
        imageBase64: stagedImage?.base64,
        mimeType: "image/jpeg",
        channel: isCall ? "voice_call" : "chat",
      });

      if (res.analysis?.sentiment) {
        setCustomerSentiment({
          score: res.analysis.sentiment.score,
          label: res.analysis.sentiment.label,
        });
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: res.reply || res.replyText || "I've checked our records.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        groundedSources: res.groundedSources,
        isEscalated: res.isEscalated,
        intent: res.analysis?.intent || res.intent,
        suggestedAction: res.suggestedAction,
        agentThoughtProcess: res.agentThoughtProcess,
        actionPayload: res.actionPayload,
      };

      setMessages((prev) => [...prev, aiMsg]);

      // If user queried with voice or is in call mode or autoVoiceReply is on, speak it!
      if (isVoice || isVoiceCallActive || autoVoiceReply) {
        speakText(aiMsg.id, aiMsg.text);
      }

      // If escalated, add a verified system handover note
      if (res.isEscalated) {
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            sender: "system",
            text: "Ticket escalated to human support operations. An available agent will accept your ticket shortly.",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      }
    } catch (err: unknown) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "system",
        text: err instanceof Error ? err.message : "Failed to connect to AI assistant. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = user
    ? [
        { label: "📦 Track Orders", query: "What is the status of my recent orders?" },
        { label: "📍 Request Address Change", query: "Change delivery address for my order" },
        { label: "❌ Request Cancellation", query: "Cancel my order" },
        { label: "📄 GST Invoice", query: "Download tax invoice for my order" },
        { label: "🎧 Headphones < ₹5000", query: "Recommend best wireless headphones under 5000 with warranty" },
        { label: "🛠️ Troubleshoot Audio", query: "My headphone bluetooth is not connecting, help me troubleshoot" },
      ]
    : [
        { label: "🎧 Best Headphones < ₹5000", query: "Recommend best wireless headphones under 5000 with warranty" },
        { label: "📦 7-Day Return Policy", query: "What is your 7-day return and replacement policy?" },
        { label: "🚚 Delivery Timelines", query: "What are your delivery timelines and free shipping threshold?" },
        { label: "🔥 Top Deals & Offers", query: "What are the best deals and cheapest products in the store?" },
        { label: "🛠️ Troubleshoot Audio", query: "My headphone bluetooth is not connecting, help me troubleshoot" },
        { label: "✨ Store Features", query: "Tell me about ShopEase features and verified electronics" },
      ];

  return (
    <>
      {/* Expanded Floating Chat Panel: Obsidian Glass with Gold Accents */}
      {isOpen && (
        <div
          ref={panelRef}
          className={`fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-[440px] h-[600px] max-h-[88vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-all duration-300 backdrop-blur-2xl ${
            t.isDark
              ? "bg-gradient-to-b from-[#11100c]/98 via-[#090806]/98 to-[#040403]/98 border-amber-500/30 shadow-[0_24px_70px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.15)] text-neutral-100"
              : `${t.card} ${t.divider}`
          }`}
        >
          {/* Header Bar */}
          <div
            className={`p-4 border-b flex items-center justify-between shrink-0 transition-all ${
              t.isDark
                ? "border-amber-500/20 bg-[#090806]/95"
                : `${t.divider} ${t.cardMuted}`
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold shadow-md transition-all duration-300 hover:scale-105 ${
                  t.isDark
                    ? "bg-gradient-to-br from-amber-400/30 via-yellow-500/20 to-amber-700/30 text-amber-300 border border-amber-400/50 shadow-[0_0_20px_rgba(217,168,62,0.35)]"
                    : "bg-[#124a38] text-white"
                }`}
              >
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className={`font-black text-sm ${t.isDark ? "text-white" : ""}`}>
                    Biraa AI Assistant
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                </div>
                <p className={`text-[10px] ${t.isDark ? "text-neutral-400" : "opacity-70"}`}>
                  Grounded in MongoDB • Multilingual (EN, HI, Hinglish)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Call Support Button */}
              {!isVoiceCallActive ? (
                <button
                  type="button"
                  onClick={startVoiceCall}
                  title="Call Support (Voice Call with Biraa)"
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/40 text-[10px] font-bold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>Call Support</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={endVoiceCall}
                  title="End Active Call"
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500 text-white text-[10px] font-bold flex items-center gap-1.5 transition active:scale-95 animate-pulse"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>End Call ({Math.floor(callDuration / 60)}:{String(callDuration % 60).padStart(2, "0")})</span>
                </button>
              )}

              {/* Auto Voice Toggle */}
              <button
                type="button"
                onClick={() => {
                  setAutoVoiceReply(!autoVoiceReply);
                  if (speakingId) {
                    window.speechSynthesis.cancel();
                    setSpeakingId(null);
                  }
                }}
                title={autoVoiceReply ? "Auto-Voice Speak: ON (Click to mute)" : "Auto-Voice Speak: OFF (Click to enable)"}
                className={`p-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1 transition ${
                  autoVoiceReply
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                    : "opacity-60 hover:opacity-100 border-current/20"
                }`}
              >
                {autoVoiceReply ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {/* Voice Studio Button */}
              <button
                type="button"
                onClick={() => setIsVoiceModalOpen(true)}
                title="Biraa Voice Studio: Change Voice & Hear Samples"
                className={`p-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1 transition ${
                  t.isDark
                    ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/40 hover:bg-indigo-500/25"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                }`}
              >
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              </button>

              <button
                type="button"
                onClick={onToggle}
                aria-label="Minimize chat window"
                className={`p-1.5 rounded-xl transition-all duration-200 hover:scale-110 ${
                  t.isDark
                    ? "text-neutral-400 hover:text-amber-300 hover:bg-amber-500/10"
                    : "opacity-70 hover:opacity-100 hover:bg-current/10"
                }`}
                title="Minimize chat"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Voice Call Overlay Screen */}
          {isVoiceCallActive && (
            <div className="p-6 bg-gradient-to-b from-[#14120e] via-[#090807] to-[#040404] text-white flex flex-col items-center justify-between border-b border-amber-500/30 min-h-[300px] relative overflow-hidden animate-popup-top-in glossy-specular">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between w-full text-xs z-10">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 font-bold text-[10px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Call Active • HD Voice</span>
                </span>
                <span className="font-mono text-xs font-bold text-neutral-300">
                  {Math.floor(callDuration / 60)}:{String(callDuration % 60).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-col items-center text-center my-4 z-10">
                <div className="relative">
                  <div
                    className={`w-20 h-20 rounded-full flex items-center justify-center font-bold text-amber-300 shadow-2xl transition-all duration-500 ${
                      speakingId
                        ? "ring-4 ring-amber-400/80 shadow-[0_0_35px_rgba(251,191,36,0.8)] scale-105"
                        : isListening
                        ? "ring-4 ring-rose-400/80 shadow-[0_0_35px_rgba(244,63,94,0.8)] animate-pulse"
                        : "ring-2 ring-amber-500/30 shadow-[0_0_20px_rgba(0,0,0,0.8)]"
                    } bg-gradient-to-br from-[#241a0b] via-[#151007] to-[#0a0703]`}
                  >
                    <Bot className="w-10 h-10 text-amber-400" />
                  </div>
                  {speakingId && (
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-stone-950 font-black text-[9px] flex items-center gap-1">
                      <Radio className="w-2.5 h-2.5 animate-spin" /> Speaking
                    </span>
                  )}
                  {isListening && !speakingId && (
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-black text-[9px] flex items-center gap-1 animate-pulse">
                      <Mic className="w-2.5 h-2.5" /> Listening
                    </span>
                  )}
                </div>

                <h4 className="font-black text-sm text-white mt-3">Biraa</h4>
                <p className="text-[11px] text-amber-300/80 font-medium">ShopEase AI Voice Specialist</p>

                <div className="mt-3 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-neutral-300 max-w-xs text-center">
                  {speakingId
                    ? "Biraa is speaking... Listen to response"
                    : isListening
                    ? "Listening to your voice... Speak now"
                    : "Tap microphone below or speak to talk with Biraa"}
                </div>
              </div>

              <div className="flex items-center gap-3 z-10 pt-1">
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`p-3 rounded-full transition shadow-lg ${
                    isListening
                      ? "bg-rose-500 text-white animate-pulse"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                  }`}
                  title={isListening ? "Mute Microphone" : "Unmute Microphone"}
                >
                  {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5 text-neutral-400" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sendMessage("Connect me to a real person right now, I want human support.", true);
                  }}
                  className="px-3.5 py-2.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 shadow-md transition active:scale-95"
                  title="Transfer Call to Priya Sharma"
                >
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  <span>Transfer to Agent</span>
                </button>

                <button
                  type="button"
                  onClick={endVoiceCall}
                  className="p-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-xl transition active:scale-95"
                  title="End Voice Call"
                >
                  <PhoneOff className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
            {/* Starter Suggestion Pills in Chat (Only Before Queries) */}
            {messages.length <= 1 && (
              <div className="pt-2 pb-1 space-y-2">
                <p className="text-[10px] font-bold text-amber-400/80 uppercase tracking-wider">Suggested Inquiries:</p>
                <div className="flex flex-wrap gap-1.5">
                  {quickActions.slice(0, 3).map((qa, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(qa.query)}
                      disabled={loading}
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-xl border transition-all duration-200 hover:scale-105 active:scale-95 ${
                        t.isDark
                          ? "bg-gradient-to-b from-[#11100d] to-[#070705] hover:from-[#1b1812] hover:to-[#0e0c08] border-amber-500/20 hover:border-amber-400/60 text-neutral-100 shadow-sm"
                          : "bg-neutral-100 hover:bg-neutral-200 border-neutral-200 text-[#18181B]"
                      }`}
                    >
                      {qa.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => {
              const isAi = m.sender === "ai";
              const isCustomer = m.sender === "customer";
              const isSystem = m.sender === "system";

              if (isSystem) {
                return (
                  <div key={m.id} className="text-center my-2">
                    <span
                      className={`text-[11px] font-semibold px-3 py-1.5 rounded-full border inline-block max-w-xs shadow-xs ${
                        t.isDark
                          ? "bg-gradient-to-r from-[#1c1404] to-[#0b0801] border-amber-500/40 text-amber-300"
                          : "bg-[#FEF3C7] text-[#18181B] border-[#FDE68A] font-bold"
                      }`}
                    >
                      ⚡ {m.text}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isCustomer ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-2.5 transition-all duration-300 ${
                      isCustomer
                        ? t.isDark
                          ? "rounded-tr-sm bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-stone-950 font-bold shadow-[0_8px_25px_rgba(217,168,62,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] border border-amber-300/50 hover:shadow-[0_10px_30px_rgba(217,168,62,0.45)]"
                          : t.chatBubbleCustomer
                        : t.isDark
                        ? "rounded-tl-sm bg-gradient-to-b from-[#11100d] via-[#090807] to-[#040404] text-neutral-100 border border-amber-500/25 shadow-[0_12px_40px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
                        : t.chatBubbleAi
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-3 text-[10px] pb-1.5 ${
                        isCustomer
                          ? "border-b border-stone-950/20 text-stone-900"
                          : t.isDark
                          ? "border-b border-amber-500/20 text-neutral-400"
                          : "opacity-70"
                      }`}
                    >
                      <span className={`font-extrabold ${isCustomer ? "text-stone-950" : t.isDark ? "text-white" : "text-[#18181B]"}`}>
                        {isCustomer ? user?.name || "You" : "Biraa"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className={isCustomer ? "text-stone-900/80 font-bold" : ""}>{m.timestamp}</span>
                        {isAi && (
                          <button
                            type="button"
                            onClick={() => toggleSpeechSynthesis(m.id, m.text)}
                            title={speakingId === m.id ? "Stop voice" : "Read aloud"}
                            className={`p-0.5 rounded transition-all duration-200 hover:scale-110 ${
                              speakingId === m.id
                                ? "text-amber-400 animate-pulse"
                                : t.isDark
                                ? "text-neutral-400 hover:text-amber-300"
                                : "opacity-75 hover:opacity-100"
                            }`}
                          >
                            {speakingId === m.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className={`whitespace-pre-wrap ${isCustomer ? "text-stone-950 font-semibold" : t.isDark ? "text-neutral-100" : ""}`}>
                      {m.text.includes("**") ? (
                        m.text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                          part.startsWith("**") && part.endsWith("**") ? (
                            <strong key={idx} className="font-bold underline decoration-amber-500/50 decoration-1 underline-offset-2">
                              {part.slice(2, -2)}
                            </strong>
                          ) : (
                            part
                          )
                        )
                      ) : (
                        m.text
                      )}
                    </div>

                    {/* Customer Uploaded Photo Preview in Bubble */}
                    {m.imageUrl && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-black/20 shadow-md max-w-[220px]">
                        <img src={m.imageUrl} alt="Uploaded attachment" className="w-full h-auto max-h-40 object-cover" />
                      </div>
                    )}

                    {/* Autonomous Generative UI Action Widgets & Agent Reasoning Trace */}
                    {isAi && (
                      <ErrorBoundary>
                        <AiActionWidget
                          actionPayload={m.actionPayload}
                          agentThoughtProcess={m.agentThoughtProcess}
                          intent={m.intent}
                          onSendMessage={sendMessage}
                          onAddToCart={onAddToCart}
                          onOpenTicketModal={onOpenTicketModal}
                        />
                      </ErrorBoundary>
                    )}

                    {/* Grounded Policy Sources Badge */}
                    {m.groundedSources && m.groundedSources.length > 0 && (
                      <div
                        className={`pt-2 border-t text-[10px] flex items-center gap-1.5 ${
                          t.isDark
                            ? "border-amber-500/20 text-neutral-300"
                            : "border-neutral-200 text-[#18181B]"
                        }`}
                      >
                        <CheckCircle className={`w-3 h-3 shrink-0 ${t.isDark ? "text-amber-400" : "text-[#92400E]"}`} />
                        <span className="truncate">
                          Grounded in:{" "}
                          <strong className={t.isDark ? "text-amber-300 font-bold" : "text-[#18181B] font-bold"}>
                            {m.groundedSources.join(", ")}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div
                className={`flex items-center gap-2.5 text-xs p-3 rounded-2xl border transition-all duration-300 ${
                  t.isDark
                    ? "bg-gradient-to-r from-[#11100d] to-[#070705] border-amber-500/25 text-amber-200 shadow-md"
                    : "bg-current/5 border-transparent opacity-75 italic animate-pulse"
                }`}
              >
                <Bot className="w-4 h-4 text-amber-400 animate-bounce" />
                <span className="font-semibold text-white">Biraa is querying live records...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Voice Mic Active Visualizer Banner */}
          {isListening && (
            <div className="px-4 py-2.5 text-xs bg-rose-500/20 text-rose-300 border-t border-rose-500/40 flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span className="font-bold">Listening in {user?.preferredLanguage || "en"}... Speak now</span>
              </div>
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                className="text-[11px] font-bold underline hover:text-white"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Customer Frustration & Empathy Banner */}
          {customerSentiment && customerSentiment.score >= 60 && (
            <div className="px-4 py-2 bg-rose-500/15 border-t border-rose-500/30 text-rose-300 flex items-center justify-between text-xs animate-in fade-in">
              <div className="flex items-center gap-1.5 font-bold text-[11px]">
                <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                <span>We understand your concern. Priya Sharma (Human Agent) is on standby!</span>
              </div>
              <button
                type="button"
                onClick={() => sendMessage("Connect me to a real person right now, I want human support.")}
                className="px-2 py-0.5 rounded-lg bg-rose-500/30 text-rose-200 border border-rose-500/50 text-[10px] font-bold hover:bg-rose-500 hover:text-white transition"
              >
                Connect Priya &rarr;
              </button>
            </div>
          )}

          {/* Input Composer: Glossy Gold Finish with Visual AI Camera */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className={`p-3 border-t flex items-center gap-2 shrink-0 transition-all relative ${
              t.isDark
                ? "border-amber-500/20 bg-[#090806]/95"
                : `${t.divider} ${t.cardMuted}`
            }`}
          >
            {/* Staged Photo Preview Bar */}
            {selectedImage && (
              <div className="absolute -top-12 left-3 right-3 p-1.5 rounded-xl bg-black/90 border border-amber-500/40 flex items-center justify-between text-xs text-white shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center gap-2 overflow-hidden">
                  <img src={selectedImage.base64} alt="Preview" className="w-8 h-8 object-cover rounded-lg border border-amber-500/50" />
                  <span className="truncate text-[11px] font-bold text-amber-300">Photo: {selectedImage.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedImage(null)}
                  className="p-1 rounded-full bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition"
                  title="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Hidden File Input for Visual AI Photo Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />

            {/* Camera / Visual AI Upload Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload photo for visual damage inspection or visual search"
              title="Upload photo (Visual AI: Damage return inspection or visual product search)"
              className={`p-2.5 rounded-2xl transition-all duration-200 active:scale-95 hover:scale-105 ${
                selectedImage
                  ? "bg-amber-500 text-stone-950 font-black animate-pulse shadow-[0_0_15px_rgba(217,168,62,0.6)]"
                  : t.isDark
                  ? "bg-[#12110e] hover:bg-[#1a1711] text-amber-300 hover:text-amber-200 border border-amber-500/30 hover:border-amber-400/60"
                  : t.secondaryButton
              }`}
            >
              <Camera className="w-4 h-4 text-amber-400" />
            </button>

            {/* Mic STT Button */}
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              aria-label={isListening ? "Stop voice listening" : "Speak to AI with microphone"}
              title={isListening ? "Stop listening" : "Speak to AI"}
              className={`p-2.5 rounded-2xl transition-all duration-200 active:scale-95 hover:scale-105 ${
                isListening
                  ? "bg-rose-500 text-white animate-pulse"
                  : t.isDark
                  ? "bg-[#12110e] hover:bg-[#1a1711] text-amber-300 hover:text-amber-200 border border-amber-500/30 hover:border-amber-400/60"
                  : t.secondaryButton
              }`}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4 text-amber-400" />
              )}
            </button>

            {/* Query Input */}
            <input
              type="text"
              aria-label="Message ShopEase AI support"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                selectedImage
                  ? "Add query (e.g. 'inspect damaged packaging' or 'find similar product')..."
                  : !user
                  ? "Ask Biraa about products, deals, warranty, or store policies..."
                  : "Ask about orders, returns, warranty, or products..."
              }
              className={`flex-1 px-3.5 py-2.5 text-xs rounded-2xl focus:outline-none transition-all duration-200 ${
                t.isDark
                  ? "bg-[#060605] text-white placeholder-neutral-500 border border-amber-500/25 focus:border-amber-400/60"
                  : t.input
              }`}
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={loading || (!input.trim() && !selectedImage)}
              aria-label="Send message to AI"
              className={`p-2.5 rounded-2xl transition-all duration-200 active:scale-95 disabled:opacity-30 hover:scale-105 ${
                t.isDark
                  ? "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black shadow-[0_0_20px_rgba(217,168,62,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_0_30px_rgba(217,168,62,0.7)]"
                  : t.primaryButton
              }`}
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />
    </>
  );
};
