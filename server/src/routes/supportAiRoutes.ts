import { Router } from "express";
import { askSupport, generateDraft } from "../controllers/supportAiController.js";
import { authMiddleware, optionalAuthMiddleware, restrictTo } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { validate } from "../middleware/validate.js";
import { askSupportSchema } from "../validators/supportAiValidator.js";

const router = Router();

// Customer Support AI endpoint: Accessible to guests for exploring products/policies, and to members for full support
router.post("/ask", aiLimiter, optionalAuthMiddleware, validate({ body: askSupportSchema }), askSupport);

// Agent & Supervisor Copilot: Generate AI draft reply for a ticket (Staff only)
router.post("/tickets/:id/ai-draft", authMiddleware, restrictTo("agent", "supervisor", "admin"), generateDraft);

export default router;
