import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { env } from '../config/env.js';
import { getSystemPrompt } from './context/systemPrompt.js';

// createOpenAI بياخد الـ API key ويرجّع provider
const openai = createOpenAI({ apiKey: env.openaiApiKey });

// الـ provider بيحوّل الـ model ID (string) لـ object الـ AI SDK يفهمه
// ويعرف منه إنه لازم يكلم OpenAI
export const model = openai(env.openaiModel);

/**
 * @param {{ messages: Array<{ role: 'user' | 'assistant', content: string }>, persona?: string, onError?: (error: unknown) => void }} params
 */
export function streamChat({ messages, persona, onError }) {
  return streamText({
    model,
    instructions: getSystemPrompt(persona), // ← بقت حسب الـ persona
    messages,
    onError: ({ error }) => onError?.(error),
  });
}
