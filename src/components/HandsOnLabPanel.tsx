"use client";

import React, { useEffect, useMemo, useState } from "react";
import { HandsOnLab } from "@/types";
import CodeBlock from "@/components/CodeBlock";
import { formatInlineText } from "@/components/FormattedText";

interface HandsOnLabPanelProps {
  lab: HandsOnLab;
  labKey: string;
}

const MODE_META: Record<HandsOnLab["mode"], { label: string; icon: string }> = {
  "code-challenge": { label: "Hands-On Coding", icon: "🛠️" },
  "sql-query": { label: "SQL Lab", icon: "🗄️" },
  "debug-incident": { label: "Debug Incident", icon: "🐛" },
  "architecture-drill": { label: "Design Drill", icon: "🏗️" },
  "prompt-lab": { label: "AI / Prompt Lab", icon: "🧪" },
  "cli-lab": { label: "CLI / Ops Lab", icon: "💻" },
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function HandsOnLabPanel({ lab, labKey }: HandsOnLabPanelProps) {
  const storageDraftKey = `revizo:holab:draft:${labKey}`;
  const storageTasksKey = `revizo:holab:tasks:${labKey}`;

  const [draft, setDraft] = useState(lab.starterCode);
  const [checkedTasks, setCheckedTasks] = useState<number[]>([]);
  const [hintsOpen, setHintsOpen] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [evaluated, setEvaluated] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Hydrate saved learner draft & checked tasks safely after mount (keyed by labKey in parent)
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const savedDraft = safeRead<string | null>(storageDraftKey, null);
      const savedTasks = safeRead<number[]>(storageTasksKey, []);
      if (savedDraft !== null) setDraft(savedDraft);
      if (Array.isArray(savedTasks) && savedTasks.length > 0) setCheckedTasks(savedTasks);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [storageDraftKey, storageTasksKey]);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    try {
      window.localStorage.setItem(storageDraftKey, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleTask = (idx: number) => {
    setCheckedTasks((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      try {
        window.localStorage.setItem(storageTasksKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const resetDraft = () => {
    setDraft(lab.starterCode);
    setEvaluated(false);
    try {
      window.localStorage.removeItem(storageDraftKey);
    } catch {
      // Ignore
    }
  };

  const checkResults = useMemo(() => {
    return lab.checks.map((c) => {
      let ok = true;
      try {
        if (c.pattern) ok = new RegExp(c.pattern, "i").test(draft);
        if (ok && c.forbidPattern) ok = !new RegExp(c.forbidPattern, "i").test(draft);
      } catch {
        ok = true;
      }
      return { label: c.label, ok };
    });
  }, [lab.checks, draft]);

  const passedCount = checkResults.filter((r) => r.ok).length;
  const meta = MODE_META[lab.mode] || MODE_META["code-challenge"];

  const copyRunCmd = async () => {
    if (!lab.runLocally) return;
    try {
      await navigator.clipboard.writeText(lab.runLocally);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section className="holab-card" aria-label="Hands-On Topic Practice">
      <div className="holab-head">
        <div>
          <div className="holab-eyebrow">
            <span className="holab-mode-badge">
              {meta.icon} {meta.label}
            </span>
            <span className={`holab-diff diff-${lab.difficulty.toLowerCase()}`}>
              {lab.difficulty}
            </span>
            <span className="holab-time">~{lab.estimatedMins} min hands-on</span>
          </div>
          <h2 className="holab-title">{lab.title}</h2>
        </div>
        <span className="holab-tasks-chip">
          {checkedTasks.length}/{lab.tasks.length} steps checked
        </span>
      </div>

      <div className="holab-scenario">{formatInlineText(lab.scenario)}</div>

      {/* Checkable Requirements */}
      {lab.tasks.length > 0 && (
        <div className="holab-tasks">
          <div className="holab-sublabel">Try It Checklist</div>
          {lab.tasks.map((task, idx) => {
            const done = checkedTasks.includes(idx);
            return (
              <label key={idx} className={`holab-task-row ${done ? "done" : ""}`}>
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleTask(idx)}
                />
                <span>{formatInlineText(task)}</span>
              </label>
            );
          })}
        </div>
      )}

      {/* Editable Browser Scratchpad */}
      <div className="holab-editor-wrap">
        <div className="holab-editor-bar">
          <span className="holab-lang-pill">{lab.language.toUpperCase()}</span>
          <span className="holab-autosave-note">Draft auto-saved locally in browser</span>
          <button type="button" className="holab-mini-btn" onClick={resetDraft}>
            Reset Starter
          </button>
        </div>
        <textarea
          className="holab-textarea"
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          spellCheck={false}
          rows={Math.min(18, Math.max(7, draft.split("\n").length + 2))}
          aria-label="Hands-on practice editor"
        />
      </div>

      {/* Action Bar */}
      <div className="holab-actions">
        <button
          type="button"
          className="holab-btn primary"
          onClick={() => setEvaluated(true)}
        >
          ✓ Check My Attempt
        </button>
        {hintsOpen < lab.hints.length && (
          <button
            type="button"
            className="holab-btn"
            onClick={() => setHintsOpen((h) => Math.min(lab.hints.length, h + 1))}
          >
            💡 Reveal Hint {hintsOpen + 1}/{lab.hints.length}
          </button>
        )}
        <button
          type="button"
          className="holab-btn"
          onClick={() => setShowSolution((s) => !s)}
        >
          {showSolution ? "Hide Reference Solution" : "👁️ Reveal Reference Solution"}
        </button>
      </div>

      {/* Pattern & Requirement Check Results */}
      {evaluated && (
        <div className="holab-results">
          <div className="holab-results-head">
            <strong>
              Pattern &amp; Requirement Check: {passedCount}/{checkResults.length} passed
            </strong>
            <span className="holab-honest-note">
              Static client-side check — run locally below for full compiler/runtime verification
            </span>
          </div>
          <ul>
            {checkResults.map((r, i) => (
              <li key={i} className={r.ok ? "ok" : "fail"}>
                <span>{r.ok ? "✓" : "✗"}</span>
                <span>{formatInlineText(r.label)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Progressive Hints */}
      {hintsOpen > 0 && (
        <div className="holab-hints">
          <div className="holab-sublabel">Hints Revealed ({hintsOpen}/{lab.hints.length})</div>
          <ol>
            {lab.hints.slice(0, hintsOpen).map((h, i) => (
              <li key={i}>{formatInlineText(h)}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Reference Solution */}
      {showSolution && (
        <div className="holab-solution">
          <div className="holab-sublabel">Reference Solution</div>
          <CodeBlock code={lab.solutionCode} language={lab.language} />
          <div className="holab-sol-expl">{formatInlineText(lab.solutionExplanation)}</div>
          {lab.expectedOutput && (
            <div className="holab-output-box">
              <div className="holab-sublabel" style={{ marginBottom: 4 }}>Expected Output / Result</div>
              <pre>{lab.expectedOutput}</pre>
            </div>
          )}
        </div>
      )}

      {/* Run Locally Command */}
      {lab.runLocally && (
        <div className="holab-run-local">
          <span className="holab-run-label">Run Locally:</span>
          <code>{lab.runLocally}</code>
          <button type="button" className="holab-mini-btn" onClick={copyRunCmd}>
            {copiedCmd ? "Copied ✓" : "Copy"}
          </button>
        </div>
      )}
    </section>
  );
}
