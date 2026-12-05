import type { CoreCSVisualDiagram } from "./core-cs";

export type DSADifficulty = "Basic" | "Core" | "Pro" | "Unspecified";

export interface DSAExampleCase {
  input: string;
  output: string;
  explanation?: string;
}

export interface DSAProblemSource {
  platform?: "takeUforward" | "leetcode" | "geeksforgeeks";
  practiceUrl?: string;
  leetcodeUrl?: string;
  gfgUrl?: string;
  tufBlogUrl?: string;
  isPremiumOnTuf?: boolean;
}

export interface DSAProblemStatement {
  summary: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: DSAExampleCase[];
  starterSignatureNote?: string;
}

export interface DSAApproachIntuition {
  thinking: string;
  coreIdea: string;
  whyItWorks: string;
  /** Optimization-specific fields (Section 3A/3B) */
  bruteForceBottleneck?: string;
  eliminatedWork?: string;
  techniqueUsed?: string;
  comparisonWithBruteForce?: string;
}

export interface DSAApproach {
  id?: string;
  label: string;
  intuition: DSAApproachIntuition;
  visual: CoreCSVisualDiagram;
  algorithm: {
    steps: string[];
    pseudocode: string;
  };
  code: {
    cpp: string;
    java: string;
    lineByLineNotes: string[];
    equivalenceNote?: string;
  };
  complexity: {
    time: string;
    space: string;
    timeExplanation: string;
    spaceExplanation: string;
  };
}

export interface DSAComparisonRow {
  parameter: string;
  bruteForce: string;
  optimized: string;
}

export interface DSAProblemTakeaways {
  keyConcept: string;
  algorithmicPattern: string;
  commonMistakes: string[];
  edgeCases: string[];
  interviewTips: string[];
  relatedProblemIds: string[];
}

export interface DSACodingProblem {
  id: string;
  sequenceNumber: number;
  moduleOrder: number;
  moduleSlug: string;
  moduleTitle: string;
  topicId: string;
  topicTitle: string;
  subtopic?: string;
  title: string;
  difficulty: DSADifficulty;
  topicTags: string[];
  patternTags: string[];
  source: DSAProblemSource;
  statement: DSAProblemStatement;
  bruteForce: DSAApproach;
  optimized: DSAApproach;
  intermediateApproaches?: DSAApproach[];
  comparison: {
    rows: DSAComparisonRow[];
    preferableReason: string;
    tradeoffNote: string;
  };
  takeaways: DSAProblemTakeaways;
}

export interface DSAReferenceItem {
  title: string;
  slug: string;
  kind: "learning" | "contest";
  duration?: string;
  problemCount?: number;
  tufBlogUrl?: string;
}

export interface DSATopicMeta {
  id: string;
  rawSlug: string;
  title: string;
  order: number;
  moduleSlug: string;
  problemIds: string[];
  learningItems?: DSAReferenceItem[];
}

export interface DSAModuleMeta {
  order: number;
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  topics: DSATopicMeta[];
  contestItem?: DSAReferenceItem;
}

export interface DSAProblemSummary {
  id: string;
  sequenceNumber: number;
  title: string;
  difficulty: DSADifficulty;
  moduleSlug: string;
  moduleTitle: string;
  topicId: string;
  topicTitle: string;
  leetcodeUrl?: string;
  gfgUrl?: string;
  patternTags: string[];
}

export interface DSADashboardStats {
  totalModules: number;
  totalTopics: number;
  totalProblems: number;
  basicCount: number;
  coreCount: number;
  proCount: number;
  unspecifiedCount: number;
}
