export async function fetchPersonas() {
  const res = await fetch('/api/personas');
  if (!res.ok) throw new Error('Failed to load personas');
  return res.json(); // { personas: [{ id, label }], default }
}

/**
 * بيبعت المحادثة للـ Express ويقرا الرد كـ events: سطر JSON لكل event.
 *   { type: 'context', total, sent, totalTokens, sentTokens }
 *   { type: 'text', text }
 *   { type: 'error', error }
 * @param {{ messages: Array<{ role: string, content: string }>, persona?: string }} payload
 * @param {(chunk: string) => void} onChunk
 * @param {{ signal?: AbortSignal, onContext?: (ctx: object) => void }} [options]
 */
export async function streamChat({ messages, persona }, onChunk, { signal, onContext } = {}) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, persona }),
    signal,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  const handleEvent = (event) => {
    if (event.type === 'text') onChunk(event.text);
    else if (event.type === 'context') {
      const { type, ...ctx } = event;
      onContext?.(ctx);
    } else if (event.type === 'error') throw new Error(event.error);
  };

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    // ممكن الـ chunk يقطع event في النص، فبنعالج السطور الكاملة بس
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) if (line.trim()) handleEvent(JSON.parse(line));
  }
  if (buffer.trim()) handleEvent(JSON.parse(buffer));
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
