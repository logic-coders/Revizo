"use client";

import { Subject, Category, SubjectModule, Question } from "@/types";
import { useState, useMemo } from "react";
import Link from "next/link";
import { useBookmarks } from "./BookmarkProvider";
import { stripMarkdownInline } from "./FormattedText";
import {
  FiArrowLeft,
  FiBookOpen,
  FiChevronDown,
  FiChevronUp,
  FiCode,
  FiFileText,
  FiFolder,
  FiCheck,
  FiSearch,
  FiSidebar,
  FiBookmark,
  FiX,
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
  const [modOverrides, setModOverrides] = useState<Record<string, boolean>>({});
  const [catOverrides, setCatOverrides] = useState<Record<string, boolean>>({});
  const [subOverrides, setSubOverrides] = useState<Record<string, boolean>>({});
  const [sidebarQuery, setSidebarQuery] = useState("");
  const [diffFilter, setDiffFilter] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const { isRevised, isQuestionRevised, isBookmarked } = useBookmarks();

  const modules: SubjectModule[] = useMemo(() => {
    if (subject.modules && subject.modules.length > 0) return subject.modules;
    return [
      {
        id: `${subject.slug}-module`,
        title: subject.title,
        categories: subject.categories,
      },
    ];
  }, [subject]);

  const hasMultipleModules = modules.length > 1;

  const activeModuleId = useMemo(() => {
    if (!activeCategoryId) return modules[0]?.id || null;
    const found = modules.find((m) => m.categories.some((c) => c.id === activeCategoryId));
    return found?.id || modules[0]?.id || null;
  }, [modules, activeCategoryId]);

  const normDiff = (d: Question["difficulty"]): "Easy" | "Medium" | "Hard" => {
    if (d === "Easy" || d === "Beginner") return "Easy";
    if (d === "Hard" || d === "Advanced") return "Hard";
    return "Medium";
  };

  const qFilter = sidebarQuery.trim().toLowerCase();
  const isFiltering = qFilter.length > 0 || diffFilter !== "All";

  const matchesQ = (q: Question, contextText: string) => {
    if (diffFilter !== "All" && normDiff(q.difficulty) !== diffFilter) return false;
    if (!qFilter) return true;
    return `${stripMarkdownInline(q.question)} ${contextText}`.toLowerCase().includes(qFilter);
  };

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

  const toggleModule = (modId: string) => {
    setModOverrides((prev) => ({
      ...prev,
      [modId]: !(prev[modId] ?? modId === activeModuleId),
    }));
  };

  const toggleCategory = (categoryId: string) => {
    setCatOverrides((prev) => ({
      ...prev,
      [categoryId]: !(prev[categoryId] ?? categoryId === activeCategoryId),
    }));
  };

  const toggleSubTopic = (subTopicId: string) => {
    setSubOverrides((prev) => ({
      ...prev,
      [subTopicId]: !(prev[subTopicId] ?? subTopicId === activeSubTopicId),
    }));
  };

  const getTotalQuestionsForCategory = (category: Category): number => {
    return category.subTopics.reduce((acc, st) => acc + st.questions.length, 0);
  };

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
        {/* Top Subject Header with Collapse Panel Button */}
        <div className="sidebar-header">
          <div style={{ marginBottom: "8px" }}>
            <Link href="/" className="corecs-sidebar-back" onClick={onClose}>
              <FiArrowLeft size={13} />
              <span>All Subjects</span>
            </Link>
          </div>

          <div className="sidebar-header-top">
            <div className="sidebar-subject-info">
              {subject.icon && <div className="sidebar-subject-icon">{subject.icon}</div>}
              <div style={{ minWidth: 0 }}>
                <div className="sidebar-subject-name">{subject.title}</div>
                <div className="sidebar-subject-count">
                  {hasMultipleModules ? `${modules.length} modules · ` : ""}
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

          {/* Sidebar Keyword Search & Difficulty Filter */}
          <div className="dsa-sidebar-search-wrap">
            <FiSearch size={13} />
            <input
              type="text"
              placeholder="Filter topics or questions..."
              value={sidebarQuery}
              onChange={(e) => setSidebarQuery(e.target.value)}
              className="dsa-sidebar-search-input"
            />
          </div>
          <div className="sidebar-diff-pills" role="group" aria-label="Filter difficulty">
            {(["All", "Easy", "Medium", "Hard"] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={`sidebar-diff-pill ${diffFilter === d ? "active" : ""}`}
                onClick={() => setDiffFilter(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Curved Tree Navigation (supports Module -> Topic -> Subtopic -> Questions) */}
        <nav className="sidebar-nav">
          {modules.map((mod) => {
            const visibleCategories = mod.categories
              .map((cat) => {
                const visibleSubTopics = cat.subTopics
                  .map((st) => {
                    const ctx = `${mod.title} ${cat.title} ${st.title}`;
                    const qs = isFiltering
                      ? st.questions.filter((q) => matchesQ(q, ctx))
                      : st.questions;
                    return { st, qs };
                  })
                  .filter((x) => x.qs.length > 0);
                return { cat, visibleSubTopics };
              })
              .filter((x) => x.visibleSubTopics.length > 0);

            if (isFiltering && visibleCategories.length === 0) return null;

            const modTotal = mod.categories.reduce(
              (acc, c) => acc + getTotalQuestionsForCategory(c),
              0
            );
            const modDone = mod.categories.reduce(
              (acc, c) =>
                acc +
                c.subTopics.reduce((sa, st) => {
                  const tKey = `${subject.slug}/${c.id}/${st.id}`;
                  const tDone = isRevised(tKey);
                  return sa + st.questions.filter((q) => tDone || isQuestionRevised(q.id)).length;
                }, 0),
              0
            );
            const isModExpanded = isFiltering
              ? true
              : (modOverrides[mod.id] ?? mod.id === activeModuleId);
            const isModActive = activeModuleId === mod.id;

            const renderQuestionBranch = (
              categoryId: string,
              subTopicId: string,
              question: Question,
              qIdx: number,
              topicRevised: boolean
            ) => {
              const isQActive =
                activeSubTopicId === subTopicId && activeQuestionId === question.id;
              const bookmarked = isBookmarked(question.id);
              const qRevised = topicRevised || isQuestionRevised(question.id);
              const nd = normDiff(question.difficulty);

              return (
                <div
                  key={question.id}
                  className={`sidebar-question-branch ${
                    isQActive ? "active-branch" : ""
                  }`}
                >
                  <button
                    type="button"
                    className={`sidebar-question-btn ${isQActive ? "active" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectQuestion) {
                        onSelectQuestion(categoryId, subTopicId, question.id);
                      } else {
                        onSelectSubTopic(categoryId, subTopicId);
                      }
                      onClose();
                    }}
                    title={stripMarkdownInline(question.question)}
                  >
                    <span
                      className={`sidebar-question-num ${qRevised ? "revised" : ""}`}
                    >
                      {qRevised ? "✓" : qIdx + 1}
                    </span>
                    <span className="sidebar-question-title">
                      {stripMarkdownInline(question.question)}
                    </span>
                    {question.frequency >= 5 && (
                      <span
                        className="sidebar-hot-dot"
                        title="Most Asked Interview Question"
                      />
                    )}
                    {bookmarked && (
                      <span className="sidebar-question-bookmark" title="Bookmarked">
                        <FiBookmark size={11} />
                      </span>
                    )}
                    <span
                      className={`sidebar-question-diff ${nd.toLowerCase()}`}
                      title={question.difficulty}
                    >
                      {nd[0]}
                    </span>
                  </button>
                </div>
              );
            };

            const renderCategory = (
              category: Category,
              cIdx: number,
              visibleSubs: { st: Category["subTopics"][number]; qs: Question[] }[]
            ) => {
              const hasActiveTopic = category.subTopics.some((st) => st.id === activeSubTopicId);
              const isCatExpanded = isFiltering
                ? true
                : (catOverrides[category.id] ?? (category.id === activeCategoryId || hasActiveTopic));
              const catDone = category.subTopics.reduce((sa, st) => {
                const tKey = `${subject.slug}/${category.id}/${st.id}`;
                const tDone = isRevised(tKey);
                return sa + st.questions.filter((q) => tDone || isQuestionRevised(q.id)).length;
              }, 0);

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
                      {catDone}/{getTotalQuestionsForCategory(category)}
                    </span>
                    <span className="sidebar-category-chevron-icon">
                      {isCatExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                    </span>
                  </button>

                  {isCatExpanded && (
                    <div className="sidebar-tree-children">
                      {visibleSubs.map(({ st: subTopic, qs }) => {
                        const topicKey = `${subject.slug}/${category.id}/${subTopic.id}`;
                        const allInTopicDone =
                          subTopic.questions.length > 0 &&
                          subTopic.questions.every((q) => isQuestionRevised(q.id));
                        const revised = isRevised(topicKey) || allInTopicDone;
                        const isTopicActive = activeSubTopicId === subTopic.id;
                        const isSubTopicExpanded = isFiltering
                          ? true
                          : (subOverrides[subTopic.id] ?? isTopicActive);
                        const isConceptLeaf =
                          subTopic.questions.length === 1 &&
                          subTopic.questions[0].questionType === "Concept";
                        const hasQuestions = !isConceptLeaf && qs.length > 0;
                        const subDone = subTopic.questions.filter(
                          (q) => revised || isQuestionRevised(q.id)
                        ).length;

                        return (
                          <div
                            key={subTopic.id}
                            className={`sidebar-tree-node ${isTopicActive ? "active-node" : ""}`}
                          >
                            <div
                              className={`sidebar-subtopic-row ${isTopicActive ? "active" : ""}`}
                              onClick={() => {
                                if (!isConceptLeaf) {
                                  setSubOverrides((prev) => ({
                                    ...prev,
                                    [subTopic.id]: true,
                                  }));
                                }
                                onSelectSubTopic(category.id, subTopic.id);
                                if (isConceptLeaf) onClose();
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  if (!isConceptLeaf) {
                                    setSubOverrides((prev) => ({
                                      ...prev,
                                      [subTopic.id]: true,
                                    }));
                                  }
                                  onSelectSubTopic(category.id, subTopic.id);
                                  if (isConceptLeaf) onClose();
                                }
                              }}
                              role="button"
                              tabIndex={0}
                              aria-expanded={hasQuestions ? isSubTopicExpanded : undefined}
                            >
                              <span className="sidebar-subtopic-doc-icon">
                                <FiFileText size={14} />
                              </span>
                              <span className="sidebar-subtopic-title">{subTopic.title}</span>
                              {revised && (
                                <span className="sidebar-subtopic-revised-badge" title="Completed">
                                  <FiCheck size={11} />
                                </span>
                              )}
                              {!isConceptLeaf && (
                                <span className="sidebar-subtopic-count">
                                  {subDone}/{subTopic.questions.length}
                                </span>
                              )}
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

                            {isSubTopicExpanded && hasQuestions && (
                              <div className="sidebar-questions-tree">
                                {qs.map((question, qIdx) =>
                                  renderQuestionBranch(
                                    category.id,
                                    subTopic.id,
                                    question,
                                    qIdx,
                                    revised
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            };

            if (!hasMultipleModules) {
              return visibleCategories.map(({ cat, visibleSubTopics }, cIdx) =>
                renderCategory(cat, cIdx, visibleSubTopics)
              );
            }

            return (
              <div key={mod.id} className="corecs-sidebar-module">
                <button
                  type="button"
                  className={`corecs-sidebar-module-btn ${isModActive ? "has-active" : ""}`}
                  onClick={() => toggleModule(mod.id)}
                >
                  <span className="sidebar-category-icon-svg">
                    <FiFolder size={14} />
                  </span>
                  <span className="corecs-sidebar-module-label">{mod.title}</span>
                  <span className="sidebar-category-count">
                    {modDone}/{modTotal}
                  </span>
                  <span className="sidebar-category-chevron-icon">
                    {isModExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                  </span>
                </button>

                {isModExpanded && (
                  <div className="corecs-sidebar-topics-wrap">
                    {mod.categories.length === 1 &&
                    mod.categories[0].subTopics.length === 1 &&
                    !(
                      mod.categories[0].subTopics[0].questions.length === 1 &&
                      mod.categories[0].subTopics[0].questions[0].questionType === "Concept"
                    ) ? (
                      <div className="sidebar-questions-tree" style={{ marginLeft: "6px" }}>
                        {(visibleCategories[0]?.visibleSubTopics[0]?.qs ?? []).map(
                          (question, qIdx) => {
                            const soleCat = mod.categories[0];
                            const soleSub = soleCat.subTopics[0];
                            const topicDone = isRevised(
                              `${subject.slug}/${soleCat.id}/${soleSub.id}`
                            );
                            return renderQuestionBranch(
                              soleCat.id,
                              soleSub.id,
                              question,
                              qIdx,
                              topicDone
                            );
                          }
                        )}
                      </div>
                    ) : (
                      visibleCategories.map(({ cat, visibleSubTopics }, cIdx) =>
                        renderCategory(cat, cIdx, visibleSubTopics)
                      )
                    )}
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
