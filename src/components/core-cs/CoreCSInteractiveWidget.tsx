"use client";

import { useState, useMemo } from "react";
import { CoreCSInteractiveType } from "@/types/core-cs";
import TreeTraversalAnimator from "./TreeTraversalAnimator";

// 1. Interactive Stack & Queue Sandbox
function StackQueueInteractive() {
  const [mode, setMode] = useState<"stack" | "queue">("stack");
  const [items, setItems] = useState<number[]>([10, 25, 42]);
  const [nextVal, setNextVal] = useState(55);
  const [log, setLog] = useState("Ready: LIFO Stack pops from top; FIFO Queue dequeues from front.");

  const pushOrEnqueue = () => {
    if (items.length >= 7) {
      setLog("Capacity limit (7) reached for demo visualization — pop/dequeue an element first!");
      return;
    }
    const v = nextVal;
    setNextVal((n) => n + 7);
    if (mode === "stack") {
      setItems([v, ...items]);
      setLog(`PUSH(${v}) -> placed on TOP in O(1).`);
    } else {
      setItems([...items, v]);
      setLog(`ENQUEUE(${v}) -> appended to REAR in O(1).`);
    }
  };

  const popOrDequeue = () => {
    if (items.length === 0) {
      setLog("Underflow: structure is empty!");
      return;
    }
    const removed = items[0];
    setItems(items.slice(1));
    setLog(
      mode === "stack"
        ? `POP() -> removed TOP item ${removed} (LIFO) in O(1).`
        : `DEQUEUE() -> removed FRONT item ${removed} (FIFO) in O(1).`
    );
  };

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <div className="ci-tab-group">
          <button
            type="button"
            className={`ci-btn ${mode === "stack" ? "active" : ""}`}
            onClick={() => {
              setMode("stack");
              setLog("Switched to LIFO Stack mode.");
            }}
          >
            Stack (LIFO)
          </button>
          <button
            type="button"
            className={`ci-btn ${mode === "queue" ? "active" : ""}`}
            onClick={() => {
              setMode("queue");
              setLog("Switched to FIFO Queue mode.");
            }}
          >
            Queue (FIFO)
          </button>
        </div>

        <div className="ci-tab-group">
          <button type="button" className="ci-action-btn" onClick={pushOrEnqueue}>
            {mode === "stack" ? `PUSH ${nextVal}` : `ENQUEUE ${nextVal}`}
          </button>
          <button type="button" className="ci-action-btn warn" onClick={popOrDequeue}>
            {mode === "stack" ? "POP" : "DEQUEUE"}
          </button>
        </div>
      </div>

      <div className="ci-visual-stage">
        {items.length === 0 ? (
          <span className="ci-empty">[ Empty ]</span>
        ) : (
          <div className={mode === "stack" ? "ci-stack-row" : "ci-queue-row"}>
            {items.map((x, idx) => (
              <div key={`${x}-${idx}`} className={`ci-chip ${idx === 0 ? "front" : ""}`}>
                <span>{x}</span>
                {idx === 0 && <small>{mode === "stack" ? "TOP" : "FRONT"}</small>}
                {mode === "queue" && idx === items.length - 1 && items.length > 1 && (
                  <small>REAR</small>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="ci-log">{log}</div>
    </div>
  );
}

// 2. Interactive Binary Search Interval Halver
const BS_ARR = [10, 20, 30, 40, 50, 60, 70];

function BinarySearchInteractive() {
  const [target, setTarget] = useState(50);
  const [stepIdx, setStepIdx] = useState(0);

  const steps = useMemo(() => {
    const trace: { lo: number; hi: number; mid: number; note: string }[] = [];
    let lo = 0,
      hi = BS_ARR.length - 1;
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      if (BS_ARR[mid] === target) {
        trace.push({ lo, hi, mid, note: `Found target ${target} at index ${mid}!` });
        break;
      } else if (BS_ARR[mid] < target) {
        trace.push({
          lo,
          hi,
          mid,
          note: `arr[${mid}]=${BS_ARR[mid]} < ${target} -> discard left half, move lo = ${mid + 1}`,
        });
        lo = mid + 1;
      } else {
        trace.push({
          lo,
          hi,
          mid,
          note: `arr[${mid}]=${BS_ARR[mid]} > ${target} -> discard right half, move hi = ${mid - 1}`,
        });
        hi = mid - 1;
      }
    }
    if (lo > hi) {
      trace.push({ lo, hi, mid: -1, note: `lo (${lo}) > hi (${hi}): target ${target} not found.` });
    }
    return trace;
  }, [target]);

  const cur = steps[Math.min(stepIdx, steps.length - 1)];

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <label className="ci-inline-label">
          Target:
          <select
            value={target}
            onChange={(e) => {
              setTarget(Number(e.target.value));
              setStepIdx(0);
            }}
            className="ci-select"
          >
            {[10, 30, 50, 70, 45].map((v) => (
              <option key={v} value={v}>
                {v} {v === 45 ? "(Absent)" : ""}
              </option>
            ))}
          </select>
        </label>
        <div className="ci-tab-group">
          <button
            type="button"
            className="ci-btn"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
          >
            ← Prev Step
          </button>
          <button
            type="button"
            className="ci-action-btn"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => setStepIdx((s) => Math.min(steps.length - 1, s + 1))}
          >
            Next Step →
          </button>
        </div>
      </div>

      <div className="ci-array-row">
        {BS_ARR.map((v, i) => {
          const inWindow = i >= cur.lo && i <= cur.hi;
          const isMid = i === cur.mid;
          return (
            <div
              key={i}
              className={`ci-bs-cell ${isMid ? "mid" : inWindow ? "active" : "discarded"}`}
            >
              <small>[{i}]</small>
              <strong>{v}</strong>
              {i === cur.lo && <span className="ci-tag lo">L</span>}
              {isMid && <span className="ci-tag mid">M</span>}
              {i === cur.hi && <span className="ci-tag hi">H</span>}
            </div>
          );
        })}
      </div>
      <div className="ci-log">
        Step {stepIdx + 1}/{steps.length}: {cur.note}
      </div>
    </div>
  );
}

// 3. Interactive BFS / DFS Graph Traversal
const BFS_ADJ: Record<string, string[]> = {
  A: ["B", "C"],
  B: ["A", "D", "E"],
  C: ["A", "F"],
  D: ["B"],
  E: ["B", "F"],
  F: ["C", "E"],
};

const BFS_POS: Record<string, { x: number; y: number }> = {
  A: { x: 110, y: 50 },
  B: { x: 240, y: 35 },
  C: { x: 240, y: 125 },
  D: { x: 390, y: 25 },
  E: { x: 390, y: 90 },
  F: { x: 480, y: 125 },
};

function BfsDfsInteractive() {
  const [algo, setAlgo] = useState<"BFS" | "DFS">("BFS");
  const [startNode, setStartNode] = useState("A");
  const [step, setStep] = useState(0);

  const traversal = useMemo(() => {
    const visited: string[] = [];
    const seen = new Set<string>();
    if (algo === "BFS") {
      const q = [startNode];
      seen.add(startNode);
      while (q.length) {
        const u = q.shift()!;
        visited.push(u);
        for (const v of BFS_ADJ[u]) {
          if (!seen.has(v)) {
            seen.add(v);
            q.push(v);
          }
        }
      }
    } else {
      const dfs = (u: string) => {
        seen.add(u);
        visited.push(u);
        for (const v of BFS_ADJ[u]) {
          if (!seen.has(v)) dfs(v);
        }
      };
      dfs(startNode);
    }
    return visited;
  }, [algo, startNode]);

  const activeSet = new Set(traversal.slice(0, step + 1));
  const current = traversal[step];

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <div className="ci-tab-group">
          {(["BFS", "DFS"] as const).map((a) => (
            <button
              key={a}
              type="button"
              className={`ci-btn ${algo === a ? "active" : ""}`}
              onClick={() => {
                setAlgo(a);
                setStep(0);
              }}
            >
              {a}
            </button>
          ))}
          <select
            value={startNode}
            onChange={(e) => {
              setStartNode(e.target.value);
              setStep(0);
            }}
            className="ci-select"
            aria-label="Start Node"
          >
            {Object.keys(BFS_POS).map((n) => (
              <option key={n} value={n}>
                Start: {n}
              </option>
            ))}
          </select>
        </div>
        <div className="ci-tab-group">
          <button
            type="button"
            className="ci-btn"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            ← Back
          </button>
          <button
            type="button"
            className="ci-action-btn"
            disabled={step >= traversal.length - 1}
            onClick={() => setStep((s) => Math.min(traversal.length - 1, s + 1))}
          >
            Step Visit →
          </button>
        </div>
      </div>

      <svg viewBox="0 0 560 155" className="cv-svg-canvas" style={{ maxHeight: "170px" }}>
        {[
          ["A", "B"],
          ["A", "C"],
          ["B", "D"],
          ["B", "E"],
          ["C", "F"],
          ["E", "F"],
        ].map(([u, v], i) => (
          <line
            key={i}
            x1={BFS_POS[u].x}
            y1={BFS_POS[u].y}
            x2={BFS_POS[v].x}
            y2={BFS_POS[v].y}
            stroke="var(--border-primary)"
            strokeWidth={2}
          />
        ))}
        {Object.entries(BFS_POS).map(([id, p]) => {
          const isCur = id === current;
          const isVis = activeSet.has(id);
          return (
            <g key={id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={19}
                fill={
                  isCur
                    ? "rgba(245,158,11,0.28)"
                    : isVis
                    ? "rgba(34,197,94,0.22)"
                    : "var(--bg-card)"
                }
                stroke={isCur ? "#f59e0b" : isVis ? "#22c55e" : "var(--accent-primary)"}
                strokeWidth={2.5}
              />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                fontSize="13"
                fontWeight="750"
                fill="var(--text-primary)"
              >
                {id}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="ci-log">
        {algo} Visit Order: <strong>{traversal.slice(0, step + 1).join(" → ")}</strong>
      </div>
    </div>
  );
}

// 4. Interactive Sorting Animator
const SORT_INITIAL = [38, 14, 52, 9, 41, 22];

function SortingInteractive() {
  const [stepIdx, setStepIdx] = useState(0);

  const frames = useMemo(() => {
    const a = [...SORT_INITIAL];
    const snap: { arr: number[]; i: number; j: number; note: string }[] = [
      { arr: [...a], i: -1, j: -1, note: "Initial unsorted array (Insertion Sort trace)." },
    ];
    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;
      snap.push({ arr: [...a], i, j, note: `Pick key=${key} at index ${i}.` });
      while (j >= 0 && a[j] > key) {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = key;
      snap.push({
        arr: [...a],
        i,
        j: j + 1,
        note: `Inserted ${key} cleanly at sorted index ${j + 1}.`,
      });
    }
    return snap;
  }, []);

  const cur = frames[stepIdx];

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <span style={{ fontWeight: 700, fontSize: "0.84rem" }}>Insertion Sort Pass Trace</span>
        <div className="ci-tab-group">
          <button
            type="button"
            className="ci-btn"
            onClick={() => setStepIdx(0)}
          >
            Reset
          </button>
          <button
            type="button"
            className="ci-action-btn"
            disabled={stepIdx >= frames.length - 1}
            onClick={() => setStepIdx((s) => Math.min(frames.length - 1, s + 1))}
          >
            Next Step →
          </button>
        </div>
      </div>

      <div className="ci-bars-stage">
        {cur.arr.map((val, idx) => (
          <div key={idx} className="ci-bar-col">
            <div
              className={`ci-bar ${
                idx === cur.j ? "active" : idx <= cur.i ? "sorted" : ""
              }`}
              style={{ height: `${Math.max(24, val * 2.1)}px` }}
            >
              {val}
            </div>
            <small>[{idx}]</small>
          </div>
        ))}
      </div>
      <div className="ci-log">
        Step {stepIdx + 1}/{frames.length}: {cur.note}
      </div>
    </div>
  );
}

// 5. Interactive CPU Scheduling Gantt Simulator
const CPU_PROCS = [
  { id: "P1", at: 0, bt: 5 },
  { id: "P2", at: 0, bt: 3 },
  { id: "P3", at: 0, bt: 1 },
];

function CpuSchedulingInteractive() {
  const [algo, setAlgo] = useState<"FCFS" | "SJF" | "RR">("RR");
  const [quantum, setQuantum] = useState(2);

  const schedule = useMemo(() => {
    const blocks: { id: string; start: number; end: number }[] = [];
    if (algo === "FCFS") {
      let t = 0;
      for (const p of CPU_PROCS) {
        t = Math.max(t, p.at);
        blocks.push({ id: p.id, start: t, end: t + p.bt });
        t += p.bt;
      }
    } else if (algo === "SJF") {
      const done = new Set<string>();
      let t = 0;
      while (done.size < CPU_PROCS.length) {
        const ready = CPU_PROCS.filter((p) => !done.has(p.id) && p.at <= t);
        ready.sort((a, b) => a.bt - b.bt);
        const pick = ready[0];
        blocks.push({ id: pick.id, start: t, end: t + pick.bt });
        t += pick.bt;
        done.add(pick.id);
      }
    } else {
      const rem = Object.fromEntries(CPU_PROCS.map((p) => [p.id, p.bt]));
      const q: string[] = [];
      let t = 0,
        idx = 0;
      while (idx < CPU_PROCS.length && CPU_PROCS[idx].at <= t) q.push(CPU_PROCS[idx++].id);
      while (q.length > 0) {
        const cur = q.shift()!;
        const run = Math.min(quantum, rem[cur]);
        blocks.push({ id: cur, start: t, end: t + run });
        t += run;
        rem[cur] -= run;
        while (idx < CPU_PROCS.length && CPU_PROCS[idx].at <= t) q.push(CPU_PROCS[idx++].id);
        if (rem[cur] > 0) q.push(cur);
      }
    }
    const totalT = blocks[blocks.length - 1]?.end || 10;
    let wtSum = 0;
    for (const p of CPU_PROCS) {
      const ct = Math.max(...blocks.filter((b) => b.id === p.id).map((b) => b.end));
      wtSum += ct - p.at - p.bt;
    }
    return { blocks, totalT, avgWT: (wtSum / CPU_PROCS.length).toFixed(2) };
  }, [algo, quantum]);

  const toneById: Record<string, string> = {
    P1: "accent",
    P2: "success",
    P3: "warn",
  };

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <div className="ci-tab-group">
          {(["FCFS", "SJF", "RR"] as const).map((a) => (
            <button
              key={a}
              type="button"
              className={`ci-btn ${algo === a ? "active" : ""}`}
              onClick={() => setAlgo(a)}
            >
              {a === "RR" ? `Round Robin (q=${quantum})` : a}
            </button>
          ))}
        </div>
        {algo === "RR" && (
          <label className="ci-inline-label">
            Quantum:
            <select
              value={quantum}
              onChange={(e) => setQuantum(Number(e.target.value))}
              className="ci-select"
            >
              {[1, 2, 3, 4].map((q) => (
                <option key={q} value={q}>
                  q = {q}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="cv-gantt-track" style={{ height: "42px" }}>
        {schedule.blocks.map((b, i) => (
          <div
            key={i}
            className={`cv-gantt-seg tone-${toneById[b.id]}`}
            style={{
              left: `${(b.start / schedule.totalT) * 100}%`,
              width: `${((b.end - b.start) / schedule.totalT) * 100}%`,
            }}
          >
            <span>
              {b.id} [{b.start}-{b.end}]
            </span>
          </div>
        ))}
      </div>
      <div className="ci-log">
        Workload P1(AT=0,BT=5), P2(AT=0,BT=3), P3(AT=0,BT=1) →{" "}
        <strong>Average Waiting Time: {schedule.avgWT} ms</strong>
      </div>
    </div>
  );
}

// 6. Interactive Paging Address Translator
function PagingMmuInteractive() {
  const [logicalAddr, setLogicalAddr] = useState(8240);
  const pageSize = 4096;
  const pageTable: Record<number, number> = { 0: 5, 1: 2, 2: 9, 3: 1 };

  const pageNum = Math.floor(logicalAddr / pageSize);
  const offset = logicalAddr % pageSize;
  const frame = pageTable[pageNum];
  const physicalAddr = frame !== undefined ? frame * pageSize + offset : null;

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <label className="ci-inline-label">
          Logical Address (4 KB Pages):
          <input
            type="range"
            min={0}
            max={16383}
            step={16}
            value={logicalAddr}
            onChange={(e) => setLogicalAddr(Number(e.target.value))}
          />
          <code>{logicalAddr}</code>
        </label>
      </div>

      <div className="ci-paging-grid">
        <div className="ci-paging-box">
          <small>Page # (addr / 4096)</small>
          <strong>Page {pageNum}</strong>
        </div>
        <div className="ci-paging-box">
          <small>Offset (addr % 4096)</small>
          <strong>+{offset}</strong>
        </div>
        <div className="ci-paging-box">
          <small>Page Table Lookup</small>
          <strong>{frame !== undefined ? `Frame ${frame}` : "Page Fault!"}</strong>
        </div>
        <div className="ci-paging-box highlight">
          <small>Physical RAM Address</small>
          <strong>{physicalAddr !== null ? physicalAddr : "Swap Fetch Needed"}</strong>
        </div>
      </div>
    </div>
  );
}

// 7. Interactive SQL Joins Visualizer
function SqlJoinsInteractive() {
  const [joinType, setJoinType] = useState<"INNER" | "LEFT" | "RIGHT" | "FULL">("INNER");

  const rows = useMemo(() => {
    const emp = [
      { id: 1, name: "Rahul", did: 101 },
      { id: 2, name: "Amit", did: 102 },
      { id: 3, name: "Priya (103)", did: 103 },
    ];
    const dept = [
      { did: 101, name: "IT" },
      { did: 102, name: "HR" },
      { did: 104, name: "Finance (104)" },
    ];

    if (joinType === "INNER") {
      return [
        ["1", emp[0].name, "101", dept[0].name],
        ["2", emp[1].name, "102", dept[1].name],
      ];
    }
    if (joinType === "LEFT") {
      return [
        ["1", emp[0].name, "101", dept[0].name],
        ["2", emp[1].name, "102", dept[1].name],
        ["3", emp[2].name, "103", "NULL"],
      ];
    }
    if (joinType === "RIGHT") {
      return [
        ["1", emp[0].name, "101", dept[0].name],
        ["2", emp[1].name, "102", dept[1].name],
        ["NULL", "NULL", "104", dept[2].name],
      ];
    }
    return [
      ["1", emp[0].name, "101", dept[0].name],
      ["2", emp[1].name, "102", dept[1].name],
      ["3", emp[2].name, "103", "NULL"],
      ["NULL", "NULL", "104", dept[2].name],
    ];
  }, [joinType]);

  return (
    <div className="ci-box">
      <div className="ci-controls">
        <div className="ci-tab-group">
          {(["INNER", "LEFT", "RIGHT", "FULL"] as const).map((jt) => (
            <button
              key={jt}
              type="button"
              className={`ci-btn ${joinType === jt ? "active" : ""}`}
              onClick={() => setJoinType(jt)}
            >
              {jt} JOIN
            </button>
          ))}
        </div>
      </div>

      <div className="cv-matrix-wrap">
        <table className="cv-matrix-table">
          <thead>
            <tr>
              <th>emp_id</th>
              <th>Employee.name</th>
              <th>dept_id</th>
              <th>Department.department</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((val, j) => (
                  <td key={j} className={val === "NULL" ? "tone-warn" : "tone-success"}>
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CoreCSInteractiveWidget({ type }: { type: CoreCSInteractiveType }) {
  switch (type) {
    case "stack-queue":
      return <StackQueueInteractive />;
    case "binary-search":
      return <BinarySearchInteractive />;
    case "bfs-dfs":
      return <BfsDfsInteractive />;
    case "sorting":
      return <SortingInteractive />;
    case "cpu-scheduling":
      return <CpuSchedulingInteractive />;
    case "paging-mmu":
      return <PagingMmuInteractive />;
    case "sql-joins":
      return <SqlJoinsInteractive />;
    case "tree-traversal":
    case "tree-traversal-pre-post":
      return <TreeTraversalAnimator initialMode="pre-to-post" />;
    case "tree-traversal-build":
      return <TreeTraversalAnimator initialMode="in-to-pre" />;
    case "tree-traversal-arrows":
      return <TreeTraversalAnimator initialMode="arrow-trick" />;
  }
}
