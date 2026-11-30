/**
 * بيبعت المحادثة للـ Express ويقرا الرد كـ text stream.
 * @param {Array<{ role: string, content: string }>} messages
 * @param {(chunk: string) => void} onChunk
 */
export async function streamChat(messages, onChunk, { signal } = {}) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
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
