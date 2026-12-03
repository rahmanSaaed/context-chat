// بيعرض الملخص اللي بيتبعت للموديل مكان الرسايل القديمة
export function SummaryPanel({ contextSummary }) {
  if (!contextSummary) return null;
  const { summary, summarizedCount, summaryTokens } = contextSummary;

  return (
    <details className="summary-panel">
      <summary className="summary-header">
        <strong>Context summary</strong>
        <span className="summary-tokens">
          replaces the first {summarizedCount} messages · {summaryTokens.toLocaleString('en-US')} tokens
        </span>
      </summary>
      <div className="summary-text" dir="auto">{summary.content}</div>
    </details>
  );
}
