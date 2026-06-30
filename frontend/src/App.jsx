import React, { useEffect, useState, useRef } from 'react';
import { Layout } from './components/Layout/Layout';
import { ProgressTimeline } from './components/ProgressTimeline/ProgressTimeline';
import { GraphVisualizer } from './components/GraphVisualizer/GraphVisualizer';
import { SearchVisualizer } from './components/SearchVisualizer/SearchVisualizer';
import { useRuns } from './hooks/useRuns';
import { useProcessingStream, STAGES } from './hooks/useProcessingStream';
import { useChat } from './hooks/useChat';
import { Play, CheckCircle, HelpCircle, Send, Plus, Mic } from 'lucide-react';

export default function App() {
  const { runs, selectedRun, selectRun, createRun, updateRunState, renameRun, pinRun, deleteRun, refreshRuns } = useRuns();
  
  const { steps, currentStage, startStream, resumeStream, setCurrentStage: setStage } = useProcessingStream(
    selectedRun?.id,
    async (newStatus) => {
      if (selectedRun) {
        await updateRunState(selectedRun.id, newStatus);
      }
    }
  );
  
  const { messages, typing, sendMessage } = useChat(selectedRun?.id);
  const [chatInput, setChatInput] = useState('');
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, typing, activeTab, selectedRun?.id]);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Sync stream status with active selected run status
  useEffect(() => {
    if (selectedRun) {
      setStage(selectedRun.status);
      if (selectedRun.status === 'running') {
        startStream();
      }
    }
  }, [selectedRun?.id]);

  const handleStartPipeline = async () => {
    if (!selectedRun) return;
    await updateRunState(selectedRun.id, 'running');
    startStream();
  };

  const handleHITLSubmit = async (checkpointId, nextIndex, data) => {
    if (!selectedRun) return;

    if (checkpointId === 'hitl_sources') {
      await updateRunState(selectedRun.id, 'running', { validated_sources: data });
      resumeStream(checkpointId, nextIndex);
    } else if (checkpointId === 'hitl_validation') {
      await updateRunState(selectedRun.id, 'running', { final_news: data });
      resumeStream(checkpointId, nextIndex);
    } else if (checkpointId === 'hitl_approval') {
      await updateRunState(selectedRun.id, 'completed', { final_markdown: data });
      resumeStream(checkpointId, nextIndex);
    }
  };

  const handleSendChat = () => {
    if (chatInput.trim()) {
      sendMessage(chatInput);
      setChatInput('');
    }
  };

  const renderContent = () => {
    if (!selectedRun) {
      return (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <HelpCircle size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3>No Run Selected</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px' }}>
            Please select an existing run from the sidebar, or trigger a new research run.
          </p>
        </div>
      );
    }

    if (activeTab === 'kg') {
      return <div style={{ height: 'calc(100vh - 110px)', width: '100%' }}><GraphVisualizer /></div>;
    }

    if (activeTab === 'checkpointer') {
      return <div style={{ height: 'calc(100vh - 110px)', width: '100%' }}><SearchVisualizer /></div>;
    }

    const renderRow = (content) => (
      <div style={{ width: '100%', flexShrink: 0 }}>
        <div style={{ maxWidth: '760px', width: '100%', margin: '0 auto', padding: '0 24px' }}>
          {content}
        </div>
      </div>
    );

    // Render Chat/Timeline view stretching to full viewport width with rightmost scrollbar
    return (
      <div style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden'
      }}>
        {/* Messages Feed */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', paddingBottom: '20px', width: '100%' }}>
          
          {/* User's initial query bubble */}
          {renderRow(
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{
                background: 'var(--bg-panel-hover)',
                border: '1px solid var(--border-hover)',
                borderRadius: '16px 16px 4px 16px',
                padding: '12px 18px',
                fontSize: '14px',
                maxWidth: '85%',
                color: 'var(--text-primary)',
                lineHeight: '1.5',
                boxShadow: 'var(--glass-shadow)'
              }}>
                Research about silver stallion performance exhaust in gt 650 re mileage drop
              </div>
            </div>
          )}

          {/* Start Exec Button if idle */}
          {selectedRun.status === 'pending_hitl_sources' && currentStage === 'idle' && renderRow(
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <h3 style={{ marginBottom: '10px', fontSize: '14px' }}>Execute LangGraph Pipeline</h3>
              <button className="btn-primary" onClick={handleStartPipeline} style={{ padding: '8px 16px', fontSize: '12px' }}>
                <Play size={14} /> Start Execution Flow
              </button>
            </div>
          )}

          {/* Timeline Node block rendered inline in conversation thread */}
          {selectedRun.status !== 'completed' && renderRow(
            <div style={{ width: '100%', height: 'auto' }}>
              <ProgressTimeline steps={steps} onSubmitCheckpoint={handleHITLSubmit} />
            </div>
          )}

          {/* Completed state Markdown Newsletter */}
          {selectedRun.status === 'completed' && renderRow(
            <div className="glass-panel animate-slide-up" style={{ padding: '24px', borderLeft: '4px solid var(--state-success)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <CheckCircle size={20} color="var(--state-success)" />
                <h2 style={{ fontSize: '16px', fontWeight: '700' }}>Newsletter Successfully Delivered</h2>
              </div>
              <div style={{
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                fontSize: '13px',
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap',
                color: 'var(--text-secondary)',
                fontFamily: 'var(--font-family)'
              }}>
                {selectedRun.final_markdown}
              </div>
            </div>
          )}

          {/* Subsequent conversation messages (Chat/Logs) */}
          {messages.slice(1).map(msg => {
            const isUser = msg.sender === 'user';
            return renderRow(
              <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  background: isUser ? 'var(--accent-teal-glow)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  maxWidth: '85%',
                  color: 'var(--text-primary)',
                  lineHeight: '1.5'
                }}>
                  {msg.text}
                </div>
              </div>
            );
          })}

          {typing && renderRow(
            <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace', paddingLeft: '8px' }}>
              Agent is retrieving state checkpointer...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Sticky Input Field at bottom of workspace */}
        <div style={{
          width: '100%',
          background: 'var(--bg-primary)',
          paddingTop: '16px',
          paddingBottom: '8px'
        }}>
          <div style={{ maxWidth: '760px', width: '100%', margin: '0 auto', padding: '0 24px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '24px',
              padding: '8px 16px',
              gap: '10px',
              boxShadow: 'var(--glass-shadow)'
            }}>
              <button style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
                <Plus size={20} />
              </button>
              <input 
                type="text" 
                placeholder="Write a message..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                style={{
                  flex: 1,
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  background: 'none'
                }}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '12px' }}>
                Gemini 3.5 Flash
              </span>
              <button style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
                <Mic size={18} />
              </button>
              <button 
                onClick={handleSendChat}
                style={{
                  color: 'var(--accent-teal)',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer'
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout
      runs={runs}
      selectedRun={selectedRun}
      onSelectRun={selectRun}
      onCreateRun={createRun}
      onRefresh={refreshRuns}
      theme={theme}
      onToggleTheme={handleToggleTheme}
      onRenameRun={renameRun}
      onPinRun={pinRun}
      onDeleteRun={deleteRun}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {renderContent()}
    </Layout>
  );
}
