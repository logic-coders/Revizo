"use client";

import { useState } from "react";
import Link from "next/link";
import type { DSAApproach, DSACodingProblem, DSAProblemSummary } from "@/types/dsa";
import FormattedText, { formatInlineText } from "@/components/FormattedText";
import CodeBlock from "@/components/CodeBlock";
import TableView from "@/components/TableView";
import {
  VisualDiagramPanel,
  VisualWalkthroughBlock,
} from "@/components/core-cs/CoreCSVisualRenderer";
import { useBookmarks } from "@/components/BookmarkProvider";
import {
  FiArrowRight,
  FiBookmark,
  FiCheck,
  FiExternalLink,
} from "react-icons/fi";

interface DSASolutionViewProps {
  problem: DSACodingProblem;
  relatedProblems: DSAProblemSummary[];
}

function ApproachBlock({
  sectionId,
  sectionNum,
  title,
  icon,
  approach,
  isOptimized = false,
}: {
  sectionId: string;
  sectionNum: string;
  title: string;
  icon: string;
  approach: DSAApproach;
  isOptimized?: boolean;
}) {
  const [language, setLanguage] = useState<"cpp" | "java">("cpp");

  const activeCode = language === "cpp" ? approach.code.cpp : approach.code.java;
  const codeLang = language === "cpp" ? "cpp" : "java";

  return (
    <section id={sectionId} className="answer-section dsa-approach-section">
      <div className="answer-section-label">
        <span className="answer-section-icon">{icon}</span>
        {sectionNum}: {title} — <span className="dsa-approach-subtitle">{approach.label}</span>
      </div>

      {/* A. Intuition */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">
          {isOptimized ? "A. Optimization Intuition" : "A. Intuition"}
        </h3>
        <div className="dsa-intuition-grid">
          <div className="dsa-intuition-card">
            <div className="dsa-intuition-label">
              {isOptimized ? "Why Brute Force Is Inefficient" : "How to Think From Scratch"}
            </div>
            <FormattedText
              content={
                isOptimized && approach.intuition.bruteForceBottleneck
                  ? approach.intuition.bruteForceBottleneck
                  : approach.intuition.thinking
              }
            />
          </div>

          <div className="dsa-intuition-card">
            <div className="dsa-intuition-label">
              {isOptimized ? "Eliminated Work & Core Technique" : "Simplest Working Strategy"}
            </div>
            <FormattedText content={approach.intuition.coreIdea} />
            {isOptimized && approach.intuition.eliminatedWork && (
              <p className="dsa-subnote">
                <strong>Eliminated work:</strong> {formatInlineText(approach.intuition.eliminatedWork)}
              </p>
            )}
            {isOptimized && approach.intuition.techniqueUsed && (
              <p className="dsa-subnote">
                <strong>Technique / Data Structure:</strong>{" "}
                {formatInlineText(approach.intuition.techniqueUsed)}
              </p>
            )}
          </div>
        </div>

        <div className="corecs-definition-callout" style={{ marginTop: "12px" }}>
          <strong>Why this approach works: </strong>
          {formatInlineText(approach.intuition.whyItWorks)}
          {isOptimized && approach.intuition.comparisonWithBruteForce && (
            <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px solid var(--border-secondary)" }}>
              <strong>Comparison vs Brute Force: </strong>
              {formatInlineText(approach.intuition.comparisonWithBruteForce)}
            </div>
          )}
        </div>
      </div>

      {/* B. Visual Explanation */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">B. Visual Explanation (Exact Example Trace)</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <VisualDiagramPanel visual={approach.visual} />
          <VisualWalkthroughBlock visual={approach.visual} />
        </div>
      </div>

      {/* C. Algorithm & Pseudocode */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">C. Algorithm &amp; Pseudocode</h3>
        <ol className="dsa-algo-steps">
          {approach.algorithm.steps.map((st, idx) => (
            <li key={idx}>{formatInlineText(st)}</li>
          ))}
        </ol>
        <div style={{ marginTop: "12px" }}>
          <CodeBlock code={approach.algorithm.pseudocode} language="bash" />
        </div>
      </div>

      {/* D. Independent Language-Switched Implementation */}
      <div className="dsa-subblock">
        <div className="dsa-code-hdr-row">
          <h3 className="corecs-subheading" style={{ margin: 0 }}>
            D. Code Implementation (C++17 &amp; Java)
          </h3>

          <div
            className="dsa-lang-switch"
            role="tablist"
            aria-label={`${title} language selector`}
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

        <CodeBlock code={activeCode} language={codeLang} />

        {approach.code.lineByLineNotes.length > 0 && (
          <div className="dsa-code-notes">
            <div className="dsa-code-notes-title">Key Implementation Details &amp; Edge Handling</div>
            <ul className="corecs-bullet-list">
              {approach.code.lineByLineNotes.map((note, idx) => (
                <li key={idx}>{formatInlineText(note)}</li>
              ))}
            </ul>
            {approach.code.equivalenceNote && (
              <p className="dsa-subnote" style={{ marginTop: "8px" }}>
                <strong>C++ / Java Equivalence:</strong>{" "}
                {formatInlineText(approach.code.equivalenceNote)}
              </p>
            )}
          </div>
        )}
      </div>

      {/* E. Complexity Analysis */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">E. Complexity Analysis</h3>
        <div className="corecs-complexity-grid">
          <div className="corecs-complexity-cell">
            <span className="corecs-comp-label">Time Complexity</span>
            <strong className="corecs-comp-val">{approach.complexity.time}</strong>
            <p className="dsa-comp-desc">{formatInlineText(approach.complexity.timeExplanation)}</p>
          </div>
          <div className="corecs-complexity-cell">
            <span className="corecs-comp-label">Space Complexity</span>
            <strong className="corecs-comp-val">{approach.complexity.space}</strong>
            <p className="dsa-comp-desc">{formatInlineText(approach.complexity.spaceExplanation)}</p>
          </div>
        </div>
      </div>
    </section>
  );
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

  const completed = isDSAProblemCompleted(problem.id);
  const bookmarked = isBookmarked(problem.id);

  const tocSections = [
    { id: "dsa-sec-1", label: "1. Problem Statement" },
    { id: "dsa-sec-2", label: "2. Brute Force Approach" },
    ...(problem.intermediateApproaches && problem.intermediateApproaches.length > 0
      ? [{ id: "dsa-sec-mid", label: "Better Approach(es)" }]
      : []),
    { id: "dsa-sec-3", label: "3. Optimized Approach" },
    { id: "dsa-sec-4", label: "4. Approach Comparison" },
    { id: "dsa-sec-5", label: "5. Final Takeaways" },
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
          </div>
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
        </div>

        <div className="question-actions">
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
            className={`revise-btn ${completed ? "revised" : ""}`}
            onClick={() => toggleDSAProblemCompleted(problem.id)}
          >
            {completed ? "✓ Completed" : "Mark Completed"}
          </button>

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
      </div>

      {/* Exact 5-Section Body */}
      <div className="question-answer">
        {/* SECTION 1: PROBLEM STATEMENT */}
        <section id="dsa-sec-1" className="answer-section answer-section-quick">
          <div className="answer-section-label">
            <span className="answer-section-icon">📋</span>
            Section 1: Problem Statement
          </div>

          <div className="dsa-problem-statement-body">
            <FormattedText content={problem.statement.summary} />
          </div>

          <div className="dsa-io-grid">
            <div className="dsa-io-box">
              <div className="dsa-io-label">Input Format</div>
              <p>{formatInlineText(problem.statement.inputFormat)}</p>
            </div>
            <div className="dsa-io-box">
              <div className="dsa-io-label">Output Format</div>
              <p>{formatInlineText(problem.statement.outputFormat)}</p>
            </div>
          </div>

          <div className="dsa-subblock">
            <h3 className="corecs-subheading">Sample Examples</h3>
            <div className="dsa-examples-list">
              {problem.statement.examples.map((ex, i) => (
                <div key={i} className="dsa-example-card">
                  <div className="dsa-example-hdr">Example {i + 1}</div>
                  <div className="dsa-example-io">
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
                <strong>Platform Function Signature:</strong>{" "}
                {formatInlineText(problem.statement.starterSignatureNote)}
              </p>
            )}
          </div>
        </section>

        {/* SECTION 2: BRUTE FORCE APPROACH */}
        <ApproachBlock
          sectionId="dsa-sec-2"
          sectionNum="Section 2"
          title="Brute Force Approach"
          icon="🐢"
          approach={problem.bruteForce}
        />

        {/* OPTIONAL INTERMEDIATE APPROACHES */}
        {problem.intermediateApproaches?.map((mid, idx) => (
          <ApproachBlock
            key={mid.id || idx}
            sectionId={idx === 0 ? "dsa-sec-mid" : `dsa-sec-mid-${idx}`}
            sectionNum={`Better Approach ${problem.intermediateApproaches!.length > 1 ? idx + 1 : ""}`.trim()}
            title="Intermediate Optimization"
            icon="⚡"
            approach={mid}
            isOptimized
          />
        ))}

        {/* SECTION 3: OPTIMIZED APPROACH */}
        <ApproachBlock
          sectionId="dsa-sec-3"
          sectionNum="Section 3"
          title="Optimized Approach"
          icon="🚀"
          approach={problem.optimized}
          isOptimized
        />

        {/* SECTION 4: APPROACH COMPARISON */}
        <section id="dsa-sec-4" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">⚖️</span>
            Section 4: Approach Comparison
          </div>

          <TableView
            table={{
              title: `${problem.title} — Brute Force vs Optimized`,
              headers: ["Parameter", "Brute Force", "Optimized"],
              rows: problem.comparison.rows.map((r) => [
                r.parameter,
                r.bruteForce,
                r.optimized,
              ]),
            }}
          />

          <div className="dsa-tradeoff-panel">
            <p>
              <strong>Why Optimized Is Preferable:</strong>{" "}
              {formatInlineText(problem.comparison.preferableReason)}
            </p>
            <p style={{ marginTop: "8px" }}>
              <strong>Trade-Off Analysis:</strong>{" "}
              {formatInlineText(problem.comparison.tradeoffNote)}
            </p>
          </div>
        </section>

        {/* SECTION 5: FINAL TAKEAWAYS */}
        <section id="dsa-sec-5" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">🎓</span>
            Section 5: Final Takeaways
          </div>

          <div className="dsa-intuition-grid">
            <div className="dsa-intuition-card">
              <div className="dsa-intuition-label">Key Concept Learned</div>
              <FormattedText content={problem.takeaways.keyConcept} />
            </div>
            <div className="dsa-intuition-card">
              <div className="dsa-intuition-label">Algorithmic Pattern</div>
              <FormattedText content={problem.takeaways.algorithmicPattern} />
            </div>
          </div>

          <div className="dsa-takeaways-grid">
            <div className="corecs-pc-card pc-dis">
              <h3>Common Mistakes</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.commonMistakes.map((m, i) => (
                  <li key={i}>{formatInlineText(m)}</li>
                ))}
              </ul>
            </div>

            <div className="corecs-pc-card pc-use">
              <h3>Important Edge Cases</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.edgeCases.map((e, i) => (
                  <li key={i}>{formatInlineText(e)}</li>
                ))}
              </ul>
            </div>

            <div className="corecs-pc-card pc-adv">
              <h3>Interview Tips</h3>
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
