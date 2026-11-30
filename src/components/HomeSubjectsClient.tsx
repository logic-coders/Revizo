"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Subject } from "@/types";
import { useBookmarks } from "@/components/BookmarkProvider";
import { FiSearch } from "react-icons/fi";

interface HomeSubjectsClientProps {
  subjects: Subject[];
}

export default function HomeSubjectsClient({ subjects }: HomeSubjectsClientProps) {
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"All" | "Beginner" | "Intermediate" | "Advanced">("All");
  const { isQuestionRevised, isRevised } = useBookmarks();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      const matchesLevel =
        levelFilter === "All" || s.difficulty.toLowerCase().includes(levelFilter.toLowerCase());
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.categories.some(
          (cat) =>
            cat.title.toLowerCase().includes(q) ||
            cat.subTopics.some((st) => st.title.toLowerCase().includes(q))
        );
      return matchesLevel && matchesQuery;
    });
  }, [subjects, query, levelFilter]);

  return (
    <>
      <div className="section-header" style={{ flexWrap: "wrap", gap: "14px", marginBottom: "18px" }}>
        <h2 className="section-title">Choose Your Subject</h2>
        <span style={{ fontSize: "0.84rem", color: "var(--text-tertiary)" }}>
          Showing {filtered.length} of {subjects.length} interview tracks
        </span>
      </div>

      {/* Lightweight Frontend Filter Bar (matching Core CS UI) */}
      <div className="corecs-filter-bar" style={{ marginTop: 0, marginBottom: "24px" }}>
        <div className="corecs-search-box">
          <FiSearch size={17} />
          <input
            type="text"
            placeholder="Filter interview subjects or topics (e.g., Spring Boot, Kafka, SQL, RAG)..."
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

        <div className="corecs-diff-filters" role="group" aria-label="Filter interview subjects by level">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`corecs-filter-chip ${levelFilter === lvl ? "active" : ""}`}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="subjects-grid">
        {filtered.map((subject) => {
          const hasContent = subject.categories.length > 0;
          const CardWrapper = hasContent ? Link : "div";

          const allQs = subject.categories.flatMap((cat) =>
            cat.subTopics.flatMap((topic) =>
              (topic.questions || []).map((q) => ({
                id: q.id,
                topicKey: `${subject.slug}/${cat.id}/${topic.id}`,
              }))
            )
          );
          const totalQuestions = allQs.length;
          const totalTopics = subject.categories.reduce(
            (acc, cat) => acc + cat.subTopics.length,
            0
          );
          const doneCount = allQs.filter(
            (q) => isQuestionRevised(q.id) || isRevised(q.topicKey)
          ).length;
          const pct = totalQuestions === 0 ? 0 : Math.round((doneCount / totalQuestions) * 100);

          return (
            <CardWrapper
              key={subject.id}
              href={hasContent ? `/subjects/${subject.slug}/` : "#"}
              className="subject-card"
              style={{ "--card-gradient": subject.gradient } as React.CSSProperties}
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
                <span className="subject-card-badge">{subject.difficulty}</span>
              </div>

              <div>
                <h3 className="subject-card-title">{subject.title}</h3>
                <p className="subject-card-tagline">{subject.tagline}</p>
              </div>

              {totalQuestions > 0 && (
                <div style={{ marginTop: "auto" }}>
                  <div className="corecs-progress-labels">
                    <span>
                      {totalTopics} topics · {doneCount}/{totalQuestions} revised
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
              )}

              {hasContent ? (
                <div className="subject-card-cta">
                  <span>{doneCount > 0 ? "Continue prep" : "Explore now"}</span>
                  <span>→</span>
                </div>
              ) : (
                <div className="coming-soon-overlay">
                  <span className="coming-soon-tag">Coming Soon</span>
                </div>
              )}
            </CardWrapper>
          );
        })}
      </div>
    </>
  );
}
