"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import type { Category, Question, Subject, SubjectModule } from "@/types";
import { useBookmarks } from "@/components/BookmarkProvider";
import { stripMarkdownInline } from "@/components/FormattedText";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBookmark,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiPlay,
  FiSearch,
} from "react-icons/fi";

interface SubjectSyllabusViewProps {
  subject: Subject;
}

type DiffFilter = "All" | "Easy" | "Medium" | "Hard";
type StatusFilter = "All" | "Pending" | "Completed" | "Bookmarked";

function normalizeDifficulty(d: Question["difficulty"]): "Easy" | "Medium" | "Hard" {
  if (d === "Easy" || d === "Beginner") return "Easy";
  if (d === "Hard" || d === "Advanced") return "Hard";
  return "Medium";
}

export default function SubjectSyllabusView({ subject }: SubjectSyllabusViewProps) {
  const { isQuestionRevised, isRevised, toggleQuestionRevised, isBookmarked, toggleBookmark } =
    useBookmarks();

  const modules: SubjectModule[] = useMemo(() => {
    if (subject.modules && subject.modules.length > 0) return subject.modules;
    return [
      {
        id: `${subject.slug}-module`,
        title: `${subject.title} Core Syllabus`,
        categories: subject.categories,
      },
    ];
  }, [subject]);

  const hasMultipleModules = modules.length > 1;

  const [query, setQuery] = useState("");
  const [diffFilter, setDiffFilter] = useState<DiffFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    modules.forEach((m, idx) => {
      init[m.id] = idx < 2;
    });
    return init;
  });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [expandedSubTopics, setExpandedSubTopics] = useState<Record<string, boolean>>({});

  const allEntries = useMemo(() => {
    const list: { moduleId: string; categoryId: string; subTopicId: string; q: Question }[] = [];
    for (const mod of modules) {
      for (const cat of mod.categories) {
        for (const st of cat.subTopics) {
          for (const q of st.questions) {
            list.push({ moduleId: mod.id, categoryId: cat.id, subTopicId: st.id, q });
          }
        }
      }
    }
    return list;
  }, [modules]);

  const isQuestionDone = useCallback(
    (catId: string, subTopicId: string, qId: string) =>
      isQuestionRevised(qId) || isRevised(`${subject.slug}/${catId}/${subTopicId}`),
    [isQuestionRevised, isRevised, subject.slug]
  );

  const stats = useMemo(() => {
    let completed = 0;
    let easyTotal = 0;
    let medTotal = 0;
    let hardTotal = 0;
    let topicCount = 0;
    let subTopicCount = 0;
    let firstPending: { subTopicId: string; questionId: string } | null = null;

    for (const mod of modules) {
      for (const cat of mod.categories) {
        topicCount++;
        for (const st of cat.subTopics) {
          subTopicCount++;
          for (const q of st.questions) {
            const norm = normalizeDifficulty(q.difficulty);
            if (norm === "Easy") easyTotal++;
            else if (norm === "Medium") medTotal++;
            else hardTotal++;

            const done = isQuestionDone(cat.id, st.id, q.id);
            if (done) {
              completed++;
            } else if (!firstPending) {
              firstPending = { subTopicId: st.id, questionId: q.id };
            }
          }
        }
      }
    }

    const total = allEntries.length;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    const resume =
      firstPending ||
      (allEntries[0]
        ? { subTopicId: allEntries[0].subTopicId, questionId: allEntries[0].q.id }
        : null);

    return {
      total,
      completed,
      pending: Math.max(0, total - completed),
      pct,
      easyTotal,
      medTotal,
      hardTotal,
      topicCount,
      subTopicCount,
      resume,
    };
  }, [modules, allEntries, isQuestionDone]);

  const normalizedQ = query.trim().toLowerCase();
  const isFiltering =
    normalizedQ.length > 0 || diffFilter !== "All" || statusFilter !== "All";

  const matchesQuestion = (cat: Category, stId: string, q: Question, contextText: string): boolean => {
    if (diffFilter !== "All" && normalizeDifficulty(q.difficulty) !== diffFilter) return false;
    const done = isQuestionDone(cat.id, stId, q.id);
    if (statusFilter === "Completed" && !done) return false;
    if (statusFilter === "Pending" && done) return false;
    if (statusFilter === "Bookmarked" && !isBookmarked(q.id)) return false;
    if (normalizedQ) {
      const hay = `${q.question} ${q.answer.quickAnswer} ${contextText}`.toLowerCase();
      if (!hay.includes(normalizedQ)) return false;
    }
    return true;
  };

  const expandAll = (open: boolean) => {
    const nextMods: Record<string, boolean> = {};
    const nextTopics: Record<string, boolean> = {};
    const nextSubs: Record<string, boolean> = {};
    for (const m of modules) {
      nextMods[m.id] = open;
      for (const c of m.categories) {
        nextTopics[c.id] = open;
        for (const st of c.subTopics) {
          nextSubs[st.id] = open;
        }
      }
    }
    setExpandedModules(nextMods);
    setExpandedTopics(nextTopics);
    setExpandedSubTopics(nextSubs);
  };

  return (
    <div className="corecs-landing-container">
      {/* Breadcrumb */}
      <div className="corecs-breadcrumb-bar">
        <Link href="/" className="corecs-back-link">
          <FiArrowLeft size={14} />
          <span>Back to Interview Prep</span>
        </Link>
        <span className="breadcrumb-sep">/</span>
        <span>{subject.title}</span>
      </div>

      {/* Hero Dashboard Card */}
      <header className="corecs-subject-hero">
        <div className="corecs-subject-hero-top">
          {subject.icon && (
            <div
              className="subject-card-icon"
              style={{
                width: "56px",
                height: "56px",
                fontSize: "1.8rem",
                background: `${subject.color}18`,
                borderColor: `${subject.color}40`,
              }}
            >
              {subject.icon}
            </div>
          )}
          <div className="dsa-hero-title-col">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
              <span className="corecs-topic-progress-chip">
                {hasMultipleModules ? `${modules.length} Modules · ` : ""}
                {stats.topicCount} Topics · {stats.subTopicCount} Subtopics · {stats.total} Questions
              </span>
            </div>
            <h1 className="corecs-subject-hero-title">{subject.title} Interview Prep</h1>
            <p className="corecs-subject-hero-desc">{subject.description}</p>
          </div>
        </div>

        <div className="corecs-subject-hero-footer">
          <div className="dsa-hero-progress-col">
            <div className="corecs-progress-labels">
              <span>
                Overall Progress: <strong>{stats.completed}</strong> / {stats.total} completed (
                {stats.pending} pending)
              </span>
              <span>{stats.pct}%</span>
            </div>
            <div className="progress-bar-container" style={{ height: "8px" }}>
              <div
                className="progress-bar-fill"
                style={{ width: `${stats.pct}%`, background: subject.color }}
              />
            </div>
          </div>

          {stats.resume && (
            <Link
              href={`/subjects/${subject.slug}/${stats.resume.subTopicId}/${stats.resume.questionId}/`}
              className="corecs-btn-primary"
              style={{ flex: "none", padding: "10px 18px" }}
            >
              <FiPlay size={14} />
              <span>{stats.completed > 0 ? "Continue Next Unsolved" : "Start Question #1"}</span>
            </Link>
          )}
        </div>

        {/* Summary Stats */}
        <div className="dsa-dashboard-stats-grid">
          {hasMultipleModules && (
            <div className="dsa-stat-card">
              <span className="dsa-stat-label">Modules</span>
              <strong className="dsa-stat-value">{modules.length}</strong>
            </div>
          )}
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Topics / Subtopics</span>
            <strong className="dsa-stat-value">
              {stats.topicCount} / {stats.subTopicCount}
            </strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Total Questions</span>
            <strong className="dsa-stat-value">{stats.total}</strong>
          </div>
          <div className="dsa-stat-card dsa-stat-success">
            <span className="dsa-stat-label">Completed</span>
            <strong className="dsa-stat-value">{stats.completed}</strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Easy</span>
            <strong className="dsa-stat-value">{stats.easyTotal}</strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Medium</span>
            <strong className="dsa-stat-value">{stats.medTotal}</strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Hard</span>
            <strong className="dsa-stat-value">{stats.hardTotal}</strong>
          </div>
          <div className="dsa-stat-card dsa-stat-accent">
            <span className="dsa-stat-label">Progress</span>
            <strong className="dsa-stat-value">{stats.pct}%</strong>
          </div>
        </div>
      </header>

      {/* Search & Multi-Filters */}
      <div className="dsa-controls-stack">
        <div className="corecs-filter-bar" style={{ margin: 0 }}>
          <div className="corecs-search-box">
            <FiSearch size={17} />
            <input
              type="text"
              placeholder={`Search ${subject.title} questions, modules, topics, or keywords...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="corecs-search-input"
            />
            {query && (
              <button type="button" className="corecs-clear-btn" onClick={() => setQuery("")}>
                Clear
              </button>
            )}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button type="button" className="corecs-filter-chip" onClick={() => expandAll(true)}>
              Expand All
            </button>
            <button type="button" className="corecs-filter-chip" onClick={() => expandAll(false)}>
              Collapse All
            </button>
          </div>
        </div>

        <div className="dsa-filter-rows">
          <div className="corecs-diff-filters" role="group" aria-label="Filter by difficulty">
            <span className="dsa-filter-group-label">Difficulty:</span>
            {(["All", "Easy", "Medium", "Hard"] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={`corecs-filter-chip ${diffFilter === d ? "active" : ""}`}
                onClick={() => setDiffFilter(d)}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="corecs-diff-filters" role="group" aria-label="Filter by status">
            <span className="dsa-filter-group-label">Status:</span>
            {(["All", "Pending", "Completed", "Bookmarked"] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`corecs-filter-chip ${statusFilter === st ? "active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Expandable Hierarchy: Module -> Topic -> Subtopic -> Questions */}
      <div className="corecs-module-list">
        {modules.map((mod, mIdx) => {
          const modCats = mod.categories
            .map((cat) => {
              const filteredSubs = cat.subTopics
                .map((st) => {
                  const ctx = `${mod.title} ${cat.title} ${st.title}`;
                  const matched = isFiltering
                    ? st.questions.filter((q) => matchesQuestion(cat, st.id, q, ctx))
                    : st.questions;
                  return { st, matched };
                })
                .filter((x) => x.matched.length > 0);
              return { cat, filteredSubs };
            })
            .filter((x) => x.filteredSubs.length > 0);

          if (modCats.length === 0) return null;

          let modTotal = 0;
          let modDone = 0;
          for (const c of mod.categories) {
            for (const st of c.subTopics) {
              modTotal += st.questions.length;
              modDone += st.questions.filter((q) => isQuestionDone(c.id, st.id, q.id)).length;
            }
          }
          const modPct = modTotal === 0 ? 0 : Math.round((modDone / modTotal) * 100);
          const isModOpen = isFiltering
            ? true
            : hasMultipleModules
            ? (expandedModules[mod.id] ?? mIdx < 2)
            : true;

          return (
            <section key={mod.id} id={mod.id} className="corecs-module-card">
              <button
                type="button"
                className="corecs-module-accordion-btn"
                onClick={() =>
                  setExpandedModules((prev) => ({
                    ...prev,
                    [mod.id]: !(prev[mod.id] ?? (hasMultipleModules ? mIdx < 2 : true)),
                  }))
                }
                aria-expanded={isModOpen}
              >
                <div className="corecs-module-hdr-left">
                  <span
                    className="corecs-module-badge"
                    style={{
                      background: `${subject.color}1a`,
                      color: subject.color,
                      borderColor: `${subject.color}40`,
                    }}
                  >
                    {mod.icon ? `${mod.icon} ` : ""}Module {mIdx + 1}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <h2 className="corecs-module-title">{mod.title}</h2>
                    {mod.description && <p className="dsa-module-subdesc">{mod.description}</p>}
                  </div>
                </div>

                <div className="corecs-module-hdr-right">
                  <div className="dsa-module-progress-wrap">
                    <span className="corecs-topic-progress-chip">
                      {modDone} / {modTotal} Completed ({modPct}%)
                    </span>
                    <div className="progress-bar-container dsa-module-progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${modPct}%`, background: subject.color }}
                      />
                    </div>
                  </div>
                  {isModOpen ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                </div>
              </button>

              {isModOpen && (
                <div className="corecs-module-body">
                  {modCats.map(({ cat, filteredSubs }) => {
                    const catTotal = cat.subTopics.reduce((a, s) => a + s.questions.length, 0);
                    const catDone = cat.subTopics.reduce(
                      (a, s) =>
                        a + s.questions.filter((q) => isQuestionDone(cat.id, s.id, q.id)).length,
                      0
                    );
                    const isTopicOpen = isFiltering ? true : (expandedTopics[cat.id] ?? true);

                    return (
                      <div key={cat.id} id={cat.id} className="dsa-topic-block">
                        <div className="dsa-topic-block-header">
                          <button
                            type="button"
                            className="dsa-topic-toggle-btn"
                            onClick={() =>
                              setExpandedTopics((prev) => ({
                                ...prev,
                                [cat.id]: !(prev[cat.id] ?? true),
                              }))
                            }
                            aria-expanded={isTopicOpen}
                          >
                            <span className="dsa-topic-caret">
                              {isTopicOpen ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                            </span>
                            <span className="dsa-topic-title-text">{cat.title}</span>
                            <span className="dsa-topic-count-badge">
                              {cat.subTopics.length} Subtopics · {catDone}/{catTotal} Done
                            </span>
                          </button>
                        </div>

                        {isTopicOpen && (
                          <div className="dsa-vertical-stack" style={{ gap: "10px", marginTop: "10px" }}>
                            {filteredSubs.map(({ st, matched }) => {
                              const stTotal = st.questions.length;
                              const stDone = st.questions.filter((q) =>
                                isQuestionDone(cat.id, st.id, q.id)
                              ).length;
                              const isSubOpen = isFiltering
                                ? true
                                : (expandedSubTopics[st.id] ?? false);
                              const firstTarget = st.questions[0];

                              return (
                                <div key={st.id} id={st.id} className="interview-subtopic-card">
                                  <div className="interview-subtopic-hdr">
                                    <button
                                      type="button"
                                      className="dsa-topic-toggle-btn"
                                      onClick={() =>
                                        setExpandedSubTopics((prev) => ({
                                          ...prev,
                                          [st.id]: !(prev[st.id] ?? false),
                                        }))
                                      }
                                      aria-expanded={isSubOpen}
                                      style={{ flex: 1, minWidth: 0 }}
                                    >
                                      <span className="dsa-topic-caret">
                                        {isSubOpen ? (
                                          <FiChevronUp size={14} />
                                        ) : (
                                          <FiChevronDown size={14} />
                                        )}
                                      </span>
                                      <span className="interview-subtopic-title">{st.title}</span>
                                      <span className="dsa-topic-count-badge">
                                        {stDone}/{stTotal} Qs
                                      </span>
                                    </button>

                                    {firstTarget && (
                                      <Link
                                        href={`/subjects/${subject.slug}/${st.id}/${firstTarget.id}/`}
                                        className="dsa-topic-open-pill"
                                      >
                                        Open <FiArrowRight size={12} />
                                      </Link>
                                    )}
                                  </div>

                                  {isSubOpen && (
                                    <div className="corecs-concepts-rows">
                                      {matched.map((q, qIdx) => {
                                        const done = isQuestionDone(cat.id, st.id, q.id);
                                        const saved = isBookmarked(q.id);
                                        const normDiff = normalizeDifficulty(q.difficulty);

                                        return (
                                          <div key={q.id} className="dsa-problem-row">
                                            <button
                                              type="button"
                                              className={`dsa-check-btn ${done ? "done" : ""}`}
                                              onClick={() => toggleQuestionRevised(q.id)}
                                              title={done ? "Mark pending" : "Mark completed"}
                                              aria-label={`Toggle completion for ${stripMarkdownInline(q.question)}`}
                                            >
                                              {done ? <FiCheck size={13} /> : <span>{qIdx + 1}</span>}
                                            </button>

                                            <Link
                                              href={`/subjects/${subject.slug}/${st.id}/${q.id}/`}
                                              className="dsa-problem-row-link"
                                            >
                                              <span className="corecs-concept-row-title">
                                                {stripMarkdownInline(q.question)}
                                              </span>
                                              <span
                                                className={`dsa-diff-badge ${
                                                  normDiff === "Easy"
                                                    ? "diff-basic"
                                                    : normDiff === "Medium"
                                                    ? "diff-core"
                                                    : "diff-pro"
                                                }`}
                                              >
                                                {normDiff}
                                              </span>
                                            </Link>

                                            <div className="dsa-row-actions">
                                              <button
                                                type="button"
                                                className={`dsa-mini-bm-btn ${saved ? "bookmarked" : ""}`}
                                                onClick={() => toggleBookmark(q.id)}
                                                title={saved ? "Remove bookmark" : "Bookmark question"}
                                                aria-label={`Bookmark ${stripMarkdownInline(q.question)}`}
                                              >
                                                <FiBookmark size={14} />
                                              </button>
                                              <Link
                                                href={`/subjects/${subject.slug}/${st.id}/${q.id}/`}
                                                className="dsa-open-arrow"
                                                aria-label={`Open ${stripMarkdownInline(q.question)}`}
                                              >
                                                <FiArrowRight size={15} />
                                              </Link>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
