import { useState } from 'react';

export function ChatForm({ onSend, onStop, isLoading }) {
  const [input, setInput] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input);
    setInput('');
  }

  return (
    <form className="chat-form" onSubmit={handleSubmit}>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type a message…"
        dir="auto"
        autoFocus
      />
      {isLoading ? (
        <button type="button" onClick={onStop}>Stop</button>
      ) : (
        <button type="submit" disabled={!input.trim()}>Send</button>
      )}
    </form>
  );
}
