"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { DSAModuleMeta, DSAProblemSummary } from "@/types/dsa";
import { useBookmarks } from "@/components/BookmarkProvider";
import {
  FiArrowLeft,
  FiBookmark,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiFileText,
  FiFolder,
  FiSearch,
  FiSidebar,
  FiX,
} from "react-icons/fi";

interface DSASidebarProps {
  modules: DSAModuleMeta[];
  summaries: DSAProblemSummary[];
  activeModuleSlug: string;
  activeTopicId: string;
  activeProblemId: string;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function DSASidebar({
  modules,
  summaries,
  activeModuleSlug,
  activeTopicId,
  activeProblemId,
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
}: DSASidebarProps) {
  const { isDSAProblemCompleted, isBookmarked } = useBookmarks();
  const [sidebarQuery, setSidebarQuery] = useState("");
  const [modOverrides, setModOverrides] = useState<Record<string, boolean>>({});
  const [topicOverrides, setTopicOverrides] = useState<Record<string, boolean>>({});

  const summaryById = useMemo(
    () => new Map<string, DSAProblemSummary>(summaries.map((s) => [s.id, s])),
    [summaries]
  );

  const completedCount = summaries.filter((s) => isDSAProblemCompleted(s.id)).length;
  const totalCount = summaries.length;
  const progressPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const q = sidebarQuery.trim().toLowerCase();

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
        <div className="sidebar-header">
          <div style={{ marginBottom: "10px" }}>
            <Link href="/" className="corecs-sidebar-back" onClick={onClose}>
              <FiArrowLeft size={13} />
              <span>All Subjects</span>
            </Link>
          </div>

          <div className="sidebar-header-top">
            <div className="sidebar-subject-info">
              <div
                className="sidebar-subject-icon"
                style={{
                  background: "#6366f118",
                  borderColor: "#6366f140",
                }}
              >
                🧩
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="sidebar-subject-name">DSA Repository</div>
                <div className="sidebar-subject-count">
                  {modules.length} modules · {completedCount}/{totalCount} solved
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

          {/* Quick sidebar problem filter */}
          <div className="dsa-sidebar-search-wrap">
            <FiSearch size={13} />
            <input
              type="text"
              placeholder="Jump to problem..."
              value={sidebarQuery}
              onChange={(e) => setSidebarQuery(e.target.value)}
              className="dsa-sidebar-search-input"
            />
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="DSA Sheet Modules">
          {modules.map((mod) => {
            const modItems = mod.topics
              .flatMap((t) => t.problemIds)
              .map((id) => summaryById.get(id))
              .filter((s): s is DSAProblemSummary => Boolean(s));

            if (modItems.length === 0) return null;

            const modVisibleTopics = mod.topics
              .map((t) => {
                const items = t.problemIds
                  .map((id) => summaryById.get(id))
                  .filter((s): s is DSAProblemSummary => Boolean(s))
                  .filter(
                    (s) =>
                      !q ||
                      s.title.toLowerCase().includes(q) ||
                      t.title.toLowerCase().includes(q) ||
                      mod.title.toLowerCase().includes(q)
                  );
                return { topic: t, items };
              })
              .filter((x) => x.items.length > 0);

            if (q && modVisibleTopics.length === 0) return null;

            const modDone = modItems.filter((s) => isDSAProblemCompleted(s.id)).length;
            const isModOpen = q
              ? true
              : (modOverrides[mod.slug] ?? mod.slug === activeModuleSlug);

            return (
              <div key={mod.slug} className="sidebar-category">
                <button
                  type="button"
                  className={`sidebar-category-btn ${
                    mod.slug === activeModuleSlug ? "has-active" : ""
                  }`}
                  onClick={() =>
                    setModOverrides((prev) => ({
                      ...prev,
                      [mod.slug]: !(prev[mod.slug] ?? mod.slug === activeModuleSlug),
                    }))
                  }
                >
                  <span className="sidebar-category-icon-svg">
                    {modDone === modItems.length && modItems.length > 0 ? (
                      <FiCheck size={14} style={{ color: "var(--success)" }} />
                    ) : (
                      <FiFolder size={14} />
                    )}
                  </span>
                  <span className="sidebar-category-label">
                    {mod.order}. {mod.title}
                  </span>
                  <span className="sidebar-category-count">
                    {modDone}/{modItems.length}
                  </span>
                  <span className="sidebar-category-chevron-icon">
                    {isModOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                  </span>
                </button>

                {isModOpen && (
                  <div className="sidebar-tree-children">
                    {modVisibleTopics.map(({ topic, items }) => {
                      const topicDone = items.filter((s) => isDSAProblemCompleted(s.id)).length;
                      const isTopicActive = topic.id === activeTopicId;
                      const isTopicOpen = q
                        ? true
                        : (topicOverrides[topic.id] ?? isTopicActive);

                      return (
                        <div
                          key={topic.id}
                          className={`sidebar-tree-node ${isTopicActive ? "active-node" : ""}`}
                        >
                          <button
                            type="button"
                            style={{ width: "100%", textAlign: "left", background: isTopicActive ? undefined : "transparent", border: "none" }}
                            className={`sidebar-subtopic-row ${isTopicActive ? "active" : ""}`}
                            onClick={() =>
                              setTopicOverrides((prev) => ({
                                ...prev,
                                [topic.id]: !(prev[topic.id] ?? isTopicActive),
                              }))
                            }
                          >
                            <span className="sidebar-subtopic-doc-icon">
                              <FiFileText size={13} />
                            </span>
                            <span className="sidebar-subtopic-title">{topic.title}</span>
                            {topicDone === items.length && items.length > 0 && (
                              <span
                                className="sidebar-subtopic-revised-badge"
                                title="Topic completed"
                              >
                                <FiCheck size={9} />
                              </span>
                            )}
                            <span className="sidebar-subtopic-count">
                              {topicDone}/{items.length}
                            </span>
                            <span className="sidebar-subtopic-caret">
                              {isTopicOpen ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
                            </span>
                          </button>

                          {isTopicOpen && (
                            <div className="sidebar-questions-tree">
                              {items.map((item) => {
                                const done = isDSAProblemCompleted(item.id);
                                const saved = isBookmarked(item.id);
                                const isActive = item.id === activeProblemId;
                                const diffClass =
                                  item.difficulty === "Basic"
                                    ? "easy"
                                    : item.difficulty === "Core"
                                    ? "medium"
                                    : item.difficulty === "Pro"
                                    ? "hard"
                                    : "";
                                const diffShort =
                                  item.difficulty === "Basic"
                                    ? "B"
                                    : item.difficulty === "Core"
                                    ? "C"
                                    : item.difficulty === "Pro"
                                    ? "P"
                                    : "";

                                return (
                                  <div
                                    key={item.id}
                                    className={`sidebar-question-branch ${
                                      isActive ? "active-branch" : ""
                                    }`}
                                  >
                                    <Link
                                      href={`/subjects/dsa/${item.topicId}/${item.id}/`}
                                      onClick={onClose}
                                      className={`sidebar-question-btn ${
                                        isActive ? "active" : ""
                                      }`}
                                    >
                                      <span
                                        className={`sidebar-question-num ${
                                          done ? "revised" : ""
                                        }`}
                                      >
                                        {done ? <FiCheck size={10} /> : item.sequenceNumber}
                                      </span>
                                      <span className="sidebar-question-title">{item.title}</span>
                                      {saved && (
                                        <FiBookmark
                                          size={11}
                                          className="sidebar-question-bookmark"
                                          style={{ color: "var(--warning)" }}
                                        />
                                      )}
                                      {diffShort && (
                                        <span
                                          className={`sidebar-question-diff ${diffClass}`}
                                          title={item.difficulty}
                                        >
                                          {diffShort}
                                        </span>
                                      )}
                                    </Link>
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
        </nav>

        <div className="sidebar-footer-progress">
          <div className="sidebar-footer-row">
            <span>Sheet Progress</span>
            <span className="sidebar-footer-pct">{progressPct}%</span>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${progressPct}%`, background: "#6366f1" }}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
