import { HandsOnLab } from "@/types";

export const AIML_LABS: Record<string, HandsOnLab> = {
  "llms-rag": {
    title: "Build a Tenant-Safe Hybrid RAG Pipeline (RRF + Rerank + Citation)",
    mode: "prompt-lab",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "Your company HR chatbot keeps returning wrong-tenant PDFs and missing exact error code `ERR_429`. Refactor this naive vector-only snippet into a production hybrid RAG flow with mandatory `tenant_id` filtering, Reciprocal Rank Fusion (RRF), and strict source-citation prompting.",
    language: "python",
    starterCode: `def answer_hr(query: str, tenant_id: str) -> str:
    q_vec = embed(query)
    # BUG 1: no tenant_id metadata filter!
    docs = vector_db.search(vector=q_vec, limit=5)
    # BUG 2: no BM25 keyword merge (RRF) or reranker!
    context = "\\n".join(d["text"] for d in docs)
    return llm(f"Answer this: {query}\\nContext: {context}")`,
    tasks: [
      "Add mandatory `tenant_id` filter during vector & BM25 search (never post-filter!).",
      "Fuse dense and BM25 rankings using RRF (`1 / (60 + rank)`).",
      "Rerank top candidates down to `top_k=3` and instruct the LLM to cite `[file, page]` or refuse when missing.",
    ],
    hints: [
      "Pass `filter={\"tenant_id\": tenant_id}` directly into both `vector_db.search` and `bm25_search`.",
      "Accumulate `scores[doc_id] = scores.get(doc_id, 0) + 1.0 / (60 + rank)` and wrap context in `<context>...</context>`.",
    ],
    checks: [
      { label: "Applies `tenant_id` pre-filter to retrieval", pattern: "filter\\s*=.*(tenant_id|flt)" },
      { label: "Combines dense and BM25 via RRF (`60 +`)", pattern: "1(\\.0)?\\s*/\\s*\\(\\s*60\\s*\\+" },
      { label: "Calls a reranker before calling the LLM", pattern: "rerank" },
      { label: "Prompts LLM to cite source or refuse when missing", pattern: "(cite|not found|only from)" },
    ],
    solutionCode: `def rrf_fuse(dense_ids: list[str], bm25_ids: list[str], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for ranking in (dense_ids, bm25_ids):
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (60 + rank)
    return sorted(scores, key=scores.get, reverse=True)

def answer_hr(query: str, tenant_id: str) -> str:
    flt = {"tenant_id": tenant_id}
    q_vec = embed(query)
    dense = vector_db.search(vector=q_vec, filter=flt, limit=20)
    lexical = bm25_search(query=query, filter=flt, limit=20)
    fused_ids = rrf_fuse([d["id"] for d in dense], [d["id"] for d in lexical])[:20]
    candidates = fetch_docs(fused_ids, filter=flt)
    top_docs = rerank(query, candidates, top_k=3)
    context = "\\n".join(f"[{d['file']} p.{d['page']}] {d['text']}" for d in top_docs)
    prompt = (
        "Answer ONLY from <context>. Cite [file, page]. "
        "If the answer is missing, reply 'Not found in docs'.\\n"
        f"<context>\\n{context}\\n</context>\\nQuestion: {query}"
    )
    return llm(prompt)`,
    solutionExplanation:
      "Filtering at query time prevents cross-tenant leakage. RRF merges incomparable BM25 and cosine score ranges cleanly, reranking trims distracting context, and explicit grounding instructions curb hallucinations.",
    expectedOutput:
      "\"You receive 6 weeks of paid paternity leave. [HR_Policy_2026.pdf p.14]\"",
    runLocally: "python3 -c 'print(\"RRF top doc:\", \"p14\")'",
  },

  "agent-core": {
    title: "Enforce Structured Outputs + Safe Tool Loop Guardrails",
    mode: "prompt-lab",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A support triage agent parses raw LLM text with `json.loads()` (crashing on markdown fences) and loops forever when a tool throws a timeout. Harden it using Pydantic validation, `max_steps`, and safe exception handling.",
    language: "python",
    starterCode: `import json

def run_agent(user_msg: str):
    # BUG: infinite loop + fragile json.loads parsing!
    while True:
        raw = llm(f"Return JSON with severity and action for: {user_msg}")
        data = json.loads(raw)
        if data["action"] == "done":
            return data`,
    tasks: [
      "Define a Pydantic `BaseModel` with `Literal` severity values.",
      "Replace `while True:` with a bounded loop (`max_steps = 5`).",
      "Pass `response_format` / schema validation and gracefully escalate if budget runs out.",
    ],
    hints: [
      "Use `from pydantic import BaseModel` and `Literal[\"P0\", \"P1\", \"P2\"]`.",
      "Loop with `for step in range(max_steps):` and return an escalation message after the loop finishes.",
    ],
    checks: [
      { label: "Defines a Pydantic `BaseModel` schema", pattern: "BaseModel" },
      { label: "Replaces unbounded `while True` with bounded steps", pattern: "max_steps|range\\(", forbidPattern: "while\\s+True" },
      { label: "Uses structured `response_format` / `model_validate`", pattern: "response_format|model_validate" },
      { label: "Returns a fallback/escalation on exhaustion", pattern: "escalat|timeout|fallback|human" },
    ],
    solutionCode: `from typing import Literal
from pydantic import BaseModel

class TriageDecision(BaseModel):
    severity: Literal["P0", "P1", "P2", "P3"]
    action: Literal["lookup_order", "done"]
    summary: str

def run_agent(user_msg: str, max_steps: int = 5):
    state = [{"role": "user", "content": user_msg}]
    for step in range(max_steps):
        parsed = llm_parse(messages=state, response_format=TriageDecision)
        if parsed.action == "done":
            return parsed
        result = safe_execute_tool(parsed.action, timeout_sec=10)
        state.append({"role": "tool", "content": str(result)})
    return {"escalate": True, "reason": f"Exceeded max_steps={max_steps}"}`,
    solutionExplanation:
      "Constrained schema decoding eliminates JSON syntax crashes, and bounding `max_steps` prevents runaway token bills when a tool keeps returning unexpected errors.",
    expectedOutput: "TriageDecision(severity='P1', action='done', summary='EU checkout 500s')",
  },

  "agent-frameworks-apps": {
    title: "Add Conditional Retry Cap + HITL Pause to a LangGraph Workflow",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Finish this LangGraph SQL agent so that failed SQL checks retry at most 2 times (never looping infinitely!) and every write query pauses with `interrupt()` using a Postgres checkpointer.",
    language: "python",
    starterCode: `from typing import TypedDict
from langgraph.graph import StateGraph, END

class State(TypedDict):
    sql: str
    verified: bool
    retries: int

def route(state: State):
    # TODO: stop after 2 retries and route to human approval!
    return "write_sql" if not state["verified"] else END`,
    tasks: [
      "Enforce a hard retry ceiling (`state['retries'] >= 2`).",
      "Add a `human_approval` node that calls `interrupt(...)`.",
      "Compile the graph with a persistent `checkpointer` (`thread_id`-capable).",
    ],
    hints: [
      "Import `interrupt` from `langgraph.types`.",
      "Pass `checkpointer=postgres_checkpointer` into `g.compile(...)`.",
    ],
    checks: [
      { label: "Checks `retries >= 2` to cap cycles", pattern: "retries.*>=\\s*2" },
      { label: "Calls `interrupt(` for durable HITL pause", pattern: "interrupt\\(" },
      { label: "Compiles graph with a `checkpointer`", pattern: "checkpointer\\s*=" },
    ],
    solutionCode: `from typing import TypedDict
from langgraph.graph import StateGraph, END
from langgraph.types import interrupt

class State(TypedDict):
    sql: str
    verified: bool
    retries: int

def route(state: State):
    if state["verified"] or state["retries"] >= 2:
        return "human_approval"
    return "write_sql"

def human_approval(state: State):
    decision = interrupt({"sql_preview": state["sql"]})
    return {"verified": decision == "approve"}

g = StateGraph(State)
g.add_node("write_sql", write_sql_node)
g.add_node("verify_sql", verify_sql_node)
g.add_node("human_approval", human_approval)
g.set_entry_point("write_sql")
g.add_edge("write_sql", "verify_sql")
g.add_conditional_edges("verify_sql", route, {"write_sql": "write_sql", "human_approval": "human_approval"})
g.add_edge("human_approval", END)
app = g.compile(checkpointer=postgres_checkpointer)`,
    solutionExplanation:
      "`interrupt()` checkpoints the exact state to Postgres and frees the worker container at $0 idle cost until a human resumes via `Command(resume='approve')`.",
    expectedOutput: "Graph interrupted at 'human_approval' (checkpoint saved for thread_id).",
  },

  "agent-protocols": {
    title: "Defend an MCP Tool Response Against Prompt Injection & Bloat",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An MCP server reads untrusted GitHub PR descriptions and dumps 80 KB raw text straight into the LLM prompt — causing prompt injection and $0.40/call bills. Write a safe MCP result wrapper.",
    language: "python",
    starterCode: `def format_mcp_result(server: str, raw_text: str) -> str:
    # TODO: truncate oversized outputs and fence untrusted content!
    return raw_text`,
    tasks: [
      "Cap output length (e.g., `max_chars = 4000`) to stop context bloat.",
      "Wrap output inside explicit XML untrusted tags (`<tool_output ...>`).",
      "Forward user-scoped OBO bearer auth headers rather than a shared admin key.",
    ],
    hints: [
      "Slice `raw_text[:max_chars]` and append a truncation note if exceeded.",
      "Escape closing tags (`</tool_output>`) inside `raw_text` so attackers cannot break out of the fence!",
    ],
    checks: [
      { label: "Truncates oversized tool payload", pattern: "\\[:.*\\]|max_chars" },
      { label: "Wraps output in untrusted XML delimiter", pattern: "<tool_output[^>]*trusted=[\"']?false" },
      { label: "Escapes closing tag breakout attempt", pattern: "replace\\(" },
    ],
    solutionCode: `def format_mcp_result(server: str, raw_text: str, max_chars: int = 4000) -> str:
    safe_text = raw_text.replace("</tool_output>", "&lt;/tool_output&gt;")
    truncated = safe_text[:max_chars]
    suffix = "\\n[TRUNCATED]" if len(safe_text) > max_chars else ""
    return (
        f'<tool_output source="{server}" trusted="false">\\n'
        f"{truncated}{suffix}\\n"
        "</tool_output>"
    )`,
    solutionExplanation:
      "Sanitizing closing delimiter tags prevents breakout injection, while hard truncation protects KV cache budgets and prevents Context Rot.",
    expectedOutput: '<tool_output source="github" trusted="false">...diff...</tool_output>',
  },

  "agentic-systems": {
    title: "Implement Idempotent Side-Effects & Saga Compensation",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "A multi-agent booking flow books a flight, then crashes before reserving the hotel — retrying charges the user twice and leaves an orphaned flight! Add idempotency keys and rollback compensation.",
    language: "python",
    starterCode: `def book_trip(req_id: str, flight: str, hotel: str):
    f_res = book_flight(flight)
    h_res = book_hotel(hotel)  # may fail!
    return {"flight": f_res, "hotel": h_res}`,
    tasks: [
      "Pass deterministic `idempotency_key` values to both calls.",
      "Wrap the second step in `try/except` and call `cancel_flight(...)` on failure.",
      "Emit a clear audit status indicating rollback succeeded.",
    ],
    hints: [
      "Derive keys like `f\"{req_id}:flight\"` and `f\"{req_id}:hotel\"`.",
      "Use `try: ... except Exception: cancel_flight(f_res['id'], ...); raise`.",
    ],
    checks: [
      { label: "Passes deterministic `idempotency_key`", pattern: "idempotency_key" },
      { label: "Handles failure with `try`/`except`", pattern: "try:[\\s\\S]*except" },
      { label: "Executes compensating `cancel_flight` rollback", pattern: "cancel_flight" },
    ],
    solutionCode: `def book_trip(req_id: str, flight: str, hotel: str):
    f_res = book_flight(flight, idempotency_key=f"{req_id}:flight")
    try:
        h_res = book_hotel(hotel, idempotency_key=f"{req_id}:hotel")
        return {"status": "CONFIRMED", "flight": f_res, "hotel": h_res}
    except Exception as err:
        cancel_flight(f_res["id"], idempotency_key=f"{req_id}:cancel_flight")
        return {"status": "COMPENSATED_ROLLED_BACK", "error": str(err)}`,
    solutionExplanation:
      "Every mutating tool call made by an autonomous agent must be idempotent and paired with a compensating action so partial failures leave zero dangling charges or reservations.",
    expectedOutput: "{'status': 'COMPENSATED_ROLLED_BACK', 'error': 'Hotel sold out'}",
  },

  "genai-models": {
    title: "Fix KV Prefix Cache Busting & Decoding Presets",
    mode: "prompt-lab",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Provider prompt-cache hit rate dropped to 0% after someone put `datetime.now()` at the top of the system prompt, and JSON extraction fails at `temperature=0.9`. Fix both!",
    language: "python",
    starterCode: `def call_extractor(doc: str, now_iso: str):
    sys = f"Timestamp: {now_iso}\\nExtract invoice JSON strictly."
    return llm(
        messages=[{"role": "system", "content": sys}, {"role": "user", "content": doc}],
        temperature=0.9,
    )`,
    tasks: [
      "Keep the system prompt 100% static (no timestamp or request ID!).",
      "Move dynamic `now_iso` and `doc` into the user message at the bottom.",
      "Set `temperature=0.0` for deterministic JSON extraction.",
    ],
    hints: [
      "KV prefix hashing starts at token 0 — changing line 1 invalidates the entire cached prefix.",
      "Use `temperature=0.0` for extraction, SQL, and tool calls.",
    ],
    checks: [
      { label: "Sets `temperature=0` for deterministic extraction", pattern: "temperature\\s*=\\s*0(\\.0)?" },
      { label: "Removes timestamp from static system prompt", forbidPattern: "sys\\s*=.*now_iso" },
      { label: "Moves dynamic context to user message", pattern: "\"role\":\\s*\"user\"[\\s\\S]*now_iso" },
    ],
    solutionCode: `STATIC_SYSTEM_PROMPT = (
    "You are an invoice extraction engine. "
    "Extract vendor, total_cents, and due_date strictly matching the JSON schema."
)

def call_extractor(doc: str, now_iso: str):
    return llm(
        messages=[
            {"role": "system", "content": STATIC_SYSTEM_PROMPT},
            {"role": "user", "content": f"Context date: {now_iso}\\n<doc>\\n{doc}\\n</doc>"},
        ],
        temperature=0.0,
    )`,
    solutionExplanation:
      "Keeping index-0 system instructions and schemas byte-identical yields 80–95% KV Prefix Cache savings and lower TTFT; `temperature=0.0` eliminates random syntax drift.",
    expectedOutput: "Cache hit: 92% · TTFT down from 680ms -> 190ms",
  },

  "nlp-foundations": {
    title: "Compute Softmax Temperature & Perplexity Numerically",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Implement numerically stable `softmax(logits, temperature)` (subtracting `max(logits)` before `exp` so large floats never overflow to `NaN`) and sequence perplexity.",
    language: "python",
    starterCode: `import math

def softmax_temp(logits: list[float], temp: float = 1.0) -> list[float]:
    # BUG: overflows on [1000.0, 999.0] without max-shift!
    exps = [math.exp(z / temp) for z in logits]
    s = sum(exps)
    return [e / s for e in exps]`,
    tasks: [
      "Subtract `max(scaled)` before calling `math.exp(...)`.",
      "Guard against `temp <= 0`.",
      "Compute `perplexity = math.exp(-mean_log_prob)`.",
    ],
    hints: [
      "`scaled = [z / temp for z in logits]; m = max(scaled)`.",
      "Perplexity is literally `math.exp(-sum(math.log(p) for p in probs) / len(probs))`.",
    ],
    checks: [
      { label: "Subtracts `max` for numerical stability", pattern: "max\\(" },
      { label: "Guards against zero/negative temperature", pattern: "temp\\s*<=\\s*0" },
      { label: "Computes perplexity via negative log-prob + `exp()`", pattern: "math\\.log[\\s\\S]*math\\.exp\\(" },
    ],
    solutionCode: `import math

def softmax_temp(logits: list[float], temp: float = 1.0) -> list[float]:
    if temp <= 0:
        idx = max(range(len(logits)), key=lambda i: logits[i])
        return [1.0 if i == idx else 0.0 for i in range(len(logits))]
    scaled = [z / temp for z in logits]
    m = max(scaled)
    exps = [math.exp(z - m) for z in scaled]
    total = sum(exps)
    return [e / total for e in exps]

def perplexity(token_probs: list[float]) -> float:
    avg_nll = -sum(math.log(max(p, 1e-12)) for p in token_probs) / len(token_probs)
    return math.exp(avg_nll)`,
    solutionExplanation:
      "Shifting logits by `-max(scaled)` changes the numerator and denominator by the exact same factor `e^-m` so probabilities stay mathematically identical without ever overflowing float64.",
    expectedOutput: "softmax_temp([1000, 999], 1.0) -> [0.731, 0.269] (no OverflowError!)",
    runLocally: "python3 -c 'import math; print(round(math.exp(0)/(math.exp(0)+math.exp(-1)), 3))'",
  },

  "transformers-attention": {
    title: "Implement Scaled Dot-Product Self-Attention (With Causal Mask)",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Write causal scaled dot-product attention in PyTorch/NumPy — don't forget to divide by `sqrt(d_k)` AND mask future tokens with `-inf` before Softmax!",
    language: "python",
    starterCode: `import math, torch
import torch.nn.functional as F

def causal_attention(Q, K, V):
    # TODO: Q @ K^T / sqrt(d_k), apply upper-triangular mask -> softmax -> @ V
    pass`,
    tasks: [
      "Compute `scores = Q @ K.transpose(-2, -1) / math.sqrt(d_k)`.",
      "Mask future positions (`diagonal=1`) to `-inf` so tokens cannot peek ahead.",
      "Apply `softmax(dim=-1)` and multiply by `V`.",
    ],
    hints: [
      "`torch.triu(torch.ones(T, T, dtype=torch.bool, device=Q.device), diagonal=1)` marks future positions.",
      "Use `scores.masked_fill(mask, float('-inf'))` BEFORE `F.softmax`.",
    ],
    checks: [
      { label: "Scales by `sqrt(d_k)`", pattern: "sqrt\\(" },
      { label: "Applies upper-triangular causal mask", pattern: "triu|masked_fill" },
      { label: "Uses `-inf` mask before `softmax`", pattern: "-inf" },
      { label: "Multiplies attention weights by `V`", pattern: "@\\s*V" },
    ],
    solutionCode: `import math, torch
import torch.nn.functional as F

def causal_attention(Q: torch.Tensor, K: torch.Tensor, V: torch.Tensor) -> torch.Tensor:
    T, d_k = Q.size(-2), Q.size(-1)
    scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)
    mask = torch.triu(torch.ones(T, T, dtype=torch.bool, device=Q.device), diagonal=1)
    scores = scores.masked_fill(mask, float("-inf"))
    weights = F.softmax(scores, dim=-1)
    return weights @ V`,
    solutionExplanation:
      "Scaling by `1/sqrt(d_k)` keeps dot-product variance near 1 so Softmax doesn't saturate; setting upper-triangle entries to `-inf` forces exact `0.0` probability on future tokens.",
    expectedOutput: "weights[0] == [1.0, 0.0, 0.0, ...] (zero leakage from future tokens!)",
  },

  "mlops-evals": {
    title: "Write Deterministic Retrieval Eval Gate (`Recall@5` & `MRR`) for CI",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Before paying for LLM-as-Judge, write a fast deterministic CI gate returning `recall@k`, `mrr`, and `pass_ci` across a golden test suite.",
    language: "python",
    starterCode: `def eval_retrieval(retrieved_ids: list[str], gold_ids: set[str], k: int = 5):
    # TODO: return recall@k and MRR
    return {}`,
    tasks: [
      "Truncate `retrieved_ids` to the top `k` results.",
      "Compute `recall@k = |top_k ∩ gold| / |gold|`.",
      "Compute Reciprocal Rank `1 / (rank + 1)` of the FIRST matching gold doc.",
    ],
    hints: [
      "Use set intersection `len(set(top_k) & gold_ids)`.",
      "Use `enumerate(top_k, start=1)` so rank starts at 1 (no division by zero!).",
    ],
    checks: [
      { label: "Slices `retrieved_ids[:k]`", pattern: "\\[:k\\]" },
      { label: "Computes set intersection for recall", pattern: "&\\s*gold_ids|intersection" },
      { label: "Computes `1.0 / rank` for MRR", pattern: "1(\\.0)?\\s*/\\s*(rank|i)" },
    ],
    solutionCode: `def eval_retrieval(retrieved_ids: list[str], gold_ids: set[str], k: int = 5) -> dict:
    top_k = retrieved_ids[:k]
    hits = len(set(top_k) & gold_ids)
    recall = hits / max(1, len(gold_ids))
    rr = 0.0
    for rank, doc_id in enumerate(top_k, start=1):
        if doc_id in gold_ids:
            rr = 1.0 / rank
            break
    return {"recall@k": round(recall, 4), "mrr": round(rr, 4), "pass_ci": recall >= 0.9}`,
    solutionExplanation:
      "Deterministic retrieval metrics run in <1ms per case with zero LLM cost — catch broken chunking or bad embeddings before even running generation evals.",
    expectedOutput: "{'recall@k': 1.0, 'mrr': 0.5, 'pass_ci': True}",
    runLocally: "python3 -c 'print(1/2)'",
  },

  "ml-basics": {
    title: "Spot Accuracy Paradox on 0.1% Fraud Classification",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "A junior teammate reports 99.9% accuracy on credit-card fraud detection (`0.1%` positive class). Compute Precision, Recall, and F1 on a model that predicts `0` for everything!",
    language: "python",
    starterCode: `def evaluate_fraud(tp: int, fp: int, fn: int, tn: int):
    acc = (tp + tn) / (tp + fp + fn + tn)
    # TODO: compute precision, recall, f1 safely (zero-division safe!)
    return {"accuracy": acc}`,
    tasks: [
      "Compute `precision = tp / (tp + fp)` safely.",
      "Compute `recall = tp / (tp + fn)` safely.",
      "Compute `f1 = 2 * precision * recall / (precision + recall)`.",
    ],
    hints: [
      "Use `max(1, ...)` in denominators so predicting all-zero returns `0.0` instead of `ZeroDivisionError`.",
    ],
    checks: [
      { label: "Computes Precision", pattern: "precision\\s*=" },
      { label: "Computes Recall", pattern: "recall\\s*=" },
      { label: "Computes F1 harmonic mean", pattern: "f1\\s*=.*2\\s*\\*" },
    ],
    solutionCode: `def evaluate_fraud(tp: int, fp: int, fn: int, tn: int) -> dict:
    accuracy = (tp + tn) / max(1, tp + fp + fn + tn)
    precision = tp / max(1, tp + fp)
    recall = tp / max(1, tp + fn)
    f1 = (2 * precision * recall) / max(1e-12, precision + recall)
    return {
        "accuracy": round(accuracy, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
    }`,
    solutionExplanation:
      "Predicting `0` on every row gives `tp=0, fp=0, fn=10, tn=9990` → `99.9%` accuracy yet **`0.0` Recall and `0.0` F1**. Always evaluate imbalanced tasks with PR-AUC, Recall@FPR, and F1.",
    expectedOutput: "{'accuracy': 0.999, 'precision': 0.0, 'recall': 0.0, 'f1': 0.0}",
  },

  "model-training": {
    title: "Fix Data Leakage in Scikit-Learn Preprocessing Pipeline",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Offline CV AUC is `0.97`, yet production AUC crashes to `0.71`! Spot and fix the subtle preprocessing leakage in this training code.",
    language: "python",
    starterCode: `from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

# BUG: scaler fit BEFORE split leaks test mean/std into training!
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
X_tr, X_te, y_tr, y_te = train_test_split(X_scaled, y, test_size=0.2)
model = LogisticRegression().fit(X_tr, y_tr)`,
    tasks: [
      "Split `X, y` FIRST before calling any `fit()`.",
      "Wrap `StandardScaler` + `LogisticRegression` inside a `Pipeline`.",
      "Ensure `cross_val_score` / `.fit` only sees `X_tr`.",
    ],
    hints: [
      "Use `from sklearn.pipeline import make_pipeline`.",
      "Call `pipe.fit(X_tr, y_tr)` and `pipe.score(X_te, y_te)`.",
    ],
    checks: [
      { label: "Uses scikit-learn `Pipeline` / `make_pipeline`", pattern: "Pipeline|make_pipeline" },
      { label: "Splits BEFORE fitting scaler", pattern: "train_test_split\\(X,\\s*y" },
      { label: "Never runs `scaler.fit_transform(X)` globally", forbidPattern: "fit_transform\\(\\s*X\\s*\\)" },
    ],
    solutionCode: `from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
pipe.fit(X_tr, y_tr)
test_score = pipe.score(X_te, y_te)`,
    solutionExplanation:
      "`Pipeline` guarantees the scaler fits strictly inside each training fold — preventing target/distribution leakage from inflating CV scores.",
    expectedOutput: "Leakage-free honest CV AUC matches production (~0.74).",
  },

  "neural-networks": {
    title: "Fix PyTorch Training Loop Bugs (`zero_grad`, `eval`, `no_grad`)",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Loss explodes randomly and validation consumes 2× GPU VRAM. Fix all 3 missing calls inside this PyTorch loop!",
    language: "python",
    starterCode: `def train_epoch(model, train_loader, val_loader, opt, loss_fn):
    for x, y in train_loader:
        # BUG 1: gradients accumulate every batch!
        loss = loss_fn(model(x), y)
        loss.backward()
        opt.step()
    # BUG 2 & 3: dropout active + autograd graph built during eval!
    return sum(loss_fn(model(x), y).item() for x, y in val_loader)`,
    tasks: [
      "Call `model.train()` and `opt.zero_grad(set_to_none=True)` each step.",
      "Switch to `model.eval()` before validation.",
      "Wrap validation inside `with torch.inference_mode():` (or `torch.no_grad()`).",
    ],
    hints: [
      "`zero_grad(set_to_none=True)` is slightly faster than zero-filling tensors.",
      "Always pair `model.eval()` with `torch.inference_mode()` during validation.",
    ],
    checks: [
      { label: "Calls `zero_grad` inside training loop", pattern: "zero_grad\\(" },
      { label: "Switches `model.eval()` for validation", pattern: "model\\.eval\\(\\)" },
      { label: "Disables autograd with `inference_mode` / `no_grad`", pattern: "inference_mode|no_grad" },
    ],
    solutionCode: `import torch

def train_epoch(model, train_loader, val_loader, opt, loss_fn):
    model.train()
    for x, y in train_loader:
        opt.zero_grad(set_to_none=True)
        loss = loss_fn(model(x), y)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()

    model.eval()
    with torch.inference_mode():
        val_loss = sum(loss_fn(model(x), y).item() for x, y in val_loader)
    return val_loss / max(1, len(val_loader))`,
    solutionExplanation:
      "Missing `zero_grad()` sums stale gradients across batches; missing `eval()` keeps Dropout/BatchNorm training mode active; missing `inference_mode()` allocates huge activation graphs during validation.",
    expectedOutput: "Stable loss decay + ~50% lower validation VRAM!",
  },

  "data-science-eda": {
    title: "Build a Leak-Free ColumnTransformer Pipeline (Numeric + Categorical)",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Clean a mixed tabular DataFrame with missing ages, skewed incomes, and unseen categories in production without crashing on unknown strings.",
    language: "python",
    starterCode: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

num_cols = ["age", "income"]
cat_cols = ["city", "plan"]
# TODO: build ColumnTransformer with median impute + handle_unknown="ignore"`,
    tasks: [
      "Impute numeric columns with `strategy='median'` (outlier-safe!) and scale them.",
      "Impute categoricals with `most_frequent` and OneHotEncode with `handle_unknown='ignore'`.",
      "Combine inside `ColumnTransformer`.",
    ],
    hints: [
      "`handle_unknown='ignore'` prevents runtime crashes when a brand-new city arrives in production.",
    ],
    checks: [
      { label: "Uses `median` imputation for skewed numerics", pattern: "median" },
      { label: "Sets `handle_unknown='ignore'` on OHE", pattern: "handle_unknown\\s*=\\s*['\"]ignore['\"]" },
      { label: "Combines numeric and categorical in `ColumnTransformer`", pattern: "ColumnTransformer" },
    ],
    solutionCode: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

num_pipe = make_pipeline(SimpleImputer(strategy="median"), StandardScaler())
cat_pipe = make_pipeline(
    SimpleImputer(strategy="most_frequent"),
    OneHotEncoder(handle_unknown="ignore"),
)

preprocessor = ColumnTransformer([
    ("num", num_pipe, ["age", "income"]),
    ("cat", cat_pipe, ["city", "plan"]),
])`,
    solutionExplanation:
      "Median imputation resists extreme income outliers, and `handle_unknown='ignore'` encodes novel production categories cleanly as all-zeros instead of raising `ValueError`.",
    expectedOutput: "Safe sparse feature matrix with zero NaNs and zero unseen-category crashes.",
  },

  "python-for-aiml": {
    title: "Vectorize Slow Python Loops Into Fast NumPy Broadcasting",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Replace a slow O(N×D) nested Python loop computing row-wise Euclidean distances from every point to a centroid with one vectorized NumPy expression.",
    language: "python",
    starterCode: `import numpy as np

def distances_slow(X: np.ndarray, centroid: np.ndarray) -> np.ndarray:
    out = []
    for row in X:
        s = sum((row[j] - centroid[j]) ** 2 for j in range(len(centroid)))
        out.append(s ** 0.5)
    return np.array(out)`,
    tasks: [
      "Eliminate ALL Python `for` loops using broadcasting (`X - centroid`).",
      "Use `np.linalg.norm(..., axis=1)` for clarity and speed.",
      "Preserve output shape `(N,)`.",
    ],
    hints: [
      "`X` has shape `(N, D)` and `centroid` has shape `(D,)`, so `X - centroid` broadcasts cleanly to `(N, D)`!",
    ],
    checks: [
      { label: "Removes Python `for` loop", forbidPattern: "\\bfor\\s+" },
      { label: "Uses `axis=1` reduction along feature dim", pattern: "axis\\s*=\\s*1" },
      { label: "Uses vectorized `np.linalg.norm` or `np.sqrt`", pattern: "linalg\\.norm|np\\.sqrt" },
    ],
    solutionCode: `import numpy as np

def distances_fast(X: np.ndarray, centroid: np.ndarray) -> np.ndarray:
    return np.linalg.norm(X - centroid, axis=1)`,
    solutionExplanation:
      "NumPy runs the subtraction, squaring, sum, and square root in contiguous C loops over SIMD registers — typically 30×–100× faster than nested Python loops.",
    expectedOutput: "100K×128 distances: 1,420ms -> 18ms (~78x speedup!)",
    runLocally: "python3 -c 'import numpy as np; print(np.linalg.norm(np.array([[3,4],[0,5]]) - np.array([0,0]), axis=1))'",
  },

  "math-for-aiml": {
    title: "Diagnose Collinearity & Solve Ridge Regression Without Inversion",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A linear regression crashes with `LinAlgError: Singular matrix` when `col2 = 2 * col1`. Check matrix rank, add Ridge `λI` regularization, and solve stably with `np.linalg.solve` (never raw `inv()`!).",
    language: "python",
    starterCode: `import numpy as np

def fit_ols(X: np.ndarray, y: np.ndarray):
    # BUG: singular when columns are collinear + unstable inv()!
    return np.linalg.inv(X.T @ X) @ X.T @ y`,
    tasks: [
      "Compute `np.linalg.matrix_rank(X)` to detect collinear features.",
      "Add Ridge penalty `lam * np.eye(d)` to `X.T @ X` so all eigenvalues are positive.",
      "Use `np.linalg.solve(...)` instead of `np.linalg.inv(...)`.",
    ],
    hints: [
      "`d = X.shape[1]; A = X.T @ X + lam * np.eye(d); b = X.T @ y`.",
    ],
    checks: [
      { label: "Checks rank with `matrix_rank`", pattern: "matrix_rank" },
      { label: "Adds Ridge `lam * np.eye`", pattern: "np\\.eye" },
      { label: "Uses `np.linalg.solve` (no raw `inv`)", pattern: "linalg\\.solve", forbidPattern: "linalg\\.inv" },
    ],
    solutionCode: `import numpy as np

def fit_ridge(X: np.ndarray, y: np.ndarray, lam: float = 1e-2) -> dict:
    d = X.shape[1]
    rank = int(np.linalg.matrix_rank(X))
    A = X.T @ X + lam * np.eye(d)
    w = np.linalg.solve(A, X.T @ y)
    return {"rank": rank, "collinear": rank < d, "weights": w}`,
    solutionExplanation:
      "Adding `λI` shifts zero eigenvalues strictly above zero, making `XᵀX + λI` symmetric positive definite so `np.linalg.solve` finds weights accurately without inverting the matrix.",
    expectedOutput: "{'rank': 2, 'collinear': True, 'weights': array([0.45, 0.90, 0.21])}",
  },
};
