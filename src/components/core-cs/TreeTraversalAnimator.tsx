"use client";

import { useEffect, useState } from "react";
import { FiPause, FiPlay, FiRotateCcw, FiSkipBack, FiSkipForward } from "react-icons/fi";

export type ConvMode =
  | "arrow-trick"
  | "pre-to-post"
  | "post-to-pre"
  | "in-to-pre"
  | "in-to-post";

interface TreeNodePos {
  id: string;
  label: string;
  x: number;
  y: number;
  parent?: string;
}

interface ConvStep {
  active: string;
  placed: string[];
  splitNote: string;
  narration: string;
  outSoFar: string[];
}

interface ModeConfig {
  tabLabel: string;
  pipelineTitle: string;
  inputLabel: string;
  inputSeq: string;
  intermediateLabel: string;
  intermediateSeq: string;
  outputLabel: string;
  nodes: TreeNodePos[];
  steps: ConvStep[];
}

const BST_NODES: TreeNodePos[] = [
  { id: "50", label: "50", x: 210, y: 30 },
  { id: "30", label: "30", x: 120, y: 92, parent: "50" },
  { id: "70", label: "70", x: 300, y: 92, parent: "50" },
  { id: "20", label: "20", x: 75, y: 158, parent: "30" },
  { id: "40", label: "40", x: 165, y: 158, parent: "30" },
  { id: "60", label: "60", x: 255, y: 158, parent: "70" },
  { id: "80", label: "80", x: 345, y: 158, parent: "70" },
];

// Balanced 7-node A..G tree matching the notebook arrow-trick diagram
const ARROW_NODES: TreeNodePos[] = [
  { id: "A", label: "A", x: 210, y: 30 },
  { id: "B", label: "B", x: 120, y: 92, parent: "A" },
  { id: "C", label: "C", x: 300, y: 92, parent: "A" },
  { id: "D", label: "D", x: 70, y: 158, parent: "B" },
  { id: "E", label: "E", x: 170, y: 158, parent: "B" },
  { id: "F", label: "F", x: 250, y: 158, parent: "C" },
  { id: "G", label: "G", x: 350, y: 158, parent: "C" },
];

