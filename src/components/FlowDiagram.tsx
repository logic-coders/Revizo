"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SystemFlowDiagram } from "@/types";
import { formatInlineText } from "./FormattedText";
import { FiPause, FiPlay, FiRotateCcw } from "react-icons/fi";

interface FlowDiagramProps {
  diagram: SystemFlowDiagram;
}

const BRANCH_TONES: Record<string, { label: string; color: string }> = {
  green: { label: "Success / Yes", color: "#22c55e" },
  amber: { label: "Alternate Path", color: "#f59e0b" },
  blue: { label: "Path B", color: "#38bdf8" },
  red: { label: "Fallback / Fail", color: "#ef4444" },
};

export default function FlowDiagram({ diagram }: FlowDiagramProps) {
  const [stepMode, setStepMode] = useState(false);
  const [playIdx, setPlayIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const timeline = useMemo(() => {
    if (!diagram) return [];
    const items: { key: string; short: string; title: string; desc: string }[] = [];
    for (const st of diagram.steps || []) {
      items.push({
        key: `p1-${st.step}`,
        short: String(st.step),
        title: st.title,
        desc: st.desc || st.title,
      });
    }
    if (diagram.branches) {
      items.push({
        key: "__gate__",
        short: "◇",
        title: `Decision: ${diagram.branches.condition}`,
        desc: diagram.branches.options.map((o) => o.label).join(" · "),
      });
    }
    for (const pst of diagram.postBranchSteps || []) {
      items.push({
        key: `p3-${pst.step}`,
        short: String(pst.step),
        title: pst.title,
        desc: pst.desc || pst.title,
      });
    }
    return items;
  }, [diagram]);

  useEffect(() => {
    if (!stepMode || !isPlaying || timeline.length < 2) return;
    if (playIdx >= timeline.length - 1) {
      const stop = setTimeout(() => setIsPlaying(false), 600);
      return () => clearTimeout(stop);
    }
    const timer = setTimeout(() => {
      setPlayIdx((i) => Math.min(timeline.length - 1, i + 1));
    }, 1800);
    return () => clearTimeout(timer);
  }, [stepMode, isPlaying, playIdx, timeline.length]);

  if (!diagram) return null;

  const activeItem = stepMode ? timeline[playIdx] : undefined;
  const activeKey = stepMode ? activeItem?.key ?? null : hoveredKey;

  const startPlay = () => {
    setStepMode(true);
    if (!isPlaying && playIdx >= timeline.length - 1) {
      setPlayIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  return (
    <section className="afd-card" aria-label={diagram.title}>
      {/* Compact Editorial Header */}
      <header className="afd-head">
        <div className="afd-head-text">
          <div className="afd-badge">Architecture Flow</div>
          <h3 className="afd-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="afd-sub">{formatInlineText(diagram.subtitle)}</p>
          )}
        </div>

        {timeline.length >= 2 && (
          <div className="afd-controls">
            <button type="button" className="afd-btn primary" onClick={startPlay} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              {isPlaying ? (
                <>
                  <FiPause size={13} /> Pause
                </>
              ) : stepMode && playIdx >= timeline.length - 1 ? (
                <>
                  <FiRotateCcw size={13} /> Replay
                </>
              ) : (
                <>
                  <FiPlay size={13} /> Walk Flow
                </>
              )}
            </button>
            {stepMode && (
              <>
                <button
                  type="button"
                  className="afd-btn"
                  disabled={playIdx === 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setPlayIdx((i) => Math.max(0, i - 1));
                  }}
                  aria-label="Previous step"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="afd-btn"
                  disabled={playIdx >= timeline.length - 1}
                  onClick={() => {
                    setIsPlaying(false);
                    setPlayIdx((i) => Math.min(timeline.length - 1, i + 1));
                  }}
                  aria-label="Next step"
                >
                  →
                </button>
                <button
                  type="button"
                  className="afd-btn"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepMode(false);
                    setPlayIdx(0);
                  }}
                >
                  Show All
                </button>
              </>
            )}
          </div>
        )}
      </header>

      {/* Clickable Step Timeline Strip (compact pills — instant jump!) */}
      {timeline.length >= 2 && (
        <div className="afd-timeline" role="tablist" aria-label="Flow steps">
          {timeline.map((t, idx) => {
            const isActive = stepMode && idx === playIdx;
            const isDone = stepMode && idx < playIdx;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`afd-t-pill ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
                onClick={() => {
                  setStepMode(true);
                  setIsPlaying(false);
                  setPlayIdx(idx);
                }}
                title={t.title}
              >
                <span className="afd-t-num">{t.short}</span>
                <span className="afd-t-lbl">{formatInlineText(t.title)}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Narration Banner (shown when walking step-by-step) */}
      {stepMode && activeItem && (
        <div className="afd-narration">
          <span className="afd-narr-step">
            {playIdx + 1}/{timeline.length} · {formatInlineText(activeItem.title)}
          </span>
          <span className="afd-narr-desc">{formatInlineText(activeItem.desc)}</span>
        </div>
      )}

      {/* Phase 1: Clean Horizontal Connected Step Cards */}
      {diagram.steps && diagram.steps.length > 0 && (
        <div className="afd-phase">
          <div className="afd-phase-label">
            {diagram.phase1Label || "Execution Flow"}
          </div>
          <div className="afd-row">
            {diagram.steps.map((step, idx) => {
              const key = `p1-${step.step}`;
              const isFocused = activeKey === key;
              const isDim = stepMode && !isFocused;
              return (
                <React.Fragment key={key}>
                  <div
                    className={`afd-node ${step.highlight ? "hl" : ""} ${isFocused ? "active" : ""} ${isDim ? "dim" : ""}`}
                    onMouseEnter={() => setHoveredKey(key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => {
                      const tIdx = timeline.findIndex((t) => t.key === key);
                      if (tIdx >= 0) {
                        setStepMode(true);
                        setIsPlaying(false);
                        setPlayIdx(tIdx);
                      }
                    }}
                  >
                    <div className="afd-node-top">
                      <span className="afd-step-chip">
                        {String(step.step).padStart(2, "0")}
                      </span>
                      {step.icon && <span className="afd-node-icon">{step.icon}</span>}
                    </div>
                    <div className="afd-node-title">{formatInlineText(step.title)}</div>
                    {step.desc && (
                      <div className="afd-node-desc">{formatInlineText(step.desc)}</div>
                    )}
                  </div>
                  {idx < diagram.steps.length - 1 && (
                    <span className="afd-arrow" aria-hidden="true">→</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Phase 2: Sleek Decision Gate + Side-by-Side Branch Lanes */}
      {diagram.branches && (
        <div className="afd-phase">
          <div className={`afd-gate ${activeKey === "__gate__" ? "active" : ""}`}>
            <span className="afd-gate-diamond" aria-hidden="true">◇</span>
            <div className="afd-gate-text">
              <span className="afd-gate-kicker">Decision Branch</span>
              <strong>{formatInlineText(diagram.branches.condition)}</strong>
            </div>
          </div>

          <div
            className="afd-branches"
            style={{
              gridTemplateColumns:
                diagram.branches.options.length >= 3
                  ? `repeat(${Math.min(3, diagram.branches.options.length)}, minmax(0, 1fr))`
                  : undefined,
            }}
          >
            {diagram.branches.options.map((branch, bIdx) => {
              const tone = BRANCH_TONES[branch.color || "blue"] || BRANCH_TONES.blue;
              return (
                <div
                  key={`br-${bIdx}`}
                  className="afd-branch"
                  style={{ borderTopColor: tone.color }}
                >
                  <div className="afd-branch-head">
                    <span
                      className="afd-branch-pill"
                      style={{
                        color: tone.color,
                        background: `${tone.color}1c`,
                        borderColor: `${tone.color}4d`,
                      }}
                    >
                      {formatInlineText(branch.badgeText || tone.label)}
                    </span>
                    <div className="afd-branch-title">{formatInlineText(branch.label)}</div>
                    {branch.description && (
                      <div className="afd-branch-desc">
                        {formatInlineText(branch.description)}
                      </div>
                    )}
                  </div>
                  <ol className="afd-branch-steps">
                    {branch.steps.map((bs, bsIdx) => (
                      <li key={bsIdx}>
                        <span className="afd-bs-num" style={{ color: tone.color }}>
                          {bs.icon ? `${bs.icon}` : bs.step}
                        </span>
                        <div>
                          <div className="afd-bs-title">{formatInlineText(bs.title)}</div>
                          {bs.desc && (
                            <div className="afd-bs-desc">{formatInlineText(bs.desc)}</div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Phase 3: Compact Convergence Row */}
      {diagram.postBranchSteps && diagram.postBranchSteps.length > 0 && (
        <div className="afd-phase">
          <div className="afd-phase-label">
            {diagram.convergenceLabel || diagram.phase3Label || "Convergence / Follow-up"}
          </div>
          <div className="afd-row">
            {diagram.postBranchSteps.map((step, idx) => {
              const key = `p3-${step.step}`;
              const isFocused = activeKey === key;
              const isDim = stepMode && !isFocused;
              return (
                <React.Fragment key={key}>
                  <div
                    className={`afd-node ${step.highlight ? "hl" : ""} ${isFocused ? "active" : ""} ${isDim ? "dim" : ""}`}
                    onMouseEnter={() => setHoveredKey(key)}
                    onMouseLeave={() => setHoveredKey(null)}
                  >
                    <div className="afd-node-top">
                      <span className="afd-step-chip">
                        {String(step.step).padStart(2, "0")}
                      </span>
                      {step.icon && <span className="afd-node-icon">{step.icon}</span>}
                    </div>
                    <div className="afd-node-title">{formatInlineText(step.title)}</div>
                    {step.desc && (
                      <div className="afd-node-desc">{formatInlineText(step.desc)}</div>
                    )}
                  </div>
                  {idx < diagram.postBranchSteps!.length - 1 && (
                    <span className="afd-arrow" aria-hidden="true">→</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Production Subsystems */}
      {diagram.advancedFeatures && diagram.advancedFeatures.length > 0 && (
        <div className="afd-extras">
          <div className="afd-phase-label">Production Notes &amp; Resiliency</div>
          <div className="afd-extras-grid">
            {diagram.advancedFeatures.map((feat, i) => (
              <div key={i} className="afd-extra-item">
                <span className="afd-extra-icon">{feat.icon || "▸"}</span>
                <div>
                  <div className="afd-extra-title">{formatInlineText(feat.title)}</div>
                  <div className="afd-extra-desc">{formatInlineText(feat.desc)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Crisp Terminal Summary Strip */}
      <footer className="afd-terminal">
        <span className="afd-term-check" aria-hidden="true">✓</span>
        <div className="afd-term-text">
          <strong>{formatInlineText(diagram.terminalTitle || "Flow Complete")}</strong>
          {diagram.terminalDesc && (
            <span> — {formatInlineText(diagram.terminalDesc)}</span>
          )}
        </div>
      </footer>
    </section>
  );
}
