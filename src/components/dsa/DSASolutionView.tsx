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

      {/* A. Intuition — Extended Vertically for Interview Clarity */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">
          {isOptimized ? "A. Optimization Intuition & Interview Breakdown" : "A. Intuition & First-Principles Thinking"}
        </h3>
        <div className="dsa-vertical-stack">
          <div className="dsa-intuition-card dsa-depth-card">
            <div className="dsa-step-badge-row">
              <span className="dsa-step-num">01</span>
              <span className="dsa-intuition-label">
                {isOptimized ? "Why Brute Force Hits a Bottleneck" : "How to Think About the Problem"}
              </span>
            </div>
            <FormattedText
              content={
                isOptimized && approach.intuition.bruteForceBottleneck
                  ? approach.intuition.bruteForceBottleneck
                  : approach.intuition.thinking
              }
            />
          </div>

          {isOptimized && approach.intuition.bruteForceBottleneck && approach.intuition.thinking && (
            <div className="dsa-intuition-card dsa-depth-card">
              <div className="dsa-step-badge-row">
                <span className="dsa-step-num">02</span>
                <span className="dsa-intuition-label">Key Algorithmic Observation</span>
              </div>
              <FormattedText content={approach.intuition.thinking} />
            </div>
          )}

          <div className="dsa-intuition-card dsa-depth-card">
            <div className="dsa-step-badge-row">
              <span className="dsa-step-num">
                {isOptimized && approach.intuition.bruteForceBottleneck && approach.intuition.thinking ? "03" : "02"}
              </span>
              <span className="dsa-intuition-label">
                {isOptimized ? "Core Optimized Strategy & Technique" : "Simplest Working Strategy"}
              </span>
            </div>
            <FormattedText content={approach.intuition.coreIdea} />
            {isOptimized && approach.intuition.eliminatedWork && (
              <div className="dsa-highlight-subrow">
                <strong>Eliminated Repeated Work:</strong>{" "}
                {formatInlineText(approach.intuition.eliminatedWork)}
              </div>
            )}
            {isOptimized && approach.intuition.techniqueUsed && (
              <div className="dsa-highlight-subrow">
                <strong>Pattern / Data Structure Used:</strong>{" "}
                {formatInlineText(approach.intuition.techniqueUsed)}
              </div>
            )}
          </div>

          <div className="dsa-intuition-card dsa-depth-card dsa-invariant-card">
            <div className="dsa-step-badge-row">
              <span className="dsa-step-num">
                {isOptimized && approach.intuition.bruteForceBottleneck && approach.intuition.thinking ? "04" : "03"}
              </span>
              <span className="dsa-intuition-label">Correctness Proof &amp; Loop Invariant</span>
            </div>
            <FormattedText content={approach.intuition.whyItWorks} />
            {isOptimized && approach.intuition.comparisonWithBruteForce && (
              <div className="dsa-highlight-subrow">
                <strong>Improvement Over Brute Force:</strong>{" "}
                {formatInlineText(approach.intuition.comparisonWithBruteForce)}
              </div>
            )}
          </div>

          <div className="dsa-interview-cue-card">
            <div className="dsa-interview-cue-hdr">
              How to Explain This in an Interview ({approach.complexity.time} Time · {approach.complexity.space} Space)
            </div>
            <p className="dsa-interview-cue-body">
              {isOptimized ? (
                <>
                  &ldquo;Rather than stopping at the {approach.intuition.bruteForceBottleneck ? "slower baseline" : "brute force"},{" "}
                  we use <strong>{approach.intuition.techniqueUsed || approach.label}</strong>:{" "}
                  {formatInlineText(approach.intuition.coreIdea)} This guarantees correctness because{" "}
                  {formatInlineText(approach.intuition.whyItWorks)} Overall complexity drops to{" "}
                  <code>{approach.complexity.time}</code> time and <code>{approach.complexity.space}</code> space.&rdquo;
                </>
              ) : (
                <>
                  &ldquo;Before optimizing, let&apos;s establish a reliable baseline ({approach.label}):{" "}
                  {formatInlineText(approach.intuition.coreIdea)} This is guaranteed to be correct because{" "}
                  {formatInlineText(approach.intuition.whyItWorks)} Its complexity is{" "}
                  <code>{approach.complexity.time}</code> time and <code>{approach.complexity.space}</code> space.&rdquo;
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* B. Visual Explanation */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">B. Visual Explanation &amp; Dry Run Walkthrough</h3>
        <div className="dsa-vertical-stack">
          <VisualDiagramPanel visual={approach.visual} />
          <VisualWalkthroughBlock visual={approach.visual} />
        </div>
      </div>

      {/* C. Algorithm & Pseudocode */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">C. Step-by-Step Algorithm &amp; Pseudocode</h3>
        <div className="dsa-algo-card-list">
          {approach.algorithm.steps.map((st, idx) => (
            <div key={idx} className="dsa-algo-card-item">
              <span className="dsa-algo-step-pill">Step {idx + 1}</span>
              <div className="dsa-algo-step-text">{formatInlineText(st)}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "14px" }}>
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

      {/* E. Complexity Analysis — Vertical Breakdown */}
      <div className="dsa-subblock">
        <h3 className="corecs-subheading">E. Complexity Analysis &amp; Derivation</h3>
        <div className="dsa-vertical-stack">
          <div className="corecs-complexity-cell dsa-depth-card">
            <div className="dsa-comp-hdr-row">
              <span className="corecs-comp-label">Time Complexity</span>
              <strong className="corecs-comp-val">{approach.complexity.time}</strong>
            </div>
            <p className="dsa-comp-desc">{formatInlineText(approach.complexity.timeExplanation)}</p>
          </div>
          <div className="corecs-complexity-cell dsa-depth-card">
            <div className="dsa-comp-hdr-row">
              <span className="corecs-comp-label">Space Complexity</span>
              <strong className="corecs-comp-val">{approach.complexity.space}</strong>
            </div>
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

          <div className="dsa-vertical-stack" style={{ marginTop: "14px" }}>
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
            <h3 className="corecs-subheading">Sample Examples &amp; Traces</h3>
            <div className="dsa-vertical-stack">
              {problem.statement.examples.map((ex, i) => (
                <div key={i} className="dsa-example-card dsa-depth-card">
                  <div className="dsa-example-hdr">Example {i + 1}</div>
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
                      <strong>Walkthrough Explanation:</strong> {formatInlineText(ex.explanation)}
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

          <div className="dsa-vertical-stack">
            <div className="dsa-intuition-card dsa-depth-card">
              <div className="dsa-intuition-label">Key Concept Learned</div>
              <FormattedText content={problem.takeaways.keyConcept} />
            </div>

            <div className="dsa-intuition-card dsa-depth-card">
              <div className="dsa-intuition-label">Core Algorithmic Pattern</div>
              <FormattedText content={problem.takeaways.algorithmicPattern} />
            </div>

            <div className="dsa-interview-cue-card">
              <div className="dsa-interview-cue-hdr">
                60-Second Interview Summary Script (Start → Optimize → Prove)
              </div>
              <div className="dsa-vertical-stack" style={{ gap: "8px", marginTop: "8px" }}>
                <div className="dsa-script-line">
                  <span className="dsa-algo-step-pill">1. Baseline</span>
                  <span>
                    Start with <strong>{problem.bruteForce.label}</strong> (
                    <code>{problem.bruteForce.complexity.time}</code> time,{" "}
                    <code>{problem.bruteForce.complexity.space}</code> space):{" "}
                    {formatInlineText(problem.bruteForce.intuition.coreIdea)}
                  </span>
                </div>
                <div className="dsa-script-line">
                  <span className="dsa-algo-step-pill">2. Bottleneck</span>
                  <span>
                    {formatInlineText(
                      problem.optimized.intuition.bruteForceBottleneck ||
                        problem.comparison.preferableReason
                    )}
                  </span>
                </div>
                <div className="dsa-script-line">
                  <span className="dsa-algo-step-pill">3. Optimal</span>
                  <span>
                    Upgrade to <strong>{problem.optimized.label}</strong> (
                    <code>{problem.optimized.complexity.time}</code> time,{" "}
                    <code>{problem.optimized.complexity.space}</code> space):{" "}
                    {formatInlineText(problem.optimized.intuition.coreIdea)}
                  </span>
                </div>
              </div>
            </div>

            <div className="corecs-pc-card pc-dis dsa-depth-card">
              <h3>Common Pitfalls &amp; Mistakes to Avoid</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.commonMistakes.map((m, i) => (
                  <li key={i}>{formatInlineText(m)}</li>
                ))}
              </ul>
            </div>

            <div className="corecs-pc-card pc-use dsa-depth-card">
              <h3>Critical Edge Cases to Verify</h3>
              <ul className="corecs-bullet-list">
                {problem.takeaways.edgeCases.map((e, i) => (
                  <li key={i}>{formatInlineText(e)}</li>
                ))}
              </ul>
            </div>

            <div className="corecs-pc-card pc-adv dsa-depth-card">
              <h3>Interview Follow-Ups &amp; Delivery Tips</h3>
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
