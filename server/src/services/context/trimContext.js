import { countMessagesTokens } from './tokens.js';

// بيشيل أقدم رسالة لحد ما حجم المحادثة يبقى تحت tokenLimit.
// - بيشتغل على نسخة، فالمحادثة الأصلية متتغيّرش.
// - بيسيب رسالة واحدة على الأقل، حتى لو هي لوحدها أكبر من الحد.
export function getTrimmedContext(messages, tokenLimit) {
  const trimmed = [...messages];
  let tokens = countMessagesTokens(trimmed);

  while (tokens > tokenLimit && trimmed.length > 1) {
    trimmed.shift(); // أقدم رسالة
    tokens = countMessagesTokens(trimmed);
  }

  return trimmed;
}
