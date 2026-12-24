"use client";

import React, { useState } from "react";
import { XYPlotSpec } from "@/types";
import { formatInlineText } from "@/components/FormattedText";

interface XYPlotVisualizerProps {
  plot: XYPlotSpec;
}

function niceTicks(min: number, max: number, count = 5): number[] {
  const step = (max - min) / (count - 1);
  return Array.from({ length: count }, (_, i) => {
    const val = min + i * step;
    return Math.abs(val) < 1e-9 ? 0 : Number(val.toFixed(2));
  });
}

export default function XYPlotVisualizer({ plot }: XYPlotVisualizerProps) {
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());

  const W = 680;
  const H = 310;
  const padL = 58;
  const padR = 26;
  const padT = 22;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX = (x: number) =>
    padL + ((x - plot.xMin) / Math.max(1e-9, plot.xMax - plot.xMin)) * plotW;
  const mapY = (y: number) =>
    padT + plotH - ((y - plot.yMin) / Math.max(1e-9, plot.yMax - plot.yMin)) * plotH;

  const xTicks = niceTicks(plot.xMin, plot.xMax, 5);
  const yTicks = niceTicks(plot.yMin, plot.yMax, 5);

  const hasZeroX = plot.xMin < 0 && plot.xMax > 0;
  const hasZeroY = plot.yMin < 0 && plot.yMax > 0;

  const toggleSeries = (idx: number) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else if (next.size < plot.series.length - 1) next.add(idx);
      return next;
    });
  };

  return (
    <div className="xy-plot-card">
      <div className="xy-plot-hdr">
        <div className="xy-plot-badge">X–Y Plot · Interactive Math Curve</div>
        <div className="xy-plot-title">{formatInlineText(plot.title)}</div>
        {plot.subtitle && (
          <div className="xy-plot-sub">{formatInlineText(plot.subtitle)}</div>
        )}
      </div>

      {/* Clickable legend toggles */}
      {plot.series.length > 1 && (
        <div className="xy-plot-legend" role="group" aria-label="Toggle plot curves">
          {plot.series.map((s, idx) => {
            const isHidden = hidden.has(idx);
            return (
              <button
                key={s.label}
                type="button"
                className={`xy-plot-legend-btn ${isHidden ? "muted" : ""}`}
                onClick={() => toggleSeries(idx)}
                aria-pressed={!isHidden}
              >
                <span
                  className="xy-plot-swatch"
                  style={{
                    background: isHidden ? "transparent" : s.color,
                    borderColor: s.color,
                  }}
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="xy-plot-svg-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="xy-plot-svg"
          role="img"
          aria-label={plot.title}
        >
          {/* Gridlines & tick labels */}
          {xTicks.map((tx) => {
            const px = mapX(tx);
            return (
              <g key={`x-${tx}`}>
                <line
                  x1={px}
                  y1={padT}
                  x2={px}
                  y2={padT + plotH}
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={px}
                  y={padT + plotH + 17}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#94a3b8"
                >
                  {tx}
                </text>
              </g>
            );
          })}
          {yTicks.map((ty) => {
            const py = mapY(ty);
            return (
              <g key={`y-${ty}`}>
                <line
                  x1={padL}
                  y1={py}
                  x2={padL + plotW}
                  y2={py}
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={py + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94a3b8"
                >
                  {ty}
                </text>
              </g>
            );
          })}

          {/* Frame axes */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="rgba(15,23,42,0.35)"
            stroke="rgba(148,163,184,0.32)"
            strokeWidth="1.2"
          />

          {/* Zero reference axes */}
          {hasZeroX && (
            <line
              x1={mapX(0)}
              y1={padT}
              x2={mapX(0)}
              y2={padT + plotH}
              stroke="rgba(226,232,240,0.35)"
              strokeWidth="1.1"
            />
          )}
          {hasZeroY && (
            <line
              x1={padL}
              y1={mapY(0)}
              x2={padL + plotW}
              y2={mapY(0)}
              stroke="rgba(226,232,240,0.35)"
              strokeWidth="1.1"
            />
          )}

          {/* Plot Curves */}
          {plot.series.map((s, idx) => {
            if (hidden.has(idx) || s.points.length < 2) return null;
            const d = s.points
              .map(([x, y], i) => {
                const clampedY = Math.max(plot.yMin, Math.min(plot.yMax, y));
                return `${i === 0 ? "M" : "L"}${mapX(x).toFixed(1)},${mapY(clampedY).toFixed(1)}`;
              })
              .join(" ");
            return (
              <path
                key={s.label}
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={s.dashed ? "6 4" : undefined}
              />
            );
          })}

          {/* Optional Scatter Points (e.g., XOR, regression data) */}
          {plot.scatter?.map((pt, i) => {
            const cx = mapX(pt.x);
            const cy = mapY(pt.y);
            return (
              <g key={`sc-${i}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="5.5"
                  fill={pt.color}
                  stroke="#0b0f19"
                  strokeWidth="1.5"
                />
                {pt.label && (
                  <text
                    x={cx + 8}
                    y={cy - 6}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#e2e8f0"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Annotations */}
          {plot.annotations?.map((a, i) => {
            const cx = mapX(a.x);
            const cy = mapY(a.y);
            const alignRight = cx > padL + plotW * 0.68;
            return (
              <g key={`an-${i}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill={a.color || "#f5b841"}
                  stroke="#090b10"
                  strokeWidth="1.5"
                />
                <text
                  x={alignRight ? cx - 8 : cx + 8}
                  y={cy - 8}
                  textAnchor={alignRight ? "end" : "start"}
                  fontSize="9.6"
                  fontWeight="700"
                  fill={a.color || "#fcd34d"}
                >
                  {a.label}
                </text>
              </g>
            );
          })}

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y={H - 8}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#cbd5e1"
          >
            {plot.xLabel}
          </text>
          <text
            x="16"
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#cbd5e1"
            transform={`rotate(-90 16 ${padT + plotH / 2})`}
          >
            {plot.yLabel}
          </text>
        </svg>
      </div>

      {plot.caption && (
        <div className="xy-plot-caption">{formatInlineText(plot.caption)}</div>
      )}
    </div>
  );
}
