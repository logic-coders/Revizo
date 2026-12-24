import { SDVisualDiagram, XYPlotSpec } from "@/types";

function linspace(min: number, max: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => min + (i * (max - min)) / (n - 1));
}

const xsAct = linspace(-4, 4, 81);
const xsLoss = linspace(0.5, 10, 40);
const xsProb = linspace(-4, 4, 81);
const xsGini = linspace(0.01, 0.99, 60);
const xsReg = linspace(-2.5, 2.5, 61);
const xsGd = linspace(-3, 7, 81);

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

function gelu(x: number): number {
  return 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x * x * x)));
}

function normalPdf(x: number, mu = 0, sigma = 1): number {
  return (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((x - mu) / sigma) ** 2);
}

function gdPath(lr: number, w0 = -2.0, steps = 8): [number, number][] {
  const pts: [number, number][] = [];
  let w = w0;
  for (let i = 0; i <= steps; i++) {
    const loss = (w - 3) ** 2;
    pts.push([w, Math.min(loss, 28)]);
    w = w - lr * 2 * (w - 3);
  }
  return pts;
}

/**
 * Exact mathematically computed X-Y plots for AI/ML fundamentals, training curves,
 * activations, probability, decision boundaries & evaluation metrics.
 */
export const aimlXyPlots: Record<string, XYPlotSpec[]> = {
  "ai-ml-neural-networks-1": [
    {
      title: "Activation Functions: ReLU vs GELU vs Sigmoid vs Tanh",
      subtitle: "Click any legend chip to isolate curves — notice Sigmoid saturates flat past |x| > 3",
      xLabel: "Input logit (x)",
      yLabel: "Output f(x)",
      xMin: -4,
      xMax: 4,
      yMin: -1.5,
      yMax: 4,
      series: [
        { label: "ReLU", color: "#38bdf8", points: xsAct.map((x) => [x, Math.max(0, x)]) },
        { label: "GELU (Transformers)", color: "#34d399", points: xsAct.map((x) => [x, gelu(x)]) },
        { label: "Tanh", color: "#a78bfa", dashed: true, points: xsAct.map((x) => [x, Math.tanh(x)]) },
        { label: "Sigmoid", color: "#f59e0b", dashed: true, points: xsAct.map((x) => [x, sigmoid(x)]) },
      ],
      annotations: [
        { x: 0, y: 0, label: "ReLU kink (dead if x<0)", color: "#38bdf8" },
        { x: 3.1, y: 0.96, label: "Sigmoid saturates (~0 grad)", color: "#f59e0b" },
      ],
      caption:
        "Modern LLMs prefer smooth non-monotonic activations like **GELU / SwiGLU** because small negative values still carry non-zero gradient flow.",
    },
  ],

  "ai-ml-backprop-optimizers": [
    {
      title: "Gradient Magnitude: Why Sigmoid Vanishes vs ReLU",
      subtitle: "Exact first derivatives f'(x) — multiplying 0.25 across 20 layers gives 0.25²⁰ ≈ 10⁻¹²!",
      xLabel: "Pre-activation (x)",
      yLabel: "Derivative f'(x)",
      xMin: -4,
      xMax: 4,
      yMin: 0,
      yMax: 1.15,
      series: [
        { label: "ReLU'(x)", color: "#38bdf8", points: xsAct.map((x) => [x, x > 0 ? 1 : 0]) },
        {
          label: "Tanh'(x) = 1 - tanh²(x)",
          color: "#a78bfa",
          points: xsAct.map((x) => [x, 1 - Math.tanh(x) ** 2]),
        },
        {
          label: "Sigmoid'(x) (max 0.25!)",
          color: "#f87171",
          points: xsAct.map((x) => {
            const s = sigmoid(x);
            return [x, s * (1 - s)];
          }),
        },
      ],
      annotations: [{ x: 0, y: 0.25, label: "Max σ'(0) = 0.25", color: "#f87171" }],
      caption:
        "Sigmoid's derivative peaks at only **0.25**, causing deep gradients to vanish exponentially — motivating ReLU, Residual skip connections, and LayerNorm/RMSNorm.",
    },
  ],

  "aiml-math-optimization": [
    {
      title: "Gradient Descent Learning Rate on L(w) = (w − 3)²",
      subtitle: "Exact trajectory starting from w₀ = −2. Stability threshold is η < 1.0 (for a = 2)",
      xLabel: "Parameter weight (w)",
      yLabel: "Loss L(w)",
      xMin: -3,
      xMax: 7,
      yMin: 0,
      yMax: 28,
      series: [
        { label: "Loss Bowl (w−3)²", color: "#64748b", points: xsGd.map((w) => [w, (w - 3) ** 2]) },
        { label: "Slow (η = 0.1)", color: "#38bdf8", points: gdPath(0.1) },
        { label: "Optimal (η = 0.4)", color: "#34d399", points: gdPath(0.4) },
        { label: "Overshoot / Diverging (η = 1.05)", color: "#f87171", dashed: true, points: gdPath(1.05, -2, 5) },
      ],
      annotations: [{ x: 3, y: 0, label: "Global Min (w*=3)", color: "#34d399" }],
      caption:
        "Too small `η` wastes epochs crawling toward `w* = 3`; past `η = 1.0`, every step jumps **further** up the opposite wall straight to `NaN`.",
    },
  ],

  "ai-ml-bias-variance": [
    {
      title: "Bias–Variance Trade-Off (Training vs Validation Error)",
      subtitle: "U-shaped validation error separates Underfitting (left) from Overfitting (right)",
      xLabel: "Model Complexity →",
      yLabel: "Prediction Error",
      xMin: 0.5,
      xMax: 10,
      yMin: 0,
      yMax: 1.0,
      series: [
        {
          label: "Validation / Test Error",
          color: "#f87171",
          points: xsLoss.map((c) => [c, 0.14 + 0.65 * Math.exp(-0.55 * c) + 0.011 * (c - 3.6) * Math.max(0, c - 3.6)]),
        },
        {
          label: "Training Error",
          color: "#38bdf8",
          points: xsLoss.map((c) => [c, 0.04 + 0.72 * Math.exp(-0.62 * c)]),
        },
        {
          label: "Irreducible Noise",
          color: "#94a3b8",
          dashed: true,
          points: xsLoss.map((c) => [c, 0.14]),
        },
      ],
      annotations: [
        { x: 1.3, y: 0.49, label: "Underfit (High Bias)", color: "#fbbf24" },
        { x: 4.5, y: 0.2, label: "Sweet Spot", color: "#34d399" },
        { x: 8.6, y: 0.42, label: "Overfit (High Variance)", color: "#f87171" },
      ],
      caption:
        "Stop training / add regularization right at the **validation valley** — beyond it, training loss keeps dropping purely from memorizing noise.",
    },
  ],

  "ai-ml-model-training-1": [
    {
      title: "L1 (Lasso) vs L2 (Ridge) Regularization Penalty Shapes",
      subtitle: "Compare constant slope of |w| (pushes weights to exact 0) vs smooth parabola w²",
      xLabel: "Weight value (w)",
      yLabel: "Penalty Cost",
      xMin: -2.5,
      xMax: 2.5,
      yMin: 0,
      yMax: 6.5,
      series: [
        { label: "L2 Penalty (w²)", color: "#38bdf8", points: xsReg.map((w) => [w, w * w]) },
        { label: "L1 Penalty (|w|)", color: "#34d399", points: xsReg.map((w) => [w, Math.abs(w)]) },
      ],
      annotations: [{ x: 0, y: 0, label: "L1 kink → exact 0 sparsity", color: "#34d399" }],
      caption:
        "L2 shrinks large weights hard but leaves small ones non-zero; L1's constant slope pushes irrelevant weights all the way to **`0.0` (feature selection)**.",
    },
  ],

  "ai-ml-linear-logistic-math": [
    {
      title: "Logistic Sigmoid Probability vs Raw Linear Score",
      subtitle: "Sigmoid squashes unbounded logit z ∈ (−∞, +∞) smoothly into probability p ∈ (0, 1)",
      xLabel: "Linear score (z = w·x + b)",
      yLabel: "Predicted Probability p(y=1|x)",
      xMin: -4,
      xMax: 4,
      yMin: -0.2,
      yMax: 1.2,
      series: [
        { label: "Sigmoid σ(z)", color: "#34d399", points: xsProb.map((z) => [z, sigmoid(z)]) },
        {
          label: "Unbounded Linear (clipped)",
          color: "#f87171",
          dashed: true,
          points: xsProb.map((z) => [z, Math.max(-0.2, Math.min(1.2, 0.5 + 0.25 * z))]),
        },
      ],
      annotations: [{ x: 0, y: 0.5, label: "Decision Boundary (z=0, p=0.5)", color: "#fcd34d" }],
      caption:
        "Linear regression outputs invalid probabilities `<0` or `>1` and gets pulled by outliers; Sigmoid + Log-Loss stays calibrated inside `(0, 1)`.",
    },
  ],

  "ai-ml-entropy-gini": [
    {
      title: "Decision Tree Split Criteria: Gini Impurity vs Entropy (Binary)",
      subtitle: "Both peak at p = 0.5 (50/50 mixed node) and hit 0.0 when a node is completely pure",
      xLabel: "Positive class fraction (p)",
      yLabel: "Impurity",
      xMin: 0,
      xMax: 1,
      yMin: 0,
      yMax: 1.05,
      series: [
        {
          label: "Entropy  −∑ p log₂ p",
          color: "#38bdf8",
          points: xsGini.map((p) => [p, -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p))]),
        },
        {
          label: "Gini  2p(1−p)",
          color: "#34d399",
          points: xsGini.map((p) => [p, 2 * p * (1 - p)]),
        },
      ],
      annotations: [
        { x: 0.5, y: 1.0, label: "Max Entropy = 1.0 bit", color: "#38bdf8" },
        { x: 0.5, y: 0.5, label: "Max Gini = 0.5", color: "#34d399" },
      ],
      caption:
        "Gini avoids computing `log₂()`, making it slightly faster (default in scikit-learn), while yielding nearly identical tree splits to Entropy in practice.",
    },
  ],

  "ai-ml-eval-metrics": [
    {
      title: "ROC Curve: Strong Model vs Weak Model vs Random Guessing",
      subtitle: "Area Under Curve (AUC) = probability a random positive ranks above a random negative",
      xLabel: "False Positive Rate (FPR)",
      yLabel: "True Positive Rate (Recall)",
      xMin: 0,
      xMax: 1,
      yMin: 0,
      yMax: 1,
      series: [
        {
          label: "Strong Model (AUC ≈ 0.94)",
          color: "#34d399",
          points: linspace(0, 1, 41).map((x) => [x, Math.pow(x, 0.14)]),
        },
        {
          label: "Weak Model (AUC ≈ 0.72)",
          color: "#38bdf8",
          points: linspace(0, 1, 41).map((x) => [x, Math.pow(x, 0.45)]),
        },
        {
          label: "Random Guess (AUC = 0.50)",
          color: "#94a3b8",
          dashed: true,
          points: [[0, 0], [1, 1]],
        },
      ],
      annotations: [{ x: 0.1, y: 0.78, label: "Ideal top-left corner", color: "#34d399" }],
      caption:
        "For severely imbalanced datasets (`0.1%` fraud), always inspect **PR-AUC (Precision vs Recall)** alongside ROC-AUC.",
    },
  ],

  "aiml-math-probability": [
    {
      title: "Gaussian (Normal) PDF — Effect of Variance σ²",
      subtitle: "Exact density (1 / √(2πσ²)) · exp(−x² / 2σ²): smaller σ spikes taller & narrower",
      xLabel: "Value (x)",
      yLabel: "Probability Density f(x)",
      xMin: -4,
      xMax: 4,
      yMin: 0,
      yMax: 0.75,
      series: [
        { label: "σ = 0.6 (Sharp)", color: "#34d399", points: xsProb.map((x) => [x, normalPdf(x, 0, 0.6)]) },
        { label: "σ = 1.0 (Standard Normal)", color: "#38bdf8", points: xsProb.map((x) => [x, normalPdf(x, 0, 1.0)]) },
        { label: "σ = 1.8 (Wide Spread)", color: "#f59e0b", dashed: true, points: xsProb.map((x) => [x, normalPdf(x, 0, 1.8)]) },
      ],
      caption:
        "Total area under every curve equals exactly **1.0**. Around `μ`, `±1σ` covers **68.3%**, `±2σ` **95.4%**, and `±3σ` **99.7%**.",
    },
  ],

  "aiml-nlp-language-modeling": [
    {
      title: "Softmax Temperature Scaling (T = 0.5 vs 1.0 vs 2.0)",
      subtitle: "Applied to sample token logits [4.0, 3.0, 2.0, 1.0, 0.5] — lower T concentrates probability!",
      xLabel: "Token rank (0 = highest logit)",
      yLabel: "Sampling Probability",
      xMin: 0,
      xMax: 4,
      yMin: 0,
      yMax: 0.9,
      series: (() => {
        const logits = [4.0, 3.0, 2.0, 1.0, 0.5];
        const sm = (T: number): [number, number][] => {
          const ex = logits.map((z) => Math.exp(z / T));
          const sum = ex.reduce((a, b) => a + b, 0);
          return ex.map((v, i) => [i, v / sum]);
        };
        return [
          { label: "Focused (T = 0.5)", color: "#34d399", points: sm(0.5) },
          { label: "Standard (T = 1.0)", color: "#38bdf8", points: sm(1.0) },
          { label: "Creative / Flat (T = 2.0)", color: "#f59e0b", dashed: true, points: sm(2.0) },
        ];
      })(),
      caption:
        "`T → 0` approaches deterministic **Greedy (`argmax`)**; higher `T` lifts tail tokens so combine with **Top-P (Nucleus)** to filter gibberish.",
    },
  ],

  "aiml-ml-perceptron": [
    {
      title: "Why a Single Linear Perceptron Fails on XOR",
      subtitle: "No single straight line separates teal (1) from red (0) — hidden layers bend the space!",
      xLabel: "Input x₁",
      yLabel: "Input x₂",
      xMin: -0.3,
      xMax: 1.3,
      yMin: -0.3,
      yMax: 1.3,
      series: [
        { label: "Attempted Linear Cut (Fails!)", color: "#f59e0b", dashed: true, points: [[-0.2, 0.7], [1.2, 0.3]] },
      ],
      scatter: [
        { x: 0, y: 0, color: "#f87171", label: "(0,0) → 0" },
        { x: 1, y: 1, color: "#f87171", label: "(1,1) → 0" },
        { x: 0, y: 1, color: "#34d399", label: "(0,1) → 1" },
        { x: 1, y: 0, color: "#34d399", label: "(1,0) → 1" },
      ],
      caption:
        "A **2-layer MLP with ReLU** solves XOR by combining `OR` and `NAND` hidden neurons so classes become linearly separable in the hidden layer.",
    },
  ],
};

