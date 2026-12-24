import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import { aiMlFoundationsCategory } from "./aiml/foundations";
import { aiMlDeepLearningCategory } from "./aiml/deep-learning";
import { aiMlGenAiCategory } from "./aiml/genai-rag";
import { aiMlAgentsCategory } from "./aiml/ai-agents";
import { aiMlAgenticMlopsCategory } from "./aiml/agentic-mlops";
import { aimlFlowDiagrams, aimlClassDiagrams } from "./aiml/diagrams";
import { boostQuestionsBySubTopic } from "./aiml/most-asked-boost";
import { aimlPhase2Additions } from "./aiml/phase2-expansions";
import { aimlPhase2VisualFlows } from "./aiml/visual-flows-phase2";
import { aimlMathConcepts } from "./aiml/math-python-ds";
import { aimlNlpAgenticAdditions } from "./aiml/nlp-agentic-additions";
import { aimlTopicTitles } from "./aiml/aiml-topic-titles";
import { aimlXyPlots } from "./aiml/aiml-visuals";
import { marketModernTopics } from "./aiml/market-modern-topics";
import { ragSchematicTopics } from "./aiml/rag-schematics-topics";
import {
  aimlAnimatorBindings,
  aimlGuideOverrides,
} from "./aiml/visual-guides-overrides";

const baseCategories: Category[] = [
  aiMlFoundationsCategory,
  aiMlDeepLearningCategory,
  aiMlGenAiCategory,
  aiMlAgentsCategory,
  aiMlAgenticMlopsCategory,
];

// Merge existing phase-2 / most-asked boosts without duplicates (preserving all IDs)
baseCategories.forEach((cat) => {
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
  });
});

function pickSubTopic(cat: Category, id: string): SubTopic {
  const found = cat.subTopics.find((st) => st.id === id);
  if (!found) {
    throw new Error(`Missing AI/ML subTopic ${id} in ${cat.id}`);
  }
  return found;
}

