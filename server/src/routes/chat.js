import { Router } from 'express';
import { streamChat } from '../services/ai.js';
import { env } from '../config/env.js';
import { countMessagesTokens } from '../services/context/tokens.js';
import { getSlidingWindow } from '../services/context/slidingWindow.js';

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

  // Sliding window: بنبعت آخر 10 رسايل بس، والمحادثة الأصلية متتغيّرش
  const contextMessages = getSlidingWindow(messages, 10);

  // العدّادات: الكلاينت بيقراهم من الـ headers
  res.setHeader('X-Context-Total', messages.length);
  res.setHeader('X-Context-Sent', contextMessages.length);

  // الـ context budget: لو اللي هيتبعت أكبر منه نرفض قبل ما نكلّم الموديل
  const tokens = countMessagesTokens(contextMessages);
  if (tokens > env.maxContextTokens) {
    return res.status(400).json({
      error: `Your request does not fit within the model's context window (${tokens} > ${env.maxContextTokens} tokens).`,
    });
  }

  const result = streamChat({ messages: contextMessages, persona });

  let streamError = null;
  try {
    // fullStream بيدّينا events (text-delta, error, finish...) مش نص بس
    for await (const part of result.fullStream) {
      if (part.type === 'error') throw part.error;
      if (part.type === 'text-delta') {
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
        }
        res.write(part.text);
      }
    }
  } catch (error) {
    streamError = error;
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
