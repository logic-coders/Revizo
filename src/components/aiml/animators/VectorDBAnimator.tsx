"use client";

import React, { useState } from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "Layer 2 · Entry",
    title: "HNSW Starts at Sparse Express Highway (Top Layer)",
    narration:
      "Instead of scanning 10M vectors one-by-one (O(N)), HNSW skips across the graph on a sparse top layer with giant long-range jumps to reach the right neighborhood in 2 hops.",
    accent: "purple",
  },
  {
    label: "Layer 1 · Region",
    title: "Drops Down to Mid-Range Regional Layer",
    narration:
      "Once the greedy search stops getting closer on Layer 2, it drops straight down to the same node on Layer 1 where edges are shorter and denser, narrowing closer to query q.",
    accent: "blue",
  },
  {
    label: "Layer 0 · Exact",
    title: "Refines Inside Dense Bottom Layer (efSearch Beam)",
    narration:
      "Layer 0 holds ALL vectors. Using a priority queue of size efSearch (e.g., 64), it explores neighbors and returns the exact top-K nearest matches in ~8ms with ~98% recall.",
    accent: "green",
  },
  {
    label: "Metadata Filter",
    title: "Pre-Filter vs Post-Filter (Where Production Bugs Happen!)",
    narration:
      "If tenant='acme' owns only 1% of vectors, naive POST-filtering (grab top-10, then filter) often returns 0 results! Production DBs (Qdrant, pgvector, Pinecone) use filtered HNSW.",
    accent: "amber",
  },
];

const METRICS: Record<"cosine" | "dot" | "l2", { formula: string; best: string; scores: string[] }> = {
  cosine: {
    formula: "cos(θ) = (A·B) / (‖A‖‖B‖)  → range [-1, +1], higher is closer",
    best: "Best default for text/RAG embeddings (ignores vector length).",
    scores: ["0.94 (Match!)", "0.78 (Related)", "0.12 (Far)"],
  },
  dot: {
    formula: "A·B = Σ AᵢBᵢ  → fastest CPU/GPU math (same as cosine when normalized!)",
    best: "OpenAI & BGE normalized vectors — skips expensive sqrt() division.",
    scores: ["0.94 (Unit norm)", "0.78 (Unit norm)", "0.12 (Unit norm)"],
  },
  l2: {
    formula: "‖A−B‖₂ = √(Σ (Aᵢ−Bᵢ)²)  → range [0, ∞), LOWER is closer",
    best: "Useful when raw magnitude matters (images, audio, unnormalized features).",
    scores: ["0.35 (Closest)", "0.66 (Medium)", "1.33 (Far)"],
  },
};

