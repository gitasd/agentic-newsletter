import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Check, AlertTriangle, FileText, Send, X } from 'lucide-react';

export function HITLEditor({ stage, runData, onSubmit }) {
  // State for Checkpoint A (Sources)
  const [sources, setSources] = useState([]);
  const [newSource, setNewSource] = useState('');

  // State for Checkpoint B (Validation rules / edit items)
  const [newsItems, setNewsItems] = useState([]);
  
  // State for Checkpoint C (Markdown preview / override)
  const [markdown, setMarkdown] = useState('');

  useEffect(() => {
    if (runData) {
      if (runData.sources) setSources([...runData.sources]);
      if (runData.final_news) {
        setNewsItems([...runData.final_news]);
      } else {
        setNewsItems([
          { id: "item_1", title: "LangGraph Developer Ecosystem Gains Momentum", content: "LangGraph's release of local graph state checkpointing enables modular subagent creation, although developer forums show early setup friction in complex cycles.", status: "flagged_edit" },
          { id: "item_2", title: "SmolLM releases lightweight 135M model", content: "SmolLM has released a revolutionary, incredibly powerful 135M parameter model that outperforms all competitors by a massive margin.", status: "failed_tone" }
        ]);
      }
      setMarkdown(runData.final_markdown || `# NXP AI Strategic Intelligence Report
## Executive Summary
* [Competitor Intel] Competitor X launches advanced Edge AI chip offering low-latency acceleration.
* [Market Intel] Custom silicon demand increases 24% in automotive edge computing.

## Detailed Insights
### Competitor Intel
Edge AI competitor solutions are moving directly into low-latency microcontrollers, introducing hardware-based neural accelerators.
`);
    }
  }, [runData, stage]);

  // HITL A Handlers
  const addSource = () => {
    if (newSource.trim() && !sources.includes(newSource.trim())) {
      setSources([...sources, newSource.trim()]);
      setNewSource('');
    }
  };

  const removeSource = (index) => {
    setSources(sources.filter((_, i) => i !== index));
  };

  // HITL B Handlers
  const updateNewsItem = (id, newContent) => {
    setNewsItems(newsItems.map(item => item.id === id ? { ...item, content: newContent, status: 'edited' } : item));
  };

  const removeNewsItem = (id) => {
    setNewsItems(newsItems.filter(item => item.id !== id));
  };

  // Submit trigger
  const handleSubmit = () => {
    if (stage === 'pending_hitl_sources') {
      onSubmit(sources);
    } else if (stage === 'pending_hitl_validation') {
      onSubmit(newsItems);
    } else if (stage === 'pending_hitl_approval') {
      onSubmit(markdown);
    }
  };

  if (stage === 'pending_hitl_sources') {
    return (
      <div className="glass-panel animate-slide-up" style={{ padding: '24px', borderLeft: '4px solid var(--state-warning)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--state-warning)', textTransform: 'uppercase', letterSpacing: '1px' }}>Checkpoint A</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginTop: '4px' }}>Review Discovered Source URLs</h3>
          </div>
          <span style={{ background: 'var(--state-warning-glow)', color: 'var(--state-warning)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: '600' }}>
            Awaiting Approval
          </span>
        </div>
        
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Tavily search has identified the following candidate sources. Edit, delete, or add additional sources prior to launching research agents.
        </p>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
          <input 
            type="text" 
            placeholder="Add new source URL (e.g. https://example.com)" 
            value={newSource}
            onChange={(e) => setNewSource(e.target.value)}
            style={{ flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: '13px' }}
          />
          <button className="btn-secondary" onClick={addSource} style={{ padding: '10px' }}>
            <Plus size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto', marginBottom: '20px' }}>
          {sources.map((src, index) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80%' }}>
                {src}
              </span>
              <button onClick={() => removeSource(index)} style={{ color: 'var(--state-danger)', hover: { opacity: 0.8 } }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <button className="btn-primary" onClick={handleSubmit} style={{ width: '100%', justifyContent: 'center' }}>
          <Send size={16} /> Submit Approved Sources
        </button>
      </div>
    );
  }

  if (stage === 'pending_hitl_validation') {
    return (
      <div className="glass-panel animate-slide-up" style={{ padding: '24px', borderLeft: '4px solid var(--state-danger)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--state-danger)', textTransform: 'uppercase', letterSpacing: '1px' }}>Checkpoint B</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginTop: '4px' }}>9-Check Quality Protocol Panel</h3>
          </div>
          <span style={{ background: 'var(--state-danger-glow)', color: 'var(--state-danger)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: '600' }}>
            Validation Action Required
          </span>
        </div>

        {/* Validation rule indicators */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '20px' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: 'var(--state-danger)' }}>
              <AlertTriangle size={14} /> Tone Violation
            </span>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Subjective bias detected in Item #2 ('revolutionary capabilities').
            </p>
          </div>
          <div style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: 'var(--state-warning)' }}>
              <AlertTriangle size={14} /> Spec Warning
            </span>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Potential release tag misalignment in Item #1.
            </p>
          </div>
        </div>

        {/* List of editable findings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', maxHeight: '250px', overflowY: 'auto' }}>
          {newsItems.map((item) => (
            <div key={item.id} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px', background: 'rgba(0,0,0,0.15)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: item.status === 'failed_tone' ? 'var(--state-danger)' : 'var(--state-warning)' }}>
                  {item.title}
                </span>
                <button onClick={() => removeNewsItem(item.id)} style={{ color: 'var(--state-danger)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
              <textarea 
                value={item.content}
                onChange={(e) => updateNewsItem(item.id, e.target.value)}
                rows={2}
                style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '6px 8px', fontSize: '12px', color: 'var(--text-primary)', resize: 'vertical' }}
              />
            </div>
          ))}
        </div>

        <button className="btn-primary" onClick={handleSubmit} style={{ width: '100%', justifyContent: 'center' }}>
          <Check size={16} /> Submit Approved Items & Resume Graph
        </button>
      </div>
    );
  }

  if (stage === 'pending_hitl_approval') {
    return (
      <div className="glass-panel animate-slide-up" style={{ padding: '24px', borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '1px' }}>Checkpoint C</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginTop: '4px' }}>Final Markdown Assembly & Override</h3>
          </div>
          <span style={{ background: 'var(--accent-cyan-glow)', color: 'var(--accent-cyan)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: '600' }}>
            Final Review
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          {/* Editor */}
          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Markdown Source Editor</label>
            <textarea 
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              rows={10}
              style={{ width: '100%', height: '240px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '12px', fontFamily: 'monospace', color: 'var(--text-primary)', resize: 'none' }}
            />
          </div>
          {/* Render Preview */}
          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Formatted Preview</label>
            <div style={{ height: '240px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '12px', overflowY: 'auto', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
              {markdown}
            </div>
          </div>
        </div>

        <button className="btn-primary" onClick={handleSubmit} style={{ width: '100%', justifyContent: 'center' }}>
          <Check size={16} /> Sign-off and Deliver Newsletter
        </button>
      </div>
    );
  }

  return null;
}
