"use client";

import { useState } from "react";
import Link from "next/link";
import { CompanyInterviewExperience } from "@/types/company-interview";
import CodeBlock from "./CodeBlock";
import FormattedText, { formatInlineText } from "./FormattedText";
import {
  FiArrowLeft,
  FiBriefcase,
  FiChevronDown,
  FiChevronUp,
  FiSidebar,
  FiX,
} from "react-icons/fi";

interface CompanyInterviewViewProps {
  experience: CompanyInterviewExperience;
}

export default function CompanyInterviewView({
  experience,
}: CompanyInterviewViewProps) {
  const visibleRounds = experience.rounds.filter(
    (r) => r.status === "Available" && r.questions.length > 0
  );
  const allQuestionNumbers = visibleRounds.flatMap((r) =>
    r.questions.map((q) => q.number)
  );
  const [expanded, setExpanded] = useState<Set<number>>(
    () => new Set(allQuestionNumbers)
  );
  const [activeRoundId, setActiveRoundId] = useState<string>(
    visibleRounds[0]?.id ?? "overview"
  );
  const [openSidebarRounds, setOpenSidebarRounds] = useState<Set<string>>(
    () => new Set(visibleRounds.map((r) => r.id))
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleQuestion = (num: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  };

  const toggleSidebarRound = (id: string) => {
    setActiveRoundId(id);
    setOpenSidebarRounds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const jumpToQuestion = (roundId: string, num: number) => {
    setActiveRoundId(roundId);
    setExpanded((prev) => {
      const next = new Set(prev);
      next.add(num);
      return next;
    });
    setSidebarOpen(false);
  };

  const expandAll = () => setExpanded(new Set(allQuestionNumbers));
  const collapseAll = () => setExpanded(new Set());
  const totalQuestions = allQuestionNumbers.length;

  return (
    <div className="workspace-layout">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Native Core CS–style Left Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""} ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <div style={{ marginBottom: "10px" }}>
            <Link
              href="/company-interviews/"
              className="corecs-sidebar-back"
              onClick={() => setSidebarOpen(false)}
            >
              <FiArrowLeft size={13} />
              <span>All Companies</span>
            </Link>
          </div>

          <div className="sidebar-header-top">
            <div className="sidebar-subject-info">
              <div
                className="sidebar-subject-icon"
                style={{
                  background: "rgba(16, 185, 129, 0.16)",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  color: "#34d399",
                }}
              >
                <FiBriefcase size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="sidebar-subject-name">{experience.company}</div>
                <div className="sidebar-subject-count">
                  {totalQuestions} questions · {experience.experienceLevel || experience.roleProfile}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={() => setSidebarCollapsed((c) => !c)}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <FiSidebar size={16} />
            </button>
            <button
              type="button"
              className="sidebar-mobile-close-btn"
              onClick={() => setSidebarOpen(false)}
              title="Close navigation"
              aria-label="Close navigation"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Interview rounds">
          {visibleRounds.map((round) => {
            const isOpen = openSidebarRounds.has(round.id);
            const isActive = activeRoundId === round.id;
            return (
              <div key={round.id} className="corecs-sidebar-module">
                <button
                  type="button"
                  className={`corecs-sidebar-module-btn ${isActive ? "has-active" : ""}`}
                  onClick={() => toggleSidebarRound(round.id)}
                  aria-expanded={isOpen}
                >
                  <span className="corecs-sidebar-module-label">
                    {round.title}
                  </span>
                  <span className="ci-side-count-wrap">
                    <span className="ci-side-badge">
                      {round.status === "Available" ? round.questions.length : "—"}
                    </span>
                    {round.questions.length > 0 &&
                      (isOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />)}
                  </span>
                </button>

                {isOpen && round.questions.length > 0 && (
                  <div className="corecs-sidebar-topics-wrap">
                    {round.questions.map((q) => (
                      <a
                        key={q.number}
                        href={`#q-${q.number}`}
                        className="ci-side-qlink"
                        onClick={() => jumpToQuestion(round.id, q.number)}
                        title={q.question}
                      >
                        <span className="ci-side-qnum">Q{q.number}</span>
                        <span className="ci-side-qtext">{q.question}</span>
                      </a>
                    ))}
                  </div>
                )}

                {isOpen && round.status === "Not Provided" && (
                  <div className="corecs-sidebar-topics-wrap">
                    <span className="ci-side-muted">Not in source material</span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Mobile sidebar toggle */}
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label="Toggle rounds sidebar"
      >
        <FiSidebar size={20} />
      </button>

      {/* Main Vertical Reading Content */}
      <main className={`content-area ${sidebarCollapsed ? "sidebar-collapsed-mode" : ""}`}>
        {sidebarCollapsed && (
          <div style={{ padding: "16px 28px 0" }}>
            <button
              type="button"
              className="desktop-expand-sidebar-btn"
              onClick={() => setSidebarCollapsed(false)}
              title="Open sidebar navigation"
            >
              <FiSidebar size={15} />
              <span>Rounds</span>
            </button>
          </div>
        )}

        <div className="ci-main">
          <header id="ci-overview" className="ci-header">
            <div className="ci-header-meta">
              <span className="ci-source-pill">{experience.company} Interview</span>
              {experience.experienceLevel && (
                <span className="ci-meta-item">{experience.experienceLevel}</span>
              )}
              <span className="ci-meta-item">{totalQuestions} Questions</span>
            </div>
            <h1 className="ci-title">
              {experience.company} — {experience.roleProfile}
            </h1>
            {experience.overview && <p className="ci-lead">{experience.overview}</p>}

            <dl className="ci-facts">
              <div>
                <dt>Role / Job Profile</dt>
                <dd>{experience.roleProfile}</dd>
              </div>
              <div>
                <dt>Final Outcome</dt>
                <dd>{experience.finalOutcome}</dd>
              </div>
            </dl>

            <p className="ci-note">{experience.sourceNote}</p>

            {experience.keyTakeaway && (
              <div className="ci-takeaway">
                <strong>Key Takeaway:</strong> {experience.keyTakeaway}
              </div>
            )}
          </header>

          <div className="ci-controls">
            <span className="ci-meta-item">
              Read the short spoken script first, then glance at the real-world gotcha.
            </span>
            <div className="ci-expand-actions">
              <button type="button" onClick={expandAll} className="ci-action-btn">
                Expand all
              </button>
              <button type="button" onClick={collapseAll} className="ci-action-btn">
                Collapse all
              </button>
            </div>
          </div>

          <div className="ci-rounds">
            {visibleRounds.map((round) => (
              <section key={round.id} id={round.id} className="ci-round">
                <div className="ci-round-head">
                  <h2 className="ci-round-title">{round.title}</h2>
                  <p className="ci-round-sub">
                    {round.categoryLabel}
                    {round.note ? ` · ${round.note}` : ""}
                  </p>
                </div>

                {round.status === "Not Provided" ? (
                  <p className="ci-empty-round">
                    Not provided in the source material.
                  </p>
                ) : (
                  <div className="ci-question-list">
                    {round.questions.map((q) => {
                      const isOpen = expanded.has(q.number);
                      return (
                        <article
                          key={q.number}
                          id={`q-${q.number}`}
                          className="ci-q-item"
                        >
                          <button
                            type="button"
                            className="ci-q-trigger"
                            onClick={() => toggleQuestion(q.number)}
                            aria-expanded={isOpen}
                          >
                            <span className="ci-q-num">Q{q.number}</span>
                            <span className="ci-q-text">
                              {formatInlineText(q.question)}
                            </span>
                            <span
                              className={`difficulty-badge difficulty-${q.difficulty.toLowerCase()}`}
                            >
                              {q.difficulty}
                            </span>
                            <span className="ci-q-chevron" aria-hidden="true">
                              {isOpen ? "−" : "+"}
                            </span>
                          </button>

                          {isOpen && (
                            <div className="ci-q-body">
                              <div className="ci-q-tags">
                                <span className="ci-status-tag">
                                  {q.verificationStatus}
                                </span>
                                {q.tags.map((t) => (
                                  <span key={t} className="ci-tag">
                                    {t}
                                  </span>
                                ))}
                              </div>

                              <div className="ci-callout ci-callout-say">
                                <div className="ci-callout-label">
                                  Architect&apos;s Answer (How to Deliver It)
                                </div>
                                <FormattedText content={q.conciseAnswer} />
                              </div>

                              {q.productionReality && (
                                <div className="ci-callout ci-callout-prod">
                                  <div className="ci-callout-label">
                                    At Scale / Production Reality
                                  </div>
                                  <FormattedText content={q.productionReality} />
                                </div>
                              )}

                              {q.commonMistake && (
                                <div className="ci-callout ci-callout-mistake">
                                  <div className="ci-callout-label">
                                    Avoid Saying This
                                  </div>
                                  <FormattedText content={q.commonMistake} />
                                </div>
                              )}

                              {q.codeSnippet && (
                                <div className="ci-code">
                                  <CodeBlock
                                    code={q.codeSnippet.code}
                                    language={q.codeSnippet.language}
                                  />
                                </div>
                              )}

                              {q.followUps && q.followUps.length > 0 && (
                                <div className="ci-block">
                                  <div className="ci-block-label">Likely Follow-Up</div>
                                  {q.followUps.map((f, idx) => (
                                    <div key={idx} className="ci-followup">
                                      <p className="ci-followup-q">
                                        {formatInlineText(f.question)}
                                      </p>
                                      <div className="ci-followup-a">
                                        <FormattedText content={f.answer} />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {q.interviewTip && (
                                <div className="ci-tip">
                                  <strong>One-line tip:</strong>{" "}
                                  {formatInlineText(q.interviewTip)}
                                </div>
                              )}

                              <div className="ci-repo-link-row">
                                <Link href={q.repoLink.href} className="ci-repo-link">
                                  Deep-dive in {q.repoLink.subjectTitle} →
                                </Link>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
