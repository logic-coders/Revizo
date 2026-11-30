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
  activeModuleTitle,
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
  const { isConceptCompleted, setConceptsCompleted } = useBookmarks();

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
        {/* 4-Level Hierarchical Breadcrumb */}
        <div className="breadcrumb">
          {sidebarCollapsed && (
            <button
              type="button"
              className="desktop-expand-sidebar-btn"
              onClick={() => setSidebarCollapsed(false)}
              title="Open sidebar navigation"
            >
              <FiSidebar size={15} />
              <span>Syllabus</span>
            </button>
          )}
          <Link href="/">Home</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href="/core-cs/">Core CS</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href={`/core-cs/${subject.slug}/`}>{subject.shortTitle}</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href={`/core-cs/${subject.slug}/#${activeModuleId}`}>{activeModuleTitle}</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href={`/core-cs/${subject.slug}/#${activeTopicId}`}>{activeTopicTitle}</Link>
          {concept.subtopic && (
            <>
              <span className="breadcrumb-separator">›</span>
              <span style={{ color: "var(--text-secondary)" }}>{concept.subtopic}</span>
            </>
          )}
          <span className="breadcrumb-separator">›</span>
          <span className="breadcrumb-current">{concept.title}</span>
        </div>

        {/* Topic Progress Header Bar */}
        <div className="topic-header">
          <div className="topic-header-row">
            <div className="topic-header-info">
              <span className="topic-title">{activeTopicTitle}</span>
              <span className="topic-question-count">
                • Concept {conceptIndexInTopic + 1} of {topicConceptIds.length} (Lesson{" "}
                {flatIndex + 1}/{totalSubjectConcepts})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setConceptsCompleted(topicConceptIds, !allTopicLearned)}
              className={`topic-revise-pill ${allTopicLearned ? "revised" : ""}`}
              title="Mark all concepts in this topic as learned"
            >
              {allTopicLearned ? "✓ Topic Learned" : "Mark Topic Learned"}
            </button>
          </div>
        </div>

        {/* Individual 14-Section Concept Learning Article */}
        <CoreCSConceptView
          concept={concept}
          conceptNumber={flatIndex + 1}
          moduleTitle={activeModuleTitle}
          topicTitle={activeTopicTitle}
          relatedConcepts={relatedConcepts}
        />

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
              href={`/core-cs/${subject.slug}/`}
              className="nav-btn prev"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">← Subject Syllabus</span>
              <span className="nav-btn-title">{subject.title}</span>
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
