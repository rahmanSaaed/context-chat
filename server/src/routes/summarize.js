import { Router } from 'express';
import { isValidMessages } from './chat.js';
import { summarizeConversation } from '../services/context/summarize.js';
import { countMessagesTokens } from '../services/context/tokens.js';

export const summarizeRouter = Router();

// بيرجّع JSON مش stream: الـ client محتاج الملخص كامل مرة واحدة
summarizeRouter.post('/', async (req, res) => {
  const { messages } = req.body ?? {};

  if (!isValidMessages(messages)) {
    return res.status(400).json({ error: 'messages must be a non-empty array of { role, content }' });
  }

  try {
    const summary = await summarizeConversation(messages);
    res.json({
      summary,
      // علشان نشوف التلخيص وفّر قد إيه
      originalTokens: countMessagesTokens(messages),
      summaryTokens: countMessagesTokens([summary]),
    });
  } catch (error) {
    console.error('[summarize] error:', error);
    res.status(502).json({ error: error?.message || 'Could not summarize the conversation.' });
  }
});
