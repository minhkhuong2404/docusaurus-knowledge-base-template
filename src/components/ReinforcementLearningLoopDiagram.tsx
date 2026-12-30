import React, { useState } from 'react';

export type RlTab = 'mdp' | 'sarsa' | 'algorithms';

interface Props {
  initialTab?: RlTab;
}

interface AlgoNode {
  id: string;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  policyType: string;
  pitfall: string;
  useCase: string;
}

const ALGO_NODES: AlgoNode[] = [
  {
    id: 'bandits',
    label: 'Bandits',
    subtitle: 'Stateless Explore/Exploit',
    x: 18,
    y: 26,
    w: 128,
    h: 56,
    color: '#38bdf8',
    policyType: 'ε-greedy, UCB, Thompson Sampling',
    pitfall: 'Setting ε=0 prematurely locks onto a lucky early arm with linear regret.',
    useCase: 'A/B testing, ad placement, dynamic recommendation routing.'
  },
  {
    id: 'dp',
    label: 'Dynamic Prog.',
    subtitle: 'Value & Policy Iteration',
    x: 174,
    y: 26,
    w: 132,
    h: 56,
    color: '#a78bfa',
    policyType: 'Planning (Requires Known P, R)',
    pitfall: 'Curse of dimensionality: cannot enumerate millions of states; technically planning, not RL.',
    useCase: 'Grid shortest paths, tabular inventory control with known transition dynamics.'
  },
  {
    id: 'td',
    label: 'Q-Learning / DQN',
    subtitle: 'Off-Policy TD Control',
    x: 334,
    y: 26,
    w: 132,
    h: 56,
    color: '#fbbf24',
    policyType: 'Off-Policy Value-Based',
    pitfall: 'Deadly Triad (function approx + bootstrapping + off-policy) diverges without Replay Buffer & Target Net.',
    useCase: 'Discrete-action Atari games, traffic signal optimization, discrete scheduling.'
  },
  {
    id: 'dyna',
    label: 'Model-Based Dyna',
    subtitle: 'Learn World + Plan',
    x: 174,
    y: 126,
    w: 132,
    h: 56,
    color: '#2dd4bf',
    policyType: 'Real + Imagined Rollouts',
    pitfall: 'Compounding model errors during long imagined rollouts mislead the policy.',
    useCase: 'Sample-expensive robotics, AlphaZero / MuZero tree search planning.'
  },
  {
    id: 'pg',
    label: 'PPO / GRPO',
    subtitle: 'Policy Gradient / Actor-Critic',
    x: 334,
    y: 126,
    w: 132,
    h: 56,
    color: '#34d399',
    policyType: 'On-Policy Direct Policy Optimization',
    pitfall: 'High gradient variance without baselines/advantages; large steps collapse policy unless clipped.',
    useCase: 'Continuous robotics control, LLM alignment (RLHF), reasoning models (RLVR / GRPO).'
  }
];

