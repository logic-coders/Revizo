"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "Raw PDF",
    title: "Source Document Enters Ingestion",
    narration:
      "Real company PDF (HR_Policy_2026.pdf, p.14) mixes headings, prose, and a benefits table. LLMs cannot search 500 PDFs inside one prompt.",
    accent: "blue",
  },
  {
    label: "Parse & Clean",
    title: "Layout-Aware Parsing Extracts Structured Text",
    narration:
      "Docling / LlamaParse keeps headings, flattens the table cleanly into Markdown, removes page headers, and attaches metadata { doc, page, dept }.",
    accent: "blue",
  },
  {
    label: "Semantic Chunk",
    title: "Split Where Topic Meaning Shifts (With Overlap)",
    narration:
      "Embedding adjacent sentences reveals a cosine drop (0.81 → 0.24) when policy jumps from Paternity Leave to Laptop VPN. We split cleanly there and keep 15% overlap.",
    accent: "purple",
  },
  {
    label: "Embed → Vector",
    title: "Embedding Model Converts Text to Numbers",
    narration:
      "text-embedding-3-small maps Chunk B into a 1536-number float array capturing meaning — synonyms like 'dad leave' and 'paternity leave' land at near-identical coordinates.",
    accent: "amber",
  },
  {
    label: "Vector DB",
    title: "Store Vector + Metadata in Vector Database (HNSW)",
    narration:
      "Qdrant / pgvector stores vector[] + original text + RBAC metadata inside an HNSW graph so top-K nearest-neighbor search runs in <15ms across millions of chunks.",
    accent: "green",
  },
  {
    label: "Query + Search",
    title: "Embed User Query & Run Hybrid Search (Dense + BM25)",
    narration:
      "User asks: 'How many paid paternity weeks do I get?' We embed the query with the SAME model and run cosine vector search + BM25 keyword search fused with RRF.",
    accent: "amber",
  },
  {
    label: "Rerank",
    title: "Cross-Encoder Reranks Top-20 → Top-3",
    narration:
      "Bi-encoders search fast but miss subtle wording. A cross-encoder reads [query + chunk] together and promotes Chunk B to #1 with score 0.96.",
    accent: "purple",
  },
  {
    label: "LLM + Cite",
    title: "Grounded Prompt Produces Verified Answer",
    narration:
      "Only the top-3 verified chunks enter the prompt. The LLM answers strictly from context and returns a clickable [HR_Policy_2026.pdf, p.14] citation — zero hallucination.",
    accent: "green",
  },
];

const CHUNK_B_VEC = [0.04, -0.82, 0.27, 0.65, -0.14, 0.91, -0.38, 0.52, -0.09, 0.74, -0.56, 0.31, 0.19, -0.44, 0.88, -0.22];
const QUERY_VEC   = [0.06, -0.79, 0.30, 0.61, -0.11, 0.88, -0.35, 0.49, -0.05, 0.72, -0.53, 0.29, 0.22, -0.41, 0.85, -0.19];

const MAP_POINTS = [
  { id: "cA", label: "Maternity Leave (p.14)", x: 112, y: 74, color: "#38bdf8", cos: 0.78 },
  { id: "cB", label: "Paternity Leave (p.14)", x: 138, y: 92, color: "#34d399", cos: 0.94 },
  { id: "cC", label: "Annual PTO Carryover", x: 196, y: 120, color: "#a78bfa", cos: 0.54 },
  { id: "cD", label: "Laptop VPN Setup (p.41)", x: 355, y: 175, color: "#64748b", cos: 0.12 },
  { id: "cE", label: "Travel Per-Diem (p.62)", x: 320, y: 66, color: "#64748b", cos: 0.19 },
];

