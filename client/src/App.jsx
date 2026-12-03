import { useChat } from './hooks/useChat.js';
import { MessageList } from './components/MessageList.jsx';
import { ChatForm } from './components/ChatForm.jsx';
import { usePersonas } from './hooks/usePersonas.js';
import { PersonaSelect } from './components/PersonaSelect.jsx';
import { ContextCounters } from './components/ContextCounters.jsx';
import { SummaryPanel } from './components/SummaryPanel.jsx';

export default function App() {
  const { personas, persona, setPersona } = usePersonas();
  const { messages, isLoading, error, context, contextSummary, status, sendMessage, stop, reset } =
    useChat({ persona });

  return (
    <main className="chat">
      <header>
        <h1>Context Chat</h1>
        <div className="header-actions">
          <PersonaSelect
            personas={personas}
            value={persona}
            onChange={setPersona}
            disabled={isLoading}
          />
          <button className="ghost" onClick={reset} disabled={!messages.length}>New chat</button>
        </div>
      </header>
      <MessageList messages={messages} isLoading={isLoading} />
      {status === 'summarizing' && <div className="status">Summarizing older messages…</div>}
      <SummaryPanel contextSummary={contextSummary} />
      {error && <div className="error">⚠️ {error}</div>}
      <ContextCounters {...context} />
      <ChatForm onSend={sendMessage} onStop={stop} isLoading={isLoading} />
    </main>
  );
}
