import { Question } from "@/types";

export const aimlPhase2Additions: Record<string, Question[]> = {
  "ml-basics": [
    {
      id: "ai-ml-phase2-1",
      question: "Explain **MLE (Maximum Likelihood Estimation) vs MAP**, **Bayes' Theorem**, and **SVD / PCA Dimensionality Math** intuitively.",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-12-07",
      questionType: "Fundamentals",
      answer: {
        quickAnswer:
          "MLE chooses model parameters that best fit your observed data alone, while MAP blends that data fit with a prior belief to prevent overfitting. For dimensionality reduction, PCA finds top variance axes via SVD without squaring numerical errors.",
        whyItExists:
          "Pure data-fitting memorizes noise whenever datasets are small, and naive covariance matrix multiplication loses floating-point precision on correlated features. Understanding MAP and SVD explains why L2 regularization works and how Scikit-Learn keeps PCA numerically stable.",
        whatItIs:
          "Here is how probabilistic estimation and matrix compression connect in practice:\n\n" +
          "1. **Maximum Likelihood Estimation (MLE):** Finds parameters $\\theta$ that maximize $P(\\text{Data} \\mid \\theta)$. Maximizing log-likelihood gives standard **MSE** (under Gaussian noise) or **Cross-Entropy** (under Bernoulli labels)—with zero guardrails against extreme weights on small datasets.\n" +
          "2. **Maximum A Posteriori (MAP):** Applies Bayes' Theorem to maximize $P(\\theta \\mid \\text{Data}) \\propto P(\\text{Data} \\mid \\theta) P(\\theta)$. Adding a **Gaussian prior** (assuming weights stay near zero) turns mathematically into **L2 Ridge weight decay**, while a **Laplace prior** turns into **L1 Lasso sparsity**.\n" +
          "3. **Bayes' Theorem for Rare Events:** $P(A \\mid B) = \\frac{P(B \\mid A)P(A)}{P(B)}$ prevents the base-rate fallacy by weighing test accuracy against how rare the event actually is.\n" +
          "4. **PCA via SVD ($X = U \\Sigma V^T$):** Principal Component Analysis looks for orthogonal directions of maximum variance. Instead of computing the covariance matrix $X^T X$ explicitly, libraries factor centered data $X$ directly with Singular Value Decomposition so the right singular vectors $V^T$ give the exact principal axes without squaring the condition number.\n\n" +
          "**Concrete Trace:** Suppose a fraud detector has 99% accuracy, but only 1 in 1,000 transactions is fraudulent. Out of 100,000 transactions, it catches 99 true frauds and triggers ~999 false alarms on legitimate purchases—so a flagged alert has only a ~9% chance of actual fraud.",
        mentalModel:
          "If you flip a coin 3 times and get 3 Heads, MLE blindly concludes the coin lands Heads 100% of the time. MAP starts with your prior belief that normal coins are near 50/50 and nudges the estimate to a sensible ~65%.",
        internalWorking:
          "• **Why Gaussian Prior = L2:** Taking the negative log of a zero-mean Gaussian prior $\\exp(-\\frac{w^2}{2\\sigma^2})$ adds $\\frac{w^2}{2\\sigma^2}$ directly to the loss function—which is exact L2 weight decay.\n" +
          "• **Why SVD beats Eigendecomposition of $X^T X$:** Forming $X^T X$ squares the ratio between the largest and smallest singular values (the condition number), wiping out small eigenvalues in 32-bit or 64-bit floats.",
        codeDemo: {
          language: "python",
          code: `import numpy as np

# Numerical stability: compute PCA cleanly via SVD directly on centered X (avoiding X^T X!)
X = np.random.randn(500, 100)
X_centered = X - X.mean(axis=0)
U, S, Vt = np.linalg.svd(X_centered, full_matrices=False)
top_10_components = Vt[:10]          # Top 10 orthogonal directions!
projected = X_centered @ top_10_components.T`,
          explanation:
            "Scikit-Learn's PCA uses truncated SVD on centered data rather than forming X.T @ X because squaring the matrix magnifies floating-point rounding errors on nearly collinear features."
        },
        tradeoffs:
          "• **Advantages:** MAP regularizes small-sample models naturally, and SVD guarantees numerical stability even when features outnumber rows.\n" +
          "• **Limitations:** Full SVD costs $O(\\min(ND^2, N^2D))$ time and memory; on huge sparse matrices (1M × 100k), switch to `TruncatedSVD` (randomized SVD) instead.",
        usedInProduction:
          "Bayesian A/B conversion shrinkage on low-traffic pages, LoRA adapter initialization via low-rank SVD, and compressing 1536-dimensional embeddings down to 256 dimensions.",
        importantTakeaways: [
          "MLE fits the training data alone; MAP adds a prior (Gaussian prior = L2 Ridge, Laplace prior = L1 Lasso).",
          "Always factor centered data with SVD for PCA instead of forming $X^T X$ to preserve floating-point precision.",
          "In Bayes' Theorem, low base rates (like 0.1% fraud) make false positives dominate even when a detector is 99% accurate."
        ],
        followUpQuestions: [
          {
            question: "Solve the classic Fraud Base-Rate Bayes interview puzzle: Fraud is 0.1%, detector has 99% TPR and 1% FPR. If it flags a transaction, what is `P(Actual Fraud | Flag)`?",
            answer: "Out of 100,000 transactions, there are 100 true frauds (99 caught) and 99,900 legitimate ones (~999 false alarms). Therefore, $P(\\text{Fraud} \\mid \\text{Flag}) = 99 / (99 + 999) \\approx 9.0\\%$, not 99%."
          },
          {
            question: "How is Cross-Entropy Loss directly derived from MLE?",
            answer: "Each binary label follows a Bernoulli likelihood $\\hat{y}^y (1 - \\hat{y})^{1-y}$. Taking the log across all samples and flipping the sign to minimize gives Binary Cross-Entropy: $-\\sum [y \\log \\hat{y} + (1-y)\\log(1-\\hat{y})]$."
          }
        ],
        relatedTopics: [
          { title: "Overfitting & L1/L2 Regularization", id: "ai-ml-model-training-1" },
          { title: "Cross-Entropy vs KL Divergence", id: "ai-ml-kl-cross-entropy" }
        ]
      }
    }
  ],
  "neural-networks": [
    {
      id: "ai-ml-phase2-2",
      question: "Walk through a complete **PyTorch Training Loop** (`zero_grad`, `loss.backward()`, `optimizer.step()`, `torch.amp` Mixed Precision & `eval()` / `no_grad()`).",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Code-Based",
      answer: {
        quickAnswer:
          "A PyTorch training step clears old gradients, runs a mixed-precision forward pass, backpropagates the loss, clips gradient spikes, and updates weights. During evaluation, switch to model.eval() and torch.inference_mode() to freeze Dropout/BatchNorm and skip graph tracking.",
        whyItExists:
          "PyTorch accumulates gradients by default and tracks tensor operations in an autograd graph for backpropagation. Without explicit resets, mixed-precision settings, and evaluation guards, training mixes gradients across batches, overflows FP16, or runs out of GPU memory during validation.",
        whatItIs:
          "Every PyTorch training iteration follows five strict steps, followed by a separate evaluation mode:\n\n" +
          "1. **Clear Old Gradients (`optimizer.zero_grad(set_to_none=True)`):** Resets `.grad` pointers before the new batch so gradients from the previous batch do not leak into the current update.\n" +
          "2. **Mixed-Precision Forward Pass (`torch.autocast('cuda', dtype=torch.bfloat16)`):** Runs matrix multiplications in fast 16-bit `bfloat16` while keeping numerically sensitive reductions (like softmax and loss) in `float32`.\n" +
          "3. **Backpropagation (`loss.backward()`):** Walks the computation graph backward and populates `param.grad` for every trainable weight.\n" +
          "4. **Gradient Clipping (`clip_grad_norm_(params, 1.0)`):** Caps the total gradient vector norm at `1.0` so a single noisy batch cannot cause exploding weight updates.\n" +
          "5. **Optimizer Step (`optimizer.step()`):** Applies the update rule (such as AdamW) using the clipped gradients.\n" +
          "6. **Validation & Inference (`model.eval()` + `torch.inference_mode()`):** `model.eval()` disables Dropout and switches BatchNorm to stored running averages, while `inference_mode()` stops building the autograd graph to save VRAM.\n\n" +
          "**Concrete Trace:** On an H100 or A100 GPU, `nn.CrossEntropyLoss()` expects raw unnormalized logits (for example `[-1.2, 3.4, 0.5]`), because it fuses `log_softmax` and negative log-likelihood in CUDA for numerical stability.",
        mentalModel:
          "Think of `.grad` as a chalkboard that adds new numbers on top of old ones unless you wipe it clean with `zero_grad()`. That addition behavior is intentional so you can accumulate gradients across tiny micro-batches, and `eval()` + `inference_mode()` is locking the classroom door for an exam.",
        internalWorking:
          "• **Why `bfloat16` beats `float16`:** `FP16` uses only 5 exponent bits (max value 65,504), so small gradients underflow to zero unless wrapped in a `GradScaler`. `BF16` keeps the full 8-bit exponent range of `FP32`, preventing overflow/underflow without a scaler.\n" +
          "• **Why `set_to_none=True` is faster:** Instead of launching a CUDA `memset(0)` kernel across gigabytes of gradient buffers, it releases the pointer (`None`) and lets `.backward()` allocate and write once.",
        codeDemo: {
          language: "python",
          code: `import torch, torch.nn as nn

model = nn.Linear(128, 10).cuda()
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)
criterion = nn.CrossEntropyLoss()  # Expects RAW LOGITS (NEVER apply softmax before CrossEntropyLoss!)

model.train()
for x, y in train_loader:
    x, y = x.cuda(), y.cuda()
    optimizer.zero_grad(set_to_none=True)          # 1. Clear old gradients (faster than zeroing!)
    with torch.autocast("cuda", dtype=torch.bfloat16):
        logits = model(x)                          # 2. BF16 mixed-precision forward!
        loss = criterion(logits, y)
    loss.backward()                                # 3. Backprop gradients
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # 4. Clip spikes
    optimizer.step()                               # 5. Update weights`,
          explanation:
            "BF16 matches FP32's 8-bit exponent range, eliminating the GradScaler boilerplate required by FP16 while still cutting memory and doubling tensor core throughput."
        },
        tradeoffs:
          "• **Advantages:** `torch.inference_mode()` disables both autograd and tensor version counters, running faster and using less memory than `torch.no_grad()`.\n" +
          "• **Limitations:** Tensors created inside `inference_mode()` cannot be mutated in-place later if passed back into autograd-tracked operations; also, older GPUs (like T4/V100) lack native `BF16` hardware and must fall back to `FP16` + `GradScaler`.",
        usedInProduction:
          "PyTorch Lightning, Hugging Face Trainer and Accelerate, DeepSpeed, and large-scale LLM pretraining pipelines.",
        importantTakeaways: [
          "Always pair `model.eval()` (behavior of Dropout/BatchNorm) with `torch.inference_mode()` (disables autograd graph memory) during evaluation.",
          "Pass raw logits directly to `nn.CrossEntropyLoss()`—applying `softmax` beforehand breaks the fused log-softmax math.",
          "Prefer `bfloat16` over `float16` on Ampere/Hopper GPUs to avoid gradient underflow and `GradScaler` complexity."
        ],
        followUpQuestions: [
          {
            question: "How do you simulate Batch Size 64 on a single GPU that fits only Batch Size 8 cleanly?",
            answer: "Use Gradient Accumulation: run 8 micro-batches, divide each loss by 8 (`(loss / 8).backward()`), and call `optimizer.step()` plus `optimizer.zero_grad(set_to_none=True)` only once every 8 micro-steps."
          },
          {
            question: "Why does `set_to_none=True` in `zero_grad` improve speed?",
            answer: "Zeroing gradients launches a CUDA memset across every parameter gradient tensor. Setting `.grad = None` skips that memset and lets the next `.backward()` write directly into fresh buffers."
          }
        ],
        relatedTopics: [
          { title: "Backpropagation, Clipping & AdamW", id: "ai-ml-backprop-optimizers" },
          { title: "Distributed GPU Training (DDP/FSDP/ZeRO)", id: "ai-ml-distributed-training" }
        ]
      }
    }
  ],
  "genai-models": [
    {
      id: "ai-ml-phase2-3",
      question: "Deep-dive **LLM Precision & Quantization** (`FP32` vs `FP16` vs `BF16` vs `FP8` vs `INT8`/`INT4` **AWQ / GPTQ / GGUF**)—how much VRAM & quality do you trade?",
      difficulty: "Hard",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Design-Based",
      answer: {
        quickAnswer:
          "Lower-precision formats shrink LLM weights from 4 bytes per parameter (FP32) down to 2 bytes (BF16), 1 byte (FP8), or 0.5 bytes (INT4 AWQ/GPTQ). Because token generation is memory-bandwidth bound, cutting weight size 2x–4x directly boosts tokens/sec and cuts GPU server costs.",
        whyItExists:
          "A 70B parameter model takes 280 GB in FP32 and 140 GB in BF16—too large for a single 80 GB GPU. During autoregressive decoding, the GPU spends most of its time reading weights from HBM memory rather than doing math, so smaller weights mean both cheaper hardware and faster token streaming.",
        whatItIs:
          "LLM numerical formats trade minor decimal precision for dramatic VRAM and memory-bandwidth gains:\n\n" +
          "1. **FP32 (4 bytes/param):** Full single precision (`70B = 280 GB`). Used only for master optimizer states during training, never for serving.\n" +
          "2. **BF16 (2 bytes/param):** Standard for pretraining and max-quality serving (`70B = 140 GB`). Keeps FP32's 8-bit exponent so gradients never overflow.\n" +
          "3. **FP8 E4M3 (1 byte/param):** Native on NVIDIA H100/B200 Tensor Cores (`70B = 70 GB`). Delivers ~2x compute throughput and 50% VRAM reduction with `< 0.5%` perplexity change.\n" +
          "4. **INT4 Weight-Only (`AWQ`, `GPTQ`, `NF4` — 0.5 bytes/param):** Shrinks a 70B model to ~35–40 GB so it fits on a single 48 GB or 80 GB GPU. Weights stay 4-bit in memory and are dequantized on the fly to FP16 during matrix multiplies.\n" +
          "5. **GGUF (`llama.cpp`):** Packs 4-bit/5-bit/8-bit quantized layers (`Q4_K_M`) into a single portable file optimized for Apple Silicon unified memory and CPU+GPU hybrid laptops.\n\n" +
          "**Concrete Sizing Trace:** Serving Llama-3-70B in BF16 requires 140 GB for weights alone (at least two 80 GB H100s). Switching to FP8 cuts weights to 70 GB (fits on a single H200 with plenty of room for KV cache), and AWQ INT4 drops weights to ~38 GB so a single 80 GB A100 still has ~40 GB free for concurrent user KV caches.",
        mentalModel:
          "Think of AWQ as packing a suitcase for a flight: 99% of your clothes can be vacuum-sealed tightly into 4-bit bricks, while the 1% fragile items (high-salience activation channels) get extra padding in higher precision so nothing breaks.",
        internalWorking:
          "• **Why AWQ beats naive INT4 rounding:** A tiny ~0.1%–1% subset of weight channels multiplies huge activation outliers. AWQ runs a small calibration dataset, identifies those salient channels, and scales them up before quantization (and down afterward) so rounding error on critical paths stays minimal.\n" +
          "• **GPTQ vs AWQ:** GPTQ quantizes columns sequentially and updates remaining weights using approximate inverse Hessian math to compensate for rounding error; AWQ relies purely on activation statistics, making it faster to calibrate and less likely to overfit the calibration set.\n" +
          "• **KV Cache Quantization:** Beyond weights, vLLM (`--kv-cache-dtype fp8`) quantizes stored attention Keys and Values from 16-bit to 8-bit, doubling the number of concurrent long-context sessions a GPU can hold.",
        comparisonTable: {
          title: "LLM Numerical Precision & Quantization Matrix",
          headers: ["Format", "Bytes / Param", "70B Model VRAM (Weights)", "Best For"],
          rows: [
            ["FP32", "4 B", "280 GB", "Optimizer Master Weights / Numerical reference only"],
            ["BF16", "2 B", "140 GB", "Pretraining, LoRA training & max-quality serving"],
            ["FP8 (E4M3)", "1 B", "70 GB", "**H100/B200 production serving** (~2x throughput, near-zero loss)"],
            ["INT4 (AWQ / GPTQ)", "0.5 B", "~35–40 GB", "Cost-efficient single/dual GPU high-speed vLLM serving"]
          ]
        },
        codeDemo: {
          language: "text",
          code: `# Quick Serving VRAM Sizing Math (Weights + KV Cache):
# Llama-3-70B in BF16 = 140 GB weights -> needs 2x H100 (80GB) or 4x A100 (40GB)!
# Llama-3-70B in FP8  =  70 GB weights + ~10 GB KV Cache -> fits on 1x H200 or 2x A100(80GB)!
# Llama-3-70B in AWQ  =  38 GB weights -> fits cleanly on 1x A100-80GB with 40GB left for KV Cache!`,
          explanation:
            "Combining INT4/FP8 weight quantization with FP8 KV cache quantization (--kv-cache-dtype fp8 in vLLM) maximizes both single-request decode speed and total batch concurrency."
        },
        tradeoffs:
          "• **Advantages:** Cuts GPU fleet bills 2x–4x and accelerates memory-bound single-user token generation by up to ~3x.\n" +
          "• **Limitations:** Pushing down to 2-bit or 3-bit quantization (`IQ2`) noticeably degrades multi-step math, coding, and strict JSON tool calling even if casual chat looks fluent; always benchmark quantized checkpoints on your actual reasoning eval suite, not just WikiText perplexity.",
        usedInProduction:
          "Production vLLM and SGLang clusters serve FP8 on H100/B200 or AWQ INT4 on L40S/A10G GPUs, while developer laptops run GGUF `Q4_K_M` via Ollama and `llama.cpp`.",
        importantTakeaways: [
          "Use `BF16` for training (matches FP32 exponent range without FP16 underflow).",
          "Use `FP8` on Hopper/Blackwell GPUs for near-lossless 2x throughput, and `AWQ INT4` when fitting large models onto fewer GPUs.",
          "Don't forget KV cache memory—quantizing KV caches to `FP8` doubles concurrent long-context capacity."
        ],
        followUpQuestions: [
          {
            question: "Why does **AWQ (Activation-Aware Weight Quantization)** outperform naive RTN INT4?",
            answer: "Not all weights contribute equally to output accuracy. AWQ runs a tiny calibration pass to find the top ~0.1%–1% weights paired with large input activations, scaling them so they suffer minimal rounding error when compressed to 4 bits."
          },
          {
            question: "What happens inside **QLoRA** (`NF4` + Double Quantization)?",
            answer: "QLoRA freezes base model weights in 4-bit NormalFloat (`NF4`), quantizes the quantization scaling constants themselves (Double Quantization), adds trainable 16-bit LoRA adapters (`W + AB`), and uses paged CPU-GPU optimizer states so a single 48 GB GPU can fine-tune a 70B model."
          }
        ],
        relatedTopics: [
          { title: "vLLM Continuous Batching & PagedAttention", id: "ai-ml-inference-vllm" },
          { title: "GPU VRAM & Throughput Sizing Math", id: "ai-ml-gpu-sizing-math" }
        ]
      }
    }
  ],
  "llms-rag": [
    {
      id: "ai-ml-phase2-4",
      question: "Explain **TF-IDF vs BM25** Lexical Search Math—and why **BM25 + Dense Vector Hybrid Search** beats Embeddings alone in RAG!",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Internal Working",
      answer: {
        quickAnswer:
          "Dense embeddings capture semantic meaning but miss exact SKU codes, error strings, and proper nouns. BM25 upgrades TF-IDF with term-frequency saturation and document-length normalization, and fusing BM25 with vector search via Reciprocal Rank Fusion (RRF) boosts RAG recall.",
        whyItExists:
          "Pure vector databases like Pinecone or pgvector often fail when users search for exact identifiers like `ERR_504_GATEWAY` or `Section 4.2(b)` because embeddings smooth words into broad concepts. Meanwhile, older TF-IDF search lets long or keyword-stuffed pages dominate results.",
        whatItIs:
          "Production RAG pairs lexical keyword precision with dense semantic recall in three steps:\n\n" +
          "1. **TF-IDF (Baseline Keyword Scoring):** Multiplies Term Frequency (how often a word appears in a document) by Inverse Document Frequency ($\\log(N / df)$, rewarding rare words). Its flaw: TF grows linearly forever, so repeating a keyword 500 times gives a 500x boost.\n" +
          "2. **Okapi BM25 (Production Lexical Standard):** Fixes TF-IDF in two ways:\n" +
          "   • **Term-Frequency Saturation (`k1`, typically 1.2–1.5):** Gives diminishing returns after ~3–5 mentions so keyword stuffing stops working.\n" +
          "   • **Document-Length Normalization (`b`, typically 0.75):** Penalizes bloated 50-page documents compared to short, focused paragraphs.\n" +
          "3. **Hybrid Search + RRF Merge:** Runs BM25 and Dense Vector search in parallel, then merges the two ranked lists using Reciprocal Rank Fusion (`1 / (60 + rank)`), bypassing the problem of incompatible raw scores (e.g., cosine `0.81` vs BM25 `19.4`).\n\n" +
          "**Concrete Trace:** A user searches `'Fix ERR_504_GATEWAY on SKU-9920'`. Dense vector search finds general gateway timeout guides (`Rank 1`), while BM25 hits the exact `SKU-9920` patch note (`Rank 1` lexically). RRF promotes that exact patch note to the top before the Cross-Encoder reranks.",
        mentalModel:
          "If a 10-page document repeats `'Kubernetes'` 500 times, naive TF-IDF boosts its score 500x. BM25 says 'after 4–5 mentions, we already know this doc is about Kubernetes' (`k1` saturation ceiling) and gives shorter, focused documents a fair edge over sprawling manuals (`b` length normalization).",
        internalWorking:
          "• **Why `k = 60` in RRF:** Adding a constant offset of 60 smooths out top-rank sensitivity—being Rank 1 in BM25 (`1/61 = 0.0164`) and Rank 3 in Vector (`1/63 = 0.0159`) sums to `0.0323`, beating a document ranked #1 in only one list (`0.0164`).\n" +
          "• **Inverted Index Lookup:** BM25 evaluates queries in milliseconds using inverted posting lists (`term -> [doc_ids]`), while dense vectors traverse HNSW graphs.",
        codeDemo: {
          language: "text",
          code: `# Okapi BM25 Core Formula Intuition:
# Score(q, d) = SUM over terms t in q:
#   IDF(t) * [ tf * (k1 + 1) ] / [ tf + k1 * (1 - b + b * (doc_len / avg_doc_len)) ]
#
# Standard Production Hyperparameters: k1 ≈ 1.2–1.5 (saturation cap), b ≈ 0.75 (length penalty)
# Hybrid Merge (RRF): score = 1/(60 + rank_bm25) + 1/(60 + rank_vector)`,
          explanation:
            "Reciprocal Rank Fusion (RRF) merges BM25 and dense vector rankings cleanly using only rank positions, avoiding fragile score calibration between cosine similarity and unbounded BM25 scores."
        },
        tradeoffs:
          "• **Advantages:** Hybrid search consistently improves top-10 enterprise RAG retrieval recall by 15%–25% across mixed conceptual and exact-ID queries.\n" +
          "• **Limitations:** Maintaining both an inverted BM25 index (Elasticsearch or Postgres `tsvector`) and an HNSW vector index adds ~20%–30% storage overhead and requires keeping both indexes synchronized on document deletes.",
        usedInProduction:
          "Elasticsearch and OpenSearch, Weaviate, Qdrant Hybrid, and PostgreSQL (`pgvector` + `tsvector` GIN index) production RAG stacks.",
        importantTakeaways: [
          "BM25 improves TF-IDF with TF saturation (`k1`) to stop keyword stuffing and length normalization (`b`) to avoid favoring long documents.",
          "Dense embeddings miss exact SKUs, error codes, and names—always pair them with BM25 in production RAG.",
          "Use RRF (`1 / (60 + rank)`) to combine BM25 and vector rankings without normalizing incompatible raw scores."
        ],
        followUpQuestions: [
          {
            question: "What is **SPLADE** (`Learned Sparse Retrieval`) vs traditional BM25?",
            answer: "SPLADE uses a BERT masked language model to expand documents with weighted learned synonyms into sparse vocabulary vectors. It captures synonyms (like 'car' and 'automobile') while still running inside fast inverted indexes with exact lexical matching."
          },
          {
            question: "Where does a **Cross-Encoder Reranker** sit relative to BM25 + Vector Hybrid Search?",
            answer: "Hybrid RRF acts as Stage 1, retrieving the top 50–100 candidates in ~20ms. Stage 2 passes those `(query, chunk)` pairs through a Cross-Encoder (`BGE-Reranker` or `Cohere Rerank`) using full cross-attention to select the final top 5–8 chunks."
          }
        ],
        relatedTopics: [
          { title: "Hybrid Search (BM25 + RRF + Reranking)", id: "ai-ml-hybrid-rerank" },
          { title: "Enterprise RAG Case Study", id: "ai-ml-case-rag" }
        ]
      }
    }
  ]
};
