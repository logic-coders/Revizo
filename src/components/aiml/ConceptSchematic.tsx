"use client";

import React from "react";
import { ConceptSchematicSpec, SchematicIconKind } from "@/types";

const INK = "var(--csch-ink)";
const INK_ALT = "var(--csch-ink-2)";
const CUTOUT = "var(--csch-cutout)";
const AMBER = "var(--csch-amber)";
const ARROW = "var(--csch-arrow)";
const LABEL = "var(--csch-label)";
const SUB = "var(--csch-sub)";
const AMBER_TEXT = "var(--csch-amber-text)";

function SchematicIcon({ kind, x, y, size = 44 }: { kind: SchematicIconKind; x: number; y: number; size?: number }) {
  const s = size / 48;
  return (
    <g transform={`translate(${x - size / 2}, ${y - size / 2}) scale(${s})`}>
      {kind === "db" && (
        <g fill={INK}>
          <ellipse cx="24" cy="11" rx="15" ry="6" />
          <path d="M9 11v24c0 3.3 6.7 6 15 6s15-2.7 15-6V11c0 3.3-6.7 6-15 6S9 14.3 9 11z" />
          <ellipse cx="24" cy="11" rx="12" ry="3.5" fill={INK_ALT} />
        </g>
      )}
      {kind === "doc" && (
        <g>
          <path d="M12 6h17l9 9v27H12z" fill={INK} />
          <path d="M29 6v9h9z" fill={INK_ALT} />
          <rect x="17" y="19" width="7" height="7" fill={CUTOUT} />
          <rect x="27" y="20" width="7" height="2.4" fill={CUTOUT} />
          <rect x="27" y="24" width="7" height="2.4" fill={CUTOUT} />
          <rect x="17" y="30" width="17" height="2.4" fill={CUTOUT} />
          <rect x="17" y="35" width="13" height="2.4" fill={CUTOUT} />
        </g>
      )}
      {(kind === "chunks" || kind === "retrieved") && (
        <g>
          <rect x="9" y="6" width="22" height="29" rx="1.5" fill={INK} opacity="0.55" />
          <rect x="14" y="10" width="22" height="29" rx="1.5" fill={INK} opacity="0.8" />
          <rect x="19" y="14" width="21" height="28" rx="1.5" fill={INK} stroke={CUTOUT} strokeWidth="1.8" />
          {kind === "retrieved" && (
            <g fill={CUTOUT}>
              <rect x="23" y="21" width="13" height="2.4" rx="1" />
              <rect x="23" y="26" width="11" height="2.4" rx="1" />
              <rect x="23" y="31" width="8" height="2.4" rx="1" />
            </g>
          )}
        </g>
      )}
      {kind === "vectordb" && (
        <g fill={INK}>
          {[10, 17, 24, 31, 38].map((cy, idx) => (
            <g key={cy}>
              {idx > 0 && <path d={`M8 ${cy - 4}v4c0 3 7.2 5.5 16 5.5s16-2.5 16-5.5v-4z`} fill={INK} />}
              <ellipse cx="24" cy={cy} rx="16" ry="5" fill={idx === 0 ? INK : INK_ALT} stroke={CUTOUT} strokeWidth="1.6" />
            </g>
          ))}
        </g>
      )}
      {kind === "response" && (
        <g>
          <rect x="10" y="7" width="23" height="34" rx="1.5" fill={INK} />
          <g transform="rotate(-38 31 24)">
            <rect x="25" y="10" width="7" height="24" rx="1" fill={CUTOUT} stroke={INK} strokeWidth="2" />
            <path d="M25 34l3.5 6 3.5-6z" fill={INK} />
          </g>
          <rect x="15" y="14" width="10" height="2.3" fill={CUTOUT} />
          <rect x="15" y="20" width="9" height="2.3" fill={CUTOUT} />
          <rect x="15" y="26" width="11" height="2.3" fill={CUTOUT} />
        </g>
      )}
      {kind === "cache" && (
        <g>
          <rect x="7" y="9" width="34" height="30" rx="6" fill={INK} />
          <path d="M27 13L16 26h8l-3 9 11-13h-8z" fill={AMBER} />
        </g>
      )}
      {kind === "search" && (
        <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round">
          <circle cx="21" cy="21" r="11" />
          <line x1="29" y1="29" x2="39" y2="39" />
        </g>
      )}
      {kind === "rerank" && (
        <g fill={INK}>
          <rect x="8" y="10" width="22" height="5" rx="2" />
          <rect x="8" y="21" width="32" height="6" rx="2" fill={INK_ALT} />
          <rect x="8" y="33" width="16" height="5" rx="2" opacity="0.65" />
          <circle cx="38" cy="12.5" r="4" fill={AMBER} />
        </g>
      )}
      {kind === "graph" && (
        <g>
          <line x1="12" y1="14" x2="36" y2="12" stroke={INK} strokeWidth="3" />
          <line x1="12" y1="14" x2="23" y2="36" stroke={INK} strokeWidth="3" />
          <line x1="36" y1="12" x2="23" y2="36" stroke={INK} strokeWidth="3" />
          <line x1="36" y1="12" x2="39" y2="33" stroke={INK} strokeWidth="2.5" />
          <circle cx="12" cy="14" r="6" fill={INK} />
          <circle cx="36" cy="12" r="6" fill={INK} />
          <circle cx="23" cy="36" r="6" fill={INK_ALT} />
          <circle cx="39" cy="33" r="4.5" fill={AMBER} />
        </g>
      )}
      {kind === "agent" && (
        <g>
          <rect x="10" y="12" width="28" height="24" rx="6" fill={INK} />
          <circle cx="19" cy="23" r="3.4" fill={CUTOUT} />
          <circle cx="29" cy="23" r="3.4" fill={CUTOUT} />
          <rect x="18" y="30" width="12" height="2.6" rx="1.3" fill={AMBER} />
          <rect x="22.5" y="5" width="3" height="7" fill={INK} />
          <circle cx="24" cy="5" r="3" fill={AMBER} />
        </g>
      )}
      {kind === "tool" && (
        <g>
          <path d="M31 7a9 9 0 0 0-8.6 11.7L9 32.1a3.6 3.6 0 0 0 5.1 5.1l13.4-13.4A9 9 0 0 0 39 11l-5 5-4-4 5-5A9 9 0 0 0 31 7z" fill={INK} />
        </g>
      )}
      {kind === "memory" && (
        <g>
          <rect x="9" y="8" width="30" height="32" rx="5" fill={INK} />
          <rect x="14" y="14" width="20" height="4" rx="2" fill={CUTOUT} />
          <rect x="14" y="22" width="20" height="4" rx="2" fill={AMBER} />
          <rect x="14" y="30" width="14" height="4" rx="2" fill={CUTOUT} />
        </g>
      )}
      {kind === "shield" && (
        <g>
          <path d="M24 5L8 12v12c0 10.5 6.8 18 16 20 9.2-2 16-9.5 16-20V12z" fill={INK} />
          <path d="M17 24l5 5 10-11" fill="none" stroke={CUTOUT} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "user" && (
        <g fill={INK}>
          <circle cx="24" cy="15" r="8" />
          <path d="M9 40c0-8.5 6.7-14 15-14s15 5.5 15 14z" />
        </g>
      )}
      {kind === "llm" && (
        <g>
          <rect x="7" y="10" width="34" height="28" rx="6" fill={INK} />
          <path d="M24 15l2.5 6.5L33 24l-6.5 2.5L24 33l-2.5-6.5L15 24l6.5-2.5z" fill={AMBER} />
        </g>
      )}
      {kind === "router" && (
        <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="24" r="4.5" fill={INK} />
          <path d="M14.5 24H23L35 12" />
          <path d="M23 24h14" />
          <path d="M23 24l12 12" />
          <circle cx="37" cy="12" r="3.5" fill={AMBER} stroke={INK} strokeWidth="1.5" />
          <circle cx="39" cy="24" r="3.5" fill={INK} />
          <circle cx="37" cy="36" r="3.5" fill={INK} />
        </g>
      )}
      {kind === "web" && (
        <g fill="none" stroke={INK} strokeWidth="3">
          <circle cx="24" cy="24" r="15" />
          <ellipse cx="24" cy="24" rx="7" ry="15" />
          <line x1="9" y1="24" x2="39" y2="24" />
          <line x1="12" y1="16" x2="36" y2="16" />
          <line x1="12" y1="32" x2="36" y2="32" />
        </g>
      )}
      {kind === "image" && (
        <g>
          <rect x="7" y="9" width="34" height="30" rx="3" fill={INK} />
          <circle cx="17" cy="19" r="3.8" fill={AMBER} />
          <path d="M10 35l10-11 7 7 5-5 6 9z" fill={CUTOUT} />
        </g>
      )}
      {(kind === "eval" || kind === "check") && (
        <g>
          <rect x="9" y="7" width="30" height="34" rx="4" fill={INK} />
          <path d="M16 25l5 5 11-12" fill="none" stroke={AMBER} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "human" && (
        <g>
          <circle cx="24" cy="14" r="7" fill={INK} />
          <path d="M10 38c0-7.5 6.3-13 14-13s14 5.5 14 13" fill={INK} />
          <circle cx="37" cy="14" r="6" fill={AMBER} />
          <path d="M34 14l2 2 4-4" fill="none" stroke="#111827" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {kind === "prompt" && (
        <g>
          <path d="M8 10h32v22H22l-9 8v-8H8z" fill={INK} />
          <rect x="14" y="16" width="20" height="3" rx="1.5" fill={CUTOUT} />
          <rect x="14" y="23" width="13" height="3" rx="1.5" fill={AMBER} />
        </g>
      )}
    </g>
  );
}

function wrapLabel(text: string, maxChars = 15): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export default function ConceptSchematic({
  spec,
  caption,
}: {
  spec: ConceptSchematicSpec;
  caption?: string;
}) {
  const n = spec.stages.length;
  const colW = n <= 4 ? 195 : n === 5 ? 162 : 142;
  const padX = 56;
  const W = padX * 2 + colW * (n - 1) + 90;
  const hasStack = spec.stages.some((s) => s.stackTop && s.stackBottom);
  const hasBrackets = Boolean(spec.brackets && spec.brackets.length > 0);
  const mainY = hasStack ? 128 : 96;
  const H = (hasStack ? 236 : 182) + (hasBrackets ? 58 : 8);

  const stageX = (idx: number) => padX + 44 + idx * colW;

  return (
    <figure className="csch-card">
      <div className="csch-head">
        {spec.badge && <span className="csch-badge">{spec.badge}</span>}
        <h3 className="csch-title">{spec.title}</h3>
        {spec.subtitle && <p className="csch-sub">{spec.subtitle}</p>}
      </div>

      <div className="csch-svg-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="csch-svg"
          role="img"
          aria-label={spec.title}
        >
          <defs>
            <marker
              id={`csch-arr-${spec.title.replace(/[^a-z0-9]/gi, "").slice(0, 12)}`}
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill={ARROW} />
            </marker>
          </defs>

          {/* Horizontal connecting arrows */}
          {spec.stages.map((st, idx) => {
            if (idx >= n - 1) return null;
            const x1 = stageX(idx);
            const x2 = stageX(idx + 1);
            const marker = `url(#csch-arr-${spec.title.replace(/[^a-z0-9]/gi, "").slice(0, 12)})`;
            if (st.stackTop && st.stackBottom) {
              return (
                <g key={`arr-${idx}`}>
                  <line x1={x1 + 32} y1={mainY - 56} x2={x2 - 36} y2={mainY - 12} stroke={ARROW} strokeWidth="1.5" markerEnd={marker} />
                  <line x1={x1 + 32} y1={mainY + 56} x2={x2 - 36} y2={mainY + 12} stroke={ARROW} strokeWidth="1.5" markerEnd={marker} />
                </g>
              );
            }
            return (
              <line
                key={`arr-${idx}`}
                x1={x1 + 34}
                y1={mainY}
                x2={x2 - 36}
                y2={mainY}
                stroke={ARROW}
                strokeWidth="1.5"
                markerEnd={marker}
              />
            );
          })}

          {/* Vertical Amber Group Dividers & Bottom Golden Labels */}
          {hasBrackets &&
            spec.brackets!.map((b, bIdx) => {
              const leftBoundary = stageX(b.fromIdx) - colW * 0.44;
              const rightBoundary = stageX(b.toIdx) + colW * 0.44;
              const centerX = (leftBoundary + rightBoundary) / 2;
              const topY = mainY + 28;
              const botY = H - 36;
              return (
                <g key={`br-${bIdx}`}>
                  <line x1={leftBoundary} y1={topY} x2={leftBoundary} y2={botY} stroke={AMBER} strokeWidth="1.9" />
                  <line x1={rightBoundary} y1={topY} x2={rightBoundary} y2={botY} stroke={AMBER} strokeWidth="1.9" />
                  <text
                    x={centerX}
                    y={H - 12}
                    textAnchor="middle"
                    fontSize="13.5"
                    fontWeight="800"
                    fill={AMBER_TEXT}
                  >
                    {b.label}
                  </text>
                </g>
              );
            })}

          {/* Icons & Crisp Labels */}
          {spec.stages.map((st, idx) => {
            const cx = stageX(idx);
            if (st.stackTop && st.stackBottom) {
              return (
                <g key={st.id}>
                  <SchematicIcon kind={st.stackTop.icon} x={cx} y={mainY - 64} size={42} />
                  <text x={cx} y={mainY - 30} textAnchor="middle" fontSize="12.5" fontWeight="650" fill={LABEL}>
                    {st.stackTop.label}
                  </text>
                  <SchematicIcon kind={st.stackBottom.icon} x={cx} y={mainY + 46} size={42} />
                  <text x={cx} y={mainY + 82} textAnchor="middle" fontSize="12.5" fontWeight="650" fill={LABEL}>
                    {st.stackBottom.label}
                  </text>
                </g>
              );
            }

            const lines = wrapLabel(st.label, n >= 6 ? 12 : 14);
            return (
              <g key={st.id}>
                <SchematicIcon kind={st.icon} x={cx} y={mainY} size={48} />
                {lines.map((ln, lIdx) => (
                  <text
                    key={lIdx}
                    x={cx}
                    y={mainY + 42 + lIdx * 15}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="680"
                    fill={LABEL}
                  >
                    {ln}
                  </text>
                ))}
                {st.sublabel && (
                  <text
                    x={cx}
                    y={mainY + 42 + lines.length * 15 + 1}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="500"
                    fill={SUB}
                  >
                    {st.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {(spec.footnote || caption) && (
        <figcaption className="csch-caption">{caption || spec.footnote}</figcaption>
      )}
    </figure>
  );
}
