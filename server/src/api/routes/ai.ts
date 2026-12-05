import { Router } from "express";
import type { Request, Response } from "express";
import { authenticate } from "../middleware/auth";
import { journalAgent } from "../../agents/assistant/journalAgent";
import { validateChatMessage } from "../../agents/assistant/guardrails";

const router = Router();

/**
 * POST /ai/chat - Natural language interface
 * Handles ANY user request - agent decides which tool to call
 */
router.post("/chat", authenticate, async (req: Request, res: Response) => {
  try {
    const { message, timeZone } = req.body;
    const userId = req.user!.id;

    const inputError = validateChatMessage(message);
    if (inputError) return res.status(400).json({ error: inputError });


    const { runner } = await journalAgent(userId, timeZone, () => message);
    const response = await runner.ask(message);


    res.json({
      message: response,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[AI] Chat request failed");
    res.status(500).json({ error: "AI request failed. Please try again." });
  }
});

export default router;
