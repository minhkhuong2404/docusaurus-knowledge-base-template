import React, { useState, useEffect } from 'react';

export type LlmTab = 'transformer' | 'kvcache' | 'sampling';

interface Props {
  initialTab?: LlmTab;
}

interface BlockStage {
  id: string;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  analogy: string;
  shape: string;
  detail: string;
}

const TRANSFORMER_STAGES: BlockStage[] = [
  {
    id: 'tok',
    label: 'BPE Tokens',
    subtitle: 'Subword IDs',
    x: 18,
    y: 78,
    w: 96,
    h: 56,
    color: '#38bdf8',
    analogy: 'Lego pieces: frequent English words get a single brick; rare or non-English words split into small letters.',
    shape: '[B, S] int32 token IDs',
    detail: 'Vocab size (e.g. 128K in Llama 3) trades embedding memory against sequence compression efficiency.'
  },
  {
    id: 'emb',
    label: 'Embed + RoPE',
    subtitle: 'Stream x₀',
    x: 138,
    y: 78,
    w: 102,
    h: 56,
    color: '#a78bfa',
    analogy: 'Every word gets a shared whiteboard, and RoPE turns each seat by an angle so attention measures relative distance.',
    shape: '[B, S, 4096] BF16',
    detail: 'Token embeddings initialize the residual stream. Modern models rotate Q and K inside attention via RoPE rather than adding fixed position vectors.'
  },
  {
    id: 'attn',
    label: 'Causal GQA',
    subtitle: 'RMSNorm → Attn',
    x: 266,
    y: 26,
    w: 112,
    h: 56,
    color: '#2dd4bf',
    analogy: 'Messengers copy relevant context from earlier whiteboards (future words are masked out).',
    shape: '32 Q heads / 8 KV heads',
    detail: 'Pre-Norm stabilizes deep stacks. Attention is the ONLY stage where tokens exchange information across positions.'
  },
  {
    id: 'mlp',
    label: 'SwiGLU / MoE',
    subtitle: 'RMSNorm → MLP',
    x: 266,
    y: 132,
    w: 112,
    h: 56,
    color: '#fbbf24',
    analogy: 'Specialists read each word whiteboard alone and write facts/features back (+ residual). In MoE, a router picks top-k experts.',
    shape: '2/3 of model params',
    detail: 'Holds most factual associations. Additive residual connections (+ x) prevent overwriting earlier features and keep gradients healthy.'
  },
  {
    id: 'logits',
    label: 'Unembed',
    subtitle: 'Logits → Softmax',
    x: 408,
    y: 78,
    w: 106,
    h: 56,
    color: '#34d399',
    analogy: 'Comparing the final whiteboard to every word in the dictionary to score next-word probabilities.',
    shape: '[B, 128256] probs',
    detail: 'Projects the final residual vector to vocabulary logits, then applies Temperature + Top-p sampling.'
  }
];

const MODEL_PRESETS = {
  llama3_8b: { name: 'Llama 3 8B (GQA)', paramsB: 8, layers: 32, kvHeads: 8, headDim: 128 },
  llama2_7b: { name: 'Llama 2 7B (MHA)', paramsB: 7, layers: 32, kvHeads: 32, headDim: 128 },
  llama3_70b: { name: 'Llama 3 70B (GQA)', paramsB: 70, layers: 80, kvHeads: 8, headDim: 128 }
} as const;

const CANDIDATE_TOKENS = [
  { token: 'black', logit: 4.6 },
  { token: 'white', logit: 3.9 },
  { token: 'brown', logit: 3.3 },
  { token: 'gray', logit: 2.5 },
  { token: 'sleeping', logit: 1.7 },
  { token: 'banana', logit: 0.2 }
];

