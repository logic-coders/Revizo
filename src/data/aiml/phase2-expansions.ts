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
          "**MLE** picks model parameters $\\theta$ maximizing $P(\\text{Data} \\mid \\theta)$ (minimizing Cross-Entropy/MSE without priors—risks overfitting on small datasets!). **MAP** maximizes $P(\\theta \\mid \\text{Data}) \\propto P(\\text{Data} \\mid \\theta) P(\\theta)$—adding a **Gaussian prior** mathematically turns into **L2 Ridge Regularization**, while a **Laplace prior** turns into **L1 Lasso Sparsity**! For matrices, **PCA** finds orthogonal variance axes by computing Eigenvectors of Covariance (`X^T X`)—achieved numerically stably in practice via **SVD ($X = U \\Sigma V^T$)**.",
        whyItExists:
          "Bridges pure statistics to everyday ML code: proving *why* L2 weight decay equals Gaussian MAP regularization and why SVD avoids squaring condition numbers in `X^T X`.",
        whatItIs:
          "Probabilistic parameter estimation foundations (`MLE` vs `MAP`) and linear-algebraic matrix factorization (`SVD`).",
        mentalModel:
          "Flip a coin 3 times and get 3 Heads (`HHH`): **MLE** concludes $P(\\text{Heads}) = 100\\%$ blindly; **MAP** combines those 3 flips with your **prior** ('normal coins center around 50%') to estimate a realistic ~65%!",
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
            "Scikit-Learn's `PCA` calls truncated `SVD` internally rather than forming `X.T @ X` because computing `X^T X` squares the matrix condition number and destroys float precision!"
        },
        tradeoffs:
          "Full `SVD` costs `O(min(N D^2, N^2 D))`; on huge sparse matrices (1M × 100k), use `TruncatedSVD` (`Randomized SVD`).",
        usedInProduction:
          "Bayesian A/B conversion shrinkage, LoRA rank decomposition (`W = A B` initialized near low-rank SVD), and embedding dimensionality compression.",
        importantTakeaways: [
          "**MLE** = data fit alone; **MAP** = MLE + Prior (`Gaussian prior` = **L2**, `Laplace prior` = **L1**).",
          "In Bayes' Theorem: $P(A \\mid B) = \\frac{P(B \\mid A)P(A)}{P(B)}$—crucial for rare-disease / 0.1% fraud base-rate traps!"
        ],
        followUpQuestions: [
          {
            question: "Solve the classic Fraud Base-Rate Bayes interview puzzle: Fraud is 0.1%, detector has 99% TPR and 1% FPR. If it flags a transaction, what is `P(Actual Fraud | Flag)`?",
            answer: "Out of 100,000 txs: ~100 true frauds (`99` caught!) and ~99,900 legit (`~999` false alarms!). So $P(\\text{Fraud} \\mid \\text{Flag}) = 99 / (99 + 999) \\approx \\mathbf{9.0\\%}$, NOT 99%!"
          },
          {
            question: "How is Cross-Entropy Loss directly derived from MLE?",
            answer: "Maximizing the Bernoulli log-likelihood $\\sum [y \\log \\hat{y} + (1-y)\\log(1-\\hat{y})]$ and flipping the sign gives exact Binary Cross-Entropy!"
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
          "A production PyTorch training step runs strictly in order: (1) **`optimizer.zero_grad(set_to_none=True)`** (clears previous step's accumulated `.grad` buffers!), (2) **`with torch.autocast('cuda', dtype=torch.bfloat16):`** forward pass + compute `loss`, (3) **`loss.backward()`** (autograd walks backward graph), (4) **`clip_grad_norm_(params, 1.0)`** (prevents exploding spikes), and (5) **`optimizer.step()`** (updates weights). For validation/inference, ALWAYS combine **`model.eval()`** (freezes `Dropout` & switches `BatchNorm` to running stats) AND **`with torch.inference_mode():`** (skips autograd graph memory!).",
        whyItExists:
          "Forgetting `optimizer.zero_grad()`, using `model.eval()` without `torch.no_grad()`, or passing raw logits vs probabilities into `CrossEntropyLoss` are the top practical PyTorch interview catches.",
        whatItIs:
          "Canonical PyTorch autograd + BF16 mixed-precision training & zero-overhead inference template.",
        mentalModel:
          "PyTorch **accumulates** gradients by default into `.grad` (helpful for multi-step Gradient Accumulation!). Calling `zero_grad(set_to_none=True)` resets the slate cleanly before each logical step.",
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
            "Wait on **FP16 vs BF16**: `FP16` (5 exponent bits) underflows easily and requires `GradScaler` loss scaling; `BF16` matches `FP32`'s 8-bit exponent range so no `GradScaler` is needed!"
        },
        tradeoffs:
          "`torch.inference_mode()` runs slightly faster and uses even less overhead than `torch.no_grad()` by disabling version counters cleanly (just don't mutate output tensors in-place under autograd later).",
        usedInProduction:
          "PyTorch Lightning, HuggingFace `Trainer` / `Accelerate`, DeepSpeed, and LLM pretraining pipelines.",
        importantTakeaways: [
          "Always use **`model.eval()` AND `torch.inference_mode()`** during evaluation (`eval()` changes Dropout/BatchNorm; `inference_mode()` stops building the autograd graph!).",
          "Pass **raw logits** directly to `nn.CrossEntropyLoss()` (it computes fused numerically stable `log_softmax` + NLL inside C++/CUDA)."
        ],
        followUpQuestions: [
          {
            question: "How do you simulate Batch Size 64 on a single GPU that fits only Batch Size 8 cleanly?",
            answer: "Use **Gradient Accumulation**: run `8` micro-batches accumulating `loss = loss / 8; loss.backward()`, calling `optimizer.step()` + `zero_grad()` ONLY once every 8 micro-steps!"
          },
          {
            question: "Why does `set_to_none=True` in `zero_grad` improve speed?",
            answer: "Instead of running a CUDA `memset(0)` across gigabytes of `.grad` tensors, setting `.grad = None` lets the next `.backward()` write directly on first accumulation!"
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
          "Standard LLM weights shrink dramatically cleanly without heavy accuracy loss: **BF16** (16-bit, 8-bit exponent matching FP32 dynamic range -> **training & baseline serving standard**, `2 bytes/param`: `70B = 140 GB`). **FP8** (`H100/B200` Tensor Cores -> **2x compute FLOPS & 50% VRAM**: `70B = 70 GB`, `< 0.5%` perplexity drop!). **4-bit Weight-Only Quantization (`AWQ`, `GPTQ`, `NF4`)** shrinks memory **4x** (`70B = ~35 GB`, fits on 1 single 48GB/80GB GPU!): **`AWQ`** preserves ~1% salient activation weight channels un-clipped so quality beats naive round-to-nearest; **`GGUF`** packs quantized layers cleanly for Apple Silicon / CPU + GPU hybrid inference (`llama.cpp`).",
        whyItExists:
          "Single-node LLM serving is **memory-bandwidth bound** during autoregressive token decode—cutting weights from 16-bit to 4-bit directly speeds up tokens/sec **~3x** while cutting GPU server bills 2x–4x!",
        whatItIs:
          "Floating-point vs integer weight compression taxonomy across NVIDIA Data Center GPUs and Edge devices.",
        mentalModel:
          "`BF16` keeps wide range (`no overflow during training`) with slightly coarser decimals. `AWQ` keeps the tiny 1% VIP weight channels scaled cleanly in high precision while compressing the 99% ordinary weights down to 4 bits (`0.5 bytes/param`)!",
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
            "Don't forget **KV Cache Quantization (`FP8 KV Cache`)** in vLLM (`--kv-cache-dtype fp8`)—doubles concurrent long-context request capacity cleanly!"
        },
        tradeoffs:
          "Extremely aggressive 2-bit/3-bit quantization (`IQ2`) hurts multi-step coding/math reasoning sharply even if casual chat looks fluent; always evaluate quantized checkpoints against your target reasoning benchmark (**not just generic WikiText perplexity**!).",
        usedInProduction:
          "Production vLLM/SGLang clusters serve **FP8** on H100/B200 or **AWQ INT4** on L40S/A10G; local developer laptops run **GGUF Q4_K_M** via Ollama/`llama.cpp`.",
        importantTakeaways: [
          "**`BF16`** dominates training (matches FP32 range without FP16 underflow!).",
          "**`FP8` (H100+)** and **`AWQ INT4`** dominate cost-effective production inference (`2x–4x` smaller VRAM & faster memory-bound decode)."
        ],
        followUpQuestions: [
          {
            question: "Why does **AWQ (Activation-Aware Weight Quantization)** outperform naive RTN INT4?",
            answer: "Not all weights matter equally—AWQ inspects a tiny calibration pass's activation magnitudes to scale and protect the top ~0.1–1% high-salience weight channels before rounding to 4 bits!"
          },
          {
            question: "What happens inside **QLoRA** (`NF4` + Double Quantization)?",
            answer: "QLoRA freezes base model weights in 4-bit NormalFloat (`NF4`), adds trainable 16-bit LoRA adapters (`W + AB`), and uses unified paged optimizers so a single 48GB GPU fine-tunes a 65B–70B LLM cleanly!"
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
          "Dense embeddings capture **semantic meaning** ('automobile' matches 'car'), yet fail catastrophically on **exact rare IDs, error codes (`ERR_504_GATEWAY`), SKU part numbers, and proper nouns**! **TF-IDF** weights rare terms higher (`log(N/df)`) yet scales linearly unbounded with term repetition (`keyword stuffing` breaks it!). **BM25** fixes TF-IDF cleanly via **Term-Frequency Saturation (`k1`, diminishing returns after ~3 occurrences)** AND **Document-Length Normalization (`b`)**—making combining **BM25 + Dense Vector Embeddings** via Reciprocal Rank Fusion (`RRF`) essential for production RAG!",
        whyItExists:
          "Explains *why* pure Pinecone/pgvector RAG misses exact product IDs or legal clause numbers like `'Section 4.2(b)'` unless paired with BM25.",
        whatItIs:
          "Lexical keyword scoring evolution (`TF-IDF` -> `Okapi BM25` saturation & length normalization) complementing dense vector recall.",
        mentalModel:
          "If a 10-page document repeats `'Kubernetes'` 500 times, naive **TF-IDF** boosts its score 500x. **BM25** says 'after 4–5 mentions, we already know this doc is about Kubernetes (`k1` saturation ceiling!), and short focused docs beat sprawling noisy books (`b` length norm)!'",
        codeDemo: {
          language: "text",
          code: `# Okapi BM25 Core Formula Intuition:
# Score(q, d) = SUM over terms t in q:
#   IDF(t) * [ tf * (k1 + 1) ] / [ tf + k1 * (1 - b + b * (doc_len / avg_doc_len)) ]
#
# Standard Production Hyperparameters: k1 ≈ 1.2–1.5 (saturation cap), b ≈ 0.75 (length penalty)
# Hybrid Merge (RRF): score = 1/(60 + rank_bm25) + 1/(60 + rank_vector)`,
          explanation:
            "Notice **RRF (Reciprocal Rank Fusion)** merges BM25 and Dense Vector lists seamlessly without calibrating incompatible raw cosine (`0.78`) vs BM25 (`18.4`) scales!"
        },
        tradeoffs:
          "Maintaining both inverted BM25 indexes (Elasticsearch / Postgres `tsvector`) and HNSW dense vectors adds ~20–30% index storage yet improves top-10 RAG retrieval recall dramatically (`+15–25%` on enterprise docs!).",
        usedInProduction:
          "Elasticsearch / OpenSearch, Weaviate, Qdrant Hybrid, and **pgvector + PostgreSQL `tsvector` (`GIN`)** production RAG architectures.",
        importantTakeaways: [
          "BM25 adds **TF Saturation (`k1`)** + **Document Length Normalization (`b`)** on top of IDF.",
          "Always run **Hybrid Search (BM25 + Dense Vector + RRF)** in production RAG—embeddings alone fail exact SKUs/codes/names!"
        ],
        followUpQuestions: [
          {
            question: "What is **SPLADE** (`Learned Sparse Retrieval`) vs traditional BM25?",
            answer: "SPLADE uses BERT MLMs to expand documents with weighted learned synonyms into sparse vocab vectors—capturing synonyms cleanly alongside exact lexical matching inside standard inverted indexes!"
          },
          {
            question: "Where does a **Cross-Encoder Reranker** sit relative to BM25 + Vector Hybrid Search?",
            answer: "Hybrid RRF fast-retrieves top `50–100` candidates cleanly in ~20ms; a slow high-precision **Cross-Encoder (`BGE-Reranker` / `Cohere Rerank`)** reads `(query, chunk)` jointly with full cross-attention to surface the final top `5–8` chunks!"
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
