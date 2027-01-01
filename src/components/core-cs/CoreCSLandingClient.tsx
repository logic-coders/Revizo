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
          <span>Granular Concept-by-Concept Curriculum</span>
        </div>
        <h1 className="hero-title">
          Core Computer Science
          <br />
          <span className="hero-title-gradient">Concept-Wise Learning Hub</span>
        </h1>
        <p className="hero-subtitle">
          11 dedicated SEBI Grade A IT subjects in order (Programming, Data Structures, Algorithms,
          Data Analytics, Database Concepts, SQL, Networking, Cyber Security, Data Warehouse, Linux
          &amp; Shell), followed by 8 standalone Core CS subjects — zero piling, zero duplicates.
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
            placeholder={`Search all ${stats.totalConcepts} concepts (e.g., In-Place Sorting, Stable Sorting, Bubble Sort, Data Warehousing, Token Ring, Python DataFrames, awk)...`}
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

      {/* Band 1: SEBI Grade A IT (11 Subjects) + Band 2: Core CS (8 Subjects) */}
      {(["sebi-11", "core-cs"] as const).map((groupKey) => {
        const list = subjects.filter((s) => (s.catalogGroup || "sebi-11") === groupKey);
        if (list.length === 0) return null;
        const isSebi = groupKey === "sebi-11";
        return (
          <section
            key={groupKey}
            className="corecs-subjects-section"
            style={{ marginTop: isSebi ? 0 : "44px" }}
          >
            <div className="section-header" style={{ flexWrap: "wrap", gap: "10px", marginBottom: "20px" }}>
              <h2 className="section-title">
                {isSebi
                  ? `SEBI Grade A IT (${list.length} Subjects)`
                  : `Core CS Subjects (${list.length} Subjects)`}
              </h2>
              <span style={{ fontSize: "0.84rem", color: "var(--text-tertiary)" }}>
                {isSebi
                  ? "Separate canonical repositories in exact study order — zero piling, zero duplicates"
                  : "Operating Systems, COA, Digital Logic, TOC, Compiler Design, Software Engg, Discrete Math & Cloud"}
              </span>
            </div>

            <div className="subjects-grid">
              {list.map((subject, idx) => {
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
                      {subject.icon && (
                        <div
                          className="subject-card-icon"
                          style={{
                            background: `${subject.color}15`,
                            borderColor: `${subject.color}30`,
                          }}
                        >
                          {subject.icon}
                        </div>
                      )}
                      <span className="subject-card-badge">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div>
                      <h3 className="subject-card-title">{subject.title}</h3>
                      <p className="subject-card-tagline">{subject.tagline}</p>

                      {(subject.phase1Weightage || subject.phase2Weightage) && (
                        <div className="corecs-phase-row" style={{ marginTop: "10px", gap: "6px" }}>
                          {subject.phase1Weightage && (
                            <span className="sebi-w-pill p1" title="Official SEBI Phase I weightage">
                              Phase I: {subject.phase1Weightage}
                            </span>
                          )}
                          {subject.phase2Weightage && (
                            <span
                              className={`sebi-w-pill ${
                                subject.phase2Weightage.startsWith("—") ? "muted" : "p2"
                              }`}
                              title="Official SEBI Phase II weightage"
                            >
                              Phase II: {subject.phase2Weightage}
                            </span>
                          )}
                        </div>
                      )}

                      {subject.examRelevance && subject.examRelevance.length > 0 && (
                        <div className="corecs-phase-row" style={{ marginTop: "8px" }}>
                          {subject.examRelevance.map((er) => (
                            <span
                              key={er.exam}
                              className={`corecs-exam-pill prio-${er.priority.toLowerCase()}`}
                              title={er.note || `${er.exam}: ${er.priority} priority`}
                            >
                              {er.exam}: {er.priority}
                            </span>
                          ))}
                        </div>
                      )}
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
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
