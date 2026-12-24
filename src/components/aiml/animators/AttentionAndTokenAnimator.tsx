"use client";

import React, { useState } from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const TOKENS = ["The", "cat", "sat", "because", "it", "was", "tired"];

// Row-wise self-attention weights illustrating pronoun coreference ("it" -> "cat")
const ATTN: number[][] = [
  [0.85, 0.05, 0.02, 0.02, 0.02, 0.02, 0.02],
  [0.12, 0.72, 0.06, 0.02, 0.04, 0.02, 0.02],
  [0.04, 0.48, 0.36, 0.03, 0.03, 0.03, 0.03],
  [0.03, 0.14, 0.38, 0.30, 0.05, 0.05, 0.05],
  [0.04, 0.62, 0.08, 0.08, 0.12, 0.03, 0.03],
  [0.02, 0.22, 0.08, 0.05, 0.41, 0.16, 0.06],
  [0.02, 0.34, 0.06, 0.06, 0.26, 0.10, 0.16],
];

const STAGES: AnimatorStage[] = [
  { label: "BPE Tokens", title: "Step 1: Subword Tokenization (Text → Integer IDs)", narration: "LLMs never read letters or whole dictionaries — Byte-Pair Encoding slices common words intact and splits rare words cleanly into subword IDs.", accent: "blue" },
  { label: "Self-Attention", title: 'Step 2: Click Any Token — See "it" Resolve Directly to "cat"!', narration: "Self-attention computes Q·Kᵀ / √dₖ across tokens so pronouns, verbs, and distant constraints pass meaning directly without sequential RNN bottlenecks.", accent: "purple" },
  { label: "Next Token T", title: "Step 3: Temperature Reshapes Next-Token Probabilities", narration: "Drag Temperature down to 0.0 for deterministic SQL/JSON calls, or raise to 1.2 for creative phrasing (paired with Top-p to filter garbage tails).", accent: "green" },
];

export default function AttentionAndTokenAnimator() {
  const [selectedTok, setSelectedTok] = useState(4); // "it"
  const [temp, setTemp] = useState(0.7);

  const logits = [
    { tok: "asleep", z: 4.1 },
    { tok: "hungry", z: 3.1 },
    { tok: "purring", z: 2.3 },
    { tok: "cold", z: 1.4 },
    { tok: "purple", z: -0.6 },
  ];

  const probs = (() => {
    const t = Math.max(0.05, temp);
    const ex = logits.map((l) => Math.exp(l.z / t));
    const sum = ex.reduce((a, b) => a + b, 0);
    return logits.map((l, i) => ({ ...l, p: ex[i] / sum }));
  })();

  return (
    <AnimatorShell
      badge="Interactive LLM Internals"
      title="Tokenization, Self-Attention Coreference & Temperature Sampling"
      subtitle="See how text turns into IDs, how 'it' attends to 'cat', and how Temperature changes outputs live"
      stages={STAGES}
      intervalMs={3500}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          {step === 0 && (
            <div className="rag-chunk-card blue">
              <div className="rag-chunk-hdr"><span>BPE Tokenizer Example</span><span className="rag-chip-blue">6 words → 8 tokens</span></div>
              <div className="tok-pills-row">
                {[
                  { t: "Transform", id: "14820", c: "#38bdf8" },
                  { t: "ers", id: "388", c: "#a78bfa" },
                  { t: " scale", id: "4721", c: "#34d399" },
                  { t: " eff", id: "1940", c: "#fbbf24" },
                  { t: "ort", id: "498", c: "#f472b6" },
                  { t: "lessly", id: "11082", c: "#60a5fa" },
                  { t: "!", id: "0", c: "#94a3b8" },
                ].map((x) => (
                  <div key={x.id} className="tok-pill" style={{ borderColor: x.c, background: `${x.c}1c` }}>
                    <span className="tok-str">&quot;{x.t}&quot;</span>
                    <code className="tok-id">#{x.id}</code>
                  </div>
                ))}
              </div>
              <div className="rag-tip-line">Rough pricing rule of thumb: <strong>100 tokens ≈ 75 English words</strong> (~1.33 tokens/word).</div>
            </div>
          )}

          {step === 1 && (
            <div className="rag-chunk-card">
              <div className="rag-chunk-hdr"><span>Click a word below to inspect its attention focus</span><span className="rag-chip-blue">Focus: &quot;{TOKENS[selectedTok]}&quot;</span></div>
              <div className="attn-row">
                {TOKENS.map((tok, i) => {
                  const w = ATTN[selectedTok][i];
                  return (
                    <button
                      key={`${tok}-${i}`}
                      type="button"
                      className={`attn-btn ${i === selectedTok ? "sel" : ""}`}
                      style={{ background: `rgba(56, 189, 248, ${Math.min(0.85, w * 1.15)})` }}
                      onClick={() => setSelectedTok(i)}
                    >
                      <strong>{tok}</strong>
                      <span>{(w * 100).toFixed(0)}%</span>
                    </button>
                  );
                })}
              </div>
              <div className="rag-tip-line">
                Click <strong>&quot;it&quot;</strong> → <strong>62%</strong> attention weight jumps directly to <strong>&quot;cat&quot;</strong>! That resolves coreference in O(1) path length.
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rag-rerank-list">
              <div className="temp-slider-bar">
                <label htmlFor="temp-slider">Temperature <strong>T = {temp.toFixed(2)}</strong></label>
                <input
                  id="temp-slider"
                  type="range"
                  min="0.05"
                  max="1.8"
                  step="0.05"
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                />
                <span className="rag-chip-muted">{temp < 0.3 ? "Deterministic (SQL/JSON)" : temp < 0.9 ? "Balanced RAG" : "Creative / Risky"}</span>
              </div>
              {probs.map((item) => (
                <div key={item.tok} className="rag-ci-row">
                  <span className="rag-ci-lbl">&quot;{item.tok}&quot;</span>
                  <div className="rag-ci-bars">
                    <div className="rag-ci-line">
                      <div style={{ width: `${Math.max(1, item.p * 100)}%`, background: item.tok === "purple" ? "#f87171" : "#34d399" }} />
                      <span>{(item.p * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    />
  );
}
