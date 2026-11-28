"use client";

import React, { useMemo, useState } from "react";
import { LLDClassDiagram, UMLClassEntity, UMLClassRelationship } from "@/types";

interface LLDClassDiagramProps {
  diagram: LLDClassDiagram;
}

interface PositionedNode {
  cls: UMLClassEntity;
  tier: number;
  row: number;
  col: number;
  x: number;
  y: number;
  width: number;
  height: number;
  attrsShown: UMLClassEntity["attributes"];
  attrsHidden: number;
  methodsShown: UMLClassEntity["methods"];
  methodsHidden: number;
}

const BOX_W = 228;
const COL_GAP = 42;
const ROW_GAP = 68;
const PAD_X = 28;
const PAD_Y = 28;
const MAX_PER_ROW = 3;

function getRelColor(type: UMLClassRelationship["type"]): string {
  switch (type) {
    case "implements":
      return "#0ea5e9";
    case "extends":
      return "#a855f7";
    case "composition":
      return "#f59e0b";
    case "aggregation":
      return "#10b981";
    case "dependency":
    default:
      return "#64748b";
  }
}

function getRelSymbol(type: UMLClassRelationship["type"]): string {
  switch (type) {
    case "implements":
      return "··▷";
    case "extends":
      return "──▷";
    case "composition":
      return "◆──";
    case "aggregation":
      return "◇──";
    case "dependency":
    default:
      return "-->";
  }
}

function getHeaderAccent(stereotype?: UMLClassEntity["stereotype"]): {
  stroke: string;
  fill: string;
  tagColor: string;
} {
  switch (stereotype) {
    case "interface":
      return {
        stroke: "#0ea5e9",
        fill: "rgba(14, 165, 233, 0.14)",
        tagColor: "#0284c7",
      };
    case "abstract":
      return {
        stroke: "#a855f7",
        fill: "rgba(168, 85, 247, 0.14)",
        tagColor: "#7e22ce",
      };
    case "enum":
      return {
        stroke: "#f59e0b",
        fill: "rgba(245, 158, 11, 0.14)",
        tagColor: "#b45309",
      };
    default:
      return {
        stroke: "var(--border-primary)",
        fill: "var(--bg-tertiary)",
        tagColor: "var(--text-secondary)",
      };
  }
}

function truncateLine(text: string, maxLen = 30): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1) + "…";
}

