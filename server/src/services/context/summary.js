import { generateText } from 'ai';
import { model } from '../ai.js';
import { countMessagesTokens } from './tokens.js';
import { moveSystemMessagesToInstructions } from './systemMessages.js';

// Bonus من الدرس 11: system prompt بيمنع المقدمات، فالملخص بيطلع أنضف ومتقسّم
const SUMMARY_SYSTEM_PROMPT = `You are an expert at summarizing AI conversations to preserve
important context for future messages. When asked to summarize, do not generate any
preamble or conclusion. Only output a summary.`;

// الدرس 10: الموديل بيكمّل على آخر رسالة، فلازم آخر رسالة تبقى طلب صريح ومحدد للملخص.
// "under 150 words" علشان الملخص نفسه يدخل في الـ budget الصغير بتاع الـ demo.
const SUMMARY_REQUEST = {
  role: 'user',
  content: `Create a concise, well-organized summary of the entire conversation so far.
Focus on extracting key user information, important decisions, and technical details
that might be referenced later. Keep it under 150 words.`,
};

/**
 * بيرسم خط في المحادثة: اللي قبله يتلخّص، واللي بعده يفضل زي ما هو.
 * بيبدأ من الأقدم، وبيحرّك الخط رسالة رسالة لحد ما الباقي يبقى تحت tokenTarget.
 * بيسيب رسالة واحدة على الأقل من غير تلخيص.
 *
 * الكورس بيطرح حجم كل رسالة من المجموع. إحنا بنعدّ الباقي من جديد في كل لفة،
 * لأن encodeChat بيزوّد tokens تنسيق مع كل عدّ، فالطرح كان بيطلع أقل من الحقيقة.
 */
export function splitForSummary(messages, tokenTarget) {
  let remainingTokens = countMessagesTokens(messages);
  let splitIndex = 0;

  while (remainingTokens > tokenTarget && splitIndex < messages.length - 1) {
    splitIndex++;
    remainingTokens = countMessagesTokens(messages.slice(splitIndex));
  }

  return {
    messagesToSummarize: messages.slice(0, splitIndex),
    remainingMessages: messages.slice(splitIndex),
  };
}

/**
 * بيلخّص الرسايل ويرجّع الملخص كرسالة role: 'system'.
 * generateText مش streamText: محدش بيتفرج على الملخص وهو بيتكتب، فبنستنى الرد كله.
 */
export async function generateSummary(messages) {
  // لو فيه ملخص قديم بين الرسايل، بيروح للـ instructions،
  // فالملخص الجديد بيغطي القديم + الرسايل اللي بعده
  const prompt = moveSystemMessagesToInstructions(SUMMARY_SYSTEM_PROMPT, messages);
  const { text } = await generateText({
    model,
    instructions: prompt.instructions,
    // نسخة من الرسايل، وفي آخرها طلب الملخص
    messages: [...prompt.messages, SUMMARY_REQUEST],
  });

  // role: 'system' لأن الملخص مش كلام قاله اليوزر ولا الموديل،
  // هو context زي "في الحلقة اللي فاتت"
  return { role: 'system', content: text };
}
