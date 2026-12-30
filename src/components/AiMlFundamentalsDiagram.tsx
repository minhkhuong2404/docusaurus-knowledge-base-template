import React, { useState } from 'react';

export type AiMlTab = 'lifecycle' | 'gradient' | 'metrics';

interface Props {
  initialTab?: AiMlTab;
}

interface LifecycleNode {
  id: string;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  analogy: string;
  mechanics: string;
  pitfall: string;
}

const LIFECYCLE_NODES: LifecycleNode[] = [
  {
    id: 'data',
    label: '1. Raw Data',
    subtitle: 'Features + Labels',
    x: 20,
    y: 35,
    w: 118,
    h: 58,
    color: '#38bdf8',
    analogy: 'Showing a child hundreds of labeled photos of dogs vs. cats instead of writing a rulebook.',
    mechanics: 'Split strictly into Train / Validation / Held-Out Test before any normalization or feature scaling to avoid leakage.',
    pitfall: 'Data leakage (fitting scalers on full dataset) or under-represented groups causing silent group accuracy collapse.'
  },
  {
    id: 'model',
    label: '2. Parameters θ',
    subtitle: 'Weights & Bias',
    x: 175,
    y: 35,
    w: 122,
    h: 58,
    color: '#a78bfa',
    analogy: 'Two radio knobs (slope and intercept) or millions of ruler-line neurons combining into curved boundaries.',
    mechanics: 'Forward pass computes y_hat = f_θ(x). Single neurons are linear; multi-layer networks need non-linear activations (ReLU/GELU/tanh) to solve XOR.',
    pitfall: 'Unbounded flexibility (high-degree polynomials or unregularized deep nets) memorizes training noise.'
  },
  {
    id: 'loss',
    label: '3. Loss L(θ)',
    subtitle: 'Error Score',
    x: 334,
    y: 35,
    w: 118,
    h: 58,
    color: '#fbbf24',
    analogy: 'How loud the radio static is: one scalar number summarizing how wrong current predictions are.',
    mechanics: 'Regression uses MSE (1/N Σ(y - y_hat)²); classification uses Cross-Entropy (-Σ y log p) for sharp gradient signals.',
    pitfall: 'Training loss always falls with capacity—relying on training loss alone hides catastrophic overfitting.'
  },
  {
    id: 'grad',
    label: '4. Gradient Step',
    subtitle: 'θ ← θ - α∇L',
    x: 175,
    y: 145,
    w: 122,
    h: 58,
    color: '#2dd4bf',
    analogy: 'Walking downhill in thick fog: feel the slope under your feet and step opposite the incline.',
    mechanics: 'Backpropagation applies the chain rule from loss backward to compute ∂L/∂θ; AdamW adapts per-parameter step sizes with momentum.',
    pitfall: 'Learning rate α too high overshoots and diverges; α too low stalls in flat plateaus or saddle points.'
  },
  {
    id: 'eval',
    label: '5. Held-Out Eval',
    subtitle: 'Precision / Recall',
    x: 334,
    y: 145,
    w: 118,
    h: 58,
    color: '#34d399',
    analogy: 'Grading a student on brand-new exam problems rather than memorized homework sheets.',
    mechanics: 'Evaluate generalization on unseen data; tune probability threshold τ to balance False Positives vs. False Negatives.',
    pitfall: 'Evaluating imbalanced datasets (e.g., 1% fraud) with raw accuracy rewards a lazy classifier that predicts 0% fraud.'
  },
  {
    id: 'prod',
    label: '6. Inference',
    subtitle: 'Serve & Monitor',
    x: 486,
    y: 90,
    w: 108,
    h: 58,
    color: '#f472b6',
    analogy: 'Deploying the trained apprentice into production while checking its performance across every user group.',
    mechanics: 'Monitor feature drift, calibration shift, and disaggregated accuracy per demographic/cohort slice.',
    pitfall: 'Distribution shift or missing cohorts in training data produces confident errors at scale.'
  }
];

