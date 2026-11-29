"use client";

import { Subject, Category } from "@/types";
import { useState, useEffect } from "react";
import { useBookmarks } from "./BookmarkProvider";
import { stripMarkdownInline } from "./FormattedText";
import {
  FiBookOpen,
  FiChevronDown,
  FiChevronUp,
  FiCode,
  FiFileText,
  FiCheck,
  FiSidebar,
  FiBookmark,
} from "react-icons/fi";

interface SidebarProps {
  subject: Subject;
  activeCategoryId: string | null;
  activeSubTopicId: string | null;
  activeQuestionId?: string | null;
  onSelectSubTopic: (categoryId: string, subTopicId: string) => void;
  onSelectQuestion?: (categoryId: string, subTopicId: string, questionId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({
  subject,
  activeCategoryId,
  activeSubTopicId,
  activeQuestionId,
  onSelectSubTopic,
  onSelectQuestion,
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );
  const [expandedSubTopics, setExpandedSubTopics] = useState<Set<string>>(
    new Set()
  );
  const { isRevised, isQuestionRevised, isBookmarked } = useBookmarks();

  const totalSubTopics = subject.categories.reduce(
    (acc, cat) => acc + cat.subTopics.length,
    0
  );

  const totalQuestionsActual = subject.categories.reduce(
    (acc, cat) =>
      acc +
      cat.subTopics.reduce((subAcc, st) => subAcc + (st.questions?.length || 0), 0),
    0
  );

  const revisedQuestionsCount = subject.categories.reduce(
    (acc, cat) =>
      acc +
      cat.subTopics.reduce((subAcc, st) => {
        const topicKey = `${subject.slug}/${cat.id}/${st.id}`;
        const topicDone = isRevised(topicKey);
        return (
          subAcc +
          st.questions.filter((q) => topicDone || isQuestionRevised(q.id)).length
        );
      }, 0),
    0
  );

  const progress =
    totalQuestionsActual === 0
      ? 0
      : Math.round((revisedQuestionsCount / totalQuestionsActual) * 100);

  // Keep active category and subtopic expanded cleanly
  useEffect(() => {
    if (activeCategoryId) {
      setExpandedCategories((prev) => {
        const next = new Set(prev);
        next.add(activeCategoryId);
        return next;
      });
    }
    if (activeSubTopicId) {
      setExpandedSubTopics((prev) => {
        const next = new Set(prev);
        next.add(activeSubTopicId);
        return next;
      });
    }
  }, [activeCategoryId, activeSubTopicId]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const toggleSubTopic = (subTopicId: string) => {
    setExpandedSubTopics((prev) => {
      const next = new Set(prev);
      if (next.has(subTopicId)) {
        next.delete(subTopicId);
      } else {
        next.add(subTopicId);
      }
      return next;
    });
  };

  const getTotalQuestionsForCategory = (category: Category): number => {
    return category.subTopics.reduce((acc, st) => acc + st.questions.length, 0);
  };

  return (
    <>
      {isOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 80,
          }}
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""} ${isCollapsed ? "collapsed" : ""}`}>
        {/* Top Subject Header with Collapse Panel Button */}
        <div className="sidebar-header">
          <div className="sidebar-header-top">
            <div className="sidebar-subject-info">
              <div className="sidebar-subject-icon">{subject.icon}</div>
              <div style={{ minWidth: 0 }}>
                <div className="sidebar-subject-name">{subject.title}</div>
                <div className="sidebar-subject-count">
                  {totalQuestionsActual} questions · {totalSubTopics} topics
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
        </div>

        {/* Curved Tree Navigation */}
        <nav className="sidebar-nav">
          {subject.categories.map((category, cIdx) => {
            const isCatExpanded = expandedCategories.has(category.id);
            const hasActiveTopic = category.subTopics.some((st) => st.id === activeSubTopicId);

            return (
              <div key={category.id} className="sidebar-category">
                <button
                  type="button"
                  className={`sidebar-category-btn ${hasActiveTopic ? "has-active" : ""}`}
                  onClick={() => toggleCategory(category.id)}
                >
                  <span className="sidebar-category-icon-svg">
                    {cIdx % 2 === 0 ? <FiBookOpen size={15} /> : <FiCode size={15} />}
                  </span>
                  <span className="sidebar-category-label">{category.title}</span>
                  <span className="sidebar-category-count">
                    {getTotalQuestionsForCategory(category)}
                  </span>
                  <span className="sidebar-category-chevron-icon">
                    {isCatExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                  </span>
                </button>

                {isCatExpanded && (
                  <div className="sidebar-tree-children">
                    {category.subTopics.map((subTopic) => {
                      const topicKey = `${subject.slug}/${category.id}/${subTopic.id}`;
                      const allInTopicDone =
                        subTopic.questions.length > 0 &&
                        subTopic.questions.every((q) => isQuestionRevised(q.id));
                      const revised = isRevised(topicKey) || allInTopicDone;
                      const isSubTopicExpanded = expandedSubTopics.has(subTopic.id);
                      const isTopicActive = activeSubTopicId === subTopic.id;
                      const hasQuestions = subTopic.questions && subTopic.questions.length > 0;

                      return (
                        <div
                          key={subTopic.id}
                          className={`sidebar-tree-node ${isTopicActive ? "active-node" : ""}`}
                        >
                          <div
                            className={`sidebar-subtopic-row ${isTopicActive ? "active" : ""}`}
                            onClick={() => {
                              setExpandedSubTopics((prev) => {
                                const next = new Set(prev);
                                next.add(subTopic.id);
                                return next;
                              });
                              onSelectSubTopic(category.id, subTopic.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setExpandedSubTopics((prev) => {
                                  const next = new Set(prev);
                                  next.add(subTopic.id);
                                  return next;
                                });
                                onSelectSubTopic(category.id, subTopic.id);
                              }
                            }}
                            role="button"
                            tabIndex={0}
                            aria-expanded={isSubTopicExpanded}
                          >
                            <span className="sidebar-subtopic-doc-icon">
                              <FiFileText size={14} />
                            </span>
                            <span className="sidebar-subtopic-title">{subTopic.title}</span>
                            {revised && (
                              <span className="sidebar-subtopic-revised-badge" title="Revised">
                                <FiCheck size={11} />
                              </span>
                            )}
                            <span className="sidebar-subtopic-count">
                              {subTopic.questions.length}
                            </span>
                            {hasQuestions && (
                              <span
                                className="sidebar-subtopic-caret"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSubTopic(subTopic.id);
                                }}
                                title={isSubTopicExpanded ? "Collapse questions" : "Expand questions"}
                              >
                                {isSubTopicExpanded ? (
                                  <FiChevronUp size={13} />
                                ) : (
                                  <FiChevronDown size={13} />
                                )}
                              </span>
                            )}
                          </div>

                          {/* Nested Question Branch Tree */}
                          {isSubTopicExpanded && hasQuestions && (
                            <div className="sidebar-questions-tree">
                              {subTopic.questions.map((question, qIdx) => {
                                const isQActive =
                                  activeSubTopicId === subTopic.id &&
                                  activeQuestionId === question.id;
                                const bookmarked = isBookmarked(question.id);
                                const qRevised = revised || isQuestionRevised(question.id);

                                return (
                                  <div
                                    key={question.id}
                                    className={`sidebar-question-branch ${
                                      isQActive ? "active-branch" : ""
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      className={`sidebar-question-btn ${
                                        isQActive ? "active" : ""
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (onSelectQuestion) {
                                          onSelectQuestion(category.id, subTopic.id, question.id);
                                        } else {
                                          onSelectSubTopic(category.id, subTopic.id);
                                        }
                                        onClose();
                                      }}
                                      title={stripMarkdownInline(question.question)}
                                    >
                                      <span
                                        className={`sidebar-question-num ${
                                          qRevised ? "revised" : ""
                                        }`}
                                      >
                                        {qRevised ? "✓" : qIdx + 1}
                                      </span>
                                      <span className="sidebar-question-title">
                                        {stripMarkdownInline(question.question)}
                                      </span>
                                      {question.frequency >= 5 && (
                                        <span className="sidebar-hot-dot" title="Most Asked Interview Question" />
                                      )}
                                      {bookmarked && (
                                        <span className="sidebar-question-bookmark" title="Bookmarked">
                                          <FiBookmark size={11} />
                                        </span>
                                      )}
                                    </button>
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

        {/* Bottom Progress Strip (like takeUforward 0/N counter) */}
        <div className="sidebar-footer-progress">
          <div className="sidebar-footer-row">
            <span className="sidebar-footer-count">
              {revisedQuestionsCount}/{totalQuestionsActual} Revised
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
