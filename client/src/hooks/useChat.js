import { useCallback, useRef, useState } from 'react';
import { streamChat } from '../api/chat.js';
import initialMessages from '../data/conversation.js';

export function useChat({ persona } = {}) {
  // messages = الـ conversation history: [{ role, content }]
  // بنبدأ بمحادثة جاهزة طويلة علشان نوصل لحد الـ context بسرعة
  const [messages, setMessages] = useState(initialMessages);
  // total = حجم المحادثة كلها، sent = اللي اتبعت فعلًا للموديل
  const [context, setContext] = useState({
    total: initialMessages.length,
    sent: initialMessages.length,
    // الـ tokens بيحسبها السيرفر، فبتظهر بعد أول رسالة
    totalTokens: null,
    sentTokens: null,
  });
  // الملخص اللي بيتبعت للموديل بدل أول summarizedCount رسالة.
  // الكلاينت بيحتفظ بيه ويبعته مع كل request: { summary, summarizedCount, summaryTokens }
  const [contextSummary, setContextSummary] = useState(null);
  const [status, setStatus] = useState(null); // 'summarizing' وقت التلخيص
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
          {
            messages: history,
            persona,
            summary: contextSummary?.summary ?? null,
            summarizedCount: contextSummary?.summarizedCount ?? 0,
          },
          (chunk) => {
            // كل chunk بيتضاف لآخر رسالة (رسالة الـ AI)
            setStatus(null);
            setMessages((prev) => {
              const next = [...prev];
              const last = next.at(-1);
              next[next.length - 1] = { ...last, content: last.content + chunk };
              return next;
            });
          },
          {
            signal: abortRef.current.signal,
            onContext: setContext,
            onSummary: setContextSummary,
            onStatus: setStatus,
          },
        );
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.error(err);
        setError(err.message);
        // نشيل الـ placeholder لو فاضي
        setMessages((prev) => (prev.at(-1)?.content ? prev : prev.slice(0, -1)));
      } finally {
        setIsLoading(false);
        setStatus(null);
      }
    },
    [messages, isLoading, persona, contextSummary],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setContext({ total: 0, sent: 0, summarized: 0, totalTokens: 0, sentTokens: 0 });
    setContextSummary(null);
    setError(null);
  }, []);

  return { messages, isLoading, error, context, contextSummary, status, sendMessage, stop, reset };
}
