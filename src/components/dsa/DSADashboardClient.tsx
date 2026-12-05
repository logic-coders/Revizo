"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  DSADashboardStats,
  DSADifficulty,
  DSAModuleMeta,
  DSAProblemSummary,
} from "@/types/dsa";
import { useBookmarks } from "@/components/BookmarkProvider";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBookmark,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiExternalLink,
  FiPlay,
  FiSearch,
} from "react-icons/fi";

interface DSADashboardClientProps {
  stats: DSADashboardStats;
  modules: DSAModuleMeta[];
  summaries: DSAProblemSummary[];
}

type StatusFilter = "All" | "Pending" | "Completed" | "Bookmarked";
type DiffFilter = "All" | DSADifficulty;

const DIFFICULTY_DISPLAY: Record<DSADifficulty, string> = {
  Basic: "Basic / Easy",
  Core: "Core / Medium",
  Pro: "Pro / Hard",
  Unspecified: "Standard",
};

export default function DSADashboardClient({
  stats,
  modules,
  summaries,
}: DSADashboardClientProps) {
  const {
    isDSAProblemCompleted,
    toggleDSAProblemCompleted,
    isBookmarked,
    toggleBookmark,
  } = useBookmarks();

  const [query, setQuery] = useState("");
  const [diffFilter, setDiffFilter] = useState<DiffFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    modules.forEach((m, i) => {
      init[m.slug] = i < 3;
    });
    return init;
  });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    modules.slice(0, 3).forEach((m) => {
      m.topics.forEach((t) => {
        init[t.id] = true;
      });
    });
    return init;
  });

  const summaryById = useMemo(
    () => new Map<string, DSAProblemSummary>(summaries.map((s) => [s.id, s])),
    [summaries]
  );

  // Dashboard completion metrics
  const metrics = useMemo(() => {
    let completed = 0;
    let basicDone = 0;
    let coreDone = 0;
    let proDone = 0;

    for (const s of summaries) {
      if (isDSAProblemCompleted(s.id)) {
        completed++;
        if (s.difficulty === "Basic") basicDone++;
        else if (s.difficulty === "Core") coreDone++;
        else if (s.difficulty === "Pro") proDone++;
      }
    }

    const total = summaries.length;
    const pending = Math.max(0, total - completed);
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    const resumeTarget = summaries.find((s) => !isDSAProblemCompleted(s.id)) || summaries[0];

    return {
      total,
      completed,
      pending,
      pct,
      basicDone,
      coreDone,
      proDone,
      resumeTarget,
    };
  }, [summaries, isDSAProblemCompleted]);

  const normalizedQ = query.trim().toLowerCase();
  const isFiltering =
    normalizedQ.length > 0 || diffFilter !== "All" || statusFilter !== "All";

  const matchesFilters = (s: DSAProblemSummary): boolean => {
    if (diffFilter !== "All" && s.difficulty !== diffFilter) return false;
    const done = isDSAProblemCompleted(s.id);
    if (statusFilter === "Completed" && !done) return false;
    if (statusFilter === "Pending" && done) return false;
    if (statusFilter === "Bookmarked" && !isBookmarked(s.id)) return false;
    if (normalizedQ) {
      const hay =
        `${s.title} ${s.moduleTitle} ${s.topicTitle} ${s.patternTags.join(" ")}`.toLowerCase();
      if (!hay.includes(normalizedQ)) return false;
    }
    return true;
  };

  const expandAll = (open: boolean) => {
    const nextMods: Record<string, boolean> = {};
    const nextTopics: Record<string, boolean> = {};
    for (const m of modules) {
      nextMods[m.slug] = open;
      for (const t of m.topics) {
        nextTopics[t.id] = open;
      }
    }
    setExpandedModules(nextMods);
    setExpandedTopics(nextTopics);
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
        <span>DSA Coding Repository</span>
      </div>

      {/* Hero Dashboard Card */}
      <header className="corecs-subject-hero">
        <div className="corecs-subject-hero-top">
          <div
            className="subject-card-icon"
            style={{
              width: "56px",
              height: "56px",
              fontSize: "1.8rem",
              background: "#6366f118",
              borderColor: "#6366f140",
            }}
          >
            🧩
          </div>
          <div style={{ flex: 1, minWidth: "240px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
              <span className="dsa-source-pill">Structured DSA Coding Roadmap · Sorting → Maths</span>
              <span className="dsa-learning-ref-badge">
                Verified LeetCode &amp; GeeksforGeeks Solve Links
              </span>
            </div>
            <h1 className="corecs-subject-hero-title">
              Data Structures &amp; Algorithms (Interview Repository)
            </h1>
            <p className="corecs-subject-hero-desc">
              Master coding interviews sequentially from basic programming foundations to dynamic
              programming, graphs, and advanced strings. Every problem includes the original
              specification, Brute Force → Optimized derivations, bespoke execution diagrams, and
              independently switchable verified C++17 &amp; Java solutions.
            </p>
          </div>
        </div>

        <div className="corecs-subject-hero-footer">
          <div style={{ flex: 1, minWidth: "220px" }}>
            <div className="corecs-progress-labels">
              <span>
                Overall Sheet Progress: <strong>{metrics.completed}</strong> / {metrics.total}{" "}
                solved ({metrics.pending} pending)
              </span>
              <span>{metrics.pct}%</span>
            </div>
            <div className="progress-bar-container" style={{ height: "8px" }}>
              <div
                className="progress-bar-fill"
                style={{ width: `${metrics.pct}%`, background: "#6366f1" }}
              />
            </div>
          </div>

          {metrics.resumeTarget && (
            <Link
              href={`/subjects/dsa/${metrics.resumeTarget.topicId}/${metrics.resumeTarget.id}/`}
              className="corecs-btn-primary"
              style={{ flex: "none", padding: "10px 18px" }}
            >
              <FiPlay size={14} />
              <span>
                {metrics.completed > 0 ? "Continue Next Unsolved" : "Start from Problem #1"}
              </span>
            </Link>
          )}
        </div>

        {/* Section 8 Dashboard Metrics Grid */}
        <div className="dsa-dashboard-stats-grid">
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Total Modules</span>
            <strong className="dsa-stat-value">{stats.totalModules}</strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Total Questions</span>
            <strong className="dsa-stat-value">{metrics.total}</strong>
          </div>
          <div className="dsa-stat-card dsa-stat-success">
            <span className="dsa-stat-label">Completed</span>
            <strong className="dsa-stat-value">{metrics.completed}</strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Pending</span>
            <strong className="dsa-stat-value">{metrics.pending}</strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Basic / Easy</span>
            <strong className="dsa-stat-value">
              {metrics.basicDone} / {stats.basicCount}
            </strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Core / Medium</span>
            <strong className="dsa-stat-value">
              {metrics.coreDone} / {stats.coreCount}
            </strong>
          </div>
          <div className="dsa-stat-card">
            <span className="dsa-stat-label">Pro / Hard</span>
            <strong className="dsa-stat-value">
              {metrics.proDone} / {stats.proCount}
            </strong>
          </div>
          <div className="dsa-stat-card dsa-stat-accent">
            <span className="dsa-stat-label">Completion %</span>
            <strong className="dsa-stat-value">{metrics.pct}%</strong>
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
              placeholder="Search problem title, module, topic, or pattern (e.g., Kadane, Two Sum, LRU)..."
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
            {(["All", "Basic", "Core", "Pro"] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={`corecs-filter-chip ${diffFilter === d ? "active" : ""}`}
                onClick={() => setDiffFilter(d)}
              >
                {d === "All" ? "All Levels" : DIFFICULTY_DISPLAY[d]}
              </button>
            ))}
          </div>

          <div className="corecs-diff-filters" role="group" aria-label="Filter by completion status">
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

      {/* Expandable 20-Module Roadmap List */}
      <div className="corecs-module-list">
        {modules.map((mod) => {
          const allModProblems = mod.topics
            .flatMap((t) => t.problemIds)
            .map((pid) => summaryById.get(pid))
            .filter((s): s is DSAProblemSummary => Boolean(s));

          const visibleTopics = mod.topics
            .map((topic) => {
              const items = topic.problemIds
                .map((pid) => summaryById.get(pid))
                .filter((s): s is DSAProblemSummary => Boolean(s));
              const matched = isFiltering ? items.filter(matchesFilters) : items;
              return { topic, allItems: items, matchedItems: matched };
            })
            .filter(({ matchedItems }) => matchedItems.length > 0);

          if (visibleTopics.length === 0) return null;

          const modDone = allModProblems.filter((s) => isDSAProblemCompleted(s.id)).length;
          const modTotal = allModProblems.length;
          const modPct = modTotal === 0 ? 0 : Math.round((modDone / modTotal) * 100);
          const isModOpen = isFiltering ? true : Boolean(expandedModules[mod.slug]);

          return (
            <section key={mod.slug} id={mod.slug} className="corecs-module-card">
              <button
                type="button"
                className="corecs-module-accordion-btn"
                onClick={() =>
                  setExpandedModules((prev) => ({
                    ...prev,
                    [mod.slug]: !prev[mod.slug],
                  }))
                }
                aria-expanded={isModOpen}
              >
                <div className="corecs-module-hdr-left">
                  <span
                    className="corecs-module-badge"
                    style={{
                      background: `${mod.color}1a`,
                      color: mod.color,
                      borderColor: `${mod.color}40`,
                    }}
                  >
                    {mod.icon} Step {mod.order}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <h2 className="corecs-module-title">{mod.title}</h2>
                    <p className="dsa-module-subdesc">{mod.description}</p>
                  </div>
                </div>

                <div className="corecs-module-hdr-right">
                  <div className="dsa-module-progress-wrap">
                    <span className="corecs-topic-progress-chip">
                      Completed: {modDone} / {modTotal} ({modPct}%)
                    </span>
                    <div className="progress-bar-container" style={{ width: "120px", height: "5px", marginTop: "5px" }}>
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${modPct}%`, background: mod.color }}
                      />
                    </div>
                  </div>
                  {isModOpen ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                </div>
              </button>

              {isModOpen && (
                <div className="corecs-module-body">
                  {visibleTopics.map(({ topic, allItems, matchedItems }) => {
                    const topicDone = allItems.filter((s) => isDSAProblemCompleted(s.id)).length;
                    const isTopicOpen = isFiltering
                      ? true
                      : (expandedTopics[topic.id] ?? true);

                    return (
                      <div key={topic.id} id={topic.id} className="dsa-topic-block">
                        <div className="dsa-topic-block-header">
                          <button
                            type="button"
                            className="dsa-topic-toggle-btn"
                            onClick={() =>
                              setExpandedTopics((prev) => ({
                                ...prev,
                                [topic.id]: !(prev[topic.id] ?? true),
                              }))
                            }
                            aria-expanded={isTopicOpen}
                          >
                            <span className="dsa-topic-caret">
                              {isTopicOpen ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                            </span>
                            <span className="dsa-topic-title-text">{topic.title}</span>
                            {allItems.length > 0 && (
                              <span className="dsa-topic-count-badge">
                                Completed: {topicDone} / {allItems.length}
                              </span>
                            )}
                          </button>
                        </div>

                        {isTopicOpen && matchedItems.length > 0 && (
                          <div className="corecs-concepts-rows">
                            {matchedItems.map((prob) => {
                              const done = isDSAProblemCompleted(prob.id);
                              const saved = isBookmarked(prob.id);

                              return (
                                <div key={prob.id} className="dsa-problem-row">
                                  <button
                                    type="button"
                                    className={`dsa-check-btn ${done ? "done" : ""}`}
                                    onClick={() => toggleDSAProblemCompleted(prob.id)}
                                    title={done ? "Mark as unsolved" : "Mark as completed"}
                                    aria-label={`Toggle completion for ${prob.title}`}
                                  >
                                    {done ? <FiCheck size={13} /> : <span>#{prob.sequenceNumber}</span>}
                                  </button>

                                  <Link
                                    href={`/subjects/dsa/${prob.topicId}/${prob.id}/`}
                                    className="dsa-problem-row-link"
                                  >
                                    <span className="corecs-concept-row-title">{prob.title}</span>
                                    <span className={`dsa-diff-badge diff-${prob.difficulty.toLowerCase()}`}>
                                      {DIFFICULTY_DISPLAY[prob.difficulty]}
                                    </span>
                                  </Link>

                                  <div className="dsa-row-actions">
                                    {prob.leetcodeUrl && (
                                      <a
                                        href={prob.leetcodeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="dsa-mini-ext-btn dsa-mini-lc"
                                        title="Solve on LeetCode"
                                      >
                                        LeetCode <FiExternalLink size={11} />
                                      </a>
                                    )}
                                    {prob.gfgUrl && (
                                      <a
                                        href={prob.gfgUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="dsa-mini-ext-btn dsa-mini-gfg"
                                        title="Solve on GeeksforGeeks"
                                      >
                                        GFG <FiExternalLink size={11} />
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      className={`dsa-mini-bm-btn ${saved ? "bookmarked" : ""}`}
                                      onClick={() => toggleBookmark(prob.id)}
                                      title={saved ? "Remove bookmark" : "Bookmark question"}
                                      aria-label={`Bookmark ${prob.title}`}
                                    >
                                      <FiBookmark size={14} />
                                    </button>
                                    <Link
                                      href={`/subjects/dsa/${prob.topicId}/${prob.id}/`}
                                      className="dsa-open-arrow"
                                      aria-label={`Open solution for ${prob.title}`}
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
            </section>
          );
        })}
      </div>
    </div>
  );
}
