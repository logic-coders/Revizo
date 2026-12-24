import { CompanyInterviewExperience } from "@/types/company-interview";

export const wiproExperience: CompanyInterviewExperience = {
  slug: "wipro",
  company: "Wipro",
  overview:
    "24 reported AI/ML Engineer interview questions spanning core Machine Learning, Transformer/BERT internals, end-to-end RAG architecture, chunking, reranking, LoRA/QLoRA fine-tuning, LLM evaluation & latency/cost optimization, MLOps deployment, Python coding, and client/managerial POC-to-production scenarios.",
  roleProfile: "AI/ML Engineer",
  experienceLevel: "Not specified in source material",
  sourceNote:
    "Compiled strictly from the user-provided Wipro AI/ML Engineer interview experience image (Round 1 Q1–Q7, Round 2 Q8–Q19, Round 3 Q20–Q24). No HR round or final hiring outcome was specified in the source material and none are fabricated here.",
  keyTakeaway:
    "Senior AI/ML interviewers separate tutorial builders from production engineers by checking three things: 1) mathematical/architectural intuition (why attention scales, why HNSW beats brute-force), 2) retrieval & eval discipline (hybrid BM25+dense, reranking, RAG Triad), and 3) POC-to-production rigor (latency, token cost, guardrails, drift monitoring, and graceful fallbacks).",
  finalOutcome: "Not specified in provided source material",
  rounds: [
    {
      id: "round-1-python-aiml",
      title: "Round 1 – Technical (Python & AI/ML)",
      categoryLabel: "ML Foundations, Transformers, BERT & GenAI Architecture (Q1–Q7)",
      status: "Available",
      questions: [
        {
          number: 1,
          question: "Explain the difference between supervised and unsupervised learning.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["AI/ML", "Fundamentals", "Supervised", "Unsupervised"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "ml-basics",
            questionId: "ai-ml-ml-basics-1",
            href: "/subjects/ai-ml/ml-basics/ai-ml-ml-basics-1/",
          },
          conciseAnswer:
            "The core difference is **whether your training data includes labeled ground-truth answers (`y`)**:\n1. **Supervised Learning** maps inputs `X → y` using labeled examples by minimizing prediction error (e.g., Cross-Entropy for spam detection, MSE for house prices). Common models: Logistic Regression, Random Forest, XGBoost, Neural Nets.\n2. **Unsupervised Learning** receives **only `X` with no labels** and discovers hidden structure — grouping similar points (**clustering**: K-Means, DBSCAN), compressing dimensions (**PCA, UMAP**), or flagging outliers (**Isolation Forest**).\n3. **Evaluation gap:** Supervised models measure accuracy/F1/RMSE directly against held-out labels; unsupervised models rely on proxy metrics (Silhouette score, reconstruction error, downstream task lift).",
          productionReality:
            "Real production pipelines often **chain both**: run unsupervised clustering/anomaly detection to uncover fraud rings or customer segments, have domain analysts label a small seed set, and then train a fast supervised XGBoost model for real-time scoring. Labeling cost — not algorithm choice — is usually the real bottleneck.",
          commonMistake:
            "Calling clustering output 'ground truth accuracy' or forgetting to scale features before distance-based unsupervised algorithms like K-Means or PCA.",
          codeSnippet: {
            language: "python",
            code: `# Supervised: labeled target y
model = LogisticRegression().fit(X_train, y_train)

# Unsupervised: structure discovery on unlabeled X (always scale first!)
X_scaled = StandardScaler().fit_transform(X)
clusters = KMeans(n_clusters=5, n_init="auto").fit_predict(X_scaled)`,
          },
          followUps: [
            {
              question: "Where do self-supervised and semi-supervised learning fit?",
              answer:
                "Self-supervised learning generates labels from the data itself (e.g., next-token prediction in GPT, masked tokens in BERT) so it scales to trillions of unlabeled tokens. Semi-supervised combines a tiny labeled set with massive unlabeled data via pseudo-labeling or consistency regularization.",
            },
          ],
          interviewTip:
            "Anchor your answer on **labels + loss signal + evaluation metric**, then add one line mentioning how self-supervised learning powers modern LLMs.",
        },
        {
          number: 2,
          question: "How does the Transformer architecture work?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["Transformers", "Self-Attention", "Deep Learning", "GenAI"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "transformers-attention",
            questionId: "ai-ml-self-attention",
            href: "/subjects/ai-ml/transformers-attention/ai-ml-self-attention/",
          },
          conciseAnswer:
            "Transformers replace sequential RNN recurrence with **parallel self-attention** so every token can directly look at every other token in one matrix multiply:\n1. **Tokenization + Embeddings + Positional Encoding:** Text becomes token IDs → dense vectors `E`. Because attention is permutation-invariant, positional info (Sinusoidal or modern **RoPE**) is injected so word order is preserved.\n2. **Scaled Dot-Product Attention:** Project input into **Query (`Q`), Key (`K`), Value (`V`)** via learned matrices. Compute `Attention(Q,K,V) = softmax((QKᵀ) / √d_k) · V`. Dividing by `√d_k` stops large dot products from saturating `softmax` into tiny vanishing gradients.\n3. **Multi-Head Attention (MHA/GQA):** Run multiple heads in parallel so different heads capture syntax, coreference, and long-range meaning simultaneously.\n4. **Add & Norm + FFN Stack:** Wrap each sub-layer in **residual skip connections** + **LayerNorm/RMSNorm** and a position-wise Feed-Forward Network (`SwiGLU`), stacked `N` layers deep.",
          productionReality:
            "Standard self-attention costs **`O(n²)`** compute and memory in sequence length `n`. Production LLMs keep inference fast with **KV Caching** (don't recompute past `K, V` during decode), **FlashAttention** (IO-aware SRAM tiling eliminating huge `n×n` HBM writes), and **Grouped-Query Attention (GQA)** shrinking KV cache VRAM 4–8×.",
          commonMistake:
            "Forgetting **why** we divide by `√d_k` (variance grows proportionally to `d_k`, pushing softmax into flat zero-gradient regions) or forgetting causal masking in decoder-only LLMs.",
          codeSnippet: {
            language: "python",
            code: `def scaled_dot_product_attention(Q, K, V, mask=None):
    d_k = Q.size(-1)
    scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))  # causal mask
    weights = torch.softmax(scores, dim=-1)
    return weights @ V`,
          },
          followUps: [
            {
              question: "Encoder-only vs Decoder-only vs Encoder-Decoder?",
              answer:
                "Encoder-only (BERT) uses bidirectional attention — best for classification, NER, and embeddings. Decoder-only (GPT/Llama) uses causal left-to-right masking — best for generation and scales cleanly. Encoder-Decoder (T5/BART) fits translation and seq-to-seq summarization.",
            },
          ],
          interviewTip:
            "Write the one-line formula `softmax(QKᵀ / √d_k) · V` and explicitly explain **Q/K/V intuition + √d_k + positional encoding + O(n²) KV cache trade-off**.",
        },
        {
          number: 3,
          question: "Explain BERT architecture and its limitations.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["BERT", "NLP", "Transformers", "Encoder"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "transformers-attention",
            questionId: "ai-ml-encoder-decoder",
            href: "/subjects/ai-ml/transformers-attention/ai-ml-encoder-decoder/",
          },
          conciseAnswer:
            "**BERT (Bidirectional Encoder Representations from Transformers)** is an **encoder-only** Transformer stack (`BERT-Base`: 12 layers, 768 hidden, 12 heads, 110M params) trained with **deep bidirectional context**:\n1. **Input Representation:** Sums **Token (WordPiece) + Segment (`[A]`/`[B]`) + Learned Positional** embeddings, prepending `[CLS]` (aggregate sequence vector) and separating sentences with `[SEP]`.\n2. **Pre-training Objectives:**\n   • **MLM (Masked Language Modeling):** Masks 15% of tokens and predicts them using *both* left and right context.\n   • **NSP (Next Sentence Prediction):** Binary check whether sentence B follows A (later shown weak and dropped in RoBERTa).\n3. **Key Limitations:**\n   • **512-token hard cap** (quadratic attention + fixed learned positional embeddings).\n   • **Not built for open-ended text generation** (no causal autoregressive decoder).\n   • **Pre-train vs fine-tune mismatch:** `[MASK]` token never appears at inference time.\n   • **Heavy vs tiny linear/distilled alternatives** for ultra-low-latency CPU serving (use DistilBERT/DeBERTa/MiniLM or modern ModernBERT).",
          productionReality:
            "In 2026 enterprise stacks, **encoder models are still unbeatable** for **dense embeddings, cross-encoder reranking, PII redaction, and intent classification** — 100× cheaper and 20× faster than calling a 70B decoder LLM for discriminative tasks.",
          commonMistake:
            "Saying BERT can replace GPT for chat generation, or using raw BERT `[CLS]` embeddings directly for semantic similarity without contrastive/Sentence-BERT fine-tuning.",
          followUps: [
            {
              question: "How does RoBERTa improve on BERT?",
              answer:
                "Removes NSP, uses dynamic masking per epoch (instead of static preprocessing), trains longer on 10× more data with larger batches and byte-level BPE.",
            },
          ],
          interviewTip:
            "Frame BERT as a **bidirectional understanding engine** — great for classification/embeddings/reranking, weak for generation and long documents.",
        },
        {
          number: 4,
          question: "What is the difference between classification and regression?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["AI/ML", "Supervised", "Metrics", "Loss Functions"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "ml-basics",
            questionId: "ai-ml-classification-regression",
            href: "/subjects/ai-ml/ml-basics/ai-ml-classification-regression/",
          },
          conciseAnswer:
            "Both are supervised learning tasks, separated by **target type, output activation, loss function, and metrics**:\n1. **Classification** predicts **discrete categories/classes** (binary: fraud/not fraud; multiclass: cat/dog/bird). Outputs calibrated class probabilities via **Sigmoid / Softmax**, trained with **Binary/Categorical Cross-Entropy (Log-Loss)**, evaluated via **Precision, Recall, F1, ROC-AUC, and PR-AUC** (accuracy misleads on imbalanced data!).\n2. **Regression** predicts **continuous numeric values** (house price, ETA in minutes, demand forecast). Uses linear output, trained with **MSE / RMSE** (penalizes big outliers quadratically), **MAE** (robust to outliers), or **Huber Loss** (best hybrid), evaluated via **RMSE, MAE, MAPE, R²**.",
          productionReality:
            "Decision thresholds matter more than raw AUC: in fraud classification, moving the probability cutoff from `0.50` to `0.15` shifts false-positive review cost vs missed-fraud loss. In regression, **quantile regression (p50 / p90 ETA)** beats a single point prediction for SLAs like food delivery or cloud capacity.",
          commonMistake:
            "Recommending plain **Accuracy** on a 0.1% fraud dataset (a dumb model predicting 'not fraud' gets 99.9% accuracy!) or ignoring heteroscedastic outliers when picking MSE vs MAE.",
          followUps: [
            {
              question: "When would you choose PR-AUC over ROC-AUC?",
              answer:
                "When the positive class is very rare (<1–5%). ROC-AUC looks artificially rosy because True Negatives dominate FPR, whereas PR-AUC zooms strictly onto Precision vs Recall of the rare class.",
            },
          ],
          interviewTip:
            "Always compare 4 exact dimensions: **Output Type · Activation · Loss Function · Production Metric**.",
        },
        {
          number: 5,
          question: "Explain different feature engineering techniques.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["AI/ML", "Feature Engineering", "Preprocessing", "MLOps"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "model-training",
            questionId: "ai-ml-feature-eng",
            href: "/subjects/ai-ml/model-training/ai-ml-feature-eng/",
          },
          conciseAnswer:
            "Feature engineering transforms raw logs/tables into clean numerical signals that match what your model can actually exploit:\n1. **Missing Value Handling:** Median/mean imputation (fit on train only!), mode/unknown bucket for categoricals, plus **binary `is_missing` indicator flags** when missingness itself is predictive.\n2. **Scaling & Skew Fixes:** `StandardScaler` / `RobustScaler` (mandatory for linear/SVM/k-NN/NNs; unnecessary for trees), plus **`log1p()` / Box-Cox** for heavy-tailed money/count columns.\n3. **Categorical Encoding:** **One-Hot** (low cardinality), **Ordinal** (ordered ranks), **Target / Out-of-Fold Encoding** (high cardinality like city/SKU — strictly computed inside CV folds to avoid leakage!), and **Learned Embeddings** in deep nets.\n4. **Temporal & Interaction Features:** Cyclical `sin/cos` encoding for hour/day, rolling aggregations (`tx_count_last_1h`, `avg_amount_7d`), ratios (`spend / credit_limit`).\n5. **Selection & Extraction:** PCA/SVD, mutual information, permutation importance, and dropping collinear/constant features.",
          productionReality:
            "The **#1 silent bug** in ML is **train-serving skew & data leakage**: fitting scalers or computing target encodings on the full dataset before splitting inflates CV score while crashing in prod. Wrap all transforms in a reproducible `scikit-learn` `Pipeline` / `ColumnTransformer` (or an **online+offline Feature Store** like Feast).",
          commonMistake:
            "Using `One-Hot` on a `user_id` column with 1M unique values (instant OOM!) or scaling `X` *before* `train_test_split()`.",
          codeSnippet: {
            language: "python",
            code: `# Fit transforms strictly on X_train inside a leak-free Pipeline
pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", RobustScaler())]), num_cols),
    ("cat", OneHotEncoder(handle_unknown="ignore"), low_card_cols),
])
pipe = Pipeline([("pre", pre), ("clf", XGBClassifier())]).fit(X_train, y_train)`,
          },
          followUps: [
            {
              question: "Do tree models like XGBoost need feature scaling?",
              answer:
                "No — axis-aligned split thresholds depend only on monotonic ordering, not magnitude. Scaling does matter for linear/logistic models, SVMs, k-NN, K-Means, PCA, and neural networks.",
            },
          ],
          interviewTip:
            "Always tie every encoding/imputation technique to **zero data leakage (`fit` on train only)** and **exact train/serving parity**.",
        },
        {
          number: 6,
          question: "How do you handle overfitting and underfitting?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["AI/ML", "Bias-Variance", "Regularization", "Generalization"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "model-training",
            questionId: "ai-ml-model-training-1",
            href: "/subjects/ai-ml/model-training/ai-ml-model-training-1/",
          },
          conciseAnswer:
            "Diagnose first by comparing **Training Loss vs Validation Loss** (Bias–Variance Trade-off):\n1. **Overfitting (High Variance — low train error, high val error):** The model memorized noise.\n   • **Data fixes:** Add more diverse labeled data, realistic **data augmentation**, or check for duplicate/leaky train rows.\n   • **Capacity & Regularization:** Simpler model (`max_depth` lower in trees), **L1 (Lasso — sparse weights)** / **L2 (Ridge / AdamW weight decay)**, **Dropout**, **Early Stopping** on val loss, and **ensemble bagging (Random Forest)**.\n2. **Underfitting (High Bias — high train AND high val error):** The model lacks capacity or signal.\n   • Add richer **feature engineering** / interaction terms.\n   • Increase model capacity (deeper network, more boosting rounds, lower regularization `λ`).\n   • Train longer with a tuned learning rate or switch to a stronger model family (e.g., Linear → GBDT/NN).",
          productionReality:
            "In LLM fine-tuning, overfitting shows up as **catastrophic forgetting** (memorizing Q&A pairs while losing general reasoning). Prevent it with low-rank **LoRA**, higher weight decay, **early stopping on held-out eval loss**, and mixing 10–20% general replay data.",
          commonMistake:
            "Adding more training data when the model is actually **underfitting** (high bias) — or blindly stacking L2 regularization on top of high train error.",
          followUps: [
            {
              question: "Why does L1 create sparsity (exact zeros) while L2 shrinks smoothly?",
              answer:
                "L1's diamond constraint boundary hits axis corners where weights are exactly zero (constant sub-gradient pushes small weights all the way to 0). L2's circular contour shrinks proportionally to weight magnitude.",
            },
          ],
          interviewTip:
            "Start immediately with the **train-vs-val loss diagnostic** before listing fixes — interviewers love systematic root-cause thinking.",
        },
        {
          number: 7,
          question: "Explain the end-to-end architecture of a GenAI project.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["GenAI", "Architecture", "RAG", "LLMOps"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "mlops-evals",
            questionId: "ai-ml-case-rag",
            href: "/subjects/ai-ml/mlops-evals/ai-ml-case-rag/",
          },
          conciseAnswer:
            "A production GenAI system splits cleanly into **two pipelines** plus **cross-cutting safety & observability**:\n1. **Offline Ingestion & Knowledge Pipeline:** Source Connectors (S3, Confluence, DBs) → Document Parsing/OCR → Semantic Chunking → Metadata + **RBAC ACL Tagging** → Embedding Model → **Vector DB + BM25 Index** (incremental delta sync via CDC/webhooks, never manual uploads!).\n2. **Online Inference Pipeline:** Client (SSE streaming) → **API Gateway** (JWT, rate limit, token budget) → **Input Guardrails** (prompt-injection & PII scrub) → **Semantic Cache** (Redis) → **Hybrid Retriever** (ACL pre-filter + BM25 + Dense + RRF) → **Cross-Encoder Reranker** → **Prompt/Context Assembler** → **LLM Router** (small cheap model vs frontier model) → **Output Guardrails** (groundedness/JSON schema check) → Stream cited answer.\n3. **Evaluation & LLMOps Layer:** OpenTelemetry GenAI traces (`latency`, `TTFT`, `tokens`, `cost`), **golden eval dataset CI gate** (RAG Triad + regression suite), human thumbs-up/down feedback loop, and fallback circuit breakers.",
          productionReality:
            "What separates a real project from a weekend LangChain demo is **RBAC document permissions enforced at retrieval time** (never let an intern retrieve HR payroll chunks!), **versioned prompts & indexes**, and **deterministic fallback** when the upstream LLM provider returns `429/5xx`.",
          commonMistake:
            "Drawing only `User → LangChain → VectorDB → OpenAI` and omitting auth/ACLs, input-output guardrails, caching, evals, and streaming.",
          followUps: [
            {
              question: "How do you pick when to add agentic tool calling?",
              answer:
                "Only when the workflow requires multi-step dynamic decisions (calling APIs, running SQL, looping on tool outputs). For deterministic lookup + summary flows, a fixed DAG/RAG pipeline is faster, cheaper, and far more reliable.",
            },
          ],
          interviewTip:
            "Draw **Offline Ingestion → Online Query Path → Guardrails/Evals/Telemetry** clearly in 3 horizontal lanes — clean, complete, and executive-ready.",
        },
      ],
    },
    {
      id: "round-2-genai-rag-coding",
      title: "Round 2 – GenAI, RAG & Coding",
      categoryLabel: "RAG, Vector DBs, Chunking, LoRA/QLoRA, Evals, MLOps & Python (Q8–Q19)",
      status: "Available",
      questions: [
        {
          number: 8,
          question: "Explain the complete RAG architecture.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["RAG", "GenAI", "Retrieval", "LLMs"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-llms-rag-1",
            href: "/subjects/ai-ml/llms-rag/ai-ml-llms-rag-1/",
          },
          conciseAnswer:
            "**RAG (Retrieval-Augmented Generation)** grounds an LLM in fresh, private, verifiable external knowledge without retraining weights:\n1. **Indexing Stage (Offline):** Load PDFs/HTML/tables → clean & parse layout → **chunk** into coherent passages → attach rich **metadata** (`doc_id`, `updated_at`, `acl_role`, `section_title`) → generate **dense embeddings** AND populate **BM25 lexical index** → upsert idempotently using content hash.\n2. **Query & Retrieval Stage (Online):** Normalize/rewrite query (multi-query or HyDE when ambiguous) → **apply RBAC metadata pre-filter** → run **Hybrid Search** (BM25 + Dense vector cosine/IP) → fuse top-`50` with **Reciprocal Rank Fusion (RRF)**.\n3. **Precision Stage:** Run a **Cross-Encoder Reranker** over top-`50` → pick top-`5` to `8` highest-signal chunks (mitigates 'Lost in the Middle').\n4. **Generation & Citation Stage:** Inject chunks into a grounded system prompt requiring inline `[doc_id]` citations and explicit *\"I don't have enough context\"* refusal when unsupported → stream answer via SSE.",
          productionReality:
            "80% of 'bad RAG answers' are actually **ingestion/retrieval bugs, not LLM bugs** — broken PDF tables, stale deleted docs still living in the index, missing ACL filters, or top-`k` missing the right chunk. Always log retrieved chunk IDs & scores per request so you can debug Recall@K independently of generation.",
          commonMistake:
            "Skipping BM25 lexical search (dense embeddings miss exact error codes, SKUs, and part numbers like `ERR_4092`!) or stuffing 20 unreranked chunks into context.",
          followUps: [
            {
              question: "How do you handle document updates and deletions?",
              answer:
                "Track `(doc_id, content_hash, chunk_ids[])`. On update/delete webhook, upsert only changed chunks and explicitly hard-delete stale vectors so revoked policies never leak into answers.",
            },
          ],
          interviewTip:
            "Explain RAG as a **4-stage funnel**: `Ingest/Index → Hybrid Recall (BM25+Dense+RRF) → Cross-Encoder Precision → Grounded Cited Generation`.",
        },
        {
          number: 9,
          question: "Why do we need vector databases?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Vector DB", "HNSW", "Embeddings", "RAG"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-vector-chunking",
            href: "/subjects/ai-ml/llms-rag/ai-ml-vector-chunking/",
          },
          conciseAnswer:
            "Traditional B-Tree SQL indexes match **exact keywords/ranges**, not **semantic meaning** ('cancel subscription' vs 'stop monthly billing'). **Vector databases** (Qdrant, Pinecone, Milvus, Weaviate, `pgvector`) store high-dimensional embeddings (768–3072 floats) and execute fast **ANN (Approximate Nearest Neighbor)** similarity search:\n1. **Why not brute force?** Exact cosine scan over 10M × 1536-dim vectors is `O(N·d)` — seconds per query and huge RAM bandwidth.\n2. **How ANN accelerates it:** **HNSW** builds a multi-layer proximity graph for **millisecond `O(log N)` recall (>95%)**; **IVF** clusters vectors into Voronoi cells; **PQ / Scalar Quantization (INT8/binary)** cuts RAM 4–32×.\n3. **Why dedicated Vector DBs over plain FAISS:** Built-in **metadata pre-filtering** (RBAC ACLs, tenant, date), **hybrid sparse+dense search**, horizontal sharding, backups, WAL durability, and live CRUD upserts.",
          productionReality:
            "**Don't jump straight to a separate cluster at small scale!** Below ~5–10M chunks, **`pgvector` (`HNSW` + `tsvector`) inside PostgreSQL** gives ACID joins, exact tenant ACLs, zero dual-write sync bugs, and one fewer system to operate. Move to Qdrant/Milvus/OpenSearch once vector RAM, QPS, or filtering selectivity demands independent horizontal scaling.",
          commonMistake:
            "Applying metadata filters *after* ANN search (post-filtering returns zero results for restrictive tenants!) instead of filtered HNSW / pre-filtering.",
          followUps: [
            {
              question: "Cosine similarity vs Dot Product vs L2 Euclidean?",
              answer:
                "If embeddings are unit-normalized (`||v||=1`), Cosine, Dot Product, and L2 produce the exact same ranking! Prefer Dot Product on normalized vectors (fewest CPU ops); use Cosine if magnitudes vary.",
            },
          ],
          interviewTip:
            "Mention the **exact pragmatic threshold**: `pgvector` for `<5M` vectors & strict SQL ACLs; dedicated Qdrant/Milvus/OpenSearch when RAM/QPS outgrows Postgres.",
        },
        {
          number: 10,
          question: "What are different document chunking strategies?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["RAG", "Chunking", "NLP", "Data Pipeline"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-vector-chunking",
            href: "/subjects/ai-ml/llms-rag/ai-ml-vector-chunking/",
          },
          conciseAnswer:
            "Chunking controls **retrieval granularity** — too big dilutes vector meaning; too small destroys context:\n1. **Fixed-Size Token Chunking (with overlap):** Slice every `N` tokens (e.g., 512 with 10–15% overlap). Fast & predictable, but blindly cuts sentences/tables in half.\n2. **Recursive Character / Structure-Aware Splitting:** Splits hierarchically by `\\n\\n` → `\\n` → sentence → word, respecting Markdown headings, code AST blocks, and HTML sections (**best general baseline**).\n3. **Semantic Chunking:** Embeds consecutive sentences and splits only where cosine similarity drops sharply (topic shift) — higher coherence, extra ingest compute.\n4. **Parent-Child (Small-to-Big) Chunking:** Index tiny 150-token child chunks for sharp vector recall, then pass the enclosing 1,000-token parent section to the LLM for rich generation context.\n5. **Contextual Retrieval (Anthropic pattern):** Prepend a short LLM-generated doc/section summary header to every chunk before embedding so pronouns/headers aren't orphaned ('It increased 12%' → '[Q3 Acme Report] Revenue increased 12%').",
          productionReality:
            "PDF tables, legal clauses, and code files **break naive text splitters**. Parse PDFs layout-first (Docling / Unstructured / Vision-LLM OCR) into clean Markdown tables, keep table headers attached to split rows, and inject `breadcrumb: Doc > Chapter > Section` into every chunk.",
          commonMistake:
            "Using fixed 500-character splits on code or financial tables without preserving function boundaries or column headers.",
          followUps: [
            {
              question: "When does Parent-Child chunking beat standard chunking?",
              answer:
                "Whenever exact needle facts sit inside large explanatory procedures (legal policies, runbooks, API docs) — small children win vector recall, large parents prevent truncated answers.",
            },
          ],
          interviewTip:
            "Recommend **Structure-Aware Recursive + Breadcrumb Metadata** as baseline, and **Parent-Child / Contextual Retrieval** as the production upgrade.",
        },
        {
          number: 11,
          question: "How do you choose chunk size and overlap?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["RAG", "Chunking", "Hyperparameters", "Evaluation"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-vector-chunking",
            href: "/subjects/ai-ml/llms-rag/ai-ml-vector-chunking/",
          },
          conciseAnswer:
            "Never guess chunk size blindly — tie it to **query type, embedding model limit, and empirical eval metrics**:\n1. **Start With Query Granularity:**\n   • **Factoid / FAQ / SKU lookups:** `128–256` tokens (sharp, laser-focused embeddings).\n   • **General docs / policies / technical QA:** `400–600` tokens (strong default baseline).\n   • **Multi-paragraph reasoning / contracts:** `800–1,200` tokens (or Parent-Child: 200 child → 1,000 parent).\n2. **Overlap Rule of Thumb:** **`10%–20%`** (e.g., 50–100 tokens on a 512-token chunk). Too low splits boundary facts; too high (`>30%`) bloats vector RAM, duplicates top-`k` slots with near-identical text, and wastes LLM tokens.\n3. **Hard Ceiling:** Always check the **embedding model's max context** (e.g., `bge-small` / older `MiniLM` truncate silently at 256–512 tokens!).\n4. **Tune Empirically:** Benchmark `{256, 512, 1024}` × `{10%, 15%}` on a **50–200 question Golden Eval Set**, picking the winner by **Recall@5, MRR, and Faithfulness** (plus latency/cost).",
          productionReality:
            "Use **token counts (via the actual model tokenizer, e.g. `tiktoken`)**, never raw character counts — code and JSON consume far more tokens per character than English prose.",
          commonMistake:
            "Setting `chunk_size=1024` with an embedding model whose hard window is `512` tokens — silently throwing away the second half of every chunk!",
          followUps: [
            {
              question: "What if different document types live in one knowledge base?",
              answer:
                "Don't force one size on everything — route FAQs (small), markdown manuals (recursive heading), and PDF tables (row-group + header) through type-specific chunkers sharing one unified metadata schema.",
            },
          ],
          interviewTip:
            "Give concrete starting numbers (`400–512 tokens`, `10–15% overlap`), warn about **embedding truncation**, and emphasize **tuning via Recall@K on a golden eval set**.",
        },
        {
          number: 12,
          question: "What is reranking, and why is it required?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["RAG", "Reranking", "Cross-Encoder", "Search"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-hybrid-rerank",
            href: "/subjects/ai-ml/llms-rag/ai-ml-hybrid-rerank/",
          },
          conciseAnswer:
            "Reranking is a **two-stage precision booster** that re-scores top-`50` fast candidates down to the truly best top-`5` before calling the LLM:\n1. **Stage 1 — Bi-Encoder / BM25 (Fast Recall):** Encodes `query` and `doc` **independently** into static vectors. Scales to millions of docs in milliseconds, **but loses fine-grained word-by-word cross-attention** between query and passage.\n2. **Stage 2 — Cross-Encoder Reranker (High Precision):** Concatenates **`[CLS] query [SEP] document [SEP]`** and runs **full bidirectional attention** across every query–document token pair (e.g., `bge-reranker-large`, Cohere Rerank). Way more accurate, but `O(N)` too slow for the full corpus — so run it strictly on the top `30–50` candidates!\n3. **Why It's Required:** Cuts hallucinations from noisy chunks, defeats the **'Lost in the Middle'** LLM attention dip by putting the #1 answer at rank 1, and **saves LLM input tokens** (send 5 sharp chunks instead of 20 noisy ones).",
          productionReality:
            "Adding a cross-encoder adds **`~40–150ms`** latency — usually more than repaid because feeding `5` clean chunks instead of `20` speeds up LLM prefill/TTFT and cuts token bills by 50–70%. Skip reranking only for ultra-low-latency `<80ms` autocomplete or tiny single-doc contexts.",
          commonMistake:
            "Calling a cross-encoder across 10,000 documents online (latency explodes!) or passing raw cosine scores straight into thresholding without normalizing across BM25 and dense retrievers (use RRF first!).",
          followUps: [
            {
              question: "What is Reciprocal Rank Fusion (RRF) vs Cross-Encoder reranking?",
              answer:
                "RRF is a lightweight, score-free formula (`∑ 1/(k + rank)`) that merges BM25 and dense ranked lists cleanly before reranking. Cross-Encoders actually read query + text together with neural attention to judge true relevance.",
            },
          ],
          interviewTip:
            "Explain the **Bi-Encoder (precomputed, fast, coarse) vs Cross-Encoder (joint attention, slow, precise)** trade-off — it answers the 'why two stages?' question in 20 seconds.",
        },
        {
          number: 13,
          question: "RAG vs Fine-tuning – when would you choose each?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["RAG", "Fine-Tuning", "LLMs", "Architecture"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-lora-qlora",
            href: "/subjects/ai-ml/llms-rag/ai-ml-lora-qlora/",
          },
          conciseAnswer:
            "Use the golden mental rule: **RAG teaches *new/changing facts*; Fine-tuning teaches *behavior, format, domain language, or style***:\n1. **Choose RAG when:** Data changes daily/hourly (policies, tickets, prices), you need **verifiable citations**, **strict per-user RBAC permissions** (cannot memorize restricted HR docs inside shared weights!), or zero hallucinated facts outside source docs.\n2. **Choose Fine-Tuning when:** You need a **strict JSON/SQL output format**, brand tone, domain jargon/reasoning style (medical/legal classification), lower **system-prompt token overhead**, or **distilling a 70B frontier model into a tiny fast 8B local model**.\n3. **Choose Both (Hybrid) when:** High-accuracy enterprise systems retrieve fresh facts via RAG AND use a fine-tuned small model to follow domain citation rules, handle messy jargon, and slash cost/latency 10×.",
          productionReality:
            "Always follow the **cost escalation ladder**: `Prompt Engineering → RAG + Reranking → Eval-driven Fine-Tuning`. Fine-tuning **does not reliably eliminate hallucinations** on unseen factual knowledge and costs far more to maintain when source docs change weekly.",
          commonMistake:
            "Proposing fine-tuning to keep an LLM 'up to date' on dynamic company PDFs or customer inventory — weights go stale immediately and cannot enforce tenant permissions.",
          followUps: [
            {
              question: "Can fine-tuning *reduce* RAG token bills?",
              answer:
                "Yes — baking lengthy few-shot formatting examples and tone instructions directly into LoRA weights shortens every single system prompt and can let an 8B model match a prompted 70B model.",
            },
          ],
          interviewTip:
            "Give the crisp rule: **Facts & ACLs → RAG; Behavior, Format & Distillation → Fine-tuning; Always climb Prompt → RAG → Fine-tune**.",
        },
        {
          number: 14,
          question: "Explain LoRA and QLoRA.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["LoRA", "QLoRA", "PEFT", "Fine-Tuning", "Quantization"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-lora-qlora",
            href: "/subjects/ai-ml/llms-rag/ai-ml-lora-qlora/",
          },
          conciseAnswer:
            "Full fine-tuning updates **all billions of weights** (requiring ~16 bytes/param for FP16 weights + grads + AdamW states — >1 TB VRAM for 70B!). **LoRA** and **QLoRA** solve this via **Parameter-Efficient Fine-Tuning (PEFT)**:\n1. **LoRA (Low-Rank Adaptation):** Freezes base weight `W₀ (d × k)` and injects two tiny trainable matrices **`B (d × r)` and `A (r × k)`** where rank **`r ≪ d`** (e.g., `r = 8–64`): `W = W₀ + (α / r) · BA`. Trains **<1% of parameters**, slashes optimizer memory massively, **adds zero inference latency** (merge `BA` back into `W₀`!), and lets one base GPU serve **dozens of tenant adapters dynamically**.\n2. **QLoRA (Quantized LoRA):** Takes LoRA further by loading the **frozen base model `W₀` in 4-bit NormalFloat (`NF4`)** + **Double Quantization** (quantizes quantization constants too!) + **Paged Optimizers** (spills spike memory to CPU RAM cleanly). Dequantizes blocks to `BF16` on the fly during forward/backward while keeping trainable `A, B` adapters in `BF16` — letting you fine-tune a **65B–70B model on a single 48 GB GPU**!",
          productionReality:
            "Target **all linear layers (`q, k, v, o, gate, up, down`)**, not just `q, v`, for accuracy close to full fine-tuning. Init `B = 0` and `A ~ N(0, σ²)` so training starts smoothly at exact pretrained weights (`ΔW = 0`). Watch out for slightly slower training step time in QLoRA due to 4-bit dequantization overhead.",
          commonMistake:
            "Claiming QLoRA trains weights in 4-bit directly (gradients and LoRA adapters `A, B` remain in `BF16` precision; only frozen `W₀` is stored in `NF4`!) or forgetting to tune `lora_alpha` alongside rank `r`.",
          codeSnippet: {
            language: "python",
            code: `bnb_cfg = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                             bnb_4bit_use_double_quant=True, bnb_4bit_compute_dtype=torch.bfloat16)
lora_cfg = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
                      target_modules=["q_proj","k_proj","v_proj","o_proj","gate_proj","up_proj","down_proj"])`,
          },
          followUps: [
            {
              question: "Why NF4 instead of standard INT4?",
              answer:
                "Neural network weights follow a bell-shaped Normal distribution. NF4 places quantization bins at equal quantiles of N(0,1) — giving far more precision near zero where most weights live.",
            },
          ],
          interviewTip:
            "Memorize the 3 QLoRA pillars: **`NF4` 4-bit frozen base + Double Quantization + Paged Optimizers**, while LoRA adapters train in `BF16`.",
        },
        {
          number: 15,
          question: "How do you evaluate RAG applications?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["RAG", "Evaluation", "Ragas", "LLMOps", "Metrics"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "llms-rag",
            questionId: "ai-ml-rag-evals",
            href: "/subjects/ai-ml/llms-rag/ai-ml-rag-evals/",
          },
          conciseAnswer:
            "Evaluate **Retrieval and Generation separately** — otherwise you never know whether a wrong answer came from missing chunks or a hallucinating LLM:\n1. **Retrieval Metrics (Deterministic — No LLM Judge Needed):**\n   • **Recall@K:** Was the golden source chunk retrieved in top-`K`? (If Recall@5 < 85%, fix chunking/hybrid search *first*!)\n   • **MRR / NDCG@K:** Did the right chunk land at rank **1** instead of rank 8? (Measures reranker quality.)\n2. **Generation Metrics — The RAG Triad (Ragas / DeepEval / LLM-as-a-Judge):**\n   • **Context Relevance:** Are retrieved chunks clean or full of noise?\n   • **Faithfulness (Groundedness):** Is every claim in the answer supported *strictly* by retrieved context? (Directly catches hallucinations!)\n   • **Answer Relevance:** Did the final response actually answer the user's question?\n3. **Production Ops Loop:** Run a **100–300 item Golden Dataset** (covering happy paths, multi-hop, adversarial, and *unanswerable* refusal cases) on every PR before merging prompt/chunk/model changes, and sample real traffic asynchronously for human-calibrated audits.",
          productionReality:
            "**LLM-as-a-Judge has known biases** (verbosity bias, self-preference, position bias). Mitigate with binary/rubric checklists (not vague 1–10 scores), swap A/B order on pairwise checks, and periodically calibrate judge agreement (`Cohen's κ`) against domain-expert human labels.",
          commonMistake:
            "Relying solely on BLEU/ROUGE n-gram overlap (misses paraphrased correctness!) or skipping unanswerable refusal tests (so models fabricate confident wrong answers).",
          followUps: [
            {
              question: "High Faithfulness + Low Answer Relevance — what went wrong?",
              answer:
                "The model stayed strictly grounded in the retrieved chunks (didn't hallucinate), yet dodged or missed the user's real question — usually bad query rewriting or a weak prompt.",
            },
          ],
          interviewTip:
            "Split clearly into **Retrieval (`Recall@K`, `MRR`, `NDCG`) → RAG Triad (`Context Relevance`, `Faithfulness`, `Answer Relevance`) → Golden CI Gate + Unanswerable Tests**.",
        },
        {
          number: 16,
          question: "How would you deploy and monitor ML/GenAI models in production?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["MLOps", "LLMOps", "Deployment", "Monitoring", "vLLM"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "mlops-evals",
            questionId: "ai-ml-deployment-1",
            href: "/subjects/ai-ml/mlops-evals/ai-ml-deployment-1/",
          },
          conciseAnswer:
            "Treat models, prompts, datasets, and vector indexes as **versioned, rollback-able production artifacts**:\n1. **Serving Layer:** Package classical ML behind FastAPI + ONNX/Triton autoscaling on CPU/RPS. Serve self-hosted LLMs via **vLLM / TGI / TensorRT-LLM** (using **Continuous Batching + PagedAttention + FP8/AWQ quantization**), or managed endpoints behind a **Model Gateway** with timeouts, retries, and fallback routing.\n2. **Safe Rollouts:** Never flip 100% traffic blindly! Promote **`Eval CI Gate → Shadow Mode → Canary (5% → 25% → 100%)`** with instant automated rollback on latency/error/guardrail regression.\n3. **Monitoring (3 Distinct Layers):**\n   • **Infra / Serving:** p95/p99 latency, **TTFT (Time to First Token)**, **TPOT/ITL (tokens/sec)**, GPU VRAM/KV-cache utilization, `429/5xx` rate.\n   • **ML Quality / Drift:** **Data drift** (PSI / KS-test on input distributions), **Concept drift** (delayed ground-truth F1/AUC), **Embedding drift** (cosine centroid shift).\n   • **GenAI Specific:** Tokens/req & **cost per resolved query**, guardrail block rate, citation failure rate, refusal rate, and user thumbs-up/down.",
          productionReality:
            "**OpenTelemetry GenAI Semantic Conventions** let you trace every single RAG hop (`embed → retrieve → rerank → llm`) in one flamegraph with prompt hash, model version, token count, and cost — making regressions debuggable in minutes instead of days.",
          commonMistake:
            "Monitoring only CPU/RAM/HTTP 200s — an ML model can return **`200 OK` all day while silently hallucinating or serving completely drifted predictions**!",
          followUps: [
            {
              question: "Data Drift vs Concept Drift?",
              answer:
                "Data drift means input distribution P(X) shifted (e.g., new slang, seasonal buyers). Concept drift means the underlying relationship P(y|X) changed (e.g., fraudsters invent a new attack pattern making old rules wrong even on identical X).",
            },
          ],
          interviewTip:
            "Highlight **`TTFT + TPOT + Cost/Query + Drift (Data/Concept/Embedding) + Shadow/Canary Rollout`** — covers both classic ML and modern GenAI.",
        },
        {
          number: 17,
          question: "Find the second-largest element in a list.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Python", "Coding", "Arrays"],
          repoLink: {
            subjectSlug: "python",
            subjectTitle: "Python",
            topicId: "python-basics",
            questionId: "py-basic-2",
            href: "/subjects/python/python-basics/py-basic-2/",
          },
          conciseAnswer:
            "Track **`first` (largest)** and **`second` (second-largest distinct)** in a **single `O(n)` pass with `O(1)` space** — avoid `sort()` (`O(n log n)`) and handle **duplicates, negatives, and lists shorter than 2 distinct elements** cleanly!",
          productionReality:
            "Always clarify edge cases with the interviewer first: *\"Should `[10, 10, 9]` return `9` (second-largest distinct) or `10`? What about negative numbers or empty lists?\"* Using `float('-inf')` (or `None`) handles negative numbers cleanly without assuming `0`.",
          commonMistake:
            "Initializing `first = second = 0` (breaks on `[-5, -2, -9]`!), forgetting `x != first` for duplicate maxes (`[10, 10, 8]` returns `10` instead of `8`), or sorting unnecessarily in `O(n log n)`.",
          codeSnippet: {
            language: "python",
            code: `def second_largest(nums: list[int]) -> int | None:
    first = second = float("-inf")
    for x in nums:
        if x > first:
            second, first = first, x
        elif first > x > second:  # strict '<' skips duplicate max values
            second = x
    return None if second == float("-inf") else int(second)

# Tests: [10, 10, 9] -> 9 | [-5, -2, -9] -> -5 | [7, 7] -> None
# Time: O(n), Space: O(1)`,
          },
          followUps: [
            {
              question: "How would you generalize to the K-th largest element?",
              answer:
                "Maintain a min-heap (`heapq`) of size `k` in `O(n log k)` time and `O(k)` space, or use Quickselect for `O(n)` average time.",
            },
          ],
          interviewTip:
            "Ask about **duplicates and negative values** *before* coding — instant senior signal on an easy question.",
        },
        {
          number: 18,
          question: "Flatten a nested list.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Python", "Coding", "Recursion", "Generators"],
          repoLink: {
            subjectSlug: "python",
            subjectTitle: "Python",
            topicId: "py-iterators-generators",
            questionId: "py-gen-1",
            href: "/subjects/python/py-iterators-generators/py-gen-1/",
          },
          conciseAnswer:
            "Two clean solutions depending on nesting depth:\n1. **Recursive Generator (`yield from`)** — cleanest and lazy (`O(depth)` call stack).\n2. **Iterative Explicit Stack** — **safe against Python's ~1,000 recursion limit** on deeply nested payloads (e.g., arbitrary JSON trees!).\nBoth run in **`O(N)` total time** visiting every element exactly once.",
          productionReality:
            "When flattening untrusted/deeply nested JSON from APIs or document ASTs in production, prefer the **iterative stack** (or `collections.abc.Iterable` excluding `str`/`bytes` so strings don't get shredded character-by-character into infinite recursion!).",
          commonMistake:
            "Checking `isinstance(x, Iterable)` without excluding `(str, bytes)` — iterating a 1-char string yields itself forever (`RecursionError`)!",
          codeSnippet: {
            language: "python",
            code: `# 1) Clean recursive generator (fine for normal depth)
def flatten_rec(items):
    for x in items:
        if isinstance(x, list):
            yield from flatten_rec(x)
        else:
            yield x

# 2) Iterative stack (safe for >1,000 nesting levels — preserves exact order!)
def flatten_iter(items):
    stack = [iter(items)]
    out = []
    while stack:
        try:
            x = next(stack[-1])
        except StopIteration:
            stack.pop()
            continue
        if isinstance(x, list):
            stack.append(iter(x))
        else:
            out.append(x)
    return out
# [1, [2, [3, 4], []], 5] -> [1, 2, 3, 4, 5] | Time: O(N)`,
          },
          followUps: [
            {
              question: "Why use `yield from` instead of building intermediate lists?",
              answer:
                "Streaming lazily uses `O(depth)` extra memory instead of copying elements across sublists at every level (`list.extend` creates extra allocations).",
            },
          ],
          interviewTip:
            "Write the clean recursive `yield from` first, then proactively note Python's **1,000 recursion limit** and offer the **explicit iterator stack**.",
        },
        {
          number: 19,
          question: "Find the maximum element in an array.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Python", "Coding", "Arrays"],
          repoLink: {
            subjectSlug: "python",
            subjectTitle: "Python",
            topicId: "python-basics",
            questionId: "py-basic-2",
            href: "/subjects/python/python-basics/py-basic-2/",
          },
          conciseAnswer:
            "Initialize `best = nums[0]` (after guarding the empty-array case!) and scan once from index `1` updating `if x > best: best = x`. Runs in **`O(n)` time and `O(1)` extra space**. In production Python, use built-in **`max(nums)`** (implemented in C — much faster than a Python `for` loop!).",
          productionReality:
            "If the array is **massive (billions of floats)** in ML workloads, use **NumPy vectorized `arr.max()`** (SIMD, zero Python box overhead) or a streaming generator `max(stream)` in **`O(1)` RAM** rather than loading everything into a list.",
          commonMistake:
            "Initializing `best = 0` (returns `0` instead of `-2` for `[-5, -2, -9]`) or skipping the empty-input guard (`ValueError` / `IndexError`).",
          codeSnippet: {
            language: "python",
            code: `def find_max(nums: list[int]) -> int:
    if not nums:
        raise ValueError("Array must not be empty")
    best = nums[0]          # handles all-negative arrays safely
    for x in nums[1:]:
        if x > best:
            best = x
    return best
# Production Python: max(nums) | Time: O(n), Space: O(1)`,
          },
          followUps: [
            {
              question: "How would you find the max across a 1 TB distributed log file?",
              answer:
                "Map-Reduce / streaming scan: each worker computes its local chunk maximum in `O(1)` RAM, then reduce the worker maxima with a single `max()` pass (associative & commutative!).",
            },
          ],
          interviewTip:
            "Keep it crisp: **empty guard + `nums[0]` init + `O(n)/O(1)` + mention C-level `max()` / NumPy SIMD**.",
        },
      ],
    },
    {
      id: "round-3-client-managerial",
      title: "Round 3 – Client / Managerial Discussion",
      categoryLabel: "GenAI Delivery, POC-to-Prod, Cost/Latency, Cloud MLOps & Failure Handling (Q20–Q24)",
      status: "Available",
      questions: [
        {
          number: 20,
          question: "Explain your GenAI project architecture end to end.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["System Design", "GenAI", "Architecture", "Client Round"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "mlops-evals",
            questionId: "ai-ml-case-rag",
            href: "/subjects/ai-ml/mlops-evals/ai-ml-case-rag/",
          },
          conciseAnswer:
            "In a client/managerial round, **pitch business impact first, then clean 4-layer architecture, then measurable numbers** (never ramble about libraries!):\n1. **Business Problem & KPI:** State who used it, volume (`X` docs / `Y` daily queries), and the measurable win (e.g., ticket resolution time cut 45%, groundedness >92%, cost <$0.008/query).\n2. **Data & Indexing Plane:** Automated sync from enterprise sources → layout parser → structure-aware chunker → ACL metadata tagging → hybrid **BM25 + dense vector index**.\n3. **Serving & Safety Plane:** API Gateway (SSO/RBAC + rate limit) → input PII/injection guardrail → semantic cache → ACL-filtered hybrid retrieval → cross-encoder reranker → model router → output grounding check + inline citations via SSE.\n4. **Reliability & Governance:** Golden eval CI gate, OTel cost/latency dashboards, fallback model provider, and feedback loop capturing low-rated queries into the eval dataset.",
          productionReality:
            "Clients care deeply about **data privacy** (*'Is our data used to train vendor models?'* — zero-data-retention APIs or VPC-hosted models), **hallucination liability** (strict citations + refusal policy), and **total monthly bill** (model routing + caching).",
          commonMistake:
            "Diving straight into LangChain/Pinecone brand names without explaining the **business metric, security/RBAC model, eval accuracy, and unit cost**.",
          followUps: [
            {
              question: "What was the hardest production bug you hit and fixed?",
              answer:
                "Structure via STAR: **Symptom** (e.g., stale policy chunks or p99 >8s) → **Root Cause** (missing delete webhook or unreranked 15-chunk context) → **Fix** (content-hash tombstone sync / semantic cache + reranker) → **Result** (exact % drop in errors/latency).",
            },
          ],
          interviewTip:
            "Keep a crisp **2-minute executive pitch** ready: `Problem + Users → 3-Box Architecture → Security/Evals → Before/After Metrics`.",
        },
        {
          number: 21,
          question: "How would you convert a GenAI POC into a production-ready application?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["LLMOps", "Production", "Governance", "GenAI"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "mlops-evals",
            questionId: "ai-ml-safe-rollouts",
            href: "/subjects/ai-ml/mlops-evals/ai-ml-safe-rollouts/",
          },
          conciseAnswer:
            "A POC proves *it can work on 10 cherry-picked examples*; **production proves it works safely at 10,000 queries/day with real users**. Follow this 6-step checklist:\n1. **Deterministic Evaluation Gate:** Build a 150–300 query golden test set (happy path, edge cases, adversarial, *out-of-scope refusals*) wired into CI before any prompt or model change ships.\n2. **Security, Privacy & RBAC:** Add SSO/JWT auth, **document-level ACL filtering in retrieval**, PII masking before LLM calls, prompt-injection scanners, and zero-data-retention vendor agreements.\n3. **Data Pipeline Automation:** Replace manual notebook uploads with scheduled/CDC incremental ingestion, schema validation, deduplication, and deletion sync.\n4. **Reliability & Cost Controls:** Streaming SSE, timeouts + circuit breakers + fallback model provider, semantic caching, per-tenant token quotas, and hard daily spend alerts.\n5. **Observability & Prompt Versioning:** Store prompts in a versioned registry; log OTel traces (retrieved chunks, TTFT, tokens, cost, citations) plus user feedback.\n6. **Phased Rollout:** Ship **Internal Beta → Shadow Mode → Canary (5% → 25% → 100%)** with instant rollback playbooks.",
          productionReality:
            "The #1 reason GenAI POCs stall before launch isn't model intelligence — it's **unmeasured hallucination risk, missing RBAC permissions, and runaway token costs** with no owner for ongoing data freshness.",
          commonMistake:
            "Saying 'just wrap the Jupyter notebook in FastAPI + Docker and deploy to Kubernetes' — skips evals, ACLs, guardrails, cost caps, and incremental indexing.",
          followUps: [
            {
              question: "How do you get stakeholder sign-off to move out of POC?",
              answer:
                "Agree upfront on quantitative Go/No-Go SLIs: e.g., Faithfulness ≥ 92%, Recall@5 ≥ 88%, p95 TTFT ≤ 1.5s, 0 ACL leak tests failing, and ≤ $X/month projected unit cost.",
            },
          ],
          interviewTip:
            "Frame POC → Prod around **6 concrete gates**: `Evals · Security/RBAC · Automated Ingestion · Resilience/Cost · Observability · Canary Rollout`.",
        },
        {
          number: 22,
          question: "How do you optimize LLM latency and token consumption?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["LLM Optimization", "Latency", "Cost", "vLLM", "Caching"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "agent-protocols",
            questionId: "ai-ml-agent-latency-cost",
            href: "/subjects/ai-ml/agent-protocols/ai-ml-agent-latency-cost/",
          },
          conciseAnswer:
            "Attack **TTFT (prefill)**, **TPOT (decode)**, and **billable tokens** in order of ROI:\n1. **Cache Aggressively (40–70% Savings):**\n   • **Prompt / Prefix Caching:** Reuse KV cache across shared system prompts & static docs (cuts input token cost up to 90% and speeds prefill!).\n   • **Semantic Caching (Redis):** Return cached answers for paraphrased repeat questions (cosine > `0.94`, scoped by tenant ACL + TTL!).\n2. **Model Routing & Distillation:** Route 70–80% of simple intents/extractions to a **small fast model** (Haiku/Flash/8B) and escalate only complex queries to frontier models — **5–15× cheaper & faster**.\n3. **Shrink Context & Output:** Rerank to send top `5` crisp chunks (not 20), trim bloated JSON schemas/few-shots, request concise structured outputs, and cap `max_tokens` (decode tokens cost 3–5× more than input tokens!).\n4. **Serving & UX Optimizations:** **SSE streaming** (cuts *perceived* latency dramatically), **parallel tool/retrieval calls** (remove serial waterfalls), **Continuous Batching + PagedAttention (vLLM)**, and **FP8/INT4 quantization** for self-hosted GPUs.",
          productionReality:
            "Watch out for **unscoped semantic caching** — serving User A's cached RBAC-protected answer to User B is a severe data breach! Always include `tenant_id + acl_group + index_version` inside the cache lookup key.",
          commonMistake:
            "Optimizing only GPU quantization while sending 12,000 noisy RAG tokens + serial tool calls on every request to an expensive frontier model.",
          followUps: [
            {
              question: "Prefill vs Decode — which is compute-bound vs memory-bound?",
              answer:
                "Prefill (reading the input prompt in parallel) is **compute-bound**. Decode (generating 1 token at a time while reading the full KV cache from HBM) is **memory-bandwidth-bound** — which is why GQA, KV quantization, and speculative decoding speed it up so much.",
            },
          ],
          interviewTip:
            "Present the ROI ladder cleanly: **1) Prefix + Semantic Cache → 2) Small-Model Routing → 3) Context Pruning + `max_tokens` → 4) SSE + Parallel Calls + vLLM/Quantization**.",
        },
        {
          number: 23,
          question: "Explain your experience with cloud deployment and MLOps.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["MLOps", "Cloud", "CI/CD", "Kubernetes", "AWS/GCP/Azure"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "mlops-evals",
            questionId: "ai-ml-safe-rollouts",
            href: "/subjects/ai-ml/mlops-evals/ai-ml-safe-rollouts/",
          },
          conciseAnswer:
            "Structure your answer around **reproducible pipelines + cloud-native serving + automated governance** (adapting specifics honestly to the cloud you actually used — AWS SageMaker/EKS, Azure ML/AKS, or GCP Vertex AI/GKE):\n1. **IaC & Environments:** Terraform provisions isolated `dev/staging/prod` VPCs, object storage (S3/Blob/GCS), vector DBs, secret managers, and autoscaling GPU/CPU node pools (spot/preemptible for offline batch jobs!).\n2. **CI/CD/CT (Continuous Training):** GitHub Actions / Azure DevOps builds slim Docker containers, runs unit + **data-schema** + **eval regression gates**, registers artifacts in **MLflow / Model Registry**, and promotes via canary/blue-green.\n3. **Data & Feature Lineage:** DVC/Delta/S3 versioning plus feature stores so any prediction can be traced back to the exact `(code SHA, model version, prompt hash, dataset snapshot)`.\n4. **Cost & Security Ops:** Scale-to-zero / HPA on GPU queue depth, IAM least-privilege roles (no hardcoded API keys!), private endpoints, and automated budget alerts.",
          productionReality:
            "**Never fabricate hands-on tool experience** in a client round — clients drill 2 levels deep! Clearly separate tools you ran in production from adjacent equivalents you understand conceptually (e.g., *'We deployed on AWS EKS + MLflow; the exact same pattern maps to Vertex AI / Azure ML'*).",
          commonMistake:
            "Running heavy 24/7 GPU nodes idle for low-traffic batch embedding jobs instead of autoscaling spot instances or serverless queues.",
          followUps: [
            {
              question: "How do you avoid runaway cloud GPU bills?",
              answer:
                "Right-size models with quantization/routing, use spot/preemptible GPUs for offline ingestion/fine-tuning, autoscale serving pods on request/KV queue depth (including scale-to-zero for internal dev), and set hard budget alerts.",
            },
          ],
          interviewTip:
            "Speak in **4 crisp pillars**: `IaC/Security · CI/CD/Eval Gates · Model/Prompt Lineage · GPU Cost Autoscaling`.",
        },
        {
          number: 24,
          question: "How would you handle model failures and poor prediction accuracy?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["MLOps", "Incident Response", "Reliability", "Drift", "Client Round"],
          repoLink: {
            subjectSlug: "ai-ml",
            subjectTitle: "AI / ML",
            topicId: "mlops-evals",
            questionId: "ai-ml-deployment-1",
            href: "/subjects/ai-ml/mlops-evals/ai-ml-deployment-1/",
          },
          conciseAnswer:
            "Run a calm **2-track incident playbook: contain user impact FIRST, then isolate root cause systematically**:\n1. **Immediate Containment (Minutes):**\n   • **Hard Outage / Timeout / 429:** Circuit breaker falls back to a **secondary LLM provider**, simpler **cached/rule-based heuristic**, or safe graceful message (*never crash checkout/core workflow*!).\n   • **Bad Accuracy Spike:** Instant **feature-flag rollback** to the last known-good `(model version, prompt hash, index snapshot)`.\n2. **Systematic Root-Cause Triage (In Order — Data First!):**\n   • **Layer 1 — Input Data / Feature Pipeline:** Null spikes, schema breaks, unit changes (`cents` vs `dollars`), broken OCR/PDF ingestion, or train-serving skew.\n   • **Layer 2 — Retrieval (for RAG):** Check **Recall@K** — stale index, failed delete sync, or embedding model mismatch (`query` vs `doc` encoder drift!).\n   • **Layer 3 — Drift:** Measure **Data Drift (PSI/KS)** and **Concept Drift** vs delayed ground-truth labels.\n   • **Layer 4 — Error Slice Analysis:** Break down errors by segment (language, customer tier, doc type) instead of staring at global average accuracy.\n3. **Permanent Prevention:** Convert the failing examples directly into **regression test cases inside the Golden Eval Dataset** before redeploying via Canary.",
          productionReality:
            "**80% of sudden accuracy collapses are silent upstream data/pipeline bugs, NOT model math** (e.g., an upstream microservice renamed a field or started sending `null`, or someone changed the embedding model without re-indexing old chunks!). Always check inputs and retrieval *before* wasting a week retraining.",
          commonMistake:
            "Jumping straight into 'retrain the model with more epochs' before checking input schemas, missing values, retrieval Recall@K, and rollback safety.",
          followUps: [
            {
              question: "What do you do when ground-truth labels arrive 30 days late?",
              answer:
                "Monitor fast **proxy signals** daily (input PSI drift, prediction distribution shift, confidence/entropy shift, guardrail blocks, user retry/thumbs-down rate) so you catch trouble weeks before delayed labels land.",
            },
          ],
          interviewTip:
            "Follow the golden SRE + ML order: **Contain (Fallback/Rollback) → Audit Data & Schema → Audit Retrieval → Segment Drift → Lock Fix Into Golden Eval Suite**.",
        },
      ],
    },
  ],
};
