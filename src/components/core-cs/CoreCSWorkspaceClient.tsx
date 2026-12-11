"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CoreCSConcept,
  CoreCSConceptLink,
  CoreCSNavModule,
  CoreCSSubjectMeta,
} from "@/types/core-cs";
import { useBookmarks } from "@/components/BookmarkProvider";
import CoreCSSidebar from "./CoreCSSidebar";
import CoreCSConceptView from "./CoreCSConceptView";
import { FiSidebar } from "react-icons/fi";

interface CoreCSWorkspaceClientProps {
  subject: CoreCSSubjectMeta;
  modules: CoreCSNavModule[];
  activeModuleId: string;
  activeModuleTitle: string;
  activeTopicId: string;
  activeTopicTitle: string;
  concept: CoreCSConcept;
  conceptIndexInTopic: number;
  topicConceptIds: string[];
  flatIndex: number;
  totalSubjectConcepts: number;
  prevConcept: CoreCSConceptLink | null;
  nextConcept: CoreCSConceptLink | null;
  relatedConcepts: CoreCSConceptLink[];
}

export default function CoreCSWorkspaceClient({
  subject,
  modules,
  activeModuleId,
  activeTopicId,
  activeTopicTitle,
  concept,
  conceptIndexInTopic,
  topicConceptIds,
  flatIndex,
  totalSubjectConcepts,
  prevConcept,
  nextConcept,
  relatedConcepts,
}: CoreCSWorkspaceClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isConceptCompleted, toggleConceptCompleted, setConceptsCompleted } = useBookmarks();
  const conceptDone = isConceptCompleted(concept.id);

  const allTopicLearned =
    topicConceptIds.length > 0 && topicConceptIds.every((id) => isConceptCompleted(id));

  return (
    <div className="workspace-layout">
      <CoreCSSidebar
        subject={subject}
        modules={modules}
        activeModuleId={activeModuleId}
        activeTopicId={activeTopicId}
        activeConceptId={concept.id}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Mobile sidebar toggle */}
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label="Toggle Core CS sidebar"
      >
        <FiSidebar size={20} />
      </button>

      <main className={`content-area ${sidebarCollapsed ? "sidebar-collapsed-mode" : ""}`}>
        {/* Topic Progress Header Bar (no top path trail) */}
        <div className="topic-header">
          <div className="topic-header-row">
            <div className="topic-header-info">
              <button
                type="button"
                className="mobile-open-sidebar-btn"
                onClick={() => setSidebarOpen(true)}
                title="Open sidebar navigation"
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
              <span className="topic-title">{activeTopicTitle}</span>
              <span className="topic-question-count">
                • Concept {conceptIndexInTopic + 1} of {topicConceptIds.length} (Lesson{" "}
                {flatIndex + 1}/{totalSubjectConcepts})
              </span>
            </div>
          </div>
        </div>

        {/* Individual 14-Section Concept Learning Article */}
        <CoreCSConceptView
          concept={concept}
          conceptNumber={flatIndex + 1}
          relatedConcepts={relatedConcepts}
        />

        {/* Bottom Completion Bar (Read -> Understand -> Practise -> Mark as Complete) */}
        <div className="bottom-completion-bar">
          <div className="bottom-completion-meta">
            <span className="bottom-completion-title">
              {conceptDone ? "Completed!" : "Finished reading & checking your understanding?"}
            </span>
            <span className="bottom-completion-sub">
              {activeTopicTitle} · Concept {conceptIndexInTopic + 1} of {topicConceptIds.length}
            </span>
          </div>
          <div className="bottom-completion-actions">
            <button
              type="button"
              className={`bottom-complete-btn ${conceptDone ? "completed" : ""}`}
              onClick={() => toggleConceptCompleted(concept.id)}
            >
              {conceptDone ? "✓ Marked as Complete" : "Mark as Complete"}
            </button>
            <button
              type="button"
              onClick={() => setConceptsCompleted(topicConceptIds, !allTopicLearned)}
              className={`topic-revise-pill ${allTopicLearned ? "revised" : ""}`}
              title="Mark all concepts in this topic as completed"
            >
              {allTopicLearned ? "✓ Topic Completed" : "Mark Topic Complete"}
            </button>
          </div>
        </div>

        {/* Sequential Prev / Next Concept Footer */}
        <div className="nav-footer">
          {prevConcept ? (
            <Link
              href={`/core-cs/${prevConcept.subjectSlug}/${prevConcept.topicSlug}/${prevConcept.conceptId}/`}
              className="nav-btn prev"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">← Previous Concept</span>
              <span className="nav-btn-title">{prevConcept.conceptTitle}</span>
              {prevConcept.topicSlug !== activeTopicId && (
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  From: {prevConcept.topicTitle}
                </span>
              )}
            </Link>
          ) : (
            <Link
              href="/core-cs/"
              className="nav-btn prev"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">← Core CS Hub</span>
              <span className="nav-btn-title">All Core CS Subjects</span>
            </Link>
          )}

          {nextConcept ? (
            <Link
              href={`/core-cs/${nextConcept.subjectSlug}/${nextConcept.topicSlug}/${nextConcept.conceptId}/`}
              className="nav-btn next"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">Next Concept →</span>
              <span className="nav-btn-title">{nextConcept.conceptTitle}</span>
              {nextConcept.topicSlug !== activeTopicId && (
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  Topic: {nextConcept.topicTitle}
                </span>
              )}
            </Link>
          ) : (
            <Link href="/core-cs/" className="nav-btn next" style={{ textDecoration: "none" }}>
              <span className="nav-btn-label">Subject Complete →</span>
              <span className="nav-btn-title">Return to Core CS Hub</span>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
