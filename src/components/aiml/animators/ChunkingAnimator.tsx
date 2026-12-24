"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "Fixed-Size",
    title: "Fixed Character/Token Window (Naive Baseline)",
    narration:
      "Cuts rigidly every N characters — fast and trivial, but slices right through sentences and tables ('6 weeks of paid...' | '...paternity leave'). Retrieval accuracy tanks.",
    accent: "red",
  },
  {
    label: "Recursive",
    title: "Recursive Character Splitting (Best Default Starting Point)",
    narration:
      "Tries splitting on paragraphs (\\n\\n) first, then newlines (\\n), then sentences (. ), then words — with 10–15% overlap so facts near edges stay intact.",
    accent: "blue",
  },
  {
    label: "Semantic",
    title: "Semantic Chunking (Split on Embedding Cosine Drops)",
    narration:
      "Embeds every sentence and measures similarity to its neighbor. Wherever similarity drops sharply (e.g. 0.81 → 0.24 between Leave and VPN), it creates a crisp topic boundary.",
    accent: "purple",
  },
  {
    label: "Parent-Child",
    title: "Parent–Child / Contextual Retrieval (Best Production Recall)",
    narration:
      "Index TINY 150-token child chunks for laser-sharp vector matching — then hand the LLM the full 800-token parent section + prepended doc context so nothing lacks surrounding rules!",
    accent: "green",
  },
];

export default function ChunkingAnimator() {
  return (
    <AnimatorShell
      badge="Interactive Chunking Comparator"
      title="Same PDF Paragraph Sliced 4 Different Ways — See Why Strategy Changes Recall"
      subtitle="Watch where naive fixed cutting destroys meaning vs how Semantic & Parent–Child keep rules complete"
      stages={STAGES}
      intervalMs={3200}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          {step === 0 && (
            <>
              <div className="rag-chunk-card" style={{ borderColor: "rgba(248,113,113,0.45)" }}>
                <div className="rag-chunk-hdr"><span>Chunk 1 (cut @ 100 chars)</span><span className="rag-chip-muted" style={{ color: "#fca5a5" }}>✗ Sentence broken!</span></div>
                <p>4.2 Parental Leave. Employees get 16 weeks maternity leave. Fathers receive <strong>6 weeks of pai</strong></p>
              </div>
              <div className="rag-chunk-card" style={{ borderColor: "rgba(248,113,113,0.45)" }}>
                <div className="rag-chunk-hdr"><span>Chunk 2 (cut @ 200 chars)</span><span className="rag-chip-muted" style={{ color: "#fca5a5" }}>✗ Mixed two topics!</span></div>
                <p><strong>d paternity leave</strong> usable in 12 months. 8.1 VPN Policy: Use WireGuard on all laptops.</p>
              </div>
              <div className="rag-tip-line" style={{ color: "#fca5a5" }}>
                Vector embedding for Chunk 2 blends &quot;paternity&quot; + &quot;WireGuard VPN&quot; into muddy noise!
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="rag-chunk-card blue">
                <div className="rag-chunk-hdr"><span>Chunk 1 · ~400 tokens (split at \n\n)</span><span className="rag-chip-blue">Intact sentences</span></div>
                <p>4.2 Parental Leave. Employees get 16 weeks maternity leave. <mark className="rag-overlap">Fathers receive 6 weeks of paid paternity leave usable in 12 months.</mark></p>
              </div>
              <div className="rag-chunk-card blue">
                <div className="rag-chunk-hdr"><span>Chunk 2 · overlap=50 tokens</span><span className="rag-chip-blue">Safe edge context</span></div>
                <p><mark className="rag-overlap">usable in 12 months.</mark> Submit requests with 14 days advance notice through Workday.</p>
              </div>
              <div className="rag-tip-line">Start every new RAG app here (`RecursiveCharacterTextSplitter(chunk_size=500, overlap=60)`) and benchmark before complicating!</div>
            </>
          )}

          {step === 2 && (
            <div className="rag-embed-layout">
              <div className="rag-sim-bars">
                {[
                  { pair: "S1↔S2 (Maternity → Paternity)", val: 0.81, split: false },
                  { pair: "S2↔S3 (Paternity → 14d Notice)", val: 0.77, split: false },
                  { pair: "S3↔S4 (Notice → WireGuard VPN)", val: 0.24, split: true },
                  { pair: "S4↔S5 (VPN → SSH Keys)", val: 0.79, split: false },
                ].map((r) => (
                  <div key={r.pair} className="rag-sim-row">
                    <span>{r.pair}</span>
                    <div className="rag-rr-bar-wrap" style={{ flex: 1 }}>
                      <div className="rag-rr-bar" style={{ width: `${r.val * 100}%`, background: r.split ? "#f87171" : "#a78bfa" }} />
                    </div>
                    <strong style={{ color: r.split ? "#f87171" : "#e2e8f0", minWidth: 88, textAlign: "right" }}>
                      {r.val} {r.split ? "✂ SPLIT" : ""}
                    </strong>
                  </div>
                ))}
              </div>
              <div className="rag-tip-line">Higher ingestion cost (embeds every sentence once) — shines on long unformatted transcripts &amp; legal contracts!</div>
            </div>
          )}

          {step === 3 && (
            <div className="rag-mock-split">
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr"><span>SEARCH INDEX · Child Chunk (120 tok)</span><span className="rag-chip-green">Matched Query!</span></div>
                <p><em>[Doc: HR Policy 2026 › 4.2 Parental Leave]</em> Birth and adoptive fathers receive <strong>6 weeks of paid paternity leave</strong>.</p>
                <div className="rag-tip-line">Tiny focused text → super sharp vector similarity score (0.94)!</div>
              </div>
              <div className="rag-chunk-card blue">
                <div className="rag-chunk-hdr"><span>SENT TO LLM · Parent Section (750 tok)</span><span className="rag-chip-blue">Full context!</span></div>
                <p>Fetches <code>parent_id = &quot;sec_4_2&quot;</code> from Postgres/Redis containing eligibility (90 days), 14-day notice, Workday steps &amp; exceptions table so the LLM answers completely.</p>
              </div>
            </div>
          )}
        </div>
      )}
    />
  );
}
