import React, { useRef, useState, useEffect } from 'react';
import { Layers, Plus, UploadCloud, RefreshCw, FileText, MoreVertical, Pin, Edit3, Trash2, Sidebar, MessageSquare, Network, Brain, ChevronDown } from 'lucide-react';
import { useFileUpload } from '../../hooks/useFileUpload';

export function Layout({ 
  children, 
  runs, 
  selectedRun, 
  onSelectRun, 
  onCreateRun, 
  onRefresh, 
  theme, 
  onToggleTheme,
  onRenameRun,
  onPinRun,
  onDeleteRun,
  activeTab,
  onTabChange
}) {
  const fileInputRef = useRef(null);
  const { uploadFile, uploading, progress, result, error } = useFileUpload();
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingRunId, setEditingRunId] = useState(null);
  const [editNameText, setEditNameText] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInputText, setTitleInputText] = useState('');
  const [isTitleHovered, setIsTitleHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const [isPinnedPopoverOpen, setIsPinnedPopoverOpen] = useState(false);
  const [isRecentPopoverOpen, setIsRecentPopoverOpen] = useState(false);
  const pinnedMenuRef = useRef(null);
  const recentMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
      if (pinnedMenuRef.current && !pinnedMenuRef.current.contains(event.target)) {
        setIsPinnedPopoverOpen(false);
      }
      if (recentMenuRef.current && !recentMenuRef.current.contains(event.target)) {
        setIsRecentPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const pinnedRuns = runs.filter(r => r.pinned);
  const recentRuns = runs.filter(r => !r.pinned);

  const renderRunItem = (run) => {
    const isSelected = selectedRun?.id === run.id;
    let statusColor = 'var(--text-muted)';
    if (run.status === 'completed') statusColor = 'var(--state-success)';
    if (run.status.startsWith('pending_hitl')) statusColor = 'var(--state-warning)';
    if (run.status === 'failed') statusColor = 'var(--state-danger)';
    if (run.status === 'running') statusColor = 'var(--accent-cyan)';

    return (
      <div 
        key={run.id}
        onClick={() => onSelectRun(run.id)}
        style={{
          background: isSelected ? 'rgba(255,255,255,0.06)' : 'transparent',
          border: '1px solid',
          borderColor: isSelected ? 'var(--border-hover)' : 'transparent',
          borderRadius: 'var(--radius-md)',
          padding: '10px',
          cursor: 'pointer',
          position: 'relative',
          transition: 'all var(--transition-fast)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
          <FileText size={14} color={isSelected ? 'var(--accent-teal)' : 'var(--text-muted)'} />
          {editingRunId === run.id ? (
            <input 
              type="text"
              value={editNameText}
              onChange={(e) => setEditNameText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (editNameText.trim()) {
                    onRenameRun(run.id, editNameText.trim());
                  }
                  setEditingRunId(null);
                } else if (e.key === 'Escape') {
                  setEditingRunId(null);
                }
              }}
              onBlur={() => {
                if (editNameText.trim()) {
                  onRenameRun(run.id, editNameText.trim());
                }
                setEditingRunId(null);
              }}
              autoFocus
              style={{
                fontSize: '12px',
                fontWeight: '600',
                color: 'var(--text-primary)',
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--accent-teal)',
                borderRadius: '4px',
                padding: '2px 4px',
                width: '100%',
                outline: 'none'
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span style={{ fontSize: '12px', fontWeight: '600', color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, display: 'flex', alignItems: 'center', gap: '4px' }}>
              {run.name}
            </span>
          )}
          
          {/* Options Trigger */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveMenuId(activeMenuId === run.id ? null : run.id);
            }}
            style={{
              padding: '2px',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <MoreVertical size={14} />
          </button>

          {/* Options Card */}
          {activeMenuId === run.id && (
            <div style={{
              position: 'absolute',
              right: '0',
              top: '20px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-hover)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--glass-shadow)',
              zIndex: 100,
              width: '100px',
              display: 'flex',
              flexDirection: 'column',
              padding: '4px 0'
            }}>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingRunId(run.id);
                  setEditNameText(run.name);
                  setActiveMenuId(null);
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: '11px',
                  textAlign: 'left',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  width: '100%',
                  cursor: 'pointer'
                }}
              >
                <Edit3 size={11} /> Rename
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onPinRun(run.id);
                  setActiveMenuId(null);
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: '11px',
                  textAlign: 'left',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  width: '100%',
                  cursor: 'pointer'
                }}
              >
                <Pin size={11} /> {run.pinned ? 'Unpin' : 'Pin'}
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Delete this run?")) onDeleteRun(run.id);
                  setActiveMenuId(null);
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: '11px',
                  textAlign: 'left',
                  color: 'var(--state-danger)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  width: '100%',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={11} /> Delete
              </button>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            {new Date(run.timestamp).toLocaleDateString()}
          </span>
          <span style={{ fontSize: '9px', fontWeight: 'bold', color: statusColor, textTransform: 'uppercase' }}>
            {run.status.replace('pending_hitl_', 'HITL: ')}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: isSidebarCollapsed ? '60px 1fr' : '260px 1fr', 
      height: '100vh', 
      width: '100vw', 
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
      transition: 'grid-template-columns 0.3s ease'
    }} onClick={() => setActiveMenuId(null)}>
      
      {/* Collapsible Sidebar */}
      <div style={{
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        padding: isSidebarCollapsed ? '20px 8px' : '20px 2px 20px 20px',
        width: isSidebarCollapsed ? '60px' : '260px',
        height: '100%',
        overflow: 'visible',
        transition: 'width 0.3s ease, padding 0.3s ease, border 0.3s ease'
      }}>
        {isSidebarCollapsed ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', height: '100%', width: '100%' }}>
            {/* Toggle Expand Button */}
            <button 
              onClick={() => setIsSidebarCollapsed(false)} 
              style={{ color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '6px', borderRadius: 'var(--radius-sm)' }}
              data-tooltip="Expand Sidebar"
              data-tooltip-position="right"
            >
              <Sidebar size={18} />
            </button>

            {/* Separator Line */}
            <div style={{ width: '20px', height: '1px', background: 'var(--border-color)' }} />

            {/* New Run Button */}
            <button 
              onClick={() => {
                const name = prompt("Enter a name for the research run:", `Strategic Intel - ${new Date().toLocaleDateString()}`);
                if (name) onCreateRun(name);
              }}
              style={{ 
                background: 'linear-gradient(135deg, var(--accent-teal), var(--accent-cyan))',
                color: 'var(--text-inverse)',
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 0 10px var(--accent-teal-glow)'
              }}
              data-tooltip="New Pipeline Run"
              data-tooltip-position="right"
            >
              <Plus size={18} />
            </button>

            {/* Ingest supplemental pickers */}
            <button 
              onClick={() => fileInputRef.current?.click()}
              style={{ 
                color: 'var(--text-primary)', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '8px', 
                borderRadius: 'var(--radius-sm)'
              }}
              data-tooltip="Ingest Documents"
              data-tooltip-position="right"
            >
              <UploadCloud size={18} />
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
              accept=".txt,.md,.pdf"
            />

            {/* Pinned Runs Trigger */}
            <div style={{ position: 'relative' }} ref={pinnedMenuRef}>
              <button 
                onClick={() => setIsPinnedPopoverOpen(!isPinnedPopoverOpen)} 
                style={{ 
                  color: isPinnedPopoverOpen ? 'var(--accent-teal)' : 'var(--text-primary)', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '8px', 
                  borderRadius: 'var(--radius-sm)', 
                  background: isPinnedPopoverOpen ? 'rgba(255,255,255,0.05)' : 'transparent'
                }}
                data-tooltip={isPinnedPopoverOpen ? "" : "Pinned Runs"}
                data-tooltip-position="right"
              >
                <Pin size={18} />
              </button>
              {isPinnedPopoverOpen && (
                <div style={{ 
                  position: 'absolute', 
                  left: '50px', 
                  top: '0', 
                  background: 'var(--bg-secondary)', 
                  border: '1px solid var(--border-hover)', 
                  borderRadius: 'var(--radius-md)', 
                  boxShadow: 'var(--glass-shadow)', 
                  zIndex: 1100, 
                  width: '200px', 
                  padding: '8px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '6px' 
                }}>
                  <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.5px' }}>
                    Pinned Runs
                  </span>
                  <div style={{ maxHeight: '240px', overflowY: 'auto', paddingRight: '4px' }}>
                    {pinnedRuns.map(run => (
                      <div 
                        key={run.id} 
                        onClick={() => { onSelectRun(run.id); setIsPinnedPopoverOpen(false); }} 
                        style={{ 
                          padding: '6px 8px', 
                          fontSize: '12px', 
                          color: selectedRun?.id === run.id ? 'var(--accent-teal)' : 'var(--text-primary)', 
                          cursor: 'pointer', 
                          borderRadius: '4px', 
                          background: selectedRun?.id === run.id ? 'rgba(255,255,255,0.03)' : 'transparent', 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis',
                          marginBottom: '2px'
                        }}
                      >
                        {run.name}
                      </div>
                    ))}
                    {pinnedRuns.length === 0 && <span style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '4px', display: 'block' }}>No pinned runs</span>}
                  </div>
                </div>
              )}
            </div>

            {/* Recent Runs Trigger */}
            <div style={{ position: 'relative' }} ref={recentMenuRef}>
              <button 
                onClick={() => setIsRecentPopoverOpen(!isRecentPopoverOpen)} 
                style={{ 
                  color: isRecentPopoverOpen ? 'var(--accent-teal)' : 'var(--text-primary)', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '8px', 
                  borderRadius: 'var(--radius-sm)', 
                  background: isRecentPopoverOpen ? 'rgba(255,255,255,0.05)' : 'transparent'
                }}
                data-tooltip={isRecentPopoverOpen ? "" : "Recent Runs"}
                data-tooltip-position="right"
              >
                <FileText size={18} />
              </button>
              {isRecentPopoverOpen && (
                <div style={{ 
                  position: 'absolute', 
                  left: '50px', 
                  top: '0', 
                  background: 'var(--bg-secondary)', 
                  border: '1px solid var(--border-hover)', 
                  borderRadius: 'var(--radius-md)', 
                  boxShadow: 'var(--glass-shadow)', 
                  zIndex: 1100, 
                  width: '200px', 
                  padding: '8px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '6px' 
                }}>
                  <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.5px' }}>
                    Recent Runs
                  </span>
                  <div style={{ maxHeight: '240px', overflowY: 'auto', paddingRight: '4px' }}>
                    {recentRuns.map(run => (
                      <div 
                        key={run.id} 
                        onClick={() => { onSelectRun(run.id); setIsRecentPopoverOpen(false); }} 
                        style={{ 
                          padding: '6px 8px', 
                          fontSize: '12px', 
                          color: selectedRun?.id === run.id ? 'var(--accent-teal)' : 'var(--text-primary)', 
                          cursor: 'pointer', 
                          borderRadius: '4px', 
                          background: selectedRun?.id === run.id ? 'rgba(255,255,255,0.03)' : 'transparent', 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis',
                          marginBottom: '2px'
                        }}
                      >
                        {run.name}
                      </div>
                    ))}
                    {recentRuns.length === 0 && <span style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '4px', display: 'block' }}>No recent runs</span>}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Logo & Toggle Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', paddingRight: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  background: 'linear-gradient(135deg, var(--accent-teal), var(--accent-cyan))',
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-inverse)',
                  boxShadow: '0 0 12px var(--accent-teal-glow)'
                }}>
                  <Layers size={18} />
                </div>
                <span style={{ fontWeight: '800', fontSize: '15px', color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
                  Agentic Newsletter
                </span>
              </div>
              <button 
                onClick={() => setIsSidebarCollapsed(true)} 
                style={{ color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <Sidebar size={18} />
              </button>
            </div>

            {/* Start New Run Trigger */}
            <div style={{ paddingRight: '18px', marginBottom: '24px' }}>
              <button 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => {
                  const name = prompt("Enter a name for the research run:", `Strategic Intel - ${new Date().toLocaleDateString()}`);
                  if (name) onCreateRun(name);
                }}
              >
                <Plus size={16} /> New Pipeline Run
              </button>
            </div>

            {/* Ingest supplemental pickers */}
            <div style={{ marginBottom: '24px', paddingRight: '18px' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '10px' }}>
                Knowledge Ingestion
              </span>
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '1.5px dashed var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: uploading ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.1)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  onChange={handleFileChange}
                  accept=".txt,.md,.pdf"
                />
                {uploading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <RefreshCw size={20} className="animate-spin" color="var(--accent-teal)" />
                    <span style={{ fontSize: '11px', color: 'var(--accent-teal)' }}>Uploading... {progress}%</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <UploadCloud size={20} color="var(--text-secondary)" />
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Ingest supplement docs</span>
                  </div>
                )}
              </div>
              {result && (
                <div style={{ fontSize: '10px', color: 'var(--state-success)', background: 'var(--state-success-glow)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '6px', borderRadius: 'var(--radius-sm)', marginTop: '8px' }}>
                  {result.message}
                </div>
              )}
            </div>

            {/* Scrollable runs area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', maxHeight: 'calc(100vh - 300px)', paddingRight: '6px' }}>
              {/* Pinned Section */}
              {pinnedRuns.length > 0 && (
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '8px' }}>
                    Pinned
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {pinnedRuns.map(run => renderRunItem(run))}
                  </div>
                </div>
              )}

              {/* Recents Section */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                    Recents
                  </span>
                  <button onClick={onRefresh} style={{ color: 'var(--text-muted)' }}>
                    <RefreshCw size={12} />
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {recentRuns.map(run => renderRunItem(run))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{
          height: '60px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0 24px',
          background: 'var(--bg-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
                {selectedRun ? (
                  <>
                    {/* Editable title */}
                    {isEditingTitle ? (
                      <input 
                        type="text"
                        value={titleInputText}
                        onChange={(e) => setTitleInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (titleInputText.trim() && titleInputText.trim() !== selectedRun.name) {
                              onRenameRun(selectedRun.id, titleInputText.trim());
                            }
                            setIsEditingTitle(false);
                          } else if (e.key === 'Escape') {
                            setIsEditingTitle(false);
                          }
                        }}
                        onBlur={() => {
                          if (titleInputText.trim() && titleInputText.trim() !== selectedRun.name) {
                            onRenameRun(selectedRun.id, titleInputText.trim());
                          }
                          setIsEditingTitle(false);
                        }}
                        autoFocus
                        style={{
                          fontSize: '15px',
                          fontWeight: '700',
                          color: 'var(--text-primary)',
                          background: 'rgba(0,0,0,0.15)',
                          border: '1px solid var(--accent-teal)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '2px 6px',
                          outline: 'none',
                          fontFamily: 'var(--font-family)'
                        }}
                      />
                    ) : (
                      <h1 
                        onClick={() => {
                          setTitleInputText(selectedRun.name);
                          setIsEditingTitle(true);
                        }}
                        style={{ 
                          fontSize: '15px', 
                          fontWeight: '700', 
                          cursor: 'pointer',
                          padding: '2px 4px',
                          borderRadius: 'var(--radius-sm)',
                          transition: 'background 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: 'var(--text-primary)'
                        }}
                        data-tooltip="Click to rename"
                        onMouseEnter={() => setIsTitleHovered(true)}
                        onMouseLeave={() => setIsTitleHovered(false)}
                      >
                        {selectedRun.name}
                        <Edit3 size={12} style={{ opacity: isTitleHovered ? 0.7 : 0, transition: 'opacity 0.2s' }} />
                      </h1>
                    )}

                    {/* Custom Popover Switcher */}
                    <div style={{ position: 'relative' }} ref={menuRef}>
                      <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}
                      >
                        {activeTab === 'chat' && 'Chat'}
                        {activeTab === 'kg' && 'Knowledge Graph'}
                        {activeTab === 'checkpointer' && 'Checkpointer Memory'}
                        <ChevronDown size={12} />
                      </button>

                      {/* Dropdown Options Card */}
                      {isMenuOpen && (
                        <div style={{
                          position: 'absolute',
                          left: '0',
                          top: '28px',
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border-hover)',
                          borderRadius: 'var(--radius-md)',
                          boxShadow: 'var(--glass-shadow)',
                          zIndex: 1000,
                          width: '180px',
                          display: 'flex',
                          flexDirection: 'column',
                          padding: '6px 0'
                        }}>
                          <button 
                            onClick={() => { onTabChange('chat'); setIsMenuOpen(false); }}
                            style={{ 
                              padding: '8px 12px', 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '8px', 
                              color: activeTab === 'chat' ? 'var(--accent-teal)' : 'var(--text-primary)', 
                              fontSize: '12px', 
                              cursor: 'pointer', 
                              background: activeTab === 'chat' ? 'rgba(255,255,255,0.03)' : 'transparent', 
                              textAlign: 'left', 
                              width: '100%' 
                            }}
                          >
                            <MessageSquare size={13} /> Chat
                          </button>
                          <button 
                            onClick={() => { onTabChange('kg'); setIsMenuOpen(false); }}
                            style={{ 
                              padding: '8px 12px', 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '8px', 
                              color: activeTab === 'kg' ? 'var(--accent-teal)' : 'var(--text-primary)', 
                              fontSize: '12px', 
                              cursor: 'pointer', 
                              background: activeTab === 'kg' ? 'rgba(255,255,255,0.03)' : 'transparent', 
                              textAlign: 'left', 
                              width: '100%' 
                            }}
                          >
                            <Network size={13} /> Knowledge Graph
                          </button>
                          <button 
                            onClick={() => { onTabChange('checkpointer'); setIsMenuOpen(false); }}
                            style={{ 
                              padding: '8px 12px', 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '8px', 
                              color: activeTab === 'checkpointer' ? 'var(--accent-teal)' : 'var(--text-primary)', 
                              fontSize: '12px', 
                              cursor: 'pointer', 
                              background: activeTab === 'checkpointer' ? 'rgba(255,255,255,0.03)' : 'transparent', 
                              textAlign: 'left', 
                              width: '100%' 
                            }}
                          >
                            <Brain size={13} /> Checkpointer Memory
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <h1 style={{ fontSize: '15px', fontWeight: '700' }}>Pipeline Dashboard</h1>
                )}
              </div>
              {selectedRun && (
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Thread: {selectedRun.id}
                </span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              onClick={onToggleTheme}
              style={{
                fontSize: '14px',
                padding: '5px 7px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              data-tooltip="Switch Theme"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <span style={{
              fontSize: '11px',
              padding: '4px 8px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)'
            }}>
              Mock Environment
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, padding: '24px 2px 24px 24px', overflow: 'hidden', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
