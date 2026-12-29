"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useBookmarks } from "@/components/BookmarkProvider";
import type { SebiUnifiedHubProps } from "@/data/core-cs";
import { FiArrowLeft } from "react-icons/fi";

export default function SebiUnifiedHubClient({
  weightageMatrix,
  subjects,
  totalUniqueConcepts,
  totalChecks,
}: SebiUnifiedHubProps) {
  const { isConceptCompleted } = useBookmarks();

  const uniqueConceptIds = useMemo(() => {
    const s = new Set<string>();
    for (const subj of subjects) {
      for (const sec of subj.sections) {
        for (const c of sec.concepts) s.add(c.conceptId);
      }
    }
    return Array.from(s);
  }, [subjects]);

  const completedCount = useMemo(
    () => uniqueConceptIds.filter((id) => isConceptCompleted(id)).length,
    [uniqueConceptIds, isConceptCompleted]
  );

  const overallPct =
    uniqueConceptIds.length === 0
      ? 0
      : Math.round((completedCount / uniqueConceptIds.length) * 100);

  return (
    <div className="corecs-landing-container sebi-hub">
      <div style={{ marginBottom: "14px" }}>
        <Link href="/core-cs/" className="corecs-sidebar-back" style={{ display: "inline-flex" }}>
          <FiArrowLeft size={14} />
          <span>Back to Core CS Hub</span>
        </Link>
      </div>

      {/* Hero */}
      <section className="hero" style={{ paddingTop: "10px", paddingBottom: "24px" }}>
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          <span>Single Source of Truth · Zero Phase I / II Duplication</span>
        </div>
        <h1 className="hero-title">
          SEBI Grade A IT
          <br />
          <span className="hero-title-gradient">Official Weightage &amp; Subject Map</span>
        </h1>
        <p className="hero-subtitle">
          Every topic is written once inside its canonical Core CS repository at full Phase I +
          Phase II depth. Click any subject row below to jump straight into its repository.
        </p>

        <div className="hero-stats" style={{ marginTop: "22px" }}>
          <div className="hero-stat">
            <div className="hero-stat-value">9</div>
            <div className="hero-stat-label">Brochure Subjects</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{totalUniqueConcepts}</div>
            <div className="hero-stat-label">Canonical Concepts (Shared)</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{totalChecks}</div>
            <div className="hero-stat-label">Practice Checks</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{overallPct}%</div>
            <div className="hero-stat-label">
              {completedCount}/{uniqueConceptIds.length} Learned
            </div>
          </div>
        </div>
      </section>

      {/* Independent Official Weightage Matrix */}
      <section className="sebi-card-panel">
        <div className="sebi-panel-hdr">
          <h2>Official Examination Weightage Matrix (Phase I vs Phase II)</h2>
          <span className="sebi-panel-note">
            Percentages are independent per phase (Phase I = 100%, Phase II = 100%) — never summed
            across phases.
          </span>
        </div>
        <div className="sebi-table-scroll">
          <table className="sebi-weight-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Phase I Weightage</th>
                <th>Phase II Weightage</th>
                <th>Canonical Repository</th>
              </tr>
            </thead>
            <tbody>
              {weightageMatrix.map((row) => (
                <tr key={row.subject}>
                  <td>
                    <div className="sebi-w-subj">{row.subject}</div>
                    {row.note && <div className="sebi-w-note">{row.note}</div>}
                  </td>
                  <td>
                    <span className="sebi-w-pill p1">{row.phase1}</span>
                  </td>
                  <td>
                    <span className={`sebi-w-pill ${row.phase2 === "—" ? "muted" : "p2"}`}>
                      {row.phase2}
                    </span>
                  </td>
                  <td>
                    <Link
                      href={`/core-cs/${row.canonicalSubjectSlug}/`}
                      className="sebi-canon-link"
                    >
                      /{row.canonicalSubjectSlug}/ →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
