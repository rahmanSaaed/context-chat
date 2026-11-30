export async function fetchPersonas() {
  const res = await fetch('/api/personas');
  if (!res.ok) throw new Error('Failed to load personas');
  return res.json(); // { personas: [{ id, label }], default }
}

/**
 * بيبعت المحادثة للـ Express ويقرا الرد كـ text stream.
 * @param {{ messages: Array<{ role: string, content: string }>, persona?: string }} payload
 * @param {(chunk: string) => void} onChunk
 */
export async function streamChat({ messages, persona }, onChunk, { signal } = {}) {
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

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}
