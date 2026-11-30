"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  CoreCSDifficulty,
  CoreCSLandingSearchItem,
  CoreCSSubjectCardSummary,
} from "@/types/core-cs";
import { useBookmarks } from "@/components/BookmarkProvider";
import { FiSearch, FiBook, FiCheckCircle, FiLayers } from "react-icons/fi";

interface CoreCSLandingClientProps {
  stats: {
    totalSubjects: number;
    totalModules: number;
    totalTopics: number;
    totalConcepts: number;
    totalRevisionQuestions: number;
  };
  subjects: CoreCSSubjectCardSummary[];
  searchItems: CoreCSLandingSearchItem[];
}

export default function CoreCSLandingClient({
  stats,
  subjects,
  searchItems,
}: CoreCSLandingClientProps) {
  const [query, setQuery] = useState("");
  const [diffFilter, setDiffFilter] = useState<"All" | CoreCSDifficulty>("All");
  const { isConceptCompleted } = useBookmarks();

  const totalCompleted = useMemo(() => {
    let count = 0;
    for (const s of subjects) {
      for (const ref of s.conceptRefs) {
        if (isConceptCompleted(ref.conceptId)) count++;
      }
    }
    return count;
  }, [subjects, isConceptCompleted]);

  const overallPct =
    stats.totalConcepts === 0 ? 0 : Math.round((totalCompleted / stats.totalConcepts) * 100);

  const filteredConcepts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && diffFilter === "All") return [];

    return searchItems
      .filter((item) => {
        const matchDiff = diffFilter === "All" || item.difficulty === diffFilter;
        const matchQuery =
          !q ||
          item.conceptTitle.toLowerCase().includes(q) ||
          item.topicTitle.toLowerCase().includes(q) ||
          item.moduleTitle.toLowerCase().includes(q) ||
          (item.subtopic && item.subtopic.toLowerCase().includes(q)) ||
          item.subjectTitle.toLowerCase().includes(q) ||
          item.syllabusTags.some((tag) => tag.toLowerCase().includes(q));
        return matchDiff && matchQuery;
      })
      .slice(0, 48);
  }, [query, diffFilter, searchItems]);

  const isFiltering = query.trim().length > 0 || diffFilter !== "All";

  return (
    <div className="corecs-landing-container">
      {/* Hero Banner */}
      <section className="hero" style={{ paddingTop: "24px", paddingBottom: "32px" }}>
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          <span>Granular Concept-by-Concept Curriculum · Exam Weightage Aligned</span>
        </div>
        <h1 className="hero-title">
          Core Computer Science
          <br />
          <span className="hero-title-gradient">Concept-Wise Learning Hub</span>
        </h1>
        <p className="hero-subtitle">
          Every topic across DSA, Algorithms, Operating Systems, COA, Computer Networks, DBMS &amp;
          SQL, and Cyber Security decomposed into individual dedicated concept pages—complete with
          worked examples, concept-specific diagrams, walkthroughs, exam notes &amp; quick checks.
        </p>

        <div className="hero-stats" style={{ marginTop: "26px" }}>
          <div className="hero-stat">
            <div className="hero-stat-value">{stats.totalSubjects}</div>
            <div className="hero-stat-label" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <FiLayers size={13} /> Subjects ({stats.totalModules} Modules)
            </div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{stats.totalConcepts}</div>
            <div className="hero-stat-label" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <FiBook size={13} /> Individual Concepts ({stats.totalTopics} Topics)
            </div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{stats.totalRevisionQuestions}</div>
            <div className="hero-stat-label" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <FiCheckCircle size={13} /> Quick Checks ({overallPct}% Learned)
            </div>
          </div>
        </div>
      </section>

      {/* Instant Filter & Search Bar */}
      <section className="corecs-filter-bar">
        <div className="corecs-search-box">
          <FiSearch size={17} />
          <input
            type="text"
            placeholder="Filter individual concepts across all 7 subjects (e.g., INNER JOIN, Recursive CTE, ROW_NUMBER, Banker's, CIDR, AVL, AES)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="corecs-search-input"
          />
          {query && (
            <button
              type="button"
              className="corecs-clear-btn"
              onClick={() => setQuery("")}
            >
              Clear
            </button>
          )}
        </div>

        <div className="corecs-diff-filters" role="group" aria-label="Filter concepts by difficulty">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`corecs-filter-chip ${diffFilter === lvl ? "active" : ""}`}
              onClick={() => setDiffFilter(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>
      </section>

      {/* Filtered Search Results */}
      {isFiltering && (
        <section className="corecs-filtered-results">
          <div className="corecs-section-subhdr">
            <h2>
              Matching Concepts ({filteredConcepts.length}
              {filteredConcepts.length === 48 ? "+ showing top 48" : ""})
            </h2>
          </div>

          {filteredConcepts.length === 0 ? (
            <div className="corecs-empty-state">
              No concepts matched your filter. Try keywords like <code>INNER JOIN</code>,{" "}
              <code>Paging</code>, <code>CIDR</code>, <code>RSA</code>, or <code>Kadane</code>.
            </div>
          ) : (
            <div className="corecs-concept-hit-grid">
              {filteredConcepts.map((item) => {
                const done = isConceptCompleted(item.conceptId);
                return (
                  <Link
                    key={item.conceptId}
                    href={`/core-cs/${item.subjectSlug}/${item.topicId}/${item.conceptId}/`}
                    className="corecs-concept-hit-card"
                  >
                    <div className="corecs-hit-meta">
                      <span className="corecs-hit-subj" style={{ color: item.subjectColor }}>
                        {item.subjectTitle}
                      </span>
                      <span className={`corecs-diff-pill diff-${item.difficulty.toLowerCase()}`}>
                        {item.difficulty}
                      </span>
                    </div>
                    <h3 className="corecs-hit-title">{item.conceptTitle}</h3>
                    <div className="corecs-hit-footer">
                      <span>{item.topicTitle}</span>
                      <span>
                        {done ? "✓ Learned" : `${item.revisionCount} Q · ${item.readMins}m`}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 7 Core CS Subjects Grid */}
      <section className="corecs-subjects-section">
        <div className="section-header" style={{ flexWrap: "wrap", gap: "10px", marginBottom: "22px" }}>
          <h2 className="section-title">Choose Your Core CS Subject</h2>
          <span style={{ fontSize: "0.84rem", color: "var(--text-tertiary)" }}>
            Progress &amp; learned concepts saved automatically in your browser
          </span>
        </div>

        <div className="subjects-grid">
          {subjects.map((subject, idx) => {
            const doneC = subject.conceptRefs.filter((r) =>
              isConceptCompleted(r.conceptId)
            ).length;
            const pct =
              subject.conceptCount === 0
                ? 0
                : Math.round((doneC / subject.conceptCount) * 100);
            const resumeRef =
              subject.conceptRefs.find((r) => !isConceptCompleted(r.conceptId)) ??
              subject.conceptRefs[0];

            return (
              <div
                key={subject.id}
                className="subject-card"
                style={{ "--card-gradient": subject.gradient, cursor: "default" } as React.CSSProperties}
              >
                <div className="corecs-card-top">
                  <div
                    className="subject-card-icon"
                    style={{
                      background: `${subject.color}15`,
                      borderColor: `${subject.color}30`,
                    }}
                  >
                    {subject.icon}
                  </div>
                  <span className="subject-card-badge">
                    {subject.examWeightage ? "Exam Priority" : `Foundation ${idx + 1}`}
                  </span>
                </div>

                <div>
                  <h3 className="subject-card-title">{subject.title}</h3>
                  <p className="subject-card-tagline">{subject.tagline}</p>
                </div>

                <div style={{ marginTop: "auto" }}>
                  <div className="corecs-progress-labels">
                    <span>
                      {subject.moduleCount} modules · {subject.conceptCount} concepts ·{" "}
                      {subject.revisionCount} checks
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${pct}%`, background: subject.color }}
                    />
                  </div>
                </div>

                <div className="corecs-unified-card-footer">
                  {resumeRef && (
                    <Link
                      href={`/core-cs/${subject.slug}/${resumeRef.topicId}/${resumeRef.conceptId}/`}
                      className="subject-card-cta"
                      style={{ textDecoration: "none", marginTop: 0 }}
                    >
                      <span>{doneC > 0 ? "Continue studying" : "Start studying"}</span>
                      <span>→</span>
                    </Link>
                  )}
                  <Link href={`/core-cs/${subject.slug}/`} className="corecs-syllabus-pill-link">
                    Syllabus
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
