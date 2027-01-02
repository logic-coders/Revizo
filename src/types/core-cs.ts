// Dedicated content & curriculum types for the Core Computer Science (Core CS) learning section.
// Example-based visual-first structured self-study and competitive exam preparation platform.

export type CoreCSDifficulty = "Beginner" | "Intermediate" | "Advanced";

export type CoreCSRevisionType =
  | "Conceptual"
  | "Technical"
  | "Comparison"
  | "Output-Based"
  | "Scenario"
  | "Numerical"
  | "Debugging"
  | "Assertion-Reasoning"
  | "Code-Tracing"
  | "Multi-Concept";

export type SEBIPhaseTag = "Phase I" | "Phase II" | "Both" | "Supporting";

export interface ExamRelevanceItem {
  exam: "SEBI" | "RBI" | "GATE" | "TRE";
  priority: "High" | "Moderate" | "Low";
  note?: string;
}

export type CoreCSInteractiveType =
  | "stack-queue"
  | "binary-search"
  | "bfs-dfs"
  | "sorting"
  | "cpu-scheduling"
  | "paging-mmu"
  | "sql-joins"
  | "tree-traversal"
  | "tree-traversal-pre-post"
  | "tree-traversal-build"
  | "tree-traversal-arrows";

export interface VisualComponentNote {
  label: string;
  desc: string;
}

export type CoreCSVisualKind =
  | {
      kind: "memory-array";
      cells: { index: string; value: string; address?: string; highlight?: "accent" | "success" | "warn" | "dim" }[];
      pointers?: { label: string; cellIndex: number; color?: "accent" | "success" | "warn" }[];
      bracket?: { from: number; to: number; label: string };
    }
  | {
      kind: "state-steps";
      steps: {
        stepTitle: string;
        statusNote?: string;
        cells: { label: string; highlight?: "accent" | "success" | "warn" | "dim" | "error" }[];
      }[];
    }
  | {
      kind: "sequence";
      actors: string[];
      messages: {
        step: number;
        from: number;
        to: number;
        label: string;
        note?: string;
        tone?: "accent" | "success" | "warn" | "error" | "dim" | "neutral";
      }[];
    }
  | {
      kind: "linked-nodes";
      doubly?: boolean;
      circular?: boolean;
      cycleToIndex?: number;
      nodes: { value: string; subLabel?: string; highlight?: boolean }[];
    }
  | {
      kind: "stack-queue";
      mode: "stack" | "queue" | "circular-queue";
      items: { label: string; highlight?: boolean }[];
      capacity?: number;
      frontLabel?: string;
      rearLabel?: string;
    }
  | {
      kind: "tree";
      viewBoxWidth?: number;
      viewBoxHeight?: number;
      nodes: {
        id: string;
        x: number;
        y: number;
        label: string;
        sub?: string;
        highlight?: "accent" | "success" | "warn" | "pruned";
      }[];
      edges: {
        from: string;
        to: string;
        label?: string;
        dashed?: boolean;
        highlight?: boolean;
      }[];
    }
  | {
      kind: "graph";
      directed?: boolean;
      viewBoxWidth?: number;
      viewBoxHeight?: number;
      nodes: {
        id: string;
        x: number;
        y: number;
        label: string;
        sub?: string;
        highlight?: "accent" | "success" | "warn";
      }[];
      edges: {
        from: string;
        to: string;
        weight?: string;
        highlight?: boolean;
        dashed?: boolean;
      }[];
    }
  | {
      kind: "gantt-timeline";
      axisLabel?: string;
      rows: {
        lane: string;
        segments: {
          label: string;
          startPct: number;
          widthPct: number;
          tone?: "accent" | "success" | "warn" | "error" | "muted" | "dim" | "neutral";
        }[];
      }[];
    }
  | {
      kind: "matrix-dp";
      rowHeaders: string[];
      colHeaders: string[];
      cells: { value: string; highlight?: "accent" | "success" | "warn" | "dim" }[][];
      footnote?: string;
    }
  | {
      kind: "architecture-flow";
      layout: "horizontal" | "vertical" | "sequence";
      boxes: {
        id: string;
        title: string;
        subtitle?: string;
        items?: string[];
        tone?: "accent" | "success" | "warn" | "error" | "neutral" | "dim";
      }[];
      links?: { from: string; to: string; label: string; bidirectional?: boolean }[];
    }
  | {
      kind: "table-transform";
      beforeTitle: string;
      beforeHeaders: string[];
      beforeRows: string[][];
      afterTitle: string;
      afterTables: { name: string; headers: string[]; rows: string[][] }[];
    };

export interface CoreCSVisualDiagram {
  title: string;
  caption?: string;
  spec: CoreCSVisualKind;
  components: VisualComponentNote[];
  walkthroughSteps: string[];
}

export interface CoreCSWorkedExample {
  title: string;
  scenario: string;
  expectedOutcome: string;
}

export interface CoreCSRevisionQuestion {
  id: string;
  type: CoreCSRevisionType;
  difficulty?: CoreCSDifficulty;
  subtopic?: string;
  sourceLabel?: "Practice (Exam-Pattern)" | "Previous Year (Verified)";
  question: string;
  codeSnippet?: {
    language: "java" | "c" | "cpp" | "sql" | "bash" | "python" | "r" | "text";
    code: string;
  };
  options?: string[];
  correctOptionIndex?: number;
  optionExplanations?: string[];
  answer: string;
  explanation: string;
}

