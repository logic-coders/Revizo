import Link from "next/link";
import { subjects } from "@/data/subjects";
import { getCoreCSStats } from "@/data/core-cs";
import { getDSADashboardProps } from "@/data/dsa";
import HomeSubjectsClient from "@/components/HomeSubjectsClient";

export default function HomePage() {
  const coreStats = getCoreCSStats();
  const dsaProps = getDSADashboardProps();
  const dsaMeta = {
    totalModules: dsaProps.stats.totalModules,
    totalTopics: dsaProps.stats.totalTopics,
    totalProblems: dsaProps.stats.totalProblems,
    problemIds: dsaProps.summaries.map((s) => s.id),
    searchableKeywords: dsaProps.modules.map((m) => m.title).join(" "),
  };

  const totalQuestions = subjects.reduce((acc, s) => 
    acc + s.categories.reduce((catAcc, cat) => 
      catAcc + cat.subTopics.reduce((subAcc, topic) => subAcc + (topic.questions?.length || 0), 0)
    , 0)
  , 0);
  const activeSubjects = subjects.filter((s) => s.categories.length > 0).length;

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          <span>AI-Powered Interview Preparation</span>
        </div>
        <h1 className="hero-title">
          Ace Your Next
          <br />
          <span className="hero-title-gradient">Software Engineer Interview</span>
        </h1>
        <p className="hero-subtitle">
          AI-curated interview questions with structured, in-depth answers across
          all major tech stacks. Your one-stop last-minute revision hub.
        </p>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-value">{subjects.length + 1}</div>
            <div className="hero-stat-label">Subjects</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{totalQuestions + dsaMeta.totalProblems}+</div>
            <div className="hero-stat-label">Questions</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">{activeSubjects + 1}</div>
            <div className="hero-stat-label">Active Courses</div>
          </div>
        </div>
      </section>

      {/* Core CS Learning Section Callout */}
      <section className="subjects-section" style={{ paddingBottom: 0 }}>
        <Link href="/core-cs/" className="corecs-home-banner">
          <div className="corecs-home-banner-left">
            <span className="corecs-home-badge">
              NEW SECTION · COMPETITIVE EXAM &amp; CORE FOUNDATIONS
            </span>
            <h2 className="corecs-home-title">
              Core Computer Science (Core CS) Learning Hub
            </h2>
            <p className="corecs-home-desc">
              Master {coreStats.totalSubjects} fundamental CS subjects — DSA, Operating Systems, COA,
              Computer Networks, DBMS &amp; SQL, Cyber Security, and Algorithms — with concept-by-concept
              vertical deep dives, C/C++/Java/SQL examples, diagrams, and instant Quick Revision checks
              after every concept.
            </p>
          </div>
          <div className="corecs-home-banner-right">
            <div className="corecs-home-metrics">
              <span>{coreStats.totalSubjects} Subjects</span>
              <span>{coreStats.totalConcepts} Concepts</span>
              <span>{coreStats.totalRevisionQuestions} Quick Checks</span>
            </div>
            <span className="corecs-home-cta">Open Core CS Hub →</span>
          </div>
        </Link>
      </section>

      {/* Subjects Grid */}
      <section className="subjects-section">
        <HomeSubjectsClient subjects={subjects} dsaMeta={dsaMeta} />
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <p>
          Built with ✨ AI-powered content curation ·{" "}
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            View on GitHub
          </a>
        </p>
      </footer>
    </>
  );
}
