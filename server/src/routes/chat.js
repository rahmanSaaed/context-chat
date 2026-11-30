import { Router } from 'express';
import { streamChat } from '../services/ai.js';

export const chatRouter = Router();

const VALID_ROLES = new Set(['user', 'assistant']);

function isValidMessages(messages) {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m) => VALID_ROLES.has(m?.role) && typeof m?.content === 'string',
    )
  );
}

chatRouter.post('/', async (req, res) => {
  const { messages, persona } = req.body ?? {};

  if (!isValidMessages(messages)) {
    return res.status(400).json({ error: 'messages must be a non-empty array of { role, content }' });
  }

  let streamError = null;
  const result = streamChat({
    messages,
    persona,
    onError: (error) => {
      streamError = error;
      console.error('[chat] stream error:', error);
    },
  });

  try {
    for await (const chunk of result.textStream) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
      }
      res.write(chunk);
    }
  } catch (error) {
    streamError ??= error;
    console.error('[chat] error:', error);
  }

  // لو الإيرور حصل قبل أول chunk، نرجّع JSON error عادي
  if (streamError && !res.headersSent) {
    return res.status(502).json({ error: errorMessage(streamError) });
  }
  res.end();
});

function errorMessage(error) {
  return error?.message || 'Something went wrong while calling the AI model.';
}
