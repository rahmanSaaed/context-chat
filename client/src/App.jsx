import { useChat } from './hooks/useChat.js';
import { MessageList } from './components/MessageList.jsx';
import { ChatForm } from './components/ChatForm.jsx';
import { usePersonas } from './hooks/usePersonas.js';
import { PersonaSelect } from './components/PersonaSelect.jsx';
import { ContextCounters } from './components/ContextCounters.jsx';
import { useSummary } from './hooks/useSummary.js';
import { SummaryPanel } from './components/SummaryPanel.jsx';

export default function App() {
  const { personas, persona, setPersona } = usePersonas();
  const { messages, isLoading, error, context, sendMessage, stop, reset } = useChat({ persona });
  const summary = useSummary();

  function newChat() {
    reset();
    summary.clear();
  }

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
          <button
            className="ghost"
            onClick={() => summary.summarize(messages)}
            disabled={!messages.length || isLoading || summary.isSummarizing}
          >
            {summary.isSummarizing ? 'Summarizing…' : 'Summarize'}
          </button>
          <button className="ghost" onClick={newChat} disabled={!messages.length}>New chat</button>
        </div>
      </header>
      <MessageList messages={messages} isLoading={isLoading} />
      <SummaryPanel result={summary.result} onClose={summary.clear} />
      {(error || summary.error) && <div className="error">⚠️ {error || summary.error}</div>}
      <ContextCounters {...context} />
      <ChatForm onSend={sendMessage} onStop={stop} isLoading={isLoading} />
    </main>
  );
}
