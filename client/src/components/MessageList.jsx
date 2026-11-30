import { useEffect, useRef } from 'react';

export function MessageList({ messages, isLoading }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return <div className="messages empty">Start the conversation 👋</div>;
  }

  return (
    <div className="messages">
      {messages.map((m, i) => {
        const isLast = i === messages.length - 1;
        const showTyping = isLast && isLoading && m.role === 'assistant' && !m.content;
        return (
          <div key={i} className={`bubble ${m.role}`} dir="auto">
            {showTyping ? <span className="typing">…</span> : m.content}
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
