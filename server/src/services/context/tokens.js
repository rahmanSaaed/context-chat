// تقدير تقريبي: كل 4 حروف ≈ token واحد.
// كفاية دلوقتي، وممكن نستبدله بـ tokenizer حقيقي بعدين.
export function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

export function countMessagesTokens(messages) {
  return messages.reduce((sum, m) => sum + estimateTokens(m.content), 0);
}
