import { AiMlGuideSection, ConceptSchematicSpec, Question } from "@/types";

export const SCHEMATICS: Record<string, ConceptSchematicSpec> = {
  simpleRag: {
    badge: "Type 1 · Baseline",
    title: "Simple RAG",
    stages: [
      {
        id: "src",
        label: "Data",
        icon: "db",
        stackTop: { label: "Structured Data", icon: "db" },
        stackBottom: { label: "Unstructured Data", icon: "doc" },
      },
      { id: "chunks", label: "Chunks", icon: "chunks" },
      { id: "vdb", label: "Vector DB (Embeddings)", icon: "vectordb" },
      { id: "ret", label: "Retrieved Chunks", icon: "retrieved" },
      { id: "resp", label: "Response Generation", icon: "response" },
    ],
    brackets: [
      { fromIdx: 2, toIdx: 2, label: "Text Embedding Model" },
      { fromIdx: 4, toIdx: 4, label: "Large Language Model" },
    ],
    footnote: "Fastest way to ground an LLM on private PDFs/SQL — but misses exact error codes and complex multi-hop links.",
  },
  hybridRag: {
    badge: "Type 2 · Production Default",
    title: "Hybrid RAG (BM25 + Dense + Rerank)",
    stages: [
      {
        id: "idx",
        label: "Sources",
        icon: "doc",
        stackTop: { label: "BM25 Keyword Index", icon: "search" },
        stackBottom: { label: "Vector DB (Dense)", icon: "vectordb" },
      },
      { id: "rrf", label: "RRF Score Fusion", icon: "chunks" },
      { id: "rr", label: "Cross-Encoder Reranker", icon: "rerank" },
      { id: "ctx", label: "Top-3 Clean Chunks", icon: "retrieved" },
      { id: "ans", label: "Cited Response", icon: "response" },
    ],
    brackets: [
      { fromIdx: 0, toIdx: 1, label: "Hybrid Retrieval" },
      { fromIdx: 2, toIdx: 2, label: "Rerank Model" },
      { fromIdx: 4, toIdx: 4, label: "LLM" },
    ],
    footnote: "Handles both exact literal codes (HTTP 429, SKUs) and semantic synonyms — the #1 upgrade for real company RAG.",
  },
  correctiveRag: {
    badge: "Type 3 · Self-Healing",
    title: "Corrective RAG (CRAG)",
    stages: [
      { id: "vdb", label: "Vector DB Search", icon: "vectordb" },
      { id: "eval", label: "Grade Doc Relevance", icon: "eval" },
      {
        id: "branch",
        label: "Fallback",
        icon: "router",
        stackTop: { label: "Good → Keep Chunks", icon: "retrieved" },
        stackBottom: { label: "Weak → Web Search", icon: "web" },
      },
      { id: "llm", label: "Grounded LLM", icon: "llm" },
      { id: "ans", label: "Verified Answer", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 1, label: "Relevance Grader" },
      { fromIdx: 3, toIdx: 4, label: "Safe Generation" },
    ],
    footnote: "Never forces the LLM to answer from weak local matches — triggers live web search fallback whenever confidence drops.",
  },
  selfRag: {
    badge: "Type 4 · Reflective",
    title: "Self-RAG (Reflective Critique)",
    stages: [
      { id: "decide", label: "Need Retrieval?", icon: "router" },
      { id: "ret", label: "Retrieve Chunks", icon: "vectordb" },
      { id: "gen", label: "Draft Answer", icon: "llm" },
      { id: "crit", label: "Critique Grounding", icon: "shield" },
      { id: "out", label: "Refine & Cite", icon: "response" },
    ],
    brackets: [
      { fromIdx: 2, toIdx: 3, label: "Generate + Self-Check" },
    ],
    footnote: "Checks if retrieval is even needed, drafts claims, then verifies each sentence against retrieved facts before returning.",
  },
  agenticRag: {
    badge: "Type 5 · Autonomous",
    title: "Agentic RAG (Multi-Tool Loop)",
    stages: [
      { id: "u", label: "Complex Question", icon: "user" },
      { id: "ag", label: "Agent Planner", icon: "agent" },
      {
        id: "tools",
        label: "Tools",
        icon: "tool",
        stackTop: { label: "Vector DB + SQL", icon: "vectordb" },
        stackBottom: { label: "APIs / Web Search", icon: "web" },
      },
      { id: "chk", label: "Gap Check Loop", icon: "eval" },
      { id: "res", label: "Synthesized Report", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 3, label: "Iterative Tool Loop (Max K Steps)" },
      { fromIdx: 4, toIdx: 4, label: "Final LLM" },
    ],
    footnote: "Splits multi-hop questions across Vector DB + SQL + APIs, inspects missing facts, and re-queries automatically.",
  },
  graphRag: {
    badge: "Type 6 · Multi-Hop",
    title: "GraphRAG (Knowledge Graph)",
    stages: [
      { id: "docs", label: "Raw Documents", icon: "doc" },
      { id: "ext", label: "Entity & Relation Extract", icon: "llm" },
      { id: "kg", label: "Knowledge Graph", icon: "graph" },
      { id: "sub", label: "Multi-Hop Subgraph", icon: "search" },
      { id: "ans", label: "Global Answer", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 2, label: "Graph Indexing (Offline)" },
      { fromIdx: 3, toIdx: 4, label: "Community + Subgraph QA" },
    ],
    footnote: "Shines on legal discovery, fraud rings & 'how are these 200 PDFs connected?' — expensive ingestion cost.",
  },
  multimodalRag: {
    badge: "Type 7 · Vision + Text",
    title: "Multimodal RAG",
    stages: [
      {
        id: "in",
        label: "Inputs",
        icon: "image",
        stackTop: { label: "Charts & Scans", icon: "image" },
        stackBottom: { label: "Text & Tables", icon: "doc" },
      },
      { id: "enc", label: "Vision / Text Encoder", icon: "chunks" },
      { id: "vdb", label: "Joint Vector DB", icon: "vectordb" },
      { id: "ret", label: "Top Slides / Pages", icon: "retrieved" },
      { id: "vlm", label: "Vision LLM Answer", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 2, label: "Shared Embedding Space (ColPali / CLIP)" },
      { fromIdx: 4, toIdx: 4, label: "VLM" },
    ],
    footnote: "Retrieves raw slide screenshots, architecture diagrams, and financial charts directly without losing layout via OCR.",
  },
  adaptiveRag: {
    badge: "Type 8 · Cost-Smart Router",
    title: "Adaptive / Modular RAG",
    stages: [
      { id: "q", label: "User Query", icon: "user" },
      { id: "rt", label: "Complexity Router", icon: "router" },
      {
        id: "path",
        label: "Route",
        icon: "llm",
        stackTop: { label: "Simple → Fast RAG", icon: "search" },
        stackBottom: { label: "Complex → Agentic", icon: "agent" },
      },
      { id: "gen", label: "Matched LLM Tier", icon: "llm" },
      { id: "out", label: "Answer + Citation", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 2, label: "Dynamic Routing (Cost & Latency Control)" },
    ],
    footnote: "Don't burn a 6-second agent loop on a FAQ lookup — route simple queries fast & cheap, complex queries deep!",
  },
  cagFlow: {
    badge: "Alternative · Zero Retrieval",
    title: "CAG (Cache-Augmented Generation)",
    stages: [
      {
        id: "docs",
        label: "All Docs",
        icon: "doc",
        stackTop: { label: "Product Docs", icon: "doc" },
        stackBottom: { label: "FAQ / Policies", icon: "db" },
      },
      { id: "load", label: "Preload Into Context", icon: "prompt" },
      { id: "kv", label: "Precomputed KV Cache", icon: "cache" },
      { id: "q", label: "Instant User Queries", icon: "user" },
      { id: "out", label: "Fast Full-Doc Answer", icon: "response" },
    ],
    brackets: [
      { fromIdx: 0, toIdx: 2, label: "Computed ONCE Offline" },
      { fromIdx: 3, toIdx: 4, label: "Zero Retrieval Per Query" },
    ],
    footnote: "No chunking, no embedding model, no Vector DB! Works amazingly when the whole knowledge base fits inside ~100K–200K tokens.",
  },
  hybridRagCag: {
    badge: "Best of Both Worlds",
    title: "Hybrid CAG + RAG",
    stages: [
      {
        id: "split",
        label: "Split",
        icon: "cache",
        stackTop: { label: "Core Rules (CAG KV)", icon: "cache" },
        stackBottom: { label: "100M Docs (RAG)", icon: "vectordb" },
      },
      { id: "merge", label: "Static Prefix + Top-K", icon: "prompt" },
      { id: "llm", label: "Cached LLM Call", icon: "llm" },
      { id: "out", label: "Fast Cited Answer", icon: "response" },
    ],
    brackets: [
      { fromIdx: 0, toIdx: 1, label: "90% Cheaper Prefix + Fresh Recall" },
      { fromIdx: 2, toIdx: 3, label: "Single Generation Pass" },
    ],
    footnote: "Keep core SOPs/schemas pinned in KV Prefix Cache (CAG) and append only top-3 dynamic tickets/docs from Vector DB (RAG)!",
  },
  mcpMinimal: {
    badge: "USB-C for AI Tools",
    title: "Model Context Protocol (MCP)",
    stages: [
      { id: "host", label: "AI Host (IDE / App)", icon: "agent" },
      { id: "cli", label: "MCP Client", icon: "router" },
      {
        id: "srv",
        label: "Servers",
        icon: "tool",
        stackTop: { label: "Tools & Schemas", icon: "tool" },
        stackBottom: { label: "Resources / Docs", icon: "doc" },
      },
      { id: "auth", label: "OBO Auth Guard", icon: "shield" },
      { id: "api", label: "Enterprise APIs / DB", icon: "db" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 2, label: "JSON-RPC (stdio / HTTP)" },
      { fromIdx: 3, toIdx: 4, label: "RBAC-Protected Backend" },
    ],
  },
  agentMinimal: {
    badge: "Core Pattern",
    title: "Production AI Agent Loop",
    stages: [
      { id: "u", label: "User Goal", icon: "user" },
      { id: "llm", label: "LLM Planner", icon: "llm" },
      { id: "g", label: "Policy / HITL Guard", icon: "shield" },
      { id: "t", label: "Typed Tools / MCP", icon: "tool" },
      { id: "m", label: "State & Memory", icon: "memory" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 3, label: "Bounded Loop (max_steps + cost cap)" },
      { fromIdx: 4, toIdx: 4, label: "Postgres / Redis" },
    ],
  },
  multiAgentMinimal: {
    badge: "Orchestration",
    title: "Supervisor Multi-Agent System",
    stages: [
      { id: "u", label: "Task Request", icon: "user" },
      { id: "sup", label: "Supervisor Router", icon: "agent" },
      {
        id: "wk",
        label: "Workers",
        icon: "tool",
        stackTop: { label: "SQL + Docs Agents", icon: "vectordb" },
        stackBottom: { label: "Code Sandbox Agent", icon: "tool" },
      },
      { id: "chk", label: "Verifier / HITL", icon: "human" },
      { id: "out", label: "Final Deliverable", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 3, label: "Shared Durable State Graph" },
    ],
  },
  vectorDbMinimal: {
    badge: "Storage + Search",
    title: "Vector Database Architecture",
    stages: [
      { id: "c", label: "Chunks + Metadata", icon: "chunks" },
      { id: "e", label: "Embedding Model", icon: "llm" },
      { id: "hnsw", label: "HNSW Graph Index", icon: "graph" },
      { id: "flt", label: "RBAC Pre-Filter", icon: "shield" },
      { id: "top", label: "Top-K Matches", icon: "retrieved" },
    ],
    brackets: [
      { fromIdx: 0, toIdx: 1, label: "Offline Ingestion" },
      { fromIdx: 2, toIdx: 4, label: "Sub-15ms Filtered Search" },
    ],
  },
  memoryMinimal: {
    badge: "State & Personalization",
    title: "Agent Memory Architecture",
    stages: [
      { id: "t", label: "Live Chat Turns", icon: "prompt" },
      { id: "stm", label: "Working Window", icon: "cache" },
      {
        id: "ltm",
        label: "Long-Term",
        icon: "memory",
        stackTop: { label: "User Prefs (SQL)", icon: "db" },
        stackBottom: { label: "Episodes (Vector DB)", icon: "vectordb" },
      },
      { id: "llm", label: "Personalized LLM", icon: "llm" },
      { id: "out", label: "Context-Aware Reply", icon: "response" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 2, label: "Scoped by (tenant_id, user_id)" },
    ],
  },
  loraMinimal: {
    badge: "PEFT Fine-Tuning",
    title: "LoRA / QLoRA Adaptation",
    stages: [
      { id: "ds", label: "Curated Examples", icon: "doc" },
      { id: "base", label: "Frozen Base W₀ (4-bit)", icon: "db" },
      { id: "ad", label: "Trainable B × A (<1%)", icon: "cache" },
      { id: "mrg", label: "Merge Weights", icon: "check" },
      { id: "out", label: "Fast Specialist LLM", icon: "llm" },
    ],
    brackets: [
      { fromIdx: 1, toIdx: 2, label: "44 GB VRAM for 70B (1 GPU!)" },
    ],
  },
};

