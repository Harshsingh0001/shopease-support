import type { Response, NextFunction } from "express";
import { processCustomerQuery, generateAgentDraftReply } from "../modules/ai/aiService.js";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import { AppError } from "../utils/AppError.js";

/**
 * Customer AI Support Endpoint
 */
export const askSupport = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { message, ticketId, imageBase64, mimeType, channel } = req.body as {
      message: string;
      ticketId?: string;
      imageBase64?: string;
      mimeType?: string;
      channel?: "chat" | "voice_call";
    };

    const customerId = req.user?.id || "guest";
    const result = await processCustomerQuery({
      customerId,
      message: message || (imageBase64 ? "Inspecting uploaded product photo" : ""),
      ticketId,
      imageBase64,
      mimeType,
      channel: channel || "chat",
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Agent Copilot: Draft suggested reply for ticket
 */
export const generateDraft = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ticketId = String(req.params.id);

    if (!ticketId) {
      return next(AppError.badRequest("Ticket ID is required"));
    }

    const result = await generateAgentDraftReply(ticketId, req.user!.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
