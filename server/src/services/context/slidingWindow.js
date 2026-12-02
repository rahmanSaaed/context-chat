// بيرجّع آخر `size` رسالة بس. الـ array الأصلية متتغيّرش.
export function getSlidingWindow(messages, size = 10) {
  return messages.slice(-size);
}
