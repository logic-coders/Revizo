"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { CoreCSVisualDiagram, CoreCSVisualKind } from "@/types/core-cs";
import type { DSAApproach, DSACodingProblem } from "@/types/dsa";
import { renderVisualSpec } from "@/components/core-cs/CoreCSVisualRenderer";
import { formatInlineText } from "@/components/FormattedText";
import {
  FiPause,
  FiPlay,
  FiRotateCcw,
  FiSkipBack,
  FiSkipForward,
  FiEye,
  FiSliders,
} from "react-icons/fi";

interface VisualizerFrame {
  stepNumber: number;
  title: string;
  operationNote: string;
  spec: CoreCSVisualKind;
  activeSummary?: string;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function buildMemoryArrayFrames(
  spec: Extract<CoreCSVisualKind, { kind: "memory-array" }>,
  walkthroughSteps: string[],
  algoSteps: string[]
): VisualizerFrame[] {
  const cells = spec.cells;
  const totalCells = Math.max(1, cells.length);
  const narrations =
    walkthroughSteps.length >= 2
      ? walkthroughSteps
      : algoSteps.length >= 2
      ? algoSteps
      : ["Initialize pointers and state.", "Process elements across iterations.", "Reach final result state."];

  const k = Math.max(2, narrations.length);

  return narrations.map((text, idx) => {
    const isLast = idx === k - 1;
    if (isLast) {
      return {
        stepNumber: idx + 1,
        title: `Step ${idx + 1}: Final State`,
        operationNote: text,
        spec,
      };
    }

    // Extract any explicitly mentioned indices (e.g., i=0, idx 2, l=0, r=4, mid=2)
    const mentionedIndices: { label: string; cellIndex: number; color: "accent" | "success" | "warn" }[] = [];
    const ptrRegex = /\b(left|right|low|high|lo|hi|mid|slow|fast|idx|index|i|j|k|l|r)\s*(?:=|:)?\s*(\d+)\b/gi;
    let match: RegExpExecArray | null;
    while ((match = ptrRegex.exec(text)) !== null) {
      const idxVal = parseInt(match[2], 10);
      if (!Number.isNaN(idxVal) && idxVal >= 0 && idxVal < totalCells) {
        const lbl = match[1].toLowerCase();
        const color: "accent" | "success" | "warn" =
          lbl.includes("mid") || lbl.includes("slow")
            ? "warn"
            : lbl.includes("r") || lbl.includes("hi") || lbl.includes("j")
            ? "success"
            : "accent";
        if (!mentionedIndices.some((m) => m.label === `${match![1]}=${idxVal}`)) {
          mentionedIndices.push({ label: `${match[1]}=${idxVal}`, cellIndex: idxVal, color });
        }
      }
    }

    // Fallback interpolated cursor position if narration doesn't name numeric indices
    const fallbackIdx = Math.min(
      totalCells - 1,
      Math.round((idx / Math.max(1, k - 1)) * (totalCells - 1))
    );
    const activePointers =
      mentionedIndices.length > 0
        ? mentionedIndices
        : spec.pointers && spec.pointers.length > 0 && idx === 0
        ? [{ label: "start", cellIndex: 0, color: "accent" as const }]
        : [{ label: `step ${idx + 1}`, cellIndex: fallbackIdx, color: "accent" as const }];

    const activeSet = new Set(activePointers.map((p) => p.cellIndex));

    const frameCells = cells.map((cell, cIdx) => {
      if (activeSet.has(cIdx)) {
        return { ...cell, highlight: "warn" as const };
      }
      if (cIdx < fallbackIdx && idx > 0) {
        return { ...cell, highlight: "accent" as const };
      }
      return { ...cell, highlight: "dim" as const };
    });

    // Optional sliding window bracket parse: [a..b] or [a, b]
    const winMatch = /\[(\d+)\s*(?:\.\.|to|-|,)\s*(\d+)\]/i.exec(text);
    const frameBracket = winMatch
      ? {
          from: clamp(parseInt(winMatch[1], 10), 0, totalCells - 1),
          to: clamp(parseInt(winMatch[2], 10), 0, totalCells - 1),
          label: spec.bracket?.label || "Current Window",
        }
      : idx === 0 && spec.bracket
      ? { from: 0, to: Math.min(totalCells - 1, Math.max(0, spec.bracket.from)), label: "Initial Range" }
      : undefined;

    return {
      stepNumber: idx + 1,
      title: `Step ${idx + 1}`,
      operationNote: text,
      spec: {
        kind: "memory-array",
        cells: frameCells,
        pointers: activePointers,
        bracket: frameBracket,
      },
    };
  });
}

function buildStateStepsFrames(
  spec: Extract<CoreCSVisualKind, { kind: "state-steps" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  return spec.steps.map((st, idx) => ({
    stepNumber: idx + 1,
    title: st.stepTitle,
    operationNote: st.statusNote || walkthroughSteps[idx] || st.stepTitle,
    spec: {
      kind: "state-steps",
      steps: spec.steps.slice(0, idx + 1),
    },
    activeSummary: `${idx + 1} of ${spec.steps.length} states`,
  }));
}

function buildMatrixDpFrames(
  spec: Extract<CoreCSVisualKind, { kind: "matrix-dp" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  const numRows = spec.cells.length;
  if (numRows <= 1) {
    return [
      {
        stepNumber: 1,
        title: "Step 1: Initialize DP State",
        operationNote: walkthroughSteps[0] || "Initialize base entries.",
        spec: {
          ...spec,
          cells: spec.cells.map((row) =>
            row.map((c, ci) =>
              ci === 0 ? { ...c, highlight: "accent" as const } : { value: "·", highlight: "dim" as const }
            )
          ),
        },
      },
      {
        stepNumber: 2,
        title: "Step 2: Complete DP Table",
        operationNote: walkthroughSteps[walkthroughSteps.length - 1] || spec.footnote || "All states computed.",
        spec,
      },
    ];
  }

  const frames: VisualizerFrame[] = [];
  for (let r = 0; r < numRows; r++) {
    const isLast = r === numRows - 1;
    const note =
      walkthroughSteps[Math.min(r, Math.max(0, walkthroughSteps.length - 1))] ||
      (r === 0
        ? `Initialize base row (${spec.rowHeaders[0] || "row 0"}).`
        : `Compute transitions for ${spec.rowHeaders[r] || `row ${r}`} from earlier states.`);

    frames.push({
      stepNumber: r + 1,
      title: isLast ? `Step ${r + 1}: Final DP Result` : `Step ${r + 1}: Fill ${spec.rowHeaders[r] || `Row ${r}`}`,
      operationNote: note,
      spec: isLast
        ? spec
        : {
            ...spec,
            cells: spec.cells.map((row, ri) =>
              row.map((cell) => {
                if (ri < r) return { ...cell, highlight: "success" as const };
                if (ri === r) return { ...cell, highlight: "warn" as const };
                return { value: "·", highlight: "dim" as const };
              })
            ),
          },
    });
  }
  return frames;
}

function buildLinkedNodesFrames(
  spec: Extract<CoreCSVisualKind, { kind: "linked-nodes" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  const nodes = spec.nodes;
  if (nodes.length <= 1) {
    return [
      {
        stepNumber: 1,
        title: "Step 1: Complete List",
        operationNote: walkthroughSteps[0] || "Inspect node links.",
        spec,
      },
    ];
  }

  const totalSteps = Math.max(2, Math.min(nodes.length + 1, Math.max(3, walkthroughSteps.length + 1)));
  const frames: VisualizerFrame[] = [];

  for (let s = 0; s < totalSteps; s++) {
    const isLast = s === totalSteps - 1;
    if (isLast) {
      frames.push({
        stepNumber: s + 1,
        title: `Step ${s + 1}: Final Pointer State`,
        operationNote: walkthroughSteps[walkthroughSteps.length - 1] || "All pointers finalized.",
        spec,
      });
      continue;
    }

    const activeNodeIdx = clamp(
      Math.round((s / Math.max(1, totalSteps - 2)) * (nodes.length - 1)),
      0,
      nodes.length - 1
    );
    const note =
      walkthroughSteps[Math.min(s, Math.max(0, walkthroughSteps.length - 1))] ||
      `Visit node [${nodes[activeNodeIdx]?.value}] and update pointer link.`;

    frames.push({
      stepNumber: s + 1,
      title: `Step ${s + 1}: Pointer at [${nodes[activeNodeIdx]?.value}]`,
      operationNote: note,
      spec: {
        ...spec,
        nodes: nodes.map((n, ni) => ({
          ...n,
          highlight: ni === activeNodeIdx,
          subLabel: ni === activeNodeIdx ? "active ↑" : n.subLabel,
        })),
      },
    });
  }
  return frames;
}

function buildTreeFrames(
  spec: Extract<CoreCSVisualKind, { kind: "tree" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  const nodes = spec.nodes;
  if (nodes.length <= 1) {
    return [{ stepNumber: 1, title: "Step 1", operationNote: walkthroughSteps[0] || "Inspect root.", spec }];
  }

  // Order nodes top-to-bottom, left-to-right (clean level-order progression)
  const orderedIds = [...nodes]
    .sort((a, b) => (Math.abs(a.y - b.y) > 18 ? a.y - b.y : a.x - b.x))
    .map((n) => n.id);

  const stepCount = clamp(Math.max(walkthroughSteps.length, Math.min(5, orderedIds.length)), 2, 6);
  const frames: VisualizerFrame[] = [];

  for (let s = 0; s < stepCount; s++) {
    const isLast = s === stepCount - 1;
    if (isLast) {
      frames.push({
        stepNumber: s + 1,
        title: `Step ${s + 1}: Complete Tree Execution`,
        operationNote: walkthroughSteps[walkthroughSteps.length - 1] || "Final traversal and return values complete.",
        spec,
      });
      continue;
    }

    const revealCount = clamp(Math.ceil(((s + 1) / stepCount) * orderedIds.length), 1, orderedIds.length);
    const revealedSet = new Set(orderedIds.slice(0, revealCount));
    const frontierId = orderedIds[revealCount - 1];
    const frontierNode = nodes.find((n) => n.id === frontierId);

    frames.push({
      stepNumber: s + 1,
      title: `Step ${s + 1}: Active Node "${frontierNode?.label || frontierId}"`,
      operationNote:
        walkthroughSteps[Math.min(s, Math.max(0, walkthroughSteps.length - 1))] ||
        `Visit node ${frontierNode?.label || frontierId} and explore child branches.`,
      spec: {
        ...spec,
        nodes: nodes.map((n) => {
          if (n.id === frontierId) return { ...n, highlight: "warn" as const };
          if (revealedSet.has(n.id)) {
            return { ...n, highlight: n.highlight === "pruned" ? ("pruned" as const) : ("success" as const) };
          }
          return { ...n, highlight: undefined };
        }),
        edges: spec.edges.map((e) => ({
          ...e,
          highlight: revealedSet.has(e.from) && revealedSet.has(e.to),
        })),
      },
    });
  }
  return frames;
}

function buildGraphFrames(
  spec: Extract<CoreCSVisualKind, { kind: "graph" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  const nodes = spec.nodes;
  if (nodes.length <= 1) {
    return [{ stepNumber: 1, title: "Step 1", operationNote: walkthroughSteps[0] || "Graph state.", spec }];
  }

  // BFS discovery order from node[0] so edges light up organically
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of spec.edges) {
    adj.get(e.from)?.push(e.to);
    if (!spec.directed) adj.get(e.to)?.push(e.from);
  }
  const visitedOrder: string[] = [];
  const seen = new Set<string>();
  const queue: string[] = [nodes[0].id];
  seen.add(nodes[0].id);
  while (queue.length > 0) {
    const u = queue.shift()!;
    visitedOrder.push(u);
    for (const v of adj.get(u) || []) {
      if (!seen.has(v)) {
        seen.add(v);
        queue.push(v);
      }
    }
  }
  for (const n of nodes) {
    if (!seen.has(n.id)) visitedOrder.push(n.id);
  }

  const totalSteps = clamp(Math.max(walkthroughSteps.length, Math.min(visitedOrder.length, 6)), 2, 6);
  const frames: VisualizerFrame[] = [];

  for (let s = 0; s < totalSteps; s++) {
    const isLast = s === totalSteps - 1;
    if (isLast) {
      frames.push({
        stepNumber: s + 1,
        title: `Step ${s + 1}: Traversal / Graph Result`,
        operationNote: walkthroughSteps[walkthroughSteps.length - 1] || "All reachable vertices processed.",
        spec,
        activeSummary: `Order: ${visitedOrder.map((id) => nodes.find((n) => n.id === id)?.label || id).join(" → ")}`,
      });
      continue;
    }

    const count = clamp(Math.ceil(((s + 1) / totalSteps) * visitedOrder.length), 1, visitedOrder.length);
    const activeList = visitedOrder.slice(0, count);
    const activeSet = new Set(activeList);
    const currentId = activeList[activeList.length - 1];
    const currentLabel = nodes.find((n) => n.id === currentId)?.label || currentId;

    frames.push({
      stepNumber: s + 1,
      title: `Step ${s + 1}: Explore Node "${currentLabel}"`,
      operationNote:
        walkthroughSteps[Math.min(s, Math.max(0, walkthroughSteps.length - 1))] ||
        `Visit vertex ${currentLabel} and inspect adjacent edges.`,
      activeSummary: `Visited: ${activeList.map((id) => nodes.find((n) => n.id === id)?.label || id).join(" → ")}`,
      spec: {
        ...spec,
        nodes: nodes.map((n) => {
          if (n.id === currentId) return { ...n, highlight: "warn" as const };
          if (activeSet.has(n.id)) return { ...n, highlight: "success" as const };
          return { ...n, highlight: undefined };
        }),
        edges: spec.edges.map((e) => ({
          ...e,
          highlight: activeSet.has(e.from) && activeSet.has(e.to),
        })),
      },
    });
  }
  return frames;
}

function buildStackQueueFrames(
  spec: Extract<CoreCSVisualKind, { kind: "stack-queue" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  const narrations =
    walkthroughSteps.length >= 2
      ? walkthroughSteps
      : ["Initialize empty container.", "Push/enqueue active elements.", "Peek/pop result."];
  const items = spec.items;

  return narrations.map((text, idx) => {
    const isLast = idx === narrations.length - 1;
    if (isLast || items.length === 0) {
      return {
        stepNumber: idx + 1,
        title: `Step ${idx + 1}: Resulting ${spec.mode === "stack" ? "Stack" : "Queue"}`,
        operationNote: text,
        spec,
      };
    }

    const sliceCount = clamp(Math.ceil(((idx + 1) / narrations.length) * items.length), 1, items.length);
    const visibleItems =
      spec.mode === "stack"
        ? items.slice(items.length - sliceCount).map((it, i) => ({ ...it, highlight: i === 0 }))
        : items.slice(0, sliceCount).map((it, i, arr) => ({ ...it, highlight: i === arr.length - 1 }));

    return {
      stepNumber: idx + 1,
      title: `Step ${idx + 1}: ${spec.mode === "stack" ? "Stack Operation" : "Queue Operation"}`,
      operationNote: text,
      spec: {
        ...spec,
        items: visibleItems,
      },
    };
  });
}

function buildGanttFrames(
  spec: Extract<CoreCSVisualKind, { kind: "gantt-timeline" }>,
  walkthroughSteps: string[]
): VisualizerFrame[] {
  const rows = spec.rows;
  if (rows.length <= 1) {
    return [{ stepNumber: 1, title: "Step 1", operationNote: walkthroughSteps[0] || "Schedule timeline.", spec }];
  }
  return rows.map((_, idx) => ({
    stepNumber: idx + 1,
    title: idx === rows.length - 1 ? `Step ${idx + 1}: Complete Schedule` : `Step ${idx + 1}: Evaluate ${rows[idx].lane}`,
    operationNote:
      walkthroughSteps[Math.min(idx, Math.max(0, walkthroughSteps.length - 1))] ||
      `Process interval track ${rows[idx].lane}.`,
    spec: {
      ...spec,
      rows: rows.slice(0, idx + 1),
    },
  }));
}

function buildGenericFrames(
  visual: CoreCSVisualDiagram,
  algoSteps: string[]
): VisualizerFrame[] {
  const notes =
    visual.walkthroughSteps.length > 0
      ? visual.walkthroughSteps
      : algoSteps.length > 0
      ? algoSteps
      : [visual.caption || visual.title];

  return notes.map((note, idx) => ({
    stepNumber: idx + 1,
    title: `Step ${idx + 1} of ${notes.length}`,
    operationNote: note,
    spec: visual.spec,
  }));
}

function buildVisualizerFrames(approach: DSAApproach): VisualizerFrame[] {
  const { visual, algorithm } = approach;
  const spec = visual.spec;

  switch (spec.kind) {
    case "state-steps":
      return buildStateStepsFrames(spec, visual.walkthroughSteps);
    case "memory-array":
      return buildMemoryArrayFrames(spec, visual.walkthroughSteps, algorithm.steps);
    case "matrix-dp":
      return buildMatrixDpFrames(spec, visual.walkthroughSteps);
    case "linked-nodes":
      return buildLinkedNodesFrames(spec, visual.walkthroughSteps);
    case "tree":
      return buildTreeFrames(spec, visual.walkthroughSteps);
    case "graph":
      return buildGraphFrames(spec, visual.walkthroughSteps);
    case "stack-queue":
      return buildStackQueueFrames(spec, visual.walkthroughSteps);
    case "gantt-timeline":
      return buildGanttFrames(spec, visual.walkthroughSteps);
    default:
      return buildGenericFrames(visual, algorithm.steps);
  }
}

const SPEED_MS: Record<"0.75x" | "1x" | "1.5x", number> = {
  "0.75x": 1700,
  "1x": 1150,
  "1.5x": 650,
};

const SPEC_KIND_BADGE: Record<CoreCSVisualKind["kind"], string> = {
  "memory-array": "Array / Pointers",
  "state-steps": "Step-by-Step State",
  "matrix-dp": "DP / 2D Matrix",
  "linked-nodes": "Linked List Pointers",
  "stack-queue": "Stack / Queue",
  tree: "Tree / Recursion",
  graph: "Graph Traversal",
  "gantt-timeline": "Interval Timeline",
  sequence: "Sequence Flow",
  "architecture-flow": "Execution Flow",
  "table-transform": "Table Transform",
};

interface DSAAlgorithmVisualizerProps {
  problem: DSACodingProblem;
}

export default function DSAAlgorithmVisualizer({ problem }: DSAAlgorithmVisualizerProps) {
  const [approachMode, setApproachMode] = useState<"optimized" | "bruteForce">("optimized");
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<"0.75x" | "1x" | "1.5x">("1x");
  const [showFullOverview, setShowFullOverview] = useState(false);

  const activeApproach = approachMode === "optimized" ? problem.optimized : problem.bruteForce;
  const frames = useMemo(() => buildVisualizerFrames(activeApproach), [activeApproach]);
  const safeIdx = Math.min(stepIdx, Math.max(0, frames.length - 1));
  const currentFrame = frames[safeIdx];

  useEffect(() => {
    if (!isPlaying || showFullOverview) return;
    if (safeIdx >= frames.length - 1) {
      const stopTimer = setTimeout(() => setIsPlaying(false), 400);
      return () => clearTimeout(stopTimer);
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, frames.length - 1));
    }, SPEED_MS[speed]);
    return () => clearTimeout(timer);
  }, [isPlaying, safeIdx, frames.length, speed, showFullOverview]);

  const handleApproachSwitch = (nextMode: "optimized" | "bruteForce") => {
    setApproachMode(nextMode);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (showFullOverview) setShowFullOverview(false);
    if (!isPlaying && safeIdx >= frames.length - 1) {
      setStepIdx(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(0);
  };

  const firstExample = problem.statement.examples[0];
  const specBadge = SPEC_KIND_BADGE[activeApproach.visual.spec.kind] || "Interactive Trace";
  const progressPct =
    frames.length <= 1 ? 100 : Math.round(((safeIdx + 1) / frames.length) * 100);

  return (
    <div className="dsa-viz-player">
      {/* Top Bar: Title + Optimized vs Brute-Force Approach Switcher */}
      <div className="dsa-viz-topbar">
        <div className="dsa-viz-title-wrap">
          <div className="dsa-viz-badges-row">
            <span className="dsa-viz-type-pill">{specBadge}</span>
            <span className="dsa-viz-complexity-pill">
              {activeApproach.complexity.time} Time · {activeApproach.complexity.space} Space
            </span>
          </div>
          <h4 className="dsa-viz-title">{activeApproach.visual.title}</h4>
        </div>

        <div className="dsa-viz-mode-pills" role="tablist" aria-label="Visualization approach">
          <button
            type="button"
            role="tab"
            aria-selected={approachMode === "optimized"}
            className={`dsa-viz-mode-btn ${approachMode === "optimized" ? "active" : ""}`}
            onClick={() => handleApproachSwitch("optimized")}
          >
            🚀 Optimized
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={approachMode === "bruteForce"}
            className={`dsa-viz-mode-btn ${approachMode === "bruteForce" ? "active" : ""}`}
            onClick={() => handleApproachSwitch("bruteForce")}
          >
            🐢 Brute Force
          </button>
        </div>
      </div>

      {/* Actual Problem Example Input Pill */}
      {firstExample && (
        <div className="dsa-viz-example-bar">
          <span className="dsa-viz-example-tag">Example Input</span>
          <code className="dsa-viz-example-code">{firstExample.input}</code>
          <span className="dsa-viz-example-arrow">→</span>
          <code className="dsa-viz-example-code out">{firstExample.output}</code>
        </div>
      )}

      {/* Playback Toolbar */}
      <div className="dsa-viz-controls">
        <div className="dsa-viz-transport">
          <button
            type="button"
            className="dsa-viz-ctrl-btn primary"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pause animation" : "Play animation"}
          >
            {isPlaying ? <FiPause size={14} /> : <FiPlay size={14} />}
            <span>{isPlaying ? "Pause" : safeIdx >= frames.length - 1 ? "Replay" : "Play"}</span>
          </button>

          <button
            type="button"
            className="dsa-viz-ctrl-btn"
            onClick={() => {
              setIsPlaying(false);
              setShowFullOverview(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={safeIdx === 0}
            aria-label="Previous step"
            title="Previous step"
          >
            <FiSkipBack size={14} />
          </button>

          <button
            type="button"
            className="dsa-viz-ctrl-btn"
            onClick={() => {
              setIsPlaying(false);
              setShowFullOverview(false);
              setStepIdx((i) => Math.min(frames.length - 1, i + 1));
            }}
            disabled={safeIdx >= frames.length - 1}
            aria-label="Next step"
            title="Next step"
          >
            <FiSkipForward size={14} />
          </button>

          <button
            type="button"
            className="dsa-viz-ctrl-btn"
            onClick={handleReset}
            aria-label="Reset visualization"
            title="Reset to Step 1"
          >
            <FiRotateCcw size={14} />
          </button>
        </div>

        <div className="dsa-viz-right-ctrls">
          <div className="dsa-viz-speed-group" aria-label="Playback speed">
            <FiSliders size={12} />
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
            className={`dsa-viz-ctrl-btn ${showFullOverview ? "active" : ""}`}
            onClick={() => {
              setIsPlaying(false);
              setShowFullOverview((v) => !v);
            }}
            title="Toggle full overview vs step-by-step animation"
          >
            <FiEye size={14} />
            <span>{showFullOverview ? "Step View" : "Full State"}</span>
          </button>
        </div>
      </div>

      {/* Step Scrubber & Progress */}
      {!showFullOverview && (
        <div className="dsa-viz-scrubber">
          <div className="dsa-viz-step-pills">
            {frames.map((fr, idx) => (
              <button
                key={idx}
                type="button"
                className={`dsa-viz-step-pill ${idx === safeIdx ? "active" : idx < safeIdx ? "done" : ""}`}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(idx);
                }}
              >
                Step {fr.stepNumber}
              </button>
            ))}
          </div>
          <div className="dsa-viz-progress-track">
            <div className="dsa-viz-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* Animated Data Structure Canvas */}
      <div className="cv-stage dsa-viz-stage">
        <div className="cv-stage-header">
          <span className="cv-stage-title">
            {showFullOverview ? "Complete Algorithm State" : currentFrame.title}
          </span>
          {!showFullOverview && currentFrame.activeSummary && (
            <span className="dsa-viz-summary-chip">{currentFrame.activeSummary}</span>
          )}
        </div>

        <div className="cv-stage-canvas" key={`${approachMode}-${showFullOverview ? "full" : safeIdx}`}>
          {renderVisualSpec(showFullOverview ? activeApproach.visual.spec : currentFrame.spec)}
        </div>

        {activeApproach.visual.caption && (
          <div className="cv-stage-caption">{activeApproach.visual.caption}</div>
        )}
      </div>

      {/* Active Step Operation Narration */}
      {!showFullOverview && (
        <div className="dsa-viz-narration">
          <span className="dsa-viz-narration-badge">
            Step {currentFrame.stepNumber} / {frames.length}
          </span>
          <div className="dsa-viz-narration-text">
            {formatInlineText(currentFrame.operationNote)}
          </div>
        </div>
      )}

      {/* Legend / Key Components Tracked */}
      {activeApproach.visual.components.length > 0 && (
        <div className="cv-comp-grid" style={{ marginTop: "12px" }}>
          {activeApproach.visual.components.map((comp, i) => (
            <div key={i} className="cv-comp-item">
              <span className="cv-comp-badge">{comp.label}</span>
              <span className="cv-comp-desc">{formatInlineText(comp.desc)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
