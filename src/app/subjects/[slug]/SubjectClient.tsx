"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSubjectBySlug, getSubjectModules } from "@/data/subjects";
import { SubTopic, Question } from "@/types";
import Sidebar from "@/components/Sidebar";
import QuestionCard from "@/components/QuestionCard";
import SystemDesignQuestionView from "@/components/systemdesign/SystemDesignQuestionView";
import { useBookmarks } from "@/components/BookmarkProvider";
import { stripMarkdownInline } from "@/components/FormattedText";
import { FiSidebar } from "react-icons/fi";

interface SubjectWorkspaceContentProps {
  slug: string;
  topicId?: string;
  questionId?: string;
}

export default function SubjectWorkspaceContent({
  slug,
  topicId,
  questionId,
}: SubjectWorkspaceContentProps) {
  const router = useRouter();
  const subject = useMemo(() => getSubjectBySlug(slug), [slug]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { markRevised, isRevised, isQuestionRevised, toggleQuestionRevised, setQuestionsRevised } = useBookmarks();

  // Compute a flat list of all questions in order
  const allQuestions = useMemo(() => {
    if (!subject) return [];
    const flat: {
      moduleTitle?: string;
      categoryId: string;
      categoryTitle: string;
      subTopic: SubTopic;
      question: Question;
      questionIndex: number; // 0-based index within the subtopic
    }[] = [];

    const modules = getSubjectModules(subject);
    for (const mod of modules) {
      for (const cat of mod.categories) {
        for (const st of cat.subTopics) {
          st.questions.forEach((q, idx) => {
            flat.push({
              moduleTitle: modules.length > 1 ? mod.title : undefined,
              categoryId: cat.id,
              categoryTitle: cat.title,
              subTopic: st,
              question: q,
              questionIndex: idx,
            });
          });
        }
      }
    }
    return flat;
  }, [subject]);

  // Handle default redirect, legacy subject aliases, or relocated question IDs
  useEffect(() => {
    if (subject && allQuestions.length > 0) {
      // Redirect legacy Kafka-inside-Microservices bookmarks directly into Apache Kafka track
      if (slug === "microservices" && questionId?.startsWith("kf-")) {
        router.replace(`/subjects/kafka/${topicId || "kafka-fundamentals"}/${questionId}/`);
        return;
      }

      const aliasedQuestionId =
        questionId === "java-conc-map-1" ? "jc-col-2" : questionId;
      const exactMatch = allQuestions.find(
        (item) => item.subTopic.id === topicId && item.question.id === aliasedQuestionId
      );
      if (exactMatch && slug === subject.slug) {
        return;
      }

      const byQuestionOnly = aliasedQuestionId
        ? allQuestions.find((item) => item.question.id === aliasedQuestionId)
        : undefined;
      const byTopicOnly = topicId
        ? allQuestions.find((item) => item.subTopic.id === topicId)
        : undefined;
      const fallback = byQuestionOnly ?? byTopicOnly ?? (
        slug === "java-8"
          ? allQuestions.find((item) => item.subTopic.id === "lambda-expressions")
          : slug === "java-17"
            ? allQuestions.find((item) => item.subTopic.id === "records")
            : allQuestions[0]
      ) ?? allQuestions[0];

      router.replace(
        `/subjects/${subject.slug}/${fallback.subTopic.id}/${fallback.question.id}/`
      );
    }
  }, [slug, subject, topicId, questionId, allQuestions, router]);

  // Find the active item from the flat list
  const activeItemIndex = useMemo(() => {
    if (!topicId || !questionId) return 0;
    const aliasedQuestionId =
      questionId === "java-conc-map-1" ? "jc-col-2" : questionId;
    const exactIdx = allQuestions.findIndex(
      (item) => item.subTopic.id === topicId && item.question.id === aliasedQuestionId
    );
    if (exactIdx >= 0) return exactIdx;
    const qIdx = allQuestions.findIndex((item) => item.question.id === aliasedQuestionId);
    return qIdx >= 0 ? qIdx : 0;
  }, [allQuestions, topicId, questionId]);

  const resolveRelatedNavigation = useCallback(
    (target: string) => {
      const needle = target.toLowerCase().trim();
      const hit =
        allQuestions.find((item) => item.question.id.toLowerCase() === needle) ||
        allQuestions.find((item) => item.subTopic.id.toLowerCase() === needle) ||
        allQuestions.find((item) => item.subTopic.title.toLowerCase().includes(needle)) ||
        allQuestions.find((item) => item.categoryTitle.toLowerCase().includes(needle)) ||
        allQuestions.find((item) => item.question.question.toLowerCase().includes(needle));
      if (hit) {
        router.push(`/subjects/${subject?.slug ?? slug}/${hit.subTopic.id}/${hit.question.id}/`);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [allQuestions, router, subject, slug]
  );

  const activeItem = activeItemIndex >= 0 && activeItemIndex < allQuestions.length
    ? allQuestions[activeItemIndex]
    : (allQuestions[0] || null);

  const prevItem = activeItemIndex > 0 ? allQuestions[activeItemIndex - 1] : null;
  const nextItem =
    activeItemIndex < allQuestions.length - 1 && activeItemIndex >= 0
      ? allQuestions[activeItemIndex + 1]
      : null;

  const targetSlug = subject?.slug ?? slug;

  const handleSelectSubTopic = useCallback(
    (categoryId: string, subTopicId: string) => {
      // Find the first question of the selected subtopic
      const firstQ = allQuestions.find((q) => q.subTopic.id === subTopicId);
      if (firstQ) {
        router.push(
          `/subjects/${targetSlug}/${firstQ.subTopic.id}/${firstQ.question.id}/`
        );
      }
    },
    [router, targetSlug, allQuestions]
  );

  const navigateToQuestion = useCallback(
    (targetTopicId: string, targetQuestionId: string) => {
      router.push(`/subjects/${targetSlug}/${targetTopicId}/${targetQuestionId}/`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [router, targetSlug]
  );

  if (!subject) {
    return (
      <div className="empty-state" style={{ paddingTop: "120px" }}>
        <div className="empty-state-icon">🔍</div>
        <h2 className="empty-state-title">Subject not found</h2>
        <p className="empty-state-text">
          The subject you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            marginTop: "16px",
            color: "var(--accent-primary)",
            textDecoration: "none",
          }}
        >
          ← Back to subjects
        </Link>
      </div>
    );
  }

  if (subject.categories.length === 0 || allQuestions.length === 0) {
    return (
      <div className="empty-state" style={{ paddingTop: "120px" }}>
        <div className="empty-state-icon">🚧</div>
        <h2 className="empty-state-title">Coming Soon</h2>
        <p className="empty-state-text">
          Content for {subject.title} is being curated by our AI. Check back soon!
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            marginTop: "16px",
            color: "var(--accent-primary)",
            textDecoration: "none",
          }}
        >
          ← Back to subjects
        </Link>
      </div>
    );
  }

  // Direct workspace entry (no intermediate dashboard)
  if (!activeItem) {
    if (allQuestions.length === 0) {
      return (
        <div style={{ padding: "40px", textAlign: "center", width: "100%" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚧</div>
          <h2>Content is being generated</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
            The AI pipeline is currently drafting questions for this subject. Check back shortly!
          </p>
          <Link
            href="/"
            style={{
              display: "inline-block",
              marginTop: "24px",
              padding: "12px 24px",
              background: "var(--bg-tertiary)",
              borderRadius: "var(--radius-md)",
              color: "var(--text-primary)",
              textDecoration: "none",
            }}
          >
            ← Back to subjects
          </Link>
        </div>
      );
    }
    return null; 
  }

  const topicKey = `${subject.slug}/${activeItem.categoryId}/${activeItem.subTopic.id}`;
  const subTopicQuestionIds = activeItem.subTopic.questions.map((q) => q.id);
  const allSubQuestionsRevised =
    subTopicQuestionIds.length > 0 &&
    subTopicQuestionIds.every((id) => isQuestionRevised(id));
  const revised = isRevised(topicKey) || allSubQuestionsRevised;

  return (
    <div className="workspace-layout">
      <Sidebar
        subject={subject}
        activeCategoryId={activeItem.categoryId}
        activeSubTopicId={activeItem.subTopic.id}
        activeQuestionId={activeItem.question.id}
        onSelectSubTopic={handleSelectSubTopic}
        onSelectQuestion={(catId, topicId, qId) => navigateToQuestion(topicId, qId)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Mobile sidebar toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        )}
      </button>

      <div className={`content-area ${sidebarCollapsed ? "sidebar-collapsed-mode" : ""}`}>
        {/* Subtle Topic Context Bar (keeps Question Heading dominant, no top path trail) */}
        <div className="topic-header">
          <div className="topic-header-row">
            <div className="topic-header-info">
              <button
                type="button"
                className="mobile-open-sidebar-btn"
                onClick={() => setSidebarOpen(true)}
                title="Open playlist topics"
              >
                <FiSidebar size={15} />
                <span>Topics</span>
              </button>
              {sidebarCollapsed && (
                <button
                  type="button"
                  className="desktop-expand-sidebar-btn"
                  onClick={() => setSidebarCollapsed(false)}
                  title="Open sidebar navigation"
                >
                  <FiSidebar size={15} />
                  <span>Topics</span>
                </button>
              )}
              <span className="topic-title">{activeItem.subTopic.title}</span>
              <span className="topic-question-count">
                • Question {activeItem.questionIndex + 1} of {activeItem.subTopic.questions.length}
              </span>
            </div>
          </div>
        </div>

        {/* SINGLE QUESTION RENDERING */}
        {subject.slug === "system-design" ? (
          <SystemDesignQuestionView
            key={activeItem.question.id}
            question={activeItem.question}
            index={activeItem.questionIndex}
            onNavigateToTopic={resolveRelatedNavigation}
          />
        ) : (
          <QuestionCard
            key={activeItem.question.id}
            question={activeItem.question}
            index={activeItem.questionIndex}
            onNavigateToTopic={resolveRelatedNavigation}
          />
        )}

        {/* Bottom Completion Bar (Read -> Understand -> Practise -> Mark as Complete) */}
        {(() => {
          const activeQId = activeItem.question.id;
          const questionDone = isRevised(topicKey) || isQuestionRevised(activeQId);
          return (
            <div className="bottom-completion-bar">
              <div className="bottom-completion-meta">
                <span className="bottom-completion-title">
                  {questionDone ? "Completed!" : "Finished reading & practicing?"}
                </span>
                <span className="bottom-completion-sub">
                  {activeItem.subTopic.title} · Question {activeItem.questionIndex + 1} of{" "}
                  {activeItem.subTopic.questions.length}
                </span>
              </div>
              <div className="bottom-completion-actions">
                <button
                  type="button"
                  className={`bottom-complete-btn ${questionDone ? "completed" : ""}`}
                  onClick={() => {
                    if (isRevised(topicKey)) {
                      markRevised(topicKey);
                      setQuestionsRevised(
                        subTopicQuestionIds.filter((id) => id !== activeQId),
                        true
                      );
                      if (isQuestionRevised(activeQId)) {
                        toggleQuestionRevised(activeQId);
                      }
                    } else {
                      toggleQuestionRevised(activeQId);
                    }
                  }}
                >
                  {questionDone ? "✓ Marked as Complete" : "Mark as Complete"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextMark = !revised;
                    if (isRevised(topicKey) !== nextMark) {
                      markRevised(topicKey);
                    }
                    setQuestionsRevised(subTopicQuestionIds, nextMark);
                  }}
                  className={`topic-revise-pill ${revised ? "revised" : ""}`}
                  title="Mark all questions in this subtopic as completed"
                >
                  {revised ? "✓ Subtopic Completed" : "Mark Subtopic Complete"}
                </button>
              </div>
            </div>
          );
        })()}

        {/* Next/Previous Navigation (Between Questions) */}
        {(prevItem || nextItem) && (
          <div className="nav-footer">
            {prevItem ? (
              <div
                className="nav-btn prev"
                onClick={() =>
                  navigateToQuestion(prevItem.subTopic.id, prevItem.question.id)
                }
              >
                <span className="nav-btn-label">← Previous Question</span>
                <span className="nav-btn-title">
                  {/* Truncate long question text for the button */}
                  {(() => {
                    const cleanTitle = stripMarkdownInline(prevItem.question.question);
                    return cleanTitle.length > 50 ? cleanTitle.substring(0, 50) + "..." : cleanTitle;
                  })()}
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  {prevItem.subTopic.id !== activeItem.subTopic.id 
                    ? `From: ${prevItem.subTopic.title}` 
                    : ""}
                </span>
              </div>
            ) : (
              <div />
            )}
            
            {nextItem ? (
              <div
                className="nav-btn next"
                onClick={() =>
                  navigateToQuestion(nextItem.subTopic.id, nextItem.question.id)
                }
              >
                <span className="nav-btn-label">Next Question →</span>
                <span className="nav-btn-title">
                  {(() => {
                    const cleanTitle = stripMarkdownInline(nextItem.question.question);
                    return cleanTitle.length > 50 ? cleanTitle.substring(0, 50) + "..." : cleanTitle;
                  })()}
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  {nextItem.subTopic.id !== activeItem.subTopic.id 
                    ? `Topic: ${nextItem.subTopic.title}` 
                    : ""}
                </span>
              </div>
            ) : (
              <div />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
