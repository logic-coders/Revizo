import { AiMlAnimatorId, AiMlGuideSection } from "@/types";
import { SCHEMATICS } from "./rag-schematics-topics";

/**
 * Free-flowing, visual-first engineering guide sections overriding the old rigid
 * Q&A template on flagship RAG, Vector DB, Agentic AI, MCP, Eval & LLM pages.
 */
export const aimlGuideOverrides: Record<string, AiMlGuideSection[]> = {
  "ai-ml-llms-rag-1": [
    {
      kind: "callout",
      tone: "memory",
      title: "Remember RAG in One Sentence",
      body:
        "RAG = **Open-book exam for an LLM**. Instead of hoping the model memorized your private company PDFs during training, you **look up the exact 3 paragraphs first**, hand them to the model inside the prompt, and force it to cite the page number.",
    },
    {
      kind: "schematic",
      spec: SCHEMATICS.simpleRag,
      caption: "The simplest mental picture of RAG — then step through the full live 8-stage animation right below!",
    },
    {
      kind: "animator",
      id: "rag-pipeline",
      caption:
        "Click Play (or tap stages 1–8) to follow one real HR PDF page from raw PDF → clean Markdown → semantic chunks → 1,536-dim float vector → Vector DB → hybrid query → rerank → cited answer!",
    },
    {
      kind: "prose",
      heading: "Where RAG Is Actually Used in Today's Market",
      body:
        "• **Internal Enterprise Copilots** — answer HR, IT, security & Confluence policy questions with clickable source links and strict RBAC.\n• **Customer Support Automation** — ground replies in live Zendesk/help-center articles so bots never promise expired discounts.\n• **Codebase Q&A (Cursor / Copilot)** — retrieve exact repo files, interfaces, and commit history before generating patches.\n• **Legal, Healthcare & Finance Analysis** — audit clauses across thousands of PDFs where every claim **must** trace back to an exact page.\n• **E-commerce & Docs Search** — blend semantic understanding (*\"waterproof trail runner\"*) with exact SKUs/error codes (`HTTP 429`).",
    },
    {
      kind: "visual-steps",
      heading: "The Complete Pipeline Broken Into Two Real Systems",
      subtitle: "Never mix these up in design discussions: ingestion runs asynchronously when files change; query runs live per user message.",
      steps: [
        { badge: "Offline 1", title: "Ingest & Parse PDF", input: "PDF / Confluence / S3", transform: "Extract clean text, tables (Markdown), section headings & RBAC metadata using **Docling / LlamaParse**.", output: "Clean Markdown + Metadata", tone: "blue" },
        { badge: "Offline 2", title: "Semantic Chunking", input: "Long Markdown", transform: "Split cleanly where meaning shifts (or recursive 400–600 tok with ~12% overlap). Prepend doc breadcrumb `[HR Policy › 4.2 Leave]`!", output: "Focused Chunks", tone: "purple" },
        { badge: "Offline 3", title: "Embedding → Float Vector", input: "Chunk Text", transform: "Pass through `text-embedding-3-small` / `BGE` to turn meaning into a dense `float32[]` array (`[0.04, -0.82, ...]`).", output: "1536d Unit Vector", tone: "amber" },
        { badge: "Offline 4", title: "Store in Vector DB", input: "Vector + Payload JSON", transform: "Upsert into **pgvector / Qdrant / Pinecone** building an HNSW graph + inverted metadata index (`tenant_id`, `roles`, `page`).", output: "Searchable Index", tone: "green" },
        { badge: "Online 5", title: "Embed Query & Hybrid Search", input: "User Question", transform: "Embed question with the **same model** → run **Dense Vector + BM25 Keyword** → fuse with RRF into top-20 candidates.", output: "Top-20 Chunks", tone: "blue" },
        { badge: "Online 6", title: "Cross-Encoder Rerank", input: "Query + 20 Chunks", transform: "Score exact relevance pair-by-pair → keep only the sharpest **Top-3–5 chunks** (huge hallucination reduction!).", output: "Top-3 Verified Chunks", tone: "purple" },
        { badge: "Online 7", title: "Grounded Prompt & Cite", input: "System Rule + Top-3 + Query", transform: "Wrap chunks in XML tags, instruct *'Answer ONLY from context, cite [file, page], else say Not Found.'*", output: "Verified Cited Answer", tone: "green" },
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Why Naive RAG Demos Fail in Production (Fix Order!)",
      body:
        "1. **Fix PDF parsing first** (tables & columns scrambled → garbage in, garbage out).\n2. **Add Metadata + RBAC filtering** (never leak Finance/HR docs to unauthorized roles!).\n3. **Upgrade vector-only → Hybrid (BM25 + Dense) + Rerank** (catches exact IDs & error codes).\n4. **Measure with Golden Eval Set** (`Recall@5`, `MRR`, Faithfulness) before touching prompts!",
    },
    {
      kind: "code",
      heading: "Minimal End-to-End Python RAG Blueprint",
      language: "python",
      code: `# 1) Offline Indexing: PDF -> chunks -> embed -> Vector DB
chunks = chunk_with_headers(parse_pdf("HR_Policy_2026.pdf"))
vecs = embed_batch([c.text for c in chunks])
qdrant.upsert("docs_v2", [
    {"id": c.id, "vector": v, "payload": {"text": c.text, "page": c.page, "tenant": "acme"}}
    for c, v in zip(chunks, vecs)
])

# 2) Online Query: Hybrid search -> Rerank -> Grounded LLM answer
def ask_rag(query: str, tenant: str) -> str:
    qv = embed(query)
    candidates = hybrid_rrf_search(qv, query, filter={"tenant": tenant}, limit=20)
    top_docs = rerank(query, candidates, top_k=3)
    context = "\\n".join(f"[{d.file} p.{d.page}] {d.text}" for d in top_docs)
    return llm(f"Answer ONLY from context and cite sources.\\n<context>{context}</context>\\nQ: {query}")`,
      caption: "This exact 2-phase pattern scales from a 50-PDF startup tool to a 100M-doc enterprise copilot.",
    },
  ],

  "ai-ml-vector-chunking": [
    {
      kind: "callout",
      tone: "memory",
      title: "The Goldilocks Rule of Chunking",
      body:
        "Chunks **too big** (2,000 tokens) blur 5 unrelated topics into one muddy vector — low search precision. Chunks **too small** (40 tokens) rip answers away from their rules (*\"6 weeks\"* without *\"after 90 days\"*). Aim for **focused retrieval + full surrounding context**.",
    },
    {
      kind: "animator",
      id: "chunking-compare",
      caption: "Switch between Fixed-Size, Recursive, Semantic (cosine drops), and Parent–Child on the exact same HR PDF excerpt!",
    },
    {
      kind: "table",
      heading: "Which Chunking Strategy Should You Actually Ship?",
      table: {
        title: "Practical Chunking Playbook",
        headers: ["Strategy", "Typical Size", "Best For", "Verdict"],
        rows: [
          ["**Fixed-Size**", "200–500 chars", "Quick throwaway demos only", "Skip — breaks sentences & tables"],
          ["**Recursive Character**", "`400–600 tok`, 12% overlap", "Most PDFs, wikis, blog docs", "**Best default starting point!**"],
          ["**Semantic (Cosine Drop)**", "Dynamic topic blocks", "Long transcripts, legal/policy prose", "Great when headings are missing"],
          ["**Parent–Child / Contextual**", "Child `120–200t` → Parent `700t`", "Production enterprise RAG", "**Best recall + complete answers!**"],
          ["**Code / AST Chunking**", "Whole function / class", "GitHub repos & coding agents", "Never split code mid-function!"],
        ],
      },
    },
    {
      kind: "callout",
      tone: "prod",
      title: "Pro Trick: Prepend Document Context Before Embedding (Contextual Retrieval)",
      body:
        "A raw chunk reading *\"Revenue grew 32% YoY\"* is useless without knowing **which company and quarter**! Prepend `[Q3_2026_Report.pdf › North America]` to every chunk **before** embedding and BM25 indexing — Anthropic reported up to **49% fewer failed retrievals** when combined with hybrid search + rerank!",
    },
  ],

  "ai-ml-hybrid-rerank": [
    {
      kind: "callout",
      tone: "insight",
      title: "Why Pure Vector Search Misses Exact Error Codes, Names & SKUs",
      body:
        "Dense embeddings blur exact strings (`ERR_SSL_429`, `SKU-99184`, `Alice Patel`). BM25 keyword search nails exact literals yet misses synonyms (*'throttling'* ↔ *'rate limit'*). Combining **BM25 + Dense via RRF → Cross-Encoder Rerank** is the single highest-ROI upgrade in RAG!",
    },
    {
      kind: "schematic",
      spec: SCHEMATICS.hybridRag,
      caption: "Exact two-channel funnel: BM25 catches literals, Dense Vector catches meaning, RRF merges ranks, Cross-Encoder picks the final Top-3.",
    },
    {
      kind: "animator",
      id: "hybrid-rerank",
      caption: 'Watch query "HTTP 429 retry backoff policy" re-rank across BM25 → Dense Vector → RRF Fusion → Cross-Encoder!',
    },
    {
      kind: "table",
      heading: "Bi-Encoder vs Cross-Encoder (Easy To Remember!)",
      table: {
        title: "Retrieval Funnel Speed vs Precision",
        headers: ["Stage", "Architecture", "Reads Query+Doc Together?", "Speed / Role"],
        rows: [
          ["**Vector Search**", "Bi-Encoder (separate embeddings)", "No (precomputed offline!)", "`~5ms` across 10M chunks → Top-50"],
          ["**BM25 Lexical**", "Inverted Token Index", "Exact token match only", "`~3ms` across 10M chunks → Top-50"],
          ["**RRF Fusion**", "`∑ 1 / (60 + rank)`", "Rank-based merge (scale-free!)", "`<1ms` → Top-20"],
          ["**Reranker**", "Cross-Encoder (Cohere / BGE)", "**YES — full cross-attention!**", "`~60–150ms` on Top-20 → **Final Top-3–5**"],
        ],
      },
    },
  ],

  "ai-ml-rag-evals": [
    {
      kind: "callout",
      tone: "memory",
      title: "Debug RAG in Two Separate Halves — Never Guess!",
      body:
        "If a RAG chatbot gives a wrong answer, ask **one split question first**:\n• Did the **Retriever** fail to fetch the right chunk? (Fix parsing, chunking, embeddings, hybrid search!)\n• Or did the **LLM** ignore/twist the right chunk? (Fix prompt rules, context clutter, model choice!)",
    },
    {
      kind: "animator",
      id: "rag-eval",
      caption: 'Follow real test case #42 ("What is our EU refund window?") through Recall@5, MRR, Context Relevance, Faithfulness claim-checking, and the PR CI Gate.',
    },
    {
      kind: "table",
      heading: "The 5 Numbers Worth Tracking on Every PR",
      table: {
        title: "RAG Eval Cheat Sheet",
        headers: ["Metric", "What It Catches", "Needs LLM Judge?", "Target"],
        rows: [
          ["**Recall@5**", "Golden chunk completely missing from top-5", "No (deterministic!)", "`>= 0.90`"],
          ["**MRR**", "Golden chunk buried at rank #5 instead of #1", "No (deterministic!)", "`>= 0.80`"],
          ["**Context Relevance**", "Noisy unrelated paragraphs cluttering prompt", "Yes (Ragas / Judge)", "`>= 0.75`"],
          ["**Faithfulness**", "LLM hallucinating facts NOT in retrieved context", "Yes (Claim check)", "`>= 0.92`"],
          ["**Answer Relevance**", "Answer dodges the user's actual question", "Yes (Judge)", "`>= 0.88`"],
        ],
      },
    },
    {
      kind: "code",
      heading: "Compute Recall@K & MRR in 8 Lines of Pure Python",
      language: "python",
      code: `def retrieval_metrics(retrieved_ids: list[str], gold_ids: set[str], k: int = 5):
    top_k = retrieved_ids[:k]
    recall = len(set(top_k) & gold_ids) / max(1, len(gold_ids))
    rr = next((1.0 / (i + 1) for i, doc_id in enumerate(top_k) if doc_id in gold_ids), 0.0)
    return {"recall@k": recall, "mrr": rr}`,
      caption: "Zero LLM cost, runs in milliseconds inside GitHub Actions on every chunking or embedding PR!",
    },
  ],

  "aiml-agent-core-architecture": [
    {
      kind: "callout",
      tone: "memory",
      title: "Workflow vs Agent in One Line",
      body:
        "A **Workflow** follows *your* hardcoded `if/else` path. An **Agent** lets the **LLM decide the next tool call** inside a loop — stopping only when the goal is verified or a safety budget fires.",
    },
    {
      kind: "schematic",
      spec: SCHEMATICS.agentMinimal,
      caption: "One glance picture of the bounded agent loop before stepping through the real #8821 refund trace below.",
    },
    {
      kind: "animator",
      id: "agent-loop",
      caption: "Step through a real production refund task (#8821) watching token costs, RBAC checks, DB reads, and the $100 HITL approval pause!",
    },
    {
      kind: "visual-steps",
      heading: "Anatomy of Every Reliable Agent Loop",
      steps: [
        { badge: "1. Brain", title: "LLM Planner", transform: "Reads goal + tool schemas + memory; emits either a **tool call JSON** or final answer.", tone: "purple" },
        { badge: "2. Policy", title: "Deterministic Guardrail", transform: "Checks step budget, cost cap, user OBO permissions, and whether human approval is required (`> $100`, deletes, prod writes).", tone: "amber" },
        { badge: "3. Hands", title: "Typed Tools / MCP", transform: "Executes API, SQL, RAG, or sandboxed code with **timeouts + idempotency keys**.", tone: "blue" },
        { badge: "4. State", title: "Durable Checkpoint", transform: "Writes observation + state snapshot to Postgres/Redis so crashes or multi-hour pauses resume cleanly.", tone: "green" },
      ],
    },
  ],

  "ai-ml-mcp-architecture": [
    {
      kind: "callout",
      tone: "memory",
      title: "Think of MCP as USB-C for AI Agents",
      body:
        "Before USB-C, every phone needed its own cable. Before **MCP (Model Context Protocol)**, every AI app wrote custom glue for GitHub, Slack, Postgres, and Jira. Build **one MCP Server**, plug it into Claude, Cursor, VS Code, or your LangGraph agent instantly!",
    },
    {
      kind: "schematic",
      spec: SCHEMATICS.mcpMinimal,
      caption: "Standardized plug-and-play tool connection replacing N×M custom API glue.",
    },
    {
      kind: "animator",
      id: "mcp-discovery",
      caption: "Watch dynamic tool search shrink 120 tools (18,400 tokens!) down to 3 tools (420 tokens) + safe OBO execution.",
    },
    {
      kind: "table",
      heading: "The 3 Primitives Every MCP Server Exposes",
      table: {
        title: "MCP Server Building Blocks",
        headers: ["Primitive", "Who Controls It?", "Real Example"],
        rows: [
          ["**Tools**", "Model invokes dynamically", "`create_jira_ticket`, `run_readonly_sql`, `get_pr_diff`"],
          ["**Resources**", "App / User attaches (read-only)", "`file://schema.sql`, `postgres://orders/schema`"],
          ["**Prompts**", "User selects reusable template", "`/review-pr`, `/summarize-incident`"],
        ],
      },
    },
  ],

  "aiml-agent-frameworks": [
    {
      kind: "callout",
      tone: "insight",
      title: "Hiring Reality Check: Don't Over-Abstract Early!",
      body:
        "Start simple: a **50-line raw Python loop + OpenAI/Anthropic SDK** beats heavy abstractions for simple 1–2 tool flows. Add **LangGraph** the moment you need **cycles, Postgres durability, streaming, or multi-day HITL approvals**.",
    },
    {
      kind: "animator",
      id: "langgraph-state",
      caption: "See why cyclic state graphs + checkpoints beat linear prompt chains when tools fail or need self-repair.",
    },
    {
      kind: "table",
      heading: "2026 Agent Framework Decision Matrix",
      table: {
        title: "Pick the Right Tool for Your Real App",
        headers: ["Framework", "Superpower", "Watch Out For", "Best Fit"],
        rows: [
          ["**Raw Python + SDK**", "Zero magic, easy debugging, tiny latency", "You build retries/checkpoints yourself", "Simple workflows & strict low-latency APIs"],
          ["**LangGraph**", "Cyclic graphs, Postgres checkpoints, HITL `interrupt()`, LangSmith", "Steeper initial learning curve", "**#1 production default for stateful agents!**"],
          ["**CrewAI**", "Fast role-playing multi-agent prototyping", "Less fine-grained state control at scale", "Quick internal demos & content crews"],
          ["**AutoGen / MS Agent**", "Group chat & research conversations", "Chatty loops burn tokens fast", "Research sandboxes & code-gen chats"],
          ["**OpenAI Agents SDK / Google ADK**", "Clean minimal primitives, native tracing & handoffs", "Closer ecosystem tie-in", "Teams standardized on OpenAI or Vertex/Gemini"],
        ],
      },
    },
  ],

  "ai-ml-lora-qlora": [
    {
      kind: "callout",
      tone: "memory",
      title: "Remember LoRA Like Sticky Notes on a Textbook",
      body:
        "Full fine-tuning **reprints a 70-billion-word encyclopedia** (`~1.1 TB VRAM`). **LoRA** freezes the textbook completely and trains tiny **low-rank sticky notes (`B × A`, `<1%` params)**. **QLoRA** shrinks the frozen textbook to 4-bit NF4 so a **70B model fits on ONE 48 GB GPU**!",
    },
    {
      kind: "schematic",
      spec: SCHEMATICS.loraMinimal,
      caption: "Freeze the huge base model in 4-bit NF4 and train tiny low-rank adapter matrices (<1% params).",
    },
    {
      kind: "animator",
      id: "lora-vs-rag",
      caption: "Inspect the exact W₀ + B×A matrix trick and real Llama 70B VRAM bars (1,120 GB → 160 GB → 44 GB).",
    },
    {
      kind: "table",
      heading: "RAG vs Fine-Tuning vs Prompting (Order of Attack!)",
      table: {
        title: "Always Climb Cheapest → Most Expensive",
        headers: ["Approach", "Cost / Effort", "Solves"],
        rows: [
          ["**1. Better Prompt + Few-Shot**", "Minutes · `$0` training", "Clear instructions & output examples"],
          ["**2. Hybrid RAG + Rerank**", "Hours/Days · Low", "Private/fresh knowledge, citations, RBAC"],
          ["**3. LoRA / QLoRA SFT**", "Days · Medium GPU", "Strict tone, format, tool accuracy, prompt compression"],
          ["**4. DPO / GRPO Alignment**", "Weeks · Higher", "Preference tuning, reasoning & safety behavior"],
        ],
      },
    },
  ],

  "ai-ml-self-attention": [
    {
      kind: "callout",
      tone: "memory",
      title: "How Self-Attention Reads a Sentence",
      body:
        "Every word asks a **Query** (*'who am I referring to?'*), compares against every other word's **Key** (*'I am a noun!'*), and blends their **Values** based on match strength — resolving *\"it\" → \"cat\"* instantly in one parallel step!",
    },
    {
      kind: "animator",
      id: "attention-tokens",
      caption: 'Step through BPE tokens, click "it" in the Attention explorer to see 62% focus jump to "cat", and drag the Temperature slider live!',
    },
  ],

  "ai-ml-multi-agent": [
    {
      kind: "schematic",
      spec: SCHEMATICS.multiAgentMinimal,
      caption: "Centralized Supervisor pattern — easiest to enforce budgets, debug traces, and pause for HITL approvals.",
    },
    {
      kind: "table",
      heading: "Supervisor vs Swarm vs Hierarchical",
      table: {
        title: "Choose the Simplest Multi-Agent Topology",
        headers: ["Topology", "Control Flow", "Best Fit", "Risk"],
        rows: [
          ["**Single Agent + Tools**", "1 loop, focused tools", "80% of tasks — start here!", "Tool bloat if >30 tools"],
          ["**Supervisor Router**", "1 coordinator dispatches specialists", "Enterprise SLAs & clear audit trails", "Coordinator bottleneck"],
          ["**Swarm Handoff**", "Peer-to-peer transfers (`triage → billing`)", "Customer support routing", "Harder loop debugging"],
          ["**Hierarchical**", "Manager → sub-managers → workers", "Large multi-step research pipelines", "Latency & token cost spikes"],
        ],
      },
    },
  ],

  "ai-ml-long-term-memory": [
    {
      kind: "schematic",
      spec: SCHEMATICS.memoryMinimal,
      caption: "Split fast session state from durable user preferences (SQL) and searchable past episodes (Vector DB).",
    },
    {
      kind: "table",
      heading: "4 Types of Agent Memory",
      table: {
        title: "What Goes Where in Production",
        headers: ["Memory", "What It Remembers", "Storage", "Example"],
        rows: [
          ["**Working**", "Current task & last ~6 turns", "Redis / LangGraph State", "Active tool scratchpad"],
          ["**Semantic**", "Facts & user preferences", "Postgres JSONB / pgvector", "`\"Prefers Python + UTC\"`"],
          ["**Episodic**", "Past runs & mistakes", "Qdrant / pgvector / Zep", "`\"PR #390 broke on Redis mock\"`"],
          ["**Procedural**", "Playbooks & coding rules", "Git Markdown (`AGENTS.md`)", "Exact deploy & review steps"],
        ],
      },
    },
  ],

  "ai-ml-llm-generation": [
    {
      kind: "animator",
      id: "attention-tokens",
      caption: "Explore real BPE subword token pills and drag Temperature from 0.05 (deterministic SQL/JSON) to 1.8 (creative)!",
    },
    {
      kind: "table",
      heading: "Real Production Decoding Presets",
      table: {
        title: "Settings You Actually Ship",
        headers: ["Use Case", "Temperature", "Top-p", "Why"],
        rows: [
          ["**JSON Tool Calls / SQL / Extraction**", "`0.0`", "`1.0`", "Deterministic, repeatable schema output"],
          ["**Enterprise RAG Q&A**", "`0.1 – 0.25`", "`0.9`", "Factual fidelity without weird tangents"],
          ["**Brainstorming / Marketing Copy**", "`0.7 – 1.0`", "`0.95`", "Creative variety without gibberish tail tokens"],
        ],
      },
    },
  ],
};

/**
 * Secondary pages that keep their rich prose but automatically receive an interactive
 * bespoke animator (instead of a generic 4-box swimlane).
 */
export const aimlAnimatorBindings: Record<string, AiMlAnimatorId> = {
  "ai-ml-tool-calling": "agent-loop",
  "ai-ml-workflows-vs-agents": "agent-loop",
  "ai-ml-hitl": "agent-loop",
  "aiml-agent-end-to-end-app": "agent-loop",
  "ai-ml-state-graphs": "langgraph-state",
  "ai-ml-mcp-security": "mcp-discovery",
  "ai-ml-dynamic-mcp-discovery": "mcp-discovery",
  "ai-ml-advanced-rag": "rag-pipeline",
  "ai-ml-case-rag": "rag-pipeline",
  "ai-ml-phase2-4": "hybrid-rerank",
};
