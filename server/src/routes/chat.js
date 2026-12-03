import { Router } from 'express';
import { streamChat } from '../services/ai.js';
import { env } from '../config/env.js';
import { countMessagesTokens } from '../services/context/tokens.js';
import { getTrimmedContext } from '../services/context/trimContext.js';
import { getSystemPrompt } from '../services/context/systemPrompt.js';

export const chatRouter = Router();

const VALID_ROLES = new Set(['user', 'assistant']);

export function isValidMessages(messages) {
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

  // الـ system prompt بيتبعت مع كل request، فبيتخصم من الـ budget الأول
  const systemTokens = countMessagesTokens([{ role: 'system', content: getSystemPrompt(persona) }]);

  // الـ window = input + output، فبنسيب جزء من الـ budget للرد،
  // واللي يفضل بعد الـ system prompt هو حد الرسايل
  const inputLimit = env.maxContextTokens - env.reservedOutputTokens - systemTokens;

  // بنشيل الأقدم لحد ما ندخل في الحد (بالـ tokens مش بعدد الرسايل)
  const contextMessages = getTrimmedContext(messages, inputLimit);

  // بعد القص فاضل رسالة واحدة بس، ولسه أكبر من الحد: نرفض قبل ما نكلّم الموديل
  const tokens = countMessagesTokens(contextMessages);
  if (tokens > inputLimit) {
    return res.status(400).json({
      error: `Your message is too long for the context window (${tokens} > ${inputLimit} tokens).`,
    });
  }

  // الرد بقى events (سطر JSON لكل event) بدل نص بس،
  // علشان نقدر نبعت حاجات تانية جنب الرد: العدّادات، وبعدين الملخص
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  const send = (event) => res.write(JSON.stringify(event) + '\n');

  // العدّادات (شاملة الـ system prompt، يعني اللي بيتبعت فعلًا)
  send({
    type: 'context',
    total: messages.length,
    sent: contextMessages.length,
    totalTokens: systemTokens + countMessagesTokens(messages),
    sentTokens: systemTokens + tokens,
  });

  const result = streamChat({ messages: contextMessages, persona });

  try {
    // fullStream بيدّينا events (text-delta, error, finish...) مش نص بس
    for await (const part of result.fullStream) {
      if (part.type === 'error') throw part.error;
      if (part.type === 'text-delta') send({ type: 'text', text: part.text });
    }
  } catch (error) {
    console.error('[chat] error:', error);
    send({ type: 'error', error: errorMessage(error) });
  }
  res.end();
});

function errorMessage(error) {
  return error?.message || 'Something went wrong while calling the AI model.';
}