export default function ReinforcementLearningLoopDiagram({ initialTab = 'mdp' }: Props): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<RlTab>(initialTab);
  const [gamma, setGamma] = useState<number>(0.80);
  const [epsilon, setEpsilon] = useState<number>(0.10);
  const [selectedAlgo, setSelectedAlgo] = useState<string>('pg');

  // Near coin (+2 after 1 step => +2 * gamma^0) vs Far chest (+10 after 6 steps => +10 * gamma^5)
  const nearValue = 2.0;
  const farValue = 10.0 * Math.pow(gamma, 5);
  const horizon = gamma >= 0.999 ? '∞' : (1 / (1 - gamma)).toFixed(1);

  // Cliff walking online return intuition
  const qLearningFallProb = Math.min(95, Math.round((1 - Math.pow(1 - epsilon * 0.45, 5)) * 100));
  const qOnlineReturn = Math.round(-13 - epsilon * 360);
  const sarsaOnlineReturn = Math.round(-17 - epsilon * 25);

  const algoObj = ALGO_NODES.find((a) => a.id === selectedAlgo) ?? ALGO_NODES[4];

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .rl-split-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
        <span style={{ color: 'var(--ifm-color-content)', fontWeight: 700 }}>
          Reinforcement Learning: MDP Loop, SARSA vs. Q-Learning &amp; Taxonomy
        </span>
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          {[
            { id: 'mdp' as const, label: '1. MDP Loop & Discounting (γ)', color: '#38bdf8' },
            { id: 'sarsa' as const, label: '2. SARSA vs. Q-Learning (Cliff)', color: '#fbbf24' },
            { id: 'algorithms' as const, label: '3. RL Algorithm Taxonomy', color: '#34d399' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: '1 1 160px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '12px',
                background: activeTab === tab.id ? `${tab.color}18` : 'rgba(255,255,255,0.04)',
                color: activeTab === tab.id ? tab.color : 'var(--ifm-color-content-secondary)',
                boxShadow: activeTab === tab.id ? `0 0 0 1.5px ${tab.color}50` : '0 0 0 1px rgba(255,255,255,0.08)'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'mdp' && (
          <div className="rl-split-grid" style={{ display: 'grid', gridTemplateColumns: '56% 44%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', padding: '10px' }}>
              <svg viewBox="0 0 430 198" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="rl-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="rl-arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>

                {/* Agent */}
                <rect x="20" y="28" width="142" height="58" rx="8" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="91" y="52" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">Agent (Policy π)</text>
                <text x="91" y="69" textAnchor="middle" fill="#cbd5e1" fontSize="10">Picks action a_t ~ π(a|s_t)</text>

                {/* Environment */}
                <rect x="268" y="28" width="142" height="58" rx="8" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="1.5" />
                <text x="339" y="52" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">Environment</text>
                <text x="339" y="69" textAnchor="middle" fill="#cbd5e1" fontSize="10">P(s&apos;|s,a) &amp; Reward r_t</text>

                {/* Bellman Estimator */}
                <rect x="135" y="122" width="160" height="54" rx="8" fill="rgba(167,139,250,0.14)" stroke="#a78bfa" strokeWidth="1.5" />
                <text x="215" y="145" textAnchor="middle" fill="#a78bfa" fontSize="11.5" fontWeight="700">Return &amp; Value Update</text>
                <text x="215" y="162" textAnchor="middle" fill="#e2e8f0" fontSize="10">G_t = r_t + γr_(t+1) + γ²…</text>

                {/* Action Arrow */}
                <path d="M 168 57 L 260 57" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rl-arr-sky)" />
                <text x="214" y="47" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="600">Action a_t</text>

                {/* Reward + Next State Arrows */}
                <path d="M 339 92 L 339 149 L 303 149" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rl-arr-emerald)" />
                <path d="M 129 149 L 91 149 L 91 94" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rl-arr-sky)" />

                <text x="16" y="191" fill="#94a3b8" fontSize="10">
                  MDP Tuple (S, A, P, R, γ): Rewards only say how good an outcome was, never which action was better
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-blue" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#e2e8f0', marginBottom: '4px' }}>
                  <span>Discount Factor (γ)</span>
                  <strong style={{ color: '#38bdf8' }}>{gamma.toFixed(2)} (Horizon ≈ {horizon} steps)</strong>
                </div>
                <input type="range" min="0.00" max="0.99" step="0.01" value={gamma} onChange={(e) => setGamma(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>

              <div style={{ fontSize: '11.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
                <strong style={{ color: '#fbbf24' }}>Near vs. Far Choice:</strong>{' '}
                Coin (+2 now) = <strong>{nearValue.toFixed(2)}</strong> vs. Chest (+10 in 6 steps) ={' '}
                <strong style={{ color: farValue > nearValue ? '#34d399' : '#f87171' }}>{farValue.toFixed(2)}</strong>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '8px 10px', borderRadius: '7px', fontSize: '11.5px', color: '#e2e8f0' }}>
                Agent chooses:{' '}
                <strong style={{ color: farValue > nearValue ? '#34d399' : '#fbbf24' }}>
                  {farValue > nearValue ? 'Far Chest (+10) — Patient planning!' : 'Near Coin (+2) — Myopic preference!'}
                </strong>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--ifm-color-content-secondary)', lineHeight: 1.5 }}>
                γ → 1 increases variance over long noisy trajectories; pick the smallest γ covering true task delay.
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sarsa' && (
          <div className="rl-split-grid" style={{ display: 'grid', gridTemplateColumns: '56% 44%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', padding: '10px' }}>
              <svg viewBox="0 0 430 198" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="cliff-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="cliff-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>

                {/* 4x6 Grid cells */}
                {[0, 1, 2, 3].map((row) =>
                  [0, 1, 2, 3, 4, 5].map((col) => {
                    const x = 35 + col * 60;
                    const y = 16 + row * 38;
                    const isCliff = row === 3 && col >= 1 && col <= 4;
                    const isStart = row === 3 && col === 0;
                    const isGoal = row === 3 && col === 5;
                    const fill = isCliff
                      ? 'rgba(248,113,113,0.22)'
                      : isStart
                        ? 'rgba(56,189,248,0.20)'
                        : isGoal
                          ? 'rgba(52,211,153,0.22)'
                          : 'rgba(15,23,42,0.75)';
                    return (
                      <g key={`${row}-${col}`}>
                        <rect x={x} y={y} width="56" height="34" rx="4" fill={fill} stroke={isCliff ? '#f87171' : 'rgba(255,255,255,0.14)'} strokeWidth="1" />
                        {isStart && <text x={x + 28} y={y + 21} textAnchor="middle" fill="#38bdf8" fontSize="10.5" fontWeight="700">START</text>}
                        {isGoal && <text x={x + 28} y={y + 21} textAnchor="middle" fill="#34d399" fontSize="10.5" fontWeight="700">GOAL</text>}
                        {isCliff && <text x={x + 28} y={y + 21} textAnchor="middle" fill="#f87171" fontSize="10">CLIFF</text>}
                      </g>
                    );
                  })
                )}

                {/* SARSA Safe Path (Top corridor) */}
                <path d="M 63 130 L 63 33 L 363 33 L 363 122" stroke="#34d399" strokeWidth="2.4" strokeDasharray="6 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#cliff-arr-green)" />

                {/* Q-Learning Risky Edge Path */}
                <path d="M 75 136 L 75 108 L 351 108 L 351 124" stroke="#f87171" strokeWidth="2.4" strokeDasharray="6 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#cliff-arr-red)" />

                <text x="16" y="186" fill="#94a3b8" fontSize="10">
                  Green: SARSA (safe upper path) &nbsp;|&nbsp; Red: Q-Learning (hugs cliff edge)
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-yellow" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#e2e8f0', marginBottom: '4px' }}>
                  <span>Exploration Noise (ε)</span>
                  <strong style={{ color: '#fbbf24' }}>{(epsilon * 100).toFixed(0)}%</strong>
                </div>
                <input type="range" min="0.00" max="0.30" step="0.02" value={epsilon} onChange={(e) => setEpsilon(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#fbbf24' }} />
              </div>

              <div style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.3)', borderRadius: '7px', padding: '8px 10px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#34d399' }}>SARSA (On-Policy)</div>
                <div style={{ fontSize: '11px', color: '#e2e8f0', marginTop: '2px' }}>
                  Target: <code>r + γ Q(s&apos;, a&apos;)</code> &nbsp;|&nbsp; Avg Return: <strong>{sarsaOnlineReturn}</strong>
                </div>
              </div>

              <div style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: '7px', padding: '8px 10px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#f87171' }}>Q-Learning (Off-Policy)</div>
                <div style={{ fontSize: '11px', color: '#e2e8f0', marginTop: '2px' }}>
                  Target: <code>r + γ max Q(s&apos;, a)</code> &nbsp;|&nbsp; Avg Return: <strong>{qOnlineReturn}</strong>
                </div>
                <div style={{ fontSize: '10.5px', color: '#fca5a5', marginTop: '3px' }}>
                  Episode cliff-fall risk during ε-exploration: <strong>{qLearningFallProb}%</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'algorithms' && (
          <div className="rl-split-grid" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', overflow: 'hidden' }}>
              <svg viewBox="0 0 485 205" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="tax-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="tax-arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2dd4bf" />
                  </marker>
                  <marker id="tax-arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>

                <path d="M 150 54 L 168 54" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tax-arr-sky)" />
                <path d="M 310 54 L 328 54" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tax-arr-sky)" />
                <path d="M 240 86 L 240 118" stroke="#2dd4bf" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tax-arr-teal)" />
                <path d="M 310 154 L 328 154" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tax-arr-emerald)" />

                {ALGO_NODES.map((n) => {
                  const isActive = selectedAlgo === n.id;
                  return (
                    <g key={n.id} onClick={() => setSelectedAlgo(n.id)} style={{ cursor: 'pointer' }}>
                      <rect
                        x={n.x}
                        y={n.y}
                        width={n.w}
                        height={n.h}
                        rx="8"
                        fill={isActive ? `${n.color}25` : 'rgba(15,23,42,0.85)'}
                        stroke={n.color}
                        strokeWidth={isActive ? 2.2 : 1.4}
                      />
                      <text x={n.x + n.w / 2} y={n.y + 23} textAnchor="middle" fill={n.color} fontSize="11.5" fontWeight="700">
                        {n.label}
                      </text>
                      <text x={n.x + n.w / 2} y={n.y + 41} textAnchor="middle" fill="#cbd5e1" fontSize="10">
                        {n.subtitle}
                      </text>
                    </g>
                  );
                })}
                <text x="16" y="196" fill="#94a3b8" fontSize="10">
                  Click any family to inspect sample efficiency, stability hazards, and production use
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-green" style={{ minHeight: '198px' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: algoObj.color, marginBottom: '6px' }}>
                {algoObj.label} — {algoObj.subtitle}
              </div>
              <div style={{ fontSize: '11.5px', color: '#38bdf8', marginBottom: '8px', fontWeight: 600 }}>
                Class: {algoObj.policyType}
              </div>
              <p style={{ fontSize: '12px', color: '#e2e8f0', margin: '0 0 8px', lineHeight: 1.5 }}>
                <strong style={{ color: '#34d399' }}>Production Use:</strong> {algoObj.useCase}
              </p>
              <div style={{ fontSize: '11.5px', color: '#fca5a5', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.28)', borderRadius: '6px', padding: '7px 9px', lineHeight: 1.5 }}>
                <strong>Stability / Scaling Pitfall:</strong> {algoObj.pitfall}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
