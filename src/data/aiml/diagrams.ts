import { SystemFlowDiagram, LLDClassDiagram } from "@/types";

export const aimlFlowDiagrams: Record<string, SystemFlowDiagram> = {
  "ai-ml-ml-basics-1": {
    title: "ML Paradigm Selection & Learning Flow",
    subtitle: "Routing Real-World Problems Across Supervised, Unsupervised & RL Pipelines",
    phase1Label: "PHASE 1: DATA AUDIT & PROBLEM FRAMING",
    steps: [
      { step: 1, title: "Inspect Data Signal & Goal", desc: "Check whether reliable ground-truth labels (y) exist and whether decisions are single-shot or multi-step sequential.", icon: "🔍" }
    ],
    branches: {
      condition: "Which Learning Signal Exists?",
      options: [
        {
          label: "Labeled (X, y) Pairs",
          badgeText: "SUPERVISED",
          color: "green",
          steps: [
            { step: 2, title: "Classification / Regression", desc: "Train XGBoost, Logistic Regression, or Neural Net against held-out labels.", icon: "🎯" },
            { step: 3, title: "Evaluate F1 / PR-AUC / RMSE", desc: "Calibrate probabilities and ship thresholded predictor.", icon: "✅" }
          ]
        },
        {
          label: "Unlabeled Features X",
          badgeText: "UNSUPERVISED",
          color: "blue",
          steps: [
            { step: 2, title: "PCA / UMAP + Clustering", desc: "Discover hidden cohorts (K-Means / HDBSCAN) or outlier anomalies.", icon: "🧩" },
            { step: 3, title: "Human Cluster Audit", desc: "Name discovered segments for downstream personalization.", icon: "📊" }
          ]
        },
        {
          label: "Environment Rewards r(s,a)",
          badgeText: "REINFORCEMENT",
          color: "amber",
          steps: [
            { step: 2, title: "Policy Rollout -> Verifier", desc: "Agent takes sequential actions and scores delayed outcomes (PPO / GRPO).", icon: "🎮" },
            { step: 3, title: "KL-Anchored Update", desc: "Shift policy weights safely toward winning trajectories.", icon: "⚡" }
          ]
        }
      ]
    },
    terminalTitle: "Production Inference & Feedback Loop",
    terminalDesc: "Log live predictions cleanly to feed future labels back into scheduled retraining"
  },

  "ai-ml-self-attention": {
    title: "Scaled Dot-Product Self-Attention Flow",
    subtitle: "Exact Tensor Transformations Inside Each Causal Decoder Layer",
    phase1Label: "PARALLEL TOKEN INTERACTION PIPELINE",
    steps: [
      { step: 1, title: "Linear Projections (Q, K, V)", desc: "Project each normalized token activation X independently into Query, Key, and Value vectors.", icon: "📐" },
      { step: 2, title: "Raw Affinity Matrix (Q * K^T)", desc: "Compute dot-product similarity across every (i, j) token pair simultaneously in O(N^2 * d).", icon: "🔢" },
      { step: 3, title: "Scale by 1 / sqrt(d_k) + Causal Mask", desc: "Stabilize variance before Softmax and stamp -inf over upper-right future positions (j > i).", icon: "🎭" },
      { step: 4, title: "Softmax Normalization & Weighted Value Blend", desc: "Convert row affinities into probabilities summing to 1 and aggregate Value information.", icon: "✨" }
    ],
    terminalTitle: "Output Contextual Token Representation",
    terminalDesc: "Merged via W_O projection back onto the residual stream highway (x + Attn(Norm(x)))"
  },

  "ai-ml-flashattn-kvcache": {
    title: "LLM Serving: Prefill Phase vs Decode KV Cache Loop",
    subtitle: "Why Prefill Saturates GPU Tensor Cores While Decode Waits on HBM Bandwidth",
    phase1Label: "PHASE 1: PREFILL (COMPUTE-BOUND)",
    steps: [
      { step: 1, title: "Process Full Prompt Parallel", desc: "FlashAttention computes Q*K^T inside fast GPU SRAM tiles without materializing [N x N] HBM matrices.", icon: "⚡" },
      { step: 2, title: "Populate Paged KV Cache Blocks", desc: "Allocate non-contiguous 16-token KV pages in VRAM; match shared static Prefix Cache hashes.", icon: "📦" }
    ],
    phase3Label: "PHASE 2: AUTOREGRESSIVE DECODE (MEMORY-BANDWIDTH BOUND)",
    postBranchSteps: [
      { step: 3, title: "Single-Token Decode Step", desc: "Multiply 1 new Query token against all stored Paged KV keys (or Speculative K=4 draft verify).", icon: "🔄" },
      { step: 4, title: "Append New K/V & Sample Token", desc: "Apply Temperature / Top-p or Constrained FSM mask -> stream token via SSE immediately.", icon: "🌊" }
    ],
    terminalTitle: "EOS Emitted -> Slot Reclaimed Immediately",
    terminalDesc: "Continuous Batching inserts next queued user request cleanly into freed GPU slots on the next tick"
  },

  "ai-ml-diffusion-models": {
    title: "Latent Diffusion / DiT Generation Pipeline",
    subtitle: "Iterative Noise Removal in Compressed Latent Space via Classifier-Free Guidance",
    phase1Label: "TEXT CONDITIONING & LATENT INITIALIZATION",
    steps: [
      { step: 1, title: "Encode Prompt & Sample Noise z_T", desc: "Encode text embeddings once; sample tiny Gaussian latent grid (e.g. 128x128x4) instead of raw 4K pixels.", icon: "📝" },
      { step: 2, title: "Conditional & Unconditional Denoise Pass", desc: "Predict noise/velocity eps_cond (prompt) and eps_uncond (empty prompt) cleanly in batch.", icon: "🧠" },
      { step: 3, title: "Classifier-Free Guidance (CFG Step)", desc: "Extrapolate vector eps_uncond + w * (eps_cond - eps_uncond) and step ODE flow scheduler.", icon: "🎚️" },
      { step: 4, title: "VAE Latent-to-RGB Decoder", desc: "Run final clean z_0 once through convolutional VAE decoder outputting crisp 1024x1024+ pixels.", icon: "🖼️" }
    ],
    terminalTitle: "Photorealistic Synthesized Media Output",
    terminalDesc: "Distilled Rectified Flow schedulers finish crisp generation in 8–25 passes"
  },

  "ai-ml-llms-rag-1": {
    title: "Production RAG Retrieval & Citation Pipeline",
    subtitle: "ACL-Safe Hybrid Retrieval, Reranking & Grounded Token Generation",
    phase1Label: "PHASE 1: QUERY UNDERSTANDING & RBAC FILTER",
    steps: [
      { step: 1, title: "Contextual Rewrite & Principal Expansion", desc: "Resolve pronouns using recent turns and load caller's Okta/AD group ACL IDs.", icon: "🔐" },
      { step: 2, title: "Parallel Hybrid Search (Vector + BM25)", desc: "Retrieve Top-40 dense semantic hits + Top-40 BM25 keyword hits strictly inside permitted tenant ACLs.", icon: "🔎" },
      { step: 3, title: "RRF Fusion + Cross-Encoder Rerank", desc: "Combine ranks via Reciprocal Rank Fusion and precision-score down to Top-5 Parent Windows.", icon: "⚖️" },
      { step: 4, title: "Grounded Generation + Citation Guard", desc: "LLM answers strictly from <context> tags emitting [Doc] citations or explicit refusal.", icon: "✍️" }
    ],
    terminalTitle: "Verifiable Streamed Answer",
    terminalDesc: "Groundedness eval metrics log faithfulness & retrieval scores asynchronously"
  },

  "ai-ml-planning-react": {
    title: "Bounded ReAct Agent Execution Loop",
    subtitle: "Reason -> Tool Call -> Grounded Observation -> Self-Check Under Strict Budget Guards",
    phase1Label: "COGNITIVE EXECUTION LOOP",
    steps: [
      { step: 1, title: "Thought & Tool Selection", desc: "LLM reviews working scratchpad + tool schemas and decides either tool invocation or final reply.", icon: "💭" }
    ],
    branches: {
      condition: "LLM Emits Tool Calls?",
      options: [
        {
          label: "Yes -> Validate & Execute Tool",
          badgeText: "BOUNDED STEP",
          color: "blue",
          steps: [
            { step: 2, title: "Circuit Breaker & Auth Check", desc: "Verify step <= max_steps, zero duplicate args signature, and caller RBAC scope.", icon: "🛡️" },
            { step: 3, title: "Run Tool & Bound Output", desc: "Execute API/Sandbox cleanly and truncate noisy logs cleanly back to agent context.", icon: "🔧" }
          ]
        },
        {
          label: "No -> Final Answer / Grounded Check",
          badgeText: "TERMINATE",
          color: "green",
          steps: [
            { step: 2, title: "Verify Policy & Return Output", desc: "Pass final reply through output PII/groundedness rail and release stream.", icon: "✅" }
          ]
        }
      ]
    },
    terminalTitle: "Context Compacted & Trace Logged",
    terminalDesc: "Full span tree exported cleanly to OpenTelemetry for cost/latency auditing"
  },

  "ai-ml-hitl": {
    title: "Risk-Tiered Human-in-the-Loop (HITL) Interrupt Flow",
    subtitle: "Zero Held Compute Threads Across Hours-Long Asynchronous Human Approvals",
    phase1Label: "POLICY CLASSIFICATION GATE",
    steps: [
      { step: 1, title: "Intercept Proposed Tool Action", desc: "Inspect pending tool name, arguments, financial amount, and blast radius cleanly before execution.", icon: "🚦" }
    ],
    branches: {
      condition: "Risk Tier Classification",
      options: [
        {
          label: "Tier 0 / Tier 1 (Read or Safe Draft)",
          badgeText: "AUTO EXECUTE",
          color: "green",
          steps: [
            { step: 2, title: "Execute Idempotently", desc: "Run immediately with trace logging and proceed without blocking UX.", icon: "⚡" }
          ]
        },
        {
          label: "Tier 2 (Refunds > $50, DB Writes, External Mail)",
          badgeText: "PAUSE GRAPH",
          color: "amber",
          steps: [
            { step: 2, title: "Persist Checkpoint -> Free Worker", desc: "Save exact StateGraph snapshot to Postgres (WAITING_APPROVAL) and alert Slack/UI.", icon: "⏸️" },
            { step: 3, title: "Human: Approve / Edit Args / Reject", desc: "Webhook resumes exact checkpoint hours later with human decision or updated params.", icon: "👤" }
          ]
        }
      ]
    },
    terminalTitle: "Audited Resumption & Ledger Stamp",
    terminalDesc: "Approver ID + timestamp permanently recorded alongside idempotency transaction key"
  },

  "ai-ml-deployment-1": {
    title: "Continuous MLOps Drift Detection & Safe Retraining Flow",
    subtitle: "Automated Covariate/Concept Shift Alerts Into Gated Shadow & Canary Rollouts",
    phase1Label: "LIVE TELEMETRY & DRIFT MONITORS",
    steps: [
      { step: 1, title: "Monitor P(X) Drift & Judge Scores", desc: "Calculate rolling PSI/KS feature divergence daily and sample live LLM trace faithfulness.", icon: "📉" },
      { step: 2, title: "Automated Dataset Curation & Retrain", desc: "Pull fresh point-in-time verified slices + human-flagged failure examples -> fine-tune/retrain.", icon: "🔄" },
      { step: 3, title: "Golden Eval CI Regression Gate", desc: "Block candidate automatically if PR-AUC, Pass^k, or safety guardrails drop vs baseline.", icon: "🧪" },
      { step: 4, title: "Shadow Mode -> Canary 5% -> 100%", desc: "Validate tail latency darkly, then roll progressively via sticky user-ID routing with instant rollback.", icon: "🚀" }
    ],
    terminalTitle: "Versioned Artifact Promoted",
    terminalDesc: "Immutable bundle (model_id + prompt_sha + index_version) logged cleanly in Registry"
  },

  "ai-ml-case-rag": {
    title: "Enterprise 100M-Doc RAG Dual-Plane Architecture",
    subtitle: "Async CDC Ingestion With ACL Permissions + Sub-1.2s Hybrid Query Plane",
    phase1Label: "OFFLINE INGESTION + ONLINE QUERY PLANES",
    steps: [
      { step: 1, title: "CDC Webhook -> Layout & ACL Parse", desc: "Connectors stream edits via Kafka; Docling/VLM parses tables cleanly preserving Okta group ACLs.", icon: "📥" },
      { step: 2, title: "Contextual Parent-Child Indexing", desc: "Embed INT8 Matryoshka vectors into Qdrant/Milvus HNSW + lexical tokens into OpenSearch BM25.", icon: "🗂️" },
      { step: 3, title: "Online Query: Auth -> ACL Hybrid RRF -> Rerank", desc: "Filter unauthorized docs BEFORE Top-40 RRF + Cross-Encoder Top-6 selection.", icon: "🔒" },
      { step: 4, title: "Prefix-Cached Streaming & Citations", desc: "Serve public FAQs via semantic cache; stream grounded citations verbatim to UI.", icon: "⚡" }
    ],
    terminalTitle: "Audited Multi-Tenant Response",
    terminalDesc: "Sub-1.2s TTFT with strict mathematical isolation across all 100M documents"
  },

  "ai-ml-case-multiagent": {
    title: "Enterprise Multi-Agent Operations Platform",
    subtitle: "AI Gateway + Checkpointed StateGraph + MCP/A2A + HITL + Saga Recovery",
    phase1Label: "GUARDRAIL & ORCHESTRATION FLOW",
    steps: [
      { step: 1, title: "AI Gateway Ingress (PII + Injection + Budget)", desc: "Scrub PII, score prompt injection, verify per-thread USD ceiling, and route complexity.", icon: "🚪" },
      { step: 2, title: "Supervisor StateGraph + Long-Term Memory", desc: "Restore Postgres checkpoint, load tenant semantic/episodic memories, and select specialist.", icon: "🧠" }
    ],
    branches: {
      condition: "Tool / Peer Invocation Path",
      options: [
        {
          label: "Internal Tools (Scoped MCP)",
          badgeText: "VERTICAL TOOLS",
          color: "blue",
          steps: [
            { step: 3, title: "Run Scoped MCP + Idempotency Key", desc: "Least-privilege OAuth propagates user role; high-risk Tier-2 pauses cleanly at HITL.", icon: "🔌" }
          ]
        },
        {
          label: "External Peer Agents (A2A Task)",
          badgeText: "HORIZONTAL A2A",
          color: "green",
          steps: [
            { step: 3, title: "Discover Agent Card -> Stream Task", desc: "Delegate work order across org/vendor boundary without leaking prompts.", icon: "🤝" }
          ]
        }
      ]
    },
    convergenceLabel: "RELIABILITY & CONTINUOUS EVALUATION",
    postBranchSteps: [
      { step: 4, title: "Saga Undo on Failure + OTel Export", desc: "Rollback reversible writes LIFO on cancel; ship complete span waterfall to Langfuse/Evals.", icon: "♻️" }
    ],
    terminalTitle: "Resilient Audited Completion",
    terminalDesc: "Durable recovery across worker restarts with 100% traceable tool & cost metrics"
  }
};

