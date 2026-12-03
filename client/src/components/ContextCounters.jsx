export function ContextCounters({ total, sent }) {
  return (
    <div className="context-counters">
      <span>Total context: <strong>{total}</strong> messages</span>
      <span>Sent to model: <strong>{sent}</strong> messages</span>
    </div>
  );
}
