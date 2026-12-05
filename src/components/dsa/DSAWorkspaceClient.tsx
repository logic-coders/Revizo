"use client";

import { useState } from "react";
import Link from "next/link";
import type { DSAWorkspaceProps } from "@/data/dsa";
import { useBookmarks } from "@/components/BookmarkProvider";
import DSASidebar from "./DSASidebar";
import DSASolutionView from "./DSASolutionView";
import { FiArrowLeft, FiGrid, FiSidebar } from "react-icons/fi";

export default function DSAWorkspaceClient({
  problem,
  modules,
  summaries,
  activeModule,
  activeTopic,
  flatIndex,
  indexInTopic,
  topicProblemIds,
  prevSummary,
  nextSummary,
  relatedSummaries,
}: DSAWorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isDSAProblemCompleted, setDSAProblemsCompleted } = useBookmarks();

  const allTopicDone =
    topicProblemIds.length > 0 &&
    topicProblemIds.every((id) => isDSAProblemCompleted(id));

  return (
    <div className="workspace-layout">
      <DSASidebar
        modules={modules}
        summaries={summaries}
        activeModuleSlug={activeModule.slug}
        activeTopicId={activeTopic.id}
        activeProblemId={problem.id}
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
        aria-label="Toggle DSA sidebar"
      >
        <FiSidebar size={20} />
      </button>

      <main className={`content-area ${sidebarCollapsed ? "sidebar-collapsed-mode" : ""}`}>
        {/* Breadcrumb + Quick Back Links */}
        <div className="breadcrumb">
          {sidebarCollapsed && (
            <button
              type="button"
              className="desktop-expand-sidebar-btn"
              onClick={() => setSidebarCollapsed(false)}
              title="Open DSA sheet navigation"
            >
              <FiSidebar size={15} />
              <span>A2Z Sheet</span>
            </button>
          )}
          <Link href="/">Interview Prep</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href="/subjects/dsa/">DSA Dashboard</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href={`/subjects/dsa/#${activeModule.slug}`}>{activeModule.title}</Link>
          <span className="breadcrumb-separator">›</span>
          <Link href={`/subjects/dsa/#${activeTopic.id}`}>{activeTopic.title}</Link>
          <span className="breadcrumb-separator">›</span>
          <span className="breadcrumb-current">{problem.title}</span>
        </div>

        {/* Navigation Utility Bar (Back to Topic + Back to Dashboard) */}
        <div className="topic-header">
          <div className="topic-header-row">
            <div className="topic-header-info">
              <span className="topic-title">
                {activeModule.title} · {activeTopic.title}
              </span>
              <span className="topic-question-count">
                • Question {indexInTopic + 1} of {topicProblemIds.length} (Sheet #
                {flatIndex + 1}/{summaries.length})
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <Link href={`/subjects/dsa/#${activeTopic.id}`} className="dsa-nav-chip-btn">
                <FiArrowLeft size={13} />
                <span>Back to Topic</span>
              </Link>
              <Link href="/subjects/dsa/" className="dsa-nav-chip-btn">
                <FiGrid size={13} />
                <span>DSA Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={() => setDSAProblemsCompleted(topicProblemIds, !allTopicDone)}
                className={`topic-revise-pill ${allTopicDone ? "revised" : ""}`}
                title="Mark all questions in this topic as completed"
              >
                {allTopicDone ? "✓ Topic Solved" : "Mark Topic Solved"}
              </button>
            </div>
          </div>
        </div>

        {/* Full 5-Section Solution View */}
        <DSASolutionView problem={problem} relatedProblems={relatedSummaries} />

        {/* Sequential Previous / Next Question Footer */}
        <div className="nav-footer">
          {prevSummary ? (
            <Link
              href={`/subjects/dsa/${prevSummary.topicId}/${prevSummary.id}/`}
              className="nav-btn prev"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">← Previous Question</span>
              <span className="nav-btn-title">
                #{prevSummary.sequenceNumber}. {prevSummary.title}
              </span>
              {prevSummary.topicId !== activeTopic.id && (
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  Topic: {prevSummary.topicTitle}
                </span>
              )}
            </Link>
          ) : (
            <Link
              href="/subjects/dsa/"
              className="nav-btn prev"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">← Overview</span>
              <span className="nav-btn-title">Return to DSA Dashboard</span>
            </Link>
          )}

          {nextSummary ? (
            <Link
              href={`/subjects/dsa/${nextSummary.topicId}/${nextSummary.id}/`}
              className="nav-btn next"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">Next Question →</span>
              <span className="nav-btn-title">
                #{nextSummary.sequenceNumber}. {nextSummary.title}
              </span>
              {nextSummary.topicId !== activeTopic.id && (
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  Next Topic: {nextSummary.topicTitle}
                </span>
              )}
            </Link>
          ) : (
            <Link
              href="/subjects/dsa/"
              className="nav-btn next"
              style={{ textDecoration: "none" }}
            >
              <span className="nav-btn-label">Completed Sheet ✓</span>
              <span className="nav-btn-title">Return to DSA Dashboard</span>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