export default function VectorDBAnimator() {
  const [metric, setMetric] = useState<"cosine" | "dot" | "l2">("cosine");
  const m = METRICS[metric];

  return (
    <AnimatorShell
      badge="Interactive Vector DB & HNSW Search"
      title="Inside a Vector Database: HNSW Multi-Layer Graph + Pre-Filtering"
      subtitle="See why HNSW searches 10M vectors in milliseconds instead of minutes — and why post-filtering breaks multi-tenant RAG"
      stages={STAGES}
      intervalMs={3000}
      renderStage={(step) => (
        <div className="vdb-wrap">
          {step < 3 ? (
            <svg viewBox="0 0 640 250" className="vdb-svg" role="img" aria-label="HNSW 3-layer graph">
              {/* 3 Perspective planes */}
              {[
                { y: 24, label: "Layer 2 (Express · Few nodes)", active: step === 0, color: "#a78bfa" },
                { y: 98, label: "Layer 1 (Regional · Medium)", active: step === 1, color: "#38bdf8" },
                { y: 172, label: "Layer 0 (All 10M vectors · Dense)", active: step === 2, color: "#34d399" },
              ].map((l) => (
                <g key={l.label}>
                  <rect
                    x="130"
                    y={l.y}
                    width="488"
                    height="56"
                    rx="10"
                    fill={l.active ? `${l.color}16` : "rgba(15,23,42,0.75)"}
                    stroke={l.active ? l.color : "rgba(148,163,184,0.22)"}
                    strokeWidth={l.active ? 2 : 1}
                  />
                  <text x="16" y={l.y + 32} fontSize="10.5" fontWeight="700" fill={l.active ? l.color : "#94a3b8"}>
                    {l.label}
                  </text>
                </g>
              ))}

              {/* Edges on Layer 2 */}
              <line x1="175" y1="52" x2="365" y2="52" stroke={step >= 0 ? "#a78bfa" : "#334155"} strokeWidth={step === 0 ? 3 : 1.5} />
              <line x1="365" y1="52" x2="555" y2="52" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />

              {/* Vertical drop 2 -> 1 */}
              <line x1="365" y1="52" x2="365" y2="126" stroke={step >= 1 ? "#38bdf8" : "#334155"} strokeWidth={step >= 1 ? 2.5 : 1} strokeDasharray="4 3" />

              {/* Edges on Layer 1 */}
              <line x1="175" y1="126" x2="275" y2="126" stroke="#334155" strokeWidth="1.4" />
              <line x1="275" y1="126" x2="365" y2="126" stroke="#334155" strokeWidth="1.4" />
              <line x1="365" y1="126" x2="465" y2="126" stroke={step >= 1 ? "#38bdf8" : "#334155"} strokeWidth={step === 1 ? 3 : 1.5} />
              <line x1="465" y1="126" x2="555" y2="126" stroke="#334155" strokeWidth="1.4" />

              {/* Vertical drop 1 -> 0 */}
              <line x1="465" y1="126" x2="465" y2="200" stroke={step >= 2 ? "#34d399" : "#334155"} strokeWidth={step >= 2 ? 2.5 : 1} strokeDasharray="4 3" />

              {/* Edges on Layer 0 */}
              {[175, 225, 275, 320, 365, 415, 465, 515, 555].slice(0, -1).map((x, idx) => (
                <line
                  key={x}
                  x1={x}
                  y1={200}
                  x2={[175, 225, 275, 320, 365, 415, 465, 515, 555][idx + 1]}
                  y2={200}
                  stroke={step === 2 && x >= 415 && x <= 515 ? "#34d399" : "#334155"}
                  strokeWidth={step === 2 && x >= 415 && x <= 515 ? 3 : 1.4}
                />
              ))}

              {/* Nodes */}
              {[175, 365, 555].map((x) => (
                <circle key={`l2-${x}`} cx={x} cy={52} r={x === 365 && step >= 0 ? 8 : 6} fill={x === 175 ? "#f8fafc" : x === 365 ? "#a78bfa" : "#475569"} />
              ))}
              {[175, 275, 365, 465, 555].map((x) => (
                <circle key={`l1-${x}`} cx={x} cy={126} r={x === 465 && step >= 1 ? 8 : 6} fill={x === 365 && step >= 1 ? "#38bdf8" : x === 465 && step >= 1 ? "#38bdf8" : "#475569"} />
              ))}
              {[175, 225, 275, 320, 365, 415, 465, 515, 555].map((x) => (
                <circle
                  key={`l0-${x}`}
                  cx={x}
                  cy={200}
                  r={x === 515 && step === 2 ? 9.5 : 5.5}
                  fill={x === 515 ? "#34d399" : step === 2 && (x === 465 || x === 415) ? "#6ee7b7" : "#475569"}
                  stroke={x === 515 && step === 2 ? "#fff" : undefined}
                  strokeWidth="2"
                />
              ))}

              {/* Labels */}
              <text x="160" y="39" fontSize="9.5" fill="#e2e8f0" fontWeight="700">Entry</text>
              <text x="342" y="39" fontSize="9.5" fill="#c4b5fd" fontWeight="700">Hop 1</text>
              <text x="444" y="113" fontSize="9.5" fill="#7dd3fc" fontWeight="700">Hop 2</text>
              <text x="488" y="220" fontSize="9.5" fill="#6ee7b7" fontWeight="800">Target ★ Top-1 Match</text>
            </svg>
          ) : (
            <div className="rag-mock-split">
              <div className="rag-chunk-card muted" style={{ borderColor: "rgba(248,113,113,0.45)" }}>
                <div className="rag-chunk-hdr">
                  <span style={{ color: "#f87171" }}>✗ Post-Filtering (Broken!)</span>
                  <span className="rag-chip-muted">Returns 0–1 docs</span>
                </div>
                <p>1. Search ALL 10M vectors blindly → top 10 belong to other tenants.</p>
                <p>2. Filter <code>WHERE tenant = &apos;acme&apos;</code> afterward → <strong>9 thrown away!</strong> Recall collapses.</p>
              </div>
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr">
                  <span>✓ Filtered HNSW / Pre-Filter (Production!)</span>
                  <span className="rag-chip-green">Exact 10/10 hits</span>
                </div>
                <p>1. Build bitset of valid IDs (<code>tenant=&apos;acme&apos; AND role=&apos;eng&apos;</code>) via inverted metadata index.</p>
                <p>2. Walk HNSW hops checking bitset inline (Qdrant ACORN / pgvector iterative scan) → <strong>secure &amp; high recall!</strong></p>
              </div>
            </div>
          )}

          {/* Distance Metric Switcher */}
          <div className="vdb-metric-bar">
            <div className="vdb-metric-tabs">
              {(["cosine", "dot", "l2"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`vdb-metric-btn ${metric === k ? "active" : ""}`}
                  onClick={() => setMetric(k)}
                >
                  {k === "cosine" ? "Cosine Similarity" : k === "dot" ? "Dot Product" : "Euclidean (L2)"}
                </button>
              ))}
            </div>
            <div className="vdb-metric-info">
              <code>{m.formula}</code>
              <span>{m.best}</span>
              <div className="vdb-scores-inline">
                <span>Paternity Doc: <strong>{m.scores[0]}</strong></span>
                <span>Maternity Doc: <strong>{m.scores[1]}</strong></span>
                <span>VPN Doc: <strong>{m.scores[2]}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
}
