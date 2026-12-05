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
  FiFolder,
  FiSearch,
  FiSidebar,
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
            <Link href="/subjects/dsa/" className="corecs-sidebar-back" onClick={onClose}>
              <FiArrowLeft size={13} />
              <span>DSA Dashboard</span>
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
                <div className="sidebar-subject-name">Striver&apos;s A2Z DSA</div>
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
              <div key={mod.slug} className="corecs-sidebar-module">
                <button
                  type="button"
                  className={`corecs-sidebar-module-btn ${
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
                  <span className="corecs-sidebar-module-label">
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
                  <div className="corecs-sidebar-topics-wrap">
                    {modVisibleTopics.map(({ topic, items }) => {
                      const topicDone = items.filter((s) => isDSAProblemCompleted(s.id)).length;
                      const isTopicOpen = q
                        ? true
                        : (topicOverrides[topic.id] ?? topic.id === activeTopicId);

                      return (
                        <div key={topic.id} className="sidebar-subtopic-group">
                          <button
                            type="button"
                            className={`sidebar-topic-btn ${
                              topic.id === activeTopicId ? "active" : ""
                            }`}
                            onClick={() =>
                              setTopicOverrides((prev) => ({
                                ...prev,
                                [topic.id]: !(prev[topic.id] ?? topic.id === activeTopicId),
                              }))
                            }
                          >
                            <span
                              className={`sidebar-topic-dot ${
                                topicDone === items.length ? "revised" : ""
                              }`}
                            />
                            <span className="sidebar-topic-title-text">{topic.title}</span>
                            <span className="sidebar-topic-badge">
                              {topicDone}/{items.length}
                            </span>
                          </button>

                          {isTopicOpen && (
                            <div className="sidebar-question-list">
                              {items.map((item) => {
                                const done = isDSAProblemCompleted(item.id);
                                const saved = isBookmarked(item.id);
                                const isActive = item.id === activeProblemId;

                                return (
                                  <Link
                                    key={item.id}
                                    href={`/subjects/dsa/${item.topicId}/${item.id}/`}
                                    onClick={onClose}
                                    className={`sidebar-question-link ${
                                      isActive ? "active" : ""
                                    }`}
                                  >
                                    <span className="sidebar-question-num">
                                      {done ? (
                                        <FiCheck size={12} style={{ color: "var(--success)" }} />
                                      ) : (
                                        item.sequenceNumber
                                      )}
                                    </span>
                                    <span className="sidebar-question-text">{item.title}</span>
                                    {saved && (
                                      <FiBookmark
                                        size={11}
                                        style={{ color: "var(--warning)", flexShrink: 0 }}
                                      />
                                    )}
                                  </Link>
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
          <div className="corecs-progress-labels">
            <span>Sheet Progress</span>
            <span>{progressPct}%</span>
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
