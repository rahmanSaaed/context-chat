function formatTokens(tokens) {
  return tokens == null ? '—' : tokens.toLocaleString('en-US');
}

export function ContextCounters({ total, sent, summarized, totalTokens, sentTokens }) {
  return (
    <div className="context-counters">
      <span>
        Total context: <strong>{total}</strong> messages · <strong>{formatTokens(totalTokens)}</strong> tokens
      </span>
      <span>
        Sent to model: <strong>{sent}</strong> messages · <strong>{formatTokens(sentTokens)}</strong> tokens
      </span>
      {summarized > 0 && (
        <span>
          Summarized: <strong>{summarized}</strong> messages
        </span>
      )}
    </div>
  );
}
