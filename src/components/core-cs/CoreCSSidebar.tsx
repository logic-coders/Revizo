"use client";

import { useState } from "react";
import Link from "next/link";
import { CoreCSNavModule, CoreCSSubjectMeta } from "@/types/core-cs";
import { useBookmarks } from "@/components/BookmarkProvider";
import {
  FiBookOpen,
  FiChevronDown,
  FiChevronUp,
  FiCheck,
  FiSidebar,
  FiArrowLeft,
  FiFolder,
  FiX,
} from "react-icons/fi";

interface CoreCSSidebarProps {
  subject: CoreCSSubjectMeta;
  modules: CoreCSNavModule[];
  activeModuleId: string;
  activeTopicId: string;
  activeConceptId: string;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function CoreCSSidebar({
  subject,
  modules,
  activeModuleId,
  activeTopicId,
  activeConceptId,
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
}: CoreCSSidebarProps) {
  const [moduleOverrides, setModuleOverrides] = useState<Record<string, boolean>>({});
  const [topicOverrides, setTopicOverrides] = useState<Record<string, boolean>>({});
  const [sectionOverrides, setSectionOverrides] = useState<Record<string, boolean>>({});
  const { isConceptCompleted } = useBookmarks();

  const toggleSection = (secId: string, defaultOpen: boolean) => {
    setSectionOverrides((prev) => {
      const current = prev[secId] ?? defaultOpen;
      return { ...prev, [secId]: !current };
    });
  };

  const toggleModule = (modId: string) => {
    setModuleOverrides((prev) => {
      const current = prev[modId] ?? modId === activeModuleId;
      return { ...prev, [modId]: !current };
    });
  };

  const toggleTopic = (topicId: string) => {
    setTopicOverrides((prev) => {
      const current = prev[topicId] ?? topicId === activeTopicId;
      return { ...prev, [topicId]: !current };
    });
  };

  const totalTopics = modules.reduce((acc, m) => acc + m.topics.length, 0);
  const totalConcepts = modules.reduce(
    (acc, m) => acc + m.topics.reduce((tAcc, t) => tAcc + t.concepts.length, 0),
    0
  );
  const completedCount = modules.reduce(
    (acc, m) =>
      acc +
      m.topics.reduce(
        (tAcc, t) => tAcc + t.concepts.filter((c) => isConceptCompleted(c.id)).length,
        0
      ),
    0
  );
  const progress =
    totalConcepts === 0 ? 0 : Math.round((completedCount / totalConcepts) * 100);

  // Group contiguous modules sharing a sectionId so multi-subject repos (e.g., OS/COA/CN, DBMS/SQL/DW)
  // render cleanly separated major sections while keeping identical navigation structure everywhere.
  const sections: {
    id: string;
    title?: string;
    modules: CoreCSNavModule[];
  }[] = [];
  for (const mod of modules) {
    const secId = mod.sectionId || "__default__";
    const last = sections[sections.length - 1];
    if (last && last.id === secId) {
      last.modules.push(mod);
    } else {
      sections.push({
        id: secId,
        title: mod.sectionTitle,
        modules: [mod],
      });
    }
  }
  const hasNamedSections = sections.some((s) => Boolean(s.title));

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""} ${isCollapsed ? "collapsed" : ""}`}>
        {/* Top Navigation Header */}
        <div className="sidebar-header">
          <div style={{ marginBottom: "10px" }}>
            <Link href="/core-cs/" className="corecs-sidebar-back" onClick={onClose}>
              <FiArrowLeft size={13} />
              <span>Core CS Subjects</span>
            </Link>
          </div>

          <div className="sidebar-header-top">
            <div className="sidebar-subject-info">
              {subject.icon && (
                <div
                  className="sidebar-subject-icon"
                  style={{
                    background: `${subject.color}18`,
                    borderColor: `${subject.color}40`,
                  }}
                >
                  {subject.icon}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div className="sidebar-subject-name">{subject.shortTitle}</div>
                <div className="sidebar-subject-count">
                  {modules.length} modules · {totalTopics} topics · {totalConcepts} concepts
                </div>
              </div>
            </div>

            {onToggleCollapse && (
              <button
                type="button"
                className="sidebar-collapse-btn"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <FiSidebar size={16} />
              </button>
            )}
            <button
              type="button"
              className="sidebar-mobile-close-btn"
              onClick={onClose}
              title="Close navigation"
              aria-label="Close navigation"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation: Section -> Module -> Topic -> Subtopic -> Concept */}
        <nav className="sidebar-nav">
          {sections.map((section) => {
            const sectionHasActive = section.modules.some((m) => m.id === activeModuleId);
            const secConcepts = section.modules.flatMap((m) =>
              m.topics.flatMap((t) => t.concepts)
            );
            const secDoneCount = secConcepts.filter((c) => isConceptCompleted(c.id)).length;
            const defaultSecOpen = sectionHasActive;
            const isSecOpen =
              !hasNamedSections || !section.title
                ? true
                : sectionOverrides[section.id] ?? defaultSecOpen;

            const moduleList = section.modules.map((mod) => {
              const isModExpanded = moduleOverrides[mod.id] ?? mod.id === activeModuleId;
              const modConcepts = mod.topics.flatMap((t) => t.concepts);
              const modDoneCount = modConcepts.filter((c) => isConceptCompleted(c.id)).length;
              const modComplete = modConcepts.length > 0 && modDoneCount === modConcepts.length;

              return (
                <div key={mod.id} className="corecs-sidebar-module">
                  <button
                    type="button"
                    className={`corecs-sidebar-module-btn ${
                      mod.id === activeModuleId ? "has-active" : ""
                    }`}
                    onClick={() => toggleModule(mod.id)}
                  >
                    <span className="sidebar-category-icon-svg">
                      {modComplete ? (
                        <FiCheck size={14} style={{ color: "var(--success)" }} />
                      ) : (
                        <FiFolder size={14} />
                      )}
                    </span>
                    <span className="corecs-sidebar-module-label">{mod.title}</span>
                    <span className="sidebar-category-count">
                      {modDoneCount}/{modConcepts.length}
                    </span>
                    <span className="sidebar-category-chevron-icon">
                      {isModExpanded ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
                    </span>
                  </button>

                  {isModExpanded && (
                    <div className="corecs-sidebar-topics-wrap">
                      {mod.topics.map((topic) => {
                        const isExpanded =
                          topicOverrides[topic.id] ?? topic.id === activeTopicId;
                        const hasActive = topic.id === activeTopicId;
                        const topicDone =
                          topic.concepts.length > 0 &&
                          topic.concepts.every((c) => isConceptCompleted(c.id));

                        return (
                          <div key={topic.id} className="sidebar-category">
                            <button
                              type="button"
                              className={`sidebar-category-btn ${hasActive ? "has-active" : ""}`}
                              onClick={() => toggleTopic(topic.id)}
                            >
                              <span className="sidebar-category-icon-svg">
                                {topicDone ? (
                                  <FiCheck size={14} style={{ color: "var(--success)" }} />
                                ) : (
                                  <FiBookOpen size={14} />
                                )}
                              </span>
                              <span className="sidebar-category-label">{topic.title}</span>
                              <span className="sidebar-category-count">{topic.concepts.length}</span>
                              <span className="sidebar-category-chevron-icon">
                                {isExpanded ? (
                                  <FiChevronUp size={13} />
                                ) : (
                                  <FiChevronDown size={13} />
                                )}
                              </span>
                            </button>

                            {isExpanded && (
                              <div className="sidebar-tree-children">
                                {topic.concepts.map((concept, idx) => {
                                  const isActive = concept.id === activeConceptId;
                                  const done = isConceptCompleted(concept.id);
                                  const prevSubtopic =
                                    idx > 0 ? topic.concepts[idx - 1].subtopic : undefined;
                                  const showSubtopicHeader =
                                    concept.subtopic && concept.subtopic !== prevSubtopic;

                                  return (
                                    <div key={concept.id}>
                                      {showSubtopicHeader && (
                                        <div className="corecs-sidebar-subtopic-hdr">
                                          {concept.subtopic}
                                        </div>
                                      )}
                                      <div
                                        className={`sidebar-tree-node ${
                                          isActive ? "active-node" : ""
                                        }`}
                                      >
                                        <Link
                                          href={`/core-cs/${subject.slug}/${topic.id}/${concept.id}/`}
                                          onClick={onClose}
                                          className={`sidebar-subtopic-row ${isActive ? "active" : ""}`}
                                          style={{ textDecoration: "none" }}
                                        >
                                          <span
                                            className={`sidebar-question-num ${done ? "revised" : ""}`}
                                          >
                                            {done ? "✓" : idx + 1}
                                          </span>
                                          <span className="sidebar-subtopic-title">
                                            {concept.title}
                                          </span>
                                          <span
                                            className={`sidebar-diff-dot diff-${concept.difficulty.toLowerCase()}`}
                                            title={concept.difficulty}
                                          >
                                            {concept.difficulty[0]}
                                          </span>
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
            });

            if (!hasNamedSections || !section.title) {
              return <div key={section.id}>{moduleList}</div>;
            }

            return (
              <div key={section.id} className="corecs-sidebar-section">
                <button
                  type="button"
                  className={`corecs-sidebar-section-btn ${sectionHasActive ? "has-active" : ""}`}
                  onClick={() => toggleSection(section.id, defaultSecOpen)}
                  aria-expanded={isSecOpen}
                >
                  <span className="corecs-sidebar-section-title">{section.title}</span>
                  <span className="corecs-sidebar-section-count">
                    {secDoneCount}/{secConcepts.length}
                  </span>
                  <span className="sidebar-category-chevron-icon">
                    {isSecOpen ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
                  </span>
                </button>
                {isSecOpen && <div className="corecs-sidebar-section-body">{moduleList}</div>}
              </div>
            );
          })}
        </nav>

        {/* Pinned Bottom Progress Footer */}
        <div className="sidebar-footer-progress">
          <div className="sidebar-footer-row">
            <span className="sidebar-footer-count">
              {completedCount}/{totalConcepts} Concepts Learned
            </span>
            <span className="sidebar-footer-pct">{progress}%</span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </aside>
    </>
  );
}
