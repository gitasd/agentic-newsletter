import { useState, useCallback, useEffect } from 'react';

const MOCK_BOT_RESPONSES = [
  "I have cross-checked that item against the vector database. No repetition detected.",
  "Understood. I will adjust the tone parameter to focus entirely on technical metrics rather than marketing claims.",
  "Recalculating similarity index... Deduplication threshold set to 0.45.",
  "Retrieved 3 new nodes from Neo4j related to customer interest in Edge AI.",
  "Running 9-check quality protocol... formatting and source links verified."
];

export function useChat(runId) {
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    // Initialize with default log message when runId changes
    if (runId) {
      setMessages([
        {
          id: 'msg_init',
          sender: 'system',
          text: `Thread initialized for Run ID: ${runId}. Monitoring active LangGraph state checkpointers.`,
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [runId]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return;

    const userMsg = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    // Simulate response delay
    setTimeout(() => {
      const botText = MOCK_BOT_RESPONSES[Math.floor(Math.random() * MOCK_BOT_RESPONSES.length)];
      const botMsg = {
        id: `msg_bot_${Date.now()}`,
        sender: 'bot',
        text: botText,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMsg]);
      setTyping(false);
    }, 1000);
  }, []);

  return {
    messages,
    typing,
    sendMessage,
    setMessages
  };
}
