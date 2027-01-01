"use client";

import React, { useEffect, useState } from "react";
import { FiPause, FiPlay, FiRotateCcw } from "react-icons/fi";

export interface AnimatorStage {
  label: string;
  shortLabel?: string;
  title: string;
  narration: string;
  accent?: "blue" | "green" | "amber" | "purple" | "red";
}

interface AnimatorShellProps {
  badge: string;
  title: string;
  subtitle: string;
  stages: AnimatorStage[];
  intervalMs?: number;
  renderStage: (activeIdx: number, goTo: (idx: number) => void) => React.ReactNode;
}

const ACCENT_HEX: Record<string, string> = {
  blue: "#38bdf8",
  green: "#34d399",
  amber: "#fbbf24",
  purple: "#a78bfa",
  red: "#f87171",
};

export default function AnimatorShell({
  badge,
  title,
  subtitle,
  stages,
  intervalMs = 2600,
  renderStage,
}: AnimatorShellProps) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= stages.length - 1) {
      const done = setTimeout(() => setPlaying(false), 600);
      return () => clearTimeout(done);
    }
    const timer = setTimeout(() => {
      setStep((s) => Math.min(stages.length - 1, s + 1));
    }, intervalMs);
    return () => clearTimeout(timer);
  }, [playing, step, stages.length, intervalMs]);

  const current = stages[step] ?? stages[0];
  const accent = ACCENT_HEX[current?.accent || "blue"];

  const goTo = (idx: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(stages.length - 1, idx)));
  };

  return (
    <div className="aiml-anim-card">
      <div className="aiml-anim-head">
        <div>
          <span className="aiml-anim-badge">{badge}</span>
          <h4 className="aiml-anim-title">{title}</h4>
          <p className="aiml-anim-sub">{subtitle}</p>
        </div>
        <div className="aiml-anim-controls">
          <button
            type="button"
            className="aiml-ctrl-btn primary"
            style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
            onClick={() => {
              if (!playing && step >= stages.length - 1) {
                setStep(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
          >
            {playing ? (
              <>
                <FiPause size={12} /> Pause
              </>
            ) : step >= stages.length - 1 ? (
              <>
                <FiRotateCcw size={12} /> Replay
              </>
            ) : (
              <>
                <FiPlay size={12} /> Play
              </>
            )}
          </button>
          <button
            type="button"
            className="aiml-ctrl-btn"
            disabled={step === 0}
            onClick={() => goTo(step - 1)}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="aiml-ctrl-btn"
            disabled={step >= stages.length - 1}
            onClick={() => goTo(step + 1)}
          >
            Next →
          </button>
          <button
            type="button"
            className="aiml-ctrl-btn"
            onClick={() => goTo(0)}
            title="Reset animation"
          >
            ⟲
          </button>
        </div>
      </div>

      {/* Clickable stage pills */}
      <div className="aiml-stage-pills" role="tablist" aria-label="Pipeline stages">
        {stages.map((st, idx) => (
          <button
            key={st.label}
            type="button"
            role="tab"
            aria-selected={idx === step}
            className={`aiml-stage-pill ${idx === step ? "active" : ""} ${idx < step ? "done" : ""}`}
            style={
              idx === step
                ? { borderColor: accent, color: "#fff", background: `${accent}26` }
                : undefined
            }
            onClick={() => goTo(idx)}
          >
            <span className="aiml-pill-num">{idx + 1}</span>
            <span>{st.shortLabel || st.label}</span>
          </button>
        ))}
      </div>

      {/* Live narration bar */}
      <div className="aiml-narration" style={{ borderLeftColor: accent }}>
        <span className="aiml-narration-tag" style={{ color: accent }}>
          Stage {step + 1}/{stages.length} · {current.title}
        </span>
        <span className="aiml-narration-text">{current.narration}</span>
      </div>

      {/* Custom visual stage */}
      <div className="aiml-stage-viewport">{renderStage(step, goTo)}</div>
    </div>
  );
}
