import { useCallback, useRef, useState } from 'react';
import { streamChat } from '../api/chat.js';

export function useChat({ persona } = {}) {
  // messages = الـ conversation history: [{ role, content }]
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const sendMessage = useCallback(
    async (input) => {
      const content = input.trim();
      if (!content || isLoading) return;

      const userMessage = { role: 'user', content };
      const history = [...messages, userMessage];

      // نضيف رسالة اليوزر + placeholder فاضي للـ AI لحد ما الرد يوصل
      setMessages([...history, { role: 'assistant', content: '' }]);
      setIsLoading(true);
      setError(null);

      abortRef.current = new AbortController();
      try {
        await streamChat(
          { messages: history, persona },
          (chunk) => {
            // كل chunk بيتضاف لآخر رسالة (رسالة الـ AI)
            setMessages((prev) => {
              const next = [...prev];
              const last = next.at(-1);
              next[next.length - 1] = { ...last, content: last.content + chunk };
              return next;
            });
          },
          { signal: abortRef.current.signal },
        );
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.error(err);
        setError(err.message);
        // نشيل الـ placeholder لو فاضي
        setMessages((prev) => (prev.at(-1)?.content ? prev : prev.slice(0, -1)));
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, persona],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
  }, []);

  return { messages, isLoading, error, sendMessage, stop, reset };
}