export default function RAGPipelineAnimator() {
  return (
    <AnimatorShell
      badge="Interactive End-to-End Animation · Real Data"
      title="How a PDF Actually Flows Through RAG (Offline Indexing → Live Query)"
      subtitle="Watch one real HR PDF page transform from raw bytes → semantic chunk → float vector → Vector DB → cited answer"
      stages={STAGES}
      intervalMs={3200}
      renderStage={(step) => (
        <div className="rag-stage-grid">
          {/* STAGE 0: Raw PDF */}
          {step === 0 && (
            <div className="rag-mock-split">
              <div className="rag-pdf-sheet">
                <div className="rag-pdf-hdr">
                  <span>📄 HR_Policy_2026.pdf</span>
                  <span className="rag-chip-muted">Page 14 of 88 · 4.2 MB</span>
                </div>
                <div className="rag-pdf-body">
                  <div className="rag-pdf-section-title">4.2 Parental Leave Benefits</div>
                  <p>
                    Full-time employees are eligible for <strong>16 weeks of paid maternity leave</strong> after 90 days of service.
                  </p>
                  <p>
                    Birth and adoptive fathers receive <strong>6 weeks of paid paternity leave</strong>, usable within 12 months of birth.
                  </p>
                  <div className="rag-pdf-mini-table">
                    <div><span>Leave Type</span><span>Paid Weeks</span><span>Notice</span></div>
                    <div><span>Maternity</span><span>16 wks</span><span>30 days</span></div>
                    <div><span>Paternity</span><span>6 wks</span><span>14 days</span></div>
                  </div>
                  <div className="rag-pdf-section-title" style={{ marginTop: 10 }}>8.1 Corporate Laptop &amp; VPN</div>
                  <p>All remote laptops must connect through WireGuard VPN before accessing staging repos...</p>
                </div>
              </div>
              <div className="rag-why-panel">
                <div className="rag-panel-title">Two Separate Pipelines</div>
                <div className="rag-pipe-badge offline">1. OFFLINE INGESTION (Steps 1–5)</div>
                <p>Runs once when a PDF is uploaded or edited. Turns messy documents into searchable vectors inside a Vector DB.</p>
                <div className="rag-pipe-badge online">2. ONLINE QUERY (Steps 6–8)</div>
                <p>Runs on every user question in ~300–900ms. Retrieves only the relevant snippets and asks the LLM to answer from them.</p>
              </div>
            </div>
          )}

          {/* STAGE 1: Parse & Clean */}
          {step === 1 && (
            <div className="rag-mock-split">
              <div className="rag-code-box">
                <div className="rag-box-lbl">Parsed Clean Markdown + Table</div>
                <pre>{`# 4.2 Parental Leave Benefits

Full-time employees are eligible for 16 weeks of
paid maternity leave after 90 days of service.

Birth and adoptive fathers receive 6 weeks of
paid paternity leave, usable within 12 months.

| Leave Type | Paid Weeks | Notice  |
| Maternity  | 16 wks     | 30 days |
| Paternity  | 6 wks      | 14 days |

# 8.1 Corporate Laptop & VPN
All remote laptops must connect via WireGuard...`}</pre>
              </div>
              <div className="rag-code-box">
                <div className="rag-box-lbl">Extracted Metadata (Crucial for Filtering!)</div>
                <pre>{`{
  "doc_id": "hr_policy_2026",
  "file_name": "HR_Policy_2026.pdf",
  "page": 14,
  "section_path": "4.2 Parental Leave",
  "department": "HR",
  "access_roles": ["employee", "manager"],
  "updated_at": "2026-01-15",
  "content_hash": "sha256:9f2a8c..."
}`}</pre>
                <div className="rag-tip-line">
                  Headers, page numbers &amp; RBAC roles stay attached so unauthorized users never retrieve HR/Exec PDFs.
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Semantic Chunking */}
          {step === 2 && (
            <div className="rag-chunk-layout">
              <div className="rag-chunk-card blue">
                <div className="rag-chunk-hdr">
                  <span>Chunk A · 92 tokens</span>
                  <span className="rag-chip-blue">Topic: Parental Leave</span>
                </div>
                <p>
                  [Context Header: HR Policy › 4.2 Parental Leave] Full-time employees are eligible for 16 weeks of paid maternity leave after 90 days...
                </p>
              </div>
              <div className="rag-sim-divider">
                <span>Cosine similarity(A, B) = <strong style={{ color: "#34d399" }}>0.81</strong> (stay grouped or overlap 18 tokens)</span>
              </div>
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr">
                  <span>Chunk B · 88 tokens</span>
                  <span className="rag-chip-green">Overlap: 18 tokens</span>
                </div>
                <p>
                  <mark className="rag-overlap">after 90 days of service.</mark> Birth and adoptive fathers receive <strong>6 weeks of paid paternity leave</strong>, usable within 12 months. Table: Paternity | 6 wks | 14 days notice.
                </p>
              </div>
              <div className="rag-sim-divider drop">
                <span>⬇ Cosine similarity(B, C) = <strong style={{ color: "#f87171" }}>0.24</strong> — Topic shift detected! <strong>SPLIT HERE</strong></span>
              </div>
              <div className="rag-chunk-card muted">
                <div className="rag-chunk-hdr">
                  <span>Chunk C · 64 tokens</span>
                  <span className="rag-chip-muted">Topic: Laptop &amp; VPN (p.14)</span>
                </div>
                <p>All remote laptops must connect through WireGuard VPN before accessing staging repos...</p>
              </div>
            </div>
          )}

          {/* STAGE 3: Embedding Model -> Vector */}
          {step === 3 && (
            <div className="rag-embed-layout">
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr"><span>Input: Chunk B</span><span>text-embedding-3-small</span></div>
                <p>Birth and adoptive fathers receive 6 weeks of paid paternity leave, usable within 12 months...</p>
              </div>
              <div className="rag-arrow-down">↓ Neural Encoder Forward Pass (1536 dimensions, L2-normalized) ↓</div>
              <div className="rag-vec-panel">
                <div className="rag-box-lbl">Vector Representation (first 16 of 1,536 float32 numbers shown)</div>
                <div className="rag-vec-bars">
                  {CHUNK_B_VEC.map((v, i) => (
                    <div key={i} className="rag-vec-col" title={`dim[${i}] = ${v}`}>
                      <div className="rag-vec-track">
                        <div
                          className={`rag-vec-bar ${v >= 0 ? "pos" : "neg"}`}
                          style={{
                            height: `${Math.abs(v) * 48}%`,
                            bottom: v >= 0 ? "50%" : undefined,
                            top: v < 0 ? "50%" : undefined,
                          }}
                        />
                      </div>
                      <span className="rag-vec-num">{v.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="rag-vec-array">
                  <code>[ 0.04, -0.82, 0.27, 0.65, -0.14, 0.91, -0.38, 0.52, ... 1528 more floats ]</code>
                  <span className="rag-chip-amber">Size = 1536 × 4 bytes = 6 KB / chunk</span>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: Vector Database Storage */}
          {step === 4 && (
            <div className="rag-mock-split">
              <div className="rag-map-box">
                <div className="rag-box-lbl">2D Semantic Projection Inside Vector DB (Qdrant / pgvector)</div>
                <svg viewBox="0 0 430 220" className="rag-map-svg">
                  <rect x="0" y="0" width="430" height="220" rx="8" fill="#0f172a" stroke="rgba(148,163,184,0.22)" />
                  <circle cx="145" cy="96" r="78" fill="rgba(52,211,153,0.08)" stroke="rgba(52,211,153,0.35)" strokeDasharray="4 4" />
                  <text x="78" y="34" fontSize="10" fill="#34d399" fontWeight="700">HR Leave Cluster</text>
                  <circle cx="338" cy="122" r="72" fill="rgba(100,116,139,0.08)" stroke="rgba(148,163,184,0.25)" strokeDasharray="4 4" />
                  <text x="292" y="42" fontSize="10" fill="#94a3b8" fontWeight="700">IT / Finance Cluster</text>
                  {MAP_POINTS.map((pt) => (
                    <g key={pt.id}>
                      <circle cx={pt.x} cy={pt.y} r={pt.id === "cB" ? 8 : 5.5} fill={pt.color} stroke="#0b0f19" strokeWidth="2" />
                      <text x={pt.x + 10} y={pt.y + 4} fontSize="9.5" fill={pt.id === "cB" ? "#ecfdf5" : "#cbd5e1"} fontWeight={pt.id === "cB" ? 700 : 500}>
                        {pt.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className="rag-code-box">
                <div className="rag-box-lbl">Stored Point Record in Vector DB</div>
                <pre>{`collection: "company_docs_v2"
index: HNSW (M=16, efConstruction=200)

{
  "id": "hr_policy_2026_p14_c2",
  "vector": [0.04, -0.82, 0.27, ...], // 1536d
  "payload": {
    "text": "Birth and adoptive fathers...",
    "file": "HR_Policy_2026.pdf",
    "page": 14,
    "dept": "HR",
    "roles": ["employee", "manager"]
  }
}`}</pre>
                <div className="rag-tip-line">
                  Because the vector DB indexes neighbors in an HNSW graph, it skips 99% of vectors and returns nearest matches in &lt;15ms.
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: User Query + Hybrid Search */}
          {step === 5 && (
            <div className="rag-mock-split">
              <div className="rag-map-box">
                <div className="rag-box-lbl">Query Vector Lands Right Next to Chunk B!</div>
                <svg viewBox="0 0 430 220" className="rag-map-svg">
                  <rect x="0" y="0" width="430" height="220" rx="8" fill="#0f172a" stroke="rgba(148,163,184,0.22)" />
                  <line x1="128" y1="98" x2="138" y2="92" stroke="#fbbf24" strokeWidth="2.5" />
                  <line x1="128" y1="98" x2="112" y2="74" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="128" y1="98" x2="196" y2="120" stroke="#a78bfa" strokeWidth="1.2" strokeDasharray="3 3" />
                  {MAP_POINTS.map((pt) => (
                    <g key={pt.id}>
                      <circle cx={pt.x} cy={pt.y} r={pt.id === "cB" ? 7.5 : 5} fill={pt.color} />
                      <text x={pt.x + 10} y={pt.y + 4} fontSize="9.2" fill="#cbd5e1">
                        {pt.label} ({pt.cos})
                      </text>
                    </g>
                  ))}
                  <circle cx="128" cy="98" r="8" fill="#fbbf24" stroke="#fff" strokeWidth="2" />
                  <text x="16" y="198" fontSize="10" fill="#fcd34d" fontWeight="700">
                    ★ Query: &quot;How many paid paternity weeks do I get?&quot;
                  </text>
                </svg>
                <div className="rag-vec-compare">
                  <span>Chunk B cosine = <strong style={{ color: "#34d399" }}>0.94</strong></span>
                  <span>Query[0..4]: [{QUERY_VEC.slice(0, 4).join(", ")}...]</span>
                </div>
              </div>
              <div className="rag-scores-box">
                <div className="rag-box-lbl">Hybrid Fusion (Dense Cosine + BM25 → RRF)</div>
                {[
                  { name: "Chunk B · Paternity Leave (p.14)", dense: 94, bm25: 92, rrf: "0.0328", win: true },
                  { name: "Chunk A · Maternity Leave (p.14)", dense: 78, bm25: 44, rrf: "0.0315", win: false },
                  { name: "Chunk C · Annual PTO (p.18)", dense: 54, bm25: 38, rrf: "0.0294", win: false },
                  { name: "Chunk D · Laptop VPN (p.41)", dense: 12, bm25: 0, rrf: "0.0080", win: false },
                ].map((r) => (
                  <div key={r.name} className={`rag-score-row ${r.win ? "winner" : ""}`}>
                    <div className="rag-score-top">
                      <span>{r.name}</span>
                      <code>RRF {r.rrf}</code>
                    </div>
                    <div className="rag-mini-bars">
                      <span style={{ width: `${r.dense}%`, background: "#38bdf8" }} title={`Dense ${r.dense}%`} />
                      <span style={{ width: `${r.bm25}%`, background: "#fbbf24" }} title={`BM25 ${r.bm25}%`} />
                    </div>
                  </div>
                ))}
                <div className="rag-legend-inline">
                  <span><i style={{ background: "#38bdf8" }} /> Dense Vector</span>
                  <span><i style={{ background: "#fbbf24" }} /> BM25 Keyword</span>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 6: Cross-Encoder Rerank */}
          {step === 6 && (
            <div className="rag-rerank-list">
              <div className="rag-box-lbl">Cross-Encoder Reads [Query + Chunk] Together (Top-20 → Top-3 Passed to LLM)</div>
              {[
                { rank: "#1 · KEEP", title: "Chunk B — Paternity Leave (p.14)", before: "0.94", after: "0.97", pct: 97, keep: true, note: "Directly answers exact 'paid paternity weeks' = 6 weeks" },
                { rank: "#2 · KEEP", title: "Chunk B Table — Leave Summary (p.14)", before: "0.86", after: "0.91", pct: 91, keep: true, note: "Confirms 14-day advance notice requirement" },
                { rank: "#3 · KEEP", title: "Chunk A — Maternity Leave (p.14)", before: "0.78", after: "0.49", pct: 49, keep: true, note: "Related parental policy context (secondary)" },
                { rank: "#4 · DROP", title: "Chunk C — PTO Carryover (p.18)", before: "0.54", after: "0.14", pct: 14, keep: false, note: "Dropped — prevents distracting the LLM (saves tokens!)" },
              ].map((row) => (
                <div key={row.title} className={`rag-rr-row ${row.keep ? "keep" : "drop"}`}>
                  <span className="rag-rr-rank">{row.rank}</span>
                  <div className="rag-rr-body">
                    <div className="rag-rr-title">{row.title}</div>
                    <div className="rag-rr-note">{row.note}</div>
                    <div className="rag-rr-bar-wrap">
                      <div className="rag-rr-bar" style={{ width: `${row.pct}%`, background: row.keep ? "#34d399" : "#f87171" }} />
                    </div>
                  </div>
                  <div className="rag-rr-scores">
                    <span className="muted">vec {row.before}</span>
                    <strong>rerank {row.after}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STAGE 7: Grounded Prompt -> LLM -> Cited Answer */}
          {step === 7 && (
            <div className="rag-mock-split">
              <div className="rag-code-box">
                <div className="rag-box-lbl">Assembled Prompt Sent to LLM (Only ~260 Context Tokens!)</div>
                <pre>{`SYSTEM:
Answer ONLY using the <context> blocks below.
Cite [file, page]. If missing, say "Not found."

<context>
[1] HR_Policy_2026.pdf, p.14:
"Birth and adoptive fathers receive 6 weeks of
paid paternity leave, usable within 12 months.
Notice required: 14 days."
</context>

USER: How many paid paternity weeks do I get?`}</pre>
              </div>
              <div className="rag-answer-card">
                <div className="rag-box-lbl">Grounded Final Answer ✓</div>
                <p>
                  You are eligible for <strong>6 weeks of paid paternity leave</strong> (for both birth and adoptive fathers), which can be used within 12 months of your child&apos;s birth or adoption. Please provide <strong>14 days&apos; advance notice</strong>.
                </p>
                <div className="rag-citation-chip">📎 Source: HR_Policy_2026.pdf · Page 14 · Verified</div>
                <div className="rag-metrics-strip">
                  <span>Latency: <strong>640 ms</strong></span>
                  <span>Tokens: <strong>410</strong></span>
                  <span>Cost: <strong>$0.0008</strong></span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    />
  );
}
