import { AiMlGuideSection, Question } from "@/types";
import { SCHEMATICS } from "./rag-schematics-topics";

function marketGuide(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  lead: string,
  guideSections: AiMlGuideSection[],
  takeaways: string[],
  code: { language: string; code: string; explanation?: string },
  related: { title: string; id: string }[],
  followUps?: { question: string; answer: string }[]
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
      followUpQuestions: followUps,
      relatedTopics: related,
      guideSections,
    },
  };
}

/**
 * 10 Market-Critical AI Engineer & Agentic AI Topics (2026 Industry Stack).
 * Zero rigid What-It-Is / Why-It-Is templates — written as visual, practical, step-by-step guides.
 */
export const marketModernTopics: Question[] = [
  marketGuide(
    "ai-ml-vector-databases",
    "Vector Databases Deep Dive: HNSW, IVF, PQ, Memory Math & Choosing One",
    "Medium",
    "A Vector Database stores millions of numeric embedding arrays (e.g., 1,536 floats per document chunk) alongside JSON metadata and finds the closest meaning matches in under 15 milliseconds using Approximate Nearest Neighbor (ANN) graphs instead of scanning every row.",
    [
      {
        kind: "callout",
        tone: "memory",
        title: "Think of a Vector Database Like Google Maps for Meaning",
        body:
          "Traditional SQL finds **exact strings** (`WHERE title LIKE '%paternity%'`). A Vector DB turns every chunk into GPS coordinates (`[0.04, -0.82, 0.27, ...]`) so **'dad leave'**, **'paternity policy'**, and **'new father time off'** all park on the exact same street corner.",
      },
      {
        kind: "schematic",
        spec: SCHEMATICS.vectorDbMinimal,
        caption: "End-to-end Vector DB lifecycle from chunks + metadata → HNSW index → RBAC-filtered top-K search.",
      },
      {
        kind: "animator",
        id: "vector-db-hnsw",
        caption: "Step through Layer 2 → Layer 1 → Layer 0, switch Cosine / Dot / L2, and see why post-filtering breaks multi-tenant SaaS.",
      },
      {
        kind: "prose",
        heading: "What Physically Lives Inside One Record?",
        body:
          "Every row (called a **Point** in Qdrant or **Vector** in Pinecone) has 3 parts:\n• **`id`** — deterministic key like `hr_policy_2026_p14_c2` so re-ingesting overwrites cleanly instead of creating duplicates.\n• **`vector`** — array of `float32` numbers (`1536` for OpenAI `text-embedding-3-small`, `1024` for `bge-large`).\n• **`payload` / `metadata`** — raw chunk text plus filterable fields (`tenant_id`, `doc_type`, `page`, `roles`, `updated_at`).",
      },
      {
        kind: "prose",
        heading: "Back-of-the-Envelope RAM Math (Do This Before Picking a DB!)",
        body:
          "Suppose you index **10 million chunks** with **1,536-dimensional `float32`** vectors:\n• Raw vector bytes = `10,000,000 × 1,536 × 4 bytes` ≈ **61.4 GB**.\n• HNSW graph edges overhead (`M=16`, ~1.3×) ≈ **~80 GB RAM**!\n• **Switch to `INT8` Scalar Quantization** (4× smaller): **~20 GB RAM** with `<1%` recall loss!\n• **Switch to Binary Quantization + Rerank** (32× smaller): **~2 GB RAM** — then rescore top-50 with exact vectors on disk!",
      },
      {
        kind: "table",
        heading: "Vector Databases You Actually Encounter in Production (2026)",
        table: {
          title: "Pick the Simplest Database That Fits Your Scale",
          headers: ["Database", "Best For", "Hybrid BM25?", "Ops Model"],
          rows: [
            ["**pgvector + pgvectorscale**", "< 5–20M vectors; keep ACID joins + RBAC in Postgres!", "Yes (`tsvector` + RRF SQL)", "Zero new infra (best default!)"],
            ["**Qdrant**", "High-QPS SaaS, strict multi-tenant filtering, Rust speed", "Yes (built-in sparse + dense)", "Self-host Docker/K8s or Cloud"],
            ["**Pinecone**", "Zero-ops serverless scale with fast time-to-market", "Yes (sparse-dense)", "Managed Cloud only"],
            ["**Weaviate**", "Graph/object schemas + native hybrid search", "Yes (BM25 + vector)", "Self-host or Cloud"],
            ["**Milvus / Zilliz**", "100M–1B+ vectors, enterprise GPU indexing", "Yes", "Heavy K8s or managed"],
            ["**Chroma**", "Local prototypes, notebooks, small internal tools", "Basic", "In-process / lightweight"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "warn",
        title: "3 Production Bugs That Bite Teams Using Vector DBs",
        body:
          "1. **Mixing Embedding Models in One Index** — vectors from OpenAI `text-embedding-3-small` and `BGE-large` live in completely incompatible spaces! Version your collection name (`docs_v2_te3s`).\n2. **Post-Filtering Multi-Tenant Data** — grabbing top-10 globally then running `WHERE tenant_id='acme'` drops results to 0 when Acme owns 1% of rows. Always use filtered HNSW / iterative scans!\n3. **Forgetting Deletes / Updates** — when an HR PDF updates, delete old `doc_id` chunks first; otherwise stale `2024` policy chunks outrank `2026` ones!",
      },
      {
        kind: "code",
        heading: "Production Filtered Upsert & Search (Qdrant Python Client)",
        language: "python",
        code: `from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")

# Create HNSW collection with INT8 quantization (4x lower RAM!)
client.recreate_collection(
    collection_name="company_docs_v2",
    vectors_config=models.VectorParams(size=1536, distance=models.Distance.COSINE),
    quantization_config=models.ScalarQuantization(
        scalar=models.ScalarQuantizationConfig(type=models.ScalarType.INT8, always_ram=True)
    ),
)

# Multi-tenant filtered search (checks RBAC payload inline inside HNSW!)
hits = client.search(
    collection_name="company_docs_v2",
    query_vector=query_embedding,
    query_filter=models.Filter(
        must=[
            models.FieldCondition(key="tenant_id", match=models.MatchValue(value="acme")),
            models.FieldCondition(key="roles", match=models.MatchAny(any=["employee"])),
        ]
    ),
    limit=20,
)`,
        caption: "Notice `docs_v2` collection versioning, INT8 quantization, and mandatory `tenant_id` + `roles` payload filtering.",
      },
    ],
    [
      "Start with **pgvector** if you already run Postgres and have `<10M` chunks; move to **Qdrant/Pinecone** for heavy scale or dedicated multi-tenant SLAs.",
      "HNSW = multi-layer express highway (`Layer 2 → 1 → 0`), searching millions of vectors in `<15ms`.",
      "Always compute `RAM ≈ N × dims × 4 bytes` (use INT8 quantization to cut RAM 4×).",
      "Never post-filter multi-tenant vectors — use pre-filtered / filtered HNSW and version collections per embedding model.",
    ],
    {
      language: "python",
      code: `# Rule of thumb RAM calculator
def estimate_ram_gb(num_vectors: int, dims: int, bytes_per_dim: float = 4.0) -> float:
    return (num_vectors * dims * bytes_per_dim * 1.35) / (1024 ** 3)  # 1.35x HNSW graph overhead`,
    },
    [
      { title: "RAG Architecture End-to-End", id: "ai-ml-llms-rag-1" },
      { title: "Embedding Models", id: "ai-ml-embedding-models" },
      { title: "Hybrid Search & Reranking", id: "ai-ml-hybrid-rerank" },
    ]
  ),

  marketGuide(
    "ai-ml-embedding-models",
    "Embedding Models: Turning Text, PDFs & Code Into Searchable Vectors",
    "Easy",
    "An embedding model is a compact encoder transformer (like text-embedding-3-small, BGE, or Voyage) that converts a sentence or chunk into a fixed-length list of numbers where similar meanings point in the same direction.",
    [
      {
        kind: "callout",
        tone: "insight",
        title: "Why Embeddings Beat Keyword Search Instantly",
        body:
          "Keyword search thinks **'car'**, **'automobile'**, and **'sedan'** are totally unrelated strings. An embedding model places all three within inches of each other inside a 1,536-dimensional meaning map — so a user typing *'laptop won't boot'* retrieves a runbook titled *'MacBook black screen troubleshooting'*.",
      },
      {
        kind: "visual-steps",
        heading: "How Text Physically Turns Into a Vector",
        steps: [
          { badge: "Step 1", title: "Tokenize Chunk", input: "\"Paid paternity leave: 6 wks\"", transform: "Splits text into subword token IDs (`[4812, 91203, 5510, ...]`).", output: "Token IDs", tone: "blue" },
          { badge: "Step 2", title: "Encoder Forward Pass", input: "Token IDs", transform: "Runs 12–24 bidirectional transformer layers so every word reads its neighbors.", output: "Hidden matrix [T × d]", tone: "purple" },
          { badge: "Step 3", title: "Mean Pooling + L2 Norm", input: "[T × d]", transform: "Averages token vectors into ONE vector and divides by length (`‖v‖ = 1.0`) so Cosine = fast Dot Product!", output: "[0.04, -0.82, ..., 0.19]", tone: "green" },
        ],
      },
      {
        kind: "table",
        heading: "Which Embedding Model Should You Pick Today?",
        table: {
          title: "Production Embedding Comparison",
          headers: ["Model", "Dims", "Strength", "Watch Out For"],
          rows: [
            ["**OpenAI `text-embedding-3-small`**", "`1536` (Matryoshka → `512`)", "Dirt cheap, great default, zero GPU hosting", "Sends data to API (check compliance)"],
            ["**OpenAI `text-embedding-3-large`**", "`3072` (Matryoshka → `1024`)", "Top general English & multilingual accuracy", "2× RAM if un-truncated"],
            ["**Voyage-3 / Cohere Embed v4**", "`1024`", "Leading RAG / code / enterprise retrieval benchmarks", "Higher cost per million tokens"],
            ["**BGE-M3 / E5-large (Open Source)**", "`1024`", "Self-host inside VPC; BGE-M3 outputs dense+sparse!", "You manage GPU/ONNX serving"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "warn",
        title: "2 Silent Mistakes That Tank Retrieval Accuracy",
        body:
          "• **Forgetting Asymmetric Prefixes** — open models like `E5` and `BGE` expect `\"query: \"` on questions and `\"passage: \"` on chunks. Dropping prefixes silently costs 5–10% Recall!\n• **Changing Model Without Re-Indexing** — switching from `v2` to `v3` means re-embedding **every single chunk** in your Vector DB. Never mix old and new vectors!",
      },
      {
        kind: "prose",
        heading: "Matryoshka Embeddings (Cut Storage 3× Free!)",
        body:
          "Matryoshka-trained models pack the **most important meaning signals into the first 256–512 dimensions**. With `text-embedding-3-small`, passing `dimensions=512` cuts your Vector DB RAM and network cost by **67%** while keeping ~97% of retrieval accuracy!",
      },
    ],
    [
      "Always embed chunks AND user queries with the **exact same model version**.",
      "Normalize vectors to unit length (`‖v‖ = 1`) so Cosine Similarity simplifies to ultra-fast Dot Product.",
      "Use Matryoshka truncation (`512` or `1024` dims) to slash Vector DB RAM bills sharply.",
    ],
    {
      language: "python",
      code: `from openai import OpenAI
client = OpenAI()

# Matryoshka: 512 dims = 3x cheaper RAM than 1536 dims with ~97% recall!
resp = client.embeddings.create(
    model="text-embedding-3-small",
    input=["Birth fathers receive 6 weeks of paid paternity leave."],
    dimensions=512,
)
vec = resp.data[0].embedding  # len(vec) == 512`,
    },
    [
      { title: "Vector Databases Deep Dive", id: "ai-ml-vector-databases" },
      { title: "Chunking Strategies", id: "ai-ml-vector-chunking" },
    ]
  ),

  marketGuide(
    "ai-ml-document-parsing",
    "Document Ingestion & PDF Parsing (OCR, Tables, Layouts & Sync)",
    "Medium",
    "80% of 'bad RAG answers' actually come from messy PDF parsing — scrambled two-column text, flattened tables, and scanned images — long before chunking, embeddings, or the LLM ever see the data.",
    [
      {
        kind: "animator",
        id: "doc-parsing",
        caption: "Compare naive pypdf (scrambled garbage) against layout-aware Docling / LlamaParse Markdown output.",
      },
      {
        kind: "table",
        heading: "Choosing the Right PDF Parser for Your Corpus",
        table: {
          title: "PDF & Document Parsing Tools Compared",
          headers: ["Tool", "Handles Tables & Columns?", "Handles Scans / Charts?", "Cost / Speed"],
          rows: [
            ["**PyMuPDF (`fitz`)**", "Basic", "No (needs OCR)", "Free · Ultra-fast (clean digital PDFs)"],
            ["**Docling (IBM, OSS)**", "Excellent (Markdown tables)", "Yes (built-in OCR)", "Free · Self-host (strong OSS default!)"],
            ["**LlamaParse / Unstructured**", "Excellent", "Yes (VLM-assisted)", "API / paid · Best for ugly enterprise PDFs"],
            ["**Vision LLM (Gemini / GPT-4o)**", "Best on complex diagrams", "Reads handwriting & charts", "Slowest & priciest — use only on failed pages!"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "prod",
        title: "Incremental Sync Pattern (Don't Re-Embed 50,000 PDFs Every Night!)",
        body:
          "1. Compute `sha256(file_bytes)` when syncing S3 / Google Drive / Confluence.\n2. Skip unchanged hashes completely (`$0` embedding cost!).\n3. On updated files: parse → delete old `doc_id` vectors → upsert new chunks → log parser failures to a dead-letter queue for manual inspection.",
      },
    ],
    [
      "Always inspect **20 parsed chunks visually** before tuning chunk size, vector DBs, or prompts.",
      "Convert tables to clean **Markdown or HTML** with column headers repeated — never dump raw cell words.",
      "Track `sha256` content hashes so nightly syncs only re-embed changed documents.",
    ],
    {
      language: "python",
      code: `# Docling clean PDF -> Markdown (preserves headings + tables!)
from docling.document_converter import DocumentConverter

converter = DocumentConverter()
result = converter.convert("HR_Policy_2026.pdf")
clean_markdown = result.document.export_to_markdown()`,
    },
    [
      { title: "RAG Architecture End-to-End", id: "ai-ml-llms-rag-1" },
      { title: "Chunking Strategies", id: "ai-ml-vector-chunking" },
    ]
  ),

  marketGuide(
    "ai-ml-structured-outputs",
    "Structured Outputs: JSON Schema, Grammar Decoding & Pydantic Validation",
    "Easy",
    "Real software cannot parse fragile chat prose with regex. Structured Outputs force the LLM decoder via grammar masks (CFG / Strict JSON Mode) so every response strictly matches your typed Pydantic or Zod schema — zero missing commas, zero hallucinated enum values.",
    [
      {
        kind: "visual-steps",
        heading: "Why Naive 'Reply Only in JSON' Prompts Always Break in Production",
        steps: [
          { badge: "Broken", title: "Prompt-Only JSON", input: "Prompt: 'return JSON'", transform: "LLM wraps output in ```json fences, adds 'Sure! Here is it:', or invents an invalid enum value → `json.loads()` crashes at 2 AM!", tone: "red" },
          { badge: "Fixed", title: "Constrained Decoding (Strict Mode)", input: "Pydantic / JSON Schema", transform: "At EVERY token step, the serving engine sets logits of grammar-invalid tokens to `-∞` — making malformed JSON mathematically impossible!", output: "100% valid typed object", tone: "green" },
        ],
      },
      {
        kind: "code",
        heading: "Typed Extraction With Pydantic + OpenAI / Instructor Pattern",
        language: "python",
        code: `from typing import Literal
from pydantic import BaseModel, Field
from openai import OpenAI

class TicketTriage(BaseModel):
    severity: Literal["P0", "P1", "P2", "P3"]
    component: str = Field(description="Service name e.g. billing, auth")
    needs_human_approval: bool
    summary: str = Field(max_length=160)

client = OpenAI()
resp = client.beta.chat.completions.parse(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Checkout 500s for all EU cards!"}],
    response_format=TicketTriage,
)
ticket = resp.choices[0].message.parsed  # Guaranteed typed TicketTriage!`,
        caption: "Zero regex, zero `JSONDecodeError`, and safe enum routing straight into Jira/PagerDuty.",
      },
      {
        kind: "callout",
        tone: "warn",
        title: "Syntax Validity ≠ Factual Correctness!",
        body:
          "Grammar decoding guarantees valid JSON **shape**, NOT true business facts. Always validate semantics in application code (e.g., `order_id` actually exists in Postgres, `refund <= original_charge`).",
      },
    ],
    [
      "Always use **Structured Outputs / Strict Schema mode** instead of asking politely for JSON.",
      "Keep schemas flat and small — deeply nested optional fields degrade extraction accuracy.",
      "Validate business rules (DB existence, numeric bounds) in deterministic backend code after parsing.",
    ],
    {
      language: "python",
      code: `# Semantic guard after guaranteed JSON syntax
assert ticket.severity in {"P0", "P1", "P2", "P3"}
if ticket.severity == "P0":
    page_oncall(ticket.component, ticket.summary)`,
    },
    [
      { title: "Tool Calling (Function Calling)", id: "ai-ml-tool-calling" },
      { title: "AI Agent Core Architecture", id: "aiml-agent-core-architecture" },
    ]
  ),

  marketGuide(
    "ai-ml-graphrag-agentic-rag",
    "Standard RAG vs Agentic RAG vs GraphRAG (Which One Actually Wins?)",
    "Hard",
    "Single-shot RAG nails 'What is our paternity leave?' — yet fails miserably on multi-hop questions like 'Which contracts expire next quarter AND cite Vendor X?'. Agentic RAG loops iteratively with search tools; GraphRAG traverses entity relationships.",
    [
      {
        kind: "schematic",
        spec: SCHEMATICS.agenticRag,
        caption: "Agentic RAG loops across Vector DB + SQL + Web until every part of a multi-hop question is answered.",
      },
      {
        kind: "schematic",
        spec: SCHEMATICS.graphRag,
        caption: "GraphRAG traverses entities and relationships offline + online — ideal when connections span hundreds of documents.",
      },
      {
        kind: "table",
        heading: "Side-by-Side: Pick the Simplest Retrieval Pattern That Answers Your Questions",
        table: {
          title: "RAG Architecture Selection Matrix",
          headers: ["Pattern", "How It Works", "Latency / Cost", "When It Actually Shines"],
          rows: [
            ["**Standard Hybrid RAG**", "1 search (BM25 + Dense + Rerank) → LLM", "`~0.5–1s` · `$`", "**80% of apps!** FAQs, HR docs, runbooks, support"],
            ["**Agentic RAG**", "Agent rewrites query, searches SQL + Vector + Web across 2–4 loops, verifies gaps", "`~2–8s` · `$$$`", "Deep research, codebases, multi-doc comparisons"],
            ["**GraphRAG (Neo4j / KG)**", "Extracts entities + edges (`Company → owns → Subsidiary`), traverses global summaries", "`~2–6s` · `$$$$` ingestion", "Legal discovery, fraud rings, supply-chain links"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "warn",
        title: "Don't Build GraphRAG Just Because It Sounds Cool",
        body:
          "Entity extraction across 100,000 PDFs burns massive LLM token bills and produces noisy duplicate nodes (`'AWS'` vs `'Amazon Web Services'`). Exhaust **good PDF parsing + Hybrid Search + Reranking + Agentic Query Rewriting** first!",
      },
      {
        kind: "visual-steps",
        heading: "How Agentic RAG Answers a Multi-Hop Question",
        steps: [
          { badge: "Hop 1", title: "Decompose Question", input: "\"Compare Q3 churn in our SLA docs vs Zendesk\"", transform: "Agent splits into 2 independent sub-queries: SLA target (Vector DB) + actual churn (SQL tool).", tone: "blue" },
          { badge: "Hop 2", title: "Parallel Tool Calls", transform: "Runs `vector_search('enterprise SLA churn')` AND `run_sql('SELECT ... FROM tickets')` in parallel!", tone: "purple" },
          { badge: "Hop 3", title: "Gap Check & Re-Query", transform: "Sees EU data missing → fires 1 targeted follow-up search before synthesizing a cited side-by-side table.", tone: "green" },
        ],
      },
    ],
    [
      "Use **Standard Hybrid RAG + Rerank** for 80% of production products — fastest and cheapest.",
      "Upgrade to **Agentic RAG** when questions span multiple tools (SQL + Docs + APIs) or need query reformulation.",
      "Only pay for **GraphRAG** when explicit multi-hop entity relationships drive core business answers.",
    ],
    {
      language: "python",
      code: `# Minimal Agentic RAG router pattern
def answer(query: str):
    docs = hybrid_search(query)
    if judge_needs_more_info(query, docs):
        better_q = rewrite_query(query, docs)
        docs += hybrid_search(better_q)
    return generate_with_citations(query, docs)`,
    },
    [
      { title: "RAG Architecture End-to-End", id: "ai-ml-llms-rag-1" },
      { title: "LangGraph in Production", id: "ai-ml-langgraph-deepdive" },
    ]
  ),

  marketGuide(
    "ai-ml-langgraph-deepdive",
    "LangGraph in Production: State, Reducers, Cycles, Checkpoints & HITL",
    "Medium",
    "LangGraph models AI agents as explicit stateful graphs — Python nodes mutate a shared TypedDict state, conditional edges loop or route safely, PostgresSaver persists every step for crash recovery, and interrupt() pauses seamlessly for human approvals.",
    [
      {
        kind: "animator",
        id: "langgraph-state",
        caption: "Watch the real Postgres checkpoint snapshot mutate node by node as the verifier catches a SQL bug and retries.",
      },
      {
        kind: "prose",
        heading: "4 Core Concepts You Use Every Day in LangGraph",
        body:
          "• **State (`TypedDict`)** — single source of truth passed between every node (messages, retries, retrieved docs, approval flag).\n• **Reducers (`add_messages`)** — tells LangGraph to **append** new messages rather than overwriting history.\n• **Conditional Edges** — deterministic Python routing (`if state['verified']: return END else: return 'fix_sql'`).\n• **Checkpointer (`PostgresSaver`)** — saves state after every node keyed by `thread_id`, enabling **crash recovery, multi-day HITL pause, and time-travel debugging**!",
      },
      {
        kind: "code",
        heading: "Minimal Production LangGraph Skeleton (With Loop Cap & HITL)",
        language: "python",
        code: `from typing import TypedDict, Annotated
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langgraph.types import interrupt

class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    sql: str
    verified: bool
    retries: int

def verify_sql(state: AgentState):
    ok = "WHERE" in state["sql"].upper() and "DROP" not in state["sql"].upper()
    return {"verified": ok, "retries": state["retries"] + (0 if ok else 1)}

def route(state: AgentState):
    if state["verified"] or state["retries"] >= 2:
        return "approval"
    return "write_sql"

def human_approval(state: AgentState):
    decision = interrupt({"sql_to_run": state["sql"]})  # Saves checkpoint & stops free!
    return {"verified": decision == "approve"}

g = StateGraph(AgentState)
g.add_node("write_sql", write_sql_node)
g.add_node("verify_sql", verify_sql)
g.add_node("approval", human_approval)
g.set_entry_point("write_sql")
g.add_edge("write_sql", "verify_sql")
g.add_conditional_edges("verify_sql", route, {"write_sql": "write_sql", "approval": "approval"})
g.add_edge("approval", END)
app = g.compile(checkpointer=postgres_checkpointer)`,
      },
    ],
    [
      "Use LangGraph when you need **cycles, Postgres durability, streaming events, or long-lived human approvals**.",
      "Always pair every retry edge with a hard **`retries < MAX`** cap — never allow infinite LLM loops!",
      "Keep node functions small, testable, and pure wherever possible.",
    ],
    {
      language: "python",
      code: `# Resume paused HITL thread days later using the same thread_id!
from langgraph.types import Command
app.invoke(Command(resume="approve"), config={"configurable": {"thread_id": "t_91"}})`,
    },
    [
      { title: "Agentic Frameworks Compared", id: "aiml-agent-frameworks" },
      { title: "Human-in-the-Loop Approvals", id: "ai-ml-hitl" },
    ]
  ),

  marketGuide(
    "ai-ml-agent-memory-production",
    "Production Agent Memory Stack: Redis, Postgres/pgvector, Mem0 & Zep",
    "Medium",
    "An agent with only raw chat history forgets everything on restart and drowns in tokens by turn 20. Production memory splits into fast session windows (Redis), durable structured profiles (Postgres), and searchable semantic facts (pgvector / Mem0 / Zep).",
    [
      {
        kind: "table",
        heading: "Map Each Memory Type to Real Infrastructure (No Magic!)",
        table: {
          title: "Production Agent Memory Architecture",
          headers: ["Memory Type", "Example Stored", "Real DB / Tool", "TTL / Compaction"],
          rows: [
            ["**Working / Short-Term**", "Last 6 turns + active tool scratchpad", "**Redis** / LangGraph state", "Summarize older turns into 1 digest"],
            ["**User Preferences**", "`\"prefers concise Python, UTC times\"`", "**Postgres** JSONB keyed by `user_id`", "Upsert on conflict; user-editable"],
            ["**Episodic (Past Runs)**", "`\"PR #390 failed due to flaky Redis mock\"`", "**pgvector / Qdrant / Zep**", "Decay old runs; top-3 recall by similarity"],
            ["**Procedural / Rules**", "Repo coding guide, runbooks, tool recipes", "**Git / Markdown (`AGENTS.md`, skills)**", "Version-controlled & PR-reviewed"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "warn",
        title: "Privacy & Multi-Tenant Leakage Rule",
        body:
          "Never write raw user memory globally! **Every read AND write** must scope by `(tenant_id, user_id)` — and expose a **\"Forget / Delete Memory\"** endpoint for GDPR compliance.",
      },
    ],
    [
      "Don't build custom memory frameworks first — **Postgres + pgvector + sliding summary window** covers 90% of apps.",
      "Separate **hard rules** (versioned prompts) from **learned user facts** (mutable DB records).",
      "Always namespace memory strictly by `(tenant_id, user_id)`.",
    ],
    {
      language: "python",
      code: `# Compact older messages before hitting token bloat
def build_context(thread_id: str, user_id: str, latest_msg: str):
    prefs = db.get_user_prefs(user_id)
    summary, recent = redis_mem.get_summary_and_last_k(thread_id, k=6)
    episodes = pgvector.search_memories(user_id=user_id, query=latest_msg, k=3)
    return {"prefs": prefs, "episodes": episodes, "summary": summary, "messages": recent}`,
    },
    [
      { title: "Long-Term Agent Memory", id: "ai-ml-long-term-memory" },
      { title: "Short-Term Working Memory", id: "ai-ml-short-term-memory" },
    ]
  ),

  marketGuide(
    "ai-ml-prompt-eval-observability-tools",
    "Today's AI Engineering Stack: LangSmith, Langfuse, Promptfoo, Ragas & OTel",
    "Easy",
    "Prompt engineering without tracing and automated evals is guesswork. These five tools form the standard production workbench teams install to inspect agent steps, catch regressions in CI, track token spend, and audit hallucinations.",
    [
      {
        kind: "table",
        heading: "What Each Tool Actually Solves (And Which One To Pick)",
        table: {
          title: "Production AI Observability & Eval Toolbox",
          headers: ["Tool", "Core Job", "Self-Host?", "Best Moment To Adopt"],
          rows: [
            ["**Langfuse**", "Open-source tracing, prompt versioning, cost/latency dashboards, scores", "Yes (MIT!)", "Best default OSS observability for ANY LLM app"],
            ["**LangSmith**", "Deep LangChain/LangGraph traces, datasets & online eval queues", "Enterprise", "Already using LangGraph heavily"],
            ["**Promptfoo**", "Fast CLI/CI prompt & model regression testing + red-teaming", "Yes (CLI)", "Every PR diff comparing GPT vs Claude vs Gemini!"],
            ["**Ragas**", "RAG-specific metrics (Faithfulness, Context Recall/Precision)", "Yes (Python)", "Benchmarking chunking / reranker / embedding upgrades"],
            ["**OpenTelemetry (GenAI)**", "Vendor-neutral spans exporting to Datadog, Grafana, Honeycomb", "Yes", "Enterprise teams with existing APM stack"],
          ],
        },
      },
      {
        kind: "callout",
        tone: "insight",
        title: "Minimum Viable Observability (Takes 20 Minutes to Ship!)",
        body:
          "Log **every** LLM/tool span with: `trace_id`, `user_id`, `model`, `prompt_version`, `input_tokens`, `output_tokens`, `latency_ms`, `cost_usd`, `retrieved_doc_ids`, and `thumbs_up_down`. When a user complains *'the bot lied!'*, you open one trace URL and spot the exact bad chunk in 10 seconds.",
      },
    ],
    [
      "Pair **Langfuse** (or LangSmith) for live production traces + **Promptfoo/Ragas** in CI for regression gates.",
      "Always stamp `prompt_version` & `model_id` on every trace so you can bisect quality drops instantly.",
      "Wire user thumbs-up/thumbs-down feedback directly into your golden eval dataset.",
    ],
    {
      language: "yaml",
      code: `# promptfooconfig.yaml — run in GitHub Actions on every PR!
prompts: ["prompts/support_v2.txt"]
providers: ["openai:gpt-4o-mini", "anthropic:claude-3-5-haiku"]
tests:
  - vars: { query: "EU refund window?" }
    assert:
      - type: contains
        value: "30 days"
      - type: llm-rubric
        value: "Does not invent unverified policies"`,
    },
    [
      { title: "RAG Evaluation", id: "ai-ml-rag-evals" },
      { title: "OpenTelemetry GenAI Tracing", id: "ai-ml-observability-otel" },
    ]
  ),

  marketGuide(
    "ai-ml-voice-multimodal-agents",
    "Voice & Multimodal AI Agents in Production (Sub-500ms WebRTC)",
    "Hard",
    "Human conversation tolerates ~300–500ms pauses. Chaining slow REST STT → LLM → TTS hits 2.5 seconds and feels robotic. Production voice agents stream over WebRTC with Voice Activity Detection (VAD), instant barge-in cancellation, and end-to-end audio models.",
    [
      {
        kind: "visual-steps",
        heading: "Two Production Architectures (Real Latency Budgets)",
        steps: [
          { badge: "Cascaded", title: "Streaming STT → Fast LLM → Streaming TTS", input: "WebRTC Audio", transform: "Deepgram (~150ms) → GPT-4o-mini/Haiku TTFT (~220ms) → Cartesia/ElevenLabs first byte (~130ms). **Total ≈ 500–750ms.**", output: "Full control & cheap tool calls!", tone: "blue" },
          { badge: "Native S2S", title: "Speech-to-Speech (Gemini Live / GPT-4o Realtime)", input: "Direct Audio PCM", transform: "Single multimodal model understands tone, laughter & pauses natively in **~280–400ms** — higher per-minute cost!", output: "Ultra-natural voice feel", tone: "green" },
          { badge: "Critical UX", title: "Barge-In & Interruption Handling", transform: "The millisecond VAD detects the user speaking mid-reply, **cancel TTS playback + abort LLM stream + truncate un-spoken assistant text** from history!", tone: "amber" },
        ],
      },
    ],
    [
      "Always use **WebRTC** (via LiveKit / Pipecat) instead of HTTP uploads for bidirectional voice.",
      "Pick **Cascaded** for predictable compliance/tool routing; pick **Native Speech-to-Speech** for ultra-natural emotion and lowest latency.",
      "Test **barge-in interruption** aggressively — nothing breaks voice UX faster than a bot talking over the user.",
    ],
    {
      language: "python",
      code: `# LiveKit Agents style latency-safe voice hook
async def on_user_started_speaking(session):
    await session.tts.stop_playback()     # Instant barge-in silence
    session.llm_stream.cancel()           # Stop paying for wasted tokens!`,
    },
    [
      { title: "Real-Time Voice AI Case Study", id: "ai-ml-voice-realtime" },
      { title: "Streaming Agent UX", id: "ai-ml-agent-streaming" },
    ]
  ),

  marketGuide(
    "ai-ml-enterprise-agent-playbook",
    "POC → Production Agent Checklist (What Hiring Managers Actually Test)",
    "Medium",
    "Building a cool agent demo takes one weekend; shipping one safely to 10,000 employees takes auth, sandboxing, loop caps, fallback models, eval gates, audit logs, and graceful human handoff. This is the exact checklist senior AI engineers review before launch.",
    [
      {
        kind: "visual-steps",
        heading: "7 Production Gates Between Weekend Demo & Enterprise Launch",
        steps: [
          { badge: "Gate 1", title: "Identity & Least Privilege", transform: "Pass user **OBO OAuth JWT** to tools/Vector DB — never give an agent a god-mode service account key!", tone: "red" },
          { badge: "Gate 2", title: "Hard Budgets & Loop Caps", transform: "Enforce `max_steps=8`, `max_usd_per_run=0.25`, and tool call timeouts (`10s`) with circuit breakers.", tone: "amber" },
          { badge: "Gate 3", title: "Sandboxed Execution", transform: "Any generated code or bash runs inside **Firecracker / E2B / gVisor**, zero internal VPC access!", tone: "purple" },
          { badge: "Gate 4", title: "HITL & Idempotency", transform: "High-risk writes (refunds, deletes, emails) pause via durable checkpoint + execute with `Idempotency-Key`.", tone: "amber" },
          { badge: "Gate 5", title: "Prompt Injection Defense", transform: "Wrap retrieved docs/tool JSON in untrusted delimiters; validate tool args deterministically before execution.", tone: "red" },
          { badge: "Gate 6", title: "Model Fallback & Prompt Cache", transform: "Route simple tasks to Haiku/4o-mini, hard steps to Sonnet/GPT-4o, with automatic cross-provider failover on HTTP 429/529.", tone: "blue" },
          { badge: "Gate 7", title: "Traces, Evals & Shadow Rollout", transform: "Trace every step in Langfuse/OTel, gate PRs via golden evals, and launch in **shadow/read-only mode** before enabling writes!", tone: "green" },
        ],
      },
    ],
    [
      "Security, cost caps, and rollback matter **more** than shaving 2% off an academic benchmark.",
      "Always launch agent actions in **draft / human-approve mode** first, then automate only the safest workflows once eval metrics hit >95%.",
      "Design every side-effecting tool to be **idempotent** so network retries never double-charge or spam Slack.",
    ],
    {
      language: "python",
      code: `MAX_STEPS = 8
MAX_COST_USD = 0.25

for step in range(MAX_STEPS):
    if run.total_cost_usd >= MAX_COST_USD:
        return escalate_to_human("Budget exceeded", run.trace_id)
    action = llm_plan_with_fallback(run.state)
    if policy.requires_approval(action):
        return pause_for_hitl(run.thread_id, action)
    run.record(execute_idempotent(action, key=f"{run.id}:{step}"))`,
    },
    [
      { title: "End-to-End Coding Assistant", id: "aiml-agent-end-to-end-app" },
      { title: "AI Engineering Stack", id: "ai-ml-prompt-eval-observability-tools" },
      { title: "Guardrails & Safety", id: "ai-ml-guardrails-safety" },
    ]
  ),
];