function schematicTopic(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  lead: string,
  guideSections: AiMlGuideSection[],
  takeaways: string[],
  code: { language: string; code: string; explanation?: string },
  related: { title: string; id: string }[]
): Question {
  return {
    id,
    question: title,
    difficulty,
    frequency: 5,
    lastVerified: "2026-12-24",
    questionType: "Concept",
    answer: {
      quickAnswer: lead,
      mentalModel: "",
      whatItIs: "",
      whyItExists: "",
      codeDemo: code,
      usedInProduction: "",
      importantTakeaways: takeaways,
      relatedTopics: related,
      guideSections,
    },
  };
}

export const ragSchematicTopics: Question[] = [
  schematicTopic(
    "ai-ml-types-of-rag",
    "All 8 Types of RAG Explained Visually (Simple → Hybrid → CRAG → Agentic → GraphRAG)",
    "Medium",
    "Not every app needs GraphRAG or a 5-agent loop. Here is the clean visual map of every RAG architecture you'll see in real production systems and 2026 interviews — so you can instantly picture how each one differs and pick the simplest winner.",
    [
      { kind: "schematic", spec: SCHEMATICS.simpleRag },
      { kind: "schematic", spec: SCHEMATICS.hybridRag },
      { kind: "schematic", spec: SCHEMATICS.correctiveRag },
      { kind: "schematic", spec: SCHEMATICS.selfRag },
      { kind: "schematic", spec: SCHEMATICS.agenticRag },
      { kind: "schematic", spec: SCHEMATICS.graphRag },
      { kind: "schematic", spec: SCHEMATICS.multimodalRag },
      { kind: "schematic", spec: SCHEMATICS.adaptiveRag },
      {
        kind: "table",
        heading: "Cheat Sheet: Which RAG Type Fits Your Product?",
        table: {
          title: "8 RAG Architectures Compared",
          headers: ["RAG Type", "Core Upgrade", "Latency / Cost", "Real Use Case"],
          rows: [
            ["**1. Simple RAG**", "Basic chunk → embed → top-K", "`~400ms` · `$`", "Hackathon / small FAQ prototype"],
            ["**2. Hybrid RAG**", "BM25 + Dense + RRF + Reranker", "`~600–900ms` · `$$`", "**80% of production apps!**"],
            ["**3. Corrective (CRAG)**", "Grades retrieval; web fallback if weak", "`~1.5s` · `$$`", "Fresh external + internal Q&A"],
            ["**4. Self-RAG**", "LLM decides retrieve + critiques grounding", "`~1.5–2.5s` · `$$$`", "Strict compliance / zero-hallucination docs"],
            ["**5. Agentic RAG**", "Multi-tool loop (Vector + SQL + Web)", "`~2–8s` · `$$$`", "Deep research & coding copilots"],
            ["**6. GraphRAG**", "Knowledge Graph entities & multi-hop links", "`~2–6s` · `$$$$`", "Legal discovery, fraud rings, supply chain"],
            ["**7. Multimodal RAG**", "Embeds raw images/charts/slides directly", "`~1–2s` · `$$$`", "Slide decks, CAD PDFs, financial charts"],
            ["**8. Adaptive / Modular**", "Routes easy → cheap, hard → deep", "Variable (saves $$$!)", "High-traffic enterprise search platforms"],
          ],
        },
      },
    ],
    [
      "Start with **Hybrid RAG (Type 2)** in almost every real company project — add complexity only when golden evals prove retrieval fails.",
      "Memorize the jump: **Simple → Hybrid (exact+meaning) → CRAG (fallback) → Agentic (multi-tool) → GraphRAG (entity links)**.",
      "Use **Adaptive RAG** once traffic grows so simple questions skip slow multi-step agent loops.",
    ],
    {
      language: "python",
      code: `# Adaptive router picking the cheapest RAG type per query
def route_rag(query: str):
    kind = classify_complexity(query)  # "simple" | "multi_hop" | "visual"
    if kind == "simple":
        return hybrid_rag(query)       # Type 2: ~600ms, cheap
    if kind == "visual":
        return multimodal_rag(query)   # Type 7: slide/chart retrieval
    return agentic_rag(query)          # Type 5: Vector + SQL + gap loop`,
    },
    [
      { title: "RAG vs CAG", id: "ai-ml-rag-vs-cag" },
      { title: "RAG Architecture End-to-End", id: "ai-ml-llms-rag-1" },
      { title: "Hybrid Search & Reranking", id: "ai-ml-hybrid-rerank" },
    ]
  ),

  schematicTopic(
    "ai-ml-rag-vs-cag",
    "RAG vs CAG (Cache-Augmented Generation) — When To Skip the Vector DB!",
    "Easy",
    "With 200K–2M token context windows and KV Prompt Caching, you don't ALWAYS need chunking or a Vector DB! CAG preloads your entire small-to-medium corpus into the LLM's KV Cache once — giving zero retrieval lag and zero missed chunks.",
    [
      {
        kind: "callout",
        tone: "memory",
        title: "Open-Book Search (RAG) vs Memorized Cheat Sheet (CAG)",
        body:
          "• **RAG** keeps 10,000 books in a library and sprints to find 3 pages on every question.\n• **CAG** puts the **entire 60-page manual directly onto the desk (KV Cache)** once in the morning — every question after that answers instantly with zero lookup errors!",
      },
      { kind: "schematic", spec: SCHEMATICS.simpleRag, caption: "RAG: retrieves only top-K chunks per query — essential for huge or fast-changing data." },
      { kind: "schematic", spec: SCHEMATICS.cagFlow, caption: "CAG: precomputes the KV Cache ONCE — zero chunking bugs, zero Vector DB, ultra-low latency!" },
      { kind: "schematic", spec: SCHEMATICS.hybridRagCag, caption: "Production Gold Standard: pin core static docs in KV Prefix Cache (CAG) + fetch dynamic records via Vector DB (RAG)." },
      {
        kind: "table",
        heading: "Side-by-Side: RAG vs CAG vs Hybrid",
        table: {
          title: "Pick Based on Corpus Size, Freshness & RBAC",
          headers: ["Dimension", "RAG (Vector DB)", "CAG (KV / Prompt Cache)", "Hybrid (CAG + RAG)"],
          rows: [
            ["**Corpus Size**", "Millions of docs (GBs–TBs)", "**Small/Medium (`< 100K–200K` tokens)**", "Core rules (`50K`) + Huge DB (`100M` rows)"],
            ["**Update Frequency**", "Real-time / hourly upserts", "Static / weekly releases", "Core static + live dynamic records"],
            ["**Infra Needed**", "Parser + Chunker + Embedder + Vector DB + Reranker", "**NONE! Just cached LLM prefix!**", "Cached prefix + lightweight Vector DB"],
            ["**Retrieval Errors?**", "Yes (bad chunking misses facts!)", "**Zero** (model sees every single word)", "Minimal on core rules"],
            ["**Latency**", "`~500–1,200ms`", "**`~180–350ms` (50–90% faster TTFT!)**", "`~400–800ms`"],
            ["**Per-User RBAC**", "Easy (metadata filter per user)", "Hard (shared cache leaks private docs unless 1 cache/tenant)", "Shared rules in CAG + tenant docs in RAG"],
            ["**Token Cost at Scale**", "Lowest per query (only top-3 chunks sent)", "Cheap ONLY on high cache-hit rate (TTL!)", "Optimal cost + accuracy balance"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "warn",
        title: "When CAG Quietly Loses Money or Leaks Data",
        body:
          "• **Low traffic (`<1` req/5 min):** Provider prompt caches expire in ~5–60 min — you keep paying full prefill cost!\n• **Huge corpus (`>200K` tokens):** Context Rot + 'Lost in the Middle' hurts accuracy compared to crisp top-3 reranked RAG chunks.\n• **Strict per-user permissions:** Never stuff User A's private PDFs into a shared CAG cache!",
      },
      {
        kind: "code",
        heading: "Real CAG Using Prompt Caching (Anthropic / OpenAI Prefix Rule)",
        language: "python",
        code: `# Put static 40K-token handbook FIRST with cache_control — computed ONCE!
response = client.messages.create(
    model="claude-sonnet-4-20250514",
    max_tokens=512,
    system=[{
        "type": "text",
        "text": FULL_EMPLOYEE_HANDBOOK_40K_TOKENS,  # Never put timestamps here!
        "cache_control": {"type": "ephemeral"},   # Up to 90% cheaper reads on hits!
    }],
    messages=[{"role": "user", "content": "How many paid paternity weeks do I get?"}],
)`,
        caption: "Because the handbook sits verbatim at index 0 with zero timestamps, every follow-up query skips prefill math and reads cached KV tensors!",
      },
    ],
    [
      "Corpus **`<100K` tokens**, rarely changes, shared across users → **CAG beats RAG** (simpler, faster, zero chunking errors!).",
      "Corpus **`>1M` tokens**, updates constantly, or needs strict per-user RBAC → **RAG is mandatory**.",
      "**Hybrid CAG + RAG** wins most real apps: pin static rules/schemas in KV Prefix Cache and retrieve dynamic rows via Vector DB.",
    ],
    {
      language: "python",
      code: `# Quick decision helper
def choose_strategy(total_tokens: int, updates_per_day: int, has_per_user_rbac: bool) -> str:
    if total_tokens <= 120_000 and updates_per_day <= 2 and not has_per_user_rbac:
        return "CAG (KV Prompt Cache — skip Vector DB!)"
    if total_tokens > 200_000 and not has_per_user_rbac:
        return "Hybrid CAG + RAG"
    return "RAG (Hybrid BM25 + Dense + Rerank + RBAC Filter)"`,
    },
    [
      { title: "All 8 Types of RAG", id: "ai-ml-types-of-rag" },
      { title: "Vector Databases Deep Dive", id: "ai-ml-vector-databases" },
      { title: "Context Engineering", id: "ai-ml-prompt-context-eng" },
    ]
  ),
];
