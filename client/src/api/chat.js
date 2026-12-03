export async function fetchPersonas() {
  const res = await fetch('/api/personas');
  if (!res.ok) throw new Error('Failed to load personas');
  return res.json(); // { personas: [{ id, label }], default }
}

/**
 * بيبعت المحادثة للـ Express ويقرا الرد كـ text stream.
 * @param {{ messages: Array<{ role: string, content: string }>, persona?: string }} payload
 * @param {(chunk: string) => void} onChunk
 * @param {{ signal?: AbortSignal, onContext?: (ctx: { total: number, sent: number, totalTokens: number, sentTokens: number }) => void }} [options]
 */
export async function streamChat({ messages, persona }, onChunk, { signal, onContext } = {}) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, persona }),
    signal,
  });

  // العدّادات بتتحدّث حتى لو الـ request رجع error
  onContext?.({
    total: Number(res.headers.get('X-Context-Total')) || 0,
    sent: Number(res.headers.get('X-Context-Sent')) || 0,
    totalTokens: Number(res.headers.get('X-Context-Total-Tokens')) || 0,
    sentTokens: Number(res.headers.get('X-Context-Sent-Tokens')) || 0,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}

/**
 * بيطلب ملخص للمحادثة. الرد JSON: { summary: { role, content }, originalTokens, summaryTokens }
 * @param {Array<{ role: string, content: string }>} messages
 */
export async function summarizeConversation(messages) {
  const res = await fetch('/api/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
