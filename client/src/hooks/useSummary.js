import { useCallback, useState } from 'react';
import { summarizeConversation } from '../api/chat.js';

// الدرس 10: زرار Summarize بيلخّص المحادثة ويعرض الملخص.
// الملخص لسه مش بيتبعت للموديل، ده اللي هنعمله في الدرس 11.
export function useSummary() {
  const [result, setResult] = useState(null); // { summary, originalTokens, summaryTokens }
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [error, setError] = useState(null);

  const summarize = useCallback(async (messages) => {
    if (!messages.length) return;
    setIsSummarizing(true);
    setError(null);
    try {
      setResult(await summarizeConversation(messages));
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsSummarizing(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, isSummarizing, error, summarize, clear };
}
