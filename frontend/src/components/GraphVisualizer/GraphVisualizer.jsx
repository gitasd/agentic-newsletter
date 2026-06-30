import React, { useState } from 'react';
import { GitPullRequest, Database } from 'lucide-react';

const INITIAL_NODES = [
  { id: 'nxp', label: 'NXP Semiconductors', type: 'company', x: 200, y: 150, description: 'Industry leader in automotive MCUs.' },
  { id: 'comp_x', label: 'Competitor X', type: 'company', x: 80, y: 80, description: 'Aggressively entering Edge AI silicon domains.' },
  { id: 'edge_ai', label: 'Edge AI Processor', type: 'technology', x: 320, y: 70, description: 'On-device neural inference acceleration.' },
  { id: 'auto_mcu', label: 'Automotive MCU', type: 'market', x: 120, y: 220, description: 'Core functional safety vehicle microcontrollers.' },
  { id: 'rag_node', label: 'Hybrid RAG Pipeline', type: 'system', x: 280, y: 230, description: 'Stategraph routing system with SQLite memory.' }
];

const INITIAL_EDGES = [
  { source: 'nxp', target: 'auto_mcu', label: 'LEADS_MARKET' },
  { source: 'comp_x', target: 'edge_ai', label: 'LAUNCHED_PRODUCT' },
  { source: 'comp_x', target: 'auto_mcu', label: 'TARGETS_COMPETITION' },
  { source: 'nxp', target: 'edge_ai', label: 'DEVELOPING_INTEGRATION' },
  { source: 'rag_node', target: 'nxp', label: 'CONTEXTUALIZES' }
];

export function GraphVisualizer() {
  const [selectedNode, setSelectedNode] = useState(null);

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  const isEdgeHighlighted = (edge) => {
    if (!selectedNode) return false;
    return edge.source === selectedNode.id || edge.target === selectedNode.id;
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Database size={16} color="var(--accent-teal)" /> Strategic Knowledge Graph Visualizer (Neo4j Mock)
      </h3>
      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        Interactive map of retrieved entities and relationships. Click on any node to trace relationships.
      </p>

      {/* SVG Drawing Canvas */}
      <div style={{ flex: 1, position: 'relative', background: 'rgba(0, 0, 0, 0.25)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', minHeight: '260px' }}>
        <svg width="100%" height="100%" viewBox="0 0 400 300" style={{ overflow: 'visible' }}>
          {/* Draw Edges */}
          {INITIAL_EDGES.map((edge, index) => {
            const sourceNode = INITIAL_NODES.find(n => n.id === edge.source);
            const targetNode = INITIAL_NODES.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;

            const highlighted = isEdgeHighlighted(edge);
            return (
              <g key={`edge-${index}`}>
                <line 
                  x1={sourceNode.x} 
                  y1={sourceNode.y} 
                  x2={targetNode.x} 
                  y2={targetNode.y} 
                  stroke={highlighted ? 'var(--accent-teal)' : 'rgba(255, 255, 255, 0.15)'}
                  strokeWidth={highlighted ? 2.5 : 1.5}
                  style={{ transition: 'stroke 0.2s ease, stroke-width 0.2s ease' }}
                />
                {/* Edge Label */}
                <text 
                  x={(sourceNode.x + targetNode.x) / 2} 
                  y={(sourceNode.y + targetNode.y) / 2 - 5}
                  fill={highlighted ? 'var(--accent-teal)' : 'var(--text-muted)'}
                  fontSize="8px"
                  textAnchor="middle"
                  style={{ transition: 'fill 0.2s ease', fontWeight: highlighted ? 'bold' : 'normal' }}
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Draw Nodes */}
          {INITIAL_NODES.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            let nodeColor = 'var(--text-secondary)';
            if (node.type === 'company') nodeColor = 'var(--accent-cyan)';
            if (node.type === 'technology') nodeColor = 'var(--accent-teal)';
            if (node.type === 'market') nodeColor = 'var(--state-warning)';
            if (node.type === 'system') nodeColor = 'var(--state-success)';

            return (
              <g 
                key={node.id} 
                onClick={() => handleNodeClick(node)}
                style={{ cursor: 'pointer' }}
              >
                {/* Hover circle */}
                <circle 
                  cx={node.x} 
                  cy={node.y} 
                  r={isSelected ? 16 : 10} 
                  fill={nodeColor}
                  opacity={isSelected ? 0.3 : 0.8}
                  style={{ transition: 'r 0.2s ease, opacity 0.2s ease' }}
                />
                <circle 
                  cx={node.x} 
                  cy={node.y} 
                  r={6} 
                  fill="var(--bg-primary)"
                  stroke={nodeColor}
                  strokeWidth={2}
                />
                {/* Label text */}
                <text 
                  x={node.x} 
                  y={node.y - 18}
                  fill="var(--text-primary)"
                  fontSize="9px"
                  fontWeight={isSelected ? 'bold' : '500'}
                  textAnchor="middle"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector */}
      <div style={{ marginTop: '12px', minHeight: '60px', background: 'rgba(255, 255, 255, 0.02)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
        {selectedNode ? (
          <div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-teal)', textTransform: 'uppercase' }}>
              {selectedNode.type} Node
            </span>
            <h4 style={{ fontSize: '13px', fontWeight: '600', marginTop: '2px' }}>{selectedNode.label}</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>{selectedNode.description}</p>
          </div>
        ) : (
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', paddingTop: '10px' }}>
            Click on a graph node to inspect details.
          </p>
        )}
      </div>
    </div>
  );
}
