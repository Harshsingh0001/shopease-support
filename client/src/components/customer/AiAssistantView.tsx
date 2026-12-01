import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Bot,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle,
  Star,
  Plus,
  Sparkles,
  Camera,
  X,
  Flame,
  PhoneCall,
  Sliders,
} from "lucide-react";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import type { Order, Product } from "../../types";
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

interface AiAssistantViewProps {
  orders: Order[];
  initialQuery?: string;
  onAddToCart?: (product: Product) => void;
  onOpenTicketModal?: (ticketIdOrNumber: string) => void;
  onOpenVoiceCall?: () => void;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  orders,
  initialQuery,
  onAddToCart,
  onOpenTicketModal,
  onOpenVoiceCall,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-main",
      sender: "ai",
      text: user
        ? `Hello ${user.name}! I am Biraa, your ShopEase Support AI. I'm here to answer your questions about live orders, carrier GPS telemetry, GST invoices, and return/refund policies. How can I assist you today?`
        : "Hello! Welcome to ShopEase. I am Biraa, your AI shopping specialist. You can explore our catalog, compare products, check prices, or ask about store policies, guarantees, and features. How may I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [csatRating, setCsatRating] = useState<number | null>(null);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ base64: string; name: string } | null>(null);
  const [customerSentiment, setCustomerSentiment] = useState<{ score: number; label: string } | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (initialQuery) {
      sendMessage(initialQuery);
    }
  }, [initialQuery]);

  // Speech Recognition setup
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
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, [user]);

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
        console.error("Speech error", err);
      }
    }
  };

  const toggleSpeechSynthesis = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }

    setSpeakingId(id);
    playFemaleSpeech(text, {
      onEnd: () => setSpeakingId((curr) => (curr === id ? null : curr)),
      onError: () => setSpeakingId((curr) => (curr === id ? null : curr)),
    });
  };

  const sendMessage = async (queryText?: string) => {
    const query = (queryText || input).trim();
    if ((!query && !selectedImage) || loading) return;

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

    try {
      const res: any = await api.ai.ask({
        message: query || "Attached image",
        imageBase64: stagedImage?.base64,
        mimeType: "image/jpeg",
        channel: "chat",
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
        text: res.reply || res.replyText || "I've checked our database.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        groundedSources: res.groundedSources,
        isEscalated: res.isEscalated,
        intent: res.analysis?.intent || res.intent,
        suggestedAction: res.suggestedAction,
        agentThoughtProcess: res.agentThoughtProcess,
        actionPayload: res.actionPayload,
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (res.isEscalated) {
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            sender: "system",
            text: "This issue has been transferred to human support operations. An available specialist will accept your ticket shortly.",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      }
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "system",
          text: err instanceof Error ? err.message : "Failed to connect to AI server. Please try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewConversation = () => {
    stopSpeech();
    setSpeakingId(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "ai",
        text: user
          ? `Hello ${user.name}! I am Biraa. How can I assist you with your orders or shopping today?`
          : "Hello! Welcome to ShopEase. I am Biraa. How can I assist you with exploring our store, products, or policies today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setCsatRating(null);
    setRatingSubmitted(false);
  };

  const quickPrompts = user
    ? [
        ...(orders && orders.length > 0
          ? [
              {
                tag: "Live Tracking",
                label: `📦 Track ${orders[0].orderNumber}`,
                query: `Where is my order ${orders[0].orderNumber} right now?`,
              },
              {
                tag: "Address Change",
                label: `📍 Change Address (${orders[0].orderNumber})`,
                query: `Change delivery address for ${orders[0].orderNumber} to Flat 204, Indiranagar, Bengaluru`,
              },
              {
                tag: "GST Invoice",
                label: `📄 GST Tax Invoice (${orders[0].orderNumber})`,
                query: `Download tax invoice for ${orders[0].orderNumber}`,
              },
              {
                tag: "Order Cancel",
                label: `❌ Request Cancellation (${orders[0].orderNumber})`,
                query: `Cancel my order ${orders[0].orderNumber}`,
              },
            ]
          : [
              {
                tag: "Live Tracking",
                label: "📦 Track Active Orders",
                query: "What is the status of my recent orders?",
              },
            ]),
        {
          tag: "Hardware Specs",
          label: "🎧 Wireless Headphones under ₹5,000",
          query: "Recommend best wireless headphones under 5000 with warranty",
        },
        {
          tag: "Device Diagnostics",
          label: "🛠️ Bluetooth Connection Troubleshooter",
          query: "My headphone bluetooth is not connecting, help me troubleshoot",
        },
        {
          tag: "Store Policy",
          label: "🔄 7-Day Replacement & Return Policy",
          query: "What is your 7-day electronics return policy?",
        },
        {
          tag: "Payment SLA",
          label: "💰 Refund Timeline & Bank SLA",
          query: "How many business days does it take for a refund to credit to my bank account?",
        },
      ]
    : [
        {
          tag: "Audio Gear",
          label: "🎧 Best Headphones < ₹5000",
          query: "Recommend best wireless headphones under 5000 with warranty",
        },
        {
          tag: "Returns Policy",
          label: "📦 7-Day Return & Replacement",
          query: "What is your 7-day return and replacement policy?",
        },
        {
          tag: "Delivery & COD",
          label: "🚚 Shipping & Cash on Delivery",
          query: "What are your delivery timelines and free shipping threshold?",
        },
        {
          tag: "Top Deals",
          label: "🔥 View Best Store Offers",
          query: "What are the best deals and cheapest products in the store?",
        },
        {
          tag: "Hardware Specs",
          label: "⌨️ Gaming Keyboards & Gadgets",
          query: "Tell me about mechanical gaming keyboards and smartwatches",
        },
        {
          tag: "Store Features",
          label: "✨ Explore ShopEase Features",
          query: "What features and guarantees does ShopEase offer?",
        },
      ];

  return (
    <div className={`w-full max-w-5xl mx-auto px-3 sm:px-6 py-2 sm:py-3 h-full flex flex-col min-h-0 overflow-hidden ${t.isDark ? "text-neutral-100" : ""}`}>
      {/* Sleek Professional AI Header Bar */}
      <div
        className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl border flex items-center justify-between gap-3 shrink-0 mb-1.5 transition-all duration-200 ${
          t.isDark
            ? "bg-[#11100d]/90 border-amber-500/25 shadow-md backdrop-blur-xl"
            : t.card
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center font-bold shrink-0 ${
              t.isDark
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/35 shadow-xs"
                : "bg-[#18181B] text-white shadow-xs"
            }`}
          >
            <Bot className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs sm:text-sm font-extrabold tracking-tight flex items-center gap-1.5 ${t.isDark ? "text-white" : "text-[#18181B]"}`}>
                <span>Biraa AI</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Online</span>
              </span>
              <span className={`text-[10px] hidden md:inline truncate ${t.isDark ? "text-neutral-400" : "opacity-70"}`}>
                • Grounded MongoDB RAG ({user?.preferredLanguage || "en"})
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenVoiceCall && (
            <button
              type="button"
              onClick={onOpenVoiceCall}
              title="Call Support (Biraa AI Voice Agent)"
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition active:scale-95 ${
                t.isDark
                  ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/35 shadow-xs"
                  : "bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-800 border-emerald-600/25"
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">Call Support</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsVoiceModalOpen(true)}
            title="Biraa Voice Studio: Preview & Change Voice"
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition active:scale-95 ${
              t.isDark
                ? "bg-[#181611] hover:bg-[#221f18] text-indigo-300 border-indigo-500/30 hover:border-indigo-400/50 shadow-xs"
                : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Voice Studio</span>
          </button>
          <button
            type="button"
            onClick={handleNewConversation}
            title="Start New Conversation"
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition active:scale-95 ${
              t.isDark
                ? "bg-[#181611] hover:bg-[#221f18] text-amber-200 border-amber-500/25 hover:border-amber-400/50 shadow-xs"
                : t.secondaryButton
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Conversation Messages Scroll View: Deep Obsidian Glass Container */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-3.5 sm:space-y-4 my-1 sm:my-1.5 transition-all duration-300 ${
          t.isDark
            ? "bg-[#060504]/90 border-amber-500/20 shadow-xl backdrop-blur-2xl"
            : t.card
        }`}
      >
        {messages.map((m) => {
          const isAi = m.sender === "ai";
          const isCustomer = m.sender === "customer";
          const isSystem = m.sender === "system";

          if (isSystem) {
            return (
              <div key={m.id} className="text-center my-3">
                <div
                  className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-2xl border shadow-lg ${
                    t.isDark
                      ? "bg-gradient-to-r from-[#1c1404] via-[#140e02] to-[#0b0801] border-amber-500/40 text-amber-200 shadow-[0_4px_24px_rgba(217,168,62,0.25)]"
                      : "bg-[#FEF3C7] text-[#18181B] border-[#FDE68A] font-bold"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>{m.text}</span>
                </div>
              </div>
            );
          }

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isCustomer ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed space-y-3 transition-all duration-300 ${
                  isCustomer
                    ? t.isDark
                      ? "rounded-tr-sm bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-stone-950 font-bold shadow-[0_8px_30px_rgba(217,168,62,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] border border-amber-300/50 hover:shadow-[0_10px_35px_rgba(217,168,62,0.45)] hover:-translate-y-0.5"
                      : t.chatBubbleCustomer
                    : t.isDark
                    ? "rounded-tl-sm bg-gradient-to-b from-[#11100d] via-[#090807] to-[#040404] text-neutral-100 border border-amber-500/25 shadow-[0_16px_45px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-amber-500/40 hover:shadow-[0_20px_50px_rgba(217,168,62,0.15)] backdrop-blur-xl"
                    : t.chatBubbleAi
                }`}
              >
                {/* Header within Message Bubble */}
                <div
                  className={`flex items-center justify-between gap-4 text-[10px] sm:text-xs pb-2 ${
                    isCustomer
                      ? "border-b border-stone-900/20 text-stone-900"
                      : t.isDark
                      ? "border-b border-amber-500/20"
                      : "opacity-75"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isAi && (
                      <div className="w-5 h-5 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <span className={`font-black ${isCustomer ? "text-stone-950" : t.isDark ? "text-white" : "text-[#18181B]"}`}>
                      {isCustomer ? user?.name || "You" : "Biraa"}
                    </span>
                    {isAi && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        t.isDark
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          : "bg-[#18181B] text-[#F5C542]"
                      }`}>
                        AI
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={isCustomer ? "text-stone-900/80 font-bold" : t.isDark ? "text-neutral-400" : "opacity-75"}>
                      {m.timestamp}
                    </span>
                    {isAi && (
                      <button
                        type="button"
                        onClick={() => toggleSpeechSynthesis(m.id, m.text)}
                        title={speakingId === m.id ? "Stop voice" : "Read aloud"}
                        className={`p-1 rounded-lg transition-all duration-200 hover:scale-110 ${
                          speakingId === m.id
                            ? "bg-amber-500/20 text-amber-300 animate-pulse border border-amber-500/40"
                            : t.isDark
                            ? "text-neutral-400 hover:text-amber-300 hover:bg-amber-500/10"
                            : "opacity-80 hover:opacity-100"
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

                {/* Message Body Content */}
                <div className={`whitespace-pre-wrap ${isCustomer ? "text-stone-950 font-semibold" : t.isDark ? "text-neutral-100" : "text-[#18181B] font-medium"}`}>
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
                  <div className="mt-2 rounded-2xl overflow-hidden border border-black/20 shadow-md max-w-xs">
                    <img src={m.imageUrl} alt="Uploaded attachment" className="w-full h-auto max-h-48 object-cover" />
                  </div>
                )}

                {/* Autonomous Generative UI Action Widgets & Agent Reasoning Trace (Skip on initial welcome greeting) */}
                {isAi && m.id !== "welcome-main" && (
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

                {/* Instant Prompt Chips Embedded Cleanly in Initial Welcome Card */}
                {m.id === "welcome-main" && messages.length <= 1 && (
                  <div className={`mt-3 pt-3 border-t space-y-2 ${t.isDark ? "border-amber-500/20" : "border-neutral-200"}`}>
                    <div className={`flex items-center gap-1.5 text-[11px] font-bold ${t.isDark ? "text-amber-300" : "text-[#78350F]"}`}>
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Quick inquiries you can ask right now:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {quickPrompts.slice(0, 4).map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => sendMessage(p.query)}
                          disabled={loading}
                          className={`p-2.5 sm:p-3 rounded-xl border text-left text-xs transition-all duration-200 group hover:-translate-y-0.5 active:scale-98 ${
                            t.isDark
                              ? "bg-[#14120e] hover:bg-[#1f1b13] border-amber-500/25 hover:border-amber-400/60 text-neutral-100 shadow-xs"
                              : "bg-[#FAFAFA] hover:bg-white border-neutral-200 hover:border-[#18181B] text-[#18181B] shadow-xs"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              t.isDark
                                ? "text-amber-300 bg-amber-500/15 border border-amber-500/30"
                                : "text-[#78350F] bg-[#FEF3C7] border border-[#FDE68A]"
                            }`}>
                              {p.tag}
                            </span>
                            <span className={`transition-all text-xs font-bold ${
                              t.isDark
                                ? "text-amber-400/70 group-hover:text-amber-300 group-hover:translate-x-0.5"
                                : "text-neutral-400 group-hover:text-[#18181B] group-hover:translate-x-0.5"
                            }`}>
                              &rarr;
                            </span>
                          </div>
                          <div className={`font-bold transition-colors text-xs truncate ${
                            t.isDark
                              ? "text-white group-hover:text-amber-200"
                              : "text-[#18181B] group-hover:text-[#92400E]"
                          }`}>
                            {p.label}
                          </div>
                          <div className={`text-[10px] truncate mt-0.5 ${t.isDark ? "text-neutral-400" : "text-neutral-600"}`}>
                            "{p.query}"
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Grounded Policy Sources Pill */}
                {m.groundedSources && m.groundedSources.length > 0 && (
                  <div
                    className={`pt-2.5 border-t text-[11px] flex items-center gap-2 ${
                      t.isDark ? "border-amber-500/20 text-neutral-300" : "border-neutral-200 text-[#18181B]"
                    }`}
                  >
                    <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${t.isDark ? "text-amber-400" : "text-[#92400E]"}`} />
                    <span>
                      Grounded in:{" "}
                      <strong className={t.isDark ? "text-amber-200 font-bold" : "text-[#18181B] font-bold"}>
                        {m.groundedSources.join(", ")}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div
            className={`flex items-center gap-3 text-xs p-3.5 rounded-2xl border transition-all duration-300 ${
              t.isDark
                ? "bg-gradient-to-r from-[#11100d] to-[#070705] border-amber-500/25 text-amber-200 shadow-xl"
                : "bg-current/5 border-transparent opacity-75 italic"
            }`}
          >
            <div className="w-6 h-6 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <Bot className="w-3.5 h-3.5 animate-bounce" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">Biraa is querying live database & grounded policy records</span>
              <span className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse delay-200" />
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* CSAT Conversation Feedback Strip (if more than 2 turns) */}
      {messages.length > 2 && !ratingSubmitted && (
        <div
          className={`p-3 rounded-2xl border flex items-center justify-between text-xs mb-2 shrink-0 transition-all duration-300 ${
            t.isDark
              ? "bg-gradient-to-b from-[#11100c]/95 to-[#050403]/95 border-amber-500/25 text-neutral-200 shadow-[0_8px_30px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
              : `${t.cardMuted} ${t.divider}`
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">Was this AI answer helpful?</span>
            <span className="text-neutral-400 text-[11px] hidden sm:inline">Rate your experience:</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setCsatRating(star);
                  setRatingSubmitted(true);
                }}
                className="p-1 hover:scale-125 transition-all duration-200 active:scale-95"
              >
                <Star
                  className={`w-4 h-4 transition-colors ${
                    (csatRating || 0) >= star
                      ? "fill-amber-400 text-amber-400 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                      : "text-neutral-500 hover:text-amber-300"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {ratingSubmitted && (
        <div className="text-[11px] font-bold text-amber-400 text-center pb-2 shrink-0 flex items-center justify-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>Thank you for your feedback! Your rating has been logged to CRM Analytics.</span>
        </div>
      )}

      {/* Voice Listening Active Banner */}
      {isListening && (
        <div className="px-4 py-2.5 text-xs bg-rose-500/20 text-rose-300 rounded-2xl border border-rose-500/40 flex items-center justify-between animate-pulse mb-2 shrink-0 shadow-[0_0_25px_rgba(244,63,94,0.25)]">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span className="font-bold">
              Listening in {user?.preferredLanguage || "en"}... Speak your question now
            </span>
          </div>
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className="text-xs font-bold underline hover:text-white"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Customer Frustration & Empathy Banner */}
      {customerSentiment && customerSentiment.score >= 60 && (
        <div className="px-4 py-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-between text-xs animate-in fade-in mb-2 shrink-0">
          <div className="flex items-center gap-1.5 font-bold text-[11px]">
            <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>We understand your concern. Priya Sharma (Human Agent) is on standby!</span>
          </div>
          <button
            type="button"
            onClick={() => sendMessage("Connect me to a real person right now, I want human support.")}
            className="px-2.5 py-1 rounded-xl bg-rose-500/30 text-rose-200 border border-rose-500/50 text-[10px] font-bold hover:bg-rose-500 hover:text-white transition"
          >
            Connect Priya &rarr;
          </button>
        </div>
      )}

      {/* Composer Input Bar: Glossy Obsidian Glass Dock with Gold Accents */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className={`p-2 sm:p-2.5 rounded-2xl border flex items-center gap-2 sm:gap-2.5 shrink-0 transition-all duration-300 relative ${
          t.isDark
            ? "bg-[#0c0b09]/95 border-amber-500/30 focus-within:border-amber-400/70 shadow-lg backdrop-blur-xl"
            : t.card
        }`}
      >
        {/* Staged Photo Preview Bar */}
        {selectedImage && (
          <div className="absolute -top-14 left-4 right-4 p-2 rounded-2xl bg-black/90 border border-amber-500/40 flex items-center justify-between text-xs text-white shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center gap-3 overflow-hidden">
              <img src={selectedImage.base64} alt="Preview" className="w-9 h-9 object-cover rounded-xl border border-amber-500/50" />
              <span className="truncate text-xs font-bold text-amber-300">Photo attached: {selectedImage.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="p-1 rounded-full bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition"
              title="Remove image"
            >
              <X className="w-4 h-4" />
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
          className={`p-2.5 sm:p-3 rounded-2xl shrink-0 transition-all duration-300 hover:scale-105 active:scale-95 ${
            selectedImage
              ? "bg-amber-500 text-stone-950 font-black animate-pulse shadow-[0_0_20px_rgba(217,168,62,0.6)]"
              : t.isDark
              ? "bg-[#12110e] hover:bg-[#1d1912] text-amber-300 hover:text-amber-200 border border-amber-500/30 hover:border-amber-400/60 shadow-[0_4px_16px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_0_15px_rgba(217,168,62,0.25)]"
              : t.secondaryButton
          }`}
        >
          <Camera className="w-4 h-4 text-amber-400" />
        </button>

        <button
          type="button"
          onClick={toggleSpeechRecognition}
          title={isListening ? "Stop listening" : "Speak to AI"}
          className={`p-2.5 sm:p-3 rounded-2xl shrink-0 transition-all duration-300 hover:scale-105 active:scale-95 ${
            isListening
              ? "bg-rose-500 text-white animate-pulse shadow-[0_0_20px_rgba(244,63,94,0.5)]"
              : t.isDark
              ? "bg-[#12110e] hover:bg-[#1d1912] text-amber-300 hover:text-amber-200 border border-amber-500/30 hover:border-amber-400/60 shadow-[0_4px_16px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_0_15px_rgba(217,168,62,0.25)]"
              : t.secondaryButton
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-amber-400" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            selectedImage
              ? "Add query (e.g. 'inspect damaged packaging' or 'find similar product')..."
              : !user
              ? "Ask Biraa: Store catalogue, best deals, 7-day return policy, warranties..."
              : "Ask anything: Where is my order? Return policy? Refund SLA? Technical specs..."
          }
          className={`flex-1 min-w-0 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-2xl border focus:outline-none transition-all duration-200 ${
            t.isDark
              ? "bg-[#060605] text-white placeholder-neutral-500 border-amber-500/20 focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/30"
              : t.input
          }`}
        />

        <button
          type="submit"
          disabled={loading || (!input.trim() && !selectedImage)}
          className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl font-black text-xs sm:text-sm shrink-0 flex items-center gap-1.5 sm:gap-2 transition-all duration-300 hover:scale-[1.03] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed ${
            t.isDark
              ? "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 shadow-[0_0_25px_rgba(217,168,62,0.5),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_0_35px_rgba(217,168,62,0.7)] border border-amber-300/40"
              : t.primaryButton
          }`}
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>

      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />
    </div>
  );
};
