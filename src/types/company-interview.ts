export interface CompanyRepoLink {
  subjectSlug: string;
  subjectTitle: string;
  topicId: string;
  questionId: string;
  href: string;
}

export interface CompanyFollowUp {
  question: string;
  answer: string;
}

export interface CompanyQuestionRef {
  number: number;
  question: string;
  verificationStatus: "Reported (Source Material)" | "Suggested Practice";
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  repoLink: CompanyRepoLink;
  conciseAnswer: string;
  /** Real-world production scenario, numbers, flags, or failure mode */
  productionReality?: string;
  /** Common textbook trap or mistake candidates make in interviews */
  commonMistake?: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  followUps?: CompanyFollowUp[];
  interviewTip?: string;
}

export interface CompanyInterviewRound {
  id: string;
  title: string;
  categoryLabel: string;
  status: "Available" | "Not Provided";
  note?: string;
  questions: CompanyQuestionRef[];
}

export interface CompanyInterviewExperience {
  slug: string;
  company: string;
  overview?: string;
  roleProfile: string;
  experienceLevel?: string;
  sourceNote: string;
  keyTakeaway?: string;
  finalOutcome: string;
  rounds: CompanyInterviewRound[];
}
