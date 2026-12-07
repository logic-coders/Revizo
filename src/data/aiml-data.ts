import { Category, Subject, SubjectModule } from "@/types";
import { aiMlFoundationsCategory } from "./aiml/foundations";
import { aiMlDeepLearningCategory } from "./aiml/deep-learning";
import { aiMlGenAiCategory } from "./aiml/genai-rag";
import { aiMlAgentsCategory } from "./aiml/ai-agents";
import { aiMlAgenticMlopsCategory } from "./aiml/agentic-mlops";
import { aimlFlowDiagrams, aimlClassDiagrams } from "./aiml/diagrams";
import { boostQuestionsBySubTopic } from "./aiml/most-asked-boost";
import { aimlPhase2Additions } from "./aiml/phase2-expansions";
import { aimlPhase2VisualFlows } from "./aiml/visual-flows-phase2";

const categories: Category[] = [
  aiMlFoundationsCategory,
  aiMlDeepLearningCategory,
  aiMlGenAiCategory,
  aiMlAgentsCategory,
  aiMlAgenticMlopsCategory,
];

let questionCount = 0;

categories.forEach((cat) => {
  cat.subTopics.forEach((sub) => {
    const extra = [
      ...(boostQuestionsBySubTopic[sub.id] ?? []),
      ...(aimlPhase2Additions[sub.id] ?? []),
    ];
    if (extra.length > 0) {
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
      } else if (!q.answer.flowDiagram && aimlPhase2VisualFlows[q.id]) {
        q.answer.flowDiagram = aimlPhase2VisualFlows[q.id];
      }
      if (aimlClassDiagrams[q.id]) {
        q.answer.classDiagram = aimlClassDiagrams[q.id];
      }
    });
  });
});

export const aiMlModules: SubjectModule[] = [
  {
    id: "aiml-mod-foundations",
    title: "AI & ML Foundations",
    description:
      "Supervised/Unsupervised/RL, Linear/Logistic Math, Trees/Boosting, SVMs/k-NN, Bias-Variance, Feature Engineering, Cross-Validation & Imbalanced Metrics",
    icon: "📊",
    categories: [aiMlFoundationsCategory],
  },
  {
    id: "aiml-mod-deep-learning",
    title: "Deep Learning & Transformers",
    description:
      "Backprop, AdamW, Norm/Residuals, CNNs/RNNs, Embeddings, Distributed GPU Training, Self-Attention, GQA, RoPE, KV Cache, FlashAttention, MoE & Scaling Laws",
    icon: "🧠",
    categories: [aiMlDeepLearningCategory],
  },
  {
    id: "aiml-mod-genai-rag",
    title: "Gen AI, LLMs, RAG & Alignment",
    description:
      "Tokenization, Context Engineering, Diffusion, Multimodal VLMs, vLLM PagedAttention & Quantization, Hybrid RAG, LoRA/QLoRA, RLHF/DPO/GRPO & RAG Evals",
    icon: "✨",
    categories: [aiMlGenAiCategory],
  },
  {
    id: "aiml-mod-agents",
    title: "AI Agents, Tool Calling & MCP",
    description:
      "Workflows vs Agents, ReAct Planning, Constrained Tool Calling, Context/Memory, Sandboxes, OAuth OBO, MCP Architecture/Security, State Graphs & Streaming UX",
    icon: "🛠️",
    categories: [aiMlAgentsCategory],
  },
  {
    id: "aiml-mod-agentic-mlops",
    title: "Agentic AI, Safety, Evals & MLOps",
    description:
      "Multi-Agent Systems, A2A Protocol, Episodic/Semantic Memory, Prompt-Injection Guardrails, HITL, Rollbacks, OTel Observability, GPU Sizing & Production AI Case Studies",
    icon: "🚀",
    categories: [aiMlAgenticMlopsCategory],
  },
];

export const aiMlSubject: Subject = {
  id: "ai-ml",
  slug: "ai-ml",
  title: "AI / ML & Agentic AI",
  tagline:
    "5 Modules: Classical ML, Transformers & KV Cache, GenAI/RAG & RLHF, AI Agents & MCP, Guardrails, Evals & MLOps",
  description:
    "Master the complete modern AI engineering stack across 5 structured modules — from Supervised/RL foundations, Transformers, Diffusion & RAG to Tool Calling, MCP, A2A protocols, Guardrails, HITL, Rollback, Evals & MLOps.",
  icon: "🤖",
  difficulty: "Beginner to Staff AI Architect",
  totalQuestions: questionCount,
  color: "#9b59b6",
  gradient: "linear-gradient(135deg, #9b59b6 0%, #3498db 100%)",
  modules: aiMlModules,
  categories,
};
