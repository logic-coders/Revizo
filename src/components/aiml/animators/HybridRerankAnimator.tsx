"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "User Query",
    title: "Real Engineering Query Mixing Exact Code + Concept",
    narration:
      "Query: 'HTTP 429 retry backoff policy'. Notice it has an exact literal code ('429') AND a concept ('backoff policy'). Pure vector search often drops exact error codes!",
    accent: "blue",
  },
  {
    label: "BM25 Keyword",
    title: "Lexical Search (BM25) Nails Exact Error Codes",
    narration:
      "BM25 matches exact token frequency ('429', 'retry'). It promotes the incident runbook containing literal '429', yet misses a great doc that only says 'throttling & exponential pause'.",
    accent: "amber",
  },
  {
    label: "Dense Vector",
    title: "Semantic Search Catches Synonyms & Meaning",
    narration:
      "Dense embeddings understand 'rate limiting', 'throttling', and 'exponential pause' mean backoff — yet miss literal '429' when phrasing looks generic.",
    accent: "purple",
  },
  {
    label: "RRF Fusion",
    title: "Reciprocal Rank Fusion Merges Both Without Scale Bugs",
    narration:
      "BM25 scores (0..25) and Cosine scores (0..1) cannot be added directly. RRF adds 1 / (60 + rank) from each list — rewarding docs that rank well in BOTH!",
    accent: "blue",
  },
  {
    label: "Cross-Encoder",
    title: "Reranker Reads [Query + Doc] Jointly for Final Top-3",
    narration:
      "A cross-encoder (Cohere Rerank / BGE-Reranker) runs full self-attention across query+chunk pairs and promotes the exact retry-backoff doc cleanly to #1!",
    accent: "green",
  },
];

const DOCS = [
  { id: "D1", title: "API Gateway Guide: Throttling & Exponential Pause", bm25Rank: 5, bm25: 18, denseRank: 1, dense: 93, rrf: "0.0318", rerank: 96, keep: true, hit: "Strong meaning match + explains jitter" },
  { id: "D2", title: "Runbook #12: Fixing HTTP 429 Too Many Requests", bm25Rank: 1, bm25: 96, denseRank: 2, dense: 88, rrf: "0.0325", rerank: 98, keep: true, hit: "Exact 429 + Retry-After header + backoff formula!" },
  { id: "D3", title: "Changelog v2.4: Bumped 429 Alert Threshold", bm25Rank: 2, bm25: 84, denseRank: 4, dense: 42, rrf: "0.0318", rerank: 28, keep: false, hit: "Mentions 429, zero retry guidance (dropped!)" },
  { id: "D4", title: "SDK Config: Retry Count & Timeout Defaults", bm25Rank: 3, bm25: 72, denseRank: 3, dense: 76, rrf: "0.0317", rerank: 84, keep: true, hit: "Code defaults for exponential retry" },
];

export default function HybridRerankAnimator() {
  return (
    <AnimatorShell
      badge="Interactive Retrieval Lab"
      title="BM25 vs Dense Vector vs RRF Fusion vs Cross-Encoder Rerank"
      subtitle='Query: "HTTP 429 retry backoff policy" — watch how each stage shifts the ranking'
      stages={STAGES}
      intervalMs={3000}
      renderStage={(step) => {
        const sorted = [...DOCS].sort((a, b) => {
          if (step === 1) return a.bm25Rank - b.bm25Rank;
          if (step === 2) return a.denseRank - b.denseRank;
          if (step === 3) return parseFloat(b.rrf) - parseFloat(a.rrf);
          if (step === 4) return b.rerank - a.rerank;
          return 0;
        });

        return (
          <div className="rag-rerank-list">
            {step === 0 && (
              <div className="rag-chunk-card blue" style={{ marginBottom: 10 }}>
                <div className="rag-chunk-hdr"><span>Query Input</span><span className="rag-chip-blue">Dual Intent</span></div>
                <p>
                  <mark className="rag-overlap">&quot;HTTP 429&quot;</mark> (exact literal code → BM25 shines) + <strong>&quot;retry backoff policy&quot;</strong> (conceptual → Dense shines)
                </p>
              </div>
            )}
            {step === 3 && (
              <div className="rag-rrf-formula">
                <code>RRF(doc) = 1 / (60 + rank_BM25) + 1 / (60 + rank_Dense)</code>
              </div>
            )}
            {sorted.map((d, idx) => {
              const barPct = step === 1 ? d.bm25 : step === 2 ? d.dense : step === 4 ? d.rerank : (parseFloat(d.rrf) / 0.034) * 100;
              const barColor = step === 1 ? "#fbbf24" : step === 2 ? "#a78bfa" : step === 3 ? "#38bdf8" : step === 4 ? (d.keep ? "#34d399" : "#f87171") : "#64748b";
              const metricText =
                step === 1
                  ? `BM25 #${d.bm25Rank} (${d.bm25}%)`
                  : step === 2
                  ? `Vec #${d.denseRank} (0.${d.dense})`
                  : step === 3
                  ? `RRF ${d.rrf}`
                  : step === 4
                  ? `${d.keep ? "KEEP" : "DROP"} · 0.${d.rerank}`
                  : "Candidate";
              return (
                <div key={d.id} className={`rag-rr-row ${step === 4 ? (d.keep ? "keep" : "drop") : ""}`}>
                  <span className="rag-rr-rank">#{idx + 1} · {d.id}</span>
                  <div className="rag-rr-body">
                    <div className="rag-rr-title">{d.title}</div>
                    <div className="rag-rr-note">{d.hit}</div>
                    <div className="rag-rr-bar-wrap">
                      <div className="rag-rr-bar" style={{ width: `${Math.min(100, barPct)}%`, background: barColor }} />
                    </div>
                  </div>
                  <div className="rag-rr-scores">
                    <strong style={{ color: barColor }}>{metricText}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        );
      }}
    />
  );
}
