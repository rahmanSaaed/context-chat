import { streamText } from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { env } from '../config/env.js';
import { getSystemPrompt } from './context/systemPrompt.js';
// createOpenRouter بياخد الـ API key ويرجّع client

const openrouter = createOpenRouter({ apiKey: env.openaiApiKey });

// الـ client بيحوّل الـ model ID (string) لـ object الـ AI SDK يفهمه
// ويعرف منه إنه لازم يكلم OpenRouter
export const model = openrouter(env.openaiModel);

/**
 * @param {{ messages: Array<{ role: 'user' | 'assistant', content: string }>, onError?: (error: unknown) => void }} params
 */
export function streamChat({ messages, persona, onError }) {
  return streamText({
    model,
    instructions: getSystemPrompt(persona), // ← بقت حسب الـ persona
    messages,
    onError: ({ error }) => onError?.(error),
  });
}