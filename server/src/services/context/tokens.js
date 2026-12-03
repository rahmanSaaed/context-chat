import { countTokens, encodeChat } from 'gpt-tokenizer';

// gpt-tokenizer بيقطّع النص بنفس طريقة OpenAI (encoding: o200k_base)،
// من غير ما نكلّم أي API.
// encodeChat بيحسب كمان الـ tokens اللي بتتضاف حوالين كل رسالة (الـ role وحدود الرسالة)،
// فالرقم بيبقى قريب جدًا من اللي الموديل بيستقبله فعلًا.
// موديلات GPT-5 كلها بنفس الـ encoding، فبنستخدم 'gpt-5' كمرجع لشكل الرسايل.
const CHAT_FORMAT_MODEL = 'gpt-5';

export function countTextTokens(text) {
  return countTokens(text);
}

export function countMessagesTokens(messages) {
  if (messages.length === 0) return 0;
  return encodeChat(messages, CHAT_FORMAT_MODEL).length;
}
