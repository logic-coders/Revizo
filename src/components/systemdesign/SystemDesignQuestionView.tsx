"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { CodeFileItem, Question } from "@/types";
import CodeBlock from "@/components/CodeBlock";
import FlowDiagram from "@/components/FlowDiagram";
import HLDArchitectureFlow from "@/components/HLDArchitectureFlow";
import HLDBlueprintDiagram from "@/components/systemdesign/HLDBlueprintDiagram";
import DatabaseSchemaGrid from "@/components/systemdesign/DatabaseSchemaGrid";
import LLDClassDiagramComponent from "@/components/LLDClassDiagram";
import SDConceptVisualizer from "@/components/systemdesign/SDConceptVisualizer";
import SDProductionDiagram, {
  hasProductionDiagram,
} from "@/components/systemdesign/SDProductionDiagrams";
import TableView, { parseTableData } from "@/components/TableView";
import { useBookmarks } from "@/components/BookmarkProvider";
import FormattedText, { formatInlineText } from "@/components/FormattedText";
import { FiBookmark, FiChevronDown, FiChevronUp } from "react-icons/fi";

interface ParsedApiContractBlock {
  useLabel: string;
  code: string;
}

function parseApiContractCards(
  apiContracts: string,
  apiCardTitles?: string[]
): ParsedApiContractBlock[] {
  const blocks: string[] = [];
  const fenceRegex = /```(?:http|json|text)?\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(apiContracts)) !== null) {
    const code = match[1].trim();
    if (code) blocks.push(code);
  }
  if (blocks.length === 0) return [];

  return blocks.map((code, idx) => {
    const firstContentLine =
      code
        .split("\n")
        .map((l) => l.trim())
        .find((l) => l && !l.startsWith("#")) || "";
    const sigMatch = firstContentLine.match(/^(GET|POST|PUT|PATCH|DELETE|FRAME)\s+(\S+)/i);
    const useLabel =
      apiCardTitles?.[idx] ||
      (sigMatch ? `${sigMatch[1].toUpperCase()} ${sigMatch[2]}` : `Endpoint ${idx + 1}`);

    return { useLabel, code };
  });
}

interface ParsedBottleneckItem {
  category: "rejected" | "failure" | "scale";
  title: string;
  body: string;
}

function parseBottleneckItems(text: string): ParsedBottleneckItem[] | null {
  const markerRe = /\*\*((?:Rejected Alternative|Failure Mode|What Breaks at 10× Load)[\s\S]*?:)\*\*\s*/g;
  const matches = [...text.matchAll(markerRe)];
  if (matches.length < 2 || matches[0].index !== 0) {
    return null;
  }

  return matches.map((m, i) => {
    const rawHeading = m[1].replace(/:$/, "").trim();
    const start = m.index! + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index! : text.length;
    const body = text.slice(start, end).trim();

    if (rawHeading.startsWith("Rejected Alternative")) {
      return {
        category: "rejected",
        title: rawHeading.replace(/^Rejected Alternative\s*[—-]\s*/, "").trim(),
        body,
      };
    }
    if (rawHeading.startsWith("Failure Mode")) {
      return {
        category: "failure",
        title: rawHeading.replace(/^Failure Mode\s*[—-]\s*/, "").trim(),
        body,
      };
    }
    return {
      category: "scale",
      title: rawHeading,
      body,
    };
  });
}

function BottlenecksSection({ content }: { content: string }) {
  const items = parseBottleneckItems(content);
  if (!items) {
    return <FormattedText content={content} />;
  }

  const rejected = items.filter((it) => it.category === "rejected");
  const failures = items.filter((it) => it.category === "failure");
  const scale = items.filter((it) => it.category === "scale");

  return (
    <div className="sd-bn-groups">
      {rejected.length > 0 && (
        <div className="sd-bn-group sd-bn-rejected">
          <div className="sd-bn-group-title">Rejected Alternatives (Why Naive Designs Fail)</div>
          <ul className="sd-bn-list">
            {rejected.map((it, idx) => (
              <li key={idx} className="sd-bn-item">
                <div className="sd-bn-item-title">{formatInlineText(it.title)}</div>
                <div className="sd-bn-item-body">{formatInlineText(it.body)}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {failures.length > 0 && (
        <div className="sd-bn-group sd-bn-failure">
          <div className="sd-bn-group-title">Failure Modes &amp; Recovery</div>
          <ul className="sd-bn-list">
            {failures.map((it, idx) => (
              <li key={idx} className="sd-bn-item">
                <div className="sd-bn-item-title">{formatInlineText(it.title)}</div>
                <div className="sd-bn-item-body">{formatInlineText(it.body)}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {scale.length > 0 && (
        <div className="sd-bn-group sd-bn-scale">
          <div className="sd-bn-group-title">Next Bottleneck — What Breaks at 10× Load</div>
          <ul className="sd-bn-list">
            {scale.map((it, idx) => (
              <li key={idx} className="sd-bn-item">
                <div className="sd-bn-item-body">{formatInlineText(it.body)}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function splitJavaCodeIntoFiles(code: string): CodeFileItem[] {
  const lines = code.split("\n");
  const declRegex = /^(?:public\s+)?(?:abstract\s+|final\s+|static\s+)?(?:class|interface|enum|record)\s+([A-Za-z0-9_]+)/;
  const starts: { idx: number; name: string }[] = [];

  lines.forEach((line, i) => {
    const m = line.match(declRegex);
    if (m) {
      // Include preceding annotations (@Data, @Component, @Service, etc.) and leading comment
      let startIdx = i;
      while (
        startIdx > 0 &&
        (lines[startIdx - 1].trim().startsWith("@") ||
          lines[startIdx - 1].trim().startsWith("//"))
      ) {
        startIdx--;
      }
      starts.push({ idx: startIdx, name: `${m[1]}.java` });
    }
  });

  if (starts.length <= 1) {
    return [{ fileName: starts[0]?.name || "Solution.java", code }];
  }

  return starts.map((s, k) => {
    const endIdx = k + 1 < starts.length ? starts[k + 1].idx : lines.length;
    return {
      fileName: s.name,
      code: lines.slice(s.idx, endIdx).join("\n").trim(),
    };
  });
}

interface SystemDesignQuestionViewProps {
  question: Question;
  index: number;
  onNavigateToTopic?: (topicId: string) => void;
}

export default function SystemDesignQuestionView({
  question,
  index,
  onNavigateToTopic,
}: SystemDesignQuestionViewProps) {
  const { toggleBookmark, isBookmarked } = useBookmarks();
  const bookmarked = isBookmarked(question.id);
  const [tocOpen, setTocOpen] = useState(false);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [hldArchTab, setHldArchTab] = useState<"blueprint" | "scaling">("blueprint");

  const javaFiles: CodeFileItem[] = useMemo(() => {
    if (question.answer.codeFiles && question.answer.codeFiles.length > 0) {
      return question.answer.codeFiles;
    }
    if (question.answer.codeDemo?.code && (question.answer.codeDemo.language || "java") === "java") {
      return splitJavaCodeIntoFiles(question.answer.codeDemo.code);
    }
    return [];
  }, [question.answer.codeFiles, question.answer.codeDemo]);

  const unifiedHld = question.answer.unifiedHld;
  const unifiedLld = question.answer.unifiedLld;
  const isUnified = Boolean(unifiedHld || (question.answer.hldNetworkFlow && question.answer.classDiagram));
  const isDesignPattern =
    !isUnified &&
    Boolean(question.answer.classDiagram) &&
    /^(?:lld-(?:create|struct|behav)-|sd-lld-pat-)/.test(question.id);
  const isConcept = !isUnified && !isDesignPattern && question.questionType === "Concept";
  const isLld =
    !isUnified && !isConcept && !isDesignPattern && Boolean(question.answer.classDiagram);
  const classDiagram = question.answer.classDiagram;
  const hldNetwork = question.answer.hldNetworkFlow;
  const followUps = question.answer.followUpQuestions || question.answer.theyMightAskNext || [];
  const takeaways = question.answer.importantTakeaways || [];

  const tocSections = isUnified
    ? [
        { id: "sd-part-hld", label: "Part A: HLD — Requirements & Estimation" },
        { id: "sd-sec-hld-arch", label: "A2. Bird's-Eye Architecture & Flow" },
        { id: "sd-sec-hld-data", label: "A3. Database Design, Caching & CAP" },
        { id: "sd-sec-hld-comm", label: "A4. Components, API Analysis & Flow" },
        { id: "sd-sec-hld-scale", label: "A5. Scalability, Reliability & Bottlenecks" },
        { id: "sd-part-lld", label: "Part B: LLD — Classes & Relationships" },
        { id: "sd-sec-lld-uml", label: "B2. Interactive UML & Design Patterns" },
        { id: "sd-sec-lld-code", label: "B3. Java Implementation & Trade-offs" },
      ]
    : isConcept
    ? [
        { id: "sd-sec-1", label: "1. Direct Definition & Mental Model" },
        { id: "sd-sec-2", label: "2. Why It Is Needed" },
        { id: "sd-sec-3", label: "3. How It Works & Visuals" },
        { id: "sd-sec-4", label: "4. Practical Example & Code" },
        { id: "sd-sec-5", label: "5. Advantages, Limitations & Use Cases" },
      ]
    : isDesignPattern
    ? [
        { id: "sd-sec-1", label: "1. Question & Production Challenge" },
        { id: "sd-sec-2", label: "2. How This Pattern Is Best Fit" },
        { id: "sd-sec-3", label: "3. Classes & Interfaces Needed" },
        { id: "sd-sec-4", label: "4. Communication & UML Diagram" },
        { id: "sd-sec-5", label: "5. Code Implementation" },
        { id: "sd-sec-6", label: "6. Comparison, Trade-offs & Follow-ups" },
      ]
    : isLld
    ? [
        { id: "sd-sec-1", label: "1. Understand Requirements" },
        { id: "sd-sec-2", label: "2. Classes, Interfaces & Objects" },
        { id: "sd-sec-3", label: "3. Responsibilities & Relationships" },
        { id: "sd-sec-4", label: "4. Interactive UML Diagram" },
        { id: "sd-sec-5", label: "5. Design Patterns" },
        { id: "sd-sec-6", label: "6. Java Implementation" },
        { id: "sd-sec-7", label: "7. Design Trade-offs & Follow-ups" },
      ]
    : [
        { id: "sd-sec-1", label: "1. Understand Requirements" },
        { id: "sd-sec-2", label: "2. Bird's-Eye View" },
        { id: "sd-sec-3", label: "3. Component Communication" },
        { id: "sd-sec-4", label: "4. Scalability & Data Model" },
        { id: "sd-sec-5", label: "5. Reliability & Availability" },
        { id: "sd-sec-6", label: "6. Bottlenecks & Trade-offs" },
        { id: "sd-sec-7", label: "7. Future Improvements & Follow-ups" },
      ];

  const scrollToSection = (secId: string) => {
    setTocOpen(false);
    const el = document.getElementById(secId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <article className="question-card" id={question.id}>
      {/* Top Question Header (DSA-style clean hierarchy) */}
      <div className="question-header" style={{ cursor: "default" }}>
        <div className="question-number">{isConcept ? "C" : `#${index + 1}`}</div>
        <div className="question-title-area">
          <h1 className="question-title">{formatInlineText(question.question)}</h1>
          <div className="question-meta">
            <span className={`difficulty-badge difficulty-${question.difficulty.toLowerCase()}`}>
              {question.difficulty}
            </span>
            <span className="dsa-pattern-chip">
              {isUnified
                ? "HLD + LLD Blueprint"
                : isConcept
                ? classDiagram
                  ? "LLD Concept"
                  : "HLD Concept"
                : isDesignPattern
                ? "Design Pattern (LLD)"
                : isLld
                ? "Low-Level Design (LLD)"
                : "High-Level Design (HLD)"}
            </span>
            {question.questionType && !isConcept && (
              <span className="ai-badge">{question.questionType}</span>
            )}
            {question.frequency >= 5 && (
              <span className="most-asked-badge">Most Asked</span>
            )}
            <span className="verified-date">✓ Verified {question.lastVerified}</span>
          </div>
        </div>

        <div className="question-actions">
          <div className="editorial-toc-wrap">
            <button
              type="button"
              className="editorial-toc-btn"
              onClick={() => setTocOpen((o) => !o)}
              aria-expanded={tocOpen}
              title="Jump to section"
            >
              TOC ▾
            </button>
            {tocOpen && (
              <div className="editorial-toc-menu">
                {tocSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className="editorial-toc-item"
                    onClick={() => scrollToSection(sec.id)}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`bookmark-btn ${bookmarked ? "bookmarked" : ""}`}
            onClick={() => toggleBookmark(question.id)}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}
            title={bookmarked ? "Remove bookmark" : "Bookmark this question"}
          >
            <FiBookmark size={16} />
          </button>
        </div>
      </div>

      <div className="question-answer">
        {isUnified ? (
          <>
            {/* ==============================================================
                PART A: HLD — HIGH-LEVEL DESIGN
               ============================================================== */}
            <div id="sd-part-hld" className="sd-part-banner sd-part-banner-hld">
              <span className="sd-part-badge">PART A</span>
              <div>
                <h2 className="sd-part-title">High-Level Design (HLD) — Architecture &amp; Scale</h2>
                <p className="sd-part-sub">
                  Requirements, capacity math, distributed components, APIs, storage, scaling, and reliability.
                </p>
              </div>
            </div>

            <section className="answer-section answer-section-quick">
              <div className="answer-section-label">
                A1. Clarify &amp; Understand Requirements
              </div>
              <blockquote className="quick-answer-text">
                {formatInlineText(question.answer.quickAnswer)}
              </blockquote>
              {unifiedHld?.clarifyingQuestions && unifiedHld.clarifyingQuestions.length > 0 && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-label">Step 1: Questions to Ask the Interviewer</div>
                  <div className="sd-clarify-list">
                    {unifiedHld.clarifyingQuestions.map((cq, idx) => (
                      <div key={idx} className="sd-clarify-item">
                        <div className="sd-clarify-q">
                          <span className="sd-clarify-num">Q{idx + 1}.</span> {formatInlineText(cq.question)}
                        </div>
                        <div className="sd-clarify-impact">
                          <strong>Why it matters:</strong> {formatInlineText(cq.impact)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {unifiedHld ? (
                <div className="sd-req-grid" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Functional Requirements (FR)</div>
                    <ul className="sd-bullet-list">
                      {unifiedHld.functionalRequirements.map((req, idx) => (
                        <li key={idx}>{formatInlineText(req)}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Non-Functional Requirements (NFR)</div>
                    <ul className="sd-bullet-list">
                      {unifiedHld.nonFunctionalRequirements.map((req, idx) => (
                        <li key={idx}>{formatInlineText(req)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-label">Requirements &amp; Scope</div>
                  <FormattedText content={question.answer.whyItExists} />
                </div>
              )}
              {unifiedHld?.nfrAchievementTable && unifiedHld.nfrAchievementTable.length > 0 && (
                <div style={{ marginTop: "12px" }}>
                  <TableView
                    table={{
                      title: "How Each Non-Functional Requirement Is Achieved",
                      headers: ["Requirement", "Architectural Decision"],
                      rows: unifiedHld.nfrAchievementTable.map((r) => [r.requirement, r.howAchieved]),
                    }}
                  />
                </div>
              )}
              {(unifiedHld?.capacityBreakdown || unifiedHld?.capacityEstimation) && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-label">Capacity Estimation &amp; Back-of-the-Envelope Math</div>
                  {!unifiedHld?.capacityBreakdown && unifiedHld?.capacityEstimation && (
                    <FormattedText content={unifiedHld.capacityEstimation} />
                  )}
                  {unifiedHld?.capacityBreakdown && (
                    <div className="sd-capacity-wrap">
                      <div className="sd-capacity-grid">
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Registered Users</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.registeredUsers}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Daily Active (DAU)</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.dau}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Concurrent Users</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.concurrentUsers}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Average RPS</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.avgRps}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Peak RPS</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.peakRps}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Read : Write Ratio</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.readWriteRatio}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Storage Estimate</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.storageEstimate}</span>
                        </div>
                        <div className="sd-cap-cell">
                          <span className="sd-cap-k">Network Bandwidth</span>
                          <span className="sd-cap-v">{unifiedHld.capacityBreakdown.bandwidthEstimate}</span>
                        </div>
                      </div>
                      {unifiedHld.capacityBreakdown.assumptionsAndMath.length > 0 && (
                        <div style={{ marginTop: "12px" }}>
                          <div className="sd-evo-label">Step-by-Step Math &amp; Assumptions</div>
                          <ol className="sd-ordered-list">
                            {unifiedHld.capacityBreakdown.assumptionsAndMath.map((line, i) => (
                              <li key={i}>{formatInlineText(line)}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section id="sd-sec-hld-arch" className="answer-section">
              <div className="answer-section-label">
                A2. Bird&apos;s-Eye Architecture &amp; Interactive Flow
              </div>
              {hldNetwork ? (
                <div style={{ marginTop: "10px" }}>
                  {hldNetwork.blueprint ? (
                    <>
                      <div className="arch-view-tabs" style={{ marginBottom: "12px" }}>
                        <button
                          type="button"
                          className={`arch-tab-btn ${hldArchTab === "blueprint" ? "active" : ""}`}
                          onClick={() => setHldArchTab("blueprint")}
                        >
                          Multi-Zone Blueprint (Client · Edge · App · Data · Async · Monitoring)
                        </button>
                        <button
                          type="button"
                          className={`arch-tab-btn ${hldArchTab === "scaling" ? "active" : ""}`}
                          onClick={() => setHldArchTab("scaling")}
                        >
                          Traffic Scaling View (1K → 100K → 1M)
                        </button>
                      </div>
                      {hldArchTab === "blueprint" ? (
                        <HLDBlueprintDiagram blueprint={hldNetwork.blueprint} />
                      ) : (
                        <HLDArchitectureFlow network={hldNetwork} />
                      )}
                    </>
                  ) : (
                    <HLDArchitectureFlow network={hldNetwork} />
                  )}
                </div>
              ) : (
                <>
                  {unifiedHld?.birdEyeArchitecture ? (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">Architecture Overview</div>
                      <FormattedText content={unifiedHld.birdEyeArchitecture} />
                    </div>
                  ) : (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">Architecture Overview</div>
                      <FormattedText content={question.answer.whatItIs} />
                    </div>
                  )}
                  {question.answer.flowDiagram && (
                    <div style={{ marginTop: "14px" }}>
                      <FlowDiagram diagram={question.answer.flowDiagram} />
                    </div>
                  )}
                </>
              )}
            </section>

            <section id="sd-sec-hld-data" className="answer-section">
              <div className="answer-section-label">
                A3. Database Design, Caching/CDN &amp; CAP Decisions
              </div>
              {unifiedHld ? (
                <div className="dsa-vertical-stack">
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Database Selection &amp; Schema</div>
                    <DatabaseSchemaGrid content={unifiedHld.databaseAndSchema} />
                  </div>
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Caching, CDN &amp; Messaging</div>
                    <FormattedText content={unifiedHld.cachingAndMessaging} />
                  </div>
                  {unifiedHld.capAndConsistencyDecision && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">CAP Theorem &amp; Consistency Model</div>
                      <FormattedText content={unifiedHld.capAndConsistencyDecision} />
                    </div>
                  )}
                  {unifiedHld.deepConceptLinks && unifiedHld.deepConceptLinks.length > 0 && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">
                        Deep-Dive Concepts Used in This Design (Click to Learn Internally)
                      </div>
                      <div className="sd-concept-links-wrap">
                        {unifiedHld.deepConceptLinks.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            className="sd-concept-link-chip"
                          >
                            <span>{link.label}</span>
                            <span className="sd-concept-link-repo">{link.repo}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <FormattedText content={question.answer.usedInProduction} />
              )}
              {question.answer.comparisonTable && (
                <div style={{ marginTop: "14px" }}>
                  <TableView
                    table={
                      typeof question.answer.comparisonTable === "string"
                        ? parseTableData(question.answer.comparisonTable, "table") || {
                            headers: [],
                            rows: [],
                          }
                        : question.answer.comparisonTable
                    }
                  />
                </div>
              )}
            </section>

            <section id="sd-sec-hld-comm" className="answer-section">
              <div className="answer-section-label">
                A4. Component Roles, API Analysis &amp; Step-by-Step Request Flow
              </div>
              {unifiedHld?.components && unifiedHld.components.length > 0 && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "14px" }}>
                  <div className="dsa-intuition-label">Component Responsibilities</div>
                  <ul className="sd-bullet-list">
                    {unifiedHld.components.map((comp) => (
                      <li key={comp.name}>
                        <strong>{comp.name}:</strong> {formatInlineText(comp.responsibility)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {unifiedHld?.apiPurpose && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "14px" }}>
                  <div className="dsa-intuition-label">
                    API Analysis — Proper Purpose of This API &amp; Each Endpoint
                  </div>
                  <FormattedText content={unifiedHld.apiPurpose} />
                </div>
              )}
              {unifiedHld?.apiContracts && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "14px" }}>
                  <div className="dsa-intuition-label">API Contracts (HTTP Payloads, Status Codes &amp; Idempotency)</div>
                  <div className="sd-api-cards-stack">
                    {parseApiContractCards(unifiedHld.apiContracts, unifiedHld.apiCardTitles).map(
                      (card, idx) => (
                        <div key={idx} className="sd-api-card">
                          <div className="sd-api-card-hdr">
                            <span className="sd-api-card-pill">API {idx + 1}</span>
                            <span className="sd-api-card-use">{card.useLabel}</span>
                          </div>
                          <pre className="formatted-pre sd-api-card-pre">
                            <code>{card.code}</code>
                          </pre>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
              {unifiedHld?.requestFlowSteps && unifiedHld.requestFlowSteps.length > 0 && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "14px" }}>
                  <div className="dsa-intuition-label">Step-by-Step Request Flow</div>
                  <ol className="sd-ordered-list">
                    {unifiedHld.requestFlowSteps.map((step, idx) => (
                      <li key={idx}>{formatInlineText(step)}</li>
                    ))}
                  </ol>
                </div>
              )}
              {unifiedHld?.communicationAndDataFlow ? (
                <FormattedText content={unifiedHld.communicationAndDataFlow} />
              ) : (
                question.answer.internalWorking && (
                  <FormattedText content={question.answer.internalWorking} />
                )
              )}
            </section>

            <section id="sd-sec-hld-scale" className="answer-section">
              <div className="answer-section-label">
                A5. Scalability, Reliability, Bottlenecks &amp; Future Improvements
              </div>
              {unifiedHld ? (
                <div className="dsa-vertical-stack">
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Scalability, Reliability &amp; Availability</div>
                    <FormattedText content={unifiedHld.scalabilityAndReliability} />
                  </div>
                  {unifiedHld.trafficEvolution && unifiedHld.trafficEvolution.length > 0 && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">Traffic Growth Evolution (1K → 100K → 1M Concurrent Users)</div>
                      <div className="sd-evolution-grid">
                        {unifiedHld.trafficEvolution.map((ev, i) => (
                          <div key={i} className="sd-evo-card">
                            <div className="sd-evo-hdr">
                              <span className="sd-evo-stage">{i + 1}. {ev.stage}</span>
                              <span className="sd-evo-rps">{ev.rps}</span>
                            </div>
                            <div className="sd-evo-users">{ev.concurrentUsers}</div>
                            <ul className="sd-bullet-list">
                              <li><strong>Architecture:</strong> {formatInlineText(ev.architectureSummary)}</li>
                              {ev.componentsAddedOrScaled.map((item, j) => (
                                <li key={j}>{formatInlineText(item)}</li>
                              ))}
                              <li><strong>Bottleneck Solved:</strong> {formatInlineText(ev.bottleneckSolved)}</li>
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {unifiedHld.scalingDecisions && unifiedHld.scalingDecisions.length > 0 && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">Why Each Scaling Technique Is Used (Problem → Solution → Trade-offs)</div>
                      <div className="sd-scaling-list">
                        {unifiedHld.scalingDecisions.map((sd, i) => (
                          <div key={i} className="sd-scaling-card">
                            <div className="sd-scaling-title">{i + 1}. {sd.technique}</div>
                            <ul className="sd-bullet-list">
                              <li><strong>Problem Solved:</strong> {formatInlineText(sd.problemSolved)}</li>
                              <li><strong>Where Applied:</strong> {formatInlineText(sd.whereApplied)}</li>
                              <li><strong>How It Works:</strong> {formatInlineText(sd.howItWorks)}</li>
                              <li><strong>Without It:</strong> {formatInlineText(sd.withoutIt)}</li>
                              <li><strong>Trade-off:</strong> {formatInlineText(sd.tradeoffs)}</li>
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Bottlenecks, Failure Scenarios &amp; Trade-offs</div>
                    <BottlenecksSection content={unifiedHld.bottlenecksAndTradeoffs} />
                  </div>
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Future Improvements</div>
                    <FormattedText content={unifiedHld.futureImprovements} />
                  </div>
                </div>
              ) : (
                <FormattedText
                  content={
                    question.answer.tradeoffs ||
                    question.answer.tradeOffs ||
                    "Horizontal scaling via stateless services, partitioned storage, and asynchronous queues prevents single points of failure."
                  }
                />
              )}
            </section>

            {/* ==============================================================
                PART B: LLD — LOW-LEVEL DESIGN
               ============================================================== */}
            <div id="sd-part-lld" className="sd-part-banner sd-part-banner-lld">
              <span className="sd-part-badge">PART B</span>
              <div>
                <h2 className="sd-part-title">Low-Level Design (LLD) — Classes, UML &amp; Java Code</h2>
                <p className="sd-part-sub">
                  Translating the HLD services into clean classes, relationships, SOLID design patterns, interactive UML, and Java implementation.
                </p>
              </div>
            </div>

            <section className="answer-section">
              <div className="answer-section-label">
                B1. Bridging HLD to LLD — Classes, Interfaces &amp; Relationships
              </div>
              {unifiedLld?.hldToLldBridge && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "14px" }}>
                  <div className="dsa-intuition-label">How LLD Maps to the HLD Architecture</div>
                  <FormattedText content={unifiedLld.hldToLldBridge} />
                </div>
              )}
              {classDiagram && (
                <div className="sd-entity-grid">
                  {classDiagram.classes.map((cls) => (
                    <div key={cls.name} className="sd-entity-card dsa-depth-card">
                      <div className="sd-entity-hdr">
                        <span className="sd-entity-name">{cls.name}</span>
                        {cls.stereotype && (
                          <span className="sd-entity-stereo">«{cls.stereotype}»</span>
                        )}
                        {cls.patternTag && (
                          <span className="dsa-pattern-chip">{cls.patternTag}</span>
                        )}
                      </div>
                      {cls.description && (
                        <p className="sd-entity-desc">{formatInlineText(cls.description)}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section id="sd-sec-lld-uml" className="answer-section">
              <div className="answer-section-label">
                B2. Interactive UML Class Diagram &amp; Design Patterns
              </div>
              {classDiagram && (
                <LLDClassDiagramComponent
                  diagram={classDiagram}
                  flowDiagram={question.answer.flowDiagram}
                  diagramOnly
                />
              )}
              {unifiedLld && (
                <div className="dsa-vertical-stack" style={{ marginTop: "14px" }}>
                  {unifiedLld.solidPrinciplesApplied.length > 0 && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">SOLID Principles Applied</div>
                      <ul className="sd-bullet-list">
                        {unifiedLld.solidPrinciplesApplied.map((s, idx) => (
                          <li key={idx}>{formatInlineText(s)}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {unifiedLld.designPatternsUsed.length > 0 && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">Design Patterns — Problem Solved &amp; Justification</div>
                      <ul className="sd-bullet-list">
                        {unifiedLld.designPatternsUsed.map((dp, idx) => (
                          <li key={idx}>
                            <strong>{dp.pattern}:</strong>{" "}
                            {dp.problemWithoutPattern && (
                              <span>
                                <em>Problem without it:</em> {formatInlineText(dp.problemWithoutPattern)}{" "}
                              </span>
                            )}
                            {formatInlineText(dp.justification)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {unifiedLld.executionFlow && (
                    <div className="dsa-intuition-card dsa-depth-card">
                      <div className="dsa-intuition-label">Object Interaction &amp; Execution Flow</div>
                      <FormattedText content={unifiedLld.executionFlow} />
                    </div>
                  )}
                </div>
              )}
            </section>

            <section id="sd-sec-lld-code" className="answer-section">
              <div className="answer-section-label">
                B3. File-Wise Java Implementation &amp; LLD Trade-offs
              </div>
              {javaFiles.length > 1 ? (
                <div className="sd-code-files-wrap">
                  <div className="sd-code-file-tabs" role="tablist" aria-label="Java implementation files">
                    {javaFiles.map((f, idx) => {
                      const active = idx === Math.min(activeFileIdx, javaFiles.length - 1);
                      return (
                        <button
                          key={f.fileName + idx}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`sd-code-file-tab ${active ? "active" : ""}`}
                          onClick={() => setActiveFileIdx(idx)}
                        >
                          <span className="sd-file-num">{idx + 1}.</span> {f.fileName}
                        </button>
                      );
                    })}
                  </div>
                  {(() => {
                    const currentFile = javaFiles[Math.min(activeFileIdx, javaFiles.length - 1)];
                    return (
                      <div className="sd-code-file-body">
                        {currentFile.role && (
                          <div className="sd-code-file-role">
                            <strong>{currentFile.fileName}:</strong> {formatInlineText(currentFile.role)}
                          </div>
                        )}
                        <CodeBlock
                          code={currentFile.code}
                          language="java"
                          explanation={
                            activeFileIdx === javaFiles.length - 1
                              ? question.answer.codeDemo?.explanation
                              : undefined
                          }
                        />
                      </div>
                    );
                  })()}
                </div>
              ) : (
                question.answer.codeDemo?.code && (
                  <CodeBlock
                    code={question.answer.codeDemo.code}
                    language={question.answer.codeDemo.language || "java"}
                    explanation={question.answer.codeDemo.explanation}
                  />
                )
              )}
              {question.answer.penPaperCode && (
                <div className="dsa-vertical-stack" style={{ marginTop: "12px" }}>
                  <button
                    type="button"
                    className="dsa-toggle-subcard-btn"
                    onClick={() => setShowBlueprint((b) => !b)}
                  >
                    {showBlueprint
                      ? "Hide Pen & Paper Blueprint ▲"
                      : "Show Pen & Paper Blueprint ▼"}
                  </button>
                  {showBlueprint && (
                    <CodeBlock
                      code={question.answer.penPaperCode.code}
                      language={question.answer.penPaperCode.language || "java"}
                      explanation={question.answer.penPaperCode.explanation}
                    />
                  )}
                </div>
              )}
              {unifiedLld?.extensibilityAndTradeoffs && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "14px" }}>
                  <div className="dsa-intuition-label">Extensibility &amp; LLD Design Trade-offs</div>
                  <FormattedText content={unifiedLld.extensibilityAndTradeoffs} />
                </div>
              )}
            </section>
          </>
        ) : isConcept ? (
          <>
            {/* CONCEPT 1. DIRECT DEFINITION & MENTAL MODEL */}
            <section id="sd-sec-1" className="answer-section answer-section-quick">
              <div className="answer-section-label">
                1. Direct Definition &amp; Mental Model
              </div>
              <blockquote className="quick-answer-text">
                {formatInlineText(question.answer.quickAnswer)}
              </blockquote>
              {question.answer.mentalModel && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-label">Mental Model</div>
                  <FormattedText content={question.answer.mentalModel} />
                </div>
              )}
            </section>

            {/* CONCEPT 2. WHY IT IS NEEDED */}
            <section id="sd-sec-2" className="answer-section">
              <div className="answer-section-label">
                2. Why This Concept Is Needed
              </div>
              <FormattedText content={question.answer.whyItExists} />
            </section>

            {/* CONCEPT 3. HOW IT WORKS STEP BY STEP & VISUALS */}
            <section id="sd-sec-3" className="answer-section">
              <div className="answer-section-label">
                3. How It Works — Step by Step
              </div>
              {question.answer.whatItIs && (
                <FormattedText content={question.answer.whatItIs} />
              )}
              {question.answer.internalWorking && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-label">Internal Mechanics</div>
                  <FormattedText content={question.answer.internalWorking} />
                </div>
              )}
              {hasProductionDiagram(question.id) ? (
                <div className="dsa-vertical-stack" style={{ marginTop: "14px" }}>
                  <SDProductionDiagram questionId={question.id} />
                  {question.answer.visualDiagrams
                    ?.filter((vd) => vd.kind === "sequence")
                    .map((vd, vIdx) => (
                      <SDConceptVisualizer key={`seq-${vIdx}`} diagram={vd} />
                    ))}
                </div>
              ) : question.answer.visualDiagrams && question.answer.visualDiagrams.length > 0 ? (
                <div className="dsa-vertical-stack" style={{ marginTop: "14px" }}>
                  {question.answer.visualDiagrams.map((vd, vIdx) => (
                    <SDConceptVisualizer key={vIdx} diagram={vd} />
                  ))}
                </div>
              ) : hldNetwork ? (
                <div style={{ marginTop: "14px" }}>
                  <HLDArchitectureFlow network={hldNetwork} />
                </div>
              ) : classDiagram ? (
                <div style={{ marginTop: "14px" }}>
                  <LLDClassDiagramComponent
                    diagram={classDiagram}
                    flowDiagram={question.answer.flowDiagram}
                    diagramOnly
                  />
                </div>
              ) : question.answer.flowDiagram ? (
                <div style={{ marginTop: "14px" }}>
                  <FlowDiagram diagram={question.answer.flowDiagram} />
                </div>
              ) : null}
            </section>

            {/* CONCEPT 4. PRACTICAL EXAMPLE, CODE & COMPARISON */}
            {(Boolean(question.answer.codeDemo?.code?.trim()) || question.answer.comparisonTable) && (
              <section id="sd-sec-4" className="answer-section">
                <div className="answer-section-label">
                  4. Practical Example &amp; Comparison
                </div>
                {Boolean(question.answer.codeDemo?.code?.trim()) && question.answer.codeDemo && (
                  <CodeBlock
                    code={question.answer.codeDemo.code}
                    language={question.answer.codeDemo.language || "java"}
                    explanation={question.answer.codeDemo.explanation}
                  />
                )}
                {question.answer.comparisonTable && (
                  <div style={{ marginTop: "14px" }}>
                    <TableView
                      table={
                        typeof question.answer.comparisonTable === "string"
                          ? parseTableData(question.answer.comparisonTable, "table") || {
                              headers: [],
                              rows: [],
                            }
                          : question.answer.comparisonTable
                      }
                    />
                  </div>
                )}
              </section>
            )}

            {/* CONCEPT 5. ADVANTAGES, LIMITATIONS & REAL-WORLD USE CASES */}
            <section id="sd-sec-5" className="answer-section">
              <div className="answer-section-label">
                5. Advantages, Limitations &amp; Real-World Use Cases
              </div>
              <div className="dsa-vertical-stack">
                {(question.answer.tradeoffs || question.answer.tradeOffs) && (
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Trade-offs &amp; Limitations</div>
                    <FormattedText
                      content={question.answer.tradeoffs || question.answer.tradeOffs || ""}
                    />
                  </div>
                )}
                {question.answer.usedInProduction && (
                  <div className="dsa-intuition-card dsa-depth-card">
                    <div className="dsa-intuition-label">Real-World Use Cases</div>
                    <FormattedText content={question.answer.usedInProduction} />
                  </div>
                )}
              </div>
            </section>
          </>
        ) : isDesignPattern && classDiagram ? (
          <>
            {/* PATTERN 1. QUESTION & PRODUCTION CHALLENGE */}
            <section id="sd-sec-1" className="answer-section answer-section-quick">
              <div className="answer-section-label">
                1. Question &amp; Production Challenge
              </div>
              <blockquote className="quick-answer-text">
                {formatInlineText(question.answer.quickAnswer)}
              </blockquote>
              <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                <div className="dsa-intuition-label">The Real Problem Without This Pattern</div>
                <FormattedText content={question.answer.whyItExists} />
              </div>
            </section>

            {/* PATTERN 2. HOW THIS DESIGN PATTERN IS THE BEST FIT */}
            <section id="sd-sec-2" className="answer-section">
              <div className="answer-section-label">
                2. How This Design Pattern Is the Best Fit
              </div>
              {question.answer.mentalModel && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "12px" }}>
                  <div className="dsa-intuition-label">Core Idea in One Picture</div>
                  <FormattedText content={question.answer.mentalModel} />
                </div>
              )}
              {question.answer.whatItIs && (
                <FormattedText content={question.answer.whatItIs} />
              )}
              {question.answer.internalWorking && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                  <div className="dsa-intuition-label">Internal Mechanics</div>
                  <FormattedText content={question.answer.internalWorking} />
                </div>
              )}
            </section>

            {/* PATTERN 3. CLASSES & INTERFACES NEEDED */}
            <section id="sd-sec-3" className="answer-section">
              <div className="answer-section-label">
                3. Classes &amp; Interfaces Needed
              </div>
              {(() => {
                const ifCount = classDiagram.classes.filter((c) => c.stereotype === "interface").length;
                const absCount = classDiagram.classes.filter((c) => c.stereotype === "abstract").length;
                const clsCount = classDiagram.classes.length - ifCount - absCount;
                const parts: string[] = [];
                if (ifCount > 0) parts.push(`${ifCount} interface${ifCount > 1 ? "s" : ""}`);
                if (absCount > 0) parts.push(`${absCount} abstract class${absCount > 1 ? "es" : ""}`);
                if (clsCount > 0) parts.push(`${clsCount} concrete class${clsCount > 1 ? "es" : ""}`);
                return (
                  <p style={{ margin: "0 0 12px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    To solve this cleanly, we need <strong style={{ color: "var(--text-primary)" }}>{parts.join(", ")}</strong> ({classDiagram.classes.length} total):
                  </p>
                );
              })()}
              <div className="sd-entity-grid">
                {classDiagram.classes.map((cls) => (
                  <div key={cls.name} className="sd-entity-card dsa-depth-card">
                    <div className="sd-entity-hdr">
                      <span className="sd-entity-name">{cls.name}</span>
                      {cls.stereotype && (
                        <span className="sd-entity-stereo">«{cls.stereotype}»</span>
                      )}
                      {cls.patternTag && (
                        <span className="dsa-pattern-chip">{cls.patternTag}</span>
                      )}
                    </div>
                    {cls.description && (
                      <p className="sd-entity-desc">{formatInlineText(cls.description)}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* PATTERN 4. HOW CLASSES & INTERFACES COMMUNICATE -> UML DIAGRAM */}
            <section id="sd-sec-4" className="answer-section">
              <div className="answer-section-label">
                4. How Classes &amp; Interfaces Communicate → UML Diagram
              </div>
              <LLDClassDiagramComponent
                diagram={classDiagram}
                flowDiagram={question.answer.flowDiagram}
                diagramOnly
              />
              {question.answer.flowDiagram && (
                <div style={{ marginTop: "16px" }}>
                  <FlowDiagram diagram={question.answer.flowDiagram} />
                </div>
              )}
            </section>

            {/* PATTERN 5. CODE IMPLEMENTATION */}
            <section id="sd-sec-5" className="answer-section">
              <div className="answer-section-label">
                5. Code Implementation
              </div>
              <CodeBlock
                code={question.answer.codeDemo.code}
                language={question.answer.codeDemo.language}
                explanation={question.answer.codeDemo.explanation}
              />
            </section>

            {/* PATTERN 6. COMPARISON, TRADE-OFFS & FOLLOW-UPS */}
            <section id="sd-sec-6" className="answer-section">
              <div className="answer-section-label">
                6. Comparison, Trade-offs &amp; Follow-ups
              </div>
              {question.answer.comparisonTable && (
                <div style={{ marginBottom: "14px" }}>
                  <TableView
                    table={
                      typeof question.answer.comparisonTable === "string"
                        ? parseTableData(question.answer.comparisonTable, "table") || {
                            headers: [],
                            rows: [],
                          }
                        : question.answer.comparisonTable
                    }
                  />
                </div>
              )}
              <div className="dsa-vertical-stack">
                <div className="dsa-intuition-card dsa-depth-card">
                  <div className="dsa-intuition-label">Design Trade-Offs</div>
                  <FormattedText
                    content={question.answer.tradeoffs || question.answer.tradeOffs || ""}
                  />
                </div>
                <div className="dsa-intuition-card dsa-depth-card">
                  <div className="dsa-intuition-label">Real-World Usage</div>
                  <FormattedText
                    content={
                      question.answer.realWorldApplication || question.answer.usedInProduction
                    }
                  />
                </div>
              </div>
              {takeaways.length > 0 && (
                <div className="corecs-pc-card pc-adv dsa-depth-card" style={{ marginTop: "14px" }}>
                  <h3>Key Interview Takeaways</h3>
                  <ul className="corecs-bullet-list">
                    {takeaways.map((t, i) => (
                      <li key={i}>{formatInlineText(t)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {followUps.length > 0 && (
                <div className="followup-list" style={{ marginTop: "14px" }}>
                  {followUps.map((fq, idx) => (
                    <FollowUpItem key={idx} question={fq.question} answer={fq.answer} />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : isLld && classDiagram ? (
          <>
            {/* LLD 1. UNDERSTAND REQUIREMENTS */}
            <section id="sd-sec-1" className="answer-section answer-section-quick">
              <div className="answer-section-label">
                1. Understand Requirements
              </div>
              <blockquote className="quick-answer-text">
                {formatInlineText(question.answer.quickAnswer)}
              </blockquote>
              <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                <div className="dsa-intuition-label">Core Problem &amp; Scope</div>
                <FormattedText content={question.answer.whyItExists} />
              </div>
            </section>

            {/* LLD 2. IDENTIFY CLASSES, INTERFACES & OBJECTS */}
            <section id="sd-sec-2" className="answer-section">
              <div className="answer-section-label">
                2. Identify Classes, Interfaces &amp; Objects
              </div>
              <div className="sd-entity-grid">
                {classDiagram.classes.map((cls) => (
                  <div key={cls.name} className="sd-entity-card dsa-depth-card">
                    <div className="sd-entity-hdr">
                      <span className="sd-entity-name">{cls.name}</span>
                      {cls.stereotype && (
                        <span className="sd-entity-stereo">«{cls.stereotype}»</span>
                      )}
                      {cls.patternTag && (
                        <span className="dsa-pattern-chip">{cls.patternTag}</span>
                      )}
                    </div>
                    {cls.description && (
                      <p className="sd-entity-desc">{formatInlineText(cls.description)}</p>
                    )}
                  </div>
                ))}
              </div>
              {question.answer.whatItIs && (
                <div style={{ marginTop: "14px" }}>
                  <FormattedText content={question.answer.whatItIs} />
                </div>
              )}
            </section>

            {/* LLD 3. RESPONSIBILITIES & RELATIONSHIPS */}
            <section id="sd-sec-3" className="answer-section">
              <div className="answer-section-label">
                3. Responsibilities &amp; Relationships
              </div>
              <div className="dsa-intuition-card dsa-depth-card">
                <div className="dsa-intuition-label">Object Mental Model</div>
                <FormattedText content={question.answer.mentalModel} />
              </div>
            </section>

            {/* LLD 4. INTERACTIVE UML CLASS DIAGRAM */}
            <section id="sd-sec-4" className="answer-section">
              <div className="answer-section-label">
                4. Interactive UML Class Diagram
              </div>
              <LLDClassDiagramComponent
                diagram={classDiagram}
                flowDiagram={question.answer.flowDiagram}
                diagramOnly
              />
            </section>

            {/* LLD 5. DESIGN PATTERNS */}
            <section id="sd-sec-5" className="answer-section">
              <div className="answer-section-label">
                5. Design Patterns &amp; Extensibility
              </div>
              <div className="pen-paper-patterns" style={{ marginBottom: "12px" }}>
                {(question.answer.penPaperCode?.designPatterns || classDiagram.designPatterns).map(
                  (pat, idx) => (
                    <span key={idx} className="pattern-pill">
                      {pat}
                    </span>
                  )
                )}
              </div>
              {question.answer.internalWorking && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "12px" }}>
                  <div className="dsa-intuition-label">How Patterns Work Together</div>
                  <FormattedText content={question.answer.internalWorking} />
                </div>
              )}
              {question.answer.flowDiagram && (
                <FlowDiagram diagram={question.answer.flowDiagram} />
              )}
            </section>

            {/* LLD 6. JAVA IMPLEMENTATION */}
            <section id="sd-sec-6" className="answer-section">
              <div className="answer-section-label">
                6. Java Implementation
              </div>
              {question.answer.penPaperCode ? (
                <>
                  <CodeBlock
                    code={question.answer.penPaperCode.code}
                    language={question.answer.penPaperCode.language}
                    explanation={question.answer.penPaperCode.explanation}
                  />
                  <div style={{ marginTop: "12px" }}>
                    <button
                      type="button"
                      className="dsa-toggle-subcard-btn"
                      onClick={() => setShowBlueprint((b) => !b)}
                    >
                      <span>
                        {showBlueprint ? "Hide 45-Min Interview Blueprint" : "Show 45-Min Interview Blueprint"}
                      </span>
                      {showBlueprint ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                    </button>
                    {showBlueprint && (
                      <div style={{ marginTop: "10px" }}>
                        <CodeBlock
                          code={question.answer.codeDemo.code}
                          language={question.answer.codeDemo.language}
                          explanation={question.answer.codeDemo.explanation}
                        />
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <CodeBlock
                  code={question.answer.codeDemo.code}
                  language={question.answer.codeDemo.language}
                  explanation={question.answer.codeDemo.explanation}
                />
              )}
            </section>

            {/* LLD 7. DESIGN TRADE-OFFS & FOLLOW-UPS */}
            <section id="sd-sec-7" className="answer-section">
              <div className="answer-section-label">
                7. Design Trade-offs, Production &amp; Follow-ups
              </div>
              {question.answer.comparisonTable && (
                <div style={{ marginBottom: "14px" }}>
                  <TableView
                    table={
                      typeof question.answer.comparisonTable === "string"
                        ? parseTableData(question.answer.comparisonTable, "table") || {
                            headers: [],
                            rows: [],
                          }
                        : question.answer.comparisonTable
                    }
                  />
                </div>
              )}
              <div className="dsa-vertical-stack">
                <div className="dsa-intuition-card dsa-depth-card">
                  <div className="dsa-intuition-label">Design Trade-Offs</div>
                  <FormattedText
                    content={question.answer.tradeoffs || question.answer.tradeOffs || ""}
                  />
                </div>
                <div className="dsa-intuition-card dsa-depth-card">
                  <div className="dsa-intuition-label">Real-World Usage</div>
                  <FormattedText
                    content={
                      question.answer.realWorldApplication || question.answer.usedInProduction
                    }
                  />
                </div>
              </div>
              {takeaways.length > 0 && (
                <div className="corecs-pc-card pc-adv dsa-depth-card" style={{ marginTop: "14px" }}>
                  <h3>Key Interview Takeaways</h3>
                  <ul className="corecs-bullet-list">
                    {takeaways.map((t, i) => (
                      <li key={i}>{formatInlineText(t)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {followUps.length > 0 && (
                <div className="followup-list" style={{ marginTop: "14px" }}>
                  {followUps.map((fq, idx) => (
                    <FollowUpItem key={idx} question={fq.question} answer={fq.answer} />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <>
            {/* HLD 1. UNDERSTAND REQUIREMENTS */}
            <section id="sd-sec-1" className="answer-section answer-section-quick">
              <div className="answer-section-label">
                1. Understand Requirements (FR &amp; NFR)
              </div>
              <blockquote className="quick-answer-text">
                {formatInlineText(question.answer.quickAnswer)}
              </blockquote>
              <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "12px" }}>
                <div className="dsa-intuition-label">Why This Architecture Matters</div>
                <FormattedText content={question.answer.whyItExists} />
              </div>
            </section>

            {/* HLD 2. BIRD'S-EYE VIEW */}
            <section id="sd-sec-2" className="answer-section">
              <div className="answer-section-label">
                2. Bird&apos;s-Eye View (Architecture &amp; Components)
              </div>
              <div className="dsa-intuition-card dsa-depth-card" style={{ marginBottom: "14px" }}>
                <div className="dsa-intuition-label">Architectural Mental Model</div>
                <FormattedText content={question.answer.mentalModel} />
              </div>
              {hldNetwork && hldNetwork.nodes.length > 0 && (
                <div className="sd-entity-grid" style={{ marginBottom: "14px" }}>
                  {hldNetwork.nodes.map((node) => (
                    <div key={node.id} className="sd-entity-card dsa-depth-card">
                      <div className="sd-entity-hdr">
                        {node.icon && <span>{node.icon}</span>}
                        <span className="sd-entity-name">{node.name}</span>
                        <span className="dsa-pattern-chip">{node.tech}</span>
                      </div>
                      <p className="sd-entity-desc">{node.role}</p>
                    </div>
                  ))}
                </div>
              )}
              {question.answer.whatItIs && (
                <FormattedText content={question.answer.whatItIs} />
              )}
            </section>

            {/* HLD 3. COMPONENT COMMUNICATION */}
            <section id="sd-sec-3" className="answer-section">
              <div className="answer-section-label">
                3. Component Communication &amp; Data Flow
              </div>
              {hldNetwork && <HLDArchitectureFlow network={hldNetwork} />}
              {question.answer.flowDiagram && (
                <div style={{ marginTop: hldNetwork ? "16px" : 0 }}>
                  <FlowDiagram diagram={question.answer.flowDiagram} />
                </div>
              )}
              {question.answer.internalWorking && (
                <div className="dsa-intuition-card dsa-depth-card" style={{ marginTop: "14px" }}>
                  <div className="dsa-intuition-label">Under-the-Hood Request Mechanics</div>
                  <FormattedText content={question.answer.internalWorking} />
                </div>
              )}
            </section>

            {/* HLD 4. SCALABILITY & DATA MODEL */}
            <section id="sd-sec-4" className="answer-section">
              <div className="answer-section-label">
                4. Scalability, Capacity &amp; Data Model
              </div>
              {question.answer.comparisonTable && (
                <div style={{ marginBottom: "14px" }}>
                  <TableView
                    table={
                      typeof question.answer.comparisonTable === "string"
                        ? parseTableData(question.answer.comparisonTable, "table") || {
                            headers: [],
                            rows: [],
                          }
                        : question.answer.comparisonTable
                    }
                  />
                </div>
              )}
              <CodeBlock
                code={question.answer.codeDemo.code}
                language={question.answer.codeDemo.language}
                explanation={question.answer.codeDemo.explanation}
              />
            </section>

            {/* HLD 5. RELIABILITY & AVAILABILITY */}
            <section id="sd-sec-5" className="answer-section">
              <div className="answer-section-label">
                5. Reliability, Fault Tolerance &amp; Availability
              </div>
              <div className="dsa-intuition-card dsa-depth-card">
                <div className="dsa-intuition-label">Production Resilience &amp; Redundancy</div>
                <FormattedText
                  content={
                    question.answer.realWorldApplication || question.answer.usedInProduction
                  }
                />
              </div>
            </section>

            {/* HLD 6. BOTTLENECKS & TRADE-OFFS */}
            <section id="sd-sec-6" className="answer-section">
              <div className="answer-section-label">
                6. Bottlenecks &amp; Trade-offs
              </div>
              <div className="dsa-intuition-card dsa-depth-card">
                <div className="dsa-intuition-label">Failure Modes &amp; Architectural Trade-Offs</div>
                <FormattedText
                  content={question.answer.tradeoffs || question.answer.tradeOffs || ""}
                />
              </div>
            </section>

            {/* HLD 7. FUTURE IMPROVEMENTS & FOLLOW-UPS */}
            <section id="sd-sec-7" className="answer-section">
              <div className="answer-section-label">
                7. Future Improvements, Takeaways &amp; Follow-ups
              </div>
              {takeaways.length > 0 && (
                <div className="corecs-pc-card pc-adv dsa-depth-card" style={{ marginBottom: "14px" }}>
                  <h3>Key Interview Takeaways</h3>
                  <ul className="corecs-bullet-list">
                    {takeaways.map((t, i) => (
                      <li key={i}>{formatInlineText(t)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {followUps.length > 0 && (
                <div className="followup-list">
                  {followUps.map((fq, idx) => (
                    <FollowUpItem key={idx} question={fq.question} answer={fq.answer} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Related Topics Footer */}
        {question.answer.relatedTopics.length > 0 && (
          <div className="answer-section">
            <div className="answer-section-label">
              Related Topics
            </div>
            <div className="related-topics-list">
              {question.answer.relatedTopics.map((topic, idx) => {
                const topicTitle = typeof topic === "string" ? topic : topic.title;
                const topicId = typeof topic === "string" ? topic : topic.id;
                return (
                  <button
                    key={idx}
                    type="button"
                    className="related-topic-chip"
                    onClick={() => onNavigateToTopic?.(topicId)}
                  >
                    {formatInlineText(topicTitle)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function FollowUpItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`followup-item ${open ? "followup-open" : ""}`}>
      <button type="button" className="followup-question" onClick={() => setOpen(!open)}>
        <span className="followup-q-icon">Q</span>
        <span>{formatInlineText(question)}</span>
        <span className={`followup-chevron ${open ? "expanded" : ""}`}>▼</span>
      </button>
      {open && (
        <div className="followup-answer">
          <FormattedText content={answer} />
        </div>
      )}
    </div>
  );
}
