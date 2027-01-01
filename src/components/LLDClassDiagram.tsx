"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  LLDClassDiagram,
  SystemFlowDiagram,
  UMLClassEntity,
  UMLClassRelationship,
} from "@/types";
import {
  FiPause,
  FiPlay,
  FiRotateCcw,
  FiSkipBack,
  FiSkipForward,
} from "react-icons/fi";

interface LLDClassDiagramProps {
  diagram: LLDClassDiagram;
  flowDiagram?: SystemFlowDiagram;
  /** Hide bottom duplicate class cards & relationship grid when rendered on pages that already show them. */
  diagramOnly?: boolean;
}

interface UMLInteractionStep {
  stepNum: number;
  title: string;
  caller: string;
  callee?: string;
  methodCall: string;
  relType?: UMLClassRelationship["type"];
  edgeIdx?: number;
  description: string;
}

function formatMethodSig(cls?: UMLClassEntity): string {
  const m = cls?.methods?.[0];
  if (!m) return "execute()";
  return `${m.name}(${m.parameters ? m.parameters.split(",")[0].trim() : ""})${
    m.returnType && m.returnType !== "void" ? `: ${m.returnType}` : ""
  }`;
}

function buildUMLInteractionSteps(
  diagram: LLDClassDiagram,
  flowDiagram?: SystemFlowDiagram
): UMLInteractionStep[] {
  const classes = diagram.classes || [];
  const rels = diagram.relationships || [];
  if (classes.length === 0) return [];

  const byName = new Map(classes.map((c) => [c.name, c]));

  const outCount = new Map<string, number>();
  for (const r of rels) {
    outCount.set(r.from, (outCount.get(r.from) || 0) + 1);
  }

  const orchestrator =
    classes.find((c) =>
      /(lot|service|system|manager|controller|machine|facade|engine|client|limiter|logger|book)/i.test(
        c.name
      ) && c.stereotype !== "interface"
    ) ||
    [...classes].sort(
      (a, b) => (outCount.get(b.name) || 0) - (outCount.get(a.name) || 0)
    )[0];

  const steps: UMLInteractionStep[] = [];
  const flowNotes = [
    ...(flowDiagram?.steps?.map((s) => `${s.title}: ${s.desc || ""}`) || []),
    ...(flowDiagram?.postBranchSteps?.map((s) => `${s.title}: ${s.desc || ""}`) || []),
  ];

  const entryMethod = formatMethodSig(orchestrator);
  steps.push({
    stepNum: 1,
    title: `Entry Request → ${orchestrator.name}`,
    caller: orchestrator.name,
    methodCall: `${orchestrator.name}.${entryMethod}`,
    description:
      flowNotes[0] ||
      orchestrator.description ||
      `Request enters ${orchestrator.name}, which coordinates the core workflow and delegates to collaborators.`,
  });

  const scoredRels = rels.map((rel, idx) => {
    let priority = 3;
    if (rel.from === orchestrator.name && (rel.type === "composition" || rel.type === "aggregation" || rel.type === "dependency")) {
      priority = 1;
    } else if (rel.type === "composition" || rel.type === "aggregation" || rel.type === "dependency") {
      priority = 2;
    } else if (rel.type === "implements" || rel.type === "extends") {
      priority = 4;
    }
    return { rel, idx, priority };
  });
  scoredRels.sort((a, b) => a.priority - b.priority);

  for (let i = 0; i < scoredRels.length; i++) {
    const { rel, idx } = scoredRels[i];
    const fromCls = byName.get(rel.from);
    const toCls = byName.get(rel.to);
    const targetMethod =
      rel.type === "implements" || rel.type === "extends"
        ? formatMethodSig(fromCls || toCls)
        : formatMethodSig(toCls || fromCls);
    const matchedFlow = flowNotes[i + 1];

    const actionVerb =
      rel.type === "implements"
        ? `${rel.from} implements ${rel.to}`
        : rel.type === "extends"
        ? `${rel.from} extends ${rel.to}`
        : rel.type === "composition"
        ? `${rel.from} owns & coordinates ${rel.to}`
        : rel.type === "aggregation"
        ? `${rel.from} delegates to ${rel.to}`
        : `${rel.from} creates / calls ${rel.to}`;

    steps.push({
      stepNum: steps.length + 1,
      title: actionVerb,
      caller: rel.from,
      callee: rel.to,
      methodCall: `${rel.to}.${targetMethod}`,
      relType: rel.type,
      edgeIdx: idx,
      description:
        matchedFlow ||
        `${rel.from} interacts with ${rel.to}${rel.label ? ` (${rel.label})` : ""}. ${
          toCls?.description || fromCls?.description || ""
        }`.trim(),
    });
  }

  // Ensure every class in diagram.classes is covered in at least one step
  const covered = new Set<string>(steps.flatMap((s) => (s.callee ? [s.caller, s.callee] : [s.caller])));
  for (const cls of classes) {
    if (!covered.has(cls.name)) {
      steps.push({
        stepNum: steps.length + 1,
        title: `Participates: ${cls.name}`,
        caller: cls.name,
        methodCall: `${cls.name}.${formatMethodSig(cls)}`,
        description: cls.description || `${cls.name} participates in the design workflow.`,
      });
    }
  }

  return steps;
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

interface ComputedEdge {
  rel: UMLClassRelationship;
  idx: number;
  pathD: string;
  labelText: string;
  labelX: number;
  labelY: number;
  labelW: number;
  color: string;
  dashed: boolean;
  markerStart?: string;
  markerEnd?: string;
}

const BOX_W = 292;
const COL_GAP = 176;
const ROW_GAP = 116;
const PAD_X = 124;
const PAD_Y = 64;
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

function truncateLine(text: string, maxLen = 32): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1) + "…";
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * Generates an SVG orthogonal polyline with smooth rounded corners.
 */
