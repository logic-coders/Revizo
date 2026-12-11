import { Category } from "@/types";

export const aiMlGenAiCategory: Category = {
  id: "genai-rag",
  title: "3. Gen AI, LLMs, RAG & Fine-Tuning",
  icon: "✨",
  subTopics: [
    {
      id: "genai-models",
      title: "LLMs, Diffusion & Multimodal Generation",
      questions: [
        {
          id: "ai-ml-llm-generation",
          question: "How do LLMs convert text via BPE Tokenization and control randomness with Temperature, Top-k, and Top-p (Nucleus) Sampling?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Byte-Pair Encoding breaks text into subword token IDs (~0.75 words per token). The model scores every token in its vocabulary for what comes next, and Temperature, Top-k, and Top-p reshape and filter those odds before picking the next token.",
            mentalModel:
              "Tokenization translates sentences into numbered dictionary tiles. Temperature adjusts how adventurous the model feels when picking the next tile, while Top-p removes long-tail nonsense tiles so creativity stays coherent.",
            whatItIs:
              "Every word an LLM prints goes through two steps: turning text into numbers, then sampling the next number from predicted probabilities:\n\n" +
              "1. **BPE (Byte-Pair Encoding) Subword Tokenization:**\n" +
              "• Keeps common words as single tokens (`\"apple\"` = 1 token) and splits rare words into familiar pieces (`\"tokenization\"` = `\"token\"` + `\"ization\"`).\n" +
              "• Falls back cleanly to UTF-8 bytes so it never fails with unknown `<UNK>` symbols on emojis, code, or typos.\n\n" +
              "2. **Controlling Sampling (Reshaping Probabilities):**\n" +
              "• **Greedy (`Temperature = 0`):** Always picks the single highest-probability token—deterministic and ideal for SQL, JSON schemas, and code fixes.\n" +
              "• **Temperature (`T`):** Divides raw scores (**logits**) by `T` before Softmax. `T < 1` sharpens confident peaks; `T > 1` flattens probabilities to encourage variety.\n" +
              "• **Top-k (e.g., `k = 50`):** Keeps only the top `50` highest-scoring tokens and zeroes out the rest.\n" +
              "• **Top-p / Nucleus (e.g., `p = 0.9`):** Dynamically keeps the smallest set of top tokens whose probabilities sum to `90%`—narrowing choices when the answer is obvious and widening them when many phrasing options fit.\n\n" +
              "**Concrete Sampling Trace (`\"The API returned HTTP ...\"`):**\n" +
              "Suppose Softmax assigns `200` (`0.65`), `404` (`0.20`), `500` (`0.10`), and `pizza` (`0.05`).\n" +
              "• With **`Top-p = 0.90`**, `200 + 404 + 500` already reaches `0.95 >= 0.90`, so `'pizza'` (`0.05`) is discarded cleanly.\n" +
              "• With **`Temperature = 0.0`**, the model picks `'200'` deterministically on every call.",
            whyItExists:
              "Character-by-character models make prompts 5x longer and slower, while whole-word dictionaries explode to millions of rare entries. Tunable sampling stops repetitive loops on creative writing while keeping structured outputs deterministic.",
            comparisonTable: {
              title: "LLM Decoding Presets by Task",
              headers: ["Workload", "Temperature", "Top-p", "Reason"],
              rows: [
                ["JSON Tool Calls / SQL Gen", "`0.0`", "`1.0`", "Maximum determinism & schema adherence"],
                ["Technical Docs / RAG Q&A", "`0.1 – 0.3`", "`0.9`", "Factual fidelity with minor phrasing smoothness"],
                ["Creative Copywriting / Brainstorm", "`0.7 – 1.0`", "`0.95`", "Diverse exploration without tail gibberish"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `import torch
import torch.nn.functional as F

def sample_next_token(logits: torch.Tensor, temperature: float = 0.7, top_p: float = 0.9) -> int:
    if temperature <= 0.0:
        return int(torch.argmax(logits))
    probs = F.softmax(logits / temperature, dim=-1)
    sorted_probs, sorted_idx = torch.sort(probs, descending=True)
    cum_probs = torch.cumsum(sorted_probs, dim=-1)
    # Drop tokens past cumulative Nucleus mass threshold (always keep rank-1 token!)
    remove_mask = (cum_probs - sorted_probs) >= top_p
    sorted_probs[remove_mask] = 0.0
    sorted_probs /= sorted_probs.sum()
    choice = torch.multinomial(sorted_probs, num_samples=1)
    return int(sorted_idx[choice])`,
              explanation: "Subtracting sorted_probs before checking the top_p cutoff guarantees the highest-scoring token is always kept, even if its probability alone exceeds top_p."
            },
            tradeoffs:
              "• **Larger Vocabularies vs Embedding Size:** Bigger BPE vocabularies (like Llama-3's `128k` vs Llama-2's `32k`) compress text ~15% tighter—making generation faster—at the cost of a slightly larger embedding matrix.\n" +
              "• **BPE Arithmetic Quirks:** Splitting numbers inconsistently (`\"1000\"` vs `\"100\" + \"0\"`) weakens raw multi-digit math unless models use scratchpads or code tools.",
            followUpQuestions: [
              {
                question: "Why does larger vocabulary size (e.g., Llama-3's `128k` vs Llama-2's `32k`) speed up generation?",
                answer: "Bigger tokenizers pack common words and code idioms into fewer tokens (~15% shorter sequences), which shrinks KV Cache memory and cuts the number of decode steps needed per answer."
              },
              {
                question: "What is Repetition Penalty / Frequency Penalty and when does setting it too high break code generation?",
                answer: "Frequency Penalty lowers the probability of tokens already printed in the response to stop looping prose. Setting it high on Python or JSON penalizes valid repeated syntax tokens like `return`, `self`, or `\"id\"`."
              }
            ],
            usedInProduction:
              "• OpenAI (`tiktoken`), Anthropic, Gemini, and vLLM pair BPE tokenizers with `temperature=0` and grammar-constrained masks for reliable tool calls.",
            importantTakeaways: [
              "BPE tokenizes frequent words intact and splits rare words into subwords with zero unknown-token failures.",
              "Temperature scales confidence before Softmax; Top-p dynamically trims low-probability tail tokens.",
              "Use `temperature = 0` for code, SQL, and JSON extraction; use `0.7–0.9` with `top_p = 0.95` for creative writing."
            ],
            relatedTopics: ["Prompt & Context Engineering", "Constrained Tool Outputs", "FlashAttention & KV Cache"]
          }
        },
        {
          id: "ai-ml-prompt-context-eng",
          question: "What separates Prompt Engineering from Context Engineering — how do you beat Lost in the Middle and Context Rot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Prompt Engineering crafts clear instructions for a single LLM call, whereas Context Engineering manages everything placed into the token window over time—ordering static prefixes for caching, trimming noisy logs, and countering middle-context forgetting.",
            mentalModel:
              "Prompt Engineering writes one crisp memo. Context Engineering organizes the entire desk so urgent contracts sit right at eye level instead of buried under 400 stale sticky notes (Context Rot).",
            whatItIs:
              "As AI products moved from single-turn chatbots to multi-step coding and research agents, *what* sits in the context window mattered more than clever phrasing:\n\n" +
              "1. **Prompt Engineering (Single-Call Clarity):**\n" +
              "• **XML / Tag Delimiters:** Wrap untrusted user inputs or retrieved snippets in explicit tags (`<untrusted_doc>...</untrusted_doc>`) so instructions and data stay cleanly separated.\n" +
              "• **Few-Shot Examples:** Show 3–5 concrete edge-case input/output pairs rather than long vague rules.\n" +
              "• **Chain-of-Thought (CoT):** Ask the model to reason step by step before committing to a final answer token.\n\n" +
              "2. **Context Engineering (Managing Long Sessions):**\n" +
              "• **Lost in the Middle (U-Shaped Recall):** Models pay strongest attention to the very beginning (System Prompt) and very end (latest turn), while missing details buried in the middle.\n" +
              "• **Context Rot:** Piling dozens of stale tool outputs and superseded file reads into the prompt slowly degrades accuracy and inflates latency.\n\n" +
              "**Three Rules to Beat Context Rot & Maximize KV Cache Hits:**\n" +
              "1. Put static instructions and tool schemas strictly at index `0` (with zero dynamic timestamps) so providers reuse **90%+ KV Prefix Cache**.\n" +
              "2. Place your top-reranked RAG chunks and latest constraints right above the user's question at the bottom.\n" +
              "3. Prune giant JSON tool outputs and summarize old solved turns at clean milestones.\n\n" +
              "**Concrete Ordering Example (`30k`-Token Coding Session):**\n" +
              "If `'Always use Zod schemas'` sits buried under 12 raw stack traces in turn 3, by turn 18 the model forgets it (`Lost in the Middle`). Pinning Zod rules in the static System Prefix (`index 0`) and placing only the latest lint errors at the end rescues accuracy while keeping Prefix Caching near 90%.",
            whyItExists:
              "Stuffing 150k raw log lines and 80 unused tool schemas into an LLM context skyrockets latency, multiplies token bills, and actually lowers accuracy compared to a clean, focused `8k` context window.",
            codeDemo: {
              language: "python",
              code: `def build_cache_friendly_prompt(static_sys_prompt: str, rag_docs: list[str], query: str) -> list[dict]:
    # Put immutable system instructions + schemas strictly at index 0 -> hits provider KV Prefix Cache!
    context_block = "\\n".join(f"<doc idx='{i}'>{d}</doc>" for i, d in enumerate(rag_docs))
    return [
        {"role": "system", "content": static_sys_prompt},
        {"role": "user", "content": f"<retrieved_context>\\n{context_block}\\n</retrieved_context>\\n\\nQuestion: {query}"}
    ]`,
              explanation: "Placing dynamic values like timestamps inside the system prompt busts KV Prefix Caching on every request—always append changing context at the bottom."
            },
            tradeoffs:
              "• **Aggressive Pruning vs Missing Details:** Compacting context slashes cost and noise, but careless summarization can drop crucial IDs or error codes unless key facts are kept verbatim.\n" +
              "• **CoT Latency:** Explicit step-by-step reasoning boosts logic accuracy, yet adds extra output tokens and wait time (though native reasoning models manage thinking budgets internally).",
            followUpQuestions: [
              {
                question: "Why should timestamps or request IDs NEVER sit at the top of a system prompt?",
                answer: "KV Prefix Caching hashes tokens sequentially starting from index 0. Changing even a single byte in line 1 invalidates the entire cached prefix across every request."
              },
              {
                question: "How do XML tags (`<doc>`, `<user_input>`) help compared to plain quotes?",
                answer: "Models trained on structured XML tags cleanly separate system instructions from untrusted external data (defending against prompt injection) and avoid JSON/quote-escaping bugs when raw docs contain nested quotes."
              }
            ],
            usedInProduction:
              "• Cursor, Claude Code, and Anthropic agent teams treat Context Engineering—AST file slicing, tool pruning, and turn compaction—as the highest-leverage driver of coding agent accuracy.",
            importantTakeaways: [
              "Keep static system prompts and tool schemas immutable at the top for KV Prefix Caching.",
              "Put high-priority retrieved facts and the active question at the bottom to counter Lost in the Middle.",
              "Curate and compact stale tool logs aggressively instead of blindly stuffing huge context windows."
            ],
            relatedTopics: ["Short-Term Memory & Compaction", "Hybrid RAG & Reranking", "Prompt Cache & Latency Optimization"]
          }
        },
        {
          id: "ai-ml-diffusion-models",
          question: "How do Diffusion Models (Latent Diffusion / DiT) create crisp images and video from pure Gaussian noise?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Diffusion models learn to reverse gradual Gaussian static inside a compressed VAE image space. Starting from pure noise, a U-Net or Diffusion Transformer removes predicted noise step by step while steering pixels toward your text prompt.",
            mentalModel:
              "Take a sharp photograph, sprinkle static over 1,000 steps until only snow remains, and train a sculptor to look at any noisy frame and brush away just the static—guided by your text description.",
            whatItIs:
              "Instead of trying to paint a million pixels in one fragile shot like older GANs, modern image and video generators refine noise gradually:\n\n" +
              "1. **VAE Compression (Why \"Latent\" Diffusion?):**\n" +
              "• Running 30 denoising passes directly on `1024 x 1024 x 3` RGB pixels (`3.1M` floats) is brutally slow.\n" +
              "• A **VAE (Variational Autoencoder)** compresses the image `48x` smaller into a `128 x 128 x 4` continuous **latent grid** (`65k` floats) where semantic shapes remain intact.\n\n" +
              "2. **Forward Corruption & Reverse Denoising (`U-Net` or `DiT`):**\n" +
              "• **Training (Forward):** Gradually adds scheduled Gaussian noise to clean latents over `t = 1..1000` steps.\n" +
              "• **Generation (Reverse):** Starting from pure random noise, a denoiser—either a convolutional **U-Net** or modern **Diffusion Transformer (DiT)**—predicts the noise (or flow velocity) to subtract at each step.\n\n" +
              "3. **Text Steering via Classifier-Free Guidance (CFG):**\n" +
              "• At each step, the model predicts noise twice: once with your text prompt and once with an empty prompt `\"\"`.\n" +
              "• Subtracting the empty prediction isolates the prompt's pure visual direction and scales it up by `guidance_scale` (e.g., `7.5`) so outputs follow your prompt strictly.\n\n" +
              "**Concrete Pipeline Trace (`1024x1024` Image):**\n" +
              "Sample random `128x128x4` noise -> run 20 DiT Flow-Matching steps steered by text embeddings and CFG -> pass the final clean latent once through the VAE decoder to render crisp `1024x1024` RGB pixels in `< 1.5s`.",
            whyItExists:
              "Earlier GANs suffered from mode collapse (generating repetitive faces) and unstable adversarial training; Diffusion scales smoothly across billions of image/video pairs with sharp photorealism.",
            internalWorking:
              "**From DDPM Curves to Straight-Line Flow Matching (Flux / SD3):**\n" +
              "1. Older DDPM schedulers walked curved, noisy paths requiring `50–100` reverse steps.\n" +
              "2. **Rectified Flow / Flow Matching** trains a DiT to predict the straight-line velocity vector pointing directly from random noise `z_1` to clean data `z_0`.\n" +
              "3. Straighter trajectories let Euler/ODE solvers reach crisp images in just `8–28` steps (or `1–4` steps after distillation).",
            comparisonTable: {
              title: "GANs vs U-Net Latent Diffusion vs Diffusion Transformers (DiT)",
              headers: ["Model Generation", "Core Backbone", "Sampling Speed", "Visual Fidelity & Scaling"],
              rows: [
                ["GANs (StyleGAN)", "Generator vs Discriminator", "`1` forward pass (`< 50ms`)", "High face realism, unstable multi-domain diversity"],
                ["SD 1.5 / SDXL", "Convolutional U-Net + Cross-Attn", "`20–50` steps (or `4` via LCM/DMD)", "Rich open ecosystem + ControlNet spatial plugins"],
                ["SD3 / Flux / Sora", "**DiT (Diffusion Transformer) + Flow Matching**", "`8–28` linear ODE flow steps", "Clean typography, physics consistency, video scaling"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `# Conceptual Classifier-Free Guidance (CFG) Denoising Step
eps_uncond = denoiser(latent_z_t, t, prompt_emb=empty_emb)
eps_cond = denoiser(latent_z_t, t, prompt_emb=text_emb)

# Extrapolate toward text condition using guidance_scale (e.g., 7.5)
eps_guided = eps_uncond + guidance_scale * (eps_cond - eps_uncond)
latent_z_prev = scheduler.step(eps_guided, t, latent_z_t)`,
              explanation: "Subtracting the unconditioned noise estimate isolates exactly what the text prompt asks for, and guidance_scale amplifies that direction."
            },
            tradeoffs:
              "• **Iterative Step Latency:** Running 25 DiT passes takes seconds instead of milliseconds; **Flow Matching** and **4-step distillation** (`Flux Schnell`, `SDXL Turbo`) cut step counts sharply.\n" +
              "• **CFG Saturation:** Setting `guidance_scale > 12` forces prompt adherence too aggressively, burning contrast and neon color artifacts.",
            followUpQuestions: [
              {
                question: "How does Flow Matching (Flux / SD3) improve over standard DDPM noise prediction?",
                answer: "Flow Matching learns a nearly straight linear path between Gaussian noise and clean images rather than a winding stochastic path, delivering sharp convergence in `15–25` steps instead of `50–100`."
              },
              {
                question: "How does ControlNet or LoRA customize Diffusion image layouts without retraining from scratch?",
                answer: "ControlNet freezes the main U-Net/DiT weights and attaches a trainable spatial side-branch conditioned on edge maps, depth maps, or human pose skeletons so generated pixels obey exact layouts."
              }
            ],
            usedInProduction:
              "• Midjourney, Black Forest Labs (Flux.1), OpenAI Sora / GPT Image, and Google Imagen/Veo pair VAE latents, DiT backbones, and Flow Matching.",
            importantTakeaways: [
              "Latent Diffusion runs denoising inside a `~48x` compressed VAE latent space before decoding pixels once at the end.",
              "Classifier-Free Guidance amplifies the difference between conditioned and unconditioned predictions to follow prompts.",
              "Modern generators replace U-Nets and curved DDPM steps with Diffusion Transformers (DiT) and straight-line Flow Matching."
            ],
            relatedTopics: ["Multimodal Models", "CNNs vs Vision Transformers", "LLM Inference & Quantization"]
          }
        },
        {
          id: "ai-ml-multimodal",
          question: "How do Multimodal Models (VLMs & Native Omni Models) bridge Vision, Audio, and Text inside one Transformer?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Multimodal models convert images and audio into vectors (or discrete codes) that live in the same embedding space as text tokens—either by plugging a Vision Encoder into an LLM via an adapter, or by training one Native Omni Transformer on all modalities from the start.",
            mentalModel:
              "An adapter VLM hires a visual translator (CLIP/SigLIP) to whisper photo descriptions into a text brain's ear. A Native Omni model grows eyes, ears, and voice inside one unified brain from day one.",
            whatItIs:
              "Transformers only understand sequences of embeddings (`d_model` vectors). Multimodal models turn pixels and soundwaves into those same embeddings in two main ways:\n\n" +
              "1. **Adapter / Stitched VLMs (`LLaVA`, `Qwen-VL`):**\n" +
              "• Slice an image into dynamic patches (e.g., `14x14` pixels) and pass them through a pretrained **SigLIP / ViT** vision encoder.\n" +
              "• A lightweight **Projection MLP** maps those visual patch vectors into the LLM's exact token dimension (`d_model`).\n" +
              "• The visual tokens are prepended right before your text tokens so Self-Attention reads image regions and words together.\n\n" +
              "2. **Early-Fusion Native Omni Models (`Gemini`, `GPT-4o`):**\n" +
              "• Tokenizes text, image patches, audio frames, and video clips directly into one single Transformer trained end-to-end.\n" +
              "• Eliminates slow `Speech-to-Text -> LLM -> Text-to-Speech` hops, enabling `< 300ms` voice conversations that hear tone, emotion, and interruptions directly.\n\n" +
              "**Concrete Visual Token Budget (`1344 x 672` Receipt Screenshot):**\n" +
              "Splitting a wide receipt into `14x14` patches creates `~576–1,152` visual tokens before `'Extract tax total as JSON'`. Uploading 10 unpooled 4K screenshots rapidly eats `15,000+` tokens unless dynamic tiling or `4x` pixel-shuffle pooling downsamples empty margins.",
            whyItExists:
              "Reading charts inside PDFs, understanding UI screenshots for Computer Use agents, and holding natural low-latency voice conversations all require direct visual and acoustic reasoning that brittle OCR and ASR pipelines lose.",
            codeDemo: {
              language: "python",
              code: `# Conceptual Vision-Language Embedding Fusion
img_patches = vision_encoder(image_tensor)        # (B, 576, 1152)
visual_tokens = projector_mlp(img_patches)        # (B, 576, 4096)
text_tokens = llm.embed_tokens(prompt_ids)        # (B, T, 4096)

# Concatenate visual patches before text prompt tokens along sequence axis
unified_embeds = torch.cat([visual_tokens, text_tokens], dim=1)
outputs = llm(inputs_embeds=unified_embeds)`,
              explanation: "Once the projector maps vision patch vectors to the LLM's hidden width (4096), standard Self-Attention attends across pixels and words seamlessly."
            },
            tradeoffs:
              "• **Visual Token Inflation:** High-resolution images explode into thousands of patch tokens per turn, raising cost and TTFT—use dynamic resolution tiling plus spatial token merging (`2x2` pooling) to balance OCR sharpness against speed.\n" +
              "• **Adapter Simplicity vs Native Omni Speed:** Stitched VLMs are cheap to assemble from open checkpoints, whereas Native Omni models achieve far lower voice latency and tighter audio-visual alignment.",
            followUpQuestions: [
              {
                question: "How do Document RAG systems (ColPali) skip brittle PDF OCR?",
                answer: "ColPali passes full rendered PDF page screenshots through a Vision-Language Model directly into late-interaction multi-vector embeddings, capturing complex charts, multi-column tables, and diagrams accurately without fragile OCR parsing."
              },
              {
                question: "Why do VLMs occasionally fail counting tiny overlapping objects in busy screenshots?",
                answer: "Fixed square ViT grid patching merges neighboring tiny icons into shared patch embeddings. High-resolution dynamic tiling or letting an agent call a crop-and-zoom tool fixes fine counting errors."
              }
            ],
            usedInProduction:
              "• Computer Use agents (Claude Computer Use, OpenAI Operator) feed live screen captures directly into multimodal models that predict `(x, y)` click coordinates.",
            importantTakeaways: [
              "Everything entering a Transformer becomes an embedding vector—vision encoders + adapters turn image patches into LLM-sized vectors.",
              "Native Omni models fuse text, audio, and vision early for sub-300ms full-duplex voice and richer cross-modal reasoning.",
              "Watch visual token budgets on high-res PDFs/screenshots; use spatial pooling or page-level ColPali retrieval."
            ],
            relatedTopics: ["Computer Use Agents", "CNNs vs Vision Transformers", "Diffusion Models"]
          }
        },
        {
          id: "ai-ml-inference-vllm",
          question: "How do Continuous Batching, PagedAttention (vLLM), Quantization (FP8/INT4), and Speculative Decoding scale LLM serving?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Serving engines eliminate GPU idle time with Continuous Batching and block-based PagedAttention KV memory, halve memory bandwidth traffic with FP8/INT4 quantization, and speed up serial token generation using Speculative Decoding.",
            mentalModel:
              "Naive static batching makes everyone wait on the bus until the slowest passenger finishes a 2,000-word essay. Continuous Batching swaps empty seats immediately after every single word tick, while Speculative Decoding lets a fast junior draft 4 words at once for the senior expert to verify in one glance.",
            whatItIs:
              "Calling raw Hugging Face `model.generate()` leaves expensive H100 GPUs sitting ~90% idle because decoding is bottlenecked by memory bandwidth and padded batches. Modern serving stacks fix this with four techniques:\n\n" +
              "1. **Continuous (Iteration-Level) Batching:**\n" +
              "• Instead of waiting for every request in a batch to finish before starting new ones, the scheduler inserts a waiting request the exact step any sequence emits `<EOS>`, boosting throughput `10x–20x`.\n\n" +
              "2. **PagedAttention (`vLLM`) & Prefix Caching:**\n" +
              "• Pre-allocating a contiguous `max_seq_len` KV buffer per user wastes ~60% of VRAM to fragmentation.\n" +
              "• **PagedAttention** splits KV caches into non-contiguous 16-token blocks (just like OS virtual memory pages), and **Prefix Caching** lets all requests share the exact same physical KV blocks for repeated system prompts.\n\n" +
              "3. **Weight & KV Quantization (`BF16 -> FP8 -> AWQ INT4`):**\n" +
              "• Since token decoding spends most of its time reading weights and KV tensors from HBM memory, shrinking 16-bit floats to 8-bit (`FP8`) or 4-bit (`INT4`) cuts VRAM and doubles decode speed!\n\n" +
              "4. **Speculative Decoding (`Draft + Verify`):**\n" +
              "• A tiny fast `0.5B` draft model (or **Multi-Token Prediction** head) guesses `4–5` upcoming tokens in `2ms`. The full `70B` model checks all `5` tokens in **one parallel verification pass**, giving `2x–3x` faster generation with **zero quality change**.\n\n" +
              "**Concrete Speedup Trace:**\n" +
              "Request A finishes at token 40 while Request B runs to 400. Static batching wastes A's GPU slot for 360 steps (`90%` idle). Continuous Batching plugs Request C into slot A on step 41, while Speculative Decoding verifies 4 draft tokens per `70B` step (`~2.4x` faster user streaming).",
            whyItExists:
              "Without continuous scheduling, paged memory, and quantization, self-hosted LLMs hit out-of-memory errors at tiny batch sizes and cost 10x more per million tokens.",
            internalWorking:
              "**Why Speculative Decoding Guarantees Exact Mathematical Equivalence:**\n" +
              "1. Draft model proposes `K` tokens sequentially with probabilities `q(x)`.\n" +
              "2. Target `70B` model runs one parallel forward pass over all `K` tokens, producing true probabilities `p(x)`.\n" +
              "3. For each draft token: if `p(x) >= q(x)`, accept it! If `p(x) < q(x)`, accept with probability `p(x)/q(x)` or reject and resample from the normalized difference `max(0, p(x) - q(x))`.\n" +
              "4. This rejection-sampling rule guarantees the final output distribution matches running the `70B` model alone **100% identically**.",
            comparisonTable: {
              title: "LLM Serving Acceleration Techniques",
              headers: ["Technique", "Primary Metric Boosted", "Quality Loss?"],
              rows: [
                ["Continuous Batching + PagedAttention", "Max Concurrent Throughput (`tok/s`)", "Zero (`100%` exact)"],
                ["AWQ / GPTQ `INT4` or `FP8` Quantization", "VRAM Fit & Decode Speed (`2x–3x`)", "Tiny (`< 1%` on `INT4`, near zero `FP8`)"],
                ["Speculative Decoding / MTP", "Single-Request Latency (TPOT `2x–3x`)", "**Zero (`mathematically lossless!`)**"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `# Serving Llama-3 70B smoothly with vLLM (PagedAttention + FP8 + Prefix Caching)
from vllm import LLM, SamplingParams

llm = LLM(
    model="meta-llama/Meta-Llama-3.1-70B-Instruct",
    tensor_parallel_size=4,        # Shard across 4x GPUs
    quantization="fp8",            # Cut weight + KV bandwidth in half
    enable_prefix_caching=True,    # Share system/tool prompt KV blocks across requests
)
outputs = llm.generate(["Explain CAP theorem cleanly:"], SamplingParams(temperature=0.2, max_tokens=200))`,
              explanation: "Prefix caching hashes prompt blocks automatically so repeated system prompts and tool schemas skip prefill recomputation."
            },
            tradeoffs:
              "• **Quantization Calibration Risk:** Naive `round-to-nearest` `INT4` hurts math and coding accuracy unless **Activation-Aware (AWQ)** scaling protects the `~1%` most sensitive weight channels.\n" +
              "• **Speculative Decoding at High Load:** Speculative verification adds extra parallel work—it accelerates single-user latency dramatically, though on saturated GPU batches compute limits can narrow the gain.",
            followUpQuestions: [
              {
                question: "Why does Speculative Decoding guarantee zero distribution change from the target 70B model?",
                answer: "Rejection sampling accepts each draft token with odds `min(1, p_target / p_draft)` and resamples mismatches from `norm(max(0, p_target - p_draft))`, preserving the target model's exact probability distribution mathematically."
              },
              {
                question: "Why does `Prefill/Decode Disaggregation` (splitting Prefill GPUs vs Decode GPUs) cut tail latency on long RAG prompts?",
                answer: "When Prefill and Decode share the same GPU, one massive `64k`-token RAG prompt freezes compute for ~2 seconds—stalling streaming for 30 chatting users. Splitting Prefill and Decode onto separate GPU pools (or using Chunked Prefill) keeps streaming smooth."
              }
            ],
            usedInProduction:
              "• vLLM, NVIDIA TensorRT-LLM, and SGLang (`RadixAttention`) power almost all production self-hosted LLM clusters.",
            importantTakeaways: [
              "Continuous Batching + PagedAttention eliminate batch padding stalls and KV VRAM fragmentation.",
              "FP8/INT4 quantization directly speeds up decode because token generation is memory-bandwidth bound.",
              "Speculative Decoding cuts single-request token latency 2x–3x with zero quality loss."
            ],
            relatedTopics: ["FlashAttention & KV Cache", "MHA vs GQA Attention", "SLMs & Model Routing"]
          }
        },
        {
          id: "ai-ml-slm-routing",
          question: "When should you route traffic to Small Language Models (SLMs) vs Frontier Reasoning Models?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Route high-volume extraction, classification, guardrails, and edge tasks to fast distilled SLMs (1B–9B) for 20x lower cost and latency. Save frontier reasoning models strictly for ambiguous planning, architecture, and complex coding.",
            mentalModel:
              "You don't hire a Nobel Prize surgeon to put band-aids on scraped knees. A skilled triage nurse handles 80% of routine cases in 30 seconds and escalates only genuine mysteries.",
            whatItIs:
              "Sending every simple chat greeting, JSON extraction, or PII check to a heavyweight reasoning model burns budget and adds multi-second thinking delays. Smart systems use tiered model routing:\n\n" +
              "1. **Where Small Language Models (`1B–14B`) Win:**\n" +
              "• Intent routing, PII/toxicity guardrails, JSON formatting, document summarization, and narrow fine-tuned workflows.\n" +
              "• Deliver `< 50ms` time-to-first-token at roughly `1/20th` the price of frontier tiers—or run locally on laptops and phones.\n\n" +
              "2. **Where Frontier & Reasoning Models Win:**\n" +
              "• Ambiguous multi-constraint debugging, novel system design across 10+ tools, and complex synthesis requiring deep reasoning.\n\n" +
              "3. **The Cascading Router Pattern:**\n" +
              "1. A fast classifier (`< 5ms`) scores incoming query complexity.\n" +
              "2. Easy/routine traffic (~70–80%) goes straight to a fast fine-tuned SLM (`Llama-3-8B` or `Qwen-7B`).\n" +
              "3. Low-confidence outputs, schema failures, or hard multi-step queries escalate cleanly to the Frontier tier.\n\n" +
              "**Concrete Cost Math (`10M Daily Queries`):**\n" +
              "Sending all `10M` queries to a `$10/1M` frontier model costs `~$50k/day`. Routing `75%` routine queries to a distilled `8B` SLM (`$0.20/1M` -> `~$750`) and `25%` hard queries to Frontier slashes daily spend by **`70%+`** with almost identical accuracy.",
            whyItExists:
              "Unit economics and user responsiveness break when teams default every single prompt in an application to the largest available frontier model.",
            codeDemo: {
              language: "python",
              code: `def route_llm_request(query: str, router_clf) -> str:
    complexity_score = router_clf.predict_difficulty(query)
    if complexity_score < 0.35:
        return call_model("qwen-2.5-7b-instruct", query, timeout_ms=400)   # Fast & cheap!
    elif complexity_score < 0.75:
        return call_model("gpt-4o-mini", query, timeout_ms=2000)
    return call_model("frontier-reasoning-model", query, timeout_ms=15000)`,
              explanation: "Learned query-difficulty routers (RouteLLM style) cut token spend by 50–75% while preserving >= 95% benchmark accuracy."
            },
            tradeoffs:
              "• **Misrouting Risk vs Cost Savings:** Aggressive routers can send subtle tricky queries to a weak SLM and fail silently—pair SLM routes with log-prob confidence checks or deterministic schema validators that escalate on uncertainty.\n" +
              "• **Maintenance Cost:** Maintaining custom distilled SLMs makes sense at high volume, whereas low-volume apps can start with off-the-shelf mini tiers first.",
            followUpQuestions: [
              {
                question: "How do you train a domain-specific 8B SLM to match a 400B Frontier model on one narrow workflow?",
                answer: "Log real production inputs, generate and filter winning Frontier outputs (synthetic distillation), fine-tune the 8B SLM with LoRA/QLoRA on those curated traces, and verify parity against a Golden Eval suite."
              },
              {
                question: "What fallback catches a misrouted SLM response before showing weak output to the user?",
                answer: "Check log-probability confidence, Pydantic schema/tool validation errors, or a fast verifier score—automatically retrying once on the Frontier model whenever the SLM fails validation or signals low confidence."
              }
            ],
            usedInProduction:
              "• Production AI platforms run fine-tuned 3B–8B SLMs for guardrails, query rewriting, and tool-argument extraction alongside frontier models for high-level planning.",
            importantTakeaways: [
              "Match model size to task difficulty: use SLMs for routing, extraction, guardrails, and fine-tuned tasks.",
              "A cascading router (`SLM -> Frontier fallback on low confidence`) captures ~70% cost savings safely.",
              "Distill winning Frontier production traces into an 8B LoRA model once a workflow stabilizes at high volume."
            ],
            relatedTopics: ["LoRA & QLoRA Fine-Tuning", "Agent Latency & Cost Optimization", "Encoder vs Decoder"]
          }
        }
      ]
    },
    {
      id: "llms-rag",
      title: "RAG Systems & LLM Fine-Tuning",
      questions: [
        {
          id: "ai-ml-llms-rag-1",
          question: "Explain what RAG (Retrieval-Augmented Generation) is, how it works end-to-end, and when it beats Fine-Tuning.",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "RAG injects relevant chunks from your live, private documents directly into the LLM prompt at query time. It prevents hallucinations and enforces per-user access permissions without retraining model weights.",
            mentalModel:
              "Fine-Tuning asks a student to memorize a textbook months before the exam (great for style and habits). RAG hands the student an open-book library during the exam so answers cite up-to-date facts verbatim.",
            whatItIs:
              "Base LLMs freeze at their training cutoff date, invent confident-sounding lies (**hallucinations**) on private data, and cannot hide restricted HR docs from unauthorized users inside shared weights. RAG solves this in two phases:\n\n" +
              "1. **Phase 1 — Offline Ingestion (Building the Index):**\n" +
              "• Parse PDFs, wikis, and docs into clean Markdown preserving tables and section headings.\n" +
              "• Split documents into coherent chunks (`300–512` tokens) and attach permission tags (`tenant_id`, `allowed_roles`).\n" +
              "• Store both dense vector embeddings (meaning) and BM25 lexical tokens (exact keywords).\n\n" +
              "2. **Phase 2 — Online Retrieval & Grounded Generation:**\n" +
              "• Rewrite ambiguous follow-up chat turns into standalone search queries.\n" +
              "• Fetch Top-50 candidate chunks using Hybrid Search with **strict ACL permission pre-filtering**.\n" +
              "• Score candidates with a Cross-Encoder Reranker down to the crisp Top-5.\n" +
              "• Inject those 5 chunks into the prompt and require inline citations (`[doc_id]`) or explicit refusal if evidence is missing.\n\n" +
              "**RAG vs. Fine-Tuning Rule of Thumb:**\n" +
              "• Choose **RAG** for changing facts, private company knowledge, per-user permissions, and verifiable citations.\n" +
              "• Choose **Fine-Tuning** to teach strict output style, specialized SQL dialects, tool schemas, or SLM speed.\n\n" +
              "**Concrete Trace (`\"What is Q4 parental leave in India?\"`):**\n" +
              "SSO tags the caller `[role:emp_india]` -> Hybrid Search + ACL filter finds `HR_Policy_IN_2026#chunk_14` (`26 weeks paid`) -> Reranker puts it at Rank #1 (dropping US `12-week` hits) -> LLM cites `[Doc 1]` accurately.",
            whyItExists:
              "Retraining a model every time a policy doc or product catalog updates is slow and expensive, and baked-in weights cannot reliably enforce multi-tenant document access control or cite exact sources.",
            comparisonTable: {
              title: "RAG vs Fine-Tuning vs Long Context",
              headers: ["Dimension", "RAG (Hybrid + Rerank)", "Fine-Tuning (LoRA)", "Stuff Whole Corpus in Prompt"],
              rows: [
                ["Live Knowledge Freshness", "Instant (`seconds` after upsert)", "Slow (requires training + eval cycle)", "Instant if corpus `< 200k` tokens"],
                ["Access Control (RBAC/ACL)", "Enforced cleanly per query metadata", "Hard (cannot scrub per-user weights)", "Manual document filtering"],
                ["Best Superpower", "Dynamic facts + verifiable citations", "Specialized style, speed & tool schema behavior", "Global whole-book synthesis"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `def answer_with_rag(user_query: str, user_id: str) -> str:
    # 1. Enforced ACL tenant filter prevents leaking private HR docs across users!
    candidates = search_index.hybrid_search(user_query, filter={"allowed_users": user_id}, top_k=30)
    # 2. Cross-encoder sharpens precision before stuffing prompt tokens
    top_chunks = reranker.rerank(user_query, candidates, top_n=5)
    context = "\\n".join(f"[{c.id}] {c.text}" for c in top_chunks)
    return llm.generate(f"Answer strictly using cited context, or say Unknown.\\n{context}\\nQ: {user_query}")`,
              explanation: "Apply RBAC/ACL metadata filters *before* Top-K truncation so unauthorized documents never consume your Top-5 context slots."
            },
            tradeoffs:
              "• **Retrieval Dependency:** RAG is only as good as its retriever—if the right paragraph misses the Top-5 chunks, even a frontier LLM will hallucinate or refuse.\n" +
              "• **Latency Overhead:** Embedding, hybrid search, and Cross-Encoder reranking add `100–350ms` to time-to-first-token.",
            followUpQuestions: [
              {
                question: "Why enforce document ACL security inside Vector DB pre-filtering instead of prompting the LLM to hide private text?",
                answer: "Prompt-only instructions fail trivially against indirect prompt injection. Pre-filtering inside the database guarantees unauthorized chunks never leave the index or enter the LLM's context window."
              },
              {
                question: "When should you combine RAG *AND* Fine-Tuning together in the same system?",
                answer: "Combine them whenever a model needs specialized domain behavior *and* live facts—for instance, fine-tuning a small model to write your company's SQL dialect and citation format while using RAG for live schema docs and policies."
              }
            ],
            usedInProduction:
              "• Glean, Notion AI, Perplexity, and Intercom Fin run Hybrid RAG with ACL pre-filtering, Cross-Encoder reranking, and inline citation checks.",
            importantTakeaways: [
              "Use RAG for dynamic facts, private data, permissions, and citations; use Fine-Tuning for behavior, formatting, and domain style.",
              "Always enforce tenant/user ACL filters inside retrieval pre-filtering, never via prompts.",
              "Production RAG needs Hybrid Search + Reranking + Evaluation, not just naive top-5 cosine lookup."
            ],
            relatedTopics: ["Vector DB Indexing & Chunking", "Hybrid Search & Reranking", "Agentic & GraphRAG"]
          }
        },
        {
          id: "ai-ml-vector-chunking",
          question: "How do you design Chunking Strategies and Vector Database Indexes (HNSW vs IVF vs DiskANN) for Production RAG?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Structure-aware and Parent-Child chunking keeps tables and paragraphs intact while giving embeddings sharp focus. HNSW indexes deliver sub-10ms high-recall RAM search, while INT8 quantization, IVF-PQ, or DiskANN scale past 100M+ vectors.",
            mentalModel:
              "Chopping a textbook blindly every 500 characters slices tables and definitions in half. HNSW works like an interstate highway map—hopping across broad express layers down to the exact street block in milliseconds.",
            whatItIs:
              "RAG fails most often at ingestion before a user ever asks a question. Getting chunking and indexing right keeps both recall and RAM budgets healthy:\n\n" +
              "1. **Smart Chunking Strategies:**\n" +
              "• **Structure-Aware Splitting:** Split along Markdown headings (`##`), AST code functions, or intact HTML/Markdown tables instead of blind character counts.\n" +
              "• **Small-to-Big (Parent-Child Retrieval):** Index crisp `200`-token child snippets (along with document title + heading) for accurate embedding matches, then swap in the full `1,000`-token parent section for the LLM so surrounding context isn't cut off.\n\n" +
              "2. **Choosing a Vector Index:**\n" +
              "• **Flat Brute Force:** 100% exact (`O(N*d)`), practical only below `~50k` vectors.\n" +
              "• **HNSW (Hierarchical Navigable Small World):** Multi-layer proximity graph giving `95–99%` recall in `< 10ms`. Needs lots of RAM unless compressed.\n" +
              "• **IVF-PQ (Inverted File + Product Quantization):** Groups vectors into K-Means buckets and compresses sub-vectors `16x–32x`—lower RAM, requiring oversampling + rescoring to keep recall high.\n" +
              "• **DiskANN / Vamana:** Stores compressed graph indexes on fast NVMe SSDs cleanly for billion-vector workloads.\n\n" +
              "**Concrete Memory Math (`10M Chunks @ 1024d`):**\n" +
              "Raw FP32 vectors use `41 GB` plus `~40 GB` HNSW links (`~81 GB RAM`). Enabling **`INT8` Scalar Quantization** shrinks vectors `4x` to `10.2 GB` (`~25 GB` total with HNSW) while preserving ~97–98% recall via top-50 FP32 rescoring.",
            whyItExists:
              "Blind chunking breaks table columns and leaves isolated pronouns meaningless (`\"It applies after 30 days\"`), while brute-force scanning 10M float vectors takes seconds per query instead of milliseconds.",
            comparisonTable: {
              title: "Vector Index Algorithms Trade-Offs",
              headers: ["Index", "Query Latency", "Memory Cost", "Recall & Best Scale"],
              rows: [
                ["HNSW (Full Precision)", "Ultra-fast (`< 10ms`)", "High (RAM resident)", "`95–99%` recall (`< 50M` vectors)"],
                ["HNSW + Scalar Quant (`INT8`)", "Ultra-fast (`< 10ms`)", "`4x` smaller RAM!", "`~96–98%` recall (sweet spot default)"],
                ["IVF-PQ", "Moderate (`15–40ms`)", "Low (`16x` compressed)", "`85–92%` recall (oversample + rescore!)"],
                ["DiskANN (NVMe)", "Fast (`15–30ms`)", "Minimal RAM + SSD", "`95%+` recall at **Billion+ scale**"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `# Parent-Child Chunk Indexing Pattern
for doc in parse_markdown_sections(raw_pdf):
    parent_id = save_parent_window(doc.full_section_text)   # Stored in DocDB/Redis (~1000 tok)
    for child in split_sentences(doc.full_section_text, target_tokens=200, overlap=30):
        vec = embed_model.encode(f"Document: {doc.title} | Section: {doc.heading}\\n{child}")
        vector_db.upsert(vector=vec, metadata={"parent_id": parent_id, "text": child})`,
              explanation: "Prepending the document title and section heading to each child chunk rescues ambiguous pronouns before embedding."
            },
            tradeoffs:
              "• **HNSW Speed vs Filtered Search Trap:** Applying strict metadata filters (`WHERE tenant = 'acme'`) *after* grabbing Top-10 HNSW neighbors can return zero valid hits—use iterative/pre-filtered HNSW traversal or per-tenant collections.\n" +
              "• **Chunk Size Balance:** Tiny chunks sharpen vector search yet lose surrounding context; huge chunks dilute embeddings. Parent-Child indexing gives you both.",
            followUpQuestions: [
              {
                question: "How do you calculate raw RAM for 10M vectors at 1536 dimensions before HNSW overhead?",
                answer: "`10,000,000 * 1,536 * 4 bytes (FP32) ≈ 61.4 GB`. Adding HNSW graph pointers (`M=16`) roughly doubles RAM to `~100–120 GB`, while `INT8` scalar quantization shrinks vector RAM by `4x`."
              },
              {
                question: "Why add chunk Overlap (`10–15%`) cleanly during sliding splits, and when is zero overlap fine?",
                answer: "Overlap rescues sentences cut cleanly across fixed-size split boundaries; when splitting along semantic Markdown headers or Parent-Child blocks, minimal or zero overlap avoids duplicate noise."
              }
            ],
            usedInProduction:
              "• Qdrant, Milvus, Weaviate, and Postgres `pgvector` (`halfvec` + HNSW) standardize on scalar/binary-quantized HNSW paired with oversampling rescore.",
            importantTakeaways: [
              "Always parse tables and headers intact, and prepend document/section titles to every chunk.",
              "Use Parent-Child chunking: match small crisp chunks, feed larger parent windows to the LLM.",
              "Default to HNSW + INT8 Scalar Quantization for < 50M vectors; move to DiskANN past 100M+."
            ],
            relatedTopics: ["Embeddings & Cosine Similarity", "Hybrid Search & Reranking", "Enterprise RAG System Design"]
          }
        },
        {
          id: "ai-ml-hybrid-rerank",
          question: "Why does Hybrid Search (BM25 + Dense Vector + RRF) plus Cross-Encoder Reranking outperform pure Vector Search?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Dense vectors capture paraphrases yet blur exact codes and names, while BM25 catches exact keywords yet misses synonyms. Combining both with Reciprocal Rank Fusion (RRF) and re-scoring Top-50 hits through a Cross-Encoder delivers top accuracy.",
            mentalModel:
              "Bi-Encoders and BM25 work like two fast scouts pulling 50 promising folders from a huge archive. A Cross-Encoder acts like a sharp editor laying your question right next to those 50 folders to pick the exact Top 5.",
            whatItIs:
              "Relying on dense vector search alone fails embarrassingly on product SKUs, error codes (`0x800F0922`), or rare function names. Production search pairs two stages:\n\n" +
              "1. **Stage 1 — Fast Parallel Recall (`Top 50` from each, `< 20ms`):**\n" +
              "• **Dense Vector Search (Bi-Encoder):** Understands intent and synonyms (`\"how to recover account\"` hits `\"password reset\"`).\n" +
              "• **Sparse Lexical Search (`BM25` / SPLADE):** Matches exact acronyms, IDs, legal clauses, and variable names.\n" +
              "• **Reciprocal Rank Fusion (RRF):** Merges both ranked lists using position rank—avoiding fragile calibration between unbounded BM25 scores and `[0, 1]` cosine floats:\n\n" +
              "$$\\text{RRF}(d) = \\sum_{i \\in \\text{retrievers}} \\frac{1}{60 + \\text{rank}_i(d)}$$\n\n" +
              "2. **Stage 2 — Deep Cross-Encoder Reranking (`Top 50 -> Top 5`, `~60ms`):**\n" +
              "• A Bi-Encoder embeds the query and document *separately* for speed, so words never directly interact.\n" +
              "• A **Cross-Encoder** feeds `[CLS] Query [SEP] Chunk [SEP]` together into a bidirectional Transformer, letting every query word attend directly to every document word to score true relevance.\n\n" +
              "**Concrete RRF Example:**\n" +
              "`Doc_X` ranks #1 in BM25 and #4 in Dense Vector: `1/61 + 1/64 = 0.0320`, beating `Doc_Y` which ranked #2 in Vector alone (`0.0161`).",
            whyItExists:
              "Pure vector search fails on exact identifiers and domain jargon, destroying trust in customer support, legal, and code RAG apps—while running a slow Cross-Encoder on 1M documents is computationally impossible without Stage-1 filtering.",
            internalWorking:
              "**Bi-Encoder vs. Cross-Encoder Mechanics:**\n" +
              "1. **Bi-Encoder (Stage 1):** Precomputes document vectors offline (`O(1)` vector lookup at query time), sacrificing token-by-token interaction.\n" +
              "2. **Cross-Encoder (Stage 2):** Runs full Self-Attention across `Query + Chunk` jointly at query time (`O(50)` passes = `~50ms`), giving far higher precision before filling the LLM's limited prompt budget.",
            codeDemo: {
              language: "python",
              code: `from collections import defaultdict

def reciprocal_rank_fusion(ranked_lists: list[list[str]], k: int = 60) -> list[str]:
    scores = defaultdict(float)
    for doc_list in ranked_lists:
        for rank, doc_id in enumerate(doc_list, start=1):
            scores[doc_id] += 1.0 / (k + rank)
    return [doc_id for doc_id, _ in sorted(scores.items(), key=lambda x: x[1], reverse=True)]

fused_top50 = reciprocal_rank_fusion([bm25_ids[:50], dense_ids[:50]])[:50]
final_top5 = cross_encoder.rerank(query, fused_top50, top_n=5)`,
              explanation: "RRF merges heterogeneous keyword and vector lists cleanly using rank positions (`1 / (60 + rank)`) instead of fragile score scaling."
            },
            tradeoffs:
              "• **Precision vs Tail Latency:** Cross-Encoder reranking adds `40–100ms` of GPU latency; cap candidate pools at `25–50` chunks and skip reranking for simple exact-ID lookups.\n" +
              "• **RRF Unweighted Ranks:** Standard RRF weights BM25 and Dense search equally—some teams tune weighted RRF (`alpha * dense + (1-alpha) * bm25`) on domain eval sets.",
            followUpQuestions: [
              {
                question: "How does ColBERT (Late Interaction) sit between Bi-Encoders and Cross-Encoders?",
                answer: "ColBERT precomputes one small embedding *per token* offline, then computes fast `MaxSim` token-level matching at query time—approaching Cross-Encoder accuracy at near-vector latency."
              },
              {
                question: "Why does pure BM25 struggle with synonyms and cross-lingual queries compared to SPLADE / Dense vectors?",
                answer: "BM25 only matches exact stemmed words (`\"car\"` never hits `\"automobile\"`), whereas Dense vectors and learned sparse SPLADE expand related concepts automatically."
              }
            ],
            usedInProduction:
              "• Cohere Rerank 3, BGE-Reranker, Elasticsearch/OpenSearch Hybrid stacks, and Cursor code search all combine BM25 + Dense + RRF + Reranker pipelines.",
            importantTakeaways: [
              "Pair Dense vectors (synonyms/intent) with BM25 (exact IDs/acronyms) for high Stage-1 recall.",
              "Use Reciprocal Rank Fusion (`1 / (60 + rank)`) to combine keyword and vector rankings cleanly without score calibration hacks.",
              "Rerank Top 25–50 candidates down to Top 5 with a Cross-Encoder to maximize LLM context quality."
            ],
            relatedTopics: ["RAG Foundations", "Encoder vs Decoder", "Enterprise RAG System Design"]
          }
        },
        {
          id: "ai-ml-advanced-rag",
          question: "When should you upgrade standard RAG to Contextual Retrieval, HyDE, GraphRAG, or Agentic RAG?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Upgrade to Contextual Retrieval to fix chunks missing surrounding context, HyDE when terse queries mismatch prose phrasing, GraphRAG for multi-hop entity joins across many files, and Agentic RAG when queries need query rewriting and iterative search.",
            mentalModel:
              "Standard RAG grabs the top 5 index cards and stops. Contextual Retrieval writes a clear summary header on every card first, while Agentic RAG acts like a research librarian reading cards, noticing gaps, and running follow-up searches.",
            whatItIs:
              "Single-shot Top-5 chunk lookup fails on isolated pronouns, terse user queries, and questions spanning 20 different documents. Four targeted upgrades fix specific failure modes:\n\n" +
              "1. **Contextual Retrieval (Anthropic Pattern):**\n" +
              "• At ingest time, use an LLM (with Prompt Caching) to prepend a 2-sentence situational header onto each chunk (`\"This section covers Q3 2026 ACME Corp revenue risks...\"`).\n" +
              "• Fixes pronoun/header amnesia, cutting retrieval failure rates by ~49–67% with **zero extra query latency**.\n\n" +
              "2. **HyDE (Hypothetical Document Embeddings):**\n" +
              "• Asks an LLM to write a short hypothetical answer first, then embeds *that answer*—bridging vocabulary mismatch between short questions and detailed docs.\n\n" +
              "3. **GraphRAG (Knowledge Graph + Community Summaries):**\n" +
              "• Extracts entities and relationships (`(Supplier) -> [supplies] -> (Battery)`) into a graph—solving multi-hop joins and corpus-wide summaries (`\"What risks affect all Tier-1 battery suppliers?\"`).\n\n" +
              "4. **Agentic RAG (Looping & Tool Routing):**\n" +
              "• Gives an agent search, SQL, and grading tools so it can rewrite poor queries, check whether retrieved chunks actually answer the question, and run another hop if needed.\n\n" +
              "**Concrete Multi-Hop Failure Example:**\n" +
              "`\"Which suppliers exposed to Lithium tariffs supply batteries for Product X?\"` No single PDF page lists both Product X's bill of materials and Argentina's lithium tariffs. **GraphRAG / Agentic RAG** links `Product X -> CellCorp -> Argentina Lithium Tariff` across two hops.",
            whyItExists:
              "Naive 1-shot RAG stalls on cross-document themes, multi-hop joins, and terse user phrasing; picking the exact upgrade targets the bottleneck without over-engineering.",
            comparisonTable: {
              title: "Advanced RAG Pattern Selector",
              headers: ["Technique", "Solves Which Failure Mode?", "Cost / Latency Overhead"],
              rows: [
                ["Contextual Retrieval", "Pronoun/header amnesia on isolated chunks", "One-time cheap ingest cost; `0ms` query latency!"],
                ["HyDE", "Short queries poorly aligned to prose answers", "+1 extra fast LLM generation on query"],
                ["GraphRAG", "Multi-hop entity joins & global corpus summaries", "High graph-build ingest cost; fast traversal"],
                ["Agentic RAG", "Multi-step verification, SQL+Doc routing & retries", "Higher runtime (`2–5x` LLM loops)"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `# Conceptual Agentic RAG loop with grader + query rewrite
def agentic_rag(question: str, max_hops: int = 3) -> str:
    query = question
    for _ in range(max_hops):
        docs = hybrid_rerank_retrieve(query, top_n=5)
        if grader_says_sufficient(question, docs):
            return synthesize_grounded_answer(question, docs)
        query = rewrite_subquery(question, missing_gaps_from=docs)
    return "Insufficient verified evidence found in knowledge base."`,
              explanation: "Adding a fast retrieval sufficiency check catches empty or off-topic Top-5 hits before the LLM generates confident hallucinations."
            },
            tradeoffs:
              "• **Ingest Cost vs Query Latency:** Contextual Retrieval pays a small one-time ingest cost for `0ms` runtime overhead, whereas HyDE and Agentic RAG add live LLM hops at query time.\n" +
              "• **GraphRAG Complexity Tax:** Building clean deduplicated knowledge graphs on messy, rapidly changing enterprise docs is heavy—master Contextual Hybrid RAG + Reranking first.",
            followUpQuestions: [
              {
                question: "Why does Contextual Retrieval add zero runtime query latency compared to HyDE or Agentic RAG?",
                answer: "Because the LLM generates each chunk's contextual summary once during offline indexing; online queries run the exact same single Hybrid Vector + BM25 search."
              },
              {
                question: "What is the risk of pure HyDE on ultra-specific factual queries (like an internal error code `ERR_9021`)?",
                answer: "The LLM may hallucinate plausible-sounding wrong details inside its hypothetical answer, pulling dense search off track. Pairing HyDE with BM25 lexical matching protects exact error codes."
              }
            ],
            usedInProduction:
              "• Perplexity Deep Research and enterprise coding assistants run Agentic RAG across codebases, web docs, and SQL telemetry.",
            importantTakeaways: [
              "Start with Contextual Retrieval + Hybrid Search + Reranking before jumping to heavier GraphRAG pipelines.",
              "Use Agentic RAG when answers require query rewriting, SQL + doc routing, or multi-hop verification.",
              "Reserve GraphRAG for true multi-hop entity questions and global themes across huge corpora."
            ],
            relatedTopics: ["Hybrid Search & Reranking", "Agent Planning (ReAct)", "Long-Term Memory Architecture"]
          }
        },
        {
          id: "ai-ml-lora-qlora",
          question: "How do LoRA and QLoRA enable Fine-Tuning 70B LLMs on a single GPU compared to Full Fine-Tuning?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "LoRA freezes the massive pretrained weights and trains tiny low-rank adapter matrices (< 1% of parameters) in parallel. QLoRA compresses the frozen base model into 4-bit NormalFloat (NF4) so even a 70B model fits on a single 48GB GPU.",
            mentalModel:
              "Instead of erasing and rewriting an entire 1,000-page encyclopedia (Full Fine-Tuning), LoRA clips slim transparent sticky-note overlays onto key pages—and one frozen book can swap between 100 customer sticky-note sets instantly.",
            whatItIs:
              "Full AdamW fine-tuning of a 70B model needs ~1 TB+ of memory across multiple GPU nodes and risks overwriting general reasoning (**catastrophic forgetting**). LoRA and QLoRA solve both:\n\n" +
              "$$W_{updated} = W_0 + \\frac{\\alpha}{r} B \\cdot A$$\n\n" +
              "1. **How LoRA Works (Low-Rank Adaptation):**\n" +
              "• Freezes the original pretrained matrix `W_0` (requiring zero gradient or Adam state memory).\n" +
              "• Attaches two skinny matrices `A` (`r x d`) and `B` (`d x r`) with small rank `r` (like `16`), storing and updating only their tiny product.\n" +
              "• **Zero Inference Latency:** After training, you can merge `(alpha/r) * B * A` right into `W_0` once, OR keep one shared base model in vLLM and hot-swap tiny 50MB tenant LoRAs per request (`S-LoRA`).\n\n" +
              "2. **How QLoRA Fits 70B on One GPU:**\n" +
              "• **4-Bit NormalFloat (NF4):** Quantizes frozen `W_0` into a 4-bit format shaped specifically for bell-curve neural weights.\n" +
              "• **Double Quantization:** Quantizes the quantization scaling constants themselves to save extra memory.\n" +
              "• **Paged Optimizers:** Spills sudden activation spikes to CPU RAM so training never OOM-crashes.\n\n" +
              "**Concrete Parameter Math (Rank `r = 16` on a `4096 x 4096` Layer):**\n" +
              "Frozen `W_0` holds `16,777,216` weights (`0` gradients stored). Trainable `A (16 x 4096)` + `B (4096 x 16)` hold just **`131,072` weights—`128x` fewer trainable parameters!**",
            whyItExists:
              "Most teams lack clusters of 16x H100 GPUs for full fine-tuning, and serving separate 140GB full checkpoints per customer or task is economically impossible.",
            internalWorking:
              "**Why LoRA Initializes `A` Random and `B` Zero:**\n" +
              "1. Matrix `A` is initialized with small Gaussian noise while matrix `B` starts strictly at `0`.\n" +
              "2. Therefore `B * A = 0` at step `0`, keeping the pretrained model's initial outputs 100% unchanged before gradients flow.\n" +
              "3. During training, QLoRA dequantizes NF4 blocks on the fly into BF16 inside forward/backward passes while keeping optimizer states only for `A` and `B`.",
            comparisonTable: {
              title: "Full Fine-Tuning vs LoRA vs QLoRA (`70B Model`)",
              headers: ["Method", "Base Weights Precision", "VRAM Required", "Multi-Tenant Serving"],
              rows: [
                ["Full Fine-Tuning", "BF16 (`16-bit`) trainable", "`~900+ GB` (multi-node)", "Must load separate `140GB` copy per tenant"],
                ["LoRA (`BF16` base)", "BF16 frozen + BF16 adapters", "`~160 GB` (`2x H100`)", "One shared base + tiny `50MB` adapters per tenant!"],
                ["QLoRA (`NF4` base)", "4-bit `NF4` frozen + BF16 adapters", "**`~42–48 GB` (`1x GPU`)**", "Best low-budget specialized training"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `from peft import LoraConfig, get_peft_model

lora_cfg = LoraConfig(
    r=16,
    lora_alpha=32,            # Effective scaling = alpha / r = 2.0
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    lora_dropout=0.05,
    task_type="CAUSAL_LM"
)
# Trains < 1% of parameters; attach multiple domain LoRAs cleanly on shared vLLM engine!
peft_model = get_peft_model(base_4bit_model, lora_cfg)`,
              explanation: "Applying LoRA to *all* linear layers (Attention + SwiGLU MLP projections) matches Full Fine-Tuning quality closely on almost all tasks."
            },
            tradeoffs:
              "• **QLoRA VRAM Savings vs Training Speed:** On-the-fly NF4-to-BF16 dequantization makes QLoRA roughly 30% slower per step than native BF16 LoRA—use QLoRA when VRAM-bound and BF16 LoRA when speed-bound.\n" +
              "• **LoRA Limits on Massive Pretraining:** LoRA excels at instruction tuning, formatting, and domain adaptation, whereas teaching huge volumes of brand-new languages or raw world facts still favors full continual pretraining.",
            followUpQuestions: [
              {
                question: "Why initialize LoRA matrix `A` randomly (Gaussian) and matrix `B` strictly to zeros?",
                answer: "Since `B * A = 0` at step 0, adding the adapter leaves the base model's pretrained predictions untouched initially, giving smooth stable gradients from step 1."
              },
              {
                question: "How do you pick LoRA rank `r` and `lora_alpha` empirically?",
                answer: "Start with `r = 16, alpha = 32` (`scaling = 2.0`) across all linear attention and MLP layers; raise `r` to `32–64` only for heavy code or language style shifts while watching validation loss."
              }
            ],
            usedInProduction:
              "• Multi-tenant serving platforms (Predibase, Together, Fireworks) serve 100+ customer LoRA adapters concurrently over a single pinned vLLM base model.",
            importantTakeaways: [
              "LoRA trains < 1% of weights via low-rank `B * A` adapters and merges cleanly for zero inference latency.",
              "QLoRA adds 4-bit NF4 base weights, double quantization, and paged optimizers to fit 70B tuning on one 48GB GPU.",
              "Target all Attention and MLP linear projections, not just `q_proj` and `v_proj`."
            ],
            relatedTopics: ["LLM Alignment (RLHF vs DPO)", "Backpropagation & AdamW", "SLMs & Model Routing"]
          }
        },
        {
          id: "ai-ml-rlhf-dpo-grpo",
          question: "Compare LLM Post-Training Alignment Methods: SFT vs RLHF (PPO) vs DPO vs GRPO.",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "SFT teaches format and chat behavior by imitation. RLHF (PPO) optimizes human preference using a separate Reward Model and Critic; DPO skips both using direct preference pairs, while GRPO uses group-relative verifiable rewards to train reasoning models.",
            mentalModel:
              "SFT learns to cook by copying recipes. DPO learns taste directly by comparing Dish A > Dish B pairs. RLHF builds an automated food critic first, while GRPO tests 8 code solutions against a real compiler and promotes whichever ones pass.",
            whatItIs:
              "A raw pretrained LLM is just a web autocomplete engine—post-training turns it into a safe, helpful, reasoning assistant across four stages:\n\n" +
              "1. **Supervised Fine-Tuning (SFT):**\n" +
              "• Trains on curated `(prompt, ideal_response)` examples to teach chat structure, tool-call tags, and tone.\n\n" +
              "2. **RLHF with PPO (Reward Model + Online RL):**\n" +
              "• First trains a separate **Reward Model** on human preference comparisons (`chosen > rejected`).\n" +
              "• Then runs online PPO using 4 models in memory simultaneously (Policy, Value Critic, frozen Reference, Reward Model)—powerful, yet complex and VRAM-heavy.\n\n" +
              "3. **DPO (Direct Preference Optimization):**\n" +
              "• Derives an exact closed-form loss directly on offline `(prompt, chosen, rejected)` pairs—eliminating the separate Reward Model and RL sampling loop at ~1/4 the cost.\n\n" +
              "4. **GRPO / RLVR (Verifiable Rewards for Reasoning):**\n" +
              "• Replaces noisy subjective human judges with deterministic verifiers (unit tests, math graders) and replaces PPO's Value Critic with group-mean scoring across `G` rollouts—unlocking emergent self-correction and long `<think>` chains.\n\n" +
              "**Concrete Intuition (`DPO` vs `SFT`):**\n" +
              "For `'Delete my prod database'`, SFT only reinforces polite refusal wording. DPO explicitly trains on `(Chosen: Safe refusal > Rejected: Destructive script)` pairs, directly widening the log-odds gap `P(chosen) / P(rejected)`.",
            whyItExists:
              "Imitation alone (`SFT`) cannot teach a model what *not* to say or help it discover novel multi-step reasoning paths beyond human demonstrations.",
            comparisonTable: {
              title: "SFT vs RLHF (PPO) vs DPO vs GRPO",
              headers: ["Stage / Method", "Needs Reward Model?", "Needs Online Rollouts?", "Best Production Fit"],
              rows: [
                ["SFT", "No", "No", "Bootstrapping chat formatting & structured JSON tools"],
                ["RLHF (PPO)", "Yes (separate model)", "Yes (4 models in RAM)", "Nuanced open-ended helpfulness & safety alignment"],
                ["DPO", "**No** (implicit)", "No (offline pairs)", "Fast, cheap stylistic & preference alignment (`1/4` cost)"],
                ["GRPO (RLVR)", "No (verifiers or simple score)", "Yes (no Value Critic!)", "Math, coding & deep multi-step reasoning (`DeepSeek-R1`)"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `import torch.nn.functional as F

def dpo_loss(pi_logp_win, pi_logp_lose, ref_logp_win, ref_logp_lose, beta: float = 0.1):
    # Reward margin implied directly by policy vs frozen reference log-probs!
    win_ratio = pi_logp_win - ref_logp_win
    lose_ratio = pi_logp_lose - ref_logp_lose
    logits = beta * (win_ratio - lose_ratio)
    return -F.logsigmoid(logits).mean()`,
              explanation: "DPO pushes up the probability ratio of chosen over rejected answers while anchoring against the frozen reference model via beta."
            },
            tradeoffs:
              "• **DPO Simplicity vs Offline Drift:** Standard DPO only learns from fixed offline pairs rather than inspecting its own live mistakes; online/iterative DPO, PPO, and GRPO achieve higher reasoning ceilings.\n" +
              "• **Length Bias:** Human raters and learned reward models often prefer longer formatted answers, causing RLHF policies to ramble unless length penalties or normalized objectives are applied.",
            followUpQuestions: [
              {
                question: "Why did GRPO unlock long reasoning breakthroughs (`<think>...</think>`) cleanly compared to SFT alone?",
                answer: "Instead of forcing a fixed human reasoning template, GRPO lets the model try diverse backtracking, edge-case checks, and self-verification paths—reinforcing whatever chain actually passes the math or code verifier."
              },
              {
                question: "What is Reward Hacking in RLHF (`Length Bias`) and how do production judges control it?",
                answer: "Annotators and Bradley-Terry reward models slightly favor longer bulleted essays even when concise answers are better, pushing RLHF models to over-explain. Production pipelines counter this with length-normalized DPO/GRPO or explicit verbosity penalties."
              }
            ],
            usedInProduction:
              "• Llama 3 paired SFT, Rejection Sampling, and DPO; OpenAI o1/o3 and DeepSeek-R1 push RLVR (PPO/GRPO) over verifiable math and coding sandboxes.",
            importantTakeaways: [
              "SFT teaches format and basic instructions; DPO/RLHF align preferences; GRPO/RLVR builds verifiable reasoning.",
              "DPO removes the Reward Model and Critic by optimizing closed-form preference pairs directly.",
              "GRPO removes PPO's Value Critic via group-relative baselines, saving ~50% GPU memory during RL."
            ],
            relatedTopics: ["Reinforcement Learning & PPO", "LoRA & QLoRA Fine-Tuning", "LLM Evals & Judges"]
          }
        }
      ]
    }
  ]
};
