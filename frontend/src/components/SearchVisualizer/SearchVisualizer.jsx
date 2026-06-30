import React from 'react';
import { Search, Info, ShieldAlert } from 'lucide-react';

const MOCK_MATCHES = [
  {
    id: "m1",
    title: "Edge TPU Microcontroller Integration",
    similarity: 0.89,
    snippet: "...Competitor X announced S-Series TPU integrations. Core speeds are expected to exceed 1.8GHz targeting next-generation automotive MCUs...",
    status: "duplicate",
    reason: "Match score 0.89 exceeds the cross-run threshold of 0.45. Content filtered out."
  },
  {
    id: "m2",
    title: "Auto-RAG Vector Checkpoints",
    similarity: 0.31,
    snippet: "...Development of customized state checkpoints within LangGraph using SQLite database engines allows offline thread operations...",
    status: "unique",
    reason: "Similarity score 0.31 is below threshold. Passed for newsletter synthesis."
  },
  {
    id: "m3",
    title: "Decentralized Model Weight Loading",
    similarity: 0.12,
    snippet: "...On-device AI systems require lightweight quantization profiles to execute cold starts in sub-millisecond durations...",
    status: "unique",
    reason: "New topic. High novelty score. Passed for synthesis."
  }
];

export function SearchVisualizer() {
  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Search size={16} color="var(--accent-cyan)" /> Qdrant Semantic Similarity Matcher (Deduplication)
      </h3>
      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        Deduplication engine checking candidate findings against past run index databases.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto' }}>
        {MOCK_MATCHES.map((match) => {
          const isDup = match.status === 'duplicate';
          const scorePercent = Math.round(match.similarity * 100);
          
          return (
            <div key={match.id} style={{
              background: 'rgba(255,255,255,0.02)',
              border: `1px solid ${isDup ? 'rgba(239, 68, 68, 0.2)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  {match.title}
                </span>
                
                {/* Score badge */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 'bold',
                    color: isDup ? 'var(--state-danger)' : 'var(--state-success)',
                    background: isDup ? 'var(--state-danger-glow)' : 'var(--state-success-glow)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-full)'
                  }}>
                    Sim: {match.similarity.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Snippet */}
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace', background: 'rgba(0,0,0,0.1)', padding: '6px', borderRadius: 'var(--radius-sm)' }}>
                {match.snippet}
              </p>

              {/* Decision */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', marginTop: '2px' }}>
                {isDup ? (
                  <ShieldAlert size={12} color="var(--state-danger)" />
                ) : (
                  <Info size={12} color="var(--state-success)" />
                )}
                <span style={{ color: isDup ? 'var(--state-danger)' : 'var(--text-secondary)' }}>
                  {match.reason}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
