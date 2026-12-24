"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "Decision First",
    title: "RAG vs Fine-Tuning — Pick the Cheaper Fix First!",
    narration:
      "Need fresh company facts, citations, or per-user RBAC? Use RAG. Need strict output tone, domain jargon, latency savings, or custom formatting? Use LoRA / QLoRA.",
    accent: "blue",
  },
  {
    label: "Why Full FT Hurts",
    title: "Full Fine-Tuning Updates All 70 Billion Weights (~1.1 TB VRAM!)",
    narration:
      "Weights + Gradients + AdamW momentum/variance take ~16 bytes per parameter — forcing a giant multi-node H100 cluster even for a 2,000-example dataset.",
    accent: "red",
  },
  {
    label: "LoRA Trick",
    title: "Freeze Base W₀, Train Only Two Tiny Low-Rank Matrices (B × A)",
    narration:
      "Instead of updating 4096×4096 = 16.7M params per layer, train A (4096×16) + B (16×4096) = 131K params (0.78%!) and merge W = W₀ + (α/r)·BA for zero runtime lag.",
    accent: "purple",
  },
  {
    label: "QLoRA",
    title: "4-bit NF4 Base + Paged Optimizers Fits 70B on One 48 GB GPU!",
    narration:
      "Quantize frozen base weights to 4-bit NormalFloat (~35 GB) while computing adapter updates in crisp BF16 (~9 GB). Total ≈ 44 GB!",
    accent: "green",
  },
];

export default function LoraVsRagAnimator() {
  return (
    <AnimatorShell
      badge="Interactive Fine-Tuning & VRAM Lab"
      title="LoRA / QLoRA Math & VRAM Comparison (Llama 70B Real Numbers)"
      subtitle="See visually why QLoRA shrinks GPU memory 25× while keeping nearly identical quality"
      stages={STAGES}
      intervalMs={3000}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          {step === 0 ? (
            <div className="rag-mock-split">
              <div className="rag-chunk-card blue">
                <div className="rag-chunk-hdr"><span>Pick RAG When...</span><span className="rag-chip-blue">Knowledge</span></div>
                <p>• Facts change daily/hourly (prices, tickets, HR docs)<br />• You must show exact page citations<br />• Strict tenant/user RBAC filtering is required</p>
              </div>
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr"><span>Pick Fine-Tuning When...</span><span className="rag-chip-green">Behavior / Style</span></div>
                <p>• Strict JSON/SQL syntax or house tone<br />• Shrinking 3,000-token few-shot prompts to save cost<br />• Distilling a huge frontier model into a fast 8B model</p>
              </div>
            </div>
          ) : (
            <div className="rag-rerank-list">
              <div className="lora-math-strip">
                <div className={`lora-mat ${step === 1 ? "hot-red" : "frozen"}`}>
                  <strong>W₀ (4096 × 4096)</strong>
                  <span>{step === 3 ? "4-bit NF4 FROZEN (35 GB)" : step === 2 ? "FP16 FROZEN" : "16.7M Trainable!"}</span>
                </div>
                {step >= 2 && (
                  <>
                    <span className="lora-op">+</span>
                    <div className="lora-mat hot-green">
                      <strong>B (4096×16) × A (16×4096)</strong>
                      <span>131K Trainable BF16 (0.78%!)</span>
                    </div>
                  </>
                )}
              </div>
              {[
                { name: "Full Fine-Tuning (70B, FP16 + AdamW)", gb: 1120, pct: 100, color: "#f87171", note: "~14× H100 80GB GPUs" },
                { name: "LoRA r=16 (70B, FP16 Base + BF16 Adapter)", gb: 160, pct: 14, color: "#a78bfa", note: "2× H100 80GB GPUs" },
                { name: "QLoRA r=16 (70B, 4-bit NF4 + BF16 Adapter)", gb: 44, pct: 4, color: "#34d399", note: "1× A6000 / L40S 48GB GPU ✓" },
              ].map((b) => (
                <div key={b.name} className="rag-ci-row">
                  <span className="rag-ci-lbl" style={{ width: 220 }}>{b.name}</span>
                  <div className="rag-ci-bars">
                    <div className="rag-ci-line">
                      <div style={{ width: `${Math.max(4, b.pct)}%`, background: b.color }} />
                      <span>{b.gb} GB · {b.note}</span>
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