/**
 * Concept-matched SDConceptVisualizer architecture & flow diagrams for key AI/ML
 * and Agentic AI topics that previously had zero diagrams.
 */
export const aimlRichVisuals: Record<string, SDVisualDiagram[]> = {
  "aiml-agent-core-architecture": [
    {
      kind: "sequence",
      title: "Bounded AI Agent Execution Loop (With Safety Guards)",
      subtitle: "Step through Perceive → Plan → Guard → Tool Call → External Verify → Answer",
      actors: ["User", "Agent Loop", "Guard / Policy", "MCP Tool"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Goal + State", note: "Check max_steps & budget", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Proposed Tool Call", note: "Schema, loop hash, RBAC", tone: "warn" },
        { step: 3, from: 2, to: 3, label: "Execute Typed Tool", note: "Timeout + Idempotency key", tone: "accent" },
        { step: 4, from: 3, to: 1, label: "Structured Observation", note: "Truncate huge payloads", tone: "success", dashed: true },
        { step: 5, from: 1, to: 0, label: "Final Cited Answer", note: "Or escalate cleanly!", tone: "success", dashed: true },
      ],
    },
  ],

  "aiml-agent-frameworks": [
    {
      kind: "dual-topology",
      title: "DAG Chain (LangChain) vs Cyclic Durable State Graph (LangGraph)",
      subtitle: "Why autonomous agents require loops, reducers & Postgres checkpointing",
      leftPanel: {
        label: "Fixed DAG Pipeline",
        badge: "No Cycles",
        tone: "accent",
        nodes: [
          { id: "p", label: "Prompt", sub: "Step 1", shape: "client", x: 58, y: 112 },
          { id: "r", label: "Retrieve", sub: "Step 2", shape: "db", x: 184, y: 112 },
          { id: "l", label: "LLM Out", sub: "Done", shape: "server", x: 306, y: 112 },
        ],
        edges: [
          { from: "p", to: "r", label: "Fixed", tone: "accent" },
          { from: "r", to: "l", label: "1 pass", tone: "success" },
        ],
        caption: "Fast, deterministic, cheap — ideal when workflow steps never branch back.",
      },
      rightPanel: {
        label: "Cyclic State Graph",
        badge: "Durable + HITL",
        tone: "success",
        nodes: [
          { id: "pl", label: "Planner", sub: "Router", shape: "server", x: 64, y: 66 },
          { id: "tl", label: "Tool Node", sub: "Retry loop", shape: "queue", x: 230, y: 66 },
          { id: "cp", label: "PG Checkpt", sub: "Crash-safe", shape: "db", x: 64, y: 162 },
          { id: "hi", label: "HITL Gate", sub: "interrupt()", shape: "shield", x: 230, y: 162 },
        ],
        edges: [
          { from: "pl", to: "tl", label: "Call", tone: "accent" },
          { from: "tl", to: "pl", label: "Verify", dashed: true, tone: "warn" },
          { from: "pl", to: "cp", label: "Persist", tone: "success" },
          { from: "tl", to: "hi", label: "High risk", tone: "danger" },
        ],
        caption: "Survives crashes, pauses cleanly for hours awaiting human approval.",
      },
    },
  ],

  "aiml-agent-end-to-end-app": [
    {
      kind: "sequence",
      title: "Production Coding Agent Trace (PR Fix + Sandbox + HITL)",
      subtitle: "Probabilistic LLM brain enclosed inside deterministic security & test rails",
      actors: ["Dev UI (SSE)", "Graph Orchestrator", "Firecracker VM", "HITL / GitHub"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Fix failing test", note: "User OBO JWT + quota", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Patch & Run pytest", note: "Isolated microVM!", tone: "warn" },
        { step: 3, from: 2, to: 1, label: "Tests GREEN (14/14)", note: "External verifier", tone: "success", dashed: true },
        { step: 4, from: 1, to: 3, label: "Pause: Approve Push?", note: "Checkpoint persisted", tone: "warn" },
        { step: 5, from: 3, to: 0, label: "PR #413 Opened", note: "Stream summary + $0.04", tone: "success", dashed: true },
      ],
    },
  ],

  "ai-ml-lora-qlora": [
    {
      kind: "dual-topology",
      title: "Full Fine-Tuning (>1 TB VRAM) vs QLoRA (48 GB Single GPU)",
      subtitle: "Freezing base weights in NF4 while training <1% low-rank BF16 adapters",
      leftPanel: {
        label: "Full Fine-Tuning",
        badge: "100% Params",
        tone: "danger",
        nodes: [
          { id: "w", label: "W (70B)", sub: "FP16 + Grads", shape: "db", x: 112, y: 74 },
          { id: "o", label: "AdamW State", sub: "m + v (~840 GB)", shape: "server", x: 112, y: 162 },
        ],
        edges: [{ from: "w", to: "o", label: "~16 B/param", tone: "danger" }],
        caption: "Requires multi-node H100 cluster even for a small domain update.",
      },
      rightPanel: {
        label: "QLoRA Adapter",
        badge: "<1% Trainable",
        tone: "success",
        nodes: [
          { id: "w0", label: "Frozen W₀", sub: "4-bit NF4", shape: "db", x: 74, y: 112 },
          { id: "ba", label: "B × A (BF16)", sub: "rank r = 16", shape: "cache", x: 244, y: 112 },
        ],
        edges: [{ from: "w0", to: "ba", label: "W₀ + α/r·BA", tone: "success" }],
        caption: "NF4 + Double Quant + Paged Optimizers; merge BA for zero runtime lag!",
      },
    },
  ],

  "ai-ml-rag-evals": [
    {
      kind: "sequence",
      title: "Two-Stage RAG Evaluation (Retrieval vs RAG Triad)",
      subtitle: "Isolate missing chunks from LLM hallucination on every PR CI gate",
      actors: ["Golden Eval Set", "Retriever Check", "RAG Triad Judge", "CI Gate"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Run 200 queries", note: "Happy + unanswerable", tone: "accent" },
        { step: 2, from: 1, to: 3, label: "Recall@5 / MRR", note: "No LLM needed!", tone: "success" },
        { step: 3, from: 0, to: 2, label: "Answer + Context", note: "Faithfulness & Relevance", tone: "warn" },
        { step: 4, from: 2, to: 3, label: "Score >= 0.90?", note: "Block regressive PRs", tone: "success" },
      ],
    },
  ],

  "ai-ml-mcp-architecture": [
    {
      kind: "sequence",
      title: "Model Context Protocol (MCP): Standardized Host ↔ Server Handshake",
      subtitle: "Replace N×M custom glue connectors with one typed open protocol",
      actors: ["AI Host (IDE/App)", "MCP Client", "MCP Server", "Enterprise API"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Connect server", note: "stdio or Streamable HTTP", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "tools/list", note: "Fetch JSON tool schemas", tone: "accent" },
        { step: 3, from: 1, to: 2, label: "tools/call (args)", note: "User OBO OAuth token", tone: "warn" },
        { step: 4, from: 2, to: 3, label: "Typed API Request", note: "Enforce RBAC + audit", tone: "success" },
        { step: 5, from: 2, to: 0, label: "Tool Result", note: "Sanitize prompt injection!", tone: "success", dashed: true },
      ],
    },
  ],

  "ai-ml-multi-agent": [
    {
      kind: "dual-topology",
      title: "Supervisor Router vs Peer Handoff Multi-Agent Patterns",
      subtitle: "Choose centralized control (easier debugging) vs decentralized swarm handoffs",
      leftPanel: {
        label: "Supervisor Pattern",
        badge: "Clear Audit",
        tone: "success",
        nodes: [
          { id: "sup", label: "Supervisor", sub: "Plans & routes", shape: "shield", x: 184, y: 58 },
          { id: "a1", label: "SQL Agent", sub: "Read-only", shape: "db", x: 74, y: 162 },
          { id: "a2", label: "Docs Agent", sub: "Hybrid RAG", shape: "cache", x: 184, y: 162 },
          { id: "a3", label: "Code Agent", sub: "Sandbox VM", shape: "server", x: 294, y: 162 },
        ],
        edges: [
          { from: "sup", to: "a1", label: "Task", tone: "accent" },
          { from: "sup", to: "a2", label: "Task", tone: "accent" },
          { from: "sup", to: "a3", label: "Task", tone: "accent" },
        ],
        caption: "Best for enterprise SLAs — one coordinator enforces budget and final merge.",
      },
      rightPanel: {
        label: "Swarm Handoff",
        badge: "Peer Mesh",
        tone: "warn",
        nodes: [
          { id: "t", label: "Triage", sub: "Entry", shape: "client", x: 64, y: 112 },
          { id: "b", label: "Billing", sub: "Refunds", shape: "server", x: 194, y: 62 },
          { id: "k", label: "Tech Supp", sub: "Logs", shape: "server", x: 194, y: 162 },
        ],
        edges: [
          { from: "t", to: "b", label: "handoff", tone: "accent" },
          { from: "b", to: "k", label: "escalate", dashed: true, tone: "warn" },
        ],
        caption: "Flexible routing, but harder to cap loops & debug multi-hop state.",
      },
    },
  ],

  "aiml-math-eigen-svd": [
    {
      kind: "dual-topology",
      title: "Low-Rank SVD Factorization: Full Matrix vs Optimal Rank-k",
      subtitle: "Exact mathematical foundation behind both PCA compression and LLM LoRA",
      leftPanel: {
        label: "Full Matrix A",
        badge: "m × n params",
        tone: "warn",
        nodes: [
          { id: "a", label: "A (m × n)", sub: "Dense + noisy", shape: "db", x: 184, y: 112 },
        ],
        edges: [],
        caption: "4096 × 4096 = 16.7M floats — carries redundant low-variance noise.",
      },
      rightPanel: {
        label: "Truncated SVD",
        badge: "k ≪ min(m,n)",
        tone: "success",
        nodes: [
          { id: "u", label: "U_k (m×k)", sub: "Left axes", shape: "server", x: 64, y: 112 },
          { id: "s", label: "Σ_k (diag)", sub: "Top σᵢ²", shape: "cache", x: 184, y: 112 },
          { id: "v", label: "V_kᵀ (k×n)", sub: "Principal axes", shape: "server", x: 304, y: 112 },
        ],
        edges: [
          { from: "u", to: "s", label: "×", tone: "accent" },
          { from: "s", to: "v", label: "×", tone: "success" },
        ],
        caption: "Eckart–Young optimal approximation: keeps >95% energy with tiny rank `k`!",
      },
    },
  ],
};
