"use client";

import React from "react";
import type { DSACodingProblem } from "@/types/dsa";

interface DSAExampleDiagramProps {
  problem: DSACodingProblem;
  input: string;
}

/** Extracts a top-level bracketed JSON-like array starting at `startIdx` (`[`). */
function extractBalancedBracket(str: string, startIdx: number): string | null {
  if (str[startIdx] !== "[") return null;
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === "[") depth++;
      else if (ch === "]") {
        depth--;
        if (depth === 0) return str.slice(startIdx, i + 1);
      }
    }
  }
  return null;
}

function safeParseArray(raw: string): unknown[] | null {
  try {
    const normalized = raw
      .replace(/'([^']*)'/g, '"$1"')
      .replace(/\bNone\b/g, "null")
      .replace(/\bNULL\b/g, "null")
      .replace(/,\s*]/g, "]");
    const parsed = JSON.parse(normalized);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function extractNamedArray(input: string, names: string[]): unknown[] | null {
  for (const name of names) {
    const re = new RegExp(`\\b${name}\\s*=\\s*\\[`, "i");
    const m = re.exec(input);
    if (m) {
      const bracketStart = input.indexOf("[", m.index);
      const raw = extractBalancedBracket(input, bracketStart);
      if (raw) {
        const arr = safeParseArray(raw);
        if (arr) return arr;
      }
    }
  }
  return null;
}

