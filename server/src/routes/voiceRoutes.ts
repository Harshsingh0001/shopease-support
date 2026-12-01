import { Router } from "express";
import {
  handleInboundCall,
  handleProcessSpeech,
  handleTransfer,
  handleStatusCallback,
  getCallLogs,
  getCallLogById,
  handleTtsStream,
} from "../controllers/voiceController.js";
import { authMiddleware, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

// Public Indian Neural Voice Streaming (matches heera_indian_english.mp3)
router.get("/tts", handleTtsStream);

// Public Telephony Webhooks (Twilio / Plivo / Exotel / In-browser telephony)
router.post("/inbound", handleInboundCall);
router.post("/process-speech", handleProcessSpeech);
router.post("/transfer", handleTransfer);
router.post("/status-callback", handleStatusCallback);

// Protected Staff Management Endpoints (Agent, Supervisor, and Admin)
router.get("/logs", authMiddleware, restrictTo("agent", "supervisor", "admin"), getCallLogs);
router.get("/logs/:id", authMiddleware, restrictTo("agent", "supervisor", "admin"), getCallLogById);

export default router;