export interface CoreCSExample {
  title: string;
  description: string;
  language?: "java" | "c" | "cpp" | "sql" | "bash" | "python" | "r" | "text";
  code?: string;
  output?: string;
}

export interface CoreCSComplexity {
  timeBest?: string;
  timeAverage?: string;
  timeWorst?: string;
  space?: string;
  notes?: string;
}

export interface CoreCSSubConceptUnit {
  id: string;
  title: string;
  summary: string;
  codeSnippet?: {
    language: "java" | "c" | "cpp" | "sql" | "bash" | "python" | "r" | "text";
    code: string;
    output?: string;
  };
  keyTrap?: string;
  mcq: CoreCSRevisionQuestion;
}

export interface CoreCSFormulaItem {
  id: string;
  name: string;
  formula: string;
  variables: string;
  conditions: string;
  derivation?: string;
  example: string;
  examApplication: string;
}

export interface CoreCSConcept {
  id: string;
  title: string;
  difficulty: CoreCSDifficulty;
  estimatedReadMins: number;
  subtopic?: string;
  phaseAlignment?: SEBIPhaseTag;
  examRelevance?: ExamRelevanceItem[];
  syllabusTags?: string[];
  definition: string;
  whyItExists: string;
  workedExample?: CoreCSWorkedExample;
  visual?: CoreCSVisualDiagram;
  extraVisuals?: CoreCSVisualDiagram[];
  interactiveType?: CoreCSInteractiveType;
  howItWorks: string;
  keyDetails: string[];
  diagram?: {
    title: string;
    ascii: string;
    caption?: string;
  };
  complexity?: CoreCSComplexity;
  comparisonTable?: {
    title: string;
    headers: string[];
    rows: string[][];
  };
  examples?: CoreCSExample[];
  prosCons?: {
    advantages: string[];
    disadvantages: string[];
    useCases: string[];
  };
  examPoints?: string[];
  relatedConceptIds?: string[];
  /** Dedicated mathematical formula boxes for exam-ready quantitative mastery. */
  formulas?: CoreCSFormulaItem[];
  /** Focused interleaved study mode: crisp subconcept -> 1 MCQ -> next subconcept (up to 10 MCQs). */
  studyUnits?: CoreCSSubConceptUnit[];
  quickRevision: CoreCSRevisionQuestion[];
}

export interface CoreCSTopic {
  id: string;
  title: string;
  sectionId?: string;
  sectionTitle?: string;
  moduleId?: string;
  moduleTitle?: string;
  summary: string;
  concepts: CoreCSConcept[];
}

export interface CoreCSSubject {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  icon: string;
  color: string;
  gradient: string;
  tagline: string;
  description: string;
  examWeightage: string | null;
  phase1Weightage?: string;
  phase2Weightage?: string;
  phaseAlignment?: SEBIPhaseTag;
  examRelevance?: ExamRelevanceItem[];
  catalogGroup?: "sebi-11" | "core-cs";
  topics: CoreCSTopic[];
}

export interface ExamSyllabusItem {
  no: number;
  subject: string;
  weightagePercent: number;
  marks: number;
  focusNotes: string;
  mappedSubjectSlugs: string[];
}

// Lightweight Server -> Client props to keep JS bundles compact across 600+ concept pages
export interface CoreCSNavConcept {
  id: string;
  title: string;
  difficulty: CoreCSDifficulty;
  estimatedReadMins: number;
  subtopic?: string;
  revisionCount: number;
  phaseAlignment?: SEBIPhaseTag;
  examRelevance?: ExamRelevanceItem[];
  syllabusTags?: string[];
}

export interface CoreCSNavTopic {
  id: string;
  title: string;
  moduleId: string;
  moduleTitle: string;
  summary: string;
  concepts: CoreCSNavConcept[];
}

export interface CoreCSNavModule {
  id: string;
  title: string;
  sectionId?: string;
  sectionTitle?: string;
  topics: CoreCSNavTopic[];
}

export interface CoreCSSubjectMeta {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  icon: string;
  color: string;
  gradient: string;
  tagline: string;
  description: string;
  examWeightage: string | null;
  phase1Weightage?: string;
  phase2Weightage?: string;
  examRelevance?: ExamRelevanceItem[];
  catalogGroup?: "sebi-11" | "core-cs";
}

export interface CoreCSConceptLink {
  subjectSlug: string;
  subjectShortTitle: string;
  topicSlug: string;
  topicTitle: string;
  moduleTitle: string;
  conceptId: string;
  conceptTitle: string;
  difficulty?: CoreCSDifficulty;
}

export interface CoreCSLandingSearchItem {
  subjectSlug: string;
  subjectTitle: string;
  subjectColor: string;
  moduleTitle: string;
  topicId: string;
  topicTitle: string;
  subtopic?: string;
  conceptId: string;
  conceptTitle: string;
  difficulty: CoreCSDifficulty;
  readMins: number;
  revisionCount: number;
  syllabusTags: string[];
}

export interface CoreCSSubjectCardSummary extends CoreCSSubjectMeta {
  sectionCount: number;
  moduleCount: number;
  topicCount: number;
  conceptCount: number;
  revisionCount: number;
  conceptRefs: { topicId: string; conceptId: string }[];
}
