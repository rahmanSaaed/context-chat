import { Router } from 'express';
import { streamChat } from '../services/ai.js';
import { env } from '../config/env.js';
import { countMessagesTokens } from '../services/context/tokens.js';
import { getTrimmedContext } from '../services/context/trimContext.js';
import { getSystemPrompt } from '../services/context/systemPrompt.js';
import { splitForSummary, generateSummary } from '../services/context/summary.js';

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

function isValidSummary(summary) {
  return summary === null || (summary?.role === 'system' && typeof summary?.content === 'string');
}

chatRouter.post('/', async (req, res) => {
  // summary و summarizedCount جايين من الكلاينت: هو اللي بيحتفظ بالملخص بين الرسايل
  const { messages, persona, summary = null, summarizedCount = 0 } = req.body ?? {};

  if (!isValidMessages(messages)) {
    return res.status(400).json({ error: 'messages must be a non-empty array of { role, content }' });
  }
  if (
    !isValidSummary(summary) ||
    !Number.isInteger(summarizedCount) ||
    summarizedCount < 0 ||
    summarizedCount >= messages.length
  ) {
    return res.status(400).json({ error: 'invalid summary or summarizedCount' });
  }

  // الرد events (سطر JSON لكل event): status, summary, context, text, error
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  const send = (event) => res.write(JSON.stringify(event) + '\n');

  // الـ system prompt بيتبعت مع كل request، فبيتخصم من الـ budget الأول
  const systemTokens = countMessagesTokens([{ role: 'system', content: getSystemPrompt(persona) }]);

  // الـ window = input + output، فبنسيب جزء من الـ budget للرد،
  // واللي يفضل بعد الـ system prompt هو حد الرسايل
  const inputLimit = env.maxContextTokens - env.reservedOutputTokens - systemTokens;

  // الـ context = الملخص (لو موجود) + الرسايل اللي لسه متلخّصتش
  let context = summary ? [summary, ...messages.slice(summarizedCount)] : messages;
  let newSummarizedCount = summarizedCount;

  // عدّينا الحد؟ نلخّص الأقدم بدل ما نمسحه
  if (countMessagesTokens(context) > inputLimit) {
    // الـ target نص الحد، علشان يفضل مكان للرسايل الجاية قبل ما نلخّص تاني
    const { messagesToSummarize, remainingMessages } = splitForSummary(
      context,
      Math.floor(inputLimit * 0.5),
    );
    // الملخص القديم (لو موجود) بيدخل في التلخيص الجديد، بس مش رسالة من المحادثة
    const newlySummarized = messagesToSummarize.length - (summary ? 1 : 0);

    if (newlySummarized > 0) {
      send({ type: 'status', status: 'summarizing' });
      let freshSummary;
      try {
        freshSummary = await generateSummary(messagesToSummarize);
      } catch (error) {
        console.error('[chat] summary error:', error);
        send({ type: 'error', error: errorMessage(error) });
        return res.end();
      }
      newSummarizedCount = summarizedCount + newlySummarized;
      context = [freshSummary, ...remainingMessages];

      // لو الملخص + الحديث لسه أكبر من الحد: نقص من الحديث ونسيب الملخص أول حاجة
      if (countMessagesTokens(context) > inputLimit) {
        const room = inputLimit - countMessagesTokens([freshSummary]);
        context = [freshSummary, ...getTrimmedContext(remainingMessages, room)];
      }

      send({
        type: 'summary',
        summary: freshSummary,
        summarizedCount: newSummarizedCount,
        summaryTokens: countMessagesTokens([freshSummary]),
      });
    }
  }

  // لسه أكبر من الحد (مثلًا رسالة واحدة ضخمة): منكلّمش الموديل
  const tokens = countMessagesTokens(context);
  if (tokens > inputLimit) {
    send({ type: 'error', error: `Your message is too long for the context window (${tokens} > ${inputLimit} tokens).` });
    return res.end();
  }

  // العدّادات (شاملة الـ system prompt، يعني اللي بيتبعت فعلًا)
  send({
    type: 'context',
    total: messages.length,
    sent: context.length,
    summarized: newSummarizedCount,
    totalTokens: systemTokens + countMessagesTokens(messages),
    sentTokens: systemTokens + tokens,
  });

  const result = streamChat({ messages: context, persona });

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
