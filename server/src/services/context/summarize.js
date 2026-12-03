import { generateText } from 'ai';
import { model } from '../ai.js';

const SUMMARY_SYSTEM_PROMPT = `You are an expert at summarizing conversations to preserve important context.
Focus on extracting key user information, important decisions, and technical details
that might be referenced later. Create a concise, well-organized summary.`;

/**
 * بيلخّص المحادثة ويرجّع الملخص كرسالة role: 'system'.
 * generateText مش streamText: محدش بيتفرج على الملخص وهو بيتكتب، فبنستنى الرد كله.
 */
export async function summarizeConversation(messages) {
  const { text } = await generateText({
    model,
    instructions: SUMMARY_SYSTEM_PROMPT,
    messages,
  });

  // role: 'system' لأن الملخص مش كلام قاله اليوزر ولا الموديل،
  // هو context زي "في الحلقة اللي فاتت"
  return { role: 'system', content: text };
}
