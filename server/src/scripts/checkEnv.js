// زي utility الاختبار في الكورس: بيتأكد إن الـ env متظبطة وإن الموديل بيرد
import { generateText } from 'ai';
import { getMissingEnv } from '../config/env.js';

const missing = getMissingEnv();
if (missing.length) {
  console.error(`❌ Missing env vars: ${missing.join(', ')}`);
  process.exit(1);
}

const { model } = await import('../services/ai.js');

try {
  const { text } = await generateText({ model, prompt: 'Reply with exactly: OK' });
  console.log(`✅ Environment is set up correctly. Model replied: ${text.trim()}`);
} catch (error) {
  console.error('❌ Env vars exist, but the model call failed:', error.message);
  process.exit(1);
}
