import { SystemFlowDiagram } from "@/types";

export const aimlPhase2VisualFlows: Record<string, SystemFlowDiagram> = {
  "ai-ml-phase2-1": {
    title: "MLE vs MAP Bayesian Estimation & SVD PCA Pipeline",
    subtitle: "How Priors turn into Regularization and Centered SVD computes stable principal components",
    steps: [
      { step: 1, title: "Data Likelihood P(Data | theta)", desc: "Pure MLE optimizes Cross-Entropy / MSE on observed samples alone", icon: "📊" },
      { step: 2, title: "Add Prior P(theta) -> MAP Objective", desc: "Gaussian prior = L2 Ridge weight decay; Laplace prior = L1 Lasso sparsity", icon: "⚖️", highlight: true },
      { step: 3, title: "SVD PCA (`X_centered = U Sigma V^T`)", desc: "Computes orthogonal projections directly without numerically squaring `X^T X`", icon: "📐" }
    ]
  },
  "ai-ml-phase2-2": {
    title: "Production PyTorch BF16 Training vs `inference_mode()` Pipeline",
    subtitle: "Exact gradient lifecycle avoiding stale `.grad` bugs and OOM validation graphs",
    steps: [
      { step: 1, title: "model.train() + optimizer.zero_grad(set_to_none=True)", desc: "Drops previous step `.grad` buffers swiftly before forward pass", icon: "🧹" },
      { step: 2, title: "torch.autocast('cuda', bfloat16) Forward + Raw Logit Loss", desc: "Computes activations in BF16; feeds raw logits cleanly into `CrossEntropyLoss`", icon: "⚡", highlight: true },
      { step: 3, title: "loss.backward() -> clip_grad_norm_(1.0) -> optimizer.step()", desc: "Clips spikes and updates weights; switch to `model.eval()` + `inference_mode()` for val!", icon: "✅" }
    ]
  },
  "ai-ml-phase2-3": {
    title: "LLM Serving VRAM Compression (`BF16 -> FP8 -> AWQ INT4`)",
    subtitle: "Halving/quartering GPU memory-bandwidth bottlenecks during decode",
    steps: [
      { step: 1, title: "Training Baseline: BF16 (140 GB for 70B)", desc: "Matches FP32 dynamic exponent range cleanly without GradScaler", icon: "🏋️" },
      { step: 2, title: "Datacenter Serving: FP8 (70 GB) on H100/B200", desc: "Doubles Tensor Core FLOPS and frees VRAM for larger KV Cache batches", icon: "⚡", highlight: true },
      { step: 3, title: "Activation-Aware INT4 (`AWQ` ~38 GB)", desc: "Protects top 1% salient channels un-clipped so 70B runs on a single 80GB GPU!", icon: "📦" }
    ]
  },
  "ai-ml-phase2-4": {
    title: "Hybrid Search (BM25 + Dense Vector + RRF + Cross-Encoder Rerank)",
    subtitle: "Uniting exact rare-code recall with semantic understanding in RAG",
    steps: [
      { step: 1, title: "Parallel Sparse (BM25) + Dense (HNSW Vector) Top-50", desc: "BM25 catches exact SKU/error IDs; Vector catches synonyms", icon: "🔍" },
      { step: 2, title: "Reciprocal Rank Fusion (`1 / (60 + rank)`)", desc: "Merges incompatible lexical & cosine scores cleanly without calibration", icon: "🔀", highlight: true },
      { step: 3, title: "Cross-Encoder Reranker -> Final Top-5 Context", desc: "Joint attention rescores `(query, chunk)` pairs accurately for LLM prompt", icon: "🎯" }
    ]
  },
  "ai-ml-rl-ppo": {
    title: "RL Policy Optimization Loop (PPO Clipped Objective vs GRPO)",
    subtitle: "How LLM alignment optimizes reward without collapsing into reward hacking",
    steps: [
      { step: 1, title: "Policy Model Samples Completions", desc: "PPO generates 1 completion + critic Value; GRPO samples group of G completions (no critic!)", icon: "🎲" },
      { step: 2, title: "Compute Advantage + Clipped Ratio + KL Penalty", desc: "Updates policy within trust clip `[1-eps, 1+eps]` anchored by KL divergence to reference model", icon: "⚖️", highlight: true }
    ]
  },
  "ai-ml-cv-leakage": {
    title: "Leakage-Free Cross-Validation & Preprocessing Pipeline",
    subtitle: "Why fitting scalers/imputers BEFORE K-Fold splitting invalidates test scores",
    steps: [
      { step: 1, title: "Split Raw Data Into Train Fold & Val Fold FIRST", desc: "Use GroupKFold / TimeSeriesSplit cleanly when groups or timestamps exist", icon: "✂️", highlight: true },
      { step: 2, title: "Fit Scaler / Imputer / Target Encoder ONLY on Train Fold", desc: "Transforms Val Fold strictly using Train fold statistics via `sklearn.Pipeline`", icon: "🛡️" }
    ]
  },
  "ai-ml-hybrid-rerank": {
    title: "Multi-Stage Enterprise RAG Retrieval Funnel",
    subtitle: "Trading latency and precision cleanly across BM25, Vector HNSW, RRF & Reranker",
    steps: [
      { step: 1, title: "Hybrid Candidate Recall (BM25 + Vector -> Top 100)", desc: "Metadata RBAC pre-filtering narrows candidate universe safely", icon: "🔎" },
      { step: 2, title: "RRF Fusion + Cross-Encoder Precision Rerank", desc: "Top-100 distilled down cleanly to highest-grounding Top-6 chunks", icon: "🎯", highlight: true }
    ]
  },
  "ai-ml-semantic-caching": {
    title: "Semantic Cache Vector Lookup Path in GenAI Serving",
    subtitle: "Serving repeated paraphrased LLM queries in 15ms instead of $0.03 / 2s inference",
    steps: [
      { step: 1, title: "Embed Normalized User Query (~5ms)", desc: "Bypass semantic cache if conversation contains private tool/user state", icon: "🧮" },
      { step: 2, title: "Vector Cosine Similarity Check (Threshold >= 0.94)", desc: "Hit -> return cached response in ~15ms; Miss -> call LLM + store asynchronously", icon: "⚡", highlight: true }
    ]
  },
  "ai-ml-guardrails-safety": {
    title: "Defense-in-Depth Agentic Guardrail Pipeline",
    subtitle: "Input firewall -> Scoped Tool Execution -> Output PII/Grounding Check",
    steps: [
      { step: 1, title: "Input Classifier + Prompt Injection Scan", desc: "Flags jailbreaks & strips untrusted RAG instructions (`data != instructions`)", icon: "🛡️" },
      { step: 2, title: "Least-Privilege Tool Execution + HITL Gate", desc: "Requires user/human confirmation before destructive writes or payments", icon: "🔐", highlight: true },
      { step: 3, title: "Output PII Redaction & Grounding Verification", desc: "Masks SSNs/keys and checks citation faithfulness before streaming", icon: "✅" }
    ]
  },
  "ai-ml-hitl": {
    title: "Human-in-the-Loop (HITL) Durable Interrupt & Resume Flow",
    subtitle: "Pausing stateful agents cleanly before high-risk external actions",
    steps: [
      { step: 1, title: "Agent Proposes High-Risk Tool Call (Refund / Prod Deploy)", desc: "Policy engine triggers `interrupt()` checkpoint", icon: "⚠️" },
      { step: 2, title: "Persist State Checkpoint -> Notify Reviewer", desc: "Zero compute held idle while awaiting Slack/UI approval", icon: "💾", highlight: true },
      { step: 3, title: "Approve / Edit Args / Reject -> Resume Graph Cleanly", desc: "Executes approved action with idempotency key or feeds rejection back to agent", icon: "✅" }
    ]
  },
  "ai-ml-voice-realtime": {
    title: "Sub-500ms Real-Time Streaming Voice AI Pipeline",
    subtitle: "WebRTC edge audio -> Streaming VAD + STT -> Sentence-chunked LLM -> Streaming TTS",
    steps: [
      { step: 1, title: "WebRTC Audio + Voice Activity Detection (VAD)", desc: "Streams 20ms frames; supports instant user **barge-in** interruption!", icon: "🎙️" },
      { step: 2, title: "Streaming STT -> Fast Speculative LLM Token Stream", desc: "Emits text tokens straight into sentence-level TTS without waiting for full reply", icon: "⚡", highlight: true },
      { step: 3, title: "Streaming TTS Audio Playback (<500ms Turn Latency)", desc: "Clears playback buffer immediately if user interrupts mid-sentence", icon: "🔊" }
    ]
  },
  "ai-ml-two-stage-recsys": {
    title: "Two-Stage Production Recommendation Funnel",
    subtitle: "Scaling 100M catalog items down to Top-10 ranked recommendations under 80ms",
    steps: [
      { step: 1, title: "Stage 1: Two-Tower ANN Candidate Retrieval (100M -> 500)", desc: "Sub-10ms FAISS/HNSW dot-product over precomputed item embeddings", icon: "🎯" },
      { step: 2, title: "Stage 2: Heavyweight Multi-Task Cross-Feature Ranker (500 -> 20)", desc: "Predicts P(click), P(purchase), P(dwell) using Redis Feature Store signals", icon: "🧠", highlight: true },
      { step: 3, title: "Stage 3: Re-Ranking Business Rules & Diversity", desc: "Enforces freshness, inventory check & seller diversity before response", icon: "✨" }
    ]
  },
  "ai-ml-feature-stores": {
    title: "Feature Store Dual Online/Offline Sync (Zero Train-Serving Skew)",
    subtitle: "Unified Feast/Tecton transformations serving both offline training & <5ms online inference",
    steps: [
      { step: 1, title: "Single Versioned Feature Transform Definition", desc: "Computes e.g., `tx_count_last_10m` via shared Flink/Spark logic", icon: "📐" },
      { step: 2, title: "Materialize Offline (Parquet Point-in-Time) + Online (Redis)", desc: "Point-in-time joins prevent future data leakage in training; Redis serves <5ms online!", icon: "⚡", highlight: true }
    ]
  }
};