const MODES: Record<Exclude<ConvMode, "arrow-trick">, ModeConfig> = {
  "pre-to-post": {
    tabLabel: "PreOrder → PostOrder",
    pipelineTitle: "PreOrder → InOrder → PostOrder (How to Build Tree When Graph Is Not Given)",
    inputLabel: "Input (PreOrder Only)",
    inputSeq: "50, 30, 20, 40, 70, 60, 80",
    intermediateLabel: "Step 1: Sort for InOrder (BST)",
    intermediateSeq: "20, 30, 40, 50, 60, 70, 80",
    outputLabel: "Output (PostOrder)",
    nodes: BST_NODES,
    steps: [
      {
        active: "50",
        placed: ["50"],
        splitNote: "InOrder split at 50: Left [20, 30, 40]  |  Root 50  |  Right [60, 70, 80]",
        narration: "No graph given? Sort BST PreOrder -> InOrder, pick Pre[0] = 50 as Root, split Left < 50 and Right > 50.",
        outSoFar: [],
      },
      {
        active: "30",
        placed: ["50", "30"],
        splitNote: "Left [20, 30, 40]: Pre[1] = 30 is Root -> Left [20], Right [40]",
        narration: "Next in PreOrder is 30 -> left child of 50. Split [20, 30, 40] at 30.",
        outSoFar: [],
      },
      {
        active: "20",
        placed: ["50", "30", "20", "40"],
        splitNote: "30's leaves 20 & 40 placed -> PostOrder of Left subtree = [20, 40, 30]",
        narration: "20 goes left of 30, 40 goes right of 30 -> emit Left subtree PostOrder: 20, 40, 30.",
        outSoFar: ["20", "40", "30"],
      },
      {
        active: "70",
        placed: ["50", "30", "20", "40", "70"],
        splitNote: "Right [60, 70, 80]: Root = 70 -> Left [60], Right [80]",
        narration: "70 becomes right child of 50 -> split [60, 70, 80] at 70.",
        outSoFar: ["20", "40", "30"],
      },
      {
        active: "60",
        placed: ["50", "30", "20", "40", "70", "60", "80"],
        splitNote: "70's leaves 60 & 80 placed -> Right subtree PostOrder = [60, 80, 70]",
        narration: "60 left of 70, 80 right of 70 -> emit 60, 80, 70.",
        outSoFar: ["20", "40", "30", "60", "80", "70"],
      },
      {
        active: "50",
        placed: ["50", "30", "20", "40", "70", "60", "80"],
        splitNote: "Read RIGHT (→) arrows around tree: 20, 40, 30, 60, 80, 70, 50",
        narration: "Tree built! Visit Root 50 last -> PostOrder = [20, 40, 30, 60, 80, 70, 50].",
        outSoFar: ["20", "40", "30", "60", "80", "70", "50"],
      },
    ],
  },

  "post-to-pre": {
    tabLabel: "PostOrder → PreOrder",
    pipelineTitle: "PostOrder → InOrder → PreOrder (Read Root from Right End)",
    inputLabel: "Input (PostOrder Only)",
    inputSeq: "20, 40, 30, 60, 80, 70, 50",
    intermediateLabel: "Step 1: Sort for InOrder (BST)",
    intermediateSeq: "20, 30, 40, 50, 60, 70, 80",
    outputLabel: "Output (PreOrder)",
    nodes: BST_NODES,
    steps: [
      {
        active: "50",
        placed: ["50"],
        splitNote: "Post[last] = 50 is Root -> Left [20, 30, 40]  |  Right [60, 70, 80]",
        narration: "Sort PostOrder -> InOrder. Pick Post[last] = 50 as Root -> emit 50 first in PreOrder.",
        outSoFar: ["50"],
      },
      {
        active: "30",
        placed: ["50", "30"],
        splitNote: "Left Post [20, 40, 30]: last is 30 -> Root of Left subtree",
        narration: "Left subtree's last element in PostOrder is 30 -> emit 30.",
        outSoFar: ["50", "30"],
      },
      {
        active: "20",
        placed: ["50", "30", "20", "40"],
        splitNote: "30.left = 20, 30.right = 40 -> emit 20, 40",
        narration: "Place leaves 20 and 40 -> PreOrder so far: 50, 30, 20, 40.",
        outSoFar: ["50", "30", "20", "40"],
      },
      {
        active: "70",
        placed: ["50", "30", "20", "40", "70"],
        splitNote: "Right Post [60, 80, 70]: last is 70 -> Root of Right subtree",
        narration: "Right subtree's last element in PostOrder is 70 -> emit 70.",
        outSoFar: ["50", "30", "20", "40", "70"],
      },
      {
        active: "60",
        placed: ["50", "30", "20", "40", "70", "60", "80"],
        splitNote: "Read LEFT (←) arrows around tree: 50, 30, 20, 40, 70, 60, 80",
        narration: "Place leaves 60, 80 -> PreOrder = [50, 30, 20, 40, 70, 60, 80].",
        outSoFar: ["50", "30", "20", "40", "70", "60", "80"],
      },
    ],
  },

  "in-to-pre": {
    tabLabel: "InOrder → PreOrder",
    pipelineTitle: "InOrder + Root Info → PreOrder (Cross LEFT ← Arrows)",
    inputLabel: "Input (InOrder + Tree)",
    inputSeq: "D, B, E, A, F, C, G",
    intermediateLabel: "Arrow Rule (← Left)",
    intermediateSeq: "Walk outside tree from A; record every node crossing its LEFT (←) arrow",
    outputLabel: "Output (PreOrder)",
    nodes: ARROW_NODES,
    steps: [
      {
        active: "A",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "InOrder: [D, B, E]  |  Root: A  |  [F, C, G]",
        narration: "Start at Root A, cross LEFT (←) arrow of A -> PreOrder: [A].",
        outSoFar: ["A"],
      },
      {
        active: "B",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Left of A: [D] | B | [E]",
        narration: "Move down left edge to B, cross LEFT (←) arrow of B -> [A, B].",
        outSoFar: ["A", "B"],
      },
      {
        active: "D",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Leaves D and E under B",
        narration: "Cross LEFT (←) arrow of D, then loop around E's LEFT (←) arrow -> [A, B, D, E].",
        outSoFar: ["A", "B", "D", "E"],
      },
      {
        active: "C",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Right of A: [F] | C | [G]",
        narration: "Enter right subtree at C, cross LEFT (←) arrow of C -> [A, B, D, E, C].",
        outSoFar: ["A", "B", "D", "E", "C"],
      },
      {
        active: "F",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Cross LEFT (←) arrows of F, then G",
        narration: "Finish right subtree leaves F and G -> PreOrder = [A, B, D, E, C, F, G].",
        outSoFar: ["A", "B", "D", "E", "C", "F", "G"],
      },
    ],
  },

  "in-to-post": {
    tabLabel: "InOrder → PostOrder",
    pipelineTitle: "InOrder + Root Info → PostOrder (Cross RIGHT → Arrows)",
    inputLabel: "Input (InOrder + Tree)",
    inputSeq: "D, B, E, A, F, C, G",
    intermediateLabel: "Arrow Rule (→ Right)",
    intermediateSeq: "Walk outside tree from A; record every node crossing its RIGHT (→) arrow",
    outputLabel: "Output (PostOrder)",
    nodes: ARROW_NODES,
    steps: [
      {
        active: "D",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Walk around left side first: D has no children",
        narration: "Trace down past A and B without emitting; cross RIGHT (→) arrow of leaf D -> [D].",
        outSoFar: ["D"],
      },
      {
        active: "E",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Loop under B to leaf E",
        narration: "Cross RIGHT (→) arrow of E -> [D, E].",
        outSoFar: ["D", "E"],
      },
      {
        active: "B",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Exit B's right side after both D and E",
        narration: "Head back up B's right side, cross RIGHT (→) arrow of B -> [D, E, B].",
        outSoFar: ["D", "E", "B"],
      },
      {
        active: "F",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Enter A.right: leaves F then G",
        narration: "Cross RIGHT (→) arrows of F, then G, then C -> [D, E, B, F, G, C].",
        outSoFar: ["D", "E", "B", "F", "G", "C"],
      },
      {
        active: "A",
        placed: ["A", "B", "C", "D", "E", "F", "G"],
        splitNote: "Root A emitted LAST on its RIGHT (→) arrow",
        narration: "Finally cross RIGHT (→) arrow of Root A -> PostOrder = [D, E, B, F, G, C, A].",
        outSoFar: ["D", "E", "B", "F", "G", "C", "A"],
      },
    ],
  },
};

