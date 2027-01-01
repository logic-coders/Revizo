"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SDTopologyNode, SDTopologyStep, SDVisualDiagram } from "@/types";
import { formatInlineText } from "@/components/FormattedText";
import { FiPause, FiPlay, FiSkipBack, FiSkipForward } from "react-icons/fi";

interface SDConceptVisualizerProps {
  diagram: SDVisualDiagram;
}

const TONE_HEX: Record<string, string> = {
  accent: "#38bdf8",
  success: "#22c55e",
  warn: "#f59e0b",
  danger: "#ef4444",
  neutral: "#94a3b8",
};

/**
 * Splits text onto at most `maxLines` lines at word boundaries so SVG labels
 * never spill outside their pill/box or collide with neighboring shapes.
 */
function wrapSvgText(text: string, maxChars: number, maxLines = 2): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [""];
  if (cleaned.length <= maxChars) return [cleaned];

  const words = cleaned.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (!current) {
      // Single very long token (e.g. annotation/property name): keep intact on line unless overflow
      if (lines.length === maxLines - 1) {
        const rest = [word, ...words.slice(i + 1)].join(" ");
        lines.push(rest.length > maxChars + 4 ? `${rest.slice(0, maxChars + 1)}…` : rest);
        return lines;
      }
      lines.push(word);
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(" ");
        lines.push(rest.length > maxChars + 4 ? `${rest.slice(0, maxChars + 1)}…` : rest);
        return lines;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function getBoxedShapeWidth(node: SDTopologyNode): number {
  const labelW = node.label.length * 6.8 + 24;
  const subW = node.sub ? node.sub.length * 5.6 + 20 : 0;
  const baseW = node.shape === "queue" ? 88 : node.shape === "shield" ? 84 : 76;
  return Math.max(baseW, Math.min(180, Math.max(labelW, subW)));
}

function renderNodeIconSvg(shape: SDTopologyNode["shape"], stroke: string, boxW?: number) {
  switch (shape) {
    case "client":
      return (
        <g transform="translate(-22, -16)">
          <rect x="2" y="0" width="40" height="24" rx="3" fill="#141418" stroke={stroke} strokeWidth="2.2" />
          <rect x="7" y="4" width="30" height="15" rx="1.5" fill="rgba(56,189,248,0.18)" />
          <path d="M-2,27 L46,27 L42,32 L2,32 Z" fill={stroke} />
        </g>
      );
    case "cloud":
      return (
        <g transform="translate(-40, -23)">
          <path
            d="M22,42 C10,42 3,35 3,26 C3,18 9,12 17,12 C20,4 30,0 40,2 C49,0 59,6 61,15 C70,15 77,21 77,29 C77,37 70,42 60,42 Z"
            fill="#141418"
            stroke={stroke}
            strokeWidth="2.5"
          />
        </g>
      );
    case "server":
      return (
        <g transform="translate(-26, -24)">
          <polygon points="8,0 44,0 50,8 2,8" fill={stroke} opacity="0.85" />
          <rect x="2" y="11" width="48" height="14" rx="2" fill="#141418" stroke={stroke} strokeWidth="2" />
          <rect x="7" y="15" width="16" height="6" rx="1" fill={stroke} opacity="0.65" />
          <circle cx="42" cy="18" r="2.2" fill="#22c55e" />
          <rect x="2" y="29" width="48" height="14" rx="2" fill="#141418" stroke={stroke} strokeWidth="2" />
          <rect x="7" y="33" width="16" height="6" rx="1" fill={stroke} opacity="0.65" />
          <circle cx="42" cy="36" r="2.2" fill={stroke} />
        </g>
      );
    case "db":
      return (
        <g transform="translate(-24, -22)">
          <ellipse cx="24" cy="8" rx="22" ry="7" fill="#141418" stroke={stroke} strokeWidth="2.2" />
          <path d="M2,8 L2,36 C2,40 46,40 46,36 L46,8" fill="#141418" stroke={stroke} strokeWidth="2.2" />
          <path d="M2,18 C2,22 46,22 46,18" fill="none" stroke={stroke} strokeWidth="1.4" opacity="0.65" />
          <path d="M2,28 C2,32 46,32 46,28" fill="none" stroke={stroke} strokeWidth="1.4" opacity="0.65" />
        </g>
      );
    case "cache": {
      const w = boxW || 76;
      return (
        <g transform={`translate(${-w / 2}, -20)`}>
          <rect x="0" y="0" width={w} height="38" rx="8" fill="#141418" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    }
    case "queue": {
      const w = boxW || 88;
      return (
        <g transform={`translate(${-w / 2}, -19)`}>
          <rect x="0" y="0" width={w} height="36" rx="6" fill="#141418" stroke={stroke} strokeWidth="2.2" />
          <line x1={w * 0.25} y1="0" x2={w * 0.25} y2="36" stroke={stroke} strokeWidth="1.2" opacity="0.35" />
          <line x1={w * 0.5} y1="0" x2={w * 0.5} y2="36" stroke={stroke} strokeWidth="1.2" opacity="0.35" />
          <line x1={w * 0.75} y1="0" x2={w * 0.75} y2="36" stroke={stroke} strokeWidth="1.2" opacity="0.35" />
        </g>
      );
    }
    case "shield": {
      const w = boxW || 84;
      return (
        <g transform={`translate(${-w / 2}, -20)`}>
          <rect x="0" y="0" width={w} height="38" rx="9" fill="#141418" stroke={stroke} strokeWidth="2.4" />
        </g>
      );
    }
  }
}

function getNodeRadiusOffset(shape: SDTopologyNode["shape"], dynamicBoxW?: number): { rx: number; ry: number } {
  switch (shape) {
    case "cloud":
      return { rx: 48, ry: 28 };
    case "server":
      return { rx: 34, ry: 32 };
    case "client":
      return { rx: 32, ry: 26 };
    case "queue":
    case "shield":
    case "cache":
      return { rx: (dynamicBoxW ? dynamicBoxW / 2 : 46) + 6, ry: 25 };
    default:
      return { rx: 44, ry: 26 };
  }
}

function buildCompleteTopologySteps(
  diagram: Extract<SDVisualDiagram, { kind: "topology" }>
): SDTopologyStep[] {
  const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));
  const baseSteps: SDTopologyStep[] = [...(diagram.steps || [])];

  const coveredNodes = new Set(baseSteps.flatMap((s) => s.activeNodeIds));
  const coveredEdges = new Set(baseSteps.flatMap((s) => s.activeEdgeIndices));

  // If no steps authored or some edges remain uncovered, append one step per missing edge
  diagram.edges.forEach((edge, idx) => {
    if (!coveredEdges.has(idx)) {
      const a = nodeMap.get(edge.from);
      const b = nodeMap.get(edge.to);
      baseSteps.push({
        title: `${a?.label || edge.from} ${edge.bidirectional ? "↔" : "→"} ${b?.label || edge.to}`,
        desc:
          edge.label ||
          `${a?.sub || a?.label || edge.from} communicates with ${b?.sub || b?.label || edge.to}.`,
        activeNodeIds: [edge.from, edge.to],
        activeEdgeIndices: [idx],
      });
      coveredNodes.add(edge.from);
      coveredNodes.add(edge.to);
      coveredEdges.add(idx);
    }
  });

  // Guarantee any standalone node is also stepped through
  for (const node of diagram.nodes) {
    if (!coveredNodes.has(node.id)) {
      baseSteps.push({
        title: node.label,
        desc: node.sub || node.label,
        activeNodeIds: [node.id],
        activeEdgeIndices: [],
      });
      coveredNodes.add(node.id);
    }
  }

  return baseSteps;
}

