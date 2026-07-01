import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { Database, ZoomIn, ZoomOut, RefreshCw, Filter, X, Search } from 'lucide-react';
import { NXP_GRAPH_DATA, NODE_TYPE_COLORS, NODE_TYPE_LABELS, LINK_TYPE_COLORS } from './nxp_kg_data.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function getRiskBadge(description) {
  if (!description) return null;
  if (description.includes('Risk: HIGH')) return { label: 'HIGH RISK', color: '#f87171' };
  if (description.includes('Risk: MEDIUM')) return { label: 'MED RISK', color: '#fb923c' };
  if (description.includes('Risk: LOW')) return { label: 'LOW RISK', color: '#34d399' };
  if (description.includes('Risk: UNKNOWN')) return { label: 'UNKNOWN', color: '#6b7280' };
  return null;
}

// Map our entity-type keys → NODE_TYPE_LABELS display names
const ALL_TYPES = Object.keys(NODE_TYPE_LABELS);

// ─── Component ────────────────────────────────────────────────────────────────

export function GraphVisualizer({ graphData: externalData, theme }) {
  const svgRef = useRef(null);
  const canvasRef = useRef(null);   // container for sizing
  const simRef = useRef(null);   // d3 simulation ref
  const zoomRef = useRef(null);   // d3 zoom behavior

  const [dims, setDims] = useState({ width: 800, height: 500 });
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [activeFilters, setActiveFilters] = useState(new Set(ALL_TYPES));
  const [showFilter, setShowFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // ── Detect light/dark theme ───────────────────────────────────────────────
  const isDark = () => theme === 'dark';

  // ── Responsive sizing ────────────────────────────────────────────────────
  useEffect(() => {
    if (!canvasRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setDims({ width: w, height: Math.max(420, w * 0.6) });
    });
    ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, []);

  // ── Build filtered graph data ─────────────────────────────────────────────
  const rawData = externalData || NXP_GRAPH_DATA;

  const filteredData = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const nodes = rawData.nodes
      .filter(n => activeFilters.has(n.type))
      .filter(n => !q || n.label.toLowerCase().includes(q) || n.description?.toLowerCase().includes(q));

    const nodeIds = new Set(nodes.map(n => n.id));
    const links = rawData.links.filter(
      l => nodeIds.has(l.source?.id ?? l.source) && nodeIds.has(l.target?.id ?? l.target)
    );

    // Keep all nodes including disconnected ones
    return {
      nodes,
      links,
    };
  }, [rawData, activeFilters, searchQuery]);

  // ── Degree map (for hub detection & radius scaling) ───────────────────────
  const degree = useMemo(() => {
    const map = new Map(filteredData.nodes.map(n => [n.id, 0]));
    filteredData.links.forEach(l => {
      const s = l.source?.id ?? l.source;
      const t = l.target?.id ?? l.target;
      map.set(s, (map.get(s) || 0) + 1);
      map.set(t, (map.get(t) || 0) + 1);
    });
    return map;
  }, [filteredData]);

  const hubThreshold = useMemo(() => {
    const sorted = [...degree.values()].sort((a, b) => b - a);
    return sorted[Math.min(2, sorted.length - 1)] || 0;
  }, [degree]);

  // Radius matches reference formula: 6 + sqrt(degree) * 3.2
  const nodeRadius = (d) => 6 + Math.sqrt(degree.get(d.id) || 1) * 3.2;

  // ── Adjacency for hover ───────────────────────────────────────────────────
  const adjacency = useMemo(() => {
    const map = new Map(filteredData.nodes.map(n => [n.id, new Set()]));
    filteredData.links.forEach(l => {
      const s = l.source?.id ?? l.source;
      const t = l.target?.id ?? l.target;
      map.get(s)?.add(t);
      map.get(t)?.add(s);
    });
    return map;
  }, [filteredData]);

  // ── D3 simulation + render ────────────────────────────────────────────────
  useEffect(() => {
    const { width, height } = dims;
    const dark = isDark();

    // Colors that respect theme
    const LINK_COLOR = dark ? '#4b5563' : '#b9bdd6';
    const LABEL_FILL = dark ? '#e5e7eb' : '#1f2937';
    const LABEL_STROKE = dark ? '#0a0f1d' : '#f4f5fb';
    const BG_COLOR = dark ? '#0d1117' : '#eef0fa';
    const BORDER_COLOR = dark ? 'rgba(255,255,255,0.08)' : '#d8dbef';
    const HUB_STROKE = dark ? '#e5e7eb' : '#111827';

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg
      .attr('viewBox', [0, 0, width, height])
      .style('background', BG_COLOR);

    // Container for zoom/pan
    const root = svg.append('g');

    // Zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.2, 5])
      .on('zoom', event => root.attr('transform', event.transform));
    svg.call(zoom);
    zoomRef.current = zoom;

    // Apply default zoom-out (0.75 scale) centered
    svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(0.75).translate(-width / 2, -height / 2));

    // Arrow marker
    svg.append('defs').append('marker')
      .attr('id', 'kg-arrow')
      .attr('viewBox', '0 -4 8 8')
      .attr('refX', 14)
      .attr('refY', 0)
      .attr('markerWidth', 5)
      .attr('markerHeight', 5)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8,0L0,4')
      .attr('fill', LINK_COLOR)
      .attr('opacity', 0.5);

    // ── Force simulation — exact settings from KnowledgeGraph.jsx reference ──
    // Deep-clone nodes/links so D3 can mutate x,y,vx,vy in place
    const simNodes = filteredData.nodes.map(n => ({ ...n }));
    const idToSim = new Map(simNodes.map(n => [n.id, n]));
    const simLinks = filteredData.links.map(l => ({
      ...l,
      source: idToSim.get(l.source?.id ?? l.source),
      target: idToSim.get(l.target?.id ?? l.target),
    })).filter(l => l.source && l.target);

    const simulation = d3.forceSimulation(simNodes)
      .force('link',
        d3.forceLink(simLinks)
          .id(d => d.id)
          .distance(d => 70 + Math.max(
            degree.get(d.source?.id ?? d.source) || 1,
            degree.get(d.target?.id ?? d.target) || 1
          ) * 2)
          .strength(0.35)
      )
      .force('charge', d3.forceManyBody().strength(-260).distanceMax(600))
      .force('collide', d3.forceCollide().radius(d => nodeRadius(d) + 6).strength(0.8))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('x', d3.forceX(width / 2).strength(0.025))
      .force('y', d3.forceY(height / 2).strength(0.025))
      .velocityDecay(0.45)
      .alphaDecay(0.025);

    simRef.current = simulation;

    // ── Draw links ────────────────────────────────────────────────────────────
    const linkSel = root.append('g')
      .selectAll('line')
      .data(simLinks)
      .join('line')
      .attr('stroke', LINK_COLOR)
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.45)
      .attr('marker-end', 'url(#kg-arrow)');

    // ── Draw nodes ────────────────────────────────────────────────────────────
    const nodeSel = root.append('g')
      .selectAll('circle')
      .data(simNodes)
      .join('circle')
      .attr('r', nodeRadius)
      .attr('fill', d => NODE_TYPE_COLORS[d.type] || '#94a3b8')
      .attr('stroke', d => degree.get(d.id) >= hubThreshold ? HUB_STROKE : (dark ? 'rgba(255,255,255,0.25)' : '#ffffff'))
      .attr('stroke-width', d => degree.get(d.id) >= hubThreshold ? 2.5 : 1.2)
      .style('cursor', 'pointer')
      .call(
        d3.drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.2).restart();
            d.fx = d.x; d.fy = d.y;
          })
          .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null; d.fy = null;
          })
      )
      .on('mouseenter', (event, d) => setHoveredId(d.id))
      .on('mouseleave', () => setHoveredId(null))
      .on('click', (event, d) => {
        event.stopPropagation();
        // Find the original node (with description etc) from filteredData
        const orig = filteredData.nodes.find(n => n.id === d.id);
        setSelectedNode(prev => prev?.id === d.id ? null : orig || d);
      });

    // ── Draw labels ───────────────────────────────────────────────────────────
    const labelSel = root.append('g')
      .selectAll('text')
      .data(simNodes)
      .join('text')
      .text(d => {
        const max = 20;
        return d.label.length > max ? d.label.slice(0, max - 1) + '…' : d.label;
      })
      .attr('font-size', 11)
      .attr('font-family', 'Outfit, Inter, system-ui, sans-serif')
      .attr('fill', LABEL_FILL)
      .attr('text-anchor', 'middle')
      .attr('pointer-events', 'none')
      .style('display', 'none')
      .style('paint-order', 'stroke')
      .style('stroke', LABEL_STROKE)
      .style('stroke-width', '3px');

    // ── Click background to deselect ─────────────────────────────────────────
    svg.on('click', () => setSelectedNode(null));

    // ── Simulation tick ───────────────────────────────────────────────────────
    simulation.on('tick', () => {
      linkSel
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);
      nodeSel.attr('cx', d => d.x).attr('cy', d => d.y);
      labelSel.attr('x', d => d.x).attr('y', d => d.y - nodeRadius(d) - 6);
    });

    return () => simulation.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredData, dims, degree, hubThreshold, theme]);

  // ── Hover effect (applied reactively without restarting sim) ─────────────
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    if (!svg.node()) return;

    const dark = isDark();
    const LINK_COLOR = dark ? '#4b5563' : '#b9bdd6';
    const activeSet = hoveredId ? new Set([hoveredId, ...(adjacency.get(hoveredId) || [])]) : null;

    svg.selectAll('circle')
      .attr('opacity', d => !activeSet || activeSet.has(d.id) ? 1 : 0.12);

    svg.selectAll('text')
      .style('display', d => activeSet && activeSet.has(d.id) ? 'block' : 'none');

    svg.selectAll('line')
      .attr('stroke-opacity', d => {
        if (!activeSet) return 0.45;
        const s = d.source?.id ?? d.source;
        const t = d.target?.id ?? d.target;
        return s === hoveredId || t === hoveredId ? 0.9 : 0.05;
      })
      .attr('stroke', d => {
        if (!activeSet) return LINK_COLOR;
        const s = d.source?.id ?? d.source;
        const t = d.target?.id ?? d.target;
        if (s === hoveredId || t === hoveredId) {
          const linkNode = filteredData.nodes.find(n => n.id === (s === hoveredId ? t : s));
          return NODE_TYPE_COLORS[linkNode?.type] || LINK_COLOR;
        }
        return LINK_COLOR;
      });
  }, [hoveredId, adjacency, filteredData.nodes, theme]);

  // ── Zoom controls ─────────────────────────────────────────────────────────
  const zoomIn = () => d3.select(svgRef.current).transition().duration(250).call(zoomRef.current.scaleBy, 1.3);
  const zoomOut = () => d3.select(svgRef.current).transition().duration(250).call(zoomRef.current.scaleBy, 0.77);
  const resetZoom = () => d3.select(svgRef.current).transition().duration(350).call(
    zoomRef.current.transform, d3.zoomIdentity
  );

  // ── Filter helpers ────────────────────────────────────────────────────────
  const toggleFilter = (type) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(type) && next.size > 1) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  const toggleAll = () =>
    setActiveFilters(prev =>
      prev.size === ALL_TYPES.length ? new Set(['NXPCompany']) : new Set(ALL_TYPES)
    );

  // ── Inspector panel data ─────────────────────────────────────────────────
  const connectedTo = useMemo(() => {
    if (!selectedNode) return [];
    return filteredData.links
      .filter(l => {
        const s = l.source?.id ?? l.source;
        const t = l.target?.id ?? l.target;
        return s === selectedNode.id || t === selectedNode.id;
      })
      .map(l => {
        const s = l.source?.id ?? l.source;
        const t = l.target?.id ?? l.target;
        const peerId = s === selectedNode.id ? t : s;
        const peer = filteredData.nodes.find(n => n.id === peerId);
        return { peer, label: l.label };
      })
      .filter(c => c.peer);
  }, [selectedNode, filteredData]);

  const riskBadge = selectedNode ? getRiskBadge(selectedNode.description) : null;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <h3 style={{ fontSize: '14px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <Database size={15} color="var(--accent-teal)" />
          NXP Strategic Knowledge Graph
          <span style={{
            fontSize: '10px', fontWeight: '600', color: 'var(--accent-teal)',
            background: 'var(--accent-teal-glow)', padding: '2px 8px', borderRadius: '999px'
          }}>
            {filteredData.nodes.length} nodes · {filteredData.links.length} edges
          </span>
        </h3>

        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {/* Search */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)',
            borderRadius: '20px', padding: '4px 10px',
          }}>
            <Search size={12} color="var(--text-muted)" />
            <input
              type="text" placeholder="Search nodes..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              style={{ fontSize: '12px', width: '120px', color: 'var(--text-primary)', background: 'none', border: 'none', outline: 'none' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ color: 'var(--text-muted)', display: 'flex', cursor: 'pointer' }}>
                <X size={11} />
              </button>
            )}
          </div>

          <button onClick={() => setShowFilter(p => !p)} style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            fontSize: '11px', fontWeight: '600',
            color: showFilter ? 'var(--accent-cyan)' : 'var(--text-secondary)',
            background: showFilter ? 'var(--accent-cyan-glow)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${showFilter ? 'var(--accent-cyan)' : 'var(--border-color)'}`,
            borderRadius: '20px', padding: '4px 10px', cursor: 'pointer'
          }}>
            <Filter size={11} /> Filter
          </button>
          <button onClick={zoomIn} title="Zoom In" style={{ color: 'var(--text-secondary)', padding: '6px', cursor: 'pointer', display: 'flex' }}><ZoomIn size={14} /></button>
          <button onClick={zoomOut} title="Zoom Out" style={{ color: 'var(--text-secondary)', padding: '6px', cursor: 'pointer', display: 'flex' }}><ZoomOut size={14} /></button>
          <button onClick={resetZoom} title="Reset View" style={{ color: 'var(--text-secondary)', padding: '6px', cursor: 'pointer', display: 'flex' }}><RefreshCw size={14} /></button>
        </div>
      </div>

      {/* ── Filter pill row ──────────────────────────────────────────────────── */}
      {showFilter && (
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '10px 12px',
          background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)', flexShrink: 0
        }}>
          <button onClick={toggleAll} style={{
            fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '999px', cursor: 'pointer',
            background: activeFilters.size === ALL_TYPES.length ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.12)', color: 'var(--text-secondary)'
          }}>
            {activeFilters.size === ALL_TYPES.length ? 'Deselect All' : 'Select All'}
          </button>
          {ALL_TYPES.map(type => {
            const color = NODE_TYPE_COLORS[type] || '#94a3b8';
            const active = activeFilters.has(type);
            const count = rawData.nodes.filter(n => n.type === type).length;
            if (!count) return null;
            return (
              <button key={type} onClick={() => toggleFilter(type)} style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '999px', cursor: 'pointer',
                background: active ? hexToRgba(color, 0.18) : 'rgba(0,0,0,0.2)',
                border: `1px solid ${active ? color : 'rgba(255,255,255,0.06)'}`,
                color: active ? color : 'var(--text-muted)',
                transition: 'all var(--transition-fast)'
              }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: active ? color : 'var(--text-muted)', display: 'inline-block', flexShrink: 0 }} />
                {NODE_TYPE_LABELS[type]}
                <span style={{ opacity: 0.6, fontWeight: 400 }}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Main area: SVG canvas + right panel ─────────────────────────────── */}
      <div style={{ display: 'flex', gap: '12px', flex: 1, minHeight: 0 }}>

        {/* SVG Graph Canvas */}
        <div ref={canvasRef} style={{
          flex: 1, position: 'relative',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          overflow: 'hidden', minHeight: '300px'
        }}>
          <svg
            ref={svgRef}
            style={{ width: '100%', height: dims.height, display: 'block' }}
          />
          <div style={{
            position: 'absolute', bottom: '10px', left: '12px',
            fontSize: '10px', color: 'var(--text-muted)', pointerEvents: 'none'
          }}>
            Scroll to zoom · Drag to pan · Click node to inspect
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ width: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>

          {/* Entity Legend */}
          <div style={{
            background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)', padding: '10px 12px', flexShrink: 0
          }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
              Entity Legend
            </div>
            {ALL_TYPES.map(type => {
              const color = NODE_TYPE_COLORS[type];
              const count = filteredData.nodes.filter(n => n.type === type).length;
              if (!count) return null;
              return (
                <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', marginBottom: '4px' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0, boxShadow: `0 0 4px ${color}` }} />
                  <span style={{ color: 'var(--text-secondary)', flex: 1 }}>{NODE_TYPE_LABELS[type]}</span>
                  <span style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{count}</span>
                </div>
              );
            })}
          </div>

          {/* Node Inspector */}
          <div style={{
            flex: 1, overflowY: 'auto',
            background: 'rgba(255,255,255,0.02)',
            border: `1px solid ${selectedNode ? (NODE_TYPE_COLORS[selectedNode.type] || 'var(--border-color)') + '55' : 'var(--border-color)'}`,
            borderRadius: 'var(--radius-md)', padding: '12px',
            transition: 'border-color var(--transition-fast)'
          }}>
            {selectedNode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Type + risk badges */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em',
                    color: NODE_TYPE_COLORS[selectedNode.type] || 'var(--accent-teal)',
                    background: hexToRgba(NODE_TYPE_COLORS[selectedNode.type] || '#14b8a6', 0.15),
                    padding: '2px 7px', borderRadius: '999px'
                  }}>
                    {NODE_TYPE_LABELS[selectedNode.type] || selectedNode.type}
                  </span>
                  {riskBadge && (
                    <span style={{
                      fontSize: '9px', fontWeight: '700', textTransform: 'uppercase',
                      color: riskBadge.color,
                      background: hexToRgba(riskBadge.color, 0.15),
                      padding: '2px 7px', borderRadius: '999px'
                    }}>
                      {riskBadge.label}
                    </span>
                  )}
                </div>

                {/* Node name */}
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', lineHeight: 1.3, margin: 0 }}>
                  {selectedNode.label}
                </h4>

                {/* Description */}
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.55', margin: 0 }}>
                  {selectedNode.description}
                </p>

                {/* Connections list */}
                {connectedTo.length > 0 && (
                  <div>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                      Connections ({connectedTo.length})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '160px', overflowY: 'auto' }}>
                      {connectedTo.map(({ peer, label }, i) => {
                        const tc = NODE_TYPE_COLORS[peer.type] || '#94a3b8';
                        const lc = LINK_TYPE_COLORS[label] || 'rgba(255,255,255,0.3)';
                        return (
                          <div key={i} onClick={() => setSelectedNode(peer)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '6px',
                              fontSize: '11px', padding: '4px 6px', borderRadius: 'var(--radius-sm)',
                              background: 'rgba(255,255,255,0.02)', cursor: 'pointer',
                              border: '1px solid transparent', transition: 'background var(--transition-fast)'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'var(--border-hover)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: tc, flexShrink: 0 }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '10.5px', fontWeight: '500' }}>
                                {peer.label}
                              </div>
                              <div style={{ color: lc, fontSize: '9px', fontFamily: 'monospace' }}>{label}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button onClick={() => setSelectedNode(null)} style={{
                  marginTop: '2px', fontSize: '11px', color: 'var(--text-muted)',
                  padding: '5px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)',
                  display: 'flex', alignItems: 'center', gap: '4px', alignSelf: 'flex-start'
                }}>
                  <X size={10} /> Deselect
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '8px', textAlign: 'center', minHeight: '120px' }}>
                <Database size={22} color="var(--text-muted)" strokeWidth={1.5} />
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                  Click any node to inspect its entity details and connections
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