function renderDirectionArrow(
  x: number,
  y: number,
  dir: "L" | "D" | "R",
  color: string
) {
  if (dir === "L") {
    // Left-pointing arrow attached to left of node (Preorder)
    return (
      <g stroke={color} fill={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x - 16} y1={y} x2={x - 33} y2={y} />
        <polyline points={`${x - 27},${y - 4} ${x - 33},${y} ${x - 27},${y + 4}`} fill="none" />
      </g>
    );
  }
  if (dir === "D") {
    // Down-pointing arrow attached below node (Inorder)
    return (
      <g stroke={color} fill={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x} y1={y + 15} x2={x} y2={y + 31} />
        <polyline points={`${x - 4},${y + 25} ${x},${y + 31} ${x + 4},${y + 25}`} fill="none" />
      </g>
    );
  }
  // Right-pointing arrow attached to right of node (Postorder)
  return (
    <g stroke={color} fill={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1={x + 16} y1={y} x2={x + 33} y2={y} />
      <polyline points={`${x + 27},${y - 4} ${x + 33},${y} ${x + 27},${y + 4}`} fill="none" />
    </g>
  );
}

function MiniArrowTree({
  title,
  dir,
  color,
  sequence,
}: {
  title: string;
  dir: "L" | "D" | "R";
  color: string;
  sequence: string;
}) {
  return (
    <div
      className="corecs-formula-card"
      style={{ padding: "10px", display: "flex", flexDirection: "column", gap: "6px" }}
    >
      <div style={{ fontSize: "0.82rem", fontWeight: 750, color }}>{title}</div>
      <svg viewBox="0 0 420 205" style={{ width: "100%", maxHeight: "175px", display: "block" }}>
        {ARROW_NODES.map((n) => {
          if (!n.parent) return null;
          const p = ARROW_NODES.find((x) => x.id === n.parent)!;
          return (
            <line
              key={`m-${n.id}`}
              x1={p.x}
              y1={p.y}
              x2={n.x}
              y2={n.y}
              stroke="#94a3b8"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          );
        })}
        {ARROW_NODES.map((n) => (
          <g key={n.id}>
            <circle
              cx={n.x}
              cy={n.y}
              r={15}
              fill="var(--bg-card)"
              stroke="#94a3b8"
              strokeWidth="2.4"
            />
            <text
              x={n.x}
              y={n.y + 4.5}
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="var(--text-primary)"
            >
              {n.label}
            </text>
            {renderDirectionArrow(n.x, n.y, dir, color)}
          </g>
        ))}
      </svg>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.78rem",
          color: "var(--text-primary)",
          textAlign: "center",
          fontWeight: 700,
        }}
      >
        {sequence}
      </div>
    </div>
  );
}

