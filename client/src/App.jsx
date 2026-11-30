import { useChat } from './hooks/useChat.js';
import { MessageList } from './components/MessageList.jsx';
import { ChatForm } from './components/ChatForm.jsx';

export default function App() {
  const { messages, isLoading, error, sendMessage, stop, reset } = useChat();

  return (
    <main className="chat">
      <header>
        <h1>Context Chat</h1>
        <button className="ghost" onClick={reset} disabled={!messages.length}>New chat</button>
      </header>
      <MessageList messages={messages} isLoading={isLoading} />
      {error && <div className="error">⚠️ {error}</div>}
      <ChatForm onSend={sendMessage} onStop={stop} isLoading={isLoading} />
    </main>
  );
}
