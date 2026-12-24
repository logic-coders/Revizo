"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "Golden Set",
    title: "1. Start With Real User Questions + Ground-Truth Facts",
    narration:
      "You cannot improve RAG by 'vibe checking' 3 prompts. Maintain 100–300 golden cases covering easy lookups, multi-hop questions, and unanswerable traps ('should refuse').",
    accent: "blue",
  },
  {
    label: "Retrieval Metrics",
    title: "2. Measure Retriever Separately (No LLM Judge Needed!)",
    narration:
      "Check whether the golden doc actually entered top-K. Recall@5 asks 'did we find it?'; MRR rewards ranking it #1 instead of #5. Fix bad retrieval BEFORE tuning prompts!",
    accent: "purple",
  },
  {
    label: "Context Relevance",
    title: "3. RAG Triad #1 — Is Retrieved Context Clean or Full of Noise?",
    narration:
      "Even when the golden sentence is present, dumping 9 irrelevant paragraphs inflates token cost and triggers 'Lost in the Middle' hallucinations.",
    accent: "amber",
  },
  {
    label: "Faithfulness",
    title: "4. RAG Triad #2 — Claim-by-Claim Hallucination Check",
    narration:
      "Decompose the LLM answer into atomic claims and verify each against the retrieved chunks. Here Claim 2 invents '60 days' — caught immediately with score 0.50!",
    accent: "red",
  },
  {
    label: "CI Gate",
    title: "5. Block Regressive PRs Automatically Before Production",
    narration:
      "Every change to chunk size, embedding model, prompt, or reranker runs this eval suite in CI. Ship v2 only when retrieval AND faithfulness stay above threshold.",
    accent: "green",
  },
];

