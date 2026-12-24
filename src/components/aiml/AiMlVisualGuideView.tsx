"use client";

import React, { useState } from "react";
import { Question } from "@/types";
import { useBookmarks } from "@/components/BookmarkProvider";
import CodeBlock from "@/components/CodeBlock";
import TableView, { parseTableData } from "@/components/TableView";
import FormattedText, { formatInlineText } from "@/components/FormattedText";
import XYPlotVisualizer from "@/components/aiml/XYPlotVisualizer";
import AiMlAnimatorSwitch from "@/components/aiml/AiMlAnimatorSwitch";
import ConceptSchematic from "@/components/aiml/ConceptSchematic";
import { QUESTION_SOURCE_TAGS } from "@/data/company-interviews/source-tags";

interface AiMlVisualGuideViewProps {
  question: Question;
  index: number;
  onNavigateToTopic?: (topicId: string) => void;
}

const TONE_META: Record<string, { label: string; icon: string }> = {
  insight: { label: "Key Engineering Insight", icon: "💡" },
  example: { label: "Real-World Example", icon: "🧪" },
  warn: { label: "Production Trap", icon: "⚠️" },
  memory: { label: "How To Remember It", icon: "🧠" },
  prod: { label: "In Production Today", icon: "🚀" },
};

export default function AiMlVisualGuideView({
  question,
  index,
  onNavigateToTopic,
}: AiMlVisualGuideViewProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const bookmarked = isBookmarked(question.id);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const a = question.answer;
  const tags = [
    ...(question.sourceTags ?? []),
    ...(QUESTION_SOURCE_TAGS[question.id] ?? []),
  ].filter((t, i, arr) => arr.indexOf(t) === i);

  const diffClass =
    question.difficulty === "Easy" || question.difficulty === "Beginner"
      ? "badge-easy"
      : question.difficulty === "Hard" || question.difficulty === "Advanced"
      ? "badge-hard"
      : "badge-medium";

  const hasCustomGuide = Boolean(a.guideSections && a.guideSections.length > 0);
  const followUps = a.followUpQuestions ?? a.theyMightAskNext ?? [];

  const renderFlowAsStoryboard = () => {
    const fd = a.flowDiagram;
    if (!fd) return null;
    const allSteps = [
      ...fd.steps,
      ...(fd.branches?.options?.flatMap((opt) =>
        opt.steps.slice(0, 1).map((s) => ({
          ...s,
          title: `${opt.label}: ${s.title}`,
        }))
      ) ?? []),
      ...(fd.postBranchSteps ?? []),
    ];
    if (allSteps.length === 0) return null;

    return (
      <section className="vg-section">
        <h3 className="vg-h3">{fd.title}</h3>
        {fd.subtitle && <p className="vg-sub">{formatInlineText(fd.subtitle)}</p>}
        <div className="vg-steps-strip">
          {allSteps.map((st, idx) => (
            <div key={`${st.step}-${idx}`} className={`vg-step-card ${st.highlight ? "hl" : ""}`}>
              <div className="vg-step-num">
                {st.icon ? `${st.icon} ` : ""}Step {idx + 1}
              </div>
              <div className="vg-step-title">{formatInlineText(st.title)}</div>
              {st.desc && <div className="vg-step-desc">{formatInlineText(st.desc)}</div>}
            </div>
          ))}
        </div>
        {fd.terminalTitle && (
          <div className="vg-terminal-note">
            <strong>Outcome: {formatInlineText(fd.terminalTitle)}</strong>
            {fd.terminalDesc && <span> — {formatInlineText(fd.terminalDesc)}</span>}
          </div>
        )}
      </section>
    );
  };

  return (
    <article className="vg-article">
      {/* Clean Editorial Header */}
      <header className="vg-header">
        <div className="vg-header-main">
          <div className="vg-eyebrow">
            <span className="vg-index">#{index + 1}</span>
            <span className={`badge ${diffClass}`}>{question.difficulty}</span>
            <span className="vg-track-pill">Visual Engineering Guide</span>
            {tags.map((tag) => (
              <span key={tag} className="vg-source-pill">
                {tag}
              </span>
            ))}
          </div>
          <h1 className="vg-title">{formatInlineText(question.question)}</h1>
          <p className="vg-lead">{formatInlineText(a.quickAnswer)}</p>
        </div>
        <button
          type="button"
          className={`bookmark-btn ${bookmarked ? "bookmarked" : ""}`}
          onClick={() => toggleBookmark(question.id)}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark topic"}
          title={bookmarked ? "Remove bookmark" : "Bookmark this topic"}
        >
          {bookmarked ? "★" : "☆"}
        </button>
      </header>

      {/* Free-Flow Custom Visual Guide (NO fixed What-It-Is / Why-It-Is template!) */}
      {hasCustomGuide ? (
        <div className="vg-body">
          {a.guideSections!.map((sec, idx) => {
            if (sec.kind === "prose") {
              return (
                <section key={idx} className="vg-section">
                  {sec.heading && <h2 className="vg-h2">{formatInlineText(sec.heading)}</h2>}
                  <FormattedText content={sec.body} />
                </section>
              );
            }
            if (sec.kind === "callout") {
              const meta = TONE_META[sec.tone] || TONE_META.insight;
              return (
                <aside key={idx} className={`vg-callout tone-${sec.tone}`}>
                  <div className="vg-callout-title">
                    <span>{meta.icon}</span>
                    <span>{sec.title}</span>
                  </div>
                  <FormattedText content={sec.body} />
                </aside>
              );
            }
            if (sec.kind === "animator") {
              return (
                <section key={idx} className="vg-section">
                  <AiMlAnimatorSwitch id={sec.id} />
                  {sec.caption && <p className="vg-media-caption">{formatInlineText(sec.caption)}</p>}
                </section>
              );
            }
            if (sec.kind === "schematic") {
              return (
                <section key={idx} className="vg-section" style={{ padding: "10px", background: "transparent", border: 0 }}>
                  <ConceptSchematic spec={sec.spec} caption={sec.caption} />
                </section>
              );
            }
            if (sec.kind === "visual-steps") {
              return (
                <section key={idx} className="vg-section">
                  {sec.heading && <h2 className="vg-h2">{formatInlineText(sec.heading)}</h2>}
                  {sec.subtitle && <p className="vg-sub">{formatInlineText(sec.subtitle)}</p>}
                  <div className="vg-flow-timeline">
                    {sec.steps.map((st, sIdx) => (
                      <div key={sIdx} className={`vg-tl-item tone-${st.tone || "blue"}`}>
                        <div className="vg-tl-badge">{st.badge}</div>
                        <div className="vg-tl-content">
                          <div className="vg-tl-title">{formatInlineText(st.title)}</div>
                          {(st.input || st.output) && (
                            <div className="vg-io-row">
                              {st.input && <span className="vg-io-chip in">In: {formatInlineText(st.input)}</span>}
                              {st.output && <span className="vg-io-chip out">Out: {formatInlineText(st.output)}</span>}
                            </div>
                          )}
                          <div className="vg-tl-desc">
                            <FormattedText content={st.transform} />
                          </div>
                          {st.note && <div className="vg-tl-note">{formatInlineText(st.note)}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }
            if (sec.kind === "code") {
              return (
                <section key={idx} className="vg-section">
                  {sec.heading && <h2 className="vg-h2">{formatInlineText(sec.heading)}</h2>}
                  <CodeBlock language={sec.language} code={sec.code} />
                  {sec.caption && <p className="vg-media-caption">{formatInlineText(sec.caption)}</p>}
                </section>
              );
            }
            if (sec.kind === "table") {
              return (
                <section key={idx} className="vg-section">
                  {sec.heading && <h2 className="vg-h2">{formatInlineText(sec.heading)}</h2>}
                  <TableView table={sec.table} />
                </section>
              );
            }
            if (sec.kind === "xy-plot") {
              return (
                <section key={idx} className="vg-section">
                  <XYPlotVisualizer plot={sec.plot} />
                </section>
              );
            }
            return null;
          })}
        </div>
      ) : (
        /* Clean, Natural Editorial Reading Layout for remaining AI/ML topics (ZERO fixed Q&A headings!) */
        <div className="vg-body">
          {a.mentalModel && (
            <aside className="vg-callout tone-memory">
              <div className="vg-callout-title">
                <span>🧠</span>
                <span>Picture It Like This</span>
              </div>
              <FormattedText content={a.mentalModel} />
            </aside>
          )}

          {/* Topic-specific interactive animator when mapped */}
          {a.aiMlAnimator && (
            <section className="vg-section">
              <AiMlAnimatorSwitch id={a.aiMlAnimator} />
            </section>
          )}

          {/* Exact mathematical X-Y plots */}
          {a.xyPlots && a.xyPlots.length > 0 && (
            <section className="vg-section">
              {a.xyPlots.map((plot, pIdx) => (
                <XYPlotVisualizer key={pIdx} plot={plot} />
              ))}
            </section>
          )}

          {a.whatItIs && a.whatItIs !== a.quickAnswer && (
            <section className="vg-section">
              <FormattedText content={a.whatItIs} />
            </section>
          )}

          {/* Visual step storyboard (replaces rigid 4-box swimlanes) */}
          {!a.aiMlAnimator && renderFlowAsStoryboard()}

          {a.whyItExists && (
            <aside className="vg-callout tone-insight">
              <div className="vg-callout-title">
                <span>⚡</span>
                <span>Where This Matters in Real Systems</span>
              </div>
              <FormattedText content={a.whyItExists} />
            </aside>
          )}

          {a.internalWorking && (
            <section className="vg-section">
              <h2 className="vg-h2">Under the Hood</h2>
              <FormattedText content={a.internalWorking} />
            </section>
          )}

          {a.comparisonTable && (
            <section className="vg-section">
              <TableView
                table={
                  typeof a.comparisonTable === "string"
                    ? parseTableData(a.comparisonTable, "table") || { headers: [], rows: [] }
                    : a.comparisonTable
                }
              />
            </section>
          )}

          {a.codeDemo?.code && (
            <section className="vg-section">
              <h2 className="vg-h2">Working Implementation</h2>
              <CodeBlock language={a.codeDemo.language || "python"} code={a.codeDemo.code} />
              {a.codeDemo.explanation && (
                <p className="vg-media-caption">{formatInlineText(a.codeDemo.explanation)}</p>
              )}
            </section>
          )}

          {(a.tradeoffs || a.tradeOffs) && (
            <aside className="vg-callout tone-warn">
              <div className="vg-callout-title">
                <span>⚠️</span>
                <span>Trade-offs &amp; Engineering Gotchas</span>
              </div>
              <FormattedText content={a.tradeoffs || a.tradeOffs || ""} />
            </aside>
          )}

          {(a.usedInProduction || a.realWorldApplication) && (
            <aside className="vg-callout tone-prod">
              <div className="vg-callout-title">
                <span>🚀</span>
                <span>Real-World Production Stack</span>
              </div>
              <FormattedText content={a.usedInProduction || a.realWorldApplication || ""} />
            </aside>
          )}
        </div>
      )}

      {/* Key Takeaways (Crisp Remember List) */}
      {a.importantTakeaways && a.importantTakeaways.length > 0 && (
        <section className="vg-takeaways">
          <h3 className="vg-h3">Keep These In Your Head</h3>
          <ul>
            {a.importantTakeaways.map((t, i) => (
              <li key={i}>{formatInlineText(t)}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Optional Collapsible Quick Check (Non-intrusive, not dominating the page) */}
      {followUps.length > 0 && (
        <section className="vg-faq">
          <h3 className="vg-h3">Quick Self-Check (Optional)</h3>
          <div className="vg-faq-list">
            {followUps.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className={`vg-faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="vg-faq-q"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{formatInlineText(f.question)}</span>
                    <span>{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="vg-faq-a">
                      <FormattedText content={f.answer} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Related Topics */}
      {a.relatedTopics && a.relatedTopics.length > 0 && (
        <footer className="vg-related">
          <span className="vg-related-lbl">Next / Related:</span>
          <div className="vg-related-chips">
            {a.relatedTopics.map((rt, i) => {
              const label = typeof rt === "string" ? rt : rt.title;
              const targetId = typeof rt === "string" ? rt : rt.id;
              return (
                <button
                  key={`${label}-${i}`}
                  type="button"
                  className="vg-related-chip"
                  onClick={() => onNavigateToTopic?.(targetId)}
                >
                  {label} →
                </button>
              );
            })}
          </div>
        </footer>
      )}
    </article>
  );
}