function buildRoundedOrthoPath(points: [number, number][], radius = 8): string {
  if (points.length < 2) return "";
  if (points.length === 2) {
    return `M ${points[0][0]},${points[0][1]} L ${points[1][0]},${points[1][1]}`;
  }
  const clean: [number, number][] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prev = clean[clean.length - 1];
    if (Math.abs(points[i][0] - prev[0]) > 0.5 || Math.abs(points[i][1] - prev[1]) > 0.5) {
      clean.push(points[i]);
    }
  }
  if (clean.length < 2) return "";
  if (clean.length === 2) {
    return `M ${clean[0][0]},${clean[0][1]} L ${clean[1][0]},${clean[1][1]}`;
  }

  let d = `M ${clean[0][0]},${clean[0][1]}`;
  for (let i = 1; i < clean.length - 1; i++) {
    const [px, py] = clean[i - 1];
    const [cx, cy] = clean[i];
    const [nx, ny] = clean[i + 1];

    const v1x = cx - px;
    const v1y = cy - py;
    const v2x = nx - cx;
    const v2y = ny - cy;
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);

    if (len1 < 1 || len2 < 1) {
      d += ` L ${cx},${cy}`;
      continue;
    }

    const r = Math.min(radius, len1 / 2, len2 / 2);
    const xBefore = cx - (v1x / len1) * r;
    const yBefore = cy - (v1y / len1) * r;
    const xAfter = cx + (v2x / len2) * r;
    const yAfter = cy + (v2y / len2) * r;

    d += ` L ${xBefore.toFixed(1)},${yBefore.toFixed(1)} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${xAfter.toFixed(1)},${yAfter.toFixed(1)}`;
  }
  const last = clean[clean.length - 1];
  d += ` L ${last[0]},${last[1]}`;
  return d;
}

/**
 * Checks whether a horizontal or vertical segment strictly cuts through any box interior.
 */
function segmentHitsAnyBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  nodes: PositionedNode[],
  ignoreNames: Set<string>
): boolean {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);

  for (const n of nodes) {
    if (ignoreNames.has(n.cls.name)) continue;
    if (
      maxX > n.x - 4 &&
      minX < n.x + n.width + 4 &&
      maxY > n.y - 4 &&
      minY < n.y + n.height + 4
    ) {
      return true;
    }
  }
  return false;
}