function pickById(list: typeof aimlMathConcepts, id: string) {
  const found = list.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Missing AI/ML topic ${id}`);
  }
  return found;
}

function cloneSubTopicWithInserted(
  base: SubTopic,
  title: string,
  orderedExtras: { afterId?: string; item: (typeof aimlMathConcepts)[number] }[]
): SubTopic {
  const list = [...base.questions];
  for (const { afterId, item } of orderedExtras) {
    if (list.some((q) => q.id === item.id)) continue;
    if (!afterId) {
      list.push(item);
      continue;
    }
    const idx = list.findIndex((q) => q.id === afterId);
    if (idx === -1) list.push(item);
    else list.splice(idx + 1, 0, item);
  }
  return { ...base, title, questions: list };
}

// --- 1. RAG, PDF Parsing, Embeddings & Vector Databases (FRONT & CENTER!) ---
const ragVectorSubTopic = cloneSubTopicWithInserted(
  pickSubTopic(aiMlGenAiCategory, "llms-rag"),
  "RAG Pipeline, Types of RAG, RAG vs CAG, Embeddings & Vector DBs",
  [
    { afterId: "ai-ml-llms-rag-1", item: pickById(ragSchematicTopics, "ai-ml-types-of-rag") },
    { afterId: "ai-ml-types-of-rag", item: pickById(ragSchematicTopics, "ai-ml-rag-vs-cag") },
    { afterId: "ai-ml-rag-vs-cag", item: pickById(marketModernTopics, "ai-ml-document-parsing") },
    { afterId: "ai-ml-vector-chunking", item: pickById(marketModernTopics, "ai-ml-embedding-models") },
    { afterId: "ai-ml-embedding-models", item: pickById(marketModernTopics, "ai-ml-vector-databases") },
    { afterId: "ai-ml-advanced-rag", item: pickById(marketModernTopics, "ai-ml-graphrag-agentic-rag") },
  ]
);

// --- 2. Agentic AI Core, Tools, MCP & Frameworks (TODAY'S HOTTEST MARKET!) ---
const agentCoreSubTopic = cloneSubTopicWithInserted(
  pickSubTopic(aiMlAgentsCategory, "agent-core"),
  "Workflows vs Agents, Planning, Tool Calling, Structured Outputs & Memory",
  [
    { afterId: "ai-ml-tool-calling", item: pickById(marketModernTopics, "ai-ml-structured-outputs") },
  ]
);

const agentFrameworksSubTopic: SubTopic = {
  id: "agent-frameworks-apps",
  title: "Agent Architecture, LangGraph, Memory Stack & Production Playbook",
  questions: [
    pickById(aimlNlpAgenticAdditions, "aiml-agent-core-architecture"),
    pickById(aimlNlpAgenticAdditions, "aiml-agent-frameworks"),
    pickById(marketModernTopics, "ai-ml-langgraph-deepdive"),
    pickById(marketModernTopics, "ai-ml-agent-memory-production"),
    pickById(aimlNlpAgenticAdditions, "aiml-agent-end-to-end-app"),
    pickById(marketModernTopics, "ai-ml-enterprise-agent-playbook"),
  ],
};

// --- 3. AI Ops, Evals, Observability & Multimodal Voice Case Studies ---
const mlopsSubTopic = cloneSubTopicWithInserted(
  pickSubTopic(aiMlAgenticMlopsCategory, "mlops-evals"),
  "AI Stack (Langfuse/Promptfoo/Ragas), Evals, Voice & Case Studies",
  [
    { afterId: "ai-ml-evals", item: pickById(marketModernTopics, "ai-ml-prompt-eval-observability-tools") },
    { afterId: "ai-ml-voice-realtime", item: pickById(marketModernTopics, "ai-ml-voice-multimodal-agents") },
  ]
);

// --- 4. Compact Practical ML / Deep Learning & Reference Math (NOT blocking learners first!) ---
const mlBasicsSub = cloneSubTopicWithInserted(
  pickSubTopic(aiMlFoundationsCategory, "ml-basics"),
  "Core ML Algorithms Used in Production",
  [
    { afterId: "ai-ml-classification-regression", item: pickById(aimlMathConcepts, "aiml-ml-perceptron") },
  ]
);

const mathSubTopic: SubTopic = {
  id: "math-for-aiml",
  title: "Math Quick Reference (Linear Algebra, Calculus, Prob & Optimization)",
  questions: [
    pickById(aimlMathConcepts, "aiml-math-linalg"),
    pickById(aimlMathConcepts, "aiml-math-eigen-svd"),
    pickById(aimlMathConcepts, "aiml-math-calculus"),
    pickById(aimlMathConcepts, "aiml-math-probability"),
    pickById(aimlMathConcepts, "aiml-math-statistics"),
    pickById(aimlMathConcepts, "aiml-math-optimization"),
  ],
};

const pythonSubTopic: SubTopic = {
  id: "python-for-aiml",
  title: "Python for AI/ML (NumPy, Pandas & Matplotlib)",
  questions: [
    pickById(aimlMathConcepts, "aiml-py-numpy"),
    pickById(aimlMathConcepts, "aiml-py-pandas"),
    pickById(aimlMathConcepts, "aiml-py-matplotlib"),
  ],
};

const dataScienceSubTopic: SubTopic = {
  id: "data-science-eda",
  title: "Data Science, EDA & Cleaning Pipelines",
  questions: [
    pickById(aimlMathConcepts, "aiml-ds-eda"),
    pickById(aimlMathConcepts, "aiml-ds-cleaning-pipelines"),
  ],
};

const nlpFoundationsSubTopic: SubTopic = {
  id: "nlp-foundations",
  title: "NLP Foundations (TF-IDF, Word2Vec & Language Modeling)",
  questions: [
    pickById(aimlNlpAgenticAdditions, "aiml-nlp-preprocessing-tfidf-w2v"),
    pickById(aimlNlpAgenticAdditions, "aiml-nlp-language-modeling"),
  ],
};

// Re-package strictly MARKET-FIRST (RAG & Vector DBs -> Agentic AI -> LLMs -> Evals -> Practical ML -> Reference)
const ragVectorCategory: Category = {
  id: "aiml-cat-rag-vector",
  title: "1. RAG, PDF Parsing, Embeddings & Vector Databases",
  icon: "🧲",
  subTopics: [ragVectorSubTopic],
};

const agentCoreCategory: Category = {
  id: "agentic-cat-core-frameworks",
  title: "2. Agentic AI — Tools, Structured Outputs, LangGraph & MCP",
  icon: "🛠️",
  subTopics: [
    agentCoreSubTopic,
    agentFrameworksSubTopic,
    {
      ...pickSubTopic(aiMlAgentsCategory, "agent-protocols"),
      title: "MCP Protocol, Security, State Graphs, Cost & Streaming UX",
    },
  ],
};

const agentSafetyCategory: Category = {
  id: "agentic-cat-multiagent-safety",
  title: "3. Agentic AI — Multi-Agent, Safety, HITL & Reliability",
  icon: "🛡️",
  subTopics: [
    {
      ...pickSubTopic(aiMlAgenticMlopsCategory, "agentic-systems"),
      title: "Multi-Agent, A2A, Long-Term Memory, Guardrails & HITL",
    },
  ],
};

const llmServingCategory: Category = {
  id: "aiml-cat-llm-serving",
  title: "4. LLMs, Context Engineering, Fine-Tuning & Serving",
  icon: "✨",
  subTopics: [
    {
      ...pickSubTopic(aiMlGenAiCategory, "genai-models"),
      title: "Tokenization, Decoding, Context Engineering, vLLM & Quantization",
    },
    nlpFoundationsSubTopic,
    {
      ...pickSubTopic(aiMlDeepLearningCategory, "transformers-attention"),
      title: "Transformers, Self-Attention, GQA, RoPE & FlashAttention",
    },
  ],
};

const aiOpsCategory: Category = {
  id: "aiml-cat-mlops-prod",
  title: "5. AI Evals, Observability, Voice & Production Case Studies",
  icon: "🚀",
  subTopics: [mlopsSubTopic],
};

const appliedMlCategory: Category = {
  id: "aiml-cat-applied-ml",
  title: "6. Applied ML & Deep Learning Essentials",
  icon: "🧠",
  subTopics: [
    mlBasicsSub,
    {
      ...pickSubTopic(aiMlFoundationsCategory, "model-training"),
      title: "Training, Bias–Variance, Leakage & Evaluation Metrics",
    },
    {
      ...pickSubTopic(aiMlDeepLearningCategory, "neural-networks"),
      title: "Neural Networks, Backprop, CNNs, RNNs & GPU Training",
    },
  ],
};

const referenceCategory: Category = {
  id: "aiml-cat-reference",
  title: "7. Python, Data & Math Quick Reference (On-Demand)",
  icon: "📐",
  subTopics: [dataScienceSubTopic, pythonSubTopic, mathSubTopic],
};

const categories: Category[] = [
  ragVectorCategory,
  agentCoreCategory,
  agentSafetyCategory,
  llmServingCategory,
  aiOpsCategory,
  appliedMlCategory,
  referenceCategory,
];

// Normalize ALL 113 topics: free-flow visual guide overrides, bespoke animators, plots & clean titles
let questionCount = 0;
categories.forEach((cat) => {
  cat.subTopics.forEach((sub) => {
    sub.questions = sub.questions.map((q) => {
      questionCount++;
      const cleanTitle = aimlTopicTitles[q.id] || q.question;
      const flowDiagram =
        aimlFlowDiagrams[q.id] ||
        q.answer.flowDiagram ||
        aimlPhase2VisualFlows[q.id];
      const classDiagram = aimlClassDiagrams[q.id] || q.answer.classDiagram;
      const xyPlots = aimlXyPlots[q.id] || q.answer.xyPlots;
      const guideSections = aimlGuideOverrides[q.id] || q.answer.guideSections;
      const aiMlAnimator = aimlAnimatorBindings[q.id] || q.answer.aiMlAnimator;

      return {
        ...q,
        question: cleanTitle,
        questionType: "Concept",
        answer: {
          ...q.answer,
          flowDiagram,
          classDiagram,
          xyPlots,
          guideSections,
          aiMlAnimator,
        },
      };
    });
  });
});

export const aiMlModules: SubjectModule[] = [
  {
    id: "aiml-mod-rag-vector",
    title: "1. RAG & Vector Databases",
    description:
      "End-to-End PDF → Parse → Semantic Chunk → Embed → Vector DB (HNSW, Qdrant, pgvector, Pinecone) → Hybrid Search → Rerank → Evals",
    icon: "🧲",
    categories: [ragVectorCategory],
  },
  {
    id: "agentic-mod-core",
    title: "2. Agentic AI & MCP",
    description:
      "Workflows vs Agents, Tool Calling, Structured Outputs, LangGraph, Memory Stack, MCP Protocol, Dynamic Tool Search & Playbook",
    icon: "🛠️",
    categories: [agentCoreCategory],
  },
  {
    id: "agentic-mod-safety",
    title: "3. Multi-Agent & Safety",
    description:
      "Supervisor/Swarm Orchestration, A2A, Long-Term Memory, Prompt Injection Guardrails, HITL Checkpoints & Rollbacks",
    icon: "🛡️",
    categories: [agentSafetyCategory],
  },
  {
    id: "aiml-mod-llm-serving",
    title: "4. LLMs, Context & Serving",
    description:
      "Tokenization, Decoding, Context Engineering, LoRA/QLoRA, vLLM, Quantization & Transformer Attention Internals",
    icon: "✨",
    categories: [llmServingCategory],
  },
  {
    id: "aiml-mod-mlops-prod",
    title: "5. Evals, Voice & AI Ops",
    description:
      "Langfuse, LangSmith, Promptfoo, Ragas, OTel Tracing, Drift, Voice/WebRTC Agents & Real Case Studies",
    icon: "🚀",
    categories: [aiOpsCategory],
  },
  {
    id: "aiml-mod-applied-ml",
    title: "6. Applied ML & Deep Learning",
    description:
      "Production ML Algorithms, XGBoost, Bias–Variance, Evaluation Metrics, Neural Nets, CNNs/RNNs & GPU Training",
    icon: "🧠",
    categories: [appliedMlCategory],
  },
  {
    id: "aiml-mod-reference",
    title: "7. Python, Data & Math Ref",
    description:
      "On-Demand Practical Reference: EDA, Cleaning Pipelines, NumPy, Pandas, Matplotlib, Linear Algebra, Probability & Optimization",
    icon: "📐",
    categories: [referenceCategory],
  },
];

export const aiMlSubject: Subject = {
  id: "ai-ml",
  slug: "ai-ml",
  title: "AI / ML & Agentic AI",
  tagline:
    "Market-First Visual Guides: RAG, Vector DBs, Agentic AI, MCP, LangGraph, Evals & Production AI",
  description:
    "Free-flowing visual engineering guides with interactive step-by-step animations (PDF → Chunks → Vectors → HNSW → Rerank → Agents → MCP → LangGraph) built for shipping production AI systems — not PhD textbook memorization.",
  icon: "🤖",
  difficulty: "Practical AI / Agentic Engineer",
  totalQuestions: questionCount,
  color: "#9b59b6",
  gradient: "linear-gradient(135deg, #9b59b6 0%, #3498db 100%)",
  modules: aiMlModules,
  categories,
};