export default function RAGEvalAnimator() {
  return (
    <AnimatorShell
      badge="Interactive RAG Eval Walkthrough · Real Example"
      title="Debugging a Real Hallucination With Retrieval Metrics + The RAG Triad"
      subtitle='Test case #42: "What is our EU refund window?" — isolate retrieval bugs from LLM hallucinations'
      stages={STAGES}
      intervalMs={3200}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          {step === 0 && (
            <div className="rag-mock-split">
              <div className="rag-code-box">
                <div className="rag-box-lbl">Golden Eval Record (evals/golden_v1.jsonl)</div>
                <pre>{`{
  "id": "eval_042",
  "question": "What is our EU refund window?",
  "expected_doc_ids": ["terms_eu_p9_c3"],
  "expected_answer": "30 days from delivery",
  "category": "policy_lookup",
  "must_refuse": false
}`}</pre>
              </div>
              <div className="rag-why-panel">
                <div className="rag-panel-title">3 Golden Buckets Every Team Needs</div>
                <p><strong>60% Happy Path</strong> — real Slack/support questions users actually ask.</p>
                <p><strong>25% Hard / Ambiguous</strong> — multi-doc rules, tables, acronyms, numbers.</p>
                <p><strong>15% Unanswerable Traps</strong> — ensure the bot says <em>&quot;Not in docs&quot;</em> instead of guessing!</p>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="rag-mock-split">
              <div className="rag-scores-box">
                <div className="rag-box-lbl">Ranked Chunks Returned (K = 5)</div>
                {[
                  { rank: "#1", id: "us_billing_p2", ok: false, txt: "US refunds: 14 days..." },
                  { rank: "#2", id: "terms_eu_p9_c3", ok: true, txt: "★ EU customers: 30 days full refund." },
                  { rank: "#3", id: "shipping_faq_p4", ok: false, txt: "Carrier tracking updates..." },
                ].map((r) => (
                  <div key={r.id} className={`rag-score-row ${r.ok ? "winner" : ""}`}>
                    <div className="rag-score-top">
                      <span><strong>{r.rank}</strong> · <code>{r.id}</code></span>
                      <span className={r.ok ? "rag-chip-green" : "rag-chip-muted"}>{r.ok ? "GOLDEN ✓" : "Miss"}</span>
                    </div>
                    <div className="rag-rr-note">{r.txt}</div>
                  </div>
                ))}
              </div>
              <div className="rag-why-panel">
                <div className="rag-panel-title">Exact Metrics Computed (Deterministic!)</div>
                <div className="rag-metric-tile"><span>Recall@5</span><strong>1.00 ✓</strong><small>Golden doc is inside top 5</small></div>
                <div className="rag-metric-tile"><span>MRR (Reciprocal Rank)</span><strong>1 / 2 = 0.50</strong><small>Hit at rank #2 (better chunking pushes it to #1!)</small></div>
                <div className="rag-metric-tile"><span>NDCG@5</span><strong>0.63</strong><small>Penalizes ranking relevant doc below noise</small></div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rag-chunk-card amber">
              <div className="rag-chunk-hdr"><span>Context Relevance Judge · Score = 0.42 (Too Noisy!)</span><span className="rag-chip-amber">Trim Noise!</span></div>
              <p>
                <span className="rag-sent-bad">✗ US customers get 14 days refund.</span>{" "}
                <span className="rag-sent-good">✓ EU customers receive a 30-day full refund from delivery date.</span>{" "}
                <span className="rag-sent-bad">✗ Holiday gift wrapping costs $4.99.</span>{" "}
                <span className="rag-sent-bad">✗ Warehouse ships Mon–Fri via DHL.</span>
              </p>
              <div className="rag-tip-line">
                Only 1 of 4 sentences helps! Fix: smaller chunk size + metadata filter <code>region=&quot;EU&quot;</code> + Cross-Encoder reranker.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rag-rerank-list">
              <div className="rag-box-lbl">LLM Output: &quot;EU refunds take 30 days. Enterprise EU plans get 60 days.&quot;</div>
              <div className="rag-rr-row keep">
                <span className="rag-rr-rank">CLAIM 1 ✓</span>
                <div className="rag-rr-body">
                  <div className="rag-rr-title">&quot;EU refunds take 30 days.&quot;</div>
                  <div className="rag-rr-note">Directly supported by [terms_eu_p9_c3].</div>
                </div>
                <strong style={{ color: "#34d399" }}>SUPPORTED</strong>
              </div>
              <div className="rag-rr-row drop">
                <span className="rag-rr-rank">CLAIM 2 ✗</span>
                <div className="rag-rr-body">
                  <div className="rag-rr-title">&quot;Enterprise EU plans get 60 days.&quot;</div>
                  <div className="rag-rr-note">NOT found in any retrieved chunk — LLM guessed from general training data!</div>
                </div>
                <strong style={{ color: "#f87171" }}>HALLUCINATED</strong>
              </div>
              <div className="rag-tip-line" style={{ color: "#fca5a5" }}>
                Faithfulness = 1 supported / 2 total claims = <strong>0.50</strong> → Answer flagged immediately!
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="rag-rerank-list">
              <div className="rag-box-lbl">PR #184 CI Gate — Comparing Chunking v1 vs Hybrid+Rerank v2 (200 Golden Cases)</div>
              {[
                { metric: "Recall@5", v1: 71, v2: 94, target: 85 },
                { metric: "MRR", v1: 58, v2: 86, target: 80 },
                { metric: "Context Relevance", v1: 52, v2: 88, target: 75 },
                { metric: "Faithfulness", v1: 76, v2: 95, target: 90 },
                { metric: "Answer Relevance", v1: 81, v2: 93, target: 85 },
              ].map((m) => (
                <div key={m.metric} className="rag-ci-row">
                  <span className="rag-ci-lbl">{m.metric}</span>
                  <div className="rag-ci-bars">
                    <div className="rag-ci-line"><div style={{ width: `${m.v1}%`, background: "#64748b" }} /><span>v1: {m.v1}%</span></div>
                    <div className="rag-ci-line"><div style={{ width: `${m.v2}%`, background: "#34d399" }} /><span>v2: {m.v2}% ✓</span></div>
                  </div>
                </div>
              ))}
              <div className="rag-citation-chip">✅ All 5 metrics &gt; CI gate threshold — safe to deploy to production!</div>
            </div>
          )}
        </div>
      )}
    />
  );
}