export default function TreeTraversalAnimator({
  initialMode = "pre-to-post",
}: {
  initialMode?: ConvMode;
}) {
  const [mode, setMode] = useState<ConvMode>(initialMode);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showArrows, setShowArrows] = useState(true);

  const isArrowBoard = mode === "arrow-trick";
  const cfg = isArrowBoard ? null : MODES[mode];
  const totalSteps = cfg ? cfg.steps.length : 1;
  const curStep = cfg ? cfg.steps[Math.min(stepIdx, cfg.steps.length - 1)] : null;

  useEffect(() => {
    if (!playing || isArrowBoard) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= totalSteps - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1350);
    return () => window.clearInterval(id);
  }, [playing, totalSteps, isArrowBoard]);

  const switchMode = (next: ConvMode) => {
    setPlaying(false);
    setMode(next);
    setStepIdx(0);
  };

  const arrowDirForMode: "L" | "D" | "R" =
    mode === "post-to-pre" || mode === "in-to-pre" ? "L" : "R";
  const arrowColorForMode =
    arrowDirForMode === "L" ? "#38bdf8" : "#f59e0b";

  return (
    <div className="ci-box">
      <div className="ci-controls" style={{ flexWrap: "wrap", gap: "8px" }}>
        <div className="ci-tab-group" style={{ flexWrap: "wrap" }}>
          <button
            type="button"
            className={`ci-btn ${mode === "arrow-trick" ? "active" : ""}`}
            onClick={() => switchMode("arrow-trick")}
          >
            3-Arrow Trick (← Pre · ↓ In · → Post)
          </button>
          {(Object.keys(MODES) as Exclude<ConvMode, "arrow-trick">[]).map((k) => (
            <button
              key={k}
              type="button"
              className={`ci-btn ${mode === k ? "active" : ""}`}
              onClick={() => switchMode(k)}
            >
              {MODES[k].tabLabel}
            </button>
          ))}
        </div>

        {!isArrowBoard && (
          <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              disabled={stepIdx === 0}
              onClick={() => {
                setPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              <FiSkipBack size={12} /> Prev
            </button>
            <button
              type="button"
              className="dsa-viz-ctrl-btn active"
              onClick={() => {
                if (!playing && stepIdx >= totalSteps - 1) {
                  setStepIdx(0);
                  setPlaying(true);
                } else {
                  setPlaying((p) => !p);
                }
              }}
              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              {playing ? <FiPause size={12} /> : <FiPlay size={12} />}
              {playing ? "Pause" : stepIdx >= totalSteps - 1 ? "Replay" : "Play"}
            </button>
            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              disabled={stepIdx >= totalSteps - 1}
              onClick={() => {
                setPlaying(false);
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
                setPlaying(false);
                setStepIdx(0);
              }}
              title="Reset"
              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              <FiRotateCcw size={12} />
            </button>
          </div>
        )}
      </div>

      {/* Mode 0: Notebook 3-Arrow Diagram (Pre ←, In ↓, Post →) */}
      {isArrowBoard && (
        <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div className="ci-log">
            <strong>Visual Boundary Arrow Trick:</strong> Trace around the outside of the tree starting at Root{" "}
            <code>A</code> (down left side, around leaves, up right side). Record each node when your pencil crosses
            its <strong>Left (←)</strong> arrow for Preorder, <strong>Down (↓)</strong> arrow for Inorder, or{" "}
            <strong>Right (→)</strong> arrow for Postorder.
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "12px",
            }}
          >
            <MiniArrowTree
              title="1. Preorder (Left ← Arrows)"
              dir="L"
              color="#38bdf8"
              sequence="A → B → D → E → C → F → G"
            />
            <MiniArrowTree
              title="2. Inorder (Down ↓ Arrows)"
              dir="D"
              color="#34d399"
              sequence="D → B → E → A → F → C → G"
            />
            <MiniArrowTree
              title="3. Postorder (Right → Arrows)"
              dir="R"
              color="#f59e0b"
              sequence="D → E → B → F → G → C → A"
            />
          </div>
        </div>
      )}

      {/* Modes 1..4: Interactive Step-by-Step Conversion */}
      {cfg && curStep && (
        <>
          <div
            style={{
              marginTop: "10px",
              padding: "10px 12px",
              borderRadius: "8px",
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "0.85rem", fontWeight: 750, color: "var(--text-primary)" }}>
                {cfg.pipelineTitle}
              </span>
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={showArrows}
                  onChange={(e) => setShowArrows(e.target.checked)}
                />
                Show Direction Arrows ({arrowDirForMode === "L" ? "← Pre" : "→ Post"})
              </label>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "8px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.8rem",
              }}
            >
              <div className="corecs-formula-card" style={{ padding: "8px 10px" }}>
                <span style={{ color: "#38bdf8", fontWeight: 700, fontSize: "0.72rem" }}>
                  {cfg.inputLabel}
                </span>
                <div>{cfg.inputSeq}</div>
              </div>
              <div className="corecs-formula-card" style={{ padding: "8px 10px" }}>
                <span style={{ color: "#34d399", fontWeight: 700, fontSize: "0.72rem" }}>
                  {cfg.intermediateLabel}
                </span>
                <div>{cfg.intermediateSeq}</div>
              </div>
              <div className="corecs-formula-card" style={{ padding: "8px 10px" }}>
                <span style={{ color: "#f59e0b", fontWeight: 700, fontSize: "0.72rem" }}>
                  {cfg.outputLabel}
                </span>
                <div style={{ fontWeight: 700 }}>
                  {curStep.outSoFar.length > 0 ? curStep.outSoFar.join(", ") : "Building tree..."}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "10px",
              background: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
              borderRadius: "10px",
              padding: "8px",
              overflowX: "auto",
            }}
          >
            <svg
              viewBox="0 0 420 236"
              style={{ width: "100%", maxWidth: "430px", maxHeight: "230px", margin: "0 auto", display: "block" }}
            >
              {cfg.nodes.map((node) => {
                if (!node.parent || !curStep.placed.includes(node.id)) return null;
                const par = cfg.nodes.find((p) => p.id === node.parent);
                if (!par) return null;
                const hl = node.id === curStep.active;
                return (
                  <line
                    key={`e-${node.id}`}
                    x1={par.x}
                    y1={par.y}
                    x2={node.x}
                    y2={node.y}
                    stroke={hl ? "#38bdf8" : "#94a3b8"}
                    strokeWidth={hl ? 3.5 : 2.6}
                    strokeLinecap="round"
                  />
                );
              })}

              {cfg.nodes.map((node) => {
                const visible = curStep.placed.includes(node.id);
                const isActive = node.id === curStep.active;
                return (
                  <g key={node.id} opacity={visible ? 1 : 0.16}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={16}
                      fill={isActive ? "rgba(99,102,241,0.34)" : "var(--bg-secondary)"}
                      stroke={isActive ? "#818cf8" : "#94a3b8"}
                      strokeWidth={isActive ? 3.2 : 2.4}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4.5}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="800"
                      fill="var(--text-primary)"
                    >
                      {node.label}
                    </text>
                    {showArrows && renderDirectionArrow(node.x, node.y, arrowDirForMode, arrowColorForMode)}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="ci-log" style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "4px" }}>
            <div>
              <strong>
                Step {stepIdx + 1}/{totalSteps}:
              </strong>{" "}
              {curStep.narration}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--text-muted)" }}>
              {curStep.splitNote}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