export const aimlClassDiagrams: Record<string, LLDClassDiagram> = {
  "ai-ml-self-attention": {
    title: "Decoder Transformer Layer UML Architecture",
    subtitle: "Pre-Norm Residual Highway, Grouped-Query Attention (GQA), RoPE & SwiGLU FFN",
    designPatterns: ["Composite Layer Stack", "Strategy Positioner", "Flyweight KV Page Blocks"],
    classes: [
      {
        name: "TransformerBlock",
        stereotype: "class",
        patternTag: "Residual Layer Container",
        description: "Orchestrates Pre-RMSNorm residual highways around GQA attention and gated SwiGLU MLP",
        attributes: [
          { visibility: "-", name: "attnNorm", type: "RMSNorm" },
          { visibility: "-", name: "ffnNorm", type: "RMSNorm" },
          { visibility: "-", name: "attention", type: "GroupedQueryAttention" },
          { visibility: "-", name: "feedForward", type: "SwiGLUFFN" }
        ],
        methods: [
          { visibility: "+", name: "forward", parameters: "x: Tensor, kvCache: KVCache", returnType: "Tensor" }
        ]
      },
      {
        name: "GroupedQueryAttention",
        stereotype: "class",
        patternTag: "Core Mixing Module",
        description: "Shares K/V heads across Query groups to slash memory bandwidth 4x-8x during decode",
        attributes: [
          { visibility: "-", name: "qHeads", type: "int (32)" },
          { visibility: "-", name: "kvHeads", type: "int (8)" },
          { visibility: "-", name: "rope", type: "RoPEPositioner" }
        ],
        methods: [
          { visibility: "+", name: "attend", parameters: "x: Tensor, cache: KVCache", returnType: "Tensor" }
        ]
      },
      {
        name: "RoPEPositioner",
        stereotype: "class",
        patternTag: "Relative Geometry",
        description: "Applies 2D channel pair rotations encoding purely relative (m - n) token offsets",
        attributes: [
          { visibility: "-", name: "thetaBase", type: "float (500000)" }
        ],
        methods: [
          { visibility: "+", name: "rotateQK", parameters: "q: Tensor, k: Tensor, pos: int", returnType: "Tuple<Tensor, Tensor>" }
        ]
      },
      {
        name: "KVCache",
        stereotype: "class",
        patternTag: "Paged Memory Pool",
        description: "Stores historical Key/Value pages so autoregressive decode runs O(N) instead of O(N^2)",
        attributes: [
          { visibility: "-", name: "pageBlocks", type: "Map<SeqId, List<KVPage>>" }
        ],
        methods: [
          { visibility: "+", name: "appendAndFetch", parameters: "k: Tensor, v: Tensor", returnType: "Tuple<Tensor, Tensor>" }
        ]
      },
      {
        name: "SwiGLUFFN",
        stereotype: "class",
        patternTag: "Gated Non-Linear MLP",
        description: "Combines SiLU gating branch element-wise with linear projection before down-projection",
        attributes: [
          { visibility: "-", name: "wGate", type: "Linear" },
          { visibility: "-", name: "wUp", type: "Linear" },
          { visibility: "-", name: "wDown", type: "Linear" }
        ],
        methods: [
          { visibility: "+", name: "forward", parameters: "x: Tensor", returnType: "Tensor" }
        ]
      }
    ],
    relationships: [
      { from: "TransformerBlock", to: "GroupedQueryAttention", type: "composition", label: "owns attn", multiplicity: "1" },
      { from: "TransformerBlock", to: "SwiGLUFFN", type: "composition", label: "owns mlp", multiplicity: "1" },
      { from: "GroupedQueryAttention", to: "RoPEPositioner", type: "composition", label: "rotates Q/K", multiplicity: "1" },
      { from: "GroupedQueryAttention", to: "KVCache", type: "dependency", label: "reads/writes", multiplicity: "1" }
    ]
  },

  "ai-ml-llms-rag-1": {
    title: "Modular Hybrid RAG Pipeline UML Architecture",
    subtitle: "Pluggable ACL-Filtered Retrievers, RRF Rank Combiner & Cross-Encoder Reranking",
    designPatterns: ["Strategy Pattern", "Decorator / Pipeline", "Facade Coordinator"],
    classes: [
      {
        name: "RagOrchestrator",
        stereotype: "class",
        patternTag: "Pipeline Facade",
        description: "Coordinates query rewriting, ACL-enforced hybrid retrieval, reranking, and cited generation",
        attributes: [
          { visibility: "-", name: "retrievers", type: "List<Retriever>" },
          { visibility: "-", name: "reranker", type: "RerankerStrategy" },
          { visibility: "-", name: "llm", type: "LlmClient" }
        ],
        methods: [
          { visibility: "+", name: "answerQuery", parameters: "query: str, userAcl: List<str>", returnType: "CitedResponse" }
        ]
      },
      {
        name: "Retriever",
        stereotype: "interface",
        patternTag: "Retrieval Contract",
        description: "Unified search contract enforcing mandatory tenant ACL pre-filtering before Top-K truncation",
        attributes: [],
        methods: [
          { visibility: "+", name: "search", parameters: "q: str, aclFilter: List<str>, k: int", returnType: "List<ChunkHit>" }
        ]
      },
      {
        name: "DenseVectorRetriever",
        stereotype: "class",
        patternTag: "HNSW Bi-Encoder",
        description: "Embeds queries semantically into quantized HNSW clusters with pre-filtered RBAC tags",
        attributes: [
          { visibility: "-", name: "embedder", type: "EmbeddingModel" }
        ],
        methods: [
          { visibility: "+", name: "search", parameters: "q: str, aclFilter: List<str>, k: int", returnType: "List<ChunkHit>" }
        ]
      },
      {
        name: "Bm25LexicalRetriever",
        stereotype: "class",
        patternTag: "Exact Keyword Engine",
        description: "Catches exact SKUs, error codes, and proper nouns missed by dense cosine search",
        attributes: [],
        methods: [
          { visibility: "+", name: "search", parameters: "q: str, aclFilter: List<str>, k: int", returnType: "List<ChunkHit>" }
        ]
      },
      {
        name: "RerankerStrategy",
        stereotype: "interface",
        patternTag: "Stage-2 Precision",
        description: "Cross-encodes Query + Candidate pairs side by side to select verified Top-5 Parent chunks",
        attributes: [],
        methods: [
          { visibility: "+", name: "rerank", parameters: "q: str, hits: List<ChunkHit>, topN: int", returnType: "List<ChunkHit>" }
        ]
      }
    ],
    relationships: [
      { from: "RagOrchestrator", to: "Retriever", type: "aggregation", label: "runs parallel", multiplicity: "1..*" },
      { from: "DenseVectorRetriever", to: "Retriever", type: "implements", label: "implements" },
      { from: "Bm25LexicalRetriever", to: "Retriever", type: "implements", label: "implements" },
      { from: "RagOrchestrator", to: "RerankerStrategy", type: "aggregation", label: "fuses & scores", multiplicity: "1" }
    ]
  },

  "ai-ml-mcp-architecture": {
    title: "Model Context Protocol (MCP) UML Architecture",
    subtitle: "Clean Host -> 1:1 Client -> Isolated Server Separation Over Pluggable JSON-RPC Transports",
    designPatterns: ["Adapter / Bridge", "Registry Facade", "Isolation Boundary"],
    classes: [
      {
        name: "McpHost",
        stereotype: "class",
        patternTag: "AI App Container",
        description: "IDE or Agent App managing LLM loop, user consent approvals, and multiple isolated MCP Clients",
        attributes: [
          { visibility: "-", name: "clients", type: "Map<ServerId, McpClient>" },
          { visibility: "-", name: "llmGateway", type: "LlmClient" }
        ],
        methods: [
          { visibility: "+", name: "aggregateApprovedTools", parameters: "userRole: Role", returnType: "List<ToolSchema>" }
        ]
      },
      {
        name: "McpClient",
        stereotype: "class",
        patternTag: "1:1 Protocol Bridge",
        description: "Maintains strict 1-to-1 capability negotiation and SHA-256 schema pinning per Server",
        attributes: [
          { visibility: "-", name: "transport", type: "McpTransport" },
          { visibility: "-", name: "pinnedHash", type: "str" }
        ],
        methods: [
          { visibility: "+", name: "callTool", parameters: "name: str, args: dict", returnType: "ToolResult" },
          { visibility: "+", name: "readResource", parameters: "uri: str", returnType: "ResourceBlob" }
        ]
      },
      {
        name: "McpTransport",
        stereotype: "interface",
        patternTag: "stdio / Streamable HTTP",
        description: "Pluggable JSON-RPC 2.0 channel separating local subprocess pipes from OAuth cloud streams",
        attributes: [],
        methods: [
          { visibility: "+", name: "sendRpc", parameters: "method: str, params: dict", returnType: "JsonRpcReply" }
        ]
      },
      {
        name: "McpServer",
        stereotype: "class",
        patternTag: "Capability Provider",
        description: "Standalone process wrapping Jira, Postgres, or GitHub behind Tools, Resources & Prompts",
        attributes: [
          { visibility: "-", name: "tools", type: "List<McpTool>" },
          { visibility: "-", name: "resources", type: "List<McpResource>" }
        ],
        methods: [
          { visibility: "+", name: "handleRpc", parameters: "req: JsonRpcReq", returnType: "JsonRpcReply" }
        ]
      },
      {
        name: "McpTool",
        stereotype: "class",
        patternTag: "Model-Controlled Op",
        description: "Executable capability typed with JSON Schema arguments and idempotent guardrails",
        attributes: [
          { visibility: "+", name: "name", type: "str" },
          { visibility: "+", name: "inputSchema", type: "JsonSchema" }
        ],
        methods: [
          { visibility: "+", name: "execute", parameters: "args: dict", returnType: "ToolResult" }
        ]
      }
    ],
    relationships: [
      { from: "McpHost", to: "McpClient", type: "composition", label: "isolates 1:1", multiplicity: "1..*" },
      { from: "McpClient", to: "McpTransport", type: "aggregation", label: "uses", multiplicity: "1" },
      { from: "McpClient", to: "McpServer", type: "dependency", label: "JSON-RPC 2.0", multiplicity: "1" },
      { from: "McpServer", to: "McpTool", type: "composition", label: "exposes", multiplicity: "0..*" }
    ]
  },

  "ai-ml-state-graphs": {
    title: "Stateful Cyclic Agent Engine UML Architecture",
    subtitle: "Typed State + Checkpointer Time-Travel Persistence + Circuit Breaker Guards",
    designPatterns: ["State Machine", "Memento (Checkpoint)", "Circuit Breaker"],
    classes: [
      {
        name: "StateGraphEngine",
        stereotype: "class",
        patternTag: "Cyclic Orchestrator",
        description: "Executes nodes, applies state reducers, evaluates conditional edges & persists supersteps",
        attributes: [
          { visibility: "-", name: "nodes", type: "Map<NodeId, AgentNode>" },
          { visibility: "-", name: "checkpointer", type: "Checkpointer" },
          { visibility: "-", name: "breaker", type: "AgentCircuitBreaker" }
        ],
        methods: [
          { visibility: "+", name: "invokeOrResume", parameters: "threadId: str, input: dict", returnType: "AgentState" }
        ]
      },
      {
        name: "AgentState",
        stereotype: "class",
        patternTag: "Reducer Shared State",
        description: "Tracks message history, remaining USD/step budgets & artifact pointers cleanly across steps",
        attributes: [
          { visibility: "+", name: "threadId", type: "str" },
          { visibility: "+", name: "messages", type: "List<Message>" },
          { visibility: "+", name: "stepCount", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "applyReducer", parameters: "delta: StateDelta", returnType: "AgentState" }
        ]
      },
      {
        name: "Checkpointer",
        stereotype: "interface",
        patternTag: "Memento Persistence",
        description: "Saves immutable snapshot per superstep unlocking pause/HITL resume and time-travel replay",
        attributes: [],
        methods: [
          { visibility: "+", name: "saveSnapshot", parameters: "threadId: str, state: AgentState", returnType: "CheckpointId" },
          { visibility: "+", name: "loadLatest", parameters: "threadId: str", returnType: "AgentState" }
        ]
      },
      {
        name: "AgentNode",
        stereotype: "interface",
        patternTag: "Graph Step Worker",
        description: "Discrete LLM planner, RAG fetcher, MCP executor, or human interrupt boundary",
        attributes: [],
        methods: [
          { visibility: "+", name: "run", parameters: "state: AgentState", returnType: "StateDelta" }
        ]
      },
      {
        name: "AgentCircuitBreaker",
        stereotype: "class",
        patternTag: "Loop & Cost Guard",
        description: "Detects duplicate repeating tool signatures and enforces hard step/dollar ceilings",
        attributes: [
          { visibility: "-", name: "maxSteps", type: "int" },
          { visibility: "-", name: "seenCalls", type: "Set<Tuple>" }
        ],
        methods: [
          { visibility: "+", name: "assertSafe", parameters: "state: AgentState, call: ToolCall", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "StateGraphEngine", to: "AgentNode", type: "aggregation", label: "dispatches", multiplicity: "1..*" },
      { from: "StateGraphEngine", to: "Checkpointer", type: "aggregation", label: "snapshots", multiplicity: "1" },
      { from: "StateGraphEngine", to: "AgentCircuitBreaker", type: "composition", label: "guards", multiplicity: "1" },
      { from: "StateGraphEngine", to: "AgentState", type: "dependency", label: "reduces", multiplicity: "1" }
    ]
  },

  "ai-ml-multi-agent": {
    title: "Multi-Agent Supervisor & Handoff UML Architecture",
    subtitle: "Least-Privilege Sub-Agent Isolation With Typed Subtask Delegation",
    designPatterns: ["Mediator / Supervisor", "Chain of Responsibility Handoff"],
    classes: [
      {
        name: "SupervisorOrchestrator",
        stereotype: "class",
        patternTag: "Central Router & Synthesizer",
        description: "Decomposes complex goals into clean typed subtasks without polluting workers with raw noise",
        attributes: [
          { visibility: "-", name: "specialists", type: "Map<Domain, SpecialistAgent>" },
          { visibility: "-", name: "plannerLlm", type: "LlmClient" }
        ],
        methods: [
          { visibility: "+", name: "solveGoal", parameters: "goal: str, callerAcl: Role", returnType: "FinalReport" }
        ]
      },
      {
        name: "SpecialistAgent",
        stereotype: "abstract",
        patternTag: "Bounded Domain Worker",
        description: "Owns < 10 focused MCP tools, isolated system persona & strict permission boundary",
        attributes: [
          { visibility: "#", name: "scopedTools", type: "List<McpTool>" },
          { visibility: "#", name: "maxTurns", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "executeTask", parameters: "task: SubTaskSpec", returnType: "TypedArtifact" }
        ]
      },
      {
        name: "BillingSpecialistAgent",
        stereotype: "class",
        patternTag: "Financial Sub-Agent",
        description: "Handles Stripe refunds & invoice lookups guarded by Tier-2 HITL gates",
        attributes: [],
        methods: [
          { visibility: "+", name: "executeTask", parameters: "task: SubTaskSpec", returnType: "TypedArtifact" }
        ]
      },
      {
        name: "TechDebugAgent",
        stereotype: "class",
        patternTag: "Read-Only Investigator",
        description: "Queries observability logs, RAG runbooks & codebases safely without write access",
        attributes: [],
        methods: [
          { visibility: "+", name: "executeTask", parameters: "task: SubTaskSpec", returnType: "TypedArtifact" }
        ]
      }
    ],
    relationships: [
      { from: "SupervisorOrchestrator", to: "SpecialistAgent", type: "aggregation", label: "delegates/hands off", multiplicity: "1..*" },
      { from: "BillingSpecialistAgent", to: "SpecialistAgent", type: "extends", label: "extends" },
      { from: "TechDebugAgent", to: "SpecialistAgent", type: "extends", label: "extends" }
    ]
  },

  "ai-ml-a2a-protocol": {
    title: "Agent-to-Agent (A2A) + MCP Hybrid Architecture UML",
    subtitle: "Horizontal Peer Task Collaboration (A2A) Paired With Vertical Tool Access (MCP)",
    designPatterns: ["Facade Discovery", "Asynchronous Task Proxy", "Bridge"],
    classes: [
      {
        name: "A2AClientAgent",
        stereotype: "class",
        patternTag: "Calling Coordinator",
        description: "Discovers remote capabilities via Agent Cards and submits stateful async Tasks over HTTPS",
        attributes: [
          { visibility: "-", name: "knownCards", type: "Map<Uri, AgentCard>" }
        ],
        methods: [
          { visibility: "+", name: "discoverCard", parameters: "wellKnownUrl: str", returnType: "AgentCard" },
          { visibility: "+", name: "sendTask", parameters: "payload: TaskInput", returnType: "Stream<TaskArtifact>" }
        ]
      },
      {
        name: "AgentCard",
        stereotype: "class",
        patternTag: "/.well-known/agent.json",
        description: "Signed capability manifest advertising skills, OAuth2 schemes & streaming support",
        attributes: [
          { visibility: "+", name: "name", type: "str" },
          { visibility: "+", name: "skills", type: "List<AgentSkill>" },
          { visibility: "+", name: "authSchemes", type: "List<OAuthConfig>" }
        ],
        methods: []
      },
      {
        name: "RemoteA2AServer",
        stereotype: "class",
        patternTag: "Opaque Peer Service",
        description: "Runs autonomous multi-turn workflow internally without exposing private prompts or DBs",
        attributes: [
          { visibility: "-", name: "tasks", type: "Map<TaskId, A2ATask>" },
          { visibility: "-", name: "internalMcp", type: "McpHost" }
        ],
        methods: [
          { visibility: "+", name: "handleTaskRpc", parameters: "req: TaskSendParams", returnType: "A2ATask" }
        ]
      },
      {
        name: "A2ATask",
        stereotype: "class",
        patternTag: "Long-Running Lifecycle",
        description: "Tracks state transitions (submitted -> working -> input-required -> completed)",
        attributes: [
          { visibility: "+", name: "taskId", type: "UUID" },
          { visibility: "+", name: "state", type: "TaskStatus" },
          { visibility: "+", name: "artifacts", type: "List<TaskArtifact>" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "A2AClientAgent", to: "AgentCard", type: "dependency", label: "discovers", multiplicity: "1..*" },
      { from: "A2AClientAgent", to: "RemoteA2AServer", type: "dependency", label: "A2A JSON-RPC", multiplicity: "1" },
      { from: "RemoteA2AServer", to: "A2ATask", type: "composition", label: "manages", multiplicity: "0..*" }
    ]
  },

  "ai-ml-long-term-memory": {
    title: "Long-Term Cognitive Agent Memory UML Architecture",
    subtitle: "Separating Semantic Facts, Episodic Traces & Procedural Rules With Async Consolidation",
    designPatterns: ["Repository Strategy", "Observer Async Extraction"],
    classes: [
      {
        name: "MemoryCoordinator",
        stereotype: "class",
        patternTag: "Unified Context Builder",
        description: "Fuses recency/relevance memories strictly scoped by tenantId + userId on read",
        attributes: [
          { visibility: "-", name: "stores", type: "List<MemoryStore>" },
          { visibility: "-", name: "consolidator", type: "AsyncConsolidator" }
        ],
        methods: [
          { visibility: "+", name: "recallContext", parameters: "userId: str, query: str", returnType: "MemorySlice" },
          { visibility: "+", name: "enqueueTurn", parameters: "userId: str, turn: TurnLog", returnType: "void" }
        ]
      },
      {
        name: "MemoryStore",
        stereotype: "interface",
        patternTag: "Cognitive Store Contract",
        description: "Tenant-isolated read/upsert interface supporting semantic ranking & decay",
        attributes: [],
        methods: [
          { visibility: "+", name: "search", parameters: "userId: str, query: str, k: int", returnType: "List<MemoryFact>" }
        ]
      },
      {
        name: "SemanticVectorGraphStore",
        stereotype: "class",
        patternTag: "Temporal Facts + Graph",
        description: "Tracks stable user preferences & valid_from/valid_until entity relationships",
        attributes: [],
        methods: [
          { visibility: "+", name: "search", parameters: "userId: str, query: str, k: int", returnType: "List<MemoryFact>" }
        ]
      },
      {
        name: "EpisodicTraceStore",
        stereotype: "class",
        patternTag: "Past Experience Log",
        description: "Stores timestamped resolved bug-fix or support outcomes for few-shot recall",
        attributes: [],
        methods: [
          { visibility: "+", name: "search", parameters: "userId: str, query: str, k: int", returnType: "List<MemoryFact>" }
        ]
      },
      {
        name: "AsyncConsolidator",
        stereotype: "class",
        patternTag: "ADD / UPDATE Diff Worker",
        description: "Resolves contradictions offline after chat reply completes (0ms user latency tax)",
        attributes: [],
        methods: [
          { visibility: "+", name: "reconcileFacts", parameters: "oldFacts: List, turn: TurnLog", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "MemoryCoordinator", to: "MemoryStore", type: "aggregation", label: "queries", multiplicity: "1..*" },
      { from: "SemanticVectorGraphStore", to: "MemoryStore", type: "implements", label: "implements" },
      { from: "EpisodicTraceStore", to: "MemoryStore", type: "implements", label: "implements" },
      { from: "MemoryCoordinator", to: "AsyncConsolidator", type: "dependency", label: "dispatches async", multiplicity: "1" }
    ]
  },

  "ai-ml-recovery-rollback": {
    title: "Agent Saga Compensation & Idempotency UML Architecture",
    subtitle: "Crash-Safe Replay With Idempotency Ledger + LIFO Compensating Rollbacks",
    designPatterns: ["Command + Undo Saga", "Idempotent Receiver"],
    classes: [
      {
        name: "IdempotentSagaRunner",
        stereotype: "class",
        patternTag: "Durable Step Coordinator",
        description: "Prevents duplicate side-effects on crash replay and compensates LIFO when late steps fail",
        attributes: [
          { visibility: "-", name: "ledger", type: "IdempotencyLedger" },
          { visibility: "-", name: "undoStack", type: "Deque<CompensationAction>" }
        ],
        methods: [
          { visibility: "+", name: "executeStep", parameters: "key: str, cmd: ReversibleTool", returnType: "StepResult" },
          { visibility: "+", name: "rollbackAll", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "IdempotencyLedger",
        stereotype: "class",
        patternTag: "Unique Key Store",
        description: "Persists {thread_id:step_idx:hash -> result_json} atomically in Postgres",
        attributes: [],
        methods: [
          { visibility: "+", name: "getOrLock", parameters: "idemKey: str", returnType: "Optional<StepResult>" },
          { visibility: "+", name: "commit", parameters: "idemKey: str, res: StepResult", returnType: "void" }
        ]
      },
      {
        name: "ReversibleTool",
        stereotype: "interface",
        patternTag: "Paired Forward/Undo",
        description: "Every mutating SaaS tool binds its explicit compensating rollback action cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "apply", parameters: "idemKey: str, args: dict", returnType: "StepResult" },
          { visibility: "+", name: "compensate", parameters: "priorRes: StepResult", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "IdempotentSagaRunner", to: "IdempotencyLedger", type: "aggregation", label: "dedupes via", multiplicity: "1" },
      { from: "IdempotentSagaRunner", to: "ReversibleTool", type: "dependency", label: "executes/reverses", multiplicity: "1..*" }
    ]
  },

  "ai-ml-case-multiagent": {
    title: "Enterprise Multi-Agent Platform Core UML Architecture",
    subtitle: "Security Gateway, Checkpointed Graph Orchestrator, MCP Registry, HITL & OTel",
    designPatterns: ["Gateway Interceptor", "StateGraph Memento", "Registry + Saga"],
    classes: [
      {
        name: "GuardrailGateway",
        stereotype: "class",
        patternTag: "Ingress / Egress Shield",
        description: "Enforces PII masking, injection detection, per-session USD caps & RBAC tool filtering",
        attributes: [
          { visibility: "-", name: "dlpScanner", type: "PiiRedactor" },
          { visibility: "-", name: "budgetTracker", type: "UsdCapGuard" }
        ],
        methods: [
          { visibility: "+", name: "sanitizeAndAuthorize", parameters: "msg: str, jwt: str", returnType: "SafeContext" }
        ]
      },
      {
        name: "OrchestratorGraph",
        stereotype: "class",
        patternTag: "Checkpointed StateGraph",
        description: "Routes specialist nodes, saves state snapshots & coordinates peer A2A handoffs",
        attributes: [
          { visibility: "-", name: "mcpRegistry", type: "ScopedMcpRegistry" },
          { visibility: "-", name: "hitlGate", type: "HitlApprovalGate" }
        ],
        methods: [
          { visibility: "+", name: "stepOrResume", parameters: "threadId: str, ctx: SafeContext", returnType: "RunOutcome" }
        ]
      },
      {
        name: "ScopedMcpRegistry",
        stereotype: "class",
        patternTag: "Least-Privilege Tools",
        description: "Resolves ONLY JWT-permitted MCP tools pinned via verified SHA-256 schema digests",
        attributes: [],
        methods: [
          { visibility: "+", name: "toolsForRole", parameters: "role: Role", returnType: "List<McpTool>" }
        ]
      },
      {
        name: "HitlApprovalGate",
        stereotype: "class",
        patternTag: "Tier-2 Pause/Resume",
        description: "Suspends high-risk financial/DB writes to Slack/UI cleanly releasing worker threads",
        attributes: [],
        methods: [
          { visibility: "+", name: "pauseForHuman", parameters: "threadId: str, call: ToolCall", returnType: "PauseToken" }
        ]
      },
      {
        name: "OtelEvalExporter",
        stereotype: "class",
        patternTag: "Tracing & Live Evals",
        description: "Streams hierarchical gen_ai.* token/latency spans to Langfuse & async judge samplers",
        attributes: [],
        methods: [
          { visibility: "+", name: "emitTrace", parameters: "threadId: str, spans: List<Span>", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "GuardrailGateway", to: "OrchestratorGraph", type: "dependency", label: "forwards safe ctx", multiplicity: "1" },
      { from: "OrchestratorGraph", to: "ScopedMcpRegistry", type: "aggregation", label: "fetches scoped tools", multiplicity: "1" },
      { from: "OrchestratorGraph", to: "HitlApprovalGate", type: "aggregation", label: "pauses Tier-2", multiplicity: "1" },
      { from: "OrchestratorGraph", to: "OtelEvalExporter", type: "dependency", label: "streams spans", multiplicity: "1" }
    ]
  }
};