function computeLoss(w: number): number {
  return Number((0.45 * w * w).toFixed(3));
}

export default function AiMlFundamentalsDiagram({ initialTab = 'lifecycle' }: Props): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<AiMlTab>(initialTab);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('model');
  const [learningRate, setLearningRate] = useState<number>(0.25);
  const [polyDegree, setPolyDegree] = useState<1 | 3 | 9>(3);
  const [threshold, setThreshold] = useState<number>(0.50);
  const [lazyMode, setLazyMode] = useState<boolean>(false);

  const selectedNode = LIFECYCLE_NODES.find((n) => n.id === selectedNodeId) ?? LIFECYCLE_NODES[1];

  // Simulate 6 steps of gradient descent on L(w) = 0.45 * w^2, dL/dw = 0.9 * w
  const trajectory: number[] = [3.6];
  for (let i = 0; i < 6; i++) {
    const prev = trajectory[trajectory.length - 1];
    const next = prev - learningRate * (1.8 * prev);
    trajectory.push(Math.max(-4.5, Math.min(4.5, next)));
  }
  const finalW = trajectory[trajectory.length - 1];
  const finalLoss = computeLoss(finalW);
  const isDiverging = learningRate >= 1.05;
  const isOscillating = learningRate > 0.56 && learningRate < 1.05;

  const polyStats =
    polyDegree === 1
      ? { label: 'Underfitting (High Bias)', trainErr: '0.42', testErr: '0.45', color: '#fbbf24', note: 'Straight line misses the true curve—high error on both train and test.' }
      : polyDegree === 3
        ? { label: 'Balanced Generalization', trainErr: '0.07', testErr: '0.09', color: '#34d399', note: 'Captures underlying signal without chasing random sample noise.' }
        : { label: 'Overfitting (High Variance)', trainErr: '0.00', testErr: '0.68', color: '#f87171', note: 'Wiggles through every training dot (0.00 train error) and explodes on unseen test data.' };

  // Imbalanced dataset: 10 positives (spam/fraud), 90 negatives
  // Scores modeled monotonically with threshold
  const tp = lazyMode ? 0 : Math.max(0, Math.min(10, Math.round(10 * (1 - Math.pow(threshold, 1.35)))));
  const fn = 10 - tp;
  const fp = lazyMode ? 0 : Math.max(0, Math.min(90, Math.round(90 * Math.pow(1 - threshold, 2.6))));
  const tn = 90 - fp;
  const accuracy = (((tp + tn) / 100) * 100).toFixed(1);
  const precision = tp + fp === 0 ? 'N/A (0 flagged)' : `${((tp / (tp + fp)) * 100).toFixed(1)}%`;
  const recall = `${((tp / 10) * 100).toFixed(1)}%`;
  const pNum = tp + fp === 0 ? 0 : tp / (tp + fp);
  const rNum = tp / 10;
  const f1 = pNum + rNum === 0 ? '0.0%' : `${(((2 * pNum * rNum) / (pNum + rNum)) * 100).toFixed(1)}%`;

  const wToSvgX = (w: number): number => 210 + (w / 4.5) * 175;
  const lossToSvgY = (l: number): number => 170 - Math.min(130, l * 16);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .ai-ml-split-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
        <span style={{ color: 'var(--ifm-color-content)', fontWeight: 700 }}>
          AI &amp; ML Fundamentals Interactive Simulator
        </span>
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          {[
            { id: 'lifecycle' as const, label: '1. Training Lifecycle', color: '#38bdf8' },
            { id: 'gradient' as const, label: '2. Gradient Descent & Overfitting', color: '#a78bfa' },
            { id: 'metrics' as const, label: '3. Threshold, Precision & Recall', color: '#34d399' }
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
                boxShadow: activeTab === tab.id ? `0 0 0 1.5px ${tab.color}50` : '0 0 0 1px rgba(255,255,255,0.08)',
                transition: 'all 0.2s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'lifecycle' && (
          <div className="ai-ml-split-grid" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', overflow: 'hidden' }}>
              <svg viewBox="0 0 610 230" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="aiml-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="aiml-arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2dd4bf" />
                  </marker>
                  <marker id="aiml-arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="aiml-arr-pink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f472b6" />
                  </marker>
                </defs>

                {/* Data -> Model */}
                <path d="M 144 64 L 166 64" stroke="rgba(56,189,248,0.25)" strokeWidth="2" fill="none" />
                <path d="M 144 64 L 166 64" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-sky)" />

                {/* Model -> Loss */}
                <path d="M 303 64 L 325 64" stroke="rgba(56,189,248,0.25)" strokeWidth="2" fill="none" />
                <path d="M 303 64 L 325 64" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-sky)" />

                {/* Loss -> Gradient Step */}
                <path d="M 393 99 L 393 122 L 306 168" stroke="rgba(45,212,191,0.25)" strokeWidth="2" fill="none" />
                <path d="M 393 99 L 393 122 L 306 168" stroke="#2dd4bf" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-teal)" />

                {/* Gradient Step -> Model (Feedback loop) */}
                <path d="M 236 139 L 236 102" stroke="rgba(45,212,191,0.25)" strokeWidth="2" fill="none" />
                <path d="M 236 139 L 236 102" stroke="#2dd4bf" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-teal)" />

                {/* Gradient/Trained -> Eval */}
                <path d="M 303 174 L 325 174" stroke="rgba(52,211,153,0.25)" strokeWidth="2" fill="none" />
                <path d="M 303 174 L 325 174" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-emerald)" />

                {/* Eval -> Prod */}
                <path d="M 458 174 L 478 142" stroke="rgba(244,114,182,0.25)" strokeWidth="2" fill="none" />
                <path d="M 458 174 L 478 142" stroke="#f472b6" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-pink)" />

                {LIFECYCLE_NODES.map((n) => {
                  const isActive = selectedNodeId === n.id;
                  return (
                    <g key={n.id} onClick={() => setSelectedNodeId(n.id)} style={{ cursor: 'pointer' }}>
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
                      <text x={n.x + n.w / 2} y={n.y + 24} textAnchor="middle" fill={n.color} fontSize="11.5" fontWeight="700">
                        {n.label}
                      </text>
                      <text x={n.x + n.w / 2} y={n.y + 42} textAnchor="middle" fill="#cbd5e1" fontSize="10">
                        {n.subtitle}
                      </text>
                    </g>
                  );
                })}
                <text x="15" y="218" fill="#94a3b8" fontSize="10">
                  Hierarchy: AI ⊃ Machine Learning ⊃ Deep Learning ⊃ LLMs (click any stage)
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-blue" style={{ minHeight: '220px' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: selectedNode.color, marginBottom: '8px' }}>
                {selectedNode.label} — {selectedNode.subtitle}
              </div>
              <div style={{ fontSize: '12px', color: '#e2e8f0', marginBottom: '8px', lineHeight: 1.55 }}>
                <strong style={{ color: '#38bdf8' }}>Everyday Analogy:</strong> {selectedNode.analogy}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ifm-color-content-secondary)', marginBottom: '8px', lineHeight: 1.55 }}>
                <strong style={{ color: '#34d399' }}>Under the Hood:</strong> {selectedNode.mechanics}
              </div>
              <div style={{ fontSize: '11.5px', color: '#fca5a5', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.28)', borderRadius: '6px', padding: '7px 9px', lineHeight: 1.5 }}>
                <strong>Production Pitfall:</strong> {selectedNode.pitfall}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gradient' && (
          <div className="ai-ml-split-grid" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', padding: '10px' }}>
              <svg viewBox="0 0 420 205" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="aiml-arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
                  </marker>
                  <marker id="aiml-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>

                {/* Axes */}
                <line x1="25" y1="175" x2="395" y2="175" stroke="#94a3b8" strokeWidth="1" opacity="0.45" />
                <line x1="210" y1="20" x2="210" y2="180" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />

                {/* Loss Parabola L(w) = 0.45 * w^2 */}
                <path
                  d="M 35 28 Q 210 312 385 28"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  opacity="0.7"
                />

                {/* Flowing step-by-step gradient descent arrows */}
                {trajectory.slice(0, -1).map((w0, idx) => {
                  const w1 = trajectory[idx + 1];
                  const x1 = wToSvgX(w0);
                  const y1 = lossToSvgY(computeLoss(w0));
                  const x2 = wToSvgX(w1);
                  const y2 = lossToSvgY(computeLoss(w1));
                  const stepColor = isDiverging ? '#f87171' : '#a78bfa';
                  return (
                    <g key={idx}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stepColor} strokeWidth="1.8" strokeDasharray="4 3" className="interactive-diagram-flowing-path" markerEnd={isDiverging ? 'url(#aiml-arr-red)' : 'url(#aiml-arr-purple)'} />
                      <circle cx={x1} cy={y1} r="3.5" fill="#fbbf24" />
                    </g>
                  );
                })}
                <circle cx={wToSvgX(finalW)} cy={lossToSvgY(finalLoss)} r="5.5" fill={isDiverging ? '#f87171' : '#34d399'} />

                <text x="210" y="195" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
                  Parameter w (Global Minimum at w = 0)
                </text>
                <text x="32" y="20" fill="#38bdf8" fontSize="10.5" fontWeight="600">
                  Loss L(w)
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-purple" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#e2e8f0', marginBottom: '4px' }}>
                  <span>Learning Rate (α)</span>
                  <strong style={{ color: isDiverging ? '#f87171' : isOscillating ? '#fbbf24' : '#34d399' }}>{learningRate.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1.15"
                  step="0.05"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: '#a78bfa' }}
                />
                <div style={{ fontSize: '11.5px', color: 'var(--ifm-color-content-secondary)', marginTop: '4px' }}>
                  Status:{' '}
                  <strong style={{ color: isDiverging ? '#f87171' : isOscillating ? '#fbbf24' : '#34d399' }}>
                    {isDiverging ? 'Overshooting & Diverging!' : isOscillating ? 'Oscillating Across Valley' : 'Smooth Convergence'}
                  </strong>{' '}
                  (Loss after 6 steps: <code>{finalLoss}</code>)
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>
                  Model Flexibility (Overfitting U-Curve)
                </div>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  {([1, 3, 9] as const).map((deg) => (
                    <button
                      key={deg}
                      onClick={() => setPolyDegree(deg)}
                      style={{
                        flex: 1,
                        padding: '5px 8px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: polyDegree === deg ? 'rgba(167,139,250,0.22)' : 'rgba(255,255,255,0.04)',
                        color: polyDegree === deg ? '#a78bfa' : '#cbd5e1',
                        boxShadow: polyDegree === deg ? '0 0 0 1px #a78bfa' : '0 0 0 1px rgba(255,255,255,0.08)'
                      }}
                    >
                      Deg {deg}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: '12px', color: polyStats.color, fontWeight: 700 }}>{polyStats.label}</div>
                <div style={{ fontSize: '11.5px', color: '#cbd5e1', margin: '4px 0' }}>
                  Train Error: <strong>{polyStats.trainErr}</strong> &nbsp;|&nbsp; Held-Out Test Error: <strong style={{ color: polyStats.color }}>{polyStats.testErr}</strong>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--ifm-color-content-secondary)', lineHeight: 1.5 }}>{polyStats.note}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="ai-ml-split-grid" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', padding: '10px' }}>
              <svg viewBox="0 0 420 200" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="aiml-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                  <marker id="aiml-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>

                {/* Input batch box */}
                <rect x="14" y="68" width="98" height="58" rx="8" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="63" y="92" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="700">100 Emails</text>
                <text x="63" y="109" textAnchor="middle" fill="#cbd5e1" fontSize="10">10 Spam, 90 Ham</text>

                {/* Threshold Gate */}
                <rect x="150" y="68" width="110" height="58" rx="8" fill="rgba(251,191,36,0.12)" stroke="#fbbf24" strokeWidth="1.5" />
                <text x="205" y="92" textAnchor="middle" fill="#fbbf24" fontSize="11.5" fontWeight="700">
                  {lazyMode ? 'Lazy: Flag 0' : `Score ≥ ${threshold.toFixed(2)}`}
                </text>
                <text x="205" y="109" textAnchor="middle" fill="#cbd5e1" fontSize="10">Decision Gate</text>

                {/* Output Boxes */}
                <rect x="298" y="24" width="108" height="58" rx="8" fill="rgba(52,211,153,0.12)" stroke="#34d399" strokeWidth="1.5" />
                <text x="352" y="47" textAnchor="middle" fill="#34d399" fontSize="11.5" fontWeight="700">Flagged: {tp + fp}</text>
                <text x="352" y="65" textAnchor="middle" fill="#e2e8f0" fontSize="10">TP={tp} | FP={fp}</text>

                <rect x="298" y="116" width="108" height="58" rx="8" fill="rgba(248,113,113,0.10)" stroke="#f87171" strokeWidth="1.5" />
                <text x="352" y="139" textAnchor="middle" fill="#f87171" fontSize="11.5" fontWeight="700">Ignored: {fn + tn}</text>
                <text x="352" y="157" textAnchor="middle" fill="#e2e8f0" fontSize="10">FN={fn} | TN={tn}</text>

                {/* Flowing Arrows */}
                <path d="M 118 97 L 142 97" stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-amber)" />
                <path d="M 266 84 L 290 58" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-green)" />
                <path d="M 266 110 L 290 140" stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#aiml-arr-amber)" />

                <text x="14" y="192" fill="#94a3b8" fontSize="10">
                  Lower threshold catches more positives (Recall ↑) but triggers more false alarms (Precision ↓)
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-green" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#e2e8f0', marginBottom: '4px' }}>
                  <span>Classification Threshold (τ)</span>
                  <strong style={{ color: '#fbbf24' }}>{lazyMode ? 'Disabled (Lazy)' : threshold.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.90"
                  step="0.05"
                  value={threshold}
                  disabled={lazyMode}
                  onChange={(e) => setThreshold(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: '#34d399' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11.5px' }}>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '7px 9px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '10px' }}>Accuracy</div>
                  <strong style={{ color: '#e2e8f0' }}>{accuracy}%</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '7px 9px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '10px' }}>F1 Score</div>
                  <strong style={{ color: '#38bdf8' }}>{f1}</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '7px 9px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '10px' }}>Precision (TP / Flagged)</div>
                  <strong style={{ color: '#fbbf24' }}>{precision}</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '7px 9px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '10px' }}>Recall (TP / Actual)</div>
                  <strong style={{ color: '#34d399' }}>{recall}</strong>
                </div>
              </div>

              <button
                onClick={() => setLazyMode(!lazyMode)}
                style={{
                  padding: '7px 10px',
                  borderRadius: '7px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  background: lazyMode ? 'rgba(248,113,113,0.2)' : 'rgba(255,255,255,0.06)',
                  color: lazyMode ? '#f87171' : '#cbd5e1',
                  boxShadow: lazyMode ? '0 0 0 1px #f87171' : '0 0 0 1px rgba(255,255,255,0.1)'
                }}
              >
                {lazyMode ? '✓ Lazy Model Active (90% Accuracy, 0% Recall!)' : 'Test Lazy Model (Always Predict Negative)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
