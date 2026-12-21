import Link from "next/link";
import { companyExperiences } from "@/data/company-interviews";
import { FiArrowLeft, FiBriefcase } from "react-icons/fi";

export const metadata = {
  title: "Company-Wise Interview Experience | Revizo",
  description:
    "Structured, source-verified company interview questions and rounds linked directly to full technical explanations.",
};

export default function CompanyInterviewsPage() {
  return (
    <div className="workspace-layout">
      {/* Native Core CS–style Left Sidebar: Companies */}
      <aside className="sidebar" aria-label="Companies directory">
        <div className="sidebar-header">
          <div style={{ marginBottom: "10px" }}>
            <Link href="/" className="corecs-sidebar-back">
              <FiArrowLeft size={13} />
              <span>Interview Prep</span>
            </Link>
          </div>

          <div className="sidebar-header-top">
            <div className="sidebar-subject-info">
              <div
                className="sidebar-subject-icon"
                style={{
                  background: "rgba(56, 189, 248, 0.16)",
                  border: "1px solid rgba(56, 189, 248, 0.35)",
                  color: "#38bdf8",
                }}
              >
                <FiBriefcase size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="sidebar-subject-name">Companies</div>
                <div className="sidebar-subject-count">
                  {companyExperiences.length}{" "}
                  {companyExperiences.length === 1 ? "company" : "companies"}
                </div>
              </div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Company list">
          {companyExperiences.map((exp) => {
            const totalQ = exp.rounds.reduce(
              (sum, r) => sum + r.questions.length,
              0
            );
            return (
              <div key={exp.slug} className="corecs-sidebar-module">
                <Link
                  href={`/company-interviews/${exp.slug}/`}
                  className="corecs-sidebar-module-btn"
                >
                  <span className="corecs-sidebar-module-label">
                    {exp.company}
                  </span>
                  <span className="ci-side-badge">{totalQ}</span>
                </Link>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="content-area">
        <div className="ci-main">
          <header className="ci-header">
            <div className="ci-header-meta">
              <span className="ci-source-pill">Company Repository</span>
              <span className="ci-meta-item">
                {companyExperiences.length}{" "}
                {companyExperiences.length === 1 ? "Company" : "Companies"}
              </span>
            </div>
            <h1 className="ci-title">Company-Wise Interview Experience</h1>
            <p className="ci-lead">
              Pick a company from the left sidebar to read real, spoken-style
              interview answers, production gotchas, short code examples, and
              direct links to full explanations.
            </p>
          </header>

          <div className="ci-company-list">
            {companyExperiences.map((exp) => {
              const totalQ = exp.rounds.reduce(
                (sum, r) => sum + r.questions.length,
                0
              );
              const availableRounds = exp.rounds.filter(
                (r) => r.status === "Available"
              ).length;

              return (
                <Link
                  key={exp.slug}
                  href={`/company-interviews/${exp.slug}/`}
                  className="ci-company-row"
                >
                  <div>
                    <h2 className="ci-company-name">{exp.company}</h2>
                    <p className="ci-company-role">
                      {exp.roleProfile}
                      {exp.experienceLevel ? ` · ${exp.experienceLevel}` : ""}
                    </p>
                    {exp.overview && (
                      <p className="ci-company-desc">{exp.overview}</p>
                    )}
                  </div>
                  <div className="ci-company-stats">
                    <span>{totalQ} questions</span>
                    <span>{availableRounds} rounds</span>
                    <span className="ci-company-arrow">Open Experience →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
