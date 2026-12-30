import React, { useEffect, useState } from 'react';

export interface FlowDiagramNode {
  label: string;
  sub?: string;
  detail?: string;
  level?: number;
}

interface InteractiveFlowDiagramProps {
  title: string;
  variant?: 'flow' | 'hierarchy';
  nodes: FlowDiagramNode[];
}

const ACCENT_CYCLE = ['#38bdf8', '#34d399', '#a78bfa', '#fbbf24', '#2dd4bf', '#f97316'];

function truncateSvgText(text: string, maxLen: number): string {
  if (!text) return '';
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export default function InteractiveFlowDiagram({
  title,
  variant = 'flow',
  nodes,
}: InteractiveFlowDiagramProps): React.JSX.Element {
  const safeNodes = Array.isArray(nodes) && nodes.length > 0 ? nodes.slice(0, 10) : [];
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing) return;
    if (activeIdx >= safeNodes.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveIdx((i) => Math.min(safeNodes.length - 1, i + 1));
    }, 950);
    return () => clearTimeout(timer);
  }, [playing, activeIdx, safeNodes.length]);

  const handleAnimate = () => {
    setActiveIdx(0);
    setPlaying(true);
  };

  const activeNode = safeNodes[activeIdx] || safeNodes[0];
  const activeColor = ACCENT_CYCLE[activeIdx % ACCENT_CYCLE.length];

  const rowHeight = 68;
  const topPad = 18;
  const svgHeight = Math.max(180, topPad * 2 + safeNodes.length * rowHeight - 14);
  const svgWidth = 480;

  return (
    <div
      className="interactive-diagram-container"
      style={{ fontFamily: 'var(--ifm-font-family-base)' }}
    >
      <style>{`
        .ifd-split {
          display: grid;
          grid-template-columns: 58% 42%;
          gap: 16px;
          align-items: start;
        }
        @media (max-width: 768px) {
          .ifd-split {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Header */}
      <div className="interactive-diagram-header">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {variant === 'hierarchy' ? (
            <>
              <rect x="9" y="3" width="6" height="5" rx="1" />
              <rect x="3" y="16" width="6" height="5" rx="1" />
              <rect x="15" y="16" width="6" height="5" rx="1" />
              <path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
            </>
          ) : (
            <>
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </>
          )}
        </svg>
        <span style={{ color: '#38bdf8', fontWeight: 700 }}>{title}</span>
        {safeNodes.length > 1 && (
          <button
            type="button"
            onClick={handleAnimate}
            disabled={playing}
            style={{
              marginLeft: 'auto',
              padding: '5px 12px',
              borderRadius: '8px',
              border: '1px solid #38bdf850',
              background: playing ? 'rgba(255,255,255,0.06)' : '#38bdf818',
              color: playing ? '#94a3b8' : '#38bdf8',
              fontWeight: 700,
              fontSize: '12px',
              cursor: playing ? 'not-allowed' : 'pointer',
            }}
          >
            {playing ? 'Animating...' : 'Animate Flow'}
          </button>
        )}
      </div>

      {/* Body Split */}
      <div className="ifd-split">
        <div
          className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg"
          style={{ padding: '10px' }}
        >
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="interactive-diagram-svg"
          >
            <defs>
              <marker
                id="ifd-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
              </marker>
              <marker
                id="ifd-arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94a3b8" />
              </marker>
            </defs>

            {/* Flowing Arrows Between Nodes */}
            {safeNodes.slice(0, -1).map((node, idx) => {
              const next = safeNodes[idx + 1];
              const y1 = topPad + idx * rowHeight + 48;
              const y2 = topPad + (idx + 1) * rowHeight - 4;
              const indent1 = variant === 'hierarchy' ? Math.min(3, node.level || 0) * 20 : 0;
              const indent2 = variant === 'hierarchy' ? Math.min(3, next.level || 0) * 20 : 0;
              const x1 = 44 + indent1;
              const x2 = 44 + indent2;
              const isHighlighted = idx < activeIdx;

              return (
                <path
                  key={`edge-${idx}`}
                  d={x1 === x2 ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} L ${x1} ${y1 + 8} L ${x2} ${y1 + 8} L ${x2} ${y2}`}
                  fill="none"
                  stroke={isHighlighted ? '#34d399' : '#94a3b8'}
                  strokeWidth={isHighlighted ? 2.2 : 1.5}
                  markerEnd={isHighlighted ? 'url(#ifd-arrow-active)' : 'url(#ifd-arrow-muted)'}
                  className="interactive-diagram-flowing-path"
                />
              );
            })}

            {/* Interactive Nodes */}
            {safeNodes.map((node, idx) => {
              const y = topPad + idx * rowHeight;
              const indent = variant === 'hierarchy' ? Math.min(3, node.level || 0) * 20 : 0;
              const x = 18 + indent;
              const boxW = svgWidth - x - 18;
              const isSelected = idx === activeIdx;
              const accent = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];

              return (
                <g
                  key={`node-${idx}`}
                  onClick={() => {
                    setPlaying(false);
                    setActiveIdx(idx);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={boxW}
                    height={46}
                    rx="9"
                    fill={isSelected ? `${accent}22` : 'rgba(15, 23, 42, 0.9)'}
                    stroke={isSelected ? accent : 'rgba(148, 163, 184, 0.32)'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <circle
                    cx={x + 18}
                    cy={y + 23}
                    r="10"
                    fill={isSelected ? accent : 'rgba(148, 163, 184, 0.18)'}
                  />
                  <text
                    x={x + 18}
                    y={y + 27}
                    textAnchor="middle"
                    fill={isSelected ? '#090b14' : '#e2e8f0'}
                    fontSize="10.5"
                    fontWeight="800"
                  >
                    {idx + 1}
                  </text>
                  <text
                    x={x + 36}
                    y={node.sub ? y + 20 : y + 27}
                    fill={isSelected ? '#ffffff' : '#e2e8f0'}
                    fontSize="12"
                    fontWeight="700"
                  >
                    {truncateSvgText(node.label, Math.max(26, Math.floor((boxW - 46) / 7.2)))}
                  </text>
                  {node.sub && (
                    <text
                      x={x + 36}
                      y={y + 37}
                      fill="#94a3b8"
                      fontSize="10.5"
                    >
                      {truncateSvgText(node.sub, Math.max(30, Math.floor((boxW - 46) / 6.3)))}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Details Panel */}
        {activeNode && (
          <div className="interactive-diagram-details-card">
            <div className="interactive-diagram-card-header">
              <span
                className="interactive-diagram-indicator-dot"
                style={{ color: activeColor }}
              />
              <h3 style={{ color: activeColor, fontSize: '1rem' }}>
                {variant === 'hierarchy' ? 'Node' : 'Stage'} {activeIdx + 1}: {activeNode.label}
              </h3>
            </div>
            {activeNode.sub && (
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#38bdf8',
                  marginBottom: '8px',
                }}
              >
                {activeNode.sub}
              </div>
            )}
            <p style={{ marginBottom: '12px' }}>
              {activeNode.detail || activeNode.sub || activeNode.label}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {safeNodes.map((_, idx) => {
                const c = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];
                const isSel = idx === activeIdx;
                return (
                  <button
                    key={`btn-${idx}`}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveIdx(idx);
                    }}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '6px',
                      border: isSel ? `1px solid ${c}` : '1px solid rgba(255,255,255,0.12)',
                      background: isSel ? `${c}22` : 'transparent',
                      color: isSel ? c : '#94a3b8',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    #{idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <p className="interactive-diagram-helper-text">
        Click any {variant === 'hierarchy' ? 'hierarchy node' : 'stage'} or press Animate Flow to inspect step-by-step execution.
      </p>
    </div>
  );
}
