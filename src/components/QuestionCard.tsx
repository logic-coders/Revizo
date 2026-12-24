"use client";

import { useState, useMemo } from "react";
import { CodeFileItem, Question } from "@/types";
import CodeBlock from "./CodeBlock";
import FlowDiagram from "./FlowDiagram";
import HLDArchitectureFlow from "./HLDArchitectureFlow";
import LLDClassDiagramComponent from "./LLDClassDiagram";
import SDConceptVisualizer from "./systemdesign/SDConceptVisualizer";
import XYPlotVisualizer from "./aiml/XYPlotVisualizer";
import TableView, { parseTableData } from "./TableView";
import { useBookmarks } from "./BookmarkProvider";
import FormattedText, { formatInlineText } from "./FormattedText";

function splitJavaCodeIntoFiles(code: string): CodeFileItem[] {
  const lines = code.split("\n");
  const declRegex = /^(?:public\s+)?(?:abstract\s+|final\s+|static\s+)?(?:class|interface|enum|record)\s+([A-Za-z0-9_]+)/;
  const starts: { idx: number; name: string }[] = [];

  lines.forEach((line, i) => {
    const m = line.match(declRegex);
    if (m) {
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

interface QuestionCardProps {
  question: Question;
  index: number;
  onNavigateToTopic?: (topicId: string) => void;
  isTopicRevised?: boolean;
  onToggleRevised?: () => void;
}

export default function QuestionCard({
  question,
  index,
  onNavigateToTopic,
}: QuestionCardProps) {
  const { toggleBookmark, isBookmarked } = useBookmarks();
  const bookmarked = isBookmarked(question.id);

  const [lldViewTab, setLldViewTab] = useState<"both" | "class" | "flow">("both");
  const [hldViewTab, setHldViewTab] = useState<"both" | "network" | "flow">("both");
  const [codeViewTab, setCodeViewTab] = useState<"both" | "blueprint" | "code">("both");
  const [tocOpen, setTocOpen] = useState(false);
  const [activeFileIdx, setActiveFileIdx] = useState(0);

  const javaFiles: CodeFileItem[] = useMemo(() => {
    if (question.answer.codeFiles && question.answer.codeFiles.length > 0) {
      return question.answer.codeFiles;
    }
    if (question.answer.codeDemo?.code && (question.answer.codeDemo.language || "java") === "java") {
      return splitJavaCodeIntoFiles(question.answer.codeDemo.code);
    }
    return [];
  }, [question.answer.codeFiles, question.answer.codeDemo]);

  const tocSections = [
    { id: "sec-overview", label: "1. Define It Simply" },
    { id: "sec-why", label: "2. Problem It Solves" },
    ...(question.answer.comparisonTable ? [{ id: "sec-comparison", label: "Comparison Matrix" }] : []),
    { id: "sec-explanation", label: "3. How It Works & Diagrams" },
    ...(question.answer.internalWorking ? [{ id: "sec-internal", label: "Internal Working" }] : []),
    { id: "sec-code", label: "4. Working Code & Mechanics" },
    { id: "sec-tradeoffs", label: "5. Trade-offs" },
    { id: "sec-production", label: "6. Real-World Application" },
    ...(((question.answer.followUpQuestions || question.answer.theyMightAskNext) ?? []).length > 0
      ? [{ id: "sec-followups", label: "7. Follow-up Questions" }]
      : []),
    ...(question.answer.importantTakeaways && question.answer.importantTakeaways.length > 0
      ? [{ id: "sec-takeaways", label: "8. Key Interview Takeaways" }]
      : []),
  ];

  const scrollToSection = (id: string) => {
    setTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isLldProject = question.id.startsWith("sd-lld-case");
  const isProject =
    question.id.startsWith("sd-hld-case") ||
    isLldProject ||
    question.question.startsWith("Design ");

  const roadmapSteps = isLldProject
    ? [
        { num: "Step 1", time: "5 min", name: "Assumptions, Actors, FR & NFR" },
        { num: "Step 2", time: "8 min", name: "UML Entities & Relationships" },
        { num: "Step 3", time: "7 min", name: "API Contracts & DB Schema" },
        { num: "Step 4", time: "10 min", name: "Brute-Force vs Optimized Flow" },
        { num: "Step 5", time: "10 min", name: "Bottlenecks & Concurrency" },
        { num: "Step 6", time: "5 min", name: "Clean Runnable Java Code" },
      ]
    : [
        { num: "Step 1", time: "5 min", name: "Assumptions, Actors, FR & NFR" },
        { num: "Step 2", time: "5 min", name: "Load Math & API Contracts" },
        { num: "Step 3", time: "10 min", name: "Database Schema & Storage" },
        { num: "Step 4", time: "10 min", name: "Write & Read Architecture Flow" },
        { num: "Step 5", time: "10 min", name: "Brute-Force vs Optimization" },
        { num: "Step 6", time: "5 min", name: "Bottlenecks, DR & Trade-Offs" },
      ];

  return (
    <div className="question-card" id={question.id}>
      <div className="question-header" style={{ cursor: "default" }}>
        <div className="question-number">{index + 1}</div>
        <div className="question-title-area">
          <h1 className="question-title">{formatInlineText(question.question)}</h1>
          <div className="question-meta">
            <span
              className={`difficulty-badge difficulty-${question.difficulty.toLowerCase()}`}
            >
              {question.difficulty}
            </span>
            <div className="frequency-indicator" title={`Frequency: ${question.frequency}/5`}>
              {[1, 2, 3, 4, 5].map((dot) => (
                <span
                  key={dot}
                  className={`frequency-dot ${dot <= question.frequency ? "active" : ""}`}
                />
              ))}
            </div>
            {question.questionType && (
              <span className="dsa-pattern-chip">{question.questionType}</span>
            )}
            {question.sourceTags?.map((tag) => (
              <span
                key={tag}
                className="source-tag-badge"
                title={`Reported in ${tag}`}
              >
                {tag}
              </span>
            ))}
            {isProject ? (
              <span className="project-badge">
                <span className="project-badge-icon">📐</span>
                45-Min Case Study
              </span>
            ) : (
              <span className="ai-badge">
                <span className="ai-badge-icon">✨</span>
                Interview Guide
              </span>
            )}
            {question.frequency >= 5 && (
              <span className="most-asked-badge" title="Frequently asked in senior technical interviews">
                🔥 Most Asked
              </span>
            )}
            <span className="verified-date">
              ✓ Verified {question.lastVerified}
            </span>
          </div>
        </div>
        <div className="question-actions">
          <div className="editorial-toc-wrap">
            <button
              type="button"
              className="editorial-toc-btn"
              onClick={() => setTocOpen((o) => !o)}
              aria-expanded={tocOpen}
              title="Table of contents"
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
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(question.id);
            }}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}
            title={bookmarked ? "Remove bookmark" : "Bookmark this question"}
          >
            {bookmarked ? "★" : "☆"}
          </button>
        </div>
      </div>

      <div className="question-answer">
        {/* Project 45-Minute Interview Strategy Stepper */}
        {isProject && (
          <div className="project-roadmap-banner">
            <div className="project-roadmap-header">
              <div className="project-roadmap-title">
                <span>⏱️ {isLldProject ? "45-Minute Principal LLD Thinking Roadmap" : "45-Minute Principal HLD Thinking Roadmap"}</span>
              </div>
              <span className="project-roadmap-badge">6 Steps · 45 min total</span>
            </div>
            <div className="project-steps-grid">
              {roadmapSteps.map((st) => (
                <div key={st.num} className="project-step-card">
                  <div className="step-card-header">
                    <span className="step-card-num">{st.num}</span>
                    <span className="step-card-time">{st.time}</span>
                  </div>
                  <span className="step-card-name">{st.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 1. Define it simply (1-2 sentences, no jargon) */}
        <div id="sec-overview" className="answer-section answer-section-quick">
          <div className="answer-section-label">
            <span className="answer-section-icon">🎯</span>
            {isProject ? "Overview & Core Concept" : "1. Define It Simply (1-2 Sentences, No Jargon)"}
          </div>
          <blockquote className="quick-answer-text">
            {formatInlineText(question.answer.quickAnswer)}
          </blockquote>
        </div>

        {/* 2. Explain the problem it solves (shows you understand why it matters) */}
        <div id="sec-why" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">⚙️</span>
            {isProject ? "Problem It Solves & Why It Matters" : "2. Problem It Solves (Why It Matters)"}
          </div>
          <FormattedText content={question.answer.whyItExists} />
        </div>

        {/* Head-to-Head Comparison Table for Difference Questions */}
        {question.answer.comparisonTable && (
          <div id="sec-comparison" className="answer-section answer-section-comparison">
            <div className="answer-section-label">
              <span className="answer-section-icon">⚖️</span>
              Head-to-Head Comparison Matrix (Key Differences)
            </div>
            <TableView
              table={
                typeof question.answer.comparisonTable === "string"
                  ? parseTableData(question.answer.comparisonTable, "table") || { headers: [], rows: [] }
                  : question.answer.comparisonTable
              }
            />
          </div>
        )}

        {/* 3. Explain how it works with architecture diagrams & UML models */}
        <div id="sec-explanation" className="answer-section answer-section-mental">
          <div className="answer-section-label">
            <span className="answer-section-icon">🧠</span>
            {isProject ? "Architecture Models, Working Flows & UML Diagrams" : "3. How It Works (Example & Diagram)"}
          </div>
          <div className="mental-model-box">
            <FormattedText content={question.answer.mentalModel} />
          </div>
          {question.answer.whatItIs && question.answer.whatItIs !== question.answer.quickAnswer && (
            <div style={{ marginTop: "14px" }}>
              <FormattedText content={question.answer.whatItIs} />
            </div>
          )}

          {/* Interactive X-Y Mathematical Plots (Curves, Loss, Activations, ROC) */}
          {question.answer.xyPlots && question.answer.xyPlots.length > 0 && (
            <div className="dsa-vertical-stack" style={{ marginTop: "16px" }}>
              {question.answer.xyPlots.map((plot, pIdx) => (
                <XYPlotVisualizer key={pIdx} plot={plot} />
              ))}
            </div>
          )}

          {/* Interactive Visual Diagrams (Sequence, Dual-Topology, Topology, Pipeline) */}
          {question.answer.visualDiagrams && question.answer.visualDiagrams.length > 0 && (
            <div className="dsa-vertical-stack" style={{ marginTop: "16px" }}>
              {question.answer.visualDiagrams.map((vd, vIdx) => (
                <SDConceptVisualizer key={vIdx} diagram={vd} />
              ))}
            </div>
          )}

          {/* HLD: Working Network Flow (Client -> Gateway -> App -> Redis -> Kafka -> DB) */}
          {question.answer.hldNetworkFlow && (
            <div className="arch-view-wrapper" style={{ marginTop: "16px" }}>
              <div className="arch-view-tabs">
                <button
                  className={`arch-tab-btn ${hldViewTab === "network" ? "active" : ""}`}
                  onClick={() => setHldViewTab("network")}
                >
                  🌐 1. Working Network Architecture (Client ➔ CDN ➔ Gateway ➔ Redis ➔ Kafka ➔ DB)
                </button>
                <button
                  className={`arch-tab-btn ${hldViewTab === "flow" ? "active" : ""}`}
                  onClick={() => setHldViewTab("flow")}
                >
                  ⚡ 2. Functional Step-by-Step Flow
                </button>
                <button
                  className={`arch-tab-btn ${hldViewTab === "both" ? "active" : ""}`}
                  onClick={() => setHldViewTab("both")}
                >
                  👁️ Both HLD Views
                </button>
              </div>

              {(hldViewTab === "network" || hldViewTab === "both") && (
                <HLDArchitectureFlow network={question.answer.hldNetworkFlow} />
              )}

              {(hldViewTab === "flow" || hldViewTab === "both") && question.answer.flowDiagram && (
                <FlowDiagram diagram={question.answer.flowDiagram} />
              )}
            </div>
          )}

          {/* LLD: UML Class Diagram + Optional Behavioral Flow */}
          {question.answer.classDiagram && (
            question.answer.flowDiagram ? (
              <div className="arch-view-wrapper" style={{ marginTop: "16px" }}>
                <div className="arch-view-tabs">
                  <button
                    className={`arch-tab-btn ${lldViewTab === "class" ? "active" : ""}`}
                    onClick={() => setLldViewTab("class")}
                  >
                    📐 1. UML Class Diagram (Classes, Interfaces & Relations)
                  </button>
                  <button
                    className={`arch-tab-btn ${lldViewTab === "flow" ? "active" : ""}`}
                    onClick={() => setLldViewTab("flow")}
                  >
                    ⚡ 2. State Machine & Behavioral Flow
                  </button>
                  <button
                    className={`arch-tab-btn ${lldViewTab === "both" ? "active" : ""}`}
                    onClick={() => setLldViewTab("both")}
                  >
                    👁️ Both LLD Views
                  </button>
                </div>

                {(lldViewTab === "class" || lldViewTab === "both") && (
                  <LLDClassDiagramComponent diagram={question.answer.classDiagram} />
                )}

                {(lldViewTab === "flow" || lldViewTab === "both") && (
                  <FlowDiagram diagram={question.answer.flowDiagram} />
                )}
              </div>
            ) : (
              <LLDClassDiagramComponent diagram={question.answer.classDiagram} />
            )
          )}

          {/* Fallback for non-Concept questions and AI/ML Concept pages that define flowDiagram */}
          {(question.questionType !== "Concept" ||
            question.id.startsWith("ai-ml-") ||
            question.id.startsWith("aiml-")) &&
            !question.answer.visualDiagrams?.length &&
            !question.answer.hldNetworkFlow &&
            !question.answer.classDiagram &&
            question.answer.flowDiagram && (
              <FlowDiagram diagram={question.answer.flowDiagram} />
            )}
        </div>

        {question.answer.internalWorking && (
          <div id="sec-internal" className="answer-section">
            <div className="answer-section-label">
              <span className="answer-section-icon">🔧</span>
              Internal Working &amp; Under-the-Hood Mechanics
            </div>
            <div className="dsa-intuition-card dsa-depth-card">
              <FormattedText content={question.answer.internalWorking} />
            </div>
          </div>
        )}

        {/* 4. Code / 45-Minute Blueprint / Pen & Paper Code */}
        <div id="sec-code" className="answer-section">
          <div className="answer-section-label">
            <span className="answer-section-icon">💻</span>
            {isProject
              ? "4. 45-Minute Blueprint & Pen-and-Paper Code Implementation"
              : "4. Working Code Demo & Mechanics"}
          </div>

          {question.answer.penPaperCode ? (
            <div className="code-view-wrapper">
              <div className="arch-view-tabs" style={{ marginBottom: "14px" }}>
                <button
                  className={`arch-tab-btn ${codeViewTab === "blueprint" ? "active" : ""}`}
                  onClick={() => setCodeViewTab("blueprint")}
                >
                  ⏱️ 1. 45-Min Interview Roadmap Blueprint
                </button>
                <button
                  className={`arch-tab-btn ${codeViewTab === "code" ? "active" : ""}`}
                  onClick={() => setCodeViewTab("code")}
                >
                  📝 2. Pen & Paper Class Design & Working Code
                </button>
                <button
                  className={`arch-tab-btn ${codeViewTab === "both" ? "active" : ""}`}
                  onClick={() => setCodeViewTab("both")}
                >
                  👁️ Both Blueprint & Code
                </button>
              </div>

              {(codeViewTab === "blueprint" || codeViewTab === "both") && (
                <div style={{ marginBottom: codeViewTab === "both" ? "20px" : "0" }}>
                  {codeViewTab === "both" && (
                    <div className="sub-section-header">
                      <span>⏱️ 45-Minute Interview Strategy Blueprint (Steps 1–6)</span>
                    </div>
                  )}
                  <CodeBlock
                    code={question.answer.codeDemo.code}
                    language={question.answer.codeDemo.language}
                    explanation={question.answer.codeDemo.explanation}
                  />
                </div>
              )}

              {(codeViewTab === "code" || codeViewTab === "both") && (
                <div className="pen-paper-code-container">
                  <div className="pen-paper-header">
                    <div className="pen-paper-badge">
                      <span className="pulse-dot" />
                      <span>PEN & PAPER INTERVIEW CHEAT SHEET</span>
                    </div>
                    <h4 className="pen-paper-title">{question.answer.penPaperCode.title}</h4>
                    <div className="pen-paper-patterns">
                      {question.answer.penPaperCode.designPatterns.map((pat, pIdx) => (
                        <span key={pIdx} className="pattern-pill">
                          🏷️ {pat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 1. ASCII Class Diagram */}
                  <div className="pen-paper-diagram-box">
                    <div className="diagram-box-title">
                      <span>📐 Pen & Paper Class Diagram (Draw This on Whiteboard)</span>
                    </div>
                    <pre className="pen-paper-ascii">
                      <code>{question.answer.penPaperCode.classDiagramAscii}</code>
                    </pre>
                  </div>

                  {/* 2. Concrete Production-Ready Code */}
                  <div className="pen-paper-code-block" style={{ marginTop: "14px" }}>
                    <div className="diagram-box-title" style={{ marginBottom: "8px" }}>
                      <span>💻 Thread-Safe Working Code (Write This on Paper / Whiteboard)</span>
                    </div>
                    <CodeBlock
                      code={question.answer.penPaperCode.code}
                      language={question.answer.penPaperCode.language}
                      explanation={question.answer.penPaperCode.explanation}
                    />
                  </div>

                  {/* 3. Golden Talking Points */}
                  {question.answer.penPaperCode.interviewTalkingPoints && (
                    <div className="pen-paper-talking-points" style={{ marginTop: "14px" }}>
                      <div className="talking-points-title">
                        <span>💡 What to Say to the Interviewer While Writing (Brownie Points):</span>
                      </div>
                      <ul className="talking-points-list">
                        {question.answer.penPaperCode.interviewTalkingPoints.map((pt, ptIdx) => (
                          <li key={ptIdx}>{formatInlineText(pt)}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : javaFiles.length > 1 ? (
            <div className="sd-code-files-wrap">
              <div className="sd-code-file-tabs" role="tablist" aria-label="Java implementation files">
                {javaFiles.map((f, fIdx) => {
                  const active = fIdx === Math.min(activeFileIdx, javaFiles.length - 1);
                  return (
                    <button
                      key={f.fileName + fIdx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`sd-code-file-tab ${active ? "active" : ""}`}
                      onClick={() => setActiveFileIdx(fIdx)}
                    >
                      <span className="sd-file-num">{fIdx + 1}.</span> {f.fileName}
                    </button>
                  );
                })}
              </div>
              {(() => {
                const currentFile = javaFiles[Math.min(activeFileIdx, javaFiles.length - 1)];
                return (
                  <CodeBlock
                    code={currentFile.code}
                    language="java"
                    explanation={
                      activeFileIdx === javaFiles.length - 1
                        ? question.answer.codeDemo.explanation
                        : undefined
                    }
                  />
                );
              })()}
            </div>
          ) : (
            <CodeBlock
              code={question.answer.codeDemo.code}
              language={question.answer.codeDemo.language}
              explanation={question.answer.codeDemo.explanation}
            />
          )}
        </div>

        {/* 5. Give trade-offs (when to use it and when not to) */}
        <div id="sec-tradeoffs" className="answer-section answer-section-tradeoffs">
          <div className="answer-section-label">
            <span className="answer-section-icon">⚖️</span>
            5. Trade-offs (When to Use & When NOT to Use)
          </div>
          <div className="tradeoffs-box">
            <FormattedText content={question.answer.tradeoffs || question.answer.tradeOffs} />
          </div>
        </div>

        {/* 6. Connect it to a real system, ideally one you've used or built */}
        <div id="sec-production" className="answer-section answer-section-production">
          <div className="answer-section-label">
            <span className="answer-section-icon">🏭</span>
            6. Real-World Application &amp; In Production
          </div>
          <div className="production-box">
            <FormattedText
              content={question.answer.realWorldApplication || question.answer.usedInProduction}
            />
          </div>
        </div>

        {/* 7. They Might Ask Next */}
        {((question.answer.followUpQuestions || question.answer.theyMightAskNext) ?? []).length > 0 && (
          <div id="sec-followups" className="answer-section">
            <div className="answer-section-label">
              <span className="answer-section-icon">❓</span>
              7. Interviewer Follow-up Questions &amp; Curveballs
            </div>
            <div className="followup-list">
              {((question.answer.followUpQuestions || question.answer.theyMightAskNext) ?? []).map((fq: { question: string; answer: string }, idx: number) => (
                <FollowUpItem key={idx} question={fq.question} answer={fq.answer} />
              ))}
            </div>
          </div>
        )}

        {/* Important Takeaways */}
        {question.answer.importantTakeaways && question.answer.importantTakeaways.length > 0 && (
          <div id="sec-takeaways" className="answer-section">
            <div className="answer-section-label">
              <span className="answer-section-icon">🎓</span>
              8. Key Interview Takeaways
            </div>
            <div className="corecs-pc-card pc-adv dsa-depth-card">
              <ul className="corecs-bullet-list">
                {question.answer.importantTakeaways.map((item, idx) => (
                  <li key={idx}>{formatInlineText(item)}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 8. Related Topics */}
        {question.answer.relatedTopics.length > 0 && (
          <div className="answer-section">
            <div className="answer-section-label">
              <span className="answer-section-icon">🔗</span>
              Related Topics
            </div>
            <div className="related-topics-list">
              {question.answer.relatedTopics.map((topic, idx) => {
                const topicTitle = typeof topic === 'string' ? topic : topic.title;
                const topicId = typeof topic === 'string' ? topic : topic.id;
                return (
                  <button
                    key={idx}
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
    </div>
  );
}

/* Sub-component for collapsible follow-up Q&A */
function FollowUpItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`followup-item ${open ? "followup-open" : ""}`}>
      <button className="followup-question" onClick={() => setOpen(!open)}>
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
