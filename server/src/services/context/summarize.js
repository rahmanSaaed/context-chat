import { generateText } from 'ai';
import { model } from '../ai.js';

const SUMMARY_SYSTEM_PROMPT = `You are an expert at summarizing conversations to preserve important context.
Focus on extracting key user information, important decisions, and technical details
that might be referenced later. Create a concise, well-organized summary.`;

// الحل: الـ system prompt لوحده مش كفاية. الموديل بيكمّل على آخر رسالة،
// فلازم آخر رسالة تبقى طلب صريح ومحدد للملخص.
const SUMMARY_REQUEST = {
  role: 'user',
  content: `Create a concise, well-organized summary of the entire conversation so far.
Focus on extracting key user information, important decisions, and technical details
that might be referenced later.`,
};

/**
 * بيلخّص المحادثة ويرجّع الملخص كرسالة role: 'system'.
 * generateText مش streamText: محدش بيتفرج على الملخص وهو بيتكتب، فبنستنى الرد كله.
 */
export async function summarizeConversation(messages) {
  const { text } = await generateText({
    model,
    instructions: SUMMARY_SYSTEM_PROMPT,
    // نسخة من المحادثة، وفي آخرها طلب الملخص
    messages: [...messages, SUMMARY_REQUEST],
  });

  // role: 'system' لأن الملخص مش كلام قاله اليوزر ولا الموديل،
  // هو context زي "في الحلقة اللي فاتت"
  return { role: 'system', content: text };
}
