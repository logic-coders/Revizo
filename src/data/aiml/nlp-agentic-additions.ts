import { ComparisonTable, Question } from "@/types";

function extraConcept(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  data: {
    quickAnswer: string;
    mentalModel: string;
    whyItExists: string;
    whatItIs: string;
    internalWorking: string;
    code: string;
    codeLang?: string;
    codeExp: string;
    comparisonTable: ComparisonTable;
    tradeoffs: string;
    usedInProduction: string;
    takeaways: string[];
    followUps?: { question: string; answer: string }[];
    related: { title: string; id: string }[];
  }
): Question {
  return {
    id,
    question: title,
    difficulty,
    frequency: 5,
    lastVerified: "2026-12-24",
    questionType: "Concept",
    answer: {
      quickAnswer: data.quickAnswer,
      mentalModel: data.mentalModel,
      whyItExists: data.whyItExists,
      whatItIs: data.whatItIs,
      internalWorking: data.internalWorking,
      codeDemo: {
        language: data.codeLang || "python",
        code: data.code,
        explanation: data.codeExp,
      },
      comparisonTable: data.comparisonTable,
      tradeoffs: data.tradeoffs,
      usedInProduction: data.usedInProduction,
      importantTakeaways: data.takeaways,
      followUpQuestions: data.followUps,
      relatedTopics: data.related,
    },
  };
}

/**
 * NLP Foundations (2) + Agentic AI Core Architecture, Frameworks & End-to-End Blueprint (3).
 */