function computeUMLLayout(
  classes: UMLClassEntity[],
  relationships: UMLClassRelationship[]
): {
  nodes: PositionedNode[];
  nodeMap: Map<string, PositionedNode>;
  svgWidth: number;
  svgHeight: number;
} {
  if (classes.length === 0) {
    return { nodes: [], nodeMap: new Map(), svgWidth: 700, svgHeight: 200 };
  }

  const names = new Set(classes.map((c) => c.name));
  const classMap = new Map(classes.map((c) => [c.name, c]));

  // Identify classes acting as abstraction parents (targets of implements / extends)
  const isHierarchyParent = new Set<string>();
  for (const r of relationships) {
    if ((r.type === "implements" || r.type === "extends") && names.has(r.to)) {
      isHierarchyParent.add(r.to);
    }
  }

  // Assign base hierarchical tier cleanly
  const tierMap = new Map<string, number>();
  for (const c of classes) {
    tierMap.set(c.name, 0);
  }

  // Pass 1: Inheritors sit strictly below base interfaces/classes
  for (let pass = 0; pass < classes.length + 2; pass++) {
    let changed = false;
    for (const r of relationships) {
      if (!names.has(r.from) || !names.has(r.to) || r.from === r.to) continue;
      const tFrom = tierMap.get(r.from) ?? 0;
      const tTo = tierMap.get(r.to) ?? 0;

      if (r.type === "implements" || r.type === "extends") {
        // Parent stays above child (child sits lower so upward triangle points cleanly up)
        if (tFrom <= tTo) {
          tierMap.set(r.from, tTo + 1);
          changed = true;
        }
      } else {
        // Composition / Aggregation / Dependency:
        // If target is NOT an abstraction parent, place owned leaf entity below owner
        const targetCls = classMap.get(r.to);
        const targetIsAbstraction =
          isHierarchyParent.has(r.to) ||
          targetCls?.stereotype === "interface" ||
          targetCls?.stereotype === "abstract";
        if (!targetIsAbstraction && tTo <= tFrom) {
          tierMap.set(r.to, Math.min(3, tFrom + 1));
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  // Group into tiers and wrap tiers larger than MAX_PER_ROW into clean sub-rows
  const tierGroups = new Map<number, UMLClassEntity[]>();
  for (const c of classes) {
    const t = tierMap.get(c.name) ?? 0;
    if (!tierGroups.has(t)) tierGroups.set(t, []);
    tierGroups.get(t)!.push(c);
  }

  const sortedTiers = Array.from(tierGroups.keys()).sort((a, b) => a - b);
  const rows: { tier: number; items: UMLClassEntity[] }[] = [];

  for (const t of sortedTiers) {
    const group = tierGroups.get(t)!;
    // Order left-to-right: Context/Coordinators (non-interface) first, abstractions right/center
    group.sort((a, b) => {
      const aAbs = a.stereotype === "interface" || a.stereotype === "abstract" ? 1 : 0;
      const bAbs = b.stereotype === "interface" || b.stereotype === "abstract" ? 1 : 0;
      return aAbs - bAbs;
    });
    for (let i = 0; i < group.length; i += MAX_PER_ROW) {
      rows.push({ tier: t, items: group.slice(i, i + MAX_PER_ROW) });
    }
  }

  const maxColsInDiagram = Math.max(...rows.map((r) => r.items.length), 1);
  const svgWidth = Math.max(
    560,
    PAD_X * 2 + maxColsInDiagram * BOX_W + Math.max(0, maxColsInDiagram - 1) * COL_GAP
  );

  const nodes: PositionedNode[] = [];
  const nodeMap = new Map<string, PositionedNode>();
  let curY = PAD_Y;

  rows.forEach((rowObj, rowIndex) => {
    const rowCount = rowObj.items.length;
    const rowWidth = rowCount * BOX_W + Math.max(0, rowCount - 1) * COL_GAP;
    const startX = (svgWidth - rowWidth) / 2;

    let maxRowHeight = 0;
    const rowNodes: PositionedNode[] = rowObj.items.map((cls, colIdx) => {
      const attrsShown = (cls.attributes || []).slice(0, 3);
      const attrsHidden = Math.max(0, (cls.attributes || []).length - 3);
      const methodsShown = (cls.methods || []).slice(0, 3);
      const methodsHidden = Math.max(0, (cls.methods || []).length - 3);

      const headerH = cls.stereotype || cls.patternTag ? 46 : 34;
      const attrH =
        attrsShown.length > 0
          ? 12 + attrsShown.length * 15 + (attrsHidden > 0 ? 14 : 0)
          : 16;
      const methodH =
        methodsShown.length > 0
          ? 12 + methodsShown.length * 15 + (methodsHidden > 0 ? 14 : 0)
          : 16;

      const boxH = headerH + attrH + methodH + 8;
      if (boxH > maxRowHeight) maxRowHeight = boxH;

      return {
        cls,
        tier: rowObj.tier,
        row: rowIndex,
        col: colIdx,
        x: startX + colIdx * (BOX_W + COL_GAP),
        y: curY,
        width: BOX_W,
        height: boxH,
        attrsShown,
        attrsHidden,
        methodsShown,
        methodsHidden,
      };
    });

    for (const n of rowNodes) {
      nodes.push(n);
      nodeMap.set(n.cls.name, n);
    }
    curY += maxRowHeight + ROW_GAP;
  });

  const svgHeight = Math.max(220, curY - ROW_GAP + PAD_Y + 12);
  return { nodes, nodeMap, svgWidth, svgHeight };
}

export default function LLDClassDiagramComponent({ diagram }: LLDClassDiagramProps) {
  const [selectedClassName, setSelectedClassName] = useState<string | null>(null);
  const [showVisualGraph, setShowVisualGraph] = useState<boolean>(true);

  const classes = diagram?.classes || [];
  const relationships = diagram?.relationships || [];

  const layout = useMemo(
    () => computeUMLLayout(classes, relationships),
    [classes, relationships]
  );

  if (!diagram) return null;

  // Filter connections related to currently selected class
  const activeRelationships = selectedClassName
    ? relationships.filter(
        (r) => r.from === selectedClassName || r.to === selectedClassName
      )
    : relationships;

  const toggleClass = (name: string) => {
    setSelectedClassName((prev) => (prev === name ? null : name));
  };

  return (
    <div className="lld-uml-container">
      {/* 1. Header & Design Patterns Banner */}
      <div className="lld-uml-header">
        <div className="lld-uml-badge">
          <span className="pulse-dot" />
          LOW-LEVEL OBJECT-ORIENTED UML DIAGRAM
        </div>
        <h3 className="lld-uml-title">{diagram.title}</h3>
        {diagram.subtitle && (
          <p className="lld-uml-subtitle">{diagram.subtitle}</p>
        )}
        <div className="lld-patterns-row">
          <span className="patterns-label">Design Patterns:</span>
          {diagram.designPatterns.map((pat, idx) => (
            <span key={idx} className="lld-pattern-chip">
              {pat}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Interactive Class Filter & Visual Graph Toggle Bar */}
      <div className="lld-filter-bar">
        <div className="lld-filter-chips">
          <span className="filter-label">Focus Class:</span>
          <button
            className={`filter-chip ${selectedClassName === null ? "active" : ""}`}
            onClick={() => setSelectedClassName(null)}
          >
            All ({classes.length})
          </button>
          {classes.map((cls) => (
            <button
              key={cls.name}
              className={`filter-chip ${selectedClassName === cls.name ? "active" : ""}`}
              onClick={() => toggleClass(cls.name)}
            >
              {cls.name}
            </button>
          ))}
        </div>
        <button
          className="filter-chip lld-toggle-graph-btn"
          onClick={() => setShowVisualGraph((v) => !v)}
          title="Toggle interactive connected SVG class diagram"
        >
          {showVisualGraph ? "Hide Visual Diagram" : "Show Visual Diagram"}
        </button>
      </div>

      {/* Selected Class Summary Strip */}
      {selectedClassName && (
        <div className="lld-focus-banner">
          <span>
            Tracing <strong>{selectedClassName}</strong> — showing{" "}
            <strong>{activeRelationships.length}</strong> direct UML connection
            {activeRelationships.length === 1 ? "" : "s"}
          </span>
          <button
            className="lld-clear-focus-btn"
            onClick={() => setSelectedClassName(null)}
          >
            Reset view
          </button>
        </div>
      )}

      {/* 3. Visual Interactive Connected UML SVG Graph */}
      {showVisualGraph && layout.nodes.length > 0 && (
        <div className="lld-svg-wrapper">
          <div className="lld-svg-hint">
            Tap any class box to highlight its UML arrows & dependencies (scroll horizontally on narrow screens)
          </div>
          <div className="lld-svg-scroll">
            <svg
              className="lld-uml-svg"
              viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
              style={{
                minWidth: `${Math.min(layout.svgWidth, 720)}px`,
                width: "100%",
                height: "auto",
              }}
              role="img"
              aria-label={diagram.title}
            >
              <defs>
                {/* UML Hollow Triangle for implements / extends */}
                <marker
                  id="uml-triangle-impl"
                  markerWidth="12"
                  markerHeight="12"
                  refX="11"
                  refY="6"
                  orient="auto"
                >
                  <polygon
                    points="1,1 11,6 1,11"
                    className="uml-marker-hollow"
                    stroke="#0ea5e9"
                    strokeWidth="1.6"
                  />
                </marker>
                <marker
                  id="uml-triangle-ext"
                  markerWidth="12"
                  markerHeight="12"
                  refX="11"
                  refY="6"
                  orient="auto"
                >
                  <polygon
                    points="1,1 11,6 1,11"
                    className="uml-marker-hollow"
                    stroke="#a855f7"
                    strokeWidth="1.6"
                  />
                </marker>
                {/* UML Open Chevron Arrow for dependency */}
                <marker
                  id="uml-arrow-dep"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="5"
                  orient="auto"
                >
                  <path
                    d="M 1,1.5 L 8.5,5 L 1,8.5"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </marker>
                {/* UML Filled Diamond (Composition) at start */}
                <marker
                  id="uml-diamond-comp"
                  markerWidth="14"
                  markerHeight="10"
                  refX="1"
                  refY="5"
                  orient="auto"
                >
                  <polygon
                    points="1,5 6.5,1.2 12,5 6.5,8.8"
                    fill="#f59e0b"
                    stroke="#f59e0b"
                    strokeWidth="1.2"
                  />
                </marker>
                {/* UML Hollow Diamond (Aggregation) at start */}
                <marker
                  id="uml-diamond-agg"
                  markerWidth="14"
                  markerHeight="10"
                  refX="1"
                  refY="5"
                  orient="auto"
                >
                  <polygon
                    points="1,5 6.5,1.2 12,5 6.5,8.8"
                    className="uml-marker-hollow"
                    stroke="#10b981"
                    strokeWidth="1.5"
                  />
                </marker>
                {/* Small destination arrow for composition/aggregation readability */}
                <marker
                  id="uml-arrow-assoc"
                  markerWidth="9"
                  markerHeight="9"
                  refX="8"
                  refY="4.5"
                  orient="auto"
                >
                  <path
                    d="M 1,1.5 L 7.5,4.5 L 1,7.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </marker>
              </defs>

              {/* Draw UML Relationship Connectors First (Behind Boxes) */}
              {relationships.map((rel, idx) => {
                const fromNode = layout.nodeMap.get(rel.from);
                const toNode = layout.nodeMap.get(rel.to);
                if (!fromNode || !toNode) return null;

                const isHighlighted =
                  !selectedClassName ||
                  rel.from === selectedClassName ||
                  rel.to === selectedClassName;

                const color = getRelColor(rel.type);
                const dashed = rel.type === "implements" || rel.type === "dependency";
                const markerEnd =
                  rel.type === "implements"
                    ? "url(#uml-triangle-impl)"
                    : rel.type === "extends"
                    ? "url(#uml-triangle-ext)"
                    : rel.type === "dependency"
                    ? "url(#uml-arrow-dep)"
                    : undefined;
                const markerStart =
                  rel.type === "composition"
                    ? "url(#uml-diamond-comp)"
                    : rel.type === "aggregation"
                    ? "url(#uml-diamond-agg)"
                    : undefined;

                // Spread connector anchor points so parallel edges never overlap
                const laneOffset = ((idx % 5) - 2) * 14;
                let pathD = "";
                let labelX = 0;
                let labelY = 0;

                if (fromNode.cls.name === toNode.cls.name) {
                  // Self-referential link (e.g., DirectoryItem -> DirectoryItem or Middleware.next)
                  const sx = fromNode.x + fromNode.width;
                  const sy = fromNode.y + 34;
                  pathD = `M ${sx},${sy} C ${sx + 38},${sy - 16} ${sx + 38},${sy + 42} ${sx},${sy + 26}`;
                  labelX = sx + 28;
                  labelY = sy + 12;
                } else if (fromNode.row === toNode.row) {
                  const leftToRight = fromNode.x < toNode.x;
                  const x1 = leftToRight
                    ? fromNode.x + fromNode.width
                    : fromNode.x;
                  const x2 = leftToRight
                    ? toNode.x
                    : toNode.x + toNode.width;
                  const y1 = fromNode.y + 36 + (idx % 3) * 12;
                  const y2 = toNode.y + 36 + (idx % 3) * 12;

                  if (Math.abs(fromNode.col - toNode.col) === 1) {
                    const midX = (x1 + x2) / 2;
                    pathD = `M ${x1},${y1} C ${midX},${y1} ${midX},${y2} ${x2},${y2}`;
                    labelX = midX;
                    labelY = (y1 + y2) / 2 - 7;
                  } else {
                    const arcY = Math.min(fromNode.y, toNode.y) - 22 - (idx % 3) * 10;
                    const sx = fromNode.x + fromNode.width / 2 + laneOffset;
                    const tx = toNode.x + toNode.width / 2 - laneOffset;
                    pathD = `M ${sx},${fromNode.y} Q ${(sx + tx) / 2},${arcY} ${tx},${toNode.y}`;
                    labelX = (sx + tx) / 2;
                    labelY = arcY + 4;
                  }
                } else if (fromNode.row > toNode.row) {
                  // From lower child UP to parent/interface
                  const x1 = fromNode.x + fromNode.width / 2 + laneOffset * 0.6;
                  const y1 = fromNode.y;
                  const x2 = toNode.x + toNode.width / 2 + laneOffset * 0.8;
                  const y2 = toNode.y + toNode.height;
                  const midY = (y1 + y2) / 2 + ((idx % 3) - 1) * 6;
                  pathD = `M ${x1},${y1} C ${x1},${midY} ${x2},${midY} ${x2},${y2}`;
                  labelX = (x1 + x2) / 2;
                  labelY = midY;
                } else {
                  // From upper owner/caller DOWN to target
                  const x1 = fromNode.x + fromNode.width / 2 + laneOffset * 0.6;
                  const y1 = fromNode.y + fromNode.height;
                  const x2 = toNode.x + toNode.width / 2 + laneOffset * 0.8;
                  const y2 = toNode.y;
                  const midY = (y1 + y2) / 2 + ((idx % 3) - 1) * 6;
                  pathD = `M ${x1},${y1} C ${x1},${midY} ${x2},${midY} ${x2},${y2}`;
                  labelX = (x1 + x2) / 2;
                  labelY = midY;
                }

                const badgeText = rel.multiplicity
                  ? `${rel.label || rel.type} [${rel.multiplicity}]`
                  : rel.label || "";

                return (
                  <g
                    key={idx}
                    className={`uml-svg-edge ${isHighlighted ? "edge-active" : "edge-dimmed"}`}
                  >
                    <path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeWidth={selectedClassName && isHighlighted ? 2.4 : 1.75}
                      strokeDasharray={dashed ? "5 4" : undefined}
                      markerStart={markerStart}
                      markerEnd={markerEnd}
                    />
                    {badgeText && (
                      <g transform={`translate(${labelX}, ${labelY})`}>
                        <rect
                          x={-Math.min(72, badgeText.length * 3.2 + 8)}
                          y={-9}
                          width={Math.min(144, badgeText.length * 6.4 + 16)}
                          height={17}
                          rx={5}
                          className="uml-edge-label-bg"
                          stroke={color}
                          strokeWidth={0.8}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="uml-edge-label-text"
                          style={{ fill: color }}
                        >
                          {truncateLine(badgeText, 22)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Draw UML 3-Compartment Class Boxes */}
              {layout.nodes.map((node) => {
                const { cls, x, y, width, height } = node;
                const accent = getHeaderAccent(cls.stereotype);
                const isSelected = selectedClassName === cls.name;
                const isConnected =
                  selectedClassName &&
                  relationships.some(
                    (r) =>
                      (r.from === selectedClassName && r.to === cls.name) ||
                      (r.to === selectedClassName && r.from === cls.name)
                  );
                const isDimmed = Boolean(
                  selectedClassName && !isSelected && !isConnected
                );

                const headerH = cls.stereotype || cls.patternTag ? 46 : 34;
                const attrH =
                  node.attrsShown.length > 0
                    ? 12 + node.attrsShown.length * 15 + (node.attrsHidden > 0 ? 14 : 0)
                    : 16;

                return (
                  <g
                    key={cls.name}
                    className={`uml-svg-node ${isSelected ? "node-selected" : ""} ${
                      isConnected ? "node-connected" : ""
                    } ${isDimmed ? "node-dimmed" : ""}`}
                    onClick={() => toggleClass(cls.name)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx={8}
                      className="uml-svg-box"
                      stroke={
                        isSelected
                          ? "#38bdf8"
                          : isConnected
                          ? "#22c55e"
                          : accent.stroke
                      }
                      strokeWidth={isSelected ? 2.4 : isConnected ? 2 : 1.4}
                    />

                    {/* Compartment 1 Header tint */}
                    <path
                      d={`M ${x + 1},${y + 8} Q ${x + 1},${y + 1} ${x + 8},${y + 1} L ${x + width - 8},${y + 1} Q ${x + width - 1},${y + 1} ${x + width - 1},${y + 8} L ${x + width - 1},${y + headerH} L ${x + 1},${y + headerH} Z`}
                      fill={accent.fill}
                    />
                    <line
                      x1={x}
                      y1={y + headerH}
                      x2={x + width}
                      y2={y + headerH}
                      className="uml-svg-divider"
                    />

                    {cls.stereotype && (
                      <text
                        x={x + width / 2}
                        y={y + 14}
                        textAnchor="middle"
                        className="uml-svg-stereotype"
                        style={{ fill: accent.tagColor }}
                      >
                        «{cls.stereotype}»
                      </text>
                    )}
                    <text
                      x={x + width / 2}
                      y={y + (cls.stereotype ? 30 : 21)}
                      textAnchor="middle"
                      className="uml-svg-classname"
                    >
                      {truncateLine(cls.name, 22)}
                    </text>
                    {cls.patternTag && (
                      <text
                        x={x + width / 2}
                        y={y + 41}
                        textAnchor="middle"
                        className="uml-svg-patterntag"
                      >
                        {truncateLine(cls.patternTag, 28)}
                      </text>
                    )}

                    {/* Compartment 2: Attributes */}
                    {node.attrsShown.map((a, i) => (
                      <text
                        key={`a-${i}`}
                        x={x + 9}
                        y={y + headerH + 15 + i * 15}
                        className="uml-svg-member"
                      >
                        {truncateLine(`${a.visibility} ${a.name}: ${a.type}`, 29)}
                      </text>
                    ))}
                    {node.attrsHidden > 0 && (
                      <text
                        x={x + 9}
                        y={y + headerH + 15 + node.attrsShown.length * 15}
                        className="uml-svg-more"
                      >
                        +{node.attrsHidden} more field{node.attrsHidden > 1 ? "s" : ""}
                      </text>
                    )}
                    {node.attrsShown.length === 0 && (
                      <text
                        x={x + width / 2}
                        y={y + headerH + 12}
                        textAnchor="middle"
                        className="uml-svg-more"
                      >
                        (no attributes)
                      </text>
                    )}

                    <line
                      x1={x}
                      y1={y + headerH + attrH}
                      x2={x + width}
                      y2={y + headerH + attrH}
                      className="uml-svg-divider"
                    />

                    {/* Compartment 3: Methods */}
                    {node.methodsShown.map((m, i) => (
                      <text
                        key={`m-${i}`}
                        x={x + 9}
                        y={y + headerH + attrH + 15 + i * 15}
                        className="uml-svg-member"
                      >
                        {truncateLine(
                          `${m.visibility} ${m.name}(${m.parameters ? "…" : ""}): ${m.returnType}`,
                          29
                        )}
                      </text>
                    ))}
                    {node.methodsHidden > 0 && (
                      <text
                        x={x + 9}
                        y={y + headerH + attrH + 15 + node.methodsShown.length * 15}
                        className="uml-svg-more"
                      >
                        +{node.methodsHidden} more method{node.methodsHidden > 1 ? "s" : ""}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* 4. Detailed Mobile-Friendly UML Class Cards Grid */}
      <div className="lld-classes-grid">
        {classes.map((cls) => {
          const isSelected = selectedClassName === cls.name;
          const isConnected =
            selectedClassName &&
            relationships.some(
              (r) =>
                (r.from === selectedClassName && r.to === cls.name) ||
                (r.to === selectedClassName && r.from === cls.name)
            );
          const isDimmed = selectedClassName && !isSelected && !isConnected;

          const outgoing = relationships.filter((r) => r.from === cls.name);
          const incoming = relationships.filter((r) => r.to === cls.name);

          return (
            <div
              key={cls.name}
              className={`lld-class-card ${isSelected ? "class-card-selected" : ""} ${
                isConnected ? "class-card-connected" : ""
              } ${isDimmed ? "class-card-dimmed" : ""}`}
              onClick={() => toggleClass(cls.name)}
            >
              {/* UML Class Header */}
              <div className={`class-card-header class-type-${cls.stereotype || "class"}`}>
                {cls.stereotype && (
                  <span className="class-stereotype">«{cls.stereotype}»</span>
                )}
                <div className="class-name-row">
                  <span className="class-name">{cls.name}</span>
                  {cls.patternTag && (
                    <span className="class-pattern-tag">{cls.patternTag}</span>
                  )}
                </div>
                {cls.description && (
                  <p className="class-description">{cls.description}</p>
                )}
              </div>

              {/* Attributes Compartment */}
              {cls.attributes && cls.attributes.length > 0 && (
                <div className="class-compartment class-attributes-compartment">
                  <div className="compartment-label">ATTRIBUTES</div>
                  <ul className="uml-members-list">
                    {cls.attributes.map((attr, aIdx) => (
                      <li key={aIdx} className="uml-member-item">
                        <span className={`visibility-badge vis-${attr.visibility}`}>
                          {attr.visibility}
                        </span>
                        <span className="member-name">{attr.name}</span>:{" "}
                        <span className="member-type">{attr.type}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Methods Compartment */}
              {cls.methods && cls.methods.length > 0 && (
                <div className="class-compartment class-methods-compartment">
                  <div className="compartment-label">METHODS & CONTRACT</div>
                  <ul className="uml-members-list">
                    {cls.methods.map((method, mIdx) => (
                      <li key={mIdx} className="uml-member-item">
                        <span className={`visibility-badge vis-${method.visibility}`}>
                          {method.visibility}
                        </span>
                        <span className="member-name">{method.name}</span>
                        <span className="member-params">({method.parameters})</span>:{" "}
                        <span className="member-return">{method.returnType}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Direct Connections Footer (Crystal clear on Mobile!) */}
              {(outgoing.length > 0 || incoming.length > 0) && (
                <div className="class-compartment class-relations-footer">
                  <div className="compartment-label">HOW IT CONNECTS</div>
                  <div className="card-rel-pills">
                    {outgoing.map((r, rIdx) => (
                      <span key={`out-${rIdx}`} className="card-rel-pill">
                        <span className="card-rel-sym" style={{ color: getRelColor(r.type) }}>
                          {getRelSymbol(r.type)}
                        </span>{" "}
                        {r.type} <strong>{r.to}</strong>
                        {r.multiplicity ? ` [${r.multiplicity}]` : ""}
                      </span>
                    ))}
                    {incoming.map((r, rIdx) => (
                      <span key={`in-${rIdx}`} className="card-rel-pill card-rel-in">
                        <strong>{r.from}</strong>{" "}
                        <span className="card-rel-sym" style={{ color: getRelColor(r.type) }}>
                          {getRelSymbol(r.type)}
                        </span>{" "}
                        {r.type}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 5. UML Relationships Legend & Association List */}
      <div className="lld-relationships-panel">
        <div className="relationships-header">
          <span className="relationships-title">
            Class Relationships & Associations ({activeRelationships.length})
          </span>
          <div className="uml-legend">
            <span className="legend-item">
              <span className="legend-sym" style={{ color: "#0ea5e9" }}>··▷</span> Implements
            </span>
            <span className="legend-item">
              <span className="legend-sym" style={{ color: "#a855f7" }}>──▷</span> Extends
            </span>
            <span className="legend-item">
              <span className="legend-sym" style={{ color: "#f59e0b" }}>◆──</span> Composition
            </span>
            <span className="legend-item">
              <span className="legend-sym" style={{ color: "#10b981" }}>◇──</span> Aggregation
            </span>
            <span className="legend-item">
              <span className="legend-sym" style={{ color: "#64748b" }}>--&gt;</span> Dependency
            </span>
          </div>
        </div>

        <div className="relationships-grid">
          {activeRelationships.map((rel, rIdx) => {
            const relSymbol = getRelSymbol(rel.type);
            const relColor = getRelColor(rel.type);

            return (
              <div key={rIdx} className={`relationship-card rel-type-${rel.type}`}>
                <div className="rel-nodes">
                  <span className="rel-from-badge">{rel.from}</span>
                  <span
                    className="rel-connector-symbol"
                    style={{ color: relColor }}
                    title={rel.type}
                  >
                    {relSymbol}
                  </span>
                  <span className="rel-to-badge">{rel.to}</span>
                </div>
                <div className="rel-meta">
                  <span className="rel-type-tag" style={{ color: relColor }}>
                    {rel.type.toUpperCase()}
                  </span>
                  {rel.label && <span className="rel-label-text">{rel.label}</span>}
                  {rel.multiplicity && (
                    <span className="rel-multiplicity">[{rel.multiplicity}]</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
