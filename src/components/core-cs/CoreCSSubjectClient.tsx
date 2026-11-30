"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CoreCSNavModule, CoreCSSubjectMeta } from "@/types/core-cs";
import { useBookmarks } from "@/components/BookmarkProvider";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiClock,
  FiPlay,
  FiSearch,
} from "react-icons/fi";

interface CoreCSSubjectClientProps {
  subject: CoreCSSubjectMeta;
  modules: CoreCSNavModule[];
}

export default function CoreCSSubjectClient({
  subject,
  modules,
}: CoreCSSubjectClientProps) {
  const { isConceptCompleted } = useBookmarks();
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    modules.forEach((m, idx) => {
      init[m.id] = idx < 2;
    });
    return init;
  });
  const [searchQuery, setSearchQuery] = useState("");

  const flatConcepts = useMemo(() => {
    const list: { moduleId: string; topicId: string; conceptId: string; title: string }[] = [];
    for (const m of modules) {
      for (const t of m.topics) {
        for (const c of t.concepts) {
          list.push({ moduleId: m.id, topicId: t.id, conceptId: c.id, title: c.title });
        }
      }
    }
    return list;
  }, [modules]);

  const completedCount = flatConcepts.filter((f) => isConceptCompleted(f.conceptId)).length;
  const pct =
    flatConcepts.length === 0 ? 0 : Math.round((completedCount / flatConcepts.length) * 100);
  const resumeTarget =
    flatConcepts.find((f) => !isConceptCompleted(f.conceptId)) || flatConcepts[0];

  const q = searchQuery.trim().toLowerCase();

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const expandAll = (open: boolean) => {
    const next: Record<string, boolean> = {};
    for (const m of modules) next[m.id] = open;
    setExpandedModules(next);
  };

  return (
    <div className="corecs-landing-container">
      <div className="corecs-breadcrumb-bar">
        <Link href="/core-cs/" className="corecs-back-link">
          <FiArrowLeft size={14} />
          <span>Core CS Hub</span>
        </Link>
        <span className="breadcrumb-sep">/</span>
        <span>{subject.title}</span>
      </div>

      {/* Subject Hero Card */}
      <header className="corecs-subject-hero">
        <div className="corecs-subject-hero-top">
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
          <div style={{ flex: 1, minWidth: "240px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "6px" }}>
              {subject.examWeightage ? (
                <span className="corecs-weight-badge">{subject.examWeightage}</span>
              ) : (
                <span className="corecs-foundation-badge">
                  Core CS Foundation Subject (No separate exam weight specified)
                </span>
              )}
              <span className="corecs-topic-progress-chip">
                {modules.length} Modules · {modules.reduce((a, m) => a + m.topics.length, 0)} Topics ·{" "}
                {flatConcepts.length} Individual Concepts
              </span>
            </div>
            <h1 className="corecs-subject-hero-title">{subject.title}</h1>
            <p className="corecs-subject-hero-desc">{subject.description}</p>
          </div>
        </div>

        <div className="corecs-subject-hero-footer">
          <div style={{ flex: 1, minWidth: "220px" }}>
            <div className="corecs-progress-labels">
              <span>
                Overall Progress: <strong>{completedCount}</strong> / {flatConcepts.length} concepts
                completed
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

          {resumeTarget && (
            <Link
              href={`/core-cs/${subject.slug}/${resumeTarget.topicId}/${resumeTarget.conceptId}/`}
              className="corecs-btn-primary"
            >
              <FiPlay size={14} />
              <span>{completedCount > 0 ? "Resume Learning" : "Start Concept 1"}</span>
            </Link>
          )}
        </div>
      </header>

      {/* Filter & Module Expand Controls */}
      <div className="corecs-subject-controls">
        <div className="corecs-search-box" style={{ flex: 1 }}>
          <FiSearch size={16} />
          <input
            type="text"
            placeholder={`Search concepts inside ${subject.shortTitle}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="corecs-search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="corecs-clear-btn"
              onClick={() => setSearchQuery("")}
            >
              Clear
            </button>
          )}
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            className="corecs-filter-chip"
            onClick={() => expandAll(true)}
          >
            Expand All Modules
          </button>
          <button
            type="button"
            className="corecs-filter-chip"
            onClick={() => expandAll(false)}
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Expandable Module -> Topic -> Subtopic -> Individual Concept List */}
      <div className="corecs-module-list">
        {modules.map((mod) => {
          const filteredTopics = mod.topics
            .map((topic) => {
              const matchingConcepts = q
                ? topic.concepts.filter(
                    (c) =>
                      c.title.toLowerCase().includes(q) ||
                      (c.subtopic && c.subtopic.toLowerCase().includes(q)) ||
                      topic.title.toLowerCase().includes(q) ||
                      mod.title.toLowerCase().includes(q)
                  )
                : topic.concepts;
              return { ...topic, matchingConcepts };
            })
            .filter((t) => t.matchingConcepts.length > 0);

          if (q && filteredTopics.length === 0) return null;

          const modConcepts = mod.topics.flatMap((t) => t.concepts);
          const doneInMod = modConcepts.filter((c) => isConceptCompleted(c.id)).length;
          const isOpen = q ? true : Boolean(expandedModules[mod.id]);

          return (
            <section key={mod.id} id={mod.id} className="corecs-module-card">
              <button
                type="button"
                className="corecs-module-accordion-btn"
                onClick={() => toggleModule(mod.id)}
                aria-expanded={isOpen}
              >
                <div className="corecs-module-hdr-left">
                  <span className="corecs-module-badge">{mod.topics.length} Topics</span>
                  <h2 className="corecs-module-title">{mod.title}</h2>
                </div>
                <div className="corecs-module-hdr-right">
                  <span className="corecs-topic-progress-chip">
                    {doneInMod}/{modConcepts.length} Learned
                  </span>
                  {isOpen ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                </div>
              </button>

              {isOpen && (
                <div className="corecs-module-body">
                  {filteredTopics.map((topic) => {
                    const doneInTopic = topic.concepts.filter((c) =>
                      isConceptCompleted(c.id)
                    ).length;

                    // Group concepts cleanly by optional subtopic
                    const groups: { subtopic: string | null; concepts: typeof topic.matchingConcepts }[] =
                      [];
                    for (const c of topic.matchingConcepts) {
                      const sub = c.subtopic ?? null;
                      const lastGroup = groups[groups.length - 1];
                      if (!lastGroup || lastGroup.subtopic !== sub) {
                        groups.push({ subtopic: sub, concepts: [c] });
                      } else {
                        lastGroup.concepts.push(c);
                      }
                    }

                    return (
                      <div key={topic.id} id={topic.id} className="corecs-topic-panel">
                        <div className="corecs-topic-panel-header">
                          <div>
                            <h3 className="corecs-topic-panel-title">{topic.title}</h3>
                            <p className="corecs-topic-panel-summary">{topic.summary}</p>
                          </div>
                          <span className="corecs-topic-progress-chip">
                            {doneInTopic}/{topic.concepts.length} Done
                          </span>
                        </div>

                        <div className="corecs-concepts-rows">
                          {groups.map((grp, gIdx) => (
                            <div key={`${topic.id}-grp-${gIdx}`} className="corecs-subtopic-group">
                              {grp.subtopic && (
                                <div className="corecs-subtopic-label">{grp.subtopic}</div>
                              )}
                              {grp.concepts.map((concept, cIdx) => {
                                const done = isConceptCompleted(concept.id);
                                return (
                                  <Link
                                    key={concept.id}
                                    href={`/core-cs/${subject.slug}/${topic.id}/${concept.id}/`}
                                    className={`corecs-concept-row ${done ? "done" : ""}`}
                                  >
                                    <div className="corecs-concept-row-left">
                                      <span className={`corecs-row-badge ${done ? "done" : ""}`}>
                                        {done ? <FiCheck size={13} /> : cIdx + 1}
                                      </span>
                                      <div>
                                        <div className="corecs-concept-row-title">
                                          {concept.title}
                                        </div>
                                        <div className="corecs-concept-row-meta">
                                          <span
                                            className={`corecs-diff-pill diff-${concept.difficulty.toLowerCase()}`}
                                          >
                                            {concept.difficulty}
                                          </span>
                                          <span className="corecs-meta-dot">·</span>
                                          <span
                                            style={{
                                              display: "inline-flex",
                                              alignItems: "center",
                                              gap: "4px",
                                            }}
                                          >
                                            <FiClock size={12} /> {concept.estimatedReadMins}m
                                          </span>
                                          <span className="corecs-meta-dot">·</span>
                                          <span>{concept.revisionCount} Quick Check</span>
                                        </div>
                                      </div>
                                    </div>
                                    <FiArrowRight size={16} className="corecs-row-arrow" />
                                  </Link>
                                );
                              })}
                            </div>
                          ))}
                        </div>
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