function extractInt(input: string, names: string[]): number | null {
  for (const name of names) {
    const re = new RegExp(`\\b${name}\\s*=\\s*(-?\\d+)\\b`, "i");
    const m = re.exec(input);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}

/* ==================== 1. BINARY TREE / BST DIAGRAM ==================== */
interface TreeLayoutNode {
  id: number;
  label: string;
  x: number;
  y: number;
  leftId?: number;
  rightId?: number;
}

function parseTreeDiagram(values: unknown[]): {
  nodes: TreeLayoutNode[];
  width: number;
  height: number;
} | null {
  if (values.length === 0 || values[0] === null || values[0] === undefined) return null;
  if (values.length > 31) return null; // keep visual clean & readable

  interface RawNode {
    id: number;
    label: string;
    depth: number;
    left?: RawNode;
    right?: RawNode;
    xPos?: number;
  }

  let nextId = 0;
  const root: RawNode = { id: nextId++, label: String(values[0]), depth: 0 };
  const queue: RawNode[] = [root];
  let idx = 1;
  let maxDepth = 0;
  const allRaw: RawNode[] = [root];

  while (queue.length > 0 && idx < values.length) {
    const curr = queue.shift()!;
    if (idx < values.length) {
      const lv = values[idx++];
      if (lv !== null && lv !== undefined) {
        const leftNode: RawNode = { id: nextId++, label: String(lv), depth: curr.depth + 1 };
        curr.left = leftNode;
        maxDepth = Math.max(maxDepth, leftNode.depth);
        allRaw.push(leftNode);
        queue.push(leftNode);
      }
    }
    if (idx < values.length) {
      const rv = values[idx++];
      if (rv !== null && rv !== undefined) {
        const rightNode: RawNode = { id: nextId++, label: String(rv), depth: curr.depth + 1 };
        curr.right = rightNode;
        maxDepth = Math.max(maxDepth, rightNode.depth);
        allRaw.push(rightNode);
        queue.push(rightNode);
      }
    }
  }

  if (allRaw.length === 0) return null;

  // Assign clean inorder x coordinates so nodes never overlap
  let inorderCounter = 0;
  function assignInorder(node: RawNode | undefined) {
    if (!node) return;
    assignInorder(node.left);
    node.xPos = inorderCounter++;
    assignInorder(node.right);
  }
  assignInorder(root);

  const spacingX = Math.max(40, Math.min(62, 420 / Math.max(1, allRaw.length)));
  const spacingY = 56;
  const padX = 36;
  const padY = 28;
  const width = Math.max(240, padX * 2 + (allRaw.length - 1) * spacingX);
  const height = Math.max(110, padY * 2 + maxDepth * spacingY);

  const nodes: TreeLayoutNode[] = allRaw.map((n) => ({
    id: n.id,
    label: n.label,
    x: padX + (n.xPos ?? 0) * spacingX,
    y: padY + n.depth * spacingY,
    leftId: n.left?.id,
    rightId: n.right?.id,
  }));

  return { nodes, width, height };
}

/* ==================== 2. GRAPH DIAGRAM (ADJ LIST / MATRIX / EDGES) ==================== */
interface GraphEdgeParsed {
  from: number;
  to: number;
  weight?: string;
}

function isDirectedProblem(problem: DSACodingProblem): boolean {
  const hay = `${problem.title} ${problem.topicTitle} ${problem.statement.summary}`.toLowerCase();
  return (
    hay.includes("directed") ||
    hay.includes("topological") ||
    hay.includes("kahn") ||
    hay.includes("course schedule") ||
    hay.includes("kosaraju") ||
    hay.includes("prerequisite") ||
    hay.includes("eventual safe") ||
    hay.includes("alien dictionary")
  );
}

function parseGraphData(
  problem: DSACodingProblem,
  input: string
): { vertexCount: number; edges: GraphEdgeParsed[]; directed: boolean } | null {
  const directed = isDirectedProblem(problem);
  const vExplicit = extractInt(input, ["V", "n", "nodes"]);
  const adjArr = extractNamedArray(input, ["adj", "graph"]);
  const edgesArr = extractNamedArray(input, ["edges", "prerequisites", "flights", "times", "connections"]);

  const edges: GraphEdgeParsed[] = [];
  let maxVertex = vExplicit !== null ? vExplicit - 1 : -1;

  if (edgesArr && edgesArr.length > 0 && Array.isArray(edgesArr[0])) {
    for (const item of edgesArr) {
      if (!Array.isArray(item) || item.length < 2) continue;
      const u = Number(item[0]);
      const v = Number(item[1]);
      if (Number.isNaN(u) || Number.isNaN(v)) continue;
      maxVertex = Math.max(maxVertex, u, v);
      const w = item.length >= 3 && item[2] !== undefined ? String(item[2]) : undefined;
      edges.push({ from: u, to: v, weight: w });
    }
    const count = vExplicit ?? maxVertex + 1;
    if (count >= 2 && count <= 14) {
      return { vertexCount: count, edges, directed };
    }
  }

  if (adjArr && adjArr.length > 0 && Array.isArray(adjArr[0])) {
    const n = adjArr.length;
    if (n > 14) return null;

    // Detect adjacency matrix (n x n of 0/1) vs adjacency list
    const isMatrix =
      adjArr.every(
        (row) =>
          Array.isArray(row) &&
          row.length === n &&
          row.every((cell) => cell === 0 || cell === 1)
      );

    const seenUndirected = new Set<string>();
    for (let u = 0; u < n; u++) {
      const row = adjArr[u] as unknown[];
      if (isMatrix) {
        for (let v = 0; v < n; v++) {
          if (row[v] === 1 && u !== v) {
            const key = directed ? `${u}->${v}` : `${Math.min(u, v)}-${Math.max(u, v)}`;
            if (!seenUndirected.has(key)) {
              seenUndirected.add(key);
              edges.push({ from: u, to: v });
            }
          }
        }
      } else {
        for (const entry of row) {
          let v: number;
          let w: string | undefined;
          if (Array.isArray(entry) && entry.length >= 2) {
            v = Number(entry[0]);
            w = String(entry[1]);
          } else {
            v = Number(entry);
          }
          if (Number.isNaN(v) || v < 0 || v >= n) continue;
          const key = directed ? `${u}->${v}` : `${Math.min(u, v)}-${Math.max(u, v)}`;
          if (!seenUndirected.has(key)) {
            seenUndirected.add(key);
            edges.push({ from: u, to: v, weight: w });
          }
        }
      }
    }
    return { vertexCount: vExplicit ?? n, edges, directed };
  }

  return null;
}

/* ==================== MAIN COMPONENT ==================== */
export default function DSAExampleDiagram({ problem, input }: DSAExampleDiagramProps) {
  const mod = problem.moduleSlug;

  // 1. 2D Grid / Matrix (Graph grids, DP grids, 2D arrays)
  const gridArr = extractNamedArray(input, ["grid", "matrix", "mat", "maze", "board", "heights"]);
  if (
    gridArr &&
    gridArr.length > 0 &&
    Array.isArray(gridArr[0]) &&
    gridArr.length <= 8 &&
    (gridArr[0] as unknown[]).length <= 10
  ) {
    const rows = gridArr as unknown[][];
    return (
      <div className="dsa-ex-diagram-box">
        <div className="dsa-ex-diagram-label">Input Grid Visual</div>
        <div className="dsa-ex-grid-wrap">
          <table className="dsa-ex-grid-table">
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => {
                    const val = String(cell);
                    const isActive = val === "1" || val === "2" || val === "Q";
                    const isZero = val === "0" || val === ".";
                    return (
                      <td
                        key={cIdx}
                        className={`dsa-ex-grid-cell ${
                          isActive ? "active" : isZero ? "empty" : ""
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 2. Binary Tree / BST
  if (mod === "binary-trees" || mod === "binary-search-trees" || /\broot\s*=\s*\[/i.test(input)) {
    const treeArr = extractNamedArray(input, ["root", "root1", "p"]);
    if (treeArr) {
      const layout = parseTreeDiagram(treeArr);
      if (layout) {
        const byId = new Map(layout.nodes.map((n) => [n.id, n]));
        return (
          <div className="dsa-ex-diagram-box">
            <div className="dsa-ex-diagram-label">Tree Visual</div>
            <div className="cv-svg-scroll">
              <svg
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                className="dsa-ex-svg"
                style={{ maxHeight: "200px" }}
                role="img"
                aria-label="Example tree structure"
              >
                {layout.nodes.map((n) => (
                  <React.Fragment key={`edges-${n.id}`}>
                    {n.leftId !== undefined && byId.get(n.leftId) && (
                      <line
                        x1={n.x}
                        y1={n.y}
                        x2={byId.get(n.leftId)!.x}
                        y2={byId.get(n.leftId)!.y}
                        stroke="var(--border-primary)"
                        strokeWidth={1.8}
                      />
                    )}
                    {n.rightId !== undefined && byId.get(n.rightId) && (
                      <line
                        x1={n.x}
                        y1={n.y}
                        x2={byId.get(n.rightId)!.x}
                        y2={byId.get(n.rightId)!.y}
                        stroke="var(--border-primary)"
                        strokeWidth={1.8}
                      />
                    )}
                  </React.Fragment>
                ))}
                {layout.nodes.map((n) => (
                  <g key={`node-${n.id}`}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={16}
                      fill="var(--bg-card)"
                      stroke="var(--accent-primary)"
                      strokeWidth={2}
                    />
                    <text
                      x={n.x}
                      y={n.y + 4}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill="var(--text-primary)"
                    >
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        );
      }
    }
  }

  // 3. Linked List
  if (
    mod === "linked-list" ||
    /\b(linkedList|head|headA|list1)\s*=\s*\[/i.test(input)
  ) {
    const llArr = extractNamedArray(input, ["linkedList", "head", "headA", "list1", "l1"]);
    const pos = extractInt(input, ["pos"]);
    const isDoubly =
      problem.topicTitle.toLowerCase().includes("doubly") ||
      problem.topicTitle.toLowerCase().includes("dll") ||
      problem.title.toLowerCase().includes("doubly");

    if (llArr && llArr.length > 0 && llArr.length <= 12 && !Array.isArray(llArr[0])) {
      return (
        <div className="dsa-ex-diagram-box">
          <div className="dsa-ex-diagram-label">Linked List Visual</div>
          <div className="cv-ll-wrap" style={{ padding: "4px 0" }}>
            <div className="cv-ll-head-badge">HEAD →</div>
            <div className="cv-ll-chain">
              {llArr.map((val, idx) => (
                <React.Fragment key={idx}>
                  <div className="cv-ll-node">
                    {isDoubly && <span className="cv-ll-ptr prev">prev</span>}
                    <div className="cv-ll-val">
                      <strong>{String(val)}</strong>
                    </div>
                    <span className="cv-ll-ptr next">next</span>
                  </div>
                  {idx < llArr.length - 1 && (
                    <span className="cv-ll-arrow">{isDoubly ? "⇄" : "→"}</span>
                  )}
                </React.Fragment>
              ))}
              {pos !== null && pos >= 0 && pos < llArr.length ? (
                <span className="cv-ll-cycle">↺ tail connects to [{String(llArr[pos])}]</span>
              ) : (
                <span className="cv-ll-null">→ NULL</span>
              )}
            </div>
          </div>
        </div>
      );
    }
  }

  // 4. Graph (Adjacency list, Adjacency matrix, Edge list)
  if (mod === "graph" || /\badj\s*=\s*\[|\bedges\s*=\s*\[/i.test(input)) {
    const graphData = parseGraphData(problem, input);
    if (graphData) {
      const { vertexCount, edges, directed } = graphData;
      const W = 380;
      const H = 220;
      const cx = W / 2;
      const cy = H / 2;
      const R = vertexCount <= 3 ? 65 : vertexCount <= 6 ? 78 : 86;

      const coords = Array.from({ length: vertexCount }, (_, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / vertexCount;
        return {
          id: i,
          x: cx + R * Math.cos(angle),
          y: cy + R * Math.sin(angle),
        };
      });

      return (
        <div className="dsa-ex-diagram-box">
          <div className="dsa-ex-diagram-label">
            {directed ? "Directed Graph Visual" : "Graph Visual"} ({vertexCount} vertices, {edges.length} edges)
          </div>
          <div className="cv-svg-scroll">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="dsa-ex-svg"
              style={{ maxHeight: "220px" }}
              role="img"
              aria-label="Example graph visualization"
            >
              {directed && (
                <defs>
                  <marker
                    id="dsa-ex-arrow"
                    markerWidth="8"
                    markerHeight="8"
                    refX="22"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-primary-hover)" />
                  </marker>
                </defs>
              )}

              {edges.map((e, i) => {
                const a = coords[e.from];
                const b = coords[e.to];
                if (!a || !b) return null;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={`e-${i}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="var(--text-tertiary)"
                      strokeWidth={1.8}
                      markerEnd={directed ? "url(#dsa-ex-arrow)" : undefined}
                    />
                    {e.weight !== undefined && (
                      <g>
                        <rect
                          x={mx - 12}
                          y={my - 9}
                          width={24}
                          height={16}
                          rx={4}
                          fill="var(--bg-card)"
                          stroke="var(--border-primary)"
                        />
                        <text
                          x={mx}
                          y={my + 3}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="var(--accent-primary-hover)"
                        >
                          {e.weight}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {coords.map((v) => (
                <g key={`v-${v.id}`}>
                  <circle
                    cx={v.x}
                    cy={v.y}
                    r={17}
                    fill="var(--bg-card)"
                    stroke="var(--accent-primary)"
                    strokeWidth={2}
                  />
                  <text
                    x={v.x}
                    y={v.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="750"
                    fill="var(--text-primary)"
                  >
                    {v.id}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      );
    }
  }

  return null;
}
