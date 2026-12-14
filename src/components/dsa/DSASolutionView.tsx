"use client";

import { useState } from "react";
import Link from "next/link";
import type { DSAApproach, DSACodingProblem, DSAProblemSummary } from "@/types/dsa";
import FormattedText, { formatInlineText } from "@/components/FormattedText";
import CodeBlock from "@/components/CodeBlock";
import TableView from "@/components/TableView";
import DSAAlgorithmVisualizer from "@/components/dsa/DSAAlgorithmVisualizer";
import DSAExampleDiagram from "@/components/dsa/DSAExampleDiagram";
import { useBookmarks } from "@/components/BookmarkProvider";
import {
  FiArrowRight,
  FiBookmark,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiExternalLink,
} from "react-icons/fi";

interface DSASolutionViewProps {
  problem: DSACodingProblem;
  relatedProblems: DSAProblemSummary[];
}

export default function DSASolutionView({
  problem,
  relatedProblems,
}: DSASolutionViewProps) {
  const {
    isDSAProblemCompleted,
    toggleDSAProblemCompleted,
    isBookmarked,
    toggleBookmark,
  } = useBookmarks();

  const [tocOpen, setTocOpen] = useState(false);
  const [codeApproach, setCodeApproach] = useState<"optimized" | "bruteForce" | number>("optimized");
  const [language, setLanguage] = useState<"cpp" | "java">("cpp");
  const [showBrutePseudo, setShowBrutePseudo] = useState(false);
  const [openBetterPseudo, setOpenBetterPseudo] = useState<Record<number, boolean>>({});
  const [showOptimizedPseudo, setShowOptimizedPseudo] = useState(false);

  const completed = isDSAProblemCompleted(problem.id);
  const bookmarked = isBookmarked(problem.id);

  const intermediates = problem.intermediateApproaches ?? [];
  const activeCodeApproach: DSAApproach =
    codeApproach === "bruteForce"
      ? problem.bruteForce
      : typeof codeApproach === "number" && intermediates[codeApproach]
      ? intermediates[codeApproach]
      : problem.optimized;

  const activeCode = language === "cpp" ? activeCodeApproach.code.cpp : activeCodeApproach.code.java;

  const tocSections = [
    { id: "dsa-sec-1", label: "1. Problem Statement" },
    { id: "dsa-sec-2", label: "2. Intuition" },
    { id: "dsa-sec-3", label: "3. Brute Force Approach" },
    ...(intermediates.length > 0 ? [{ id: "dsa-sec-better", label: "Better Approach" }] : []),
    { id: "dsa-sec-4", label: "4. Optimized Approach" },
    { id: "dsa-sec-5", label: "5. Visual Walkthrough" },
    { id: "dsa-sec-6", label: "6. Code Implementation" },
    { id: "dsa-sec-7", label: "7. Complexity Analysis" },
    { id: "dsa-sec-8", label: "8. Key Takeaways" },
  ];

  const scrollTo = (id: string) => {
    setTocOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <article className="question-card" id={problem.id}>
      {/* Top Question Header */}
      <div className="question-header" style={{ cursor: "default" }}>
        <div className="question-number">#{problem.sequenceNumber}</div>
        <div className="question-title-area">
          <h1 className="question-title">{problem.title}</h1>
          <div className="question-meta">
            <span className={`dsa-diff-badge diff-${problem.difficulty.toLowerCase()}`}>
              {problem.difficulty}
            </span>
            <span className="ai-badge">
              {problem.moduleTitle} → {problem.topicTitle}
            </span>
            {problem.patternTags.slice(0, 2).map((tag) => (
              <span key={tag} className="dsa-pattern-chip">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="question-actions dsa-header-actions-col">
          <div className="dsa-header-primary-actions">
            <div className="editorial-toc-wrap">
              <button
                type="button"
                className="editorial-toc-btn"
                onClick={() => setTocOpen((o) => !o)}
                aria-expanded={tocOpen}
                title="Jump to section"
              >
                TOC ▾
              </button>
              {tocOpen && (
                <div className="editorial-toc-menu">
                  {tocSections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      className="editorial-toc-item"
                      onClick={() => scrollTo(sec.id)}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className={`bookmark-btn ${bookmarked ? "bookmarked" : ""}`}
              onClick={() => toggleBookmark(problem.id)}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}
              title={bookmarked ? "Remove bookmark" : "Bookmark this question"}
            >
              <FiBookmark size={16} />
            </button>
          </div>

          {(problem.source.leetcodeUrl || problem.source.gfgUrl) && (
            <div className="dsa-solve-actions dsa-solve-actions-right" aria-label="Practice platform links">
              {problem.source.leetcodeUrl && (
                <a
                  href={problem.source.leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dsa-solve-btn dsa-solve-lc"
                >
                  <span>Solve on LeetCode</span>
                  <FiExternalLink size={13} />
                </a>
              )}
              {problem.source.gfgUrl && (
                <a
                  href={problem.source.gfgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dsa-solve-btn dsa-solve-gfg"
                >
                  <span>Solve on GFG</span>
                  <FiExternalLink size={13} />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="question-answer">
        {/* 1. PROBLEM STATEMENT */}
        <section id="dsa-sec-1" className="answer-section answer-section-quick">
          <div className="answer-section-label">
            <span className="answer-section-icon">📋</span>
            1. Problem Statement
          </div>

          <div className="dsa-problem-statement-body">
            <FormattedText content={problem.statement.summary} />
          </div>

          <div className="dsa-subblock">
            <h3 className="corecs-subheading">Examples</h3>
            <div className="dsa-vertical-stack">
              {problem.statement.examples.map((ex, i) => (
                <div key={i} className="dsa-example-card dsa-depth-card">
                  <div className="dsa-example-hdr">Example {i + 1}</div>
                  <DSAExampleDiagram problem={problem} input={ex.input} />
                  <div className="dsa-vertical-stack" style={{ gap: "10px" }}>
                    <div>
                      <strong>Input:</strong>
                      <pre className="dsa-inline-pre">{ex.input}</pre>
                    </div>
                    <div>
                      <strong>Output:</strong>
                      <pre className="dsa-inline-pre">{ex.output}</pre>
                    </div>
                  </div>
                  {ex.explanation && (
                    <div className="dsa-example-expl">
                      <strong>Explanation:</strong> {formatInlineText(ex.explanation)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="dsa-io-grid" style={{ marginTop: "14px" }}>
            <div className="dsa-io-box dsa-depth-card">
              <div className="dsa-io-label">Input Format</div>
              <p>{formatInlineText(problem.statement.inputFormat)}</p>
            </div>
            <div className="dsa-io-box dsa-depth-card">
              <div className="dsa-io-label">Output Format</div>
              <p>{formatInlineText(problem.statement.outputFormat)}</p>
            </div>
          </div>

          <div className="dsa-subblock">
            <h3 className="corecs-subheading">Constraints</h3>
            <ul className="dsa-constraints-list">
              {problem.statement.constraints.map((c, idx) => (
                <li key={idx}>
                  <code>{c}</code>
                </li>
              ))}
            </ul>
            {problem.statement.starterSignatureNote && (
              <p className="dsa-subnote" style={{ marginTop: "8px" }}>
                <strong>Function Signature:</strong>{" "}
                {formatInlineText(problem.statement.starterSignatureNote)}
              </p>
            )}
          </div>
        </section>

        {/* 2. INTUITION */}
        <section id="dsa-sec-2" className="answer-section answer-section-mental">
          <div className="answer-section-label">
            <span className="answer-section-icon">💡</span>
            2. Intuition
          </div>

          <div className="dsa-vertical-stack">
            <div className="dsa-intuition-card dsa-depth-card">
              <div className="dsa-step-badge-row">
                <span className="dsa-step-num">01</span>
                <span className="dsa-intuition-label">How to Approach the Problem</span>
              </div>
              <FormattedText content={problem.optimized.intuition.thinking} />
              {problem.optimized.intuition.techniqueUsed && (
                <div className="dsa-highlight-subrow">
                  <strong>Key Technique / Data Structure:</strong>{" "}
                  {formatInlineText(problem.optimized.intuition.techniqueUsed)}
                </div>
              )}
            </div>

            <div className="dsa-intuition-card dsa-depth-card dsa-invariant-card">
              <div className="dsa-step-badge-row">
                <span className="dsa-step-num">02</span>
                <span className="dsa-intuition-label">Why This Approach Works</span>
              </div>
              <FormattedText content={problem.optimized.intuition.whyItWorks} />
              {problem.optimized.intuition.eliminatedWork && (
                <div className="dsa-highlight-subrow">
                  <strong>Repeated Work Eliminated:</strong>{" "}
                  {formatInlineText(problem.optimized.intuition.eliminatedWork)}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. BRUTE FORCE APPROACH */}
        <section id="dsa-sec-3" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">🐢</span>
            3. Brute Force Approach — <span className="dsa-approach-subtitle">{problem.bruteForce.label}</span>
          </div>

          <div className="dsa-vertical-stack">
            <div className="dsa-intuition-card dsa-depth-card">
              <div className="dsa-step-badge-row">
                <span className="dsa-complexity-chip warn">
                  Time: {problem.bruteForce.complexity.time}
                </span>
                <span className="dsa-complexity-chip">
                  Space: {problem.bruteForce.complexity.space}
                </span>
              </div>
              <FormattedText content={problem.bruteForce.intuition.coreIdea} />
              <div className="dsa-highlight-subrow">
                <strong>Limitation / Bottleneck:</strong>{" "}
                {formatInlineText(
                  problem.optimized.intuition.bruteForceBottleneck ||
                    problem.comparison.preferableReason
                )}
              </div>
            </div>

            <div className="dsa-algo-card-list">
              {problem.bruteForce.algorithm.steps.map((st, idx) => (
                <div key={idx} className="dsa-algo-card-item">
                  <span className="dsa-algo-step-pill">Step {idx + 1}</span>
                  <div className="dsa-algo-step-text">{formatInlineText(st)}</div>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                className="dsa-toggle-subcard-btn"
                onClick={() => setShowBrutePseudo((s) => !s)}
              >
                <span>
                  {showBrutePseudo ? "Hide Brute Force Pseudocode" : "Show Brute Force Pseudocode"}
                </span>
                {showBrutePseudo ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
              </button>

              {showBrutePseudo && (
                <div style={{ marginTop: "12px" }}>
                  <CodeBlock code={problem.bruteForce.algorithm.pseudocode} language="pseudocode" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BETTER APPROACH(ES) — ONLY PSEUDOCODE + EXPLANATION */}
        {intermediates.length > 0 && (
          <section id="dsa-sec-better" className="answer-section">
            <div className="answer-section-label">
              <span className="answer-section-icon">⚡</span>
              Better Approach{intermediates.length > 1 ? "es" : ""}
            </div>

            <div className="dsa-vertical-stack" style={{ gap: "20px" }}>
              {intermediates.map((mid, idx) => {
                const isOpen = !!openBetterPseudo[idx];
                return (
                  <div key={mid.id || idx} className="dsa-vertical-stack">
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-step-badge-row">
                        <span className="dsa-step-num">
                          {intermediates.length > 1 ? `B${idx + 1}` : "ALT"}
                        </span>
                        <span className="dsa-intuition-label">{mid.label}</span>
                        <span className="dsa-complexity-chip">
                          Time: {mid.complexity.time}
                        </span>
                        <span className="dsa-complexity-chip">
                          Space: {mid.complexity.space}
                        </span>
                      </div>
                      <FormattedText content={mid.intuition.coreIdea} />
                      {mid.intuition.comparisonWithBruteForce && (
                        <div className="dsa-highlight-subrow">
                          <strong>Improvement Over Brute Force:</strong>{" "}
                          {formatInlineText(mid.intuition.comparisonWithBruteForce)}
                        </div>
                      )}
                    </div>

                    {mid.algorithm.steps.length > 0 && (
                      <div className="dsa-algo-card-list">
                        {mid.algorithm.steps.map((st, sIdx) => (
                          <div key={sIdx} className="dsa-algo-card-item">
                            <span className="dsa-algo-step-pill">Step {sIdx + 1}</span>
                            <div className="dsa-algo-step-text">{formatInlineText(st)}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <button
                        type="button"
                        className="dsa-toggle-subcard-btn"
                        onClick={() =>
                          setOpenBetterPseudo((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                      >
                        <span>
                          {isOpen ? "Hide Better Pseudocode" : "Show Better Pseudocode"}
                        </span>
                        {isOpen ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                      </button>

                      {isOpen && (
                        <div style={{ marginTop: "12px" }}>
                          <CodeBlock code={mid.algorithm.pseudocode} language="pseudocode" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. OPTIMIZED APPROACH */}
        <section id="dsa-sec-4" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">🚀</span>
            4. Optimized Approach — <span className="dsa-approach-subtitle">{problem.optimized.label}</span>
          </div>

          <div className="dsa-vertical-stack">
            <div className="dsa-intuition-card dsa-depth-card">
              <div className="dsa-step-badge-row">
                <span className="dsa-complexity-chip optimal">
                  Time: {problem.optimized.complexity.time}
                </span>
                <span className="dsa-complexity-chip optimal">
                  Space: {problem.optimized.complexity.space}
                </span>
              </div>
              <FormattedText content={problem.optimized.intuition.coreIdea} />
              {problem.optimized.intuition.comparisonWithBruteForce && (
                <div className="dsa-highlight-subrow">
                  <strong>Why It Beats Brute Force:</strong>{" "}
                  {formatInlineText(problem.optimized.intuition.comparisonWithBruteForce)}
                </div>
              )}
            </div>

            <div className="dsa-subblock" style={{ marginTop: "4px" }}>
              <h3 className="corecs-subheading">Step-by-Step Algorithm</h3>
              <div className="dsa-algo-card-list">
                {problem.optimized.algorithm.steps.map((st, idx) => (
                  <div key={idx} className="dsa-algo-card-item">
                    <span className="dsa-algo-step-pill">Step {idx + 1}</span>
                    <div className="dsa-algo-step-text">{formatInlineText(st)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button
                type="button"
                className="dsa-toggle-subcard-btn"
                onClick={() => setShowOptimizedPseudo((s) => !s)}
              >
                <span>
                  {showOptimizedPseudo ? "Hide Optimized Pseudocode" : "Show Optimized Pseudocode"}
                </span>
                {showOptimizedPseudo ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
              </button>
              {showOptimizedPseudo && (
                <div style={{ marginTop: "12px" }}>
                  <CodeBlock code={problem.optimized.algorithm.pseudocode} language="pseudocode" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE VISUAL WALKTHROUGH */}
        <section id="dsa-sec-5" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">🎬</span>
            5. Interactive Visual Walkthrough
          </div>
          <DSAAlgorithmVisualizer problem={problem} />
        </section>

        {/* 6. CODE IMPLEMENTATION */}
        <section id="dsa-sec-6" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">💻</span>
            6. Code Implementation (C++ &amp; Java)
          </div>

          <div className="dsa-code-toolbar">
            <div className="dsa-code-approach-tabs" role="tablist" aria-label="Select solution approach">
              <button
                type="button"
                role="tab"
                aria-selected={codeApproach === "optimized"}
                className={`dsa-viz-mode-btn ${codeApproach === "optimized" ? "active" : ""}`}
                onClick={() => setCodeApproach("optimized")}
              >
                🚀 Optimized ({problem.optimized.complexity.time})
              </button>
              {intermediates.map((mid, idx) => (
                <button
                  key={mid.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={codeApproach === idx}
                  className={`dsa-viz-mode-btn ${codeApproach === idx ? "active" : ""}`}
                  onClick={() => setCodeApproach(idx)}
                >
                  ⚡ Better ({mid.complexity.time})
                </button>
              ))}
              <button
                type="button"
                role="tab"
                aria-selected={codeApproach === "bruteForce"}
                className={`dsa-viz-mode-btn ${codeApproach === "bruteForce" ? "active" : ""}`}
                onClick={() => setCodeApproach("bruteForce")}
              >
                🐢 Brute Force ({problem.bruteForce.complexity.time})
              </button>
            </div>

            <div
              className="dsa-lang-switch"
              role="tablist"
              aria-label="Code language selector"
            >
              <button
                type="button"
                role="tab"
                aria-selected={language === "cpp"}
                className={`dsa-lang-btn ${language === "cpp" ? "active" : ""}`}
                onClick={() => setLanguage("cpp")}
              >
                C++
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={language === "java"}
                className={`dsa-lang-btn ${language === "java" ? "active" : ""}`}
                onClick={() => setLanguage("java")}
              >
                Java
              </button>
            </div>
          </div>

          <CodeBlock code={activeCode} language={language} />

          {activeCodeApproach.code.lineByLineNotes.length > 0 && (
            <div className="dsa-code-notes">
              <div className="dsa-code-notes-title">Key Implementation Notes</div>
              <ul className="corecs-bullet-list">
                {activeCodeApproach.code.lineByLineNotes.map((note, idx) => (
                  <li key={idx}>{formatInlineText(note)}</li>
                ))}
              </ul>
              {activeCodeApproach.code.equivalenceNote && (
                <p className="dsa-subnote" style={{ marginTop: "8px" }}>
                  <strong>C++ / Java Note:</strong>{" "}
                  {formatInlineText(activeCodeApproach.code.equivalenceNote)}
                </p>
              )}
            </div>
          )}
        </section>

        {/* 7. COMPLEXITY ANALYSIS & COMPARISON */}
        <section id="dsa-sec-7" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">⏱️</span>
            7. Complexity Analysis &amp; Trade-Offs
          </div>

          <div className="corecs-complexity-grid" style={{ marginBottom: "16px" }}>
            <div className="corecs-complexity-cell dsa-depth-card">
              <div className="dsa-comp-hdr-row">
                <span className="corecs-comp-label">Optimized Time</span>
                <strong className="corecs-comp-val">{problem.optimized.complexity.time}</strong>
              </div>
              <p className="dsa-comp-desc">
                {formatInlineText(problem.optimized.complexity.timeExplanation)}
              </p>
            </div>
            <div className="corecs-complexity-cell dsa-depth-card">
              <div className="dsa-comp-hdr-row">
                <span className="corecs-comp-label">Optimized Space</span>
                <strong className="corecs-comp-val">{problem.optimized.complexity.space}</strong>
              </div>
              <p className="dsa-comp-desc">
                {formatInlineText(problem.optimized.complexity.spaceExplanation)}
              </p>
            </div>
          </div>

          <TableView
            table={{
              title: `${problem.title} — Brute Force vs Optimized`,
              headers: ["Dimension", "Brute Force", "Optimized"],
              rows: problem.comparison.rows.map((r) => [
                r.parameter,
                r.bruteForce,
                r.optimized,
              ]),
            }}
          />

          <div className="dsa-tradeoff-panel">
            <p>
              <strong>Why Optimized Wins:</strong>{" "}
              {formatInlineText(problem.comparison.preferableReason)}
            </p>
            <p style={{ marginTop: "8px" }}>
              <strong>Trade-Off Note:</strong>{" "}
              {formatInlineText(problem.comparison.tradeoffNote)}
            </p>
          </div>
        </section>

        {/* 8. KEY TAKEAWAYS */}
        <section id="dsa-sec-8" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">🎓</span>
            8. Key Takeaways &amp; Interview Insights
          </div>

          <div className="dsa-vertical-stack">
            <div className="dsa-intuition-grid">
              <div className="dsa-intuition-card dsa-depth-card">
                <div className="dsa-intuition-label">Key Concept</div>
                <FormattedText content={problem.takeaways.keyConcept} />
              </div>
              <div className="dsa-intuition-card dsa-depth-card">
                <div className="dsa-intuition-label">Algorithmic Pattern</div>
                <FormattedText content={problem.takeaways.algorithmicPattern} />
              </div>
            </div>

            <div className="corecs-pc-card pc-dis dsa-depth-card">
              <h3>Common Pitfalls to Avoid</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.commonMistakes.map((m, i) => (
                  <li key={i}>{formatInlineText(m)}</li>
                ))}
              </ul>
            </div>

            <div className="corecs-pc-card pc-use dsa-depth-card">
              <h3>Critical Edge Cases</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.edgeCases.map((e, i) => (
                  <li key={i}>{formatInlineText(e)}</li>
                ))}
              </ul>
            </div>

            <div className="corecs-pc-card pc-adv dsa-depth-card">
              <h3>Interview Follow-Ups &amp; Tips</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.interviewTips.map((tip, i) => (
                  <li key={i}>{formatInlineText(tip)}</li>
                ))}
              </ul>
            </div>
          </div>

          {relatedProblems.length > 0 && (
            <div className="dsa-subblock" style={{ marginTop: "18px" }}>
              <h3 className="corecs-subheading">Related Problems in {problem.topicTitle}</h3>
              <div className="corecs-related-grid">
                {relatedProblems.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/subjects/dsa/${rel.topicId}/${rel.id}/`}
                    className="corecs-related-card"
                  >
                    <span className="corecs-related-meta">
                      #{rel.sequenceNumber} · {rel.difficulty}
                    </span>
                    <span className="corecs-related-title">{rel.title}</span>
                    <FiArrowRight size={14} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Bottom completion bar */}
          <div className="dsa-bottom-action-bar">
            {(problem.source.leetcodeUrl || problem.source.gfgUrl) && (
              <div className="dsa-solve-actions" aria-label="Practice platform links">
                {problem.source.leetcodeUrl && (
                  <a
                    href={problem.source.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dsa-solve-btn dsa-solve-lc"
                  >
                    <span>Solve on LeetCode</span>
                    <FiExternalLink size={13} />
                  </a>
                )}
                {problem.source.gfgUrl && (
                  <a
                    href={problem.source.gfgUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dsa-solve-btn dsa-solve-gfg"
                  >
                    <span>Solve on GFG</span>
                    <FiExternalLink size={13} />
                  </a>
                )}
              </div>
            )}

            <button
              type="button"
              className={`corecs-complete-btn ${completed ? "completed" : ""}`}
              onClick={() => toggleDSAProblemCompleted(problem.id)}
            >
              <FiCheck size={15} />
              <span>{completed ? "Solved & Marked Completed" : "Mark Problem as Completed"}</span>
            </button>
          </div>
        </section>
      </div>
    </article>
  );
}