function polarToCartesian(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export default function SDConceptVisualizer({ diagram }: SDConceptVisualizerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const topologySteps = useMemo(
    () => (diagram.kind === "topology" ? buildCompleteTopologySteps(diagram) : []),
    [diagram]
  );

  const totalSteps =
    diagram.kind === "topology"
      ? topologySteps.length
      : diagram.kind === "resolution-flow"
      ? diagram.steps.length
      : diagram.kind === "sequence"
      ? diagram.messages.length
      : diagram.kind === "comparison-split" || diagram.kind === "dual-topology"
      ? 2
      : diagram.kind === "packet-lanes"
      ? diagram.lanes.length
      : diagram.kind === "bit-ring"
      ? diagram.mode === "hash-ring"
        ? (diagram.ringKeys?.length || diagram.ringNodes?.length || 0)
        : (diagram.segments?.length || 0)
      : 0;

  useEffect(() => {
    if (!isPlaying || totalSteps < 2) return;
    if (stepIdx >= totalSteps - 1) {
      const done = setTimeout(() => setIsPlaying(false), 700);
      return () => clearTimeout(done);
    }
    const timer = setTimeout(() => {
      setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
    }, 1500);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, totalSteps]);

  const renderTransport = (narrationTitle?: string, narrationDesc?: string) => {
    if (totalSteps < 2) return null;
    return (
      <div className="flow-step-player-bar">
        <div className="dsa-viz-transport">
          <button
            type="button"
            className="dsa-viz-ctrl-btn primary"
            onClick={() => {
              if (!isPlaying && stepIdx >= totalSteps - 1) {
                setStepIdx(0);
                setIsPlaying(true);
              } else {
                setIsPlaying((p) => !p);
              }
            }}
          >
            {isPlaying ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <FiPause size={12} /> Pause
              </span>
            ) : stepIdx >= totalSteps - 1 ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <FiPlay size={12} /> Replay
              </span>
            ) : (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <FiPlay size={12} /> Play
              </span>
            )}
          </button>
          <button
            type="button"
            className="dsa-viz-ctrl-btn"
            disabled={stepIdx === 0}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
          >
            <FiSkipBack size={12} /> Prev
          </button>
          <button
            type="button"
            className="dsa-viz-ctrl-btn"
            disabled={stepIdx >= totalSteps - 1}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
          >
            Next <FiSkipForward size={12} />
          </button>
          <button
            type="button"
            className="dsa-viz-ctrl-btn"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
          >
            ↺ Reset
          </button>
        </div>
        {narrationTitle && (
          <div className="dsa-viz-narration" style={{ width: "100%", marginTop: "8px" }}>
            <span className="dsa-viz-narration-badge">
              {stepIdx + 1} / {totalSteps}
            </span>
            <div className="dsa-viz-narration-text">
              <strong>{formatInlineText(narrationTitle)}</strong>
              {narrationDesc ? <>: {formatInlineText(narrationDesc)}</> : null}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (diagram.kind === "topology") {
    const W = diagram.viewBoxWidth || 780;
    const H = diagram.viewBoxHeight || 310;
    const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));
    const activeStep = topologySteps[Math.min(stepIdx, Math.max(0, topologySteps.length - 1))];
    const activeNodes = activeStep ? new Set(activeStep.activeNodeIds) : null;
    const activeEdges = activeStep ? new Set(activeStep.activeEdgeIndices) : null;

    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            ARCHITECTURE &amp; NETWORK TOPOLOGY
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(activeStep?.title, activeStep?.desc)}
        </div>

        <div className="sd-svg-scroll">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="sd-svg-canvas"
            role="img"
            aria-label={diagram.title}
          >
            <defs>
              {(["accent", "success", "warn", "danger", "neutral"] as const).map((t) => (
                <React.Fragment key={t}>
                  <marker id={`sd-arr-${t}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill={TONE_HEX[t]} />
                  </marker>
                  <marker id={`sd-arr-start-${t}`} markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto">
                    <path d="M8,0 L0,4 L8,8 Z" fill={TONE_HEX[t]} />
                  </marker>
                </React.Fragment>
              ))}
            </defs>

            {diagram.edges.map((edge, idx) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const len = Math.hypot(dx, dy) || 1;
              const ux = dx / len;
              const uy = dy / len;
              const offA = getNodeRadiusOffset(
                a.shape,
                a.shape === "cache" || a.shape === "queue" || a.shape === "shield"
                  ? getBoxedShapeWidth(a)
                  : undefined
              );
              const offB = getNodeRadiusOffset(
                b.shape,
                b.shape === "cache" || b.shape === "queue" || b.shape === "shield"
                  ? getBoxedShapeWidth(b)
                  : undefined
              );
              const padStart = Math.abs(ux) * offA.rx + Math.abs(uy) * offA.ry;
              const padEnd = Math.abs(ux) * offB.rx + Math.abs(uy) * offB.ry;
              const x1 = a.x + ux * padStart;
              const y1 = a.y + uy * padStart;
              const x2 = b.x - ux * padEnd;
              const y2 = b.y - uy * padEnd;
              const isEdgeActive = activeEdges ? activeEdges.has(idx) : false;
              const tone = isEdgeActive ? edge.tone || "accent" : edge.tone || "neutral";
              const color = TONE_HEX[tone];
              const pillW = edge.label ? Math.max(54, edge.label.length * 6.5 + 18) : 0;
              const rawMx = (x1 + x2) / 2;
              const mx = Math.max(pillW / 2 + 8, Math.min(W - pillW / 2 - 8, rawMx));
              const perpShift = Math.abs(uy) > 0.75 ? -2 : -12;
              const my = Math.max(18, Math.min(H - 18, (y1 + y2) / 2 + perpShift));

              return (
                <g key={idx} opacity={activeEdges && !isEdgeActive ? 0.42 : 1}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={color}
                    strokeWidth={isEdgeActive ? 3 : 1.7}
                    strokeDasharray={edge.dashed ? "5 4" : undefined}
                    className={isEdgeActive ? "uml-edge-animated" : undefined}
                    markerEnd={`url(#sd-arr-${tone})`}
                    markerStart={edge.bidirectional ? `url(#sd-arr-start-${tone})` : undefined}
                  />
                  {edge.label && (
                    <g transform={`translate(${mx}, ${my})`}>
                      <rect
                        x={-pillW / 2}
                        y={-9}
                        width={pillW}
                        height={18}
                        rx={4}
                        fill="#0b0b0e"
                        stroke={color}
                        strokeWidth={isEdgeActive ? 1.2 : 0.75}
                      />
                      <text x={0} y={3} textAnchor="middle" fontSize="10" fontWeight="700" fill={color}>
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {diagram.nodes.map((node) => {
              const isActive = activeNodes ? activeNodes.has(node.id) : false;
              const tone = isActive ? "accent" : node.tone || "neutral";
              const stroke = TONE_HEX[tone];
              const dimmed = activeNodes ? !isActive : false;
              const isBoxedText = node.shape === "cloud" || node.shape === "cache" || node.shape === "queue" || node.shape === "shield";
              const dynW =
                node.shape === "cache" || node.shape === "queue" || node.shape === "shield"
                  ? getBoxedShapeWidth(node)
                  : undefined;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  opacity={dimmed ? 0.48 : 1}
                >
                  {isActive && (
                    <circle cx={0} cy={0} r={42} fill="none" stroke="#38bdf8" strokeWidth={1.2} strokeDasharray="4 3" opacity={0.65} />
                  )}
                  {renderNodeIconSvg(node.shape, stroke, dynW)}
                  {node.shape === "cloud" ? (
                    <text x="0" y="2" textAnchor="middle" fontSize="11.5" fontWeight="750" fill="#f8fafc">
                      {node.label}
                    </text>
                  ) : isBoxedText ? (
                    <>
                      <text x="0" y={node.sub ? -3 : 3} textAnchor="middle" fontSize="11" fontWeight="750" fill="#f8fafc">
                        {node.label}
                      </text>
                      {node.sub && (
                        <text x="0" y={11} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#cbd5e1">
                          {node.sub}
                        </text>
                      )}
                    </>
                  ) : (
                    <>
                      <text x="0" y={34} textAnchor="middle" fontSize="11.5" fontWeight="750" fill="#f8fafc">
                        {node.label}
                      </text>
                      {node.sub && (
                        <text x="0" y={48} textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#94a3b8">
                          {node.sub}
                        </text>
                      )}
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {diagram.callout && (
          <div className="sd-diagram-callout">{formatInlineText(diagram.callout)}</div>
        )}
      </div>
    );
  }

  if (diagram.kind === "resolution-flow") {
    const hasBypass = (diagram.bypassPaths?.length ?? 0) > 0;
    const W = hasBypass ? 920 : 820;
    const topPad = 24;
    const actorBoxW = 204;
    const circleX = 248;
    const pillX = 278;
    const pillW = hasBypass ? 356 : 520;
    const maxActionChars = hasBypass ? 46 : 68;
    const rowLayouts = diagram.steps.map((st) => {
      const actionLines = wrapSvgText(st.actionTitle, maxActionChars, 3);
      const actorLines = wrapSvgText(st.actorLabel, 22, 2);
      const subLines = st.actorSub ? wrapSvgText(st.actorSub, 27, 2) : [];
      const pillH = actionLines.length === 1 ? 36 : actionLines.length === 2 ? 50 : 64;
      const actorH = Math.max(46, (actorLines.length + subLines.length) * 14 + 14);
      const boxH = Math.max(pillH, actorH);
      return { st, actionLines, actorLines, subLines, pillH, actorH, boxH };
    });

    const rowCenters: number[] = [];
    let cursorY = topPad;
    for (let i = 0; i < rowLayouts.length; i++) {
      const half = rowLayouts[i].boxH / 2;
      rowCenters.push(cursorY + half);
      const gap = i < rowLayouts.length - 1 && rowLayouts[i].st.edgeToNextLabel ? 38 : 26;
      cursorY += rowLayouts[i].boxH + gap;
    }
    const H = cursorY + 14;
    const activeStepNum = diagram.steps[stepIdx]?.step;

    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            STEP-BY-STEP REQUEST &amp; FAST-PATH FLOW
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(
            `Step ${diagram.steps[stepIdx]?.step}: ${diagram.steps[stepIdx]?.actionTitle}`,
            diagram.steps[stepIdx]?.actorLabel +
              (diagram.steps[stepIdx]?.actorSub ? ` (${diagram.steps[stepIdx]?.actorSub})` : "")
          )}
        </div>

        <div className="sd-svg-scroll">
          <svg viewBox={`0 0 ${W} ${H}`} className="sd-svg-canvas" role="img" aria-label={diagram.title}>
            <defs>
              <linearGradient id="resPillGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
              <marker id="res-down-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
              </marker>
              <marker id="res-bypass-ok" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#22c55e" />
              </marker>
              <marker id="res-bypass-warn" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#f59e0b" />
              </marker>
            </defs>

            {rowLayouts.map(({ st, actionLines, actorLines, subLines, pillH, actorH }, idx) => {
              const cy = rowCenters[idx];
              const isAct = activeStepNum === st.step;
              const nextY = rowCenters[idx + 1];
              const edgeMidY = nextY !== undefined ? (cy + actorH / 2 + (nextY - rowLayouts[idx + 1].actorH / 2)) / 2 : 0;
              const totalActorTextH = (actorLines.length + subLines.length) * 13;
              const actorTextStartY = cy - totalActorTextH / 2 + 10;

              return (
                <g key={st.step} opacity={isAct ? 1 : 0.78}>
                  <rect
                    x={14}
                    y={cy - actorH / 2}
                    width={actorBoxW}
                    height={actorH}
                    rx={8}
                    fill="#141418"
                    stroke={isAct ? "#38bdf8" : "#334155"}
                    strokeWidth={isAct ? 2.2 : 1.2}
                  />
                  {st.actorIcon && (
                    <text x={28} y={cy + 5} fontSize="15">
                      {st.actorIcon}
                    </text>
                  )}
                  {actorLines.map((ln, lIdx) => (
                    <text
                      key={`a-${lIdx}`}
                      x={st.actorIcon ? 52 : 28}
                      y={actorTextStartY + lIdx * 13}
                      fontSize="11"
                      fontWeight="700"
                      fill="#f8fafc"
                    >
                      {ln}
                    </text>
                  ))}
                  {subLines.map((ln, lIdx) => (
                    <text
                      key={`s-${lIdx}`}
                      x={52}
                      y={actorTextStartY + (actorLines.length + lIdx) * 13}
                      fontSize="9.3"
                      fill="#94a3b8"
                    >
                      {ln}
                    </text>
                  ))}

                  <circle
                    cx={circleX}
                    cy={cy}
                    r={14}
                    fill={isAct ? "#22c55e" : "#1e293b"}
                    stroke="#38bdf8"
                    strokeWidth={isAct ? 2.4 : 1.5}
                  />
                  <text x={circleX} y={cy + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
                    {st.step}
                  </text>

                  <rect
                    x={pillX}
                    y={cy - pillH / 2}
                    width={pillW}
                    height={pillH}
                    rx={Math.min(18, pillH / 2)}
                    fill="url(#resPillGrad)"
                    opacity={isAct ? 1 : 0.78}
                    stroke={isAct ? "#ffffff" : "none"}
                    strokeWidth={1.6}
                  />
                  {actionLines.map((ln, lIdx) => (
                    <text
                      key={`t-${lIdx}`}
                      x={pillX + pillW / 2}
                      y={cy - ((actionLines.length - 1) * 14) / 2 + lIdx * 14 + 4}
                      textAnchor="middle"
                      fontSize="11.4"
                      fontWeight="750"
                      fill="#04121d"
                    >
                      {ln}
                    </text>
                  ))}

                  {idx < rowLayouts.length - 1 && (
                    <g>
                      <line
                        x1={circleX}
                        y1={cy + 16}
                        x2={circleX}
                        y2={nextY - 17}
                        stroke="#38bdf8"
                        strokeWidth={2}
                        markerEnd="url(#res-down-arr)"
                      />
                      {st.edgeToNextLabel && (
                        <g transform={`translate(${circleX + 18}, ${edgeMidY})`}>
                          <rect
                            x={-4}
                            y={-9}
                            width={Math.max(64, st.edgeToNextLabel.length * 6 + 14)}
                            height={18}
                            rx={4}
                            fill="#0b0b0e"
                            stroke="#1e293b"
                            strokeWidth={0.8}
                          />
                          <text x={3} y={3.5} fontSize="9.8" fontWeight="650" fill="#cbd5e1">
                            {st.edgeToNextLabel}
                          </text>
                        </g>
                      )}
                    </g>
                  )}
                </g>
              );
            })}

            {(diagram.bypassPaths || []).map((bp, bIdx) => {
              const fromIdx = diagram.steps.findIndex((s) => s.step === bp.fromStep);
              const toIdx = diagram.steps.findIndex((s) => s.step === bp.toStep);
              if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return null;
              const yStart = rowCenters[fromIdx];
              const yEnd = rowCenters[toIdx];
              const pillRight = pillX + pillW;
              const railX = pillRight + 32 + bIdx * 18;
              const bpLines = wrapSvgText(bp.label, 27, 3);
              const bpPillW = Math.max(150, Math.min(220, Math.max(...bpLines.map((l) => l.length)) * 6.3 + 22));
              const bpPillH = bpLines.length === 1 ? 26 : bpLines.length * 14 + 12;
              const bpPillX = Math.min(railX + 12, W - bpPillW - 10);
              const color = bp.tone === "warn" ? "#f59e0b" : "#22c55e";
              const marker = bp.tone === "warn" ? "url(#res-bypass-warn)" : "url(#res-bypass-ok)";
              const midY = (yStart + yEnd) / 2 + bIdx * 16;

              return (
                <g key={bIdx}>
                  <path
                    d={`M ${pillRight + 2} ${yStart} L ${railX - 10} ${yStart} Q ${railX} ${yStart} ${railX} ${yStart + 10} L ${railX} ${yEnd - 10} Q ${railX} ${yEnd} ${railX - 10} ${yEnd} L ${pillRight + 4} ${yEnd}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.2}
                    className="uml-edge-animated"
                    markerEnd={marker}
                  />
                  <rect
                    x={bpPillX}
                    y={midY - bpPillH / 2}
                    width={bpPillW}
                    height={bpPillH}
                    rx={6}
                    fill="#0b0b0e"
                    stroke={color}
                    strokeWidth={1.2}
                  />
                  {bpLines.map((ln, lIdx) => (
                    <text
                      key={`bp-${lIdx}`}
                      x={bpPillX + bpPillW / 2}
                      y={midY - ((bpLines.length - 1) * 13) / 2 + lIdx * 13 + 3.5}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={color}
                    >
                      {ln}
                    </text>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        {diagram.footerNote && (
          <div className="sd-diagram-callout">{formatInlineText(diagram.footerNote)}</div>
        )}
      </div>
    );
  }

  if (diagram.kind === "sequence") {
    const colCount = Math.max(2, diagram.actors.length);
    const W = Math.max(780, colCount * 195);
    const xStep = W / colCount;
    const xPos = (i: number) => xStep * i + xStep / 2;
    const msgLayouts = diagram.messages.map((msg) => {
      const labelStr = `${msg.step}. ${msg.label}`;
      const labelLines = wrapSvgText(labelStr, 60, 2);
      const maxLabelLen = Math.max(...labelLines.map((l) => l.length));
      const pillW = Math.max(190, Math.min(W - 40, maxLabelLen * 6.5 + 28));
      const pillH = labelLines.length > 1 ? 34 : 22;
      const noteLines = msg.note ? wrapSvgText(msg.note, 72, 2) : [];
      const maxNoteLen = noteLines.length ? Math.max(...noteLines.map((l) => l.length)) : 0;
      const noteW = noteLines.length ? Math.min(W - 36, maxNoteLen * 5.8 + 20) : 0;
      const noteH = noteLines.length > 1 ? 28 : noteLines.length === 1 ? 18 : 0;
      const blockH = pillH + 14 + noteH + 26;
      return { msg, labelLines, pillW, pillH, noteLines, noteW, noteH, blockH };
    });

    const rowYs: number[] = [];
    let seqY = 90;
    for (const ml of msgLayouts) {
      rowYs.push(seqY + ml.pillH / 2);
      seqY += ml.blockH;
    }
    const H = seqY + 18;
    const activeMsg = diagram.messages[stepIdx];

    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            INTERACTIVE SEQUENCE TIMELINE
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(`Step ${activeMsg?.step}: ${activeMsg?.label}`, activeMsg?.note)}
        </div>

        <div className="sd-svg-scroll">
          <svg viewBox={`0 0 ${W} ${H}`} className="sd-svg-canvas" role="img" aria-label={diagram.title}>
            <defs>
              {(["accent", "success", "warn", "danger"] as const).map((t) => (
                <marker key={t} id={`sd-seq-${t}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill={TONE_HEX[t]} />
                </marker>
              ))}
            </defs>

            {diagram.actors.map((actor, idx) => {
              const cx = xPos(idx);
              const boxW = Math.min(180, xStep - 14);
              const actorLines = wrapSvgText(actor, 22, 2);
              const boxH = 44;
              return (
                <g key={idx}>
                  <rect x={cx - boxW / 2} y={12} width={boxW} height={boxH} rx={8} fill="#141418" stroke="#38bdf8" strokeWidth={1.8} />
                  {actorLines.map((ln, lIdx) => (
                    <text
                      key={`ac-${lIdx}`}
                      x={cx}
                      y={12 + boxH / 2 - ((actorLines.length - 1) * 13) / 2 + lIdx * 13 + 4}
                      textAnchor="middle"
                      fontSize="10.8"
                      fontWeight="750"
                      fill="#f8fafc"
                    >
                      {ln}
                    </text>
                  ))}
                  <line x1={cx} y1={12 + boxH} x2={cx} y2={H - 12} stroke="#334155" strokeWidth={1.5} strokeDasharray="4 4" />
                </g>
              );
            })}

            {msgLayouts.map(({ msg, labelLines, pillW, pillH, noteLines, noteW, noteH }, mIdx) => {
              const y = rowYs[mIdx];
              const x1 = xPos(msg.from);
              const x2 = xPos(msg.to);
              const rawMidX = msg.from === msg.to ? x1 + 65 : (x1 + x2) / 2;
              const midX = Math.max(pillW / 2 + 12, Math.min(W - pillW / 2 - 12, rawMidX));
              const noteMidX = Math.max(noteW / 2 + 12, Math.min(W - noteW / 2 - 12, rawMidX));
              const isAct = mIdx === stepIdx;
              const tone = msg.tone || "accent";
              const color = TONE_HEX[tone];

              return (
                <g key={mIdx} opacity={isAct ? 1 : 0.62}>
                  {msg.from === msg.to ? (
                    <path
                      d={`M ${x1} ${y - 6} C ${x1 + 48} ${y - 6}, ${x1 + 48} ${y + 14}, ${x1 + 4} ${y + 14}`}
                      fill="none"
                      stroke={color}
                      strokeWidth={isAct ? 2.8 : 2}
                      markerEnd={`url(#sd-seq-${tone})`}
                    />
                  ) : (
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={color}
                      strokeWidth={isAct ? 3 : 2}
                      strokeDasharray={msg.dashed ? "5 4" : undefined}
                      markerEnd={`url(#sd-seq-${tone})`}
                    />
                  )}
                  <rect
                    x={midX - pillW / 2}
                    y={y - pillH - 6}
                    width={pillW}
                    height={pillH}
                    rx={5}
                    fill="#0b1220"
                    stroke={isAct ? color : "#1e293b"}
                    strokeWidth={isAct ? 1.2 : 0.9}
                  />
                  {labelLines.map((ln, lIdx) => (
                    <text
                      key={`ml-${lIdx}`}
                      x={midX}
                      y={y - pillH / 2 - 6 - ((labelLines.length - 1) * 13) / 2 + lIdx * 13 + 4}
                      textAnchor="middle"
                      fontSize="10.6"
                      fontWeight="750"
                      fill={color}
                    >
                      {ln}
                    </text>
                  ))}
                  {noteLines.length > 0 && (
                    <g>
                      <rect
                        x={noteMidX - noteW / 2}
                        y={y + 6}
                        width={noteW}
                        height={noteH}
                        rx={4}
                        fill="#0b0f19"
                        opacity={0.94}
                      />
                      {noteLines.map((ln, lIdx) => (
                        <text
                          key={`mn-${lIdx}`}
                          x={noteMidX}
                          y={y + 6 + noteH / 2 - ((noteLines.length - 1) * 12) / 2 + lIdx * 12 + 3.5}
                          textAnchor="middle"
                          fontSize="9.8"
                          fill="#cbd5e1"
                        >
                          {ln}
                        </text>
                      ))}
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  if (diagram.kind === "packet-lanes") {
    const activeLane = diagram.lanes[stepIdx] || diagram.lanes[0];
    const rowH = 96;
    const W = 820;
    const H = 34 + diagram.lanes.length * rowH;

    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            TRANSPORT &amp; STREAM PIPELINE VISUALIZER
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(
            activeLane ? `${activeLane.name} (${activeLane.verdict})` : undefined,
            activeLane?.explanation
          )}
        </div>

        <div className="sd-svg-scroll">
          <svg viewBox={`0 0 ${W} ${H}`} className="sd-svg-canvas" role="img" aria-label={diagram.title}>
            <defs>
              <marker id="pl-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#38bdf8" />
              </marker>
              <marker id="pl-arr-ok" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#22c55e" />
              </marker>
            </defs>

            {diagram.lanes.map((lane, lIdx) => {
              const y = 24 + lIdx * rowH;
              const isAct = lIdx === stepIdx;
              const laneColor = TONE_HEX[lane.tone];
              const pktCount = Math.max(1, lane.packets.length);
              const trackStart = 206;
              const trackEnd = 656;
              const slotW = (trackEnd - trackStart - 20) / pktCount;

              return (
                <g key={lIdx} opacity={isAct ? 1 : 0.6}>
                  <rect
                    x={10}
                    y={y}
                    width={W - 20}
                    height={rowH - 12}
                    rx={10}
                    fill="#111115"
                    stroke={isAct ? laneColor : "#1e293b"}
                    strokeWidth={isAct ? 2 : 1.1}
                  />
                  {/* Left Protocol Badge */}
                  <rect x={18} y={y + 12} width={174} height={58} rx={8} fill="#141418" stroke={laneColor} strokeWidth={1.3} />
                  {wrapSvgText(lane.name, 22, 2).map((ln, lIdx, arr) => (
                    <text
                      key={`ln-${lIdx}`}
                      x={105}
                      y={y + 32 - ((arr.length - 1) * 12) / 2 + lIdx * 12}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill={laneColor}
                    >
                      {ln}
                    </text>
                  ))}
                  {wrapSvgText(lane.sub, 27, 2).map((ln, lIdx, arr) => (
                    <text
                      key={`ls-${lIdx}`}
                      x={105}
                      y={y + 54 - ((arr.length - 1) * 10) / 2 + lIdx * 10}
                      textAnchor="middle"
                      fontSize="9.4"
                      fill="#94a3b8"
                    >
                      {ln}
                    </text>
                  ))}

                  {/* Track line Client -> Server */}
                  <line
                    x1={202}
                    y1={y + 41}
                    x2={654}
                    y2={y + 41}
                    stroke={lane.tone === "success" ? "#22c55e" : "#38bdf8"}
                    strokeWidth={2}
                    strokeDasharray={lane.packets.some((p) => p.state === "lost") ? "6 4" : undefined}
                    markerEnd={lane.tone === "success" ? "url(#pl-arr-ok)" : "url(#pl-arr)"}
                  />

                  {/* Packets on wire */}
                  {lane.packets.map((pkt, pIdx) => {
                    const pColor =
                      pkt.state === "lost"
                        ? "#ef4444"
                        : pkt.state === "stalled"
                        ? "#f59e0b"
                        : pkt.state === "wait"
                        ? "#94a3b8"
                        : "#22c55e";
                    const pktLines = wrapSvgText(pkt.label, 14, 2);
                    const pw = Math.max(88, Math.min(slotW - 10, Math.max(...pktLines.map((l) => l.length)) * 6.5 + 18));
                    const px = trackStart + 6 + pIdx * slotW + (slotW - pw) / 2;
                    const ph = pktLines.length > 1 ? 42 : 34;

                    return (
                      <g key={pIdx}>
                        <rect
                          x={px}
                          y={y + 41 - ph / 2}
                          width={pw}
                          height={ph}
                          rx={6}
                          fill="#141418"
                          stroke={pColor}
                          strokeWidth={1.8}
                        />
                        {pktLines.map((ln, lIdx) => (
                          <text
                            key={`pk-${lIdx}`}
                            x={px + pw / 2}
                            y={y + 41 - ((pktLines.length - 1) * 12) / 2 + lIdx * 12 + 3.5}
                            textAnchor="middle"
                            fontSize="10.2"
                            fontWeight="750"
                            fill={pColor}
                          >
                            {ln}
                          </text>
                        ))}
                      </g>
                    );
                  })}

                  {/* Right Server Outcome Pill */}
                  <rect x={666} y={y + 14} width={138} height={54} rx={8} fill="#141418" stroke={laneColor} strokeWidth={1.5} />
                  {wrapSvgText(lane.verdict, 18, 2).map((ln, lIdx, arr) => (
                    <text
                      key={`lv-${lIdx}`}
                      x={735}
                      y={y + 34 - ((arr.length - 1) * 11) / 2 + lIdx * 11}
                      textAnchor="middle"
                      fontSize="10.6"
                      fontWeight="800"
                      fill={laneColor}
                    >
                      {ln}
                    </text>
                  ))}
                  <text x={735} y={y + 56} textAnchor="middle" fontSize="9.3" fill="#cbd5e1">
                    {diagram.rightEntity}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  if (diagram.kind === "dual-topology") {
    const focusLeft = stepIdx === 0;
    const activePanel = focusLeft ? diagram.leftPanel : diagram.rightPanel;

    const renderMiniSvg = (panel: typeof diagram.leftPanel, pIdx: number) => {
      const mW = 540;
      const mH = 265;
      const scaleX = mW / 370;
      const scaleY = mH / 225;
      const nodeScale = 0.86;
      const scaledNodes = panel.nodes.map((n) => ({
        ...n,
        sx: n.x * scaleX,
        sy: n.y * scaleY,
      }));
      const nMap = new Map(scaledNodes.map((n) => [n.id, n]));

      return (
        <svg viewBox={`0 0 ${mW} ${mH}`} className="sd-dual-svg" role="img" aria-label={panel.label}>
          <defs>
            {(["accent", "success", "warn", "danger", "neutral"] as const).map((t) => (
              <marker key={t} id={`dt-${pIdx}-${t}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill={TONE_HEX[t]} />
              </marker>
            ))}
          </defs>
          {panel.edges.map((e, eIdx) => {
            const a = nMap.get(e.from);
            const b = nMap.get(e.to);
            if (!a || !b) return null;
            const dx = b.sx - a.sx;
            const dy = b.sy - a.sy;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const offA = getNodeRadiusOffset(
              a.shape,
              a.shape === "cache" || a.shape === "queue" || a.shape === "shield"
                ? Math.min(130, getBoxedShapeWidth(a))
                : undefined
            );
            const offB = getNodeRadiusOffset(
              b.shape,
              b.shape === "cache" || b.shape === "queue" || b.shape === "shield"
                ? Math.min(130, getBoxedShapeWidth(b))
                : undefined
            );
            const padStart = (Math.abs(ux) * offA.rx + Math.abs(uy) * offA.ry) * nodeScale;
            const padEnd = (Math.abs(ux) * offB.rx + Math.abs(uy) * offB.ry) * nodeScale;
            const x1 = a.sx + ux * padStart;
            const y1 = a.sy + uy * padStart;
            const x2 = b.sx - ux * padEnd;
            const y2 = b.sy - uy * padEnd;
            const t = e.tone || panel.tone;
            const col = TONE_HEX[t];
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;
            const labelW = e.label ? Math.max(46, e.label.length * 5.8 + 14) : 0;

            // Push pill clear of arrow shaft & away from sibling center nodes / vertical parent labels
            const isNearVertical = Math.abs(ux) < 0.45;
            const isLowerBranch = midY > mH * 0.56;
            const rawMx = isNearVertical ? midX + labelW / 2 + 12 : midX;
            const labelYOffset = isNearVertical ? 0 : Math.abs(uy) < 0.35 ? -18 : isLowerBranch ? 15 : -16;
            const mx = Math.max(labelW / 2 + 8, Math.min(mW - labelW / 2 - 8, rawMx));
            const my = Math.max(14, Math.min(mH - 14, midY + labelYOffset));

            return (
              <g key={eIdx}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={col}
                  strokeWidth={2}
                  strokeDasharray={e.dashed ? "5 4" : undefined}
                  markerEnd={`url(#dt-${pIdx}-${t})`}
                />
                {e.label && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x={-labelW / 2}
                      y={-8.5}
                      width={labelW}
                      height={17}
                      rx={4}
                      fill="#0b0b0e"
                      stroke={col}
                      strokeWidth={0.8}
                    />
                    <text x={0} y={3} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={col}>
                      {e.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {scaledNodes.map((node) => {
            const stroke = TONE_HEX[panel.tone];
            const dynBox =
              node.shape === "cache" || node.shape === "queue" || node.shape === "shield"
                ? Math.min(130, getBoxedShapeWidth(node))
                : undefined;
            return (
              <g key={node.id} transform={`translate(${node.sx}, ${node.sy})`}>
                <g transform={`scale(${nodeScale})`}>
                  {renderNodeIconSvg(node.shape, stroke, dynBox)}
                  {node.shape === "cache" && (
                    <path d="M2,-10 L-5,1 L0,1 L-3,10 L5,-1 L0,-1 Z" fill={stroke} opacity="0.65" />
                  )}
                  {node.shape === "shield" && (
                    <path d="M0,-10 L10,-6 L10,1 C10,7 5,11 0,13 C-5,11 -10,7 -10,1 L-10,-6 Z" fill="none" stroke={stroke} strokeWidth="1.5" opacity="0.65" />
                  )}
                </g>
                <rect
                  x={-Math.max(54, Math.min(92, (node.label.length * 6.2 + 10) / 2))}
                  y={21}
                  width={Math.max(108, Math.min(184, node.label.length * 6.2 + 10))}
                  height={node.sub ? 27 : 15}
                  rx={4}
                  fill="#0b0f19"
                  opacity={0.85}
                />
                <text x={0} y={32} textAnchor="middle" fontSize="10.8" fontWeight="750" fill="#f8fafc">
                  {node.label}
                </text>
                {node.sub && (
                  <text x={0} y={44} textAnchor="middle" fontSize="9.2" fill="#94a3b8">
                    {node.sub}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      );
    };

    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            SIDE-BY-SIDE ARCHITECTURE DIAGRAM
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(activePanel.label, activePanel.caption)}
        </div>

        <div className="sd-split-grid">
          {[
            { panel: diagram.leftPanel, active: focusLeft, idx: 0 },
            { panel: diagram.rightPanel, active: !focusLeft, idx: 1 },
          ].map(({ panel, active, idx }) => (
            <div
              key={idx}
              className={`sd-split-pane tone-${panel.tone} ${active ? "active" : ""}`}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
            >
              <div className="sd-split-hdr">
                <span className="sd-split-title">{panel.label}</span>
                <span className={`sd-split-badge tone-${panel.tone}`}>{panel.badge}</span>
              </div>
              {renderMiniSvg(panel, idx)}
              <p className="sd-split-summary">{formatInlineText(panel.caption)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (diagram.kind === "comparison-split") {
    const focusLeft = stepIdx === 0;
    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            ARCHITECTURE TRADE-OFF COMPARISON
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(
            focusLeft ? diagram.left.title : diagram.right.title,
            focusLeft ? diagram.left.summary : diagram.right.summary
          )}
        </div>

        <div className="sd-split-grid">
          {[
            { data: diagram.left, active: focusLeft },
            { data: diagram.right, active: !focusLeft },
          ].map(({ data, active }, cIdx) => (
            <div
              key={cIdx}
              className={`sd-split-pane tone-${data.tone} ${active ? "active" : ""}`}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(cIdx);
              }}
            >
              <div className="sd-split-hdr">
                <span className="sd-split-title">{data.title}</span>
                <span className={`sd-split-badge tone-${data.tone}`}>{data.badge}</span>
              </div>
              <div className="sd-split-chain">
                {data.nodes.map((n, nIdx) => (
                  <React.Fragment key={nIdx}>
                    <div className="sd-split-node">
                      {n.icon && <span className="sd-split-icon">{n.icon}</span>}
                      <div>
                        <div className="sd-split-node-lbl">{n.label}</div>
                        {n.sub && <div className="sd-split-node-sub">{n.sub}</div>}
                      </div>
                    </div>
                    {nIdx < data.nodes.length - 1 && <div className="sd-split-arrow">↓</div>}
                  </React.Fragment>
                ))}
              </div>
              <p className="sd-split-summary">{formatInlineText(data.summary)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // bit-ring with interactive Play/Step support!
  if (diagram.mode === "hash-ring") {
    const cx = 195;
    const cy = 155;
    const r = 104;
    const activeKey = diagram.ringKeys?.[stepIdx];

    return (
      <div className="flow-diagram-container sd-visual-card">
        <div className="flow-diagram-header">
          <div className="flow-diagram-badge">
            <span className="pulse-dot" />
            INTERACTIVE CONSISTENT HASH RING
          </div>
          <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
          {diagram.subtitle && (
            <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
          )}
          {renderTransport(
            activeKey ? `Lookup ${activeKey.label}` : diagram.title,
            activeKey ? activeKey.target : undefined
          )}
        </div>
        <div className="sd-svg-scroll">
          <svg viewBox="0 0 760 310" className="sd-svg-canvas" role="img" aria-label={diagram.title}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#38bdf8" strokeWidth={3} opacity={0.55} />
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#e2e8f0">
              0..2³² - 1
            </text>
            <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="#94a3b8">
              Clockwise Lookup ↻
            </text>

            {(diagram.ringNodes || []).map((rn, idx) => {
              const p = polarToCartesian(cx, cy, r, rn.angleDeg);
              const lp = polarToCartesian(cx, cy, r + 32, rn.angleDeg);
              const isTargetNode = activeKey?.target.includes(rn.label.split(" ")[1] || rn.label);
              const color = isTargetNode ? "#22c55e" : TONE_HEX[rn.tone || "accent"];
              return (
                <g key={idx}>
                  <circle cx={p.x} cy={p.y} r={isTargetNode ? 13 : 10} fill="#141418" stroke={color} strokeWidth={3} />
                  <text x={lp.x} y={lp.y + 4} textAnchor="middle" fontSize="11" fontWeight="750" fill={color}>
                    {rn.label}
                  </text>
                </g>
              );
            })}

            {(diagram.ringKeys || []).map((rk, idx) => {
              const p = polarToCartesian(cx, cy, r, rk.angleDeg);
              const isAct = idx === stepIdx;
              const rowY = 44 + idx * 58;
              return (
                <g key={idx} opacity={isAct ? 1 : 0.58}>
                  <circle cx={p.x} cy={p.y} r={isAct ? 8 : 5} fill={isAct ? "#f59e0b" : "#22c55e"} stroke="#141418" strokeWidth={1.5} />
                  <rect
                    x={380}
                    y={rowY}
                    width={362}
                    height={46}
                    rx={8}
                    fill="#141418"
                    stroke={isAct ? "#38bdf8" : "#334155"}
                    strokeWidth={isAct ? 2 : 1.1}
                  />
                  <text x={396} y={rowY + 19} fontSize="11.2" fontWeight="750" fill={isAct ? "#f59e0b" : "#22c55e"}>
                    {rk.label}
                  </text>
                  <text x={396} y={rowY + 36} fontSize="10.4" fill="#e2e8f0">
                    → {rk.target}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  const activeSeg = diagram.segments?.[stepIdx];
  return (
    <div className="flow-diagram-container sd-visual-card">
      <div className="flow-diagram-header">
        <div className="flow-diagram-badge">
          <span className="pulse-dot" />
          BINARY &amp; MEMORY LAYOUT DIAGRAM
        </div>
        <h3 className="flow-diagram-title">{formatInlineText(diagram.title)}</h3>
        {diagram.subtitle && (
          <p className="flow-diagram-subtitle">{formatInlineText(diagram.subtitle)}</p>
        )}
        {renderTransport(activeSeg ? `${activeSeg.label}: ${activeSeg.value}` : undefined, activeSeg?.sub)}
      </div>
      <div className="sd-bit-strip">
        {(diagram.segments || []).map((seg, idx) => (
          <div
            key={idx}
            className={`sd-bit-segment tone-${seg.tone || "accent"} ${idx === stepIdx ? "active" : ""}`}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(idx);
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="sd-bit-label">{seg.label}</div>
            <div className="sd-bit-value">{seg.value}</div>
            <div className="sd-bit-sub">{seg.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