function computeUMLLayout(
  classes: UMLClassEntity[],
  relationships: UMLClassRelationship[]
): {
  nodes: PositionedNode[];
  nodeMap: Map<string, PositionedNode>;
  edges: ComputedEdge[];
  svgWidth: number;
  svgHeight: number;
} {
  if (classes.length === 0) {
    return {
      nodes: [],
      nodeMap: new Map(),
      edges: [],
      svgWidth: 720,
      svgHeight: 220,
    };
  }

  const names = new Set(classes.map((c) => c.name));
  const isHierarchyParent = new Set<string>();
  for (const r of relationships) {
    if ((r.type === "implements" || r.type === "extends") && names.has(r.to)) {
      isHierarchyParent.add(r.to);
    }
  }

  // Assign topological tiers cleanly
  const tierMap = new Map<string, number>();
  for (const c of classes) tierMap.set(c.name, 0);

  for (let pass = 0; pass < classes.length + 3; pass++) {
    let changed = false;
    for (const r of relationships) {
      if (!names.has(r.from) || !names.has(r.to) || r.from === r.to) continue;
      const tFrom = tierMap.get(r.from) ?? 0;
      const tTo = tierMap.get(r.to) ?? 0;

      if (r.type === "implements" || r.type === "extends") {
        if (tFrom <= tTo) {
          tierMap.set(r.from, tTo + 1);
          changed = true;
        }
      } else {
        const targetIsParentContract = isHierarchyParent.has(r.to);
        if (!targetIsParentContract && tTo <= tFrom) {
          tierMap.set(r.to, Math.min(3, tFrom + 1));
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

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
    group.sort((a, b) => {
      const aAbs = a.stereotype === "interface" || a.stereotype === "abstract" ? 1 : 0;
      const bAbs = b.stereotype === "interface" || b.stereotype === "abstract" ? 1 : 0;
      return aAbs - bAbs;
    });
    for (let i = 0; i < group.length; i += MAX_PER_ROW) {
      rows.push({ tier: t, items: group.slice(i, i + MAX_PER_ROW) });
    }
  }

  // Single-pass top-down alignment so children sit directly underneath their parent columns
  for (let rowIdx = 1; rowIdx < rows.length; rowIdx++) {
    const prevRow = rows[rowIdx - 1];
    const prevColMap = new Map<string, number>();
    prevRow.items.forEach((c, idx) =>
      prevColMap.set(c.name, idx + (MAX_PER_ROW - prevRow.items.length) / 2)
    );
    const r = rows[rowIdx];
    if (r.items.length <= 1) continue;
    const scores = new Map<string, number>();
    r.items.forEach((c, idx) => {
      let sum = 0;
      let cnt = 0;
      for (const rel of relationships) {
        const peer = rel.from === c.name ? rel.to : rel.to === c.name ? rel.from : null;
        if (peer && prevColMap.has(peer)) {
          sum += prevColMap.get(peer)!;
          cnt++;
        }
      }
      scores.set(c.name, cnt > 0 ? sum / cnt : idx);
    });
    r.items.sort((a, b) => (scores.get(a.name) ?? 0) - (scores.get(b.name) ?? 0));
  }

  const maxColsInDiagram = Math.max(...rows.map((r) => r.items.length), 1);
  const svgWidth = Math.max(
    640,
    PAD_X * 2 + maxColsInDiagram * BOX_W + Math.max(0, maxColsInDiagram - 1) * COL_GAP
  );

  const nodes: PositionedNode[] = [];
  const nodeMap = new Map<string, PositionedNode>();
  const rowBounds: { top: number; bottom: number }[] = [];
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

      const headerH = cls.stereotype || cls.patternTag ? 56 : 40;
      const attrH =
        attrsShown.length > 0
          ? 14 + attrsShown.length * 18 + (attrsHidden > 0 ? 16 : 0)
          : 20;
      const methodH =
        methodsShown.length > 0
          ? 14 + methodsShown.length * 18 + (methodsHidden > 0 ? 16 : 0)
          : 20;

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

    rowBounds.push({ top: curY, bottom: curY + maxRowHeight });
    for (const n of rowNodes) {
      nodes.push(n);
      nodeMap.set(n.cls.name, n);
    }
    curY += maxRowHeight + ROW_GAP;
  });

  const svgHeight = Math.max(240, curY - ROW_GAP + PAD_Y);

  // Build strict non-overlapping orthogonal edge paths + corridor labels
  const placedLabels: { x: number; y: number; w: number; h: number }[] = [];
  const corridorSlotCount = new Map<string, number>();
  const edges: ComputedEdge[] = [];

  const nextSlotOffset = (key: string, step = 22) => {
    const c = corridorSlotCount.get(key) ?? 0;
    corridorSlotCount.set(key, c + 1);
    const sign = c % 2 === 0 ? 1 : -1;
    return sign * Math.ceil(c / 2) * step;
  };

  relationships.forEach((rel, idx) => {
    const fromNode = nodeMap.get(rel.from);
    const toNode = nodeMap.get(rel.to);
    if (!fromNode || !toNode) return;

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

    let pathD = "";
    let rawLabelX = 0;
    let rawLabelY = 0;
    const ignoreNames = new Set([fromNode.cls.name, toNode.cls.name]);

    // Determine exact box ports spread cleanly across nodes
    const portSpread = ((idx % 5) - 2) * 14;

    if (fromNode.cls.name === toNode.cls.name) {
      // Self-reference cleanly outside right edge
      const sx = fromNode.x + fromNode.width;
      const sy = fromNode.y + 32;
      const loopX = sx + 44;
      pathD = buildRoundedOrthoPath([
        [sx, sy],
        [loopX, sy],
        [loopX, sy + 32],
        [sx, sy + 32],
      ]);
      rawLabelX = loopX + 46;
      rawLabelY = sy + 16;
    } else if (fromNode.row === toNode.row) {
      const colDiff = Math.abs(fromNode.col - toNode.col);
      if (colDiff === 1) {
        // Adjacent columns: direct clean horizontal bridge inside the 108px COL_GAP
        const leftToRight = fromNode.x < toNode.x;
        const x1 = leftToRight ? fromNode.x + fromNode.width : fromNode.x;
        const x2 = leftToRight ? toNode.x : toNode.x + toNode.width;
        const slotOff = nextSlotOffset(`hrow-${fromNode.row}`, 24);
        const yPos = Math.min(
          Math.min(fromNode.y + fromNode.height - 16, toNode.y + toNode.height - 16),
          Math.max(fromNode.y + 28, fromNode.y + 52 + slotOff)
        );
        pathD = `M ${x1},${yPos} L ${x2},${yPos}`;
        rawLabelX = (x1 + x2) / 2;
        rawLabelY = yPos - 14;
      } else {
        // Skip column on same row: clean orthogonal bracket into headroom corridor ABOVE row
        const slotOff = nextSlotOffset(`top-${fromNode.row}`, 20);
        const busY = Math.max(20, fromNode.y - 26 - Math.abs(slotOff));
        const x1 = fromNode.x + fromNode.width / 2 + portSpread * 0.5;
        const x2 = toNode.x + toNode.width / 2 - portSpread * 0.5;
        pathD = buildRoundedOrthoPath([
          [x1, fromNode.y],
          [x1, busY],
          [x2, busY],
          [x2, toNode.y],
        ]);
        rawLabelX = (x1 + x2) / 2;
        rawLabelY = busY;
      }
    } else if (Math.abs(fromNode.row - toNode.row) === 1) {
      // Adjacent rows: crisp orthogonal Z-step strictly inside the 108px ROW_GAP corridor!
      const corridorTop = rowBounds[Math.min(fromNode.row, toNode.row)].bottom;
      const corridorBottom = rowBounds[Math.max(fromNode.row, toNode.row)].top;
      const corridorMid = (corridorTop + corridorBottom) / 2;
      const laneOff = nextSlotOffset(`corr-${Math.min(fromNode.row, toNode.row)}`, 22);
      const laneY = Math.max(corridorTop + 16, Math.min(corridorBottom - 16, corridorMid + laneOff));

      const x1 = fromNode.x + fromNode.width / 2 + portSpread * 0.7;
      const y1 = fromNode.row < toNode.row ? fromNode.y + fromNode.height : fromNode.y;
      const x2 = toNode.x + toNode.width / 2 + portSpread * 0.7;
      const y2 = fromNode.row < toNode.row ? toNode.y : toNode.y + toNode.height;

      pathD = buildRoundedOrthoPath([
        [x1, y1],
        [x1, laneY],
        [x2, laneY],
        [x2, y2],
      ]);
      rawLabelX = Math.abs(x1 - x2) < 40 ? x1 : (x1 + x2) / 2;
      rawLabelY = laneY;
    } else {
      // Multi-row skip (|from.row - to.row| >= 2):
      // Exit into nearest horizontal corridor adjacent to fromNode -> vertical unobstructed channel -> target corridor!
      const goingDown = fromNode.row < toNode.row;
      const exitCorrIdx = goingDown ? fromNode.row : fromNode.row - 1;
      const enterCorrIdx = goingDown ? toNode.row - 1 : toNode.row;

      const exitMid =
        (rowBounds[exitCorrIdx].bottom + rowBounds[exitCorrIdx + 1].top) / 2 +
        nextSlotOffset(`corr-${exitCorrIdx}`, 18);
      const enterMid =
        (rowBounds[enterCorrIdx].bottom + rowBounds[enterCorrIdx + 1].top) / 2 +
        nextSlotOffset(`corr-${enterCorrIdx}`, 18);

      const x1 = fromNode.x + fromNode.width / 2 + portSpread * 0.5;
      const y1 = goingDown ? fromNode.y + fromNode.height : fromNode.y;
      const x2 = toNode.x + toNode.width / 2 + portSpread * 0.5;
      const y2 = goingDown ? toNode.y : toNode.y + toNode.height;

      // Pick unobstructed vertical channel X (check inner gaps first, fallback outer left/right gutter)
      const avgX = (x1 + x2) / 2;
      const candidateChannels = [
        44 + (idx % 3) * 14,
        svgWidth - 44 - (idx % 3) * 14,
      ];
      // Also test gap midpoints between columns of maxColsInDiagram
      const fullRowStart = (svgWidth - (maxColsInDiagram * BOX_W + (maxColsInDiagram - 1) * COL_GAP)) / 2;
      for (let g = 0; g < maxColsInDiagram - 1; g++) {
        candidateChannels.push(fullRowStart + (g + 1) * BOX_W + g * COL_GAP + COL_GAP / 2);
      }

      // Sort candidate channels nearest to avgX
      candidateChannels.sort((a, b) => Math.abs(a - avgX) - Math.abs(b - avgX));

      let bestChX = svgWidth - 44;
      for (const chX of candidateChannels) {
        if (!segmentHitsAnyBox(chX, Math.min(exitMid, enterMid), chX, Math.max(exitMid, enterMid), nodes, ignoreNames)) {
          bestChX = chX;
          break;
        }
      }

      pathD = buildRoundedOrthoPath([
        [x1, y1],
        [x1, exitMid],
        [bestChX, exitMid],
        [bestChX, enterMid],
        [x2, enterMid],
        [x2, y2],
      ]);
      rawLabelX = bestChX;
      rawLabelY = (exitMid + enterMid) / 2;
    }

    const rawBadge = rel.multiplicity
      ? `${rel.label || rel.type} [${rel.multiplicity}]`
      : rel.label || "";
    const labelText = rawBadge ? truncateLine(rawBadge, 24) : "";
    const labelW = labelText ? Math.max(54, Math.min(164, labelText.length * 6.5 + 14)) : 0;
    const labelH = 22;

    let bestX = rawLabelX;
    let bestY = rawLabelY;
    let placedCleanly = false;

    if (labelText) {
      const candidates: [number, number][] = [
        [0, 0],
        [0, 18],
        [0, -18],
        [45, 0],
        [-45, 0],
        [0, 32],
        [0, -32],
        [65, 18],
        [-65, 18],
        [65, -18],
        [-65, -18],
        [95, 0],
        [-95, 0],
        [120, 0],
        [-120, 0],
      ];

      for (const [dx, dy] of candidates) {
        const cx = Math.max(
          labelW / 2 + 6,
          Math.min(svgWidth - labelW / 2 - 6, rawLabelX + dx)
        );
        const cy = Math.max(12, Math.min(svgHeight - 12, rawLabelY + dy));
        const rx = cx - labelW / 2;
        const ry = cy - labelH / 2;

        const hitsBox = nodes.some((n) =>
          rectsOverlap(rx, ry, labelW, labelH, n.x - 4, n.y - 4, n.width + 8, n.height + 8)
        );
        const hitsLabel = placedLabels.some((pl) =>
          rectsOverlap(rx, ry, labelW, labelH, pl.x - 4, pl.y - 4, pl.w + 8, pl.h + 8)
        );

        if (!hitsBox && !hitsLabel) {
          bestX = cx;
          bestY = cy;
          placedCleanly = true;
          break;
        }
      }

      if (placedCleanly) {
        placedLabels.push({
          x: bestX - labelW / 2,
          y: bestY - labelH / 2,
          w: labelW,
          h: labelH,
        });
      }
    }

    edges.push({
      rel,
      idx,
      pathD,
      labelText: placedCleanly ? labelText : "",
      labelX: bestX,
      labelY: bestY,
      labelW,
      color,
      dashed,
      markerStart,
      markerEnd,
    });
  });

  return { nodes, nodeMap, edges, svgWidth, svgHeight };
}

export default function LLDClassDiagramComponent({
  diagram,
  flowDiagram,
  diagramOnly = false,
}: LLDClassDiagramProps) {
  const [selectedClassName, setSelectedClassName] = useState<string | null>(null);
  const [showVisualGraph, setShowVisualGraph] = useState<boolean>(true);
  const [playbackActive, setPlaybackActive] = useState<boolean>(false);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<"0.75x" | "1x" | "1.5x">("1x");

  const classes = useMemo(() => diagram?.classes || [], [diagram]);
  const relationships = useMemo(() => diagram?.relationships || [], [diagram]);

  const layout = useMemo(
    () => computeUMLLayout(classes, relationships),
    [classes, relationships]
  );

  const interactionSteps = useMemo(
    () => (diagram ? buildUMLInteractionSteps(diagram, flowDiagram) : []),
    [diagram, flowDiagram]
  );

  const safeStepIdx = Math.min(stepIdx, Math.max(0, interactionSteps.length - 1));
  const currentStep = playbackActive ? interactionSteps[safeStepIdx] : undefined;

  useEffect(() => {
    if (!playbackActive || !isPlaying || interactionSteps.length === 0) return;
    if (safeStepIdx >= interactionSteps.length - 1) {
      const stop = setTimeout(() => setIsPlaying(false), 500);
      return () => clearTimeout(stop);
    }
    const ms = speed === "0.75x" ? 1800 : speed === "1.5x" ? 750 : 1250;
    const t = setTimeout(() => {
      setStepIdx((i) => Math.min(i + 1, interactionSteps.length - 1));
    }, ms);
    return () => clearTimeout(t);
  }, [playbackActive, isPlaying, safeStepIdx, interactionSteps.length, speed]);

  if (!diagram) return null;

  const activeRelationships = selectedClassName
    ? relationships.filter(
        (r) => r.from === selectedClassName || r.to === selectedClassName
      )
    : relationships;

  const toggleClass = (name: string) => {
    setPlaybackActive(false);
    setIsPlaying(false);
    setSelectedClassName((prev) => (prev === name ? null : name));
  };

  const handlePlayToggle = () => {
    setSelectedClassName(null);
    setShowVisualGraph(true);
    if (!playbackActive) {
      setPlaybackActive(true);
      setStepIdx(0);
      setIsPlaying(true);
      return;
    }
    if (!isPlaying && safeStepIdx >= interactionSteps.length - 1) {
      setStepIdx(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPlaybackActive(false);
    setStepIdx(0);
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

      {/* 2. Interactive UML Step-by-Step Player + Class Filter Bar */}
      {interactionSteps.length > 0 && (
        <div className="lld-player-toolbar">
          <div className="dsa-viz-transport">
            <button
              type="button"
              className="dsa-viz-ctrl-btn primary"
              onClick={handlePlayToggle}
              aria-label={isPlaying ? "Pause UML simulation" : "Play UML simulation"}
            >
              {isPlaying ? <FiPause size={14} /> : <FiPlay size={14} />}
              <span>
                {isPlaying
                  ? "Pause"
                  : playbackActive && safeStepIdx >= interactionSteps.length - 1
                  ? "Replay UML"
                  : "Play UML Flow"}
              </span>
            </button>

            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              disabled={!playbackActive || safeStepIdx === 0}
              onClick={() => {
                setIsPlaying(false);
                setPlaybackActive(true);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              aria-label="Previous UML step"
              title="Previous step"
            >
              <FiSkipBack size={14} />
            </button>

            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              disabled={playbackActive && safeStepIdx >= interactionSteps.length - 1}
              onClick={() => {
                setSelectedClassName(null);
                setShowVisualGraph(true);
                setIsPlaying(false);
                if (!playbackActive) {
                  setPlaybackActive(true);
                  setStepIdx(0);
                } else {
                  setStepIdx((i) => Math.min(interactionSteps.length - 1, i + 1));
                }
              }}
              aria-label="Next UML step"
              title="Next step"
            >
              <FiSkipForward size={14} />
            </button>

            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              onClick={handleReset}
              aria-label="Reset UML simulation"
              title="Reset UML view"
            >
              <FiRotateCcw size={14} />
            </button>
          </div>

          <div className="dsa-viz-right-ctrls">
            <div className="dsa-viz-speed-group" aria-label="UML playback speed">
              {(["0.75x", "1x", "1.5x"] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className={`dsa-viz-speed-btn ${speed === sp ? "active" : ""}`}
                  onClick={() => setSpeed(sp)}
                >
                  {sp}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="filter-chip lld-toggle-graph-btn"
              onClick={() => setShowVisualGraph((v) => !v)}
              title="Toggle interactive connected SVG class diagram"
            >
              {showVisualGraph ? "Hide Visual Diagram" : "Show Visual Diagram"}
            </button>
          </div>

          {playbackActive && (
            <div className="dsa-viz-step-pills" style={{ width: "100%", marginTop: "6px" }}>
              {interactionSteps.map((st, i) => (
                <button
                  key={st.stepNum}
                  type="button"
                  className={`dsa-viz-step-pill ${
                    i === safeStepIdx ? "active" : i < safeStepIdx ? "done" : ""
                  }`}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(i);
                  }}
                >
                  Step {st.stepNum}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Live UML Interaction Call Narration */}
      {currentStep && (
        <div className="lld-interaction-banner">
          <div className="lld-interaction-call-row">
            <span className="dsa-viz-narration-badge">
              Step {currentStep.stepNum} / {interactionSteps.length}
            </span>
            <span className="lld-call-class">{currentStep.caller}</span>
            {currentStep.callee && (
              <>
                <span className="lld-call-arrow">
                  ──[{currentStep.relType}]──▶
                </span>
                <span className="lld-call-class callee">{currentStep.callee}</span>
              </>
            )}
            <code className="lld-call-method">{currentStep.methodCall}</code>
          </div>
          <p className="lld-interaction-desc">{currentStep.description}</p>
        </div>
      )}

      <div className="lld-filter-bar">
        <div className="lld-filter-chips">
          <span className="filter-label">Focus Class:</span>
          <button
            className={`filter-chip ${!playbackActive && selectedClassName === null ? "active" : ""}`}
            onClick={() => {
              setPlaybackActive(false);
              setIsPlaying(false);
              setSelectedClassName(null);
            }}
          >
            All ({classes.length})
          </button>
          {classes.map((cls) => (
            <button
              key={cls.name}
              className={`filter-chip ${
                !playbackActive && selectedClassName === cls.name ? "active" : ""
              }`}
              onClick={() => toggleClass(cls.name)}
            >
              {cls.name}
            </button>
          ))}
        </div>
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
                minWidth: `${Math.min(layout.svgWidth, 760)}px`,
                width: "100%",
                height: "auto",
              }}
              role="img"
              aria-label={diagram.title}
            >
              <defs>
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
              </defs>

              {/* PASS 1: Orthogonal Non-Overlapping Connector Lines */}
              {layout.edges.map((edge) => {
                const isActiveStepEdge = currentStep?.edgeIdx === edge.idx;
                const isHighlighted = currentStep
                  ? isActiveStepEdge
                  : !selectedClassName ||
                    edge.rel.from === selectedClassName ||
                    edge.rel.to === selectedClassName;

                return (
                  <path
                    key={`path-${edge.idx}`}
                    d={edge.pathD}
                    fill="none"
                    stroke={isActiveStepEdge ? "#38bdf8" : edge.color}
                    strokeWidth={isActiveStepEdge ? 3.2 : selectedClassName && isHighlighted ? 2.4 : 1.75}
                    strokeDasharray={isActiveStepEdge ? "8 5" : edge.dashed ? "5 4" : undefined}
                    markerStart={edge.markerStart}
                    markerEnd={edge.markerEnd}
                    className={`uml-svg-edge ${isHighlighted ? "edge-active" : "edge-dimmed"} ${
                      isActiveStepEdge ? "uml-edge-animated" : ""
                    }`}
                  />
                );
              })}

              {/* PASS 2: Opaque 3-Compartment UML Class Boxes */}
              {layout.nodes.map((node) => {
                const { cls, x, y, width, height } = node;
                const accent = getHeaderAccent(cls.stereotype);
                const isCaller = currentStep?.caller === cls.name;
                const isCallee = currentStep?.callee === cls.name;
                const isSelected = currentStep ? isCaller : selectedClassName === cls.name;
                const isConnected = currentStep
                  ? isCallee
                  : Boolean(
                      selectedClassName &&
                        relationships.some(
                          (r) =>
                            (r.from === selectedClassName && r.to === cls.name) ||
                            (r.to === selectedClassName && r.from === cls.name)
                        )
                    );
                const isDimmed = Boolean(
                  currentStep
                    ? !isCaller && !isCallee
                    : selectedClassName && !isSelected && !isConnected
                );

                const headerH = cls.stereotype || cls.patternTag ? 56 : 40;
                const attrH =
                  node.attrsShown.length > 0
                    ? 14 + node.attrsShown.length * 18 + (node.attrsHidden > 0 ? 16 : 0)
                    : 20;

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
                        y={y + 16}
                        textAnchor="middle"
                        className="uml-svg-stereotype"
                        style={{ fill: accent.tagColor }}
                      >
                        «{cls.stereotype}»
                      </text>
                    )}
                    <text
                      x={x + width / 2}
                      y={y + (cls.stereotype ? 34 : 25)}
                      textAnchor="middle"
                      className="uml-svg-classname"
                    >
                      {truncateLine(cls.name, 26)}
                    </text>
                    {cls.patternTag && (
                      <text
                        x={x + width / 2}
                        y={y + 49}
                        textAnchor="middle"
                        className="uml-svg-patterntag"
                      >
                        {truncateLine(cls.patternTag, 32)}
                      </text>
                    )}

                    {node.attrsShown.map((a, i) => (
                      <text
                        key={`a-${i}`}
                        x={x + 12}
                        y={y + headerH + 18 + i * 18}
                        className="uml-svg-member"
                      >
                        {truncateLine(`${a.visibility} ${a.name}: ${a.type}`, 32)}
                      </text>
                    ))}
                    {node.attrsHidden > 0 && (
                      <text
                        x={x + 12}
                        y={y + headerH + 18 + node.attrsShown.length * 18}
                        className="uml-svg-more"
                      >
                        +{node.attrsHidden} more field{node.attrsHidden > 1 ? "s" : ""}
                      </text>
                    )}
                    {node.attrsShown.length === 0 && (
                      <text
                        x={x + width / 2}
                        y={y + headerH + 14}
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

                    {node.methodsShown.map((m, i) => (
                      <text
                        key={`m-${i}`}
                        x={x + 12}
                        y={y + headerH + attrH + 18 + i * 18}
                        className="uml-svg-member"
                      >
                        {truncateLine(
                          `${m.visibility} ${m.name}(${m.parameters ? "…" : ""}): ${m.returnType}`,
                          32
                        )}
                      </text>
                    ))}
                    {node.methodsHidden > 0 && (
                      <text
                        x={x + 12}
                        y={y + headerH + attrH + 18 + node.methodsShown.length * 18}
                        className="uml-svg-more"
                      >
                        +{node.methodsHidden} more method{node.methodsHidden > 1 ? "s" : ""}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* PASS 3: Corridor Edge Label Pills Rendered Cleanly On Top */}
              {layout.edges.map((edge) => {
                if (!edge.labelText) return null;
                const isHighlighted = currentStep
                  ? currentStep.edgeIdx === edge.idx
                  : !selectedClassName ||
                    edge.rel.from === selectedClassName ||
                    edge.rel.to === selectedClassName;

                return (
                  <g
                    key={`lbl-${edge.idx}`}
                    transform={`translate(${edge.labelX}, ${edge.labelY})`}
                    className={`uml-svg-edge ${isHighlighted ? "edge-active" : "edge-dimmed"}`}
                    style={{ pointerEvents: "none" }}
                  >
                    <rect
                      x={-edge.labelW / 2}
                      y={-11}
                      width={edge.labelW}
                      height={22}
                      rx={5}
                      className="uml-edge-label-bg"
                      stroke={edge.color}
                      strokeWidth={0.9}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="uml-edge-label-text"
                      style={{ fill: edge.color }}
                    >
                      {edge.labelText}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          {diagramOnly && (
            <div className="uml-legend" style={{ marginTop: "10px", justifyContent: "center" }}>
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
          )}
        </div>
      )}

      {/* 4. Detailed Mobile-Friendly UML Class Cards Grid */}
      {!diagramOnly && (
      <>
      <div className="lld-classes-grid">
        {classes.map((cls) => {
          const isCaller = currentStep?.caller === cls.name;
          const isCallee = currentStep?.callee === cls.name;
          const isSelected = currentStep ? isCaller : selectedClassName === cls.name;
          const isConnected = currentStep
            ? isCallee
            : selectedClassName &&
              relationships.some(
                (r) =>
                  (r.from === selectedClassName && r.to === cls.name) ||
                  (r.to === selectedClassName && r.from === cls.name)
              );
          const isDimmed = currentStep
            ? !isCaller && !isCallee
            : selectedClassName && !isSelected && !isConnected;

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
      </>
      )}
    </div>
  );
}
