import Ticket from "../../models/Ticket.js";
import Message from "../../models/Message.js";
import AuditLog from "../../models/AuditLog.js";
import { classifyIntent } from "./intentClassifier.js";
import { retrieveGroundingContext } from "./contextRetriever.js";
import { generateAiResponse } from "./llmAdapter.js";
import { analyzeCustomerSentiment } from "./sentimentAnalyzer.js";
import type { AiResponseOutput, IntentAnalysis } from "./aiTypes.js";
import {
  emitNewMessage,
  emitTicketUpdated,
  emitNotificationToStaff,
} from "../../socket/socketServer.js";

interface ProcessCustomerQueryParams {
  customerId: string;
  message: string;
  ticketId?: string;
  imageBase64?: string;
  mimeType?: string;
  channel?: "chat" | "voice_call";
}

export interface SupportAiResult {
  reply: string;
  analysis: IntentAnalysis;
  groundedSources: string[];
  isEscalated: boolean;
  ticketId?: string;
  agentThoughtProcess?: string[];
  actionPayload?: any;
  suggestedAction?: string;
}

/**
 * Full AI Customer Support Pipeline
 */
export const processCustomerQuery = async ({
  customerId,
  message,
  ticketId,
  imageBase64,
  mimeType,
  channel = "chat",
}: ProcessCustomerQueryParams): Promise<SupportAiResult> => {
  // Step 1: Intent, Language & Escalation Classification + Sentiment Analysis
  const analysis = classifyIntent(message, Boolean(imageBase64), imageBase64);
  if (!analysis.sentiment) {
    analysis.sentiment = analyzeCustomerSentiment(message);
  }

  // Step 2: Safe, Authorized Grounding Context Retrieval
  const context = await retrieveGroundingContext({
    customerId,
    intent: analysis.intent,
    extractedOrderNumber: analysis.extractedOrderNumber,
    queryText: message,
    imageBase64,
    mimeType,
  });

  // Step 3: Generate Grounded Response (via Gemini for Voice Calls, or Normal Trained Data for Direct Chat)
  const aiOutput: AiResponseOutput = await generateAiResponse(
    message,
    analysis.language,
    analysis.intent,
    context,
    customerId,
    analysis,
    channel
  );

  let activeTicketId = ticketId;

  // Step 4: Handle Ticket Association & History Persistence
  if (activeTicketId) {
    const ticket = await Ticket.findById(activeTicketId);

    if (ticket) {
      // Save customer message
      const custMsg = await Message.create({
        ticketId: ticket._id,
        senderId: customerId,
        senderRole: "customer",
        body: message,
        imageUrl: imageBase64 || undefined,
        visibility: "customer",
      });
      emitNewMessage(ticket._id.toString(), custMsg);

      // Save AI grounded reply
      const aiMsg = await Message.create({
        ticketId: ticket._id,
        senderRole: "ai",
        body: aiOutput.replyText,
        visibility: "customer",
      });
      emitNewMessage(ticket._id.toString(), aiMsg);

      ticket.lastMessageAt = new Date();
      ticket.sentimentScore = analysis.sentiment?.score ?? 20;
      ticket.sentimentLabel = analysis.sentiment?.label ?? "neutral";

      // Step 5: Automatic Human Escalation & Auto-Handover Briefing
      if (aiOutput.isEscalated || analysis.needsHumanEscalation) {
        ticket.status = "in_progress";
        ticket.priority = "high";
        ticket.handoverBrief = {
          keyIssue: analysis.intent.replace(/_/g, " ").toUpperCase(),
          frustrationReason:
            aiOutput.escalationReason ||
            analysis.escalationReason ||
            `Customer frustration level reached ${analysis.sentiment?.score || 65}%`,
          suggestedDiffusal:
            "Acknowledge customer concerns with empathy, verify active order/courier SLA, and provide direct resolution without asking repetitive questions.",
          customerMood: `${analysis.sentiment?.label?.toUpperCase() || "FRUSTRATED"} (${analysis.sentiment?.score || 65}%)`,
          aiSummary: `Customer is inquiring about ${analysis.intent.replace(/_/g, " ")}. Grounded context verified. Priority human specialist handoff active.`,
        };
        await ticket.save();
        emitTicketUpdated(ticket._id.toString(), ticket);

        // Audit Log Escalation
        await AuditLog.create({
          actorId: customerId,
          action: "ai_escalated_to_human",
          resourceType: "ticket",
          resourceId: ticket._id,
          details: {
            reason: aiOutput.escalationReason || analysis.escalationReason,
            intent: analysis.intent,
            language: analysis.language,
            sentiment: analysis.sentiment,
          },
        });

        // Add internal note for the human agent
        const aiNote = await Message.create({
          ticketId: ticket._id,
          senderRole: "ai",
          body: `🤖 [AI COPILOT HANDOVER BRIEF]: Customer escalated to human queue.\n• Mood: ${analysis.sentiment?.label?.toUpperCase()} (Frustration: ${analysis.sentiment?.score || 60}%)\n• Issue: ${analysis.intent}\n• Reason: ${aiOutput.escalationReason || analysis.escalationReason || "Human assistance requested"}\n• Recommended Action: Acknowledge directly and resolve in 1 turn.`,
          visibility: "internal_note",
        });
        emitNewMessage(ticket._id.toString(), aiNote);

        // Real-Time Notification to Support Staff
        emitNotificationToStaff({
          id: String(Date.now()),
          type: "escalation",
          title: `⚠️ Ticket #${ticket.ticketNumber} Escalated (${analysis.sentiment?.label?.toUpperCase()})`,
          message: `Customer escalated to human support: "${aiOutput.escalationReason || analysis.escalationReason || 'Customer requested live human agent'}"`,
          timestamp: new Date().toISOString(),
          read: false,
          linkAction: {
            panel: "admin",
            adminTab: "inbox",
            ticketId: ticket._id.toString(),
            ticketNumber: ticket.ticketNumber,
          },
        });
      } else {
        await ticket.save();
      }
    }
  }

  return {
    reply: aiOutput.replyText,
    analysis,
    groundedSources: aiOutput.groundedSources,
    isEscalated: aiOutput.isEscalated,
    ticketId: activeTicketId,
    agentThoughtProcess: aiOutput.agentThoughtProcess,
    actionPayload: aiOutput.actionPayload,
    suggestedAction: aiOutput.suggestedAction,
  };
};

