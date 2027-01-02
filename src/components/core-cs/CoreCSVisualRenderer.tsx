"use client";

import React from "react";
import { CoreCSVisualDiagram, CoreCSVisualKind } from "@/types/core-cs";
import { formatInlineText } from "@/components/FormattedText";

const TONE_COLOR: Record<string, string> = {
  accent: "#6366f1",
  success: "#22c55e",
  warn: "#f59e0b",
  error: "#ef4444",
  pruned: "#ef4444",
  dim: "#64748b",
  muted: "#475569",
  neutral: "var(--border-primary)",
};

export function renderVisualSpec(spec: CoreCSVisualKind): React.ReactNode {
  switch (spec.kind) {
    case "memory-array": {
      return (
        <div className="cv-mem-wrap">
          {spec.bracket && (
            <div className="cv-mem-bracket">
              <span>
                Active Window [{spec.bracket.from}..{spec.bracket.to}]:{" "}
                <strong>{spec.bracket.label}</strong>
              </span>
            </div>
          )}
          <div className="cv-mem-grid">
            {spec.cells.map((cell, idx) => {
              const ptrs = spec.pointers?.filter((p) => p.cellIndex === idx) ?? [];
              return (
                <div key={idx} className="cv-mem-col">
                  <div className="cv-mem-idx">idx {cell.index}</div>
                  <div className={`cv-mem-box tone-${cell.highlight || "default"}`}>
                    {cell.value}
                  </div>
                  {cell.address && <div className="cv-mem-addr">{cell.address}</div>}
                  {ptrs.length > 0 && (
                    <div className="cv-mem-ptrs">
                      {ptrs.map((p, pi) => (
                        <span key={pi} className={`cv-ptr-tag tone-${p.color || "accent"}`}>
                          ↑ {p.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case "state-steps": {
      return (
        <div className="cv-steps-stack">
          {spec.steps.map((st, sIdx) => (
            <div key={sIdx} className="cv-step-row">
              <div className="cv-step-head">
                <span className="cv-step-badge">{st.stepTitle}</span>
                {st.statusNote && <span className="cv-step-note">{st.statusNote}</span>}
              </div>
              <div className="cv-step-cells">
                {st.cells.map((c, cIdx) => (
                  <span key={cIdx} className={`cv-step-cell tone-${c.highlight || "default"}`}>
                    {c.label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "sequence": {
      const colCount = Math.max(2, spec.actors.length);
      const colWidth = Math.max(
        150,
        ...spec.actors.map((a) => Math.ceil(a.length * 7.8 + 38))
      );
      const W = Math.max(520, colCount * colWidth);
      const H = 76 + spec.messages.length * 58;
      const xStep = W / colCount;
      const xPos = (idx: number) => xStep * idx + xStep / 2;

      return (
        <div className="cv-svg-scroll">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="cv-svg-canvas"
            style={{ width: `${W}px`, maxWidth: "none", maxHeight: "none" }}
            role="img"
            aria-label="Protocol sequence diagram"
          >
            <defs>
              <marker id="seq-arrow-right" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-primary)" />
              </marker>
              <marker id="seq-arrow-ok" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#16a34a" />
              </marker>
              <marker id="seq-arrow-warn" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#ca8a04" />
              </marker>
            </defs>

            {spec.actors.map((actor, i) => {
              const cx = xPos(i);
              const bw = Math.min(xStep - 16, Math.max(112, Math.ceil(actor.length * 7.4 + 26)));
              return (
                <g key={i}>
                  <rect
                    x={cx - bw / 2}
                    y={10}
                    width={bw}
                    height={32}
                    rx={7}
                    fill="var(--bg-card)"
                    stroke="var(--border-primary)"
                    strokeWidth={1.6}
                  />
                  <text
                    x={cx}
                    y={30}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="650"
                    fill="var(--text-primary)"
                  >
                    {actor}
                  </text>
                  <line
                    x1={cx}
                    y1={42}
                    x2={cx}
                    y2={H - 12}
                    stroke="#94a3b8"
                    strokeWidth={1.8}
                    strokeDasharray="4 4"
                  />
                </g>
              );
            })}

            {spec.messages.map((msg, mIdx) => {
              const y = 78 + mIdx * 56;
              const x1 = xPos(msg.from);
              const x2 = xPos(msg.to);
              const midX = (x1 + x2) / 2;
              const labelText = `${msg.step}. ${msg.label}`;
              const pillW = Math.min(W - 24, Math.max(120, Math.ceil(labelText.length * 6.5 + 22)));
              const color =
                msg.tone === "success"
                  ? "#16a34a"
                  : msg.tone === "warn"
                  ? "#ca8a04"
                  : msg.tone === "error"
                  ? "#dc2626"
                  : "var(--accent-primary-hover)";
              const marker =
                msg.tone === "success"
                  ? "url(#seq-arrow-ok)"
                  : msg.tone === "warn"
                  ? "url(#seq-arrow-warn)"
                  : "url(#seq-arrow-right)";

              return (
                <g key={mIdx}>
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke={color}
                    strokeWidth={2.5}
                    markerEnd={marker}
                  />
                  <rect
                    x={midX - pillW / 2}
                    y={y - 23}
                    width={pillW}
                    height={19}
                    rx={5}
                    fill="var(--bg-card)"
                    stroke="var(--border-primary)"
                    strokeWidth={1}
                  />
                  <text
                    x={midX}
                    y={y - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="650"
                    fill="var(--text-primary)"
                  >
                    {labelText}
                  </text>
                  {msg.note && (
                    <text
                      x={midX}
                      y={y + 15}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-secondary)"
                    >
                      {msg.note}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    case "linked-nodes": {
      return (
        <div className="cv-ll-wrap">
          <div className="cv-ll-head-badge">HEAD →</div>
          <div className="cv-ll-chain">
            {spec.nodes.map((node, i) => (
              <React.Fragment key={i}>
                <div className={`cv-ll-node ${node.highlight ? "highlighted" : ""}`}>
                  {spec.doubly && <span className="cv-ll-ptr prev">prev</span>}
                  <div className="cv-ll-val">
                    <strong>{node.value}</strong>
                    {node.subLabel && <small>{node.subLabel}</small>}
                  </div>
                  <span className="cv-ll-ptr next">next</span>
                </div>
                {i < spec.nodes.length - 1 && (
                  <span className="cv-ll-arrow">{spec.doubly ? "⇄" : "→"}</span>
                )}
              </React.Fragment>
            ))}
            {spec.circular ? (
              <span className="cv-ll-null">↺ back to HEAD</span>
            ) : spec.cycleToIndex !== undefined ? (
              <span className="cv-ll-cycle">↺ cycle back to [{spec.nodes[spec.cycleToIndex]?.value}]</span>
            ) : (
              <span className="cv-ll-null">→ NULL</span>
            )}
          </div>
        </div>
      );
    }

    case "stack-queue": {
      if (spec.mode === "stack") {
        return (
          <div className="cv-sq-stack-wrap">
            <div className="cv-sq-ops">
              <span className="cv-op-badge in">↓ PUSH (Top)</span>
              <span className="cv-op-badge out">↑ POP (LIFO)</span>
            </div>
            <div className="cv-stack-bucket">
              {spec.items.map((item, i) => (
                <div
                  key={i}
                  className={`cv-stack-slot ${i === 0 ? "top-slot" : ""} ${
                    item.highlight ? "highlighted" : ""
                  }`}
                >
                  <span>{item.label}</span>
                  {i === 0 && <small className="cv-top-flag">← TOP</small>}
                </div>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="cv-sq-queue-wrap">
          <div className="cv-q-label-row">
            <span className="cv-op-badge out">← DEQUEUE ({spec.frontLabel || "FRONT"})</span>
            <span className="cv-op-badge in">ENQUEUE ({spec.rearLabel || "REAR"}) ←</span>
          </div>
          <div className="cv-q-track">
            {spec.items.map((item, i) => (
              <div
                key={i}
                className={`cv-q-slot ${item.highlight ? "highlighted" : ""}`}
              >
                {item.label}
              </div>
            ))}
            {spec.mode === "circular-queue" && (
              <span className="cv-ll-null">↻ wraps modulo capacity</span>
            )}
          </div>
        </div>
      );
    }

    case "tree": {
      const W = spec.viewBoxWidth || 560;
      const H = spec.viewBoxHeight || 250;
      const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

      return (
        <div className="cv-svg-scroll">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="cv-svg-canvas"
            role="img"
            aria-label="Tree structure diagram"
          >
            {spec.edges.map((edge, idx) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;
              return (
                <g key={idx}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={edge.highlight ? "#22c55e" : "#94a3b8"}
                    strokeWidth={edge.highlight ? 3.2 : 2.5}
                    strokeLinecap="round"
                    strokeDasharray={edge.dashed ? "6 4" : undefined}
                  />
                  {edge.label && (
                    <g>
                      <rect
                        x={mx - 18}
                        y={my - 10}
                        width={36}
                        height={18}
                        rx={4}
                        fill="var(--bg-card)"
                        stroke="var(--border-secondary)"
                      />
                      <text
                        x={mx}
                        y={my + 3}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill="var(--accent-primary-hover)"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {spec.nodes.map((node) => {
              const stroke = node.highlight ? TONE_COLOR[node.highlight] : "var(--accent-primary)";
              const fill =
                node.highlight === "pruned"
                  ? "rgba(239,68,68,0.16)"
                  : node.highlight === "success"
                  ? "rgba(34,197,94,0.16)"
                  : node.highlight === "warn"
                  ? "rgba(245,158,11,0.16)"
                  : "var(--bg-card)";

              const textEst = Math.max(
                node.label.length * 7.6,
                (node.sub?.length ?? 0) * 5.8
              );
              const rx = Math.max(22, Math.ceil(textEst / 2 + 12));
              return (
                <g key={node.id}>
                  <rect
                    x={node.x - rx}
                    y={node.y - 19}
                    width={rx * 2}
                    height={38}
                    rx={rx > 24 ? 10 : 19}
                    fill="var(--bg-card)"
                  />
                  <rect
                    x={node.x - rx}
                    y={node.y - 19}
                    width={rx * 2}
                    height={38}
                    rx={rx > 24 ? 10 : 19}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={2.2}
                  />
                  <text
                    x={node.x}
                    y={node.sub ? node.y - 1 : node.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="750"
                    fill="var(--text-primary)"
                  >
                    {node.label}
                  </text>
                  {node.sub && (
                    <text
                      x={node.x}
                      y={node.y + 12}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="var(--text-tertiary)"
                    >
                      {node.sub}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    case "graph": {
      const W = spec.viewBoxWidth || 560;
      const H = spec.viewBoxHeight || 240;
      const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

      return (
        <div className="cv-svg-scroll">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="cv-svg-canvas"
            role="img"
            aria-label="Graph diagram"
          >
            {spec.directed && (
              <defs>
                <marker id="cv-arrow-norm" markerWidth="8" markerHeight="8" refX="23" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#94a3b8" />
                </marker>
                <marker id="cv-arrow-hi" markerWidth="8" markerHeight="8" refX="23" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#22c55e" />
                </marker>
              </defs>
            )}

            {spec.edges.map((edge, idx) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;
              return (
                <g key={idx}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={edge.highlight ? "#22c55e" : "#94a3b8"}
                    strokeWidth={edge.highlight ? 3.2 : 2.5}
                    strokeLinecap="round"
                    strokeDasharray={edge.dashed ? "6 4" : undefined}
                    markerEnd={
                      spec.directed
                        ? edge.highlight
                          ? "url(#cv-arrow-hi)"
                          : "url(#cv-arrow-norm)"
                        : undefined
                    }
                  />
                  {edge.weight && (
                    <g>
                      <rect
                        x={mx - 18}
                        y={my - 10}
                        width={36}
                        height={18}
                        rx={4}
                        fill="var(--bg-card)"
                        stroke={edge.highlight ? "#22c55e" : "var(--border-primary)"}
                      />
                      <text
                        x={mx}
                        y={my + 3}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill={edge.highlight ? "#22c55e" : "var(--text-primary)"}
                      >
                        {edge.weight}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {spec.nodes.map((node) => {
              const stroke = node.highlight ? TONE_COLOR[node.highlight] : "var(--accent-primary)";
              const fill =
                node.highlight === "success"
                  ? "rgba(34,197,94,0.16)"
                  : node.highlight === "warn"
                  ? "rgba(245,158,11,0.16)"
                  : node.highlight === "accent"
                  ? "rgba(99,102,241,0.14)"
                  : "var(--bg-card)";

              const isPill = node.label.length > 4 || Boolean(node.sub && node.sub.length > 5);
              if (isPill) {
                const textEst = Math.max(
                  node.label.length * 7.1,
                  (node.sub?.length ?? 0) * 5.6
                );
                const halfW = Math.max(46, Math.ceil(textEst / 2 + 12));
                const halfH = node.sub ? 22 : 17;
                return (
                  <g key={node.id}>
                    <rect
                      x={node.x - halfW}
                      y={node.y - halfH}
                      width={halfW * 2}
                      height={halfH * 2}
                      rx={10}
                      fill="var(--bg-card)"
                    />
                    <rect
                      x={node.x - halfW}
                      y={node.y - halfH}
                      width={halfW * 2}
                      height={halfH * 2}
                      rx={10}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={2.2}
                    />
                    <text
                      x={node.x}
                      y={node.sub ? node.y - 2 : node.y + 4}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="750"
                      fill="var(--text-primary)"
                    >
                      {node.label}
                    </text>
                    {node.sub && (
                      <text
                        x={node.x}
                        y={node.y + 12}
                        textAnchor="middle"
                        fontSize="9.2"
                        fontWeight="600"
                        fill="var(--text-secondary)"
                      >
                        {node.sub}
                      </text>
                    )}
                  </g>
                );
              }

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={21}
                    fill="var(--bg-card)"
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={21}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={2.4}
                  />
                  <text
                    x={node.x}
                    y={node.sub ? node.y - 1 : node.y + 4}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="750"
                    fill="var(--text-primary)"
                  >
                    {node.label}
                  </text>
                  {node.sub && (
                    <text
                      x={node.x}
                      y={node.y + 12}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="650"
                      fill="var(--accent-primary-hover)"
                    >
                      {node.sub}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    case "gantt-timeline": {
      return (
        <div className="cv-gantt-wrap">
          {spec.rows.map((row, rIdx) => (
            <div key={rIdx} className="cv-gantt-row">
              <div className="cv-gantt-lane">{row.lane}</div>
              <div className="cv-gantt-track">
                {row.segments.map((seg, sIdx) => (
                  <div
                    key={sIdx}
                    className={`cv-gantt-seg tone-${seg.tone || "accent"}`}
                    style={{
                      left: `${seg.startPct}%`,
                      width: `${seg.widthPct}%`,
                    }}
                    title={seg.label}
                  >
                    <span>{seg.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {spec.axisLabel && <div className="cv-gantt-axis">{spec.axisLabel} →</div>}
        </div>
      );
    }

    case "matrix-dp": {
      return (
        <div className="cv-matrix-wrap">
          <table className="cv-matrix-table">
            <thead>
              <tr>
                <th></th>
                {spec.colHeaders.map((ch, i) => (
                  <th key={i}>{ch}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {spec.cells.map((row, rIdx) => (
                <tr key={rIdx}>
                  <th>{spec.rowHeaders[rIdx]}</th>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`tone-${cell.highlight || "default"}`}>
                      {cell.value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {spec.footnote && <div className="cv-matrix-foot">{spec.footnote}</div>}
        </div>
      );
    }

    case "architecture-flow": {
      const links = spec.links ?? [];
      const usedLinkIdx = new Set<number>();
      const adjacentLabels = spec.boxes.slice(0, -1).map((box, i) => {
        const nextBox = spec.boxes[i + 1];
        const lIdx = links.findIndex(
          (lk, k) =>
            !usedLinkIdx.has(k) &&
            ((lk.from === box.id && lk.to === nextBox.id) ||
              (lk.bidirectional && lk.from === nextBox.id && lk.to === box.id))
        );
        if (lIdx >= 0) {
          usedLinkIdx.add(lIdx);
          return links[lIdx];
        }
        return null;
      });
      const branchLinks = links.filter((_, idx) => !usedLinkIdx.has(idx));

      return (
        <div className={`cv-arch-wrap layout-${spec.layout}`}>
          <div className={`cv-arch-boxes layout-${spec.layout}`}>
            {spec.boxes.map((box, i) => {
              const adjLink = i < spec.boxes.length - 1 ? adjacentLabels[i] : null;
              return (
                <React.Fragment key={box.id}>
                  <div className={`cv-arch-box tone-${box.tone || "neutral"}`}>
                    <div className="cv-arch-step-tag">Step {i + 1}</div>
                    <div className="cv-arch-box-title">{box.title}</div>
                    {box.subtitle && <div className="cv-arch-box-sub">{box.subtitle}</div>}
                    {box.items && box.items.length > 0 && (
                      <ul className="cv-arch-box-items">
                        {box.items.map((it, idx) => (
                          <li key={idx}>{formatInlineText(it)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {i < spec.boxes.length - 1 && (
                    <div className="cv-arch-connector" aria-hidden="true">
                      {adjLink?.label && (
                        <span className="cv-arch-conn-label">{adjLink.label}</span>
                      )}
                      <span className="cv-arch-conn-arrow-h">
                        {adjLink?.bidirectional ? "⇄" : "→"}
                      </span>
                      <span className="cv-arch-conn-arrow-v">
                        {adjLink?.bidirectional ? "⇅" : "↓"}
                      </span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {branchLinks.length > 0 && (
            <div className="cv-arch-links-list">
              <div className="cv-arch-links-title">Additional Connections</div>
              {branchLinks.map((lk, idx) => {
                const fromTitle = spec.boxes.find((b) => b.id === lk.from)?.title || lk.from;
                const toTitle = spec.boxes.find((b) => b.id === lk.to)?.title || lk.to;
                return (
                  <div key={idx} className="cv-arch-link-pill">
                    <span className="cv-link-end">{fromTitle}</span>
                    <span className="cv-link-arrow">
                      {lk.bidirectional ? "⇄" : "→"} <em>{lk.label}</em>{" "}
                      {lk.bidirectional ? "" : "→"}
                    </span>
                    <span className="cv-link-end">{toTitle}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    case "table-transform": {
      return (
        <div className="cv-tform-wrap">
          <div className="cv-tform-pane">
            <div className="cv-tform-label before">{spec.beforeTitle}</div>
            <div className="cv-matrix-wrap">
              <table className="cv-matrix-table">
                <thead>
                  <tr>
                    {spec.beforeHeaders.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {spec.beforeRows.map((row, r) => (
                    <tr key={r}>
                      {row.map((val, c) => (
                        <td key={c}>{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="cv-tform-arrow">↓ Result / Transformation</div>

          <div className="cv-tform-after-grid">
            {spec.afterTables.map((tbl, tIdx) => (
              <div key={tIdx} className="cv-tform-pane">
                <div className="cv-tform-label after">{tbl.name}</div>
                <div className="cv-matrix-wrap">
                  <table className="cv-matrix-table">
                    <thead>
                      <tr>
                        {tbl.headers.map((h, i) => (
                          <th key={i}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, r) => (
                        <tr key={r}>
                          {row.map((val, c) => (
                            <td key={c}>{val}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
  }
}

export function VisualDiagramPanel({ visual }: { visual: CoreCSVisualDiagram }) {
  return (
    <div className="cv-stage">
      <div className="cv-stage-header">
        <span className="cv-stage-title">{visual.title}</span>
      </div>
      <div className="cv-stage-canvas">{renderVisualSpec(visual.spec)}</div>
      {visual.caption && (
        <div className="cv-stage-caption">{formatInlineText(visual.caption)}</div>
      )}
    </div>
  );
}

export function VisualWalkthroughBlock({ visual }: { visual: CoreCSVisualDiagram }) {
  return (
    <div className="cv-walkthrough">
      {visual.components.length > 0 && (
        <div className="cv-comp-grid">
          {visual.components.map((comp, i) => (
            <div key={i} className="cv-comp-item">
              <span className="cv-comp-badge">{comp.label}</span>
              <span className="cv-comp-desc">{formatInlineText(comp.desc)}</span>
            </div>
          ))}
        </div>
      )}

      {visual.walkthroughSteps.length > 0 && (
        <ol className="cv-flow-steps">
          {visual.walkthroughSteps.map((step, i) => (
            <li key={i}>{formatInlineText(step)}</li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function CoreCSVisualRenderer({ visual }: { visual: CoreCSVisualDiagram }) {
  return (
    <div className="cv-container">
      <VisualDiagramPanel visual={visual} />
      <VisualWalkthroughBlock visual={visual} />
    </div>
  );
}
