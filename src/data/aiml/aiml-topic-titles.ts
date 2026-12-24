/**
 * Crisp topic-wise titles replacing question-wise headers across all 86 existing
 * AI/ML & Agentic AI pages while preserving exact IDs, bookmarks & Wipro links.
 */
export const aimlTopicTitles: Record<string, string> = {
  // ML Fundamentals & Core Algorithms
  "ai-ml-ml-basics-1": "Supervised, Unsupervised & Reinforcement Learning",
  "ai-ml-classification-regression": "Classification vs Regression (Losses, Calibration & Metrics)",
  "ai-ml-trees-boosting": "Random Forests & Gradient Boosted Trees (XGBoost / LightGBM)",
  "ai-ml-clustering-dimred": "Clustering (K-Means, DBSCAN) & Dimensionality Reduction (PCA, UMAP)",
  "ai-ml-svm-knn": "Support Vector Machines (Kernel Trick) & k-Nearest Neighbors",
  "ai-ml-rl-ppo": "Reinforcement Learning: MDP, Q-Learning, PPO & GRPO",
  "ai-ml-entropy-gini": "Decision Tree Splits: Entropy, Information Gain & Gini Impurity",
  "ai-ml-linear-logistic-math": "Linear Regression vs Logistic Regression (Math & Loss Surface)",
  "ai-ml-naive-bayes": "Naive Bayes Classifier & Laplace Smoothing",
  "ai-ml-phase2-1": "MLE vs MAP, Bayes' Theorem & SVD/PCA Math",

  // Model Training & Evaluation
  "ai-ml-model-training-1": "Overfitting, Underfitting & Regularization (L1, L2, Dropout, Early Stopping)",
  "ai-ml-bias-variance": "Bias–Variance Trade-Off & Learning Curve Diagnostics",
  "ai-ml-eval-metrics": "Evaluation Metrics: Accuracy, Precision/Recall, F1, ROC-AUC & PR-AUC",
  "ai-ml-cv-leakage": "Data Leakage, Cross-Validation & Time-Based Splits",
  "ai-ml-feature-eng": "Feature Engineering: Scaling, Encoding, Imputation & Parity",
  "ai-ml-hpo": "Hyperparameter Optimization: Grid, Random & Bayesian (Optuna / Hyperband)",
  "ai-ml-imbalanced-data": "Imbalanced Datasets (0.1% Fraud/Defects) & Calibration",
  "ai-ml-curse-dimensionality": "Curse of Dimensionality & High-D Distance Collapse",

  // Deep Learning & Neural Networks
  "ai-ml-neural-networks-1": "Activation Functions: ReLU, GELU, SwiGLU, Sigmoid & Tanh",
  "ai-ml-backprop-optimizers": "Backpropagation, Gradient Clipping & Optimizers (SGD, Adam, AdamW)",
  "ai-ml-norm-residuals": "Normalization (BatchNorm, LayerNorm, RMSNorm) & Residual Connections",
  "ai-ml-cnn-vision": "Convolutional Neural Networks (CNNs) vs Vision Transformers (ViTs)",
  "ai-ml-rnn-lstm": "Sequence Models: RNNs, LSTMs & Vanishing Gradients",
  "ai-ml-embeddings-similarity": "Dense Embeddings & Vector Similarity (Cosine, Dot, L2)",
  "ai-ml-weight-init": "Weight Initialization: Xavier (Glorot) & He (Kaiming)",
  "ai-ml-kl-cross-entropy": "Cross-Entropy Loss vs KL Divergence (and RLHF Penalties)",
  "ai-ml-distributed-training": "Distributed GPU Training: DDP, FSDP/ZeRO, Tensor & Pipeline Parallelism",
  "ai-ml-phase2-2": "PyTorch Training Loop & Mixed Precision (AMP)",

  // NLP & Transformers
  "ai-ml-self-attention": "Scaled Dot-Product Self-Attention (Q, K, V & √d_k)",
  "ai-ml-mha-gqa": "Multi-Head (MHA), Multi-Query (MQA) & Grouped-Query Attention (GQA)",
  "ai-ml-rope-positional": "Positional Encodings & Rotary Position Embeddings (RoPE)",
  "ai-ml-encoder-decoder": "Transformer Families: BERT (Encoder) vs GPT/Llama (Decoder) vs T5",
  "ai-ml-flashattn-kvcache": "KV Cache & FlashAttention (Memory-Bandwidth Optimization)",
  "ai-ml-moe": "Mixture of Experts (MoE) Architecture & Sparse Routing",
  "ai-ml-scaling-laws": "Chinchilla Scaling Laws & Test-Time Reasoning Compute",

  // Generative AI, LLMs, RAG & Alignment
  "ai-ml-llm-generation": "BPE Tokenization & Sampling Controls (Temperature, Top-K, Top-P)",
  "ai-ml-prompt-context-eng": "Prompt Engineering vs Context Engineering & Lost in the Middle",
  "ai-ml-diffusion-models": "Diffusion Models (Latent Diffusion & DiT)",
  "ai-ml-multimodal": "Multimodal Models (VLMs & Native Omni Architectures)",
  "ai-ml-inference-vllm": "LLM Serving: Continuous Batching, PagedAttention (vLLM) & Speculative Decoding",
  "ai-ml-slm-routing": "SLM vs Frontier Model Routing & Cascade Architecture",
  "ai-ml-hallucinations": "LLM Hallucinations: Mathematical Causes & Architectural Mitigations",
  "ai-ml-semantic-caching": "Semantic Caching (Redis Vector Cache & Tenant Isolation)",
  "ai-ml-distillation-synthetic": "Knowledge Distillation & Synthetic Data Pipelines",
  "ai-ml-phase2-3": "LLM Precision & Quantization (FP32, FP16, BF16, FP8, INT4/NF4)",
  "ai-ml-llms-rag-1": "RAG Architecture: End-to-End Retrieval-Augmented Generation",
  "ai-ml-vector-chunking": "Chunking Strategies & Vector Database Indexes (HNSW, IVF, PQ)",
  "ai-ml-hybrid-rerank": "Hybrid Search (BM25 + Dense + RRF) & Cross-Encoder Reranking",
  "ai-ml-advanced-rag": "Advanced RAG: Contextual Retrieval, HyDE, GraphRAG & Agentic RAG",
  "ai-ml-lora-qlora": "LoRA & QLoRA Parameter-Efficient Fine-Tuning",
  "ai-ml-rlhf-dpo-grpo": "Post-Training Alignment: SFT, RLHF (PPO), DPO & GRPO",
  "ai-ml-rag-evals": "RAG Evaluation: Recall@K, MRR, NDCG@K & the RAG Triad",
  "ai-ml-phase2-4": "TF-IDF vs BM25 Lexical Math & Hybrid Retrieval",

  // MLOps & Production Systems
  "ai-ml-evals": "LLM & Agent Evaluation Pipelines (Golden Sets, Judge & Trajectories)",
  "ai-ml-observability-otel": "Observability & OpenTelemetry GenAI Distributed Tracing",
  "ai-ml-deployment-1": "Model Drift: Data, Concept, Prompt & Embedding Drift",
  "ai-ml-safe-rollouts": "Safe Rollouts: Shadow Mode, Canary, Prompt Registries & A/B Tests",
  "ai-ml-case-rag": "Case Study: Production Enterprise RAG Platform (100M Docs & RBAC)",
  "ai-ml-case-multiagent": "Case Study: Multi-Agent Support & Operations Platform",
  "ai-ml-gpu-sizing-math": "GPU VRAM, Throughput (tok/s) & Serving Cluster Sizing Math",
  "ai-ml-voice-realtime": "Case Study: Real-Time Voice AI Agent (<500ms WebRTC)",
  "ai-ml-two-stage-recsys": "Case Study: Two-Stage Recommendation System (Two-Tower + Deep Ranker)",
  "ai-ml-feature-stores": "ML Feature Stores & Point-in-Time Offline/Online Parity",

  // Agentic AI Core, Tools, Memory & Protocols
  "ai-ml-workflows-vs-agents": "Deterministic LLM Workflows vs Autonomous AI Agents",
  "ai-ml-planning-react": "Agent Planning & Reasoning: ReAct, Plan-and-Execute, Reflection & ToT",
  "ai-ml-tool-calling": "Tool Calling (Function Calling) & Constrained JSON Decoding",
  "ai-ml-short-term-memory": "Short-Term Working Memory, Scratchpads & Context Compaction",
  "ai-ml-self-correction": "Self-Correction & External Execution Verification Loops",
  "ai-ml-computer-use": "Computer Use & Browser Automation (DOM Tree vs Screenshots)",
  "ai-ml-code-sandboxes": "Isolated Code Sandboxes (Firecracker, gVisor, E2B & Pyodide)",
  "ai-ml-agent-oauth": "Agent Authentication: User-Scoped OBO OAuth vs Service Bots",
  "ai-ml-mcp-architecture": "Model Context Protocol (MCP): Hosts, Clients, Servers & Primitives",
  "ai-ml-mcp-security": "MCP Transports (stdio / HTTP) & Defense vs Tool Poisoning",
  "ai-ml-agent-tool-design": "Agent-Computer Interfaces (ACI): Tool Schema & Error Design",
  "ai-ml-state-graphs": "Stateful Agent Graphs: Reducers, Cycles & Durable Checkpointing",
  "ai-ml-agent-latency-cost": "Agent Latency & Token Cost Optimization (Caching, Parallelism, Routing)",
  "ai-ml-agent-failures": "Agent Failure Modes, Loop Breakers & Error Recovery",
  "ai-ml-dynamic-mcp-discovery": "Dynamic MCP Tool Discovery (Beating Prompt Bloat at 100+ Tools)",
  "ai-ml-agent-streaming": "Streaming Agent UX (SSE Tokens, Progress Steps & Reconnect Replay)",

  // Multi-Agent, Memory, Safety & Reliability
  "ai-ml-multi-agent": "Multi-Agent Orchestration: Supervisor, Hierarchical, Swarm & Fan-Out",
  "ai-ml-a2a-protocol": "Agent-to-Agent (A2A) Protocol (Agent Cards, Tasks & Artifacts)",
  "ai-ml-long-term-memory": "Long-Term Agent Memory: Episodic, Semantic Graph & Procedural",
  "ai-ml-guardrails-safety": "Defense-in-Depth Guardrails: Prompt Injection, PII & Tool Policies",
  "ai-ml-hitl": "Human-in-the-Loop (HITL) Approvals & Async State Checkpoints",
  "ai-ml-recovery-rollback": "Agent Reliability: Sagas, Compensation Rollbacks & Idempotency",
  "ai-ml-red-teaming": "Automated AI Red-Teaming: Jailbreaks & Multi-Turn Crescendo Tests",
};
