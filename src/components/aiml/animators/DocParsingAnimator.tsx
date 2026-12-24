"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "Messy PDF",
    title: "Real Enterprise PDF (2 Columns + Table + Scan Header)",
    narration:
      "Production PDFs aren't clean text files — they have side-by-side columns, merged table cells, page headers/footers, charts, and scanned pages.",
    accent: "blue",
  },
  {
    label: "Naive pypdf",
    title: "Why Naive Text Extraction Quietly Poisons RAG",
    narration:
      "Basic pypdf reads straight left-to-right across BOTH columns and crushes tables into unreadable word soup — even the smartest LLM hallucinates from garbage chunks.",
    accent: "red",
  },
  {
    label: "Layout Parse",
    title: "Layout-Aware Parser (Docling / LlamaParse / Unstructured)",
    narration:
      "A layout vision model detects bounding boxes: Title, Column 1, Column 2, Table, Footer. Footers are dropped; tables convert to Markdown/HTML so row/column alignment survives!",
    accent: "purple",
  },
  {
    label: "Clean Output",
    title: "Structured Chunks Ready for Embeddings + Citations",
    narration:
      "Every element preserves reading order, section breadcrumb, page number, and table schema — boosting downstream RAG accuracy more than swapping LLMs!",
    accent: "green",
  },
];

export default function DocParsingAnimator() {
  return (
    <AnimatorShell
      badge="Interactive Document Ingestion"
      title="Garbage In, Garbage Out: Naive PDF Extract vs Layout-Aware Parsing"
      subtitle="See how column scrambling & broken tables destroy RAG before embedding even starts"
      stages={STAGES}
      intervalMs={2800}
      renderStage={(step) => (
        <div className="rag-mock-split">
          <div className="rag-pdf-sheet">
            <div className="rag-pdf-hdr"><span>📄 Q3_Earnings.pdf · Page 7</span><span className="rag-chip-muted">Multi-column + Table</span></div>
            <div className="rag-two-col-mock">
              <div className={`rag-col-box ${step === 2 ? "hl-purple" : ""}`}>
                <strong>Col 1: Revenue</strong>
                <span>Cloud grew 32% YoY to $14.2M driven by enterprise seats.</span>
              </div>
              <div className={`rag-col-box ${step === 2 ? "hl-blue" : ""}`}>
                <strong>Col 2: Risk Note</strong>
                <span>Churn remained flat at 2.1% across EMEA accounts.</span>
              </div>
            </div>
            <div className={`rag-pdf-mini-table ${step === 2 ? "hl-green" : ""}`} style={{ marginTop: 8 }}>
              <div><span>Region</span><span>Q2</span><span>Q3</span></div>
              <div><span>US</span><span>$8.1M</span><span>$10.4M</span></div>
              <div><span>EMEA</span><span>$2.6M</span><span>$3.8M</span></div>
            </div>
            <div className={`rag-footer-mock ${step >= 2 ? "dropped" : ""}`}>Confidential · Page 7 of 42 · Footer</div>
          </div>

          <div className="rag-code-box">
            {step === 0 && (
              <>
                <div className="rag-box-lbl">What Engineers Forget About Ingestion</div>
                <pre>{`Common PDF traps in production:
• 2-column reading order scrambled
• Tables flattened without headers
• Running footers repeated in every chunk
• Scanned image PDFs -> empty string ""
• Charts/diagrams skipped entirely

Rule: Always inspect 20 parsed chunks
visually before blaming your LLM!`}</pre>
              </>
            )}
            {step === 1 && (
              <>
                <div className="rag-box-lbl" style={{ color: "#f87171" }}>✗ pypdf Output (Corrupted!)</div>
                <pre style={{ color: "#fca5a5" }}>{`"Revenue Risk Note Cloud grew 32% Churn
remained YoY to $14.2M flat at 2.1%
US $8.1M $10.4M EMEA $2.6M $3.8M
Confidential Page 7 of 42"`}</pre>
                <div className="rag-tip-line" style={{ color: "#fca5a5" }}>Numbers and columns are scrambled together — RAG cites wrong revenue for EMEA!</div>
              </>
            )}
            {step === 2 && (
              <>
                <div className="rag-box-lbl" style={{ color: "#c4b5fd" }}>Layout Detector Bounding Boxes</div>
                <pre>{`[TITLE]   bbox(40,18,520,44) -> keep
[TEXT_C1] bbox(40,56,260,140) -> order 1
[TEXT_C2] bbox(280,56,520,140) -> order 2
[TABLE]   bbox(40,152,520,240) -> MD table
[FOOTER]  bbox(40,760,520,785) -> DROP ✓`}</pre>
              </>
            )}
            {step === 3 && (
              <>
                <div className="rag-box-lbl" style={{ color: "#34d399" }}>✓ Clean Markdown Ready for Chunking</div>
                <pre style={{ color: "#a7f3d0" }}>{`## Revenue (Q3_Earnings.pdf, p.7)
Cloud grew 32% YoY to $14.2M driven by
enterprise seats.

## Risk Note (Q3_Earnings.pdf, p.7)
Churn remained flat at 2.1% across EMEA.

| Region | Q2    | Q3     |
|--------|-------|--------|
| US     | $8.1M | $10.4M |
| EMEA   | $2.6M | $3.8M  |`}</pre>
              </>
            )}
          </div>
        </div>
      )}
    />
  );
}
