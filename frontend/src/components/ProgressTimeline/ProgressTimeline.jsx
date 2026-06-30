import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronRight, CheckCircle, RefreshCw, Wrench, AlertTriangle, AlertOctagon } from 'lucide-react';
import { HITLEditor } from '../HITLEditor/HITLEditor';

export function ProgressTimeline({ steps, onSubmitCheckpoint }) {
  const [isTreeExpanded, setIsTreeExpanded] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState({});
  const activeNodeRef = useRef(null);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);

  const getHeaderTitle = () => {
    if (isTreeExpanded) {
      return "Agentic Pipeline Status";
    }
    const activeStep = steps.find(s => s.status === 'running' || s.status === 'waiting_on_human');
    if (activeStep) {
      const statusLabel = activeStep.status === 'waiting_on_human' ? 'Awaiting Approval' : 'Running';
      return `${statusLabel}: ${activeStep.name}`;
    }
    const lastDoneStep = [...steps].reverse().find(s => s.status === 'done');
    if (lastDoneStep) {
      return `Completed: ${lastDoneStep.name}`;
    }
    return "Agentic Pipeline Status";
  };

  // Auto-scroll to currently running or waiting node
  useEffect(() => {
    if (activeNodeRef.current) {
      activeNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [steps]);

  const toggleNodeExpand = (nodeId) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const getRunningStepsCount = () => steps.filter(s => s.status === 'running').length;
  const getDoneStepsCount = () => steps.filter(s => s.status === 'done').length;
  const getWaitingStepsCount = () => steps.filter(s => s.status === 'waiting_on_human').length;

  const getGlobalStatus = () => {
    if (getWaitingStepsCount() > 0) return 'Awaiting Approval';
    if (getRunningStepsCount() > 0) return 'Running';
    if (getDoneStepsCount() === steps.length) return 'Completed';
    return 'Pending';
  };

  // Helper to render distinct status icon for each state
  const renderStatusIcon = (status, type) => {
    switch (status) {
      case 'done':
        return (
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%', background: 'var(--state-success)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 8px var(--state-success-glow)'
          }}>
            <CheckCircle size={12} color="var(--bg-primary)" />
          </div>
        );
      case 'running':
        return (
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%', background: 'var(--accent-cyan)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 12px var(--accent-cyan)',
            animation: 'spin 2s linear infinite'
          }}>
            <RefreshCw size={12} color="var(--bg-primary)" />
          </div>
        );
      case 'waiting_on_human':
        return (
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%', border: '2px solid var(--state-warning)',
            background: 'var(--bg-primary)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', boxShadow: '0 0 12px var(--state-warning-glow)',
            animation: 'pulse 1.5s ease-in-out infinite'
          }}>
            <AlertTriangle size={10} color="var(--state-warning)" />
          </div>
        );
      case 'error':
        return (
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%', background: 'var(--state-danger)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 8px var(--state-danger-glow)'
          }}>
            <AlertOctagon size={12} color="var(--text-primary)" />
          </div>
        );
      case 'pending':
      default:
        if (type === 'tool') {
          return (
            <div style={{
              width: '18px', height: '18px', borderRadius: '4px', border: '1.5px solid var(--text-muted)',
              background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Wrench size={9} color="var(--text-muted)" />
            </div>
          );
        }
        return (
          <div style={{
            width: '18px', height: '18px', borderRadius: '50%', border: '1.5px solid var(--text-muted)',
            background: 'var(--bg-primary)'
          }} />
        );
    }
  };

  // Find index of first step not done
  const activeStepIdx = steps.findIndex(s => s.status === 'running' || s.status === 'waiting_on_human');
  const rootSteps = steps.filter(s => !s.parentId);

  const renderStepRow = (step, idx, isLast) => {
    const isRunning = step.status === 'running';
    const isWaiting = step.status === 'waiting_on_human';
    const isExpanded = !!expandedNodes[step.id];
    
    // Find nested sub-items (tool calls or sub-agents)
    const children = steps.filter(s => s.parentId === step.id);
    const hasChildren = children.length > 0;
    
    // Determine line completion status
    const currentStepIdx = steps.indexOf(step);
    const isLineCompleted = activeStepIdx === -1 || currentStepIdx < activeStepIdx;
    
    const rowRef = isRunning || isWaiting ? activeNodeRef : null;

    if (step.type === 'human' && isWaiting) {
      return (
        <div 
          key={step.id} 
          ref={rowRef}
          className="animate-slide-up"
          style={{
            margin: '16px 0',
            padding: '16px',
            background: 'var(--bg-secondary)',
            border: '1.5px solid var(--state-warning)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.08)',
            width: '100%'
          }}
        >
          <HITLEditor stage={step.id} runData={{}} onSubmit={(data) => onSubmitCheckpoint(step.id, currentStepIdx, data)} />
        </div>
      );
    }

    return (
      <div 
        key={step.id} 
        ref={rowRef}
        style={{
          display: 'flex',
          position: 'relative',
          width: '100%',
          minHeight: '44px'
        }}
      >
        {/* Left Column (Status Indicator and Line Connector) */}
        <div style={{
          width: '32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flexShrink: 0,
          position: 'relative'
        }}>
          {/* Connector line segment extending exactly to row bottom */}
          {!isLast && (
            <div style={{
              position: 'absolute',
              top: '28px', // starts at the bottom edge of circle
              bottom: '0',
              left: '15px', // centered in 32px column
              width: '2px',
              borderLeft: isLineCompleted ? '2px solid var(--state-success)' : '2px dashed var(--border-color)',
              zIndex: 1
            }} />
          )}
          {/* Status Circle Wrapper */}
          <div style={{
            marginTop: '8px',
            zIndex: 2,
            background: 'var(--bg-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '20px',
            height: '20px'
          }}>
            {renderStatusIcon(step.status, step.type)}
          </div>
        </div>

        {/* Right Column (Content block) */}
        <div style={{
          flex: 1,
          paddingLeft: '12px',
          paddingBottom: '20px'
        }}>
          {/* Title Row */}
          <div 
            onClick={() => (step.detail || hasChildren) && toggleNodeExpand(step.id)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: '20px',
              marginTop: '8px',
              cursor: (step.detail || hasChildren) ? 'pointer' : 'default',
              userSelect: 'none'
            }}
          >
            <span style={{
              fontSize: '13px',
              fontWeight: isRunning ? '700' : '600',
              color: isRunning ? 'var(--accent-cyan)' : step.status === 'pending' ? 'var(--text-muted)' : 'var(--text-primary)'
            }}>
              {step.name}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {step.duration > 0 && (
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {step.duration.toFixed(1)}s
                </span>
              )}
              <span style={{
                fontSize: '11px',
                fontWeight: '700',
                color: step.status === 'done' ? 'var(--state-success)' : isRunning ? 'var(--accent-cyan)' : 'var(--text-muted)',
                textTransform: 'uppercase'
              }}>
                {step.status.replace('_', ' ')}
              </span>
              {(step.detail || hasChildren) && (
                <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                  <ChevronDown size={14} style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </span>
              )}
            </div>
          </div>

          {/* Details / Nested scrollable sub-items card */}
          {isExpanded && (
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {step.detail && (
                <div style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  lineHeight: '1.4'
                }}>
                  {step.detail}
                </div>
              )}
              {hasChildren && (
                <div style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  maxHeight: '150px',
                  overflowY: 'auto',
                  padding: '8px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  marginTop: '4px',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  {children.map(child => (
                    <div key={child.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '12px',
                      padding: '4px 0',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.02)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {renderStatusIcon(child.status, child.type)}
                        <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{child.name}</span>
                      </div>
                      <span style={{
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        fontFamily: 'monospace',
                        maxWidth: '60%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {child.detail}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: 'auto' }}>
      {/* Header Row Summary */}
      <div 
        onClick={() => {
          const nextState = !isTreeExpanded;
          setIsTreeExpanded(nextState);
          if (!nextState) {
            setExpandedNodes({});
          }
        }}
        onMouseEnter={() => setIsHeaderHovered(true)}
        onMouseLeave={() => setIsHeaderHovered(false)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '16px',
          cursor: 'pointer',
          userSelect: 'none',
          marginBottom: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isTreeExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          <span style={{ 
            fontWeight: '700', 
            fontSize: '14px', 
            color: isHeaderHovered ? 'var(--text-primary)' : 'var(--text-secondary)',
            opacity: isHeaderHovered ? 1 : 0.7,
            transition: 'all var(--transition-fast)'
          }}>
            {getHeaderTitle()}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            · {steps.length} steps · {getGlobalStatus()}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            fontSize: '11px',
            background: 'var(--accent-cyan-glow)',
            color: 'var(--accent-cyan)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)'
          }}>
            {getDoneStepsCount()} / {steps.length} Done
          </span>
        </div>
      </div>

      {/* Expanded Tree View */}
      {isTreeExpanded && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          marginTop: '12px'
        }}>
          {rootSteps.map((step, idx) => renderStepRow(step, idx, idx === rootSteps.length - 1))}
        </div>
      )}
    </div>
  );
}