export interface AgentCopilotOutput {
  draftReply: string;
  summary: string;
  structuredBrief: {
    coreIssue: string;
    orderContext: string;
    recommendedAction: string;
  };
  smartReplies: Array<{
    title: string;
    badge: string;
    text: string;
  }>;
  sentiment: {
    score: number;
    label: string;
    status: string;
  };
}

/**
 * Agent & Supervisor Copilot: Smart reply suggestions & ticket auto-summarization
 */
export const generateAgentDraftReply = async (
  ticketId: string,
  staffId: string
): Promise<AgentCopilotOutput> => {
  const ticket = await Ticket.findById(ticketId).populate(
    "customerId",
    "name preferredLanguage email"
  );
  if (!ticket) {
    throw new Error("Ticket not found");
  }

  const messages = await Message.find({ ticketId })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  const customerName = (ticket.customerId as unknown as { name?: string })?.name || "Valued Customer";
  const lastCustomerMessage = messages.find((m) => m.senderRole === "customer")?.body || ticket.subject;

  const analysis = classifyIntent(lastCustomerMessage);

  const context = await retrieveGroundingContext({
    customerId: ticket.customerId._id.toString(),
    intent: analysis.intent,
    extractedOrderNumber: analysis.extractedOrderNumber,
    queryText: lastCustomerMessage,
  });

  const aiOutput = await generateAiResponse(
    lastCustomerMessage,
    analysis.language,
    analysis.intent,
    context
  );

  const sentiment = analysis.sentiment || {
    score: ticket.sentimentScore || 20,
    label: (ticket.sentimentLabel as any) || "neutral",
    status: "low",
    keyEmotions: ["Neutral"],
  };

  const orderNum = context.orderData?.orderNumber || analysis.extractedOrderNumber || "No Active Order Attached";
  const orderStatus = context.orderData?.status ? `Order ${orderNum} (${context.orderData.status.toUpperCase()})` : "General Customer Inquiry";

  const structuredBrief = {
    coreIssue: `Inquiry classified as '${analysis.intent.replace(/_/g, " ")}' (${analysis.language.toUpperCase()}). Customer sentiment: ${sentiment.label.toUpperCase()} (${sentiment.score}% frustration score).`,
    orderContext: `${orderStatus}${context.orderData?.carrier ? ` via ${context.orderData.carrier} (Tracking: ${context.orderData.trackingNumber || 'Active'})` : ''}. Customer: ${customerName}.`,
    recommendedAction:
      sentiment.score >= 60
        ? "Priority Empathy: Validate customer concern immediately, assure personal ownership, and provide definite resolution without asking them to repeat details."
        : "Direct Confirmation: Acknowledge order details and confirm next logistics/billing step.",
  };

  // Generate 3 Contextual Smart Replies
  const smartReplies = [
    {
      title: "Direct Solution",
      badge: "Fast SLA",
      text: `Hello ${customerName},\n\nThank you for reaching out to ShopEase Support. I have directly checked your case: ${aiOutput.replyText}\n\nEverything is updated in our records. Please let me know if you would like me to assist with anything else!\n\nWarm regards,\nPriya Sharma (Senior Support Specialist)`,
    },
    {
      title: "High Empathy & Apology",
      badge: "Frustration Diffusal",
      text: `Dear ${customerName},\n\nI sincerely apologize for the inconvenience and frustration this has caused you. We hold ourselves to a much higher standard at ShopEase.\n\nI have personally taken ownership of your request regarding ${orderNum}. Our operations team has been notified to fast-track this immediately.\n\nThank you so much for your patience with us.\n\nBest regards,\nPriya Sharma (ShopEase Operations)`,
    },
    {
      title: "Step-by-Step Policy Guide",
      badge: "Detailed Walkthrough",
      text: `Hello ${customerName},\n\nHere are the exact steps and guidelines regarding your inquiry:\n\n${aiOutput.replyText}\n\nIf you would like me to initiate any of these steps for you right now, just reply here and I will process it immediately.\n\nRegards,\nPriya Sharma`,
    },
  ];

  return {
    summary: `[AI SUMMARY] ${customerName} | ${orderStatus} | Sentiment: ${sentiment.label.toUpperCase()} (${sentiment.score}%)`,
    structuredBrief,
    smartReplies,
    draftReply: smartReplies[0].text,
    sentiment: {
      score: sentiment.score,
      label: sentiment.label,
      status: sentiment.status,
    },
  };
};