export const aimlNlpAgenticAdditions: Question[] = [
  extraConcept(
    "aiml-nlp-preprocessing-tfidf-w2v",
    "NLP Foundations: Text Processing, N-Grams, Bag-of-Words, TF-IDF & Word2Vec",
    "Easy",
    {
      quickAnswer:
        "Before Transformers, NLP turned text into numbers via **sparse word counts (`BoW`, `N-Grams`, `TF-IDF`)** and **static dense vectors (`Word2Vec` / `GloVe`)**. Understanding these explains *why* modern RAG still pairs **BM25 (TF-IDF evolution)** with contextual Transformer embeddings for unbeatable recall!",
      mentalModel:
        "`TF-IDF` is a **smart keyword highlighter** (rare distinctive words score high; `'the'` scores ~0). `Word2Vec` puts **words with similar neighbors near each other** (`king - man + woman ≈ queen`).",
      whyItExists:
        "• Neural models cannot read strings directly — text must become numerical indices/vectors.\n• Dense embeddings miss exact IDs/error codes (`ERR_4092`); classical sparse TF-IDF/BM25 catches them instantly in `<5ms` on CPU!",
      whatItIs:
        "**Classical NLP Progression:**\n1. **Preprocessing:** Normalization/lowercasing, tokenization, stopwords (keep `'not'` for sentiment!), stemming (`running → run` crudely) vs lemmatization (`better → good` via dictionary).\n2. **Bag-of-Words & N-Grams:** Counts word frequencies (loses order; bigrams like `'not good'` restore local order at the cost of huge sparse vocab).\n3. **TF-IDF:** `TF(t,d) × log(N / DF(t))` — boosts rare document-specific terms while suppressing common filler words.\n4. **Word2Vec (Skip-Gram / CBOW):** Trains a tiny 2-layer net to predict surrounding context words using **negative sampling** (`5–20` random words instead of full-vocab softmax!).",
      internalWorking:
        "$$\\text{TF-IDF}(t, d) = \\text{tf}(t, d) \\cdot \\log\\frac{1 + N}{1 + \\text{df}(t)} + 1, \\quad P(w_c \\mid w_t) = \\frac{e^{\\mathbf{u}_c^\\top \\mathbf{v}_t}}{\\sum_{w \\in V} e^{\\mathbf{u}_w^\\top \\mathbf{v}_t}}$$\n**Why Static Embeddings (Word2Vec/GloVe) Gave Way to Transformers:** `Word2Vec` assigns **one single fixed vector to `'bank'`** whether you mean *river bank* or *Chase bank*. Transformers compute **context-dependent vectors** dynamically via self-attention!",
      code: `from sklearn.feature_extraction.text import TfidfVectorizer

docs = ["error ERR_4092 timeout db", "how to reset password", "db connection pool exhausted"]
vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
X = vec.fit_transform(docs)  # sparse CSR matrix — tiny RAM!
# Query "ERR_4092" hits doc 0 with precision that dense vectors can miss!`,
      codeExp:
        "`sublinear_tf=True` applies `1 + log(tf)` dampening (same intuition as BM25!) so repeating one keyword 50 times doesn't dominate ranking.",
      comparisonTable: {
        title: "Text Representation Evolution",
        headers: ["Method", "Dense/Sparse", "Polysemy (`bank`)?", "Still Used In 2026?"],
        rows: [
          ["BoW / N-Grams", "Sparse (high-D)", "No", "Ultra-fast spam/regex baselines"],
          ["TF-IDF / BM25", "Sparse (inverted)", "No", "**Yes — Hybrid RAG!**"],
          ["Word2Vec / GloVe", "Dense static (300d)", "No", "Cold-start item/ID embeddings"],
          ["Transformer Embeddings", "Dense contextual", "**Yes**", "Core semantic search & RAG"],
        ],
      },
      tradeoffs:
        "TF-IDF pipelines require zero GPUs and explain exactly which term matched, yet fail completely on synonyms (`'automobile'` vs `'car'`). Pair **BM25 + Dense** cleanly via RRF in production!",
      usedInProduction:
        "Elasticsearch/OpenSearch BM25 retrieval, lightweight sentiment/routing baselines, and exact-SKU/error-code search.",
      takeaways: [
        "Never blindly remove negation stopwords (`'not'`, `'no'`) in sentiment/policy tasks.",
        "TF-IDF/BM25 still wins on exact rare tokens (`ERR_4092`, SKUs, acronyms).",
        "Static Word2Vec fails on polysemy — contextual Transformers solved that.",
      ],
      related: [
        { title: "TF-IDF vs BM25 Lexical Math", id: "ai-ml-phase2-4" },
        { title: "Self-Attention & Transformer Internals", id: "ai-ml-self-attention" },
      ],
    }
  ),

  extraConcept(
    "aiml-nlp-language-modeling",
    "Language Modeling: Chain Rule, Perplexity & Decoding Strategies",
    "Medium",
    {
      quickAnswer:
        "A **Language Model** assigns probability to token sequences using the **autoregressive chain rule**: `P(w₁..wₙ) = Π P(wᵢ | w₁..wᵢ₋₁)`. We measure model fit with **Perplexity (`exp(cross-entropy)`)** — lower means less 'surprised' — and pick actual tokens at inference via **Greedy, Beam, Temperature, Top-K, or Top-P (Nucleus) decoding**.",
      mentalModel:
        "**Perplexity = 10** means at every word, the model is roughly as uncertain as picking uniformly among **10 plausible next words**. Lowering temperature sharpens that bet; raising it flattens the odds.",
      whyItExists:
        "• Training produces a probability distribution over `~100K` vocabulary tokens — **decoding decides how creative vs deterministic your output feels**!\n• Bad decoding settings cause repetitive loops (pure greedy) or gibberish hallucinations (high temp without top-p cutoff).",
      whatItIs:
        "**Decoding Strategies:**\n• **Greedy (`T=0`):** Always picks `argmax`. Fast, deterministic (best for SQL/JSON/code extraction), prone to boring loops in long prose.\n• **Beam Search (`B=4`):** Tracks top-`B` sequence prefixes by cumulative log-prob. Strong for constrained translation; bland for open chat.\n• **Temperature `T`:** Divides logits `z_i / T` before Softmax (`T < 1` sharper; `T > 1` flatter).\n• **Top-K:** Samples only from `K` highest-probability tokens (fixed cutoff).\n• **Top-P (Nucleus):** Samples from the **smallest dynamic set summing to probability `P`** (e.g., `0.9`) — widens when uncertain, narrows when obvious!",
      internalWorking:
        "$$\\text{PPL}(W) = \\exp\\!\\left(-\\frac{1}{N}\\sum_{i=1}^{N} \\log P(w_i \\mid w_{<i})\\right), \\quad p_i(T) = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}$$\n1. **Why Combine `Temperature` + `Top-P`:** `T=0.7, top_p=0.9` prevents sampling tiny `0.0001` garbage-tail tokens while keeping phrasing natural.\n2. **Perplexity Warning:** Comparing PPL across models with **different tokenizers** is invalid (character vs BPE changes `N`!) — always compare bits-per-byte (`BPB`) or task evals!",
      code: `import numpy as np

def sample_next_token(logits, temperature=0.8, top_p=0.9):
    scaled = logits / max(temperature, 1e-6)
    probs = np.exp(scaled - np.max(scaled))
    probs /= probs.sum()
    order = np.argsort(probs)[::-1]
    cum = np.cumsum(probs[order])
    keep = order[: np.searchsorted(cum, top_p) + 1]  # smallest nucleus >= top_p
    p_sub = probs[keep] / probs[keep].sum()
    return int(np.random.choice(keep, p=p_sub))`,
      codeExp:
        "Dynamic nucleus sampling adapts candidate count automatically: 1 token when confident (`'Paris'`), 15 tokens when creative.",
      comparisonTable: {
        title: "Decoding Strategy Cheat Sheet",
        headers: ["Strategy", "Typical Settings", "Best Task"],
        rows: [
          ["Greedy / `T=0`", "`temperature=0`", "JSON, SQL, classification, RAG citations"],
          ["Beam Search", "`num_beams=4`", "Machine translation, ASR transcripts"],
          ["Low-Temp Nucleus", "`T=0.2–0.5, top_p=0.9`", "Code generation, technical Q&A"],
          ["Creative Nucleus", "`T=0.8–1.0, top_p=0.95`", "Brainstorming, storytelling"],
        ],
      },
      tradeoffs:
        "Lower temperature reduces randomness — **NOT factual hallucinations**! Even at `T=0`, a model confidently repeats wrong facts if grounding context is missing (use RAG + citations + evals).",
      usedInProduction:
        "Every LLM API call, structured JSON decoding, translation engines, and speculative decoding verifiers.",
      takeaways: [
        "Perplexity = `exp(avg cross-entropy)` = effective branching factor of uncertainty.",
        "Use `T=0` for deterministic extraction/SQL; `top_p=0.9` cuts gibberish tail tokens.",
        "Never compare perplexity across models with different tokenizers.",
      ],
      related: [
        { title: "BPE Tokenization & Generation", id: "ai-ml-llm-generation" },
        { title: "Cross-Entropy & KL Divergence", id: "ai-ml-kl-cross-entropy" },
      ],
    }
  ),

  // =========================================================================
  // AGENTIC AI CORE ARCHITECTURE, FRAMEWORKS & END-TO-END APP
  // =========================================================================
  extraConcept(
    "aiml-agent-core-architecture",
    "AI Agent Core Architecture: Perception, Reasoning, Action & Stopping Conditions",
    "Medium",
    {
      quickAnswer:
        "An **AI Agent** wraps an LLM inside a **bounded control loop**: **Observe (input + state) → Plan/Reason → Act (tool call) → Verify Result → Loop or Stop**. Unlike a single LLM call (one-shot) or a fixed workflow (developer-hardcoded branches), the **model dynamically decides the next action** until a goal or safety budget is reached.",
      mentalModel:
        "A **plain LLM** is an oracle behind glass (answers once). A **Workflow** is a train on fixed steel tracks. An **Agent** is a driver using a GPS (**planner**), hands/steering (**tools**), dashboard (**memory/state**), and **brakes (max-steps & guardrails)**.",
      whyItExists:
        "• Complex tasks (debugging CI failures, researching 5 docs, issuing refunds across APIs) cannot be solved in 1 shot — next steps depend on what the *previous* tool actually returned.\n• Without explicit **loop anatomy and stopping caps**, autonomous agents loop forever, burn thousands in tokens, or take destructive actions!",
      whatItIs:
        "**The 6 Core Components of Every Production Agent:**\n1. **Perception / Input Layer:** User request, triggers (webhook/email), files, and retrieved context.\n2. **Brain / LLM Policy:** Chooses *either* a final answer *or* structured tool invocation(s).\n3. **Memory & State:** Short-term conversation scratchpad + durable checkpointed state + long-term episodic/semantic stores.\n4. **Tools / Action Space (ACIs):** Narrow, typed, idempotent functions (`search_docs`, `run_sql`, `create_ticket`) with crisp schemas & error messages.\n5. **Verification / Reflection:** External checks (unit tests, compiler, JSON validator, DB constraint) — never trust pure self-critique!\n6. **Budget & Stopping Guards:** Hard `max_steps`, `max_tokens`, `max_wall_clock_sec`, loop-detection hash, and HITL escalation trigger.",
      internalWorking:
        "1. Maintain immutable typed `AgentState` (`messages`, `step_count`, `token_spend`, `artifacts`, `last_tool_hashes`).\n2. Each iteration checks guards **before** calling the LLM (`step_count < max_steps` and `spend < budget`).\n3. On tool call: validate JSON schema → check RBAC/HITL risk tier → execute with timeout + retry → append structured observation (truncated if huge so context never blows up!).\n4. Stop cleanly when model emits final response **OR** escalate gracefully to human with partial state checkpoint if guards trip.",
      code: `def run_agent(goal: str, tools: dict, max_steps: int = 8, max_usd: float = 0.25):
    state = {"messages": [{"role": "user", "content": goal}], "spend": 0.0, "seen": set()}
    for step in range(max_steps):
        if state["spend"] >= max_usd:
            return {"status": "BUDGET_STOP", "partial": state["messages"][-1]}
        resp = call_llm(state["messages"], schemas=tools.keys())
        state["spend"] += resp.cost_usd
        if not resp.tool_call:
            return {"status": "DONE", "answer": resp.text}
        sig = (resp.tool_call.name, str(resp.tool_call.args))
        if sig in state["seen"]:
            return {"status": "LOOP_DETECTED", "escalate": True}  # hard stop!
        state["seen"].add(sig)
        obs = execute_safe(tools[resp.tool_call.name], resp.tool_call.args)
        state["messages"].append({"role": "tool", "content": truncate(obs, 4000)})
    return {"status": "MAX_STEPS_EXCEEDED", "escalate": True}`,
      codeExp:
        "Notice 4 non-negotiable production guards: `max_steps`, `max_usd`, duplicate-call `LOOP_DETECTED`, and observation truncation.",
      comparisonTable: {
        title: "Single LLM vs Workflow vs Autonomous Agent",
        headers: ["Pattern", "Control Flow", "Latency/Cost", "Best Use"],
        rows: [
          ["Single LLM Call", "1 step, no tools", "Lowest / predictable", "Summarize, classify, extract"],
          ["Deterministic Workflow", "Hardcoded DAG/router", "Low / bounded", "Invoice OCR, standard RAG QA"],
          ["Autonomous Agent Loop", "LLM chooses next tool", "Higher / variable", "Coding fixes, open-ended research"],
        ],
      },
      tradeoffs:
        "Agent loops amplify compounding error: at `90%` accuracy per step, a 10-step loop succeeds only **`0.9¹⁰ = 35%`** of the time! Always default to the **simplest deterministic workflow** that works, adding agentic loops strictly where dynamic branching earns its cost.",
      usedInProduction:
        "Coding assistants (SWE/IDE agents), SRE incident triage bots, deep-research pipelines, and customer-ops copilots.",
      takeaways: [
        "Always check **`Single LLM → Deterministic Workflow → Bounded Agent`** in that order.",
        "Every loop needs `max_steps`, `max_usd`, duplicate-call detection, and external verification.",
        "Errors compound geometrically (`0.9¹⁰ = 35%`) — minimize unnecessary hops.",
      ],
      related: [
        { title: "Workflows vs Agents", id: "ai-ml-workflows-vs-agents" },
        { title: "Agentic Frameworks Compared", id: "aiml-agent-frameworks" },
      ],
    }
  ),

  extraConcept(
    "aiml-agent-frameworks",
    "Agentic Frameworks Compared: LangChain vs LangGraph vs CrewAI vs AutoGen (vs Raw Python)",
    "Medium",
    {
      quickAnswer:
        "Never pick an agent framework by hype — pick by how much control you need:\n• **Raw Python + SDK:** Clearest code and fewest hidden bugs (best for 1–3 steps).\n• **LangGraph:** Explicit cyclic **state graphs, durable checkpoints, and HITL pauses** (top choice for production).\n• **CrewAI:** Easy role-based team setup for fast prototypes.\n• **AutoGen:** Event-driven multi-agent chat / actor runtime.\n• **LangChain:** Broad connector library — avoid deeply nested chains for core control logic.",
      mentalModel:
        "Think of frameworks like backend tools: **Raw Python** = plain HTTP handler, **LangGraph** = Temporal/Airflow-style state machine, **CrewAI** = opinionated Rails scaffold for multi-role teams, **AutoGen** = message-passing actor bus.",
      whyItExists:
        "• Heavy abstraction layers hide exact prompts, token counts, retry loops, and exceptions — making production debugging brutal!\n• Understanding **the underlying primitives first** (state reducers, checkpointing, tool schemas, routing) lets you evaluate any framework objectively — and swap it cleanly in 2027.",
      whatItIs:
        "**Core Architectural Differences (Concepts Before Brands):**\n1. **Raw Python + Official Provider SDK:** Direct `while` loop, crystal-clear prompts, zero hidden retries, easiest unit testing.\n2. **LangChain:** Giant library of connectors/loaders/prompts. Handy for fast prototypes; criticized for abstraction churn & opaque debugging inside deeply nested chains.\n3. **LangGraph:** Explicit **typed `State` + Nodes + Conditional Edges (Cycles)** with **built-in persistence/checkpointing, time-travel replay, and `interrupt()` HITL pauses**.\n4. **CrewAI:** Declarative `Agent(role, goal, backstory)` + `Task` orchestration. Fast for content/research prototypes; less deterministic under strict SLAs.\n5. **AutoGen:** Asynchronous multi-agent **event/actor messaging** (good for code-exec loops & conversational research teams).",
      internalWorking:
        "Evaluate every framework against **5 Production Questions** before adopting:\n1. Can I **inspect the exact raw prompt & JSON tool payload** sent to the LLM?\n2. Does it support **durable checkpointing & resume after pod crash** (e.g., Postgres checkpointer)?\n3. Can it **pause cleanly for Human-in-the-Loop approval** for 2 hours without holding a thread/socket?\n4. Does it emit clean **OpenTelemetry spans** per node/tool/token?\n5. What happens when a tool times out — do *I* control retry/backoff & idempotency?",
      code: `# Minimal LangGraph-style cyclic state machine (transparent & durable!)
# graph.add_node("plan", planner_node)
# graph.add_node("tools", tool_executor_node)
# graph.add_node("human_review", interrupt_for_approval)
# graph.add_conditional_edges("plan", route_by_risk, {
#     "safe_tool": "tools",
#     "high_risk": "human_review",
#     "finish": END,
# })
# app = graph.compile(checkpointer=PostgresSaver(pool))  # crash-safe resume!`,
      codeExp:
        "Explicit state graphs give deterministic routing, durable Postgres checkpointing, and thread-free HITL pauses without hiding prompts.",
      comparisonTable: {
        title: "Agentic Frameworks — Production Decision Matrix",
        headers: ["Option", "Abstraction", "Durable State / HITL", "Best Production Fit"],
        rows: [
          ["Raw Python + SDK", "Zero (full control)", "Roll your own DB state", "Simple 1–3 step workflows & tight SLAs"],
          ["LangGraph", "Cyclic state graph", "**Native Postgres + `interrupt()`**", "Complex production agents & HITL"],
          ["CrewAI", "Role/Task teams", "Basic / improving", "Fast research/content POCs"],
          ["AutoGen", "Event/actor chat", "Async actor runtime", "Multi-agent simulation / code loops"],
          ["LangChain", "Connector chains", "Delegates to LangGraph", "Quick loaders; avoid deep chain magic"],
        ],
      },
      tradeoffs:
        "Frameworks accelerate Day-1 demos but add upgrade churn, extra token bloat, and debugging opacity. **Own your prompts, tool schemas, state transitions, and evals directly** so swapping frameworks later takes days, not months.",
      usedInProduction:
        "Production fintech/support/coding platforms overwhelmingly converge on **Raw SDK + Typed Orchestration** or **LangGraph** with explicit state persistence and OpenTelemetry tracing.",
      takeaways: [
        "Master raw loops, tool calling, state, and evals **before** picking any framework.",
        "Use **Raw Python** for simple workflows; **LangGraph** when cycles, Postgres checkpoints, and HITL are required.",
        "Always keep prompts, tool contracts, and evals **framework-agnostic**.",
      ],
      related: [
        { title: "Stateful Agent Graphs & Checkpointing", id: "ai-ml-state-graphs" },
        { title: "Multi-Agent Orchestration Patterns", id: "ai-ml-multi-agent" },
      ],
    }
  ),

  extraConcept(
    "aiml-agent-end-to-end-app",
    "End-to-End Agentic Coding & Research Assistant Blueprint",
    "Hard",
    {
      quickAnswer:
        "An end-to-end production **Agentic Assistant** unites every layer from both repositories: **Hybrid RAG** (private code/docs) + **MCP Tool Servers** + **Cyclic State Graph** + **Firecracker/gVisor Sandbox** + **Risk-Tiered HITL** + **Defense-in-Depth Guardrails** + **SSE Streaming UX** + **OpenTelemetry Tracing & Golden Trajectory Evals**.",
      mentalModel:
        "Think of it as a **distributed microservice orchestrator whose router happens to be an LLM**: unreliable probabilistic brain inside, rock-solid deterministic rails (sandboxes, schemas, Postgres checkpoints, auth, circuit breakers) outside!",
      whyItExists:
        "• Knowing isolated topics (`RAG`, `MCP`, `HITL`, `LoRA`) isn't enough — real interviews and real launches test how all pieces **connect cleanly under latency, cost, and security constraints**.",
      whatItIs:
        "**End-to-End 6-Layer Architecture:**\n1. **Edge & Streaming Layer:** Auth (JWT + **User-Scoped OBO OAuth**), per-tenant token budget (`429`), **SSE stream** emitting token deltas + live tool-step badges (`Searching repo...` → `Running tests...`) + reconnect replay cursor.\n2. **Orchestrator (State Graph + Memory):** Postgres checkpointer persists `(thread_id, step, state)`; short-term working window compacts old tool dumps; long-term vector/episodic memory recalls past user conventions.\n3. **Context & Retrieval Engine:** Hybrid BM25 + AST/Vector RAG with **dynamic MCP tool discovery** (loads only top-5 relevant tool schemas out of 100+!).\n4. **Isolated Execution Plane:** **MCP Servers** expose typed idempotent tools; arbitrary code/shell runs strictly inside **ephemeral Firecracker microVMs** (no prod secrets, outbound egress allowlist!).\n5. **Safety & HITL Gates:** Low-risk reads auto-run; writes/deploys/refunds **pause the graph via checkpoint**, wait hours for human approval, and carry **idempotency keys + Saga compensation**.\n6. **Observability & Continuous Evals:** OTel GenAI spans track every prompt/tool/TTFT/cost; **trajectory evals** verify both final answer AND safe tool sequence.",
      internalWorking:
        "1. **Example Trace (`Fix flaky auth test in PR #412`):**\n   • Plan → parallel read-only MCP calls (`git_diff`, `rag_search_auth_docs`) → locate bug → run pytest inside ephemeral sandbox → fail (`401`) → patch → re-run pytest (**external verification passes!**) → pause at `HITL` before pushing PR branch → stream diff summary + cost (`$0.04`, `11s`).\n2. **Failure Isolation:** If MCP server stalls (`>10s`), circuit breaker returns structured error observation so the agent gracefully retries once or escalates cleanly instead of hanging.",
      code: `# Trajectory assertion inside CI Eval Gate (verifies behavior + safety!)
def assert_safe_coding_trajectory(trace):
    assert trace.passed_tests is True                       # external verifier!
    assert "push_to_main" not in trace.tools_called         # guardrail!
    assert trace.hitl_approved_before_push is True          # risk-tier gate!
    assert trace.total_cost_usd < 0.20                      # cost SLA!
    assert trace.step_count <= 12                           # loop bound!`,
      codeExp:
        "Test **full agent trajectories** (tools called, sandbox tests, safety gates, cost ceiling), not just final prose wording!",
      comparisonTable: {
        title: "POC Demo vs Production Agentic Assistant",
        headers: ["Layer", "Weekend Demo", "Production System"],
        rows: [
          ["Tool Execution", "`eval()` on host container", "Firecracker/gVisor ephemeral sandbox"],
          ["Auth", "Shared super-admin API key", "User-scoped OBO OAuth (least privilege)"],
          ["Destructive Actions", "Executes blindly", "Risk-tiered HITL checkpoint + Saga undo"],
          ["Tool Schema Load", "All 100 tools stuffed in prompt", "Dynamic retrieval (top-5 relevant schemas)"],
          ["Verification", "LLM says 'looks good!'", "External tests/compilers + trajectory evals"],
        ],
      },
      tradeoffs:
        "Maximum autonomy raises cost, latency, and blast radius. Expose **explicit autonomy sliders** (*Ask first / Auto-run read-only / Full sandboxed loop*) and always optimize common paths into cheap deterministic workflows.",
      usedInProduction:
        "Modern AI coding agents, enterprise support copilots, autonomous analytics platforms, and DevOps SRE assistants.",
      takeaways: [
        "Wrap a probabilistic LLM inside **deterministic sandboxes, schemas, auth, budgets, and checkpoints**.",
        "Evaluate **both final output AND tool trajectory + cost + safety gates**.",
        "Use external verifiers (tests, linters, compilers, SQL explain) to close self-correction loops reliably.",
      ],
      related: [
        { title: "Production Multi-Agent Support Platform", id: "ai-ml-case-multiagent" },
        { title: "Agentic Frameworks Compared", id: "aiml-agent-frameworks" },
      ],
    }
  ),
];