export default function LlmTransformerInternalsDiagram({ initialTab = 'transformer' }: Props): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<LlmTab>(initialTab);
  const [selectedStage, setSelectedStage] = useState<string>('attn');
  const [animStep, setAnimStep] = useState<number>(-1);
  const [playing, setPlaying] = useState<boolean>(false);

  const [presetKey, setPresetKey] = useState<keyof typeof MODEL_PRESETS>('llama3_8b');
  const [seqLenK, setSeqLenK] = useState<number>(16);
  const [batchSize, setBatchSize] = useState<number>(8);

  const [temperature, setTemperature] = useState<number>(0.7);
  const [topP, setTopP] = useState<number>(0.90);
  const [precision, setPrecision] = useState<'FP32' | 'FP16' | 'INT8' | 'INT4'>('INT4');

  useEffect(() => {
    if (!playing) return;
    if (animStep >= TRANSFORMER_STAGES.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      const next = animStep + 1;
      setAnimStep(next);
      setSelectedStage(TRANSFORMER_STAGES[next].id);
    }, 850);
    return () => clearTimeout(timer);
  }, [playing, animStep]);

  const handleAnimate = () => {
    setAnimStep(0);
    setSelectedStage(TRANSFORMER_STAGES[0].id);
    setPlaying(true);
  };

  const stageObj = TRANSFORMER_STAGES.find((s) => s.id === selectedStage) ?? TRANSFORMER_STAGES[2];

  // KV Cache VRAM calculation (FP16 = 2 bytes per element)
  const preset = MODEL_PRESETS[presetKey];
  const seqTokens = seqLenK * 1024;
  const kvBytesPerTokenPerSeq = 2 * preset.layers * preset.kvHeads * preset.headDim * 2;
  const kvTotalGb = (kvBytesPerTokenPerSeq * seqTokens * batchSize) / (1024 ** 3);
  const weightsFp16Gb = preset.paramsB * 2;
  const weightsInt4Gb = preset.paramsB * 0.5;
  const totalVramFp16 = weightsFp16Gb + kvTotalGb;

  // Sampling probabilities
  const safeTemp = Math.max(0.05, temperature);
  const scaled = CANDIDATE_TOKENS.map((c) => Math.exp(c.logit / safeTemp));
  const sumExp = scaled.reduce((a, b) => a + b, 0);
  let cumulative = 0;
  const probs = CANDIDATE_TOKENS.map((c, idx) => {
    const p = temperature === 0 ? (idx === 0 ? 1 : 0) : scaled[idx] / sumExp;
    const kept = idx === 0 || cumulative < topP;
    cumulative += p;
    return { token: c.token, p, kept };
  });

  const bitsMap = { FP32: 32, FP16: 16, INT8: 8, INT4: 4 };
  const bits = bitsMap[precision];
  const size8bGb = ((8 * bits) / 8).toFixed(1);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .llm-split-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9 9h6v6H9z" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
        </svg>
        <span style={{ color: 'var(--ifm-color-content)', fontWeight: 700 }}>
          LLM Transformer Internals &amp; Inference Physics
        </span>
        {activeTab === 'transformer' && (
          <button
            onClick={handleAnimate}
            disabled={playing}
            style={{
              marginLeft: 'auto',
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              cursor: playing ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              fontSize: '12px',
              background: playing ? 'rgba(255,255,255,0.06)' : 'rgba(167,139,250,0.16)',
              color: playing ? 'var(--ifm-color-content-secondary)' : '#a78bfa',
              boxShadow: playing ? 'none' : '0 0 0 1.5px rgba(167,139,250,0.45)'
            }}
          >
            {playing ? 'Stepping…' : '▶ Animate Pass'}
          </button>
        )}
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          {[
            { id: 'transformer' as const, label: '1. Transformer Residual Stream', color: '#a78bfa' },
            { id: 'kvcache' as const, label: '2. KV Cache & Serving VRAM', color: '#38bdf8' },
            { id: 'sampling' as const, label: '3. Sampling & Quantization', color: '#34d399' }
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

        {activeTab === 'transformer' && (
          <div className="llm-split-grid" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', overflow: 'hidden' }}>
              <svg viewBox="0 0 532 225" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="llm-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="llm-arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2dd4bf" />
                  </marker>
                  <marker id="llm-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                  <marker id="llm-arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>

                {/* Main Residual Stream Highway */}
                <path d="M 118 106 L 132 106" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#llm-arr-sky)" />
                <path d="M 244 106 L 400 106" stroke="rgba(167,139,250,0.35)" strokeWidth="2.5" fill="none" />
                <path d="M 244 106 L 400 106" stroke="#34d399" strokeWidth="2" strokeDasharray="6 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#llm-arr-emerald)" />

                {/* Branch into Attention and back (+) */}
                <path d="M 252 106 L 262 62" stroke="#2dd4bf" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#llm-arr-teal)" />
                <path d="M 380 62 L 392 98" stroke="#2dd4bf" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#llm-arr-teal)" />

                {/* Branch into MLP and back (+) */}
                <path d="M 252 106 L 262 154" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#llm-arr-amber)" />
                <path d="M 380 154 L 392 114" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#llm-arr-amber)" />

                {/* Residual Add badge */}
                <circle cx="394" cy="106" r="10" fill="rgba(52,211,153,0.18)" stroke="#34d399" strokeWidth="1.4" />
                <text x="394" y="110" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">+</text>

                {TRANSFORMER_STAGES.map((st) => {
                  const isActive = selectedStage === st.id;
                  return (
                    <g key={st.id} onClick={() => setSelectedStage(st.id)} style={{ cursor: 'pointer' }}>
                      <rect
                        x={st.x}
                        y={st.y}
                        width={st.w}
                        height={st.h}
                        rx="8"
                        fill={isActive ? `${st.color}25` : 'rgba(15,23,42,0.85)'}
                        stroke={st.color}
                        strokeWidth={isActive ? 2.2 : 1.4}
                      />
                      <text x={st.x + st.w / 2} y={st.y + 24} textAnchor="middle" fill={st.color} fontSize="11.5" fontWeight="700">
                        {st.label}
                      </text>
                      <text x={st.x + st.w / 2} y={st.y + 42} textAnchor="middle" fill="#cbd5e1" fontSize="10">
                        {st.subtitle}
                      </text>
                    </g>
                  );
                })}
                <text x="16" y="212" fill="#94a3b8" fontSize="10">
                  Layers add updates onto the residual stream instead of overwriting it (repeat N=32–80 layers)
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-purple" style={{ minHeight: '215px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong style={{ fontSize: '13.5px', color: stageObj.color }}>{stageObj.label}</strong>
                <code style={{ fontSize: '10.5px', background: `${stageObj.color}18`, color: stageObj.color, padding: '2px 7px', borderRadius: '5px' }}>
                  {stageObj.shape}
                </code>
              </div>
              <p style={{ fontSize: '12px', color: '#e2e8f0', margin: '0 0 8px', lineHeight: 1.55 }}>
                <strong style={{ color: '#38bdf8' }}>Analogy:</strong> {stageObj.analogy}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--ifm-color-content-secondary)', margin: 0, lineHeight: 1.55 }}>
                <strong style={{ color: '#34d399' }}>Architecture Truth:</strong> {stageObj.detail}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'kvcache' && (
          <div className="llm-split-grid" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', padding: '10px' }}>
              <svg viewBox="0 0 430 198" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="kv-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="kv-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                </defs>

                {/* Phase 1: Prefill */}
                <rect x="16" y="20" width="122" height="62" rx="8" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="77" y="43" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="700">1. Prefill Prompt</text>
                <text x="77" y="61" textAnchor="middle" fill="#cbd5e1" fontSize="10">Parallel / Compute-Bound</text>

                {/* KV Cache Memory Block */}
                <rect x="168" y="20" width="112" height="62" rx="8" fill="rgba(167,139,250,0.14)" stroke="#a78bfa" strokeWidth="1.5" />
                <text x="224" y="43" textAnchor="middle" fill="#a78bfa" fontSize="11.5" fontWeight="700">KV Cache (HBM)</text>
                <text x="224" y="61" textAnchor="middle" fill="#e2e8f0" fontSize="10">{kvTotalGb.toFixed(1)} GB (FP16)</text>

                {/* Phase 2: Decode Loop */}
                <rect x="168" y="112" width="242" height="62" rx="8" fill="rgba(251,191,36,0.12)" stroke="#fbbf24" strokeWidth="1.5" />
                <text x="289" y="135" textAnchor="middle" fill="#fbbf24" fontSize="11.5" fontWeight="700">2. Decode 1 Token at a Time</text>
                <text x="289" y="153" textAnchor="middle" fill="#cbd5e1" fontSize="10">Reads ALL weights ({weightsFp16Gb} GB) + KV Cache per step</text>

                {/* Flowing arrows */}
                <path d="M 142 51 L 160 51" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#kv-arr-sky)" />
                <path d="M 224 88 L 224 104" stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 4" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#kv-arr-amber)" />

                <text x="16" y="190" fill="#94a3b8" fontSize="10">
                  Batching amortizes reading model weights across {batchSize} concurrent requests until compute-bound
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-blue" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                {(Object.keys(MODEL_PRESETS) as Array<keyof typeof MODEL_PRESETS>).map((k) => (
                  <button
                    key={k}
                    onClick={() => setPresetKey(k)}
                    style={{
                      flex: 1,
                      padding: '5px 6px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '10.5px',
                      fontWeight: 600,
                      background: presetKey === k ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.04)',
                      color: presetKey === k ? '#38bdf8' : '#cbd5e1',
                      boxShadow: presetKey === k ? '0 0 0 1px #38bdf8' : '0 0 0 1px rgba(255,255,255,0.08)'
                    }}
                  >
                    {MODEL_PRESETS[k].name.split(' (')[0]}
                  </button>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#e2e8f0' }}>
                  <span>Context Length</span>
                  <strong style={{ color: '#38bdf8' }}>{seqLenK}K tokens</strong>
                </div>
                <input type="range" min="1" max="128" step="1" value={seqLenK} onChange={(e) => setSeqLenK(parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#e2e8f0' }}>
                  <span>Concurrent Batch Size</span>
                  <strong style={{ color: '#fbbf24' }}>{batchSize} requests</strong>
                </div>
                <input type="range" min="1" max="64" step="1" value={batchSize} onChange={(e) => setBatchSize(parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: '#fbbf24' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px', fontSize: '11px' }}>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '6px 8px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8' }}>Weights (FP16 / INT4)</div>
                  <strong style={{ color: '#e2e8f0' }}>{weightsFp16Gb} GB / {weightsInt4Gb} GB</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '6px 8px', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8' }}>Total VRAM (FP16)</div>
                  <strong style={{ color: totalVramFp16 > 80 ? '#f87171' : '#34d399' }}>
                    {totalVramFp16.toFixed(1)} GB {totalVramFp16 > 80 ? '(>1x H100)' : '(Fits H100)'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sampling' && (
          <div className="llm-split-grid" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ borderRadius: '10px', padding: '10px' }}>
              <svg viewBox="0 0 420 198" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="samp-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>

                <text x="16" y="20" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
                  Prompt: &quot;the cat is ___&quot; → Softmax + Top-p ({topP.toFixed(2)})
                </text>

                {probs.map((item, idx) => {
                  const y = 36 + idx * 24;
                  const barW = Math.max(4, Math.round(item.p * 230));
                  const barColor = item.kept ? '#34d399' : '#94a3b8';
                  return (
                    <g key={item.token} opacity={item.kept ? 1 : 0.35}>
                      <text x="16" y={y + 13} fill="#e2e8f0" fontSize="11" fontFamily="monospace">{item.token}</text>
                      <rect x="86" y={y + 2} width={barW} height="14" rx="4" fill={barColor} />
                      <text x={94 + barW} y={y + 13} fill={item.kept ? '#34d399' : '#cbd5e1'} fontSize="10.5" fontWeight="600">
                        {(item.p * 100).toFixed(1)}% {item.kept ? '' : '(cut)'}
                      </text>
                    </g>
                  );
                })}

                <path d="M 355 44 L 385 44" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#samp-arr-green)" />
                <text x="16" y="190" fill="#94a3b8" fontSize="10">
                  T=0 picks greedily; Top-p trims the long tail dynamically based on model confidence
                </text>
              </svg>
            </div>

            <div className="interactive-diagram-details-card details-green" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#e2e8f0' }}>
                  <span>Temperature (T)</span>
                  <strong style={{ color: '#34d399' }}>{temperature.toFixed(1)}</strong>
                </div>
                <input type="range" min="0.0" max="2.0" step="0.1" value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#34d399' }} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#e2e8f0' }}>
                  <span>Nucleus Top-p Cutoff</span>
                  <strong style={{ color: '#38bdf8' }}>{topP.toFixed(2)}</strong>
                </div>
                <input type="range" min="0.50" max="1.00" step="0.05" value={topP} onChange={(e) => setTopP(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '8px' }}>
                <div style={{ fontSize: '11.5px', color: '#e2e8f0', fontWeight: 700, marginBottom: '6px' }}>
                  Weight Quantization (8B Model Footprint)
                </div>
                <div style={{ display: 'flex', gap: '5px', marginBottom: '6px' }}>
                  {(['FP32', 'FP16', 'INT8', 'INT4'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPrecision(p)}
                      style={{
                        flex: 1,
                        padding: '5px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        background: precision === p ? 'rgba(52,211,153,0.22)' : 'rgba(255,255,255,0.04)',
                        color: precision === p ? '#34d399' : '#cbd5e1',
                        boxShadow: precision === p ? '0 0 0 1px #34d399' : '0 0 0 1px rgba(255,255,255,0.08)'
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: '11.5px', color: '#cbd5e1', lineHeight: 1.5 }}>
                  8B Weight Memory: <strong style={{ color: '#34d399' }}>{size8bGb} GB</strong> ({bits} bits/weight).{' '}
                  {precision === 'INT4'
                    ? 'Sweet spot: ~4x smaller, dequantized in registers on the fly for faster memory-bound decoding.'
                    : precision === 'INT8'
                      ? 'Near-lossless quality with 2x bandwidth savings.'
                      : 'Full/half precision baseline; double memory bandwidth per token vs INT8.'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
