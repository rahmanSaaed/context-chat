function format(tokens) {
  return tokens.toLocaleString('en-US');
}

export function SummaryPanel({ result, onClose }) {
  if (!result) return null;
  const { summary, originalTokens, summaryTokens } = result;

  return (
    <section className="summary-panel">
      <div className="summary-header">
        <strong>Context summary</strong>
        <span className="summary-tokens">
          {format(originalTokens)} → {format(summaryTokens)} tokens
        </span>
        <button className="ghost" onClick={onClose}>Close</button>
      </div>
      <div className="summary-text" dir="auto">{summary.content}</div>
    </section>
  );
}
