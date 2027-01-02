"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CoreCSConcept,
  CoreCSConceptLink,
  CoreCSRevisionQuestion,
} from "@/types/core-cs";
import FormattedText, { formatInlineText, renderFormulaSegment } from "@/components/FormattedText";
import CodeBlock from "@/components/CodeBlock";
import TableView from "@/components/TableView";
import { VisualDiagramPanel, VisualWalkthroughBlock } from "./CoreCSVisualRenderer";
import CoreCSInteractiveWidget from "./CoreCSInteractiveWidget";
import { useBookmarks } from "@/components/BookmarkProvider";
import { getSebiMetaForConcept } from "@/data/core-cs/sebi-unified-syllabus";
import {
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";

interface CoreCSConceptViewProps {
  concept: CoreCSConcept;
  conceptNumber: number;
  relatedConcepts?: CoreCSConceptLink[];
}

function QuickRevisionCard({
  item,
  index,
  keyTrap,
  conceptCompleted,
  onMarkCompleted,
  onAnswered,
  onReset,
}: {
  item: CoreCSRevisionQuestion;
  index: number;
  keyTrap?: string;
  conceptCompleted: boolean;
  onMarkCompleted: () => void;
  onAnswered?: (isCorrect: boolean) => void;
  onReset?: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const isMcq = Array.isArray(item.options) && item.options.length > 0 && typeof item.correctOptionIndex === "number";
  const isAnswered = isMcq && selectedIdx !== null;
  const isCorrect = isAnswered && selectedIdx === item.correctOptionIndex;

  return (
    <div className="corecs-qr-card">
      <div className="corecs-qr-top">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}>
          <span className="corecs-qr-num">Question {index + 1}</span>
          {item.subtopic && (
            <span className="corecs-syllabus-chip">{item.subtopic}</span>
          )}
          {item.difficulty && (
            <span className={`corecs-qr-diff diff-${item.difficulty.toLowerCase()}`}>
              {item.difficulty}
            </span>
          )}
          {item.sourceLabel && (
            <span className="corecs-source-badge">{item.sourceLabel}</span>
          )}
        </div>
        <span className="corecs-qr-type-badge">{item.type}</span>
      </div>

      <div className="corecs-qr-question">{formatInlineText(item.question)}</div>

      {item.codeSnippet && (
        <div style={{ marginTop: "12px" }}>
          <CodeBlock
            code={item.codeSnippet.code}
            language={item.codeSnippet.language}
          />
        </div>
      )}

      {isMcq && (
        <div className="corecs-mcq-options" role="radiogroup" aria-label={`Options for Question ${index + 1}`}>
          {item.options!.map((opt, oIdx) => {
            const letter = String.fromCharCode(65 + oIdx);
            const showState = isAnswered || revealed;
            const isRight = oIdx === item.correctOptionIndex;
            const isPicked = oIdx === selectedIdx;
            const stateClass = showState
              ? isRight
                ? "correct"
                : isPicked
                ? "wrong"
                : "dim"
              : isPicked
              ? "picked"
              : "";
            return (
              <button
                key={oIdx}
                type="button"
                className={`corecs-mcq-opt ${stateClass}`}
                onClick={() => {
                  setSelectedIdx(oIdx);
                  setRevealed(true);
                  if (onAnswered) onAnswered(oIdx === item.correctOptionIndex);
                }}
              >
                <span className="corecs-mcq-letter">{letter}</span>
                <span className="corecs-mcq-text">{formatInlineText(opt)}</span>
                {showState && isRight && <span className="corecs-mcq-mark">✓</span>}
                {showState && isPicked && !isRight && <span className="corecs-mcq-mark">✗</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="corecs-qr-actions">
        <button
          type="button"
          className="corecs-qr-toggle-btn"
          onClick={() => setRevealed((v) => !v)}
          aria-expanded={revealed}
        >
          {revealed ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
          <span>{revealed ? "Hide Answer & Explanation" : "Reveal Answer & Explanation"}</span>
        </button>

        {isAnswered && (
          <button
            type="button"
            className="corecs-qr-toggle-btn"
            onClick={() => {
              setSelectedIdx(null);
              setRevealed(false);
              if (onReset) onReset();
            }}
          >
            Try Again
          </button>
        )}

        {revealed && !conceptCompleted && (
          <button
            type="button"
            className="corecs-qr-done-btn"
            onClick={onMarkCompleted}
          >
            <FiCheck size={14} />
            <span>Got It · Mark Learned</span>
          </button>
        )}
      </div>

      {revealed && (
        <div className={`corecs-qr-answer-box ${isAnswered ? (isCorrect ? "is-correct" : "is-wrong") : ""}`}>
          <div className="corecs-qr-answer-label">
            {isAnswered ? (isCorrect ? "Correct! " : "Not quite — ") : ""}Correct Answer
          </div>
          <div className="corecs-qr-answer-text">{formatInlineText(item.answer)}</div>
          <div className="corecs-qr-expl-label">Detailed Explanation</div>
          <FormattedText content={item.explanation} className="corecs-qr-expl-body" />
          {keyTrap && (
            <div className="corecs-study-trap" style={{ marginTop: "10px" }}>
              <strong>Exam Trap:</strong> {formatInlineText(keyTrap)}
            </div>
          )}
          {isMcq && item.optionExplanations && item.optionExplanations.length > 0 && (
            <div className="corecs-mcq-breakdown">
              <div className="corecs-qr-expl-label" style={{ marginTop: "10px" }}>Option-by-Option Breakdown</div>
              <ul>
                {item.optionExplanations.map((exp, eIdx) => (
                  <li key={eIdx} className={eIdx === item.correctOptionIndex ? "opt-ok" : "opt-no"}>
                    <strong>{String.fromCharCode(65 + eIdx)}:</strong> {formatInlineText(exp)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CoreCSConceptView({
  concept,
  conceptNumber,
  relatedConcepts = [],
}: CoreCSConceptViewProps) {
  const { isConceptCompleted, toggleConceptCompleted } = useBookmarks();
  const completed = isConceptCompleted(concept.id);
  const sebiMeta = getSebiMetaForConcept(concept.id);
  const [tocOpen, setTocOpen] = useState(false);
  const [quizResults, setQuizResults] = useState<Record<string, boolean>>({});

  // Merge original quickRevision + any extra studyUnits MCQs (deduped by ID, no 10-question cap)
  const combinedQuestions: { item: CoreCSRevisionQuestion; keyTrap?: string }[] = [];
  const seenQIds = new Set<string>();
  for (const q of concept.quickRevision) {
    if (seenQIds.has(q.id)) continue;
    seenQIds.add(q.id);
    combinedQuestions.push({ item: q });
  }
  for (const u of concept.studyUnits ?? []) {
    if (seenQIds.has(u.mcq.id)) continue;
    seenQIds.add(u.mcq.id);
    combinedQuestions.push({
      item: u.mcq.subtopic ? u.mcq : { ...u.mcq, subtopic: u.title },
      keyTrap: u.keyTrap,
    });
  }

  const answeredCount = Object.keys(quizResults).length;
  const correctCount = Object.values(quizResults).filter(Boolean).length;

  const hasCodeOrSandbox =
    Boolean(concept.interactiveType) ||
    Boolean(concept.examples && concept.examples.some((ex) => ex.code || ex.description));
  const expectedOutputText =
    concept.workedExample?.expectedOutcome ||
    concept.examples?.find((e) => e.output)?.output ||
    "";

  const tocSections = [
    { id: "cs-sec-2", label: "2. Simple Definition" },
    { id: "cs-sec-3", label: "3. Why Required" },
    { id: "cs-sec-4", label: "4. Internal Working" },
    ...(concept.formulas && concept.formulas.length > 0
      ? [{ id: "cs-sec-formulas", label: `Key Formulas (${concept.formulas.length})` }]
      : []),
    { id: "cs-sec-5", label: "5. Practical Example" },
    { id: "cs-sec-6", label: "6. Visual Diagram" },
    { id: "cs-sec-7", label: "7. Step-by-Step Walkthrough" },
    ...(hasCodeOrSandbox ? [{ id: "cs-sec-8", label: "8. Code / Formula & Sandbox" }] : []),
    ...(expectedOutputText ? [{ id: "cs-sec-9", label: "9. Expected Output / Result" }] : []),
    ...(concept.complexity ? [{ id: "cs-sec-10", label: "10. Time & Space Complexity" }] : []),
    ...(concept.prosCons ? [{ id: "cs-sec-11", label: "11. Advantages, Limits & Uses" }] : []),
    ...(concept.comparisonTable || relatedConcepts.length > 0
      ? [{ id: "cs-sec-12", label: "12. Related Concepts & Comparison" }]
      : []),
    ...(concept.examPoints && concept.examPoints.length > 0
      ? [{ id: "cs-sec-13", label: "13. Important Exam Points" }]
      : []),
    { id: "cs-sec-14", label: `14. Quick Revision & MCQs (${combinedQuestions.length})` },
  ];

  const scrollTo = (id: string) => {
    setTocOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <article className="question-card" id={concept.id}>
      {/* 1. Concept Title & Hierarchy Context */}
      <div className="question-header" style={{ cursor: "default" }}>
        <div className="question-number">{conceptNumber}</div>
        <div className="question-title-area">
          <h1 className="question-title">{concept.title}</h1>
          {(sebiMeta || concept.phaseAlignment || (concept.examRelevance && concept.examRelevance.length > 0) || (concept.syllabusTags && concept.syllabusTags.length > 0)) && (
            <div className="corecs-phase-row">
              {sebiMeta ? (
                <Link
                  href="/core-cs/sebi-it/"
                  className={`corecs-phase-badge ${
                    sebiMeta.phase2Relevance === "Not in Phase II" ? "phase-phase-i" : "phase-both"
                  }`}
                  style={{ textDecoration: "none" }}
                  title={`Unified SEBI IT (${sebiMeta.sebiSubject} · ${sebiMeta.sebiSection}) — single canonical concept shared by Phase I & II`}
                >
                  SEBI P-I: {sebiMeta.phase1Weight} · P-II: {sebiMeta.phase2Weight}
                </Link>
              ) : concept.phaseAlignment ? (
                <span className={`corecs-phase-badge phase-${concept.phaseAlignment.toLowerCase().replace(/\s+/g, "-")}`}>
                  {concept.phaseAlignment === "Both"
                    ? "SEBI Phase I & II"
                    : concept.phaseAlignment === "Supporting"
                    ? "Additional Supporting Knowledge"
                    : `SEBI ${concept.phaseAlignment} Relevant`}
                </span>
              ) : null}
              {concept.examRelevance?.map((er) => (
                <span
                  key={er.exam}
                  className={`corecs-exam-pill prio-${er.priority.toLowerCase()}`}
                  title={er.note || `${er.exam}: ${er.priority} priority`}
                >
                  {er.exam}: {er.priority}
                </span>
              ))}
              {concept.syllabusTags?.slice(0, 4).map((tag) => (
                <span key={tag} className="corecs-syllabus-chip">{tag}</span>
              ))}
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
              title="Table of contents"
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
        </div>
      </div>

      {/* Full Concept-First Learning Flow (Definition -> Working -> Example -> Diagram -> Complexity -> Advantages/Limitations/Uses -> Exam Points -> All MCQs) */}
      <div className="question-answer">
        {/* 2. Simple Definition */}
        <div id="cs-sec-2" className="answer-section answer-section-quick">
          <div className="answer-section-label">
            2. Simple Definition
          </div>
          <div className="quick-answer-text">
            <FormattedText content={concept.definition} />
          </div>
        </div>

        {/* 3. Why the Concept Is Required */}
        <div id="cs-sec-3" className="answer-section">
          <div className="answer-section-label">
            3. Why It Is Required
          </div>
          <FormattedText content={concept.whyItExists} />
        </div>

        {/* 4. How It Works Internally */}
        <div id="cs-sec-4" className="answer-section answer-section-mental">
          <div className="answer-section-label">
            4. How It Works Internally
          </div>
          <FormattedText content={concept.howItWorks} />
          {concept.keyDetails.length > 0 && (
            <div style={{ marginTop: "14px" }}>
              <h3 className="corecs-subheading">Key Internal Mechanics &amp; Rules</h3>
              <ul className="corecs-bullet-list">
                {concept.keyDetails.map((detail, idx) => (
                  <li key={idx}>{formatInlineText(detail)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Dedicated Mathematical Formula Boxes (when present) */}
        {concept.formulas && concept.formulas.length > 0 && (
          <div id="cs-sec-formulas" className="answer-section corecs-formulas-band">
            <div className="answer-section-label">
              Key Mathematical Expressions &amp; Formulas ({concept.formulas.length})
            </div>
            <div className="corecs-formula-list">
              {concept.formulas.map((f) => (
                <div key={f.id} className="corecs-formula-card">
                  <div className="corecs-formula-head">
                    <span className="corecs-formula-name">{f.name}</span>
                  </div>
                  <div className="corecs-formula-math">
                    {renderFormulaSegment(f.formula)}
                  </div>
                  <ol className="corecs-formula-points">
                    <li className="corecs-formula-point">
                      <span className="corecs-formula-lbl">Variables:</span>{" "}
                      <span className="corecs-formula-val">{formatInlineText(f.variables)}</span>
                    </li>
                    <li className="corecs-formula-point">
                      <span className="corecs-formula-lbl">Conditions:</span>{" "}
                      <span className="corecs-formula-val">{formatInlineText(f.conditions)}</span>
                    </li>
                    {f.derivation && (
                      <li className="corecs-formula-point">
                        <span className="corecs-formula-lbl">Derivation / Intuition:</span>{" "}
                        <span className="corecs-formula-val">{formatInlineText(f.derivation)}</span>
                      </li>
                    )}
                    <li className="corecs-formula-point">
                      <span className="corecs-formula-lbl">Worked Example:</span>{" "}
                      <span className="corecs-formula-val">{formatInlineText(f.example)}</span>
                    </li>
                    <li className="corecs-formula-point">
                      <span className="corecs-formula-lbl">Exam Application:</span>{" "}
                      <span className="corecs-formula-val">{formatInlineText(f.examApplication)}</span>
                    </li>
                  </ol>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Practical Example */}
        <div id="cs-sec-5" className="answer-section">
          <div className="answer-section-label">
            5. Practical Example
          </div>
          {concept.workedExample ? (
            <div className="corecs-worked-example">
              <div className="corecs-worked-title">{concept.workedExample.title}</div>
              <div className="corecs-worked-body">
                <FormattedText content={concept.workedExample.scenario} />
              </div>
            </div>
          ) : (
            concept.examples &&
            concept.examples[0] && (
              <div className="corecs-worked-example">
                <div className="corecs-worked-title">{concept.examples[0].title}</div>
                <p>{formatInlineText(concept.examples[0].description)}</p>
              </div>
            )
          )}
        </div>

        {/* 6. Concept-Specific Visual Diagram */}
        {(concept.visual || concept.diagram || concept.interactiveType?.startsWith("tree-traversal")) && (
          <div id="cs-sec-6" className="answer-section">
            <div className="answer-section-label">
              6. Visual Diagram
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {concept.interactiveType?.startsWith("tree-traversal") && (
                <CoreCSInteractiveWidget type={concept.interactiveType} />
              )}
              {!concept.interactiveType?.startsWith("tree-traversal") && concept.visual && (
                <VisualDiagramPanel visual={concept.visual} />
              )}
              {concept.extraVisuals?.map((ev, i) => (
                <VisualDiagramPanel key={i} visual={ev} />
              ))}
              {!concept.visual && concept.diagram && (
                <div className="corecs-diagram-box">
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      marginBottom: "8px",
                      color: "var(--text-primary)",
                    }}
                  >
                    {concept.diagram.title}
                  </div>
                  <pre className="corecs-diagram-pre">{concept.diagram.ascii}</pre>
                  {concept.diagram.caption && (
                    <p className="corecs-diagram-caption">{concept.diagram.caption}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. Step-by-Step Example Walkthrough */}
        {concept.visual && (
          <div id="cs-sec-7" className="answer-section">
            <div className="answer-section-label">
              7. Step-by-Step Example Walkthrough
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <VisualWalkthroughBlock visual={concept.visual} />
              {concept.extraVisuals?.map((ev, i) => (
                <div key={i}>
                  <h4 className="corecs-subheading" style={{ marginBottom: "8px" }}>
                    {ev.title} — Step-by-Step Trace
                  </h4>
                  <VisualWalkthroughBlock visual={ev} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. Code, Query, Formula, or Pseudocode + Interactive Sandbox */}
        {hasCodeOrSandbox && (
          <div id="cs-sec-8" className="answer-section">
            <div className="answer-section-label">
              8. Code, Query, Formula or Pseudocode
            </div>

            {concept.interactiveType && !concept.interactiveType.startsWith("tree-traversal") && (
              <div style={{ marginBottom: "18px" }}>
                <h3 className="corecs-subheading">Interactive Visualization Sandbox</h3>
                <CoreCSInteractiveWidget type={concept.interactiveType} />
              </div>
            )}

            {concept.examples && concept.examples.length > 0 && (
              <div className="corecs-examples-stack">
                {concept.examples.map((ex, idx) => (
                  <div key={idx} className="corecs-example-block">
                    <h3 className="corecs-example-title">{ex.title}</h3>
                    <p className="corecs-example-desc">{formatInlineText(ex.description)}</p>
                    {ex.code && (
                      <CodeBlock
                        code={ex.code}
                        language={ex.language || "text"}
                        explanation={ex.output ? `Execution Output: ${ex.output}` : undefined}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 9. Expected Output or Result */}
        {expectedOutputText && (
          <div id="cs-sec-9" className="answer-section">
            <div className="answer-section-label">
              9. Expected Output or Result
            </div>
            <div className="corecs-outcome-box">
              <span className="corecs-outcome-label">Verified Result:</span>{" "}
              <span>{formatInlineText(expectedOutputText)}</span>
            </div>
          </div>
        )}

        {/* 10. Time & Space Complexity */}
        {concept.complexity && (
          <div id="cs-sec-10" className="answer-section">
            <div className="answer-section-label">
              10. Time &amp; Space Complexity
            </div>
            <div className="corecs-complexity-grid">
              {concept.complexity.timeBest && (
                <div className="corecs-complexity-cell">
                  <span className="corecs-comp-label">Best Case Time</span>
                  <code className="corecs-comp-val">{concept.complexity.timeBest}</code>
                </div>
              )}
              {concept.complexity.timeAverage && (
                <div className="corecs-complexity-cell">
                  <span className="corecs-comp-label">Average Case Time</span>
                  <code className="corecs-comp-val">{concept.complexity.timeAverage}</code>
                </div>
              )}
              {concept.complexity.timeWorst && (
                <div className="corecs-complexity-cell">
                  <span className="corecs-comp-label">Worst Case Time</span>
                  <code className="corecs-comp-val">{concept.complexity.timeWorst}</code>
                </div>
              )}
              {concept.complexity.space && (
                <div className="corecs-complexity-cell">
                  <span className="corecs-comp-label">Auxiliary Space</span>
                  <code className="corecs-comp-val">{concept.complexity.space}</code>
                </div>
              )}
            </div>
            {concept.complexity.notes && (
              <p className="corecs-complexity-note">
                {formatInlineText(concept.complexity.notes)}
              </p>
            )}
          </div>
        )}

        {/* 11. Advantages, Limitations & Applications */}
        {concept.prosCons && (
          <div id="cs-sec-11" className="answer-section answer-section-tradeoffs">
            <div className="answer-section-label">
              11. Advantages, Limitations &amp; Applications
            </div>
            <div className="corecs-proscons-stack">
              <div className="corecs-pc-card pc-adv">
                <h3>Advantages</h3>
                <ul className="corecs-bullet-list">
                  {concept.prosCons.advantages.map((a, i) => (
                    <li key={i}>{formatInlineText(a)}</li>
                  ))}
                </ul>
              </div>
              <div className="corecs-pc-card pc-dis">
                <h3>Limitations &amp; Edge Traps</h3>
                <ul className="corecs-bullet-list">
                  {concept.prosCons.disadvantages.map((d, i) => (
                    <li key={i}>{formatInlineText(d)}</li>
                  ))}
                </ul>
              </div>
              <div className="corecs-pc-card pc-use">
                <h3>Applications &amp; Real-World Use Cases</h3>
                <ul className="corecs-bullet-list">
                  {concept.prosCons.useCases.map((u, i) => (
                    <li key={i}>{formatInlineText(u)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 12. Comparison with Related Concepts */}
        {(concept.comparisonTable || relatedConcepts.length > 0) && (
          <div id="cs-sec-12" className="answer-section">
            <div className="answer-section-label">
              12. Comparison &amp; Related Concepts
            </div>

            {concept.comparisonTable && (
              <div style={{ marginBottom: relatedConcepts.length > 0 ? "18px" : "0" }}>
                <TableView table={concept.comparisonTable} />
              </div>
            )}

            {relatedConcepts.length > 0 && (
              <div>
                <h3 className="corecs-subheading">Explore Closely Related Concepts</h3>
                <div className="corecs-related-grid">
                  {relatedConcepts.map((rel) => (
                    <Link
                      key={`${rel.subjectSlug}-${rel.conceptId}`}
                      href={`/core-cs/${rel.subjectSlug}/${rel.topicSlug}/${rel.conceptId}/`}
                      className="corecs-related-card"
                    >
                      <div>
                        <div className="corecs-related-meta">
                          {rel.subjectShortTitle} · {rel.topicTitle}
                        </div>
                        <div className="corecs-related-title">{rel.conceptTitle}</div>
                      </div>
                      <FiArrowRight size={15} />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 13. Important Examination Points */}
        {concept.examPoints && concept.examPoints.length > 0 && (
          <div id="cs-sec-13" className="answer-section corecs-exam-band">
            <div className="answer-section-label">
              13. Important Examination Points
            </div>
            <ul className="corecs-exam-points-list">
              {concept.examPoints.map((pt, idx) => (
                <li key={idx}>{formatInlineText(pt)}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 14. Quick Revision & All Practice MCQs (Original + Extended, Uncapped) */}
        <div id="cs-sec-14" className="answer-section corecs-qr-band">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <div className="answer-section-label" style={{ color: "#10b981", marginBottom: 0 }}>
              14. Quick Revision &amp; Practice MCQs ({combinedQuestions.length} Question
              {combinedQuestions.length === 1 ? "" : "s"})
            </div>
            {answeredCount > 0 && (
              <span className="corecs-study-score-pill">
                Score: {correctCount}/{answeredCount} correct ({answeredCount}/{combinedQuestions.length} answered)
              </span>
            )}
          </div>
          <p className="corecs-qr-subtitle" style={{ marginTop: "6px" }}>
            Test your understanding below before revealing the answer and explanation.
          </p>
          <div className="corecs-qr-list">
            {combinedQuestions.map(({ item, keyTrap }, idx) => (
              <QuickRevisionCard
                key={item.id}
                item={item}
                index={idx}
                keyTrap={keyTrap}
                conceptCompleted={completed}
                onMarkCompleted={() => {
                  if (!completed) toggleConceptCompleted(concept.id);
                }}
                onAnswered={(ok) =>
                  setQuizResults((prev) => ({ ...prev, [item.id]: ok }))
                }
                onReset={() =>
                  setQuizResults((prev) => {
                    const copy = { ...prev };
                    delete copy[item.id];
                    return copy;
                  })
                }
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
