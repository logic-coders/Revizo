import { Subject } from "@/types";
import { aiMlFoundationsCategory } from "./aiml/foundations";
import { aiMlDeepLearningCategory } from "./aiml/deep-learning";
import { aiMlGenAiCategory } from "./aiml/genai-rag";
import { aiMlAgentsCategory } from "./aiml/ai-agents";
import { aiMlAgenticMlopsCategory } from "./aiml/agentic-mlops";
import { aimlFlowDiagrams, aimlClassDiagrams } from "./aiml/diagrams";
import { boostQuestionsBySubTopic } from "./aiml/most-asked-boost";

const categories = [
  aiMlFoundationsCategory,
  aiMlDeepLearningCategory,
  aiMlGenAiCategory,
  aiMlAgentsCategory,
  aiMlAgenticMlopsCategory,
];

let questionCount = 0;

categories.forEach((cat) => {
  cat.subTopics.forEach((sub) => {
    const extra = boostQuestionsBySubTopic[sub.id];
    if (extra && extra.length > 0) {
      const seen = new Set(sub.questions.map((q) => q.id));
      for (const eq of extra) {
        if (!seen.has(eq.id)) {
          sub.questions.push(eq);
        }
      }
    }
    sub.questions.forEach((q) => {
      questionCount++;
      if (aimlFlowDiagrams[q.id]) {
        q.answer.flowDiagram = aimlFlowDiagrams[q.id];
      }
      if (aimlClassDiagrams[q.id]) {
        q.answer.classDiagram = aimlClassDiagrams[q.id];
      }
    });
  });
});

export const aiMlSubject: Subject = {
  id: "ai-ml",
  slug: "ai-ml",
  title: "AI / ML & Agentic AI",
  tagline: "Classical ML, Deep Learning, Transformers, GenAI/RAG, AI Agents (MCP) & Agentic AI",
  description:
    "Master the complete modern AI engineering stack — from Supervised/RL foundations, Transformers, Diffusion & RAG to Tool Calling, MCP, A2A protocols, Guardrails, HITL, Rollback, Evals & MLOps.",
  icon: "🤖",
  difficulty: "Beginner to Staff AI Architect",
  totalQuestions: questionCount,
  color: "#9b59b6",
  gradient: "linear-gradient(135deg, #9b59b6 0%, #3498db 100%)",
  categories,
};
