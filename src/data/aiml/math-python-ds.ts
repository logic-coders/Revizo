import { ComparisonTable, Question } from "@/types";

function aimlConcept(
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
 * Mathematics for AI/ML (6 concepts), Python for AI/ML (3), Data Science & EDA (2),
 * and Perceptron / MLP Foundation (1). Written from a Google AI Engineer lens:
 * intuition -> problem -> derivation -> runnable Python -> production trade-offs.
 */
export const aimlMathConcepts: Question[] = [
  aimlConcept(
    "aiml-math-linalg",
    "Linear Algebra: Vectors, Matrices, Norms, Projections & Rank",
    "Medium",
    {
      quickAnswer:
        "Machine learning represents **every data point, embedding, and neural layer as vectors and matrices**. Matrix multiplication `Wx + b` transforms inputs into new geometric spaces, **dot products** measure alignment, **norms** measure size for regularization, and **matrix rank** tells you how many truly independent directions your data or weight update spans.",
      mentalModel:
        "A **vector** is an arrow (a user's taste or a token's meaning). A **matrix** is a *linear space warp* (rotate, stretch, project) that maps arrows from one coordinate system into another.",
      whyItExists:
        "• Without linear algebra, neural networks, transformers (`QKᵀ`), embeddings, and PCA would look like mysterious black-box code.\n• Every GPU tensor core is fundamentally a fast matrix-multiply engine (`GEMM`).",
      whatItIs:
        "**Core Definitions & Notation:**\n• **Dot Product:** `u · v = ∑ᵢ uᵢvᵢ = ||u|| ||v|| cos θ` — measures directional similarity.\n• **Vector Norms:** L1 `||w||₁ = ∑|wᵢ|` (sparse, Lasso); L2 `||w||₂ = √(∑wᵢ²)` (smooth, Ridge/weight decay).\n• **Orthogonal Projection:** `proj_u(v) = ((u · v) / ||u||²) u` — shortest shadow of `v` onto `u` (the exact geometry behind Linear Regression least squares!).\n• **Rank:** Number of linearly independent columns/rows. If `rank(A) < min(m, n)`, columns are redundant (**multicollinearity** in regression; opportunity for **LoRA low-rank factorization** in LLMs!).",
      internalWorking:
        "$$\\mathbf{y} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}, \\quad \\cos\\theta = \\frac{\\mathbf{u}\\cdot\\mathbf{v}}{\\|\\mathbf{u}\\|_2\\|\\mathbf{v}\\|_2}, \\quad \\hat{\\boldsymbol{\\beta}} = (\\mathbf{X}^\\top\\mathbf{X})^{-1}\\mathbf{X}^\\top\\mathbf{y}$$\n1. **Why `(XᵀX)⁻¹` Fails With Redundant Features:** Collinear columns make `rank(X) < d`, so `XᵀX` becomes **singular (determinant 0, non-invertible)**. Adding Ridge L2 (`XᵀX + λI`) lifts all eigenvalues by `λ > 0`, guaranteeing invertibility!\n2. **Shape Discipline Rule:** For `A (m×k) @ B (k×n) → (m×n)`, inner dimensions match. Always annotate tensor shapes in comments like `# [B, T, D]`.",
      code: `import numpy as np

u = np.array([3.0, 4.0])
v = np.array([6.0, 8.0])
cosine = np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v))  # 1.0 (same direction!)

# Orthogonal projection of v onto basis vector b
b = np.array([1.0, 0.0])
proj = (np.dot(v, b) / np.dot(b, b)) * b  # [6., 0.]

# Check rank & detect multicollinearity before OLS regression
X = np.array([[1, 2, 2], [2, 4, 5], [3, 6, 8]], dtype=float)
rank = np.linalg.matrix_rank(X)  # 2 < 3 -> col 2 = 2 * col 1!`,
      codeExp:
        "Cosine similarity ignores magnitude; `matrix_rank()` immediately flags collinear features before solving normal equations.",
      comparisonTable: {
        title: "Key Norms & Products in AI/ML",
        headers: ["Operation", "Formula", "Primary ML Use"],
        rows: [
          ["Dot Product", "`∑ uᵢ vᵢ`", "Attention scores `QKᵀ`, linear layer logits"],
          ["Cosine Similarity", "`u·v / (‖u‖‖v‖)`", "Semantic embedding search & RAG"],
          ["L1 Norm", "`∑ |wᵢ|`", "Lasso sparsity / feature selection"],
          ["L2 Norm", "`√(∑ wᵢ²)`", "Ridge penalty, AdamW decay, gradient clipping"],
          ["Frobenius Norm", "`√(∑∑ Aᵢⱼ²)`", "Matrix magnitude & spectral stability"],
        ],
      },
      tradeoffs:
        "Never invert `XᵀX` directly in production (`O(d³)` and numerically unstable); use **QR decomposition, SVD (`np.linalg.lstsq`), or gradient descent**.",
      usedInProduction:
        "Every PyTorch/JAX layer, RAG vector similarity, Ordinary Least Squares, PCA, and LoRA weight compression.",
      takeaways: [
        "Dot product = similarity × magnitude; Cosine similarity = pure angle.",
        "Singular `XᵀX` (multicollinearity) is stabilized by adding `λI` (Ridge L2).",
        "Always debug deep learning code by printing tensor shapes `[B, T, D]`.",
      ],
      followUps: [
        {
          question: "When are Dot Product and Cosine Similarity identical?",
          answer: "Whenever all embeddings are L2-normalized (`||u|| = ||v|| = 1`). Most embedding APIs normalize vectors so dot product saves square-root compute.",
        },
      ],
      related: [
        { title: "Eigenvalues, Eigenvectors & SVD", id: "aiml-math-eigen-svd" },
        { title: "Dense Embeddings & Cosine Similarity", id: "ai-ml-embeddings-similarity" },
      ],
    }
  ),

  aimlConcept(
    "aiml-math-eigen-svd",
    "Eigenvalues, Eigenvectors & Singular Value Decomposition (SVD)",
    "Hard",
    {
      quickAnswer:
        "**Eigenvectors** are special directions that a square matrix only *stretches* (never rotates) by factor **eigenvalue `λ`**: `Av = λv`. **SVD** generalizes this to *any* rectangular matrix `A (m×n) = U Σ Vᵀ` — forming the exact mathematical backbone of **PCA**, **Recommender Systems**, **LSA**, and **LoRA low-rank adaptation**.",
      mentalModel:
        "Throw a round clay ball into a matrix transformation — it turns into an ellipsoid. The **principal axes** of that ellipsoid are the eigenvectors; their **lengths** are the eigenvalues/singular values.",
      whyItExists:
        "• Real datasets live in 1,000+ noisy dimensions even when the true signal spans only 15 directions.\n• SVD exposes which singular values carry real variance (`σ₁, σ₂...`) vs disposable noise (`σ ≈ 0`).",
      whatItIs:
        "**Definitions:**\n• **Eigendecomposition (Square Symmetric `S`):** `S v = λ v`, solved via `det(S - λI) = 0`. For a covariance matrix `C = (1/n) XᵀX` (always symmetric PSD), all `λᵢ ≥ 0` and eigenvectors are **orthogonal**.\n• **SVD (Any `m × n` Matrix):** `A = U Σ Vᵀ` where `U (m×m)` and `V (n×n)` are orthonormal, and `Σ` holds descending non-negative singular values `σ₁ ≥ σ₂ ≥ ... ≥ 0`.\n• **Eckart–Young Theorem:** Keeping only the top `k` singular values (`A_k = U_k Σ_k V_kᵀ`) gives the **provably optimal rank-`k` approximation** minimizing Frobenius error `||A - A_k||_F`!",
      internalWorking:
        "$$A = U \\Sigma V^\\top = \\sum_{i=1}^{r} \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top, \\quad \\text{Explained Variance}_k = \\frac{\\sum_{i=1}^k \\sigma_i^2}{\\sum_{i=1}^r \\sigma_i^2}$$\n1. **PCA = SVD on Centered Data:** Subtract column mean from `X`, compute `X = UΣVᵀ` — the top-`k` right singular vectors `V_k` are the exact principal axes, and `σᵢ² / (n - 1)` are the covariance eigenvalues!\n2. **LoRA Connection:** Fine-tuning weight deltas `ΔW` in LLMs empirically have very low intrinsic rank, so `ΔW ≈ B A` (`d×r` times `r×k`) captures most of `Σ_k` with `<1%` of full parameters!",
      code: `import numpy as np

X = np.random.randn(200, 10)
X_centered = X - X.mean(axis=0)

# PCA directly via numerically stable SVD (never form X.T @ X explicitly!)
U, S, Vt = np.linalg.svd(X_centered, full_matrices=False)
explained_var_ratio = (S ** 2) / np.sum(S ** 2)
k = 3
X_pca = X_centered @ Vt[:k].T  # shape: (200, 3)

# Low-rank reconstruction (Eckart-Young optimal approximation)
X_hat = (U[:, :k] * S[:k]) @ Vt[:k, :]`,
      codeExp:
        "Computing PCA via `np.linalg.svd(X_centered)` avoids squaring the condition number of `X` (far more accurate than `eig(X.T @ X)`).",
      comparisonTable: {
        title: "Eigendecomposition vs SVD",
        headers: ["Property", "Eigendecomposition", "SVD"],
        rows: [
          ["Matrix Shape", "Square (`n × n`) only", "Any rectangular (`m × n`)"],
          ["Existence", "Not always guaranteed", "Always exists for every real matrix"],
          ["Output Factors", "`Q Λ Q⁻¹`", "`U Σ Vᵀ` (all `σᵢ ≥ 0`)"],
          ["ML Applications", "Covariance PCA, Spectral clustering", "PCA, TruncatedSVD, RecSys, LoRA"],
        ],
      },
      tradeoffs:
        "Exact SVD costs `O(min(m²n, mn²))` — on sparse web-scale user-item matrices (100M × 1M), use **Randomized SVD (`sklearn.utils.extmath.randomized_svd`)** or **ALS / Two-Tower embeddings**.",
      usedInProduction:
        "PCA dimensionality reduction, image/embedding compression, classic Netflix matrix factorization, and LLM low-rank LoRA fine-tuning.",
      takeaways: [
        "`Av = λv` stretches without rotating; SVD generalizes that to all rectangular matrices.",
        "Always compute PCA via **SVD on centered data** — never square condition numbers with `XᵀX`.",
        "Condition number `κ = σ_max / σ_min` diagnoses ill-conditioned gradient landscapes.",
      ],
      related: [
        { title: "Linear Algebra Foundations", id: "aiml-math-linalg" },
        { title: "LoRA & QLoRA Fine-Tuning", id: "ai-ml-lora-qlora" },
      ],
    }
  ),

  aimlConcept(
    "aiml-math-calculus",
    "Multivariable Calculus: Partial Derivatives, Gradients, Jacobians & Chain Rule",
    "Medium",
    {
      quickAnswer:
        "Calculus tells a model **which direction to nudge every weight to lower error**. A **partial derivative** measures sensitivity to one weight holding others fixed; the **gradient `∇L`** packs all partial derivatives into the steepest-ascent vector; the **chain rule** propagates loss backward through millions of neural layers (**Backpropagation**).",
      mentalModel:
        "Standing blindfolded on a foggy mountain (`Loss surface`), the **gradient** feels the exact slope under your boots — step **opposite** the gradient (`-∇L`) to walk downhill to the valley.",
      whyItExists:
        "• Training a 70B LLM means adjusting 70 billion knobs simultaneously without blind guessing.\n• Reverse-mode automatic differentiation (chain rule) computes **all 70 billion gradients in just ONE backward pass**!",
      whatItIs:
        "**Essential Objects:**\n• **Partial Derivative `∂L/∂wᵢ`:** Rate of change of scalar loss `L` w.r.t. single parameter `wᵢ`.\n• **Gradient `∇L = [∂L/∂w₁, ..., ∂L/∂w_d]ᵀ`:** Points in direction of steepest **increase** (so descend via `-η∇L`).\n• **Jacobian `J`:** Matrix of all first derivatives of a vector-valued function `f: ℝⁿ → ℝᵐ` (used in softmax derivatives & normalizing flows).\n• **Hessian `H`:** Square matrix of second derivatives `∂²L/∂wᵢ∂wⱼ` — encodes **curvature** (positive-definite = valley/min; indefinite = saddle point!).",
      internalWorking:
        "$$\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial \\hat{y}} \\cdot \\frac{\\partial \\hat{y}}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}, \\quad \\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta \\nabla_{\\mathbf{w}} L$$\n**Worked Example (1 Neuron, MSE + Linear):**\n1. `z = wx + b`, `L = (z - y)²`.\n2. `∂L/∂z = 2(z - y)` (upstream error).\n3. `∂z/∂w = x`, `∂z/∂b = 1` (local derivatives).\n4. Multiply backward: `∂L/∂w = 2(z - y) · x`, `∂L/∂b = 2(z - y)`.\n5. **Why Reverse-Mode Wins:** Computing `Jᵀv` (vector-Jacobian product) caches forward activations once, costing ~`2×` forward FLOPs regardless of parameter count!",
      code: `# Verify analytical gradient against finite-difference numerical check!
def loss(w, x=2.0, y=7.0):
    return (w * x - y) ** 2

w = 1.5
grad_analytic = 2 * (w * 2.0 - 7.0) * 2.0      # -16.0
eps = 1e-6
grad_numeric = (loss(w + eps) - loss(w - eps)) / (2 * eps)  # ~ -16.0000
assert abs(grad_analytic - grad_numeric) < 1e-5`,
      codeExp:
        "Gradient checking with centered finite differences catches sign/shape bugs in custom PyTorch autograd kernels instantly.",
      comparisonTable: {
        title: "Derivative Objects in ML",
        headers: ["Object", "Input → Output", "Shape", "ML Role"],
        rows: [
          ["Derivative", "`ℝ → ℝ`", "Scalar", "Activation slopes (`σ'(z)`, `ReLU'(z)`)"],
          ["Gradient `∇L`", "`ℝⁿ → ℝ`", "`n × 1`", "First-order optimizers (SGD, AdamW)"],
          ["Jacobian `J`", "`ℝⁿ → ℝᵐ`", "`m × n`", "Softmax, layer VJPs in autograd"],
          ["Hessian `H`", "`ℝⁿ → ℝ` (2nd)", "`n × n`", "Curvature, Newton/L-BFGS, saddle checks"],
        ],
      },
      tradeoffs:
        "Second-order methods (Newton's `H⁻¹∇L`) converge faster near minima, but storing an `n × n` Hessian is impossible for neural nets (`n = 10⁹` → exabytes!). Use first-order adaptive methods (AdamW) or cheap approximations (L-BFGS, Shampoo).",
      usedInProduction:
        "PyTorch `autograd`, JAX `jax.grad`/`vjp`, custom CUDA kernels, and sensitivity attribution (integrated gradients).",
      takeaways: [
        "Reverse-mode chain rule computes millions of gradients in one single backward pass.",
        "Always double-check custom layers with centered finite-difference gradient checks.",
        "Gradient = steepest ascent → descend along `-η∇L`; Hessian = curvature.",
      ],
      related: [
        { title: "Backpropagation & Optimizers", id: "ai-ml-backprop-optimizers" },
        { title: "Optimization & Convexity", id: "aiml-math-optimization" },
      ],
    }
  ),

  aimlConcept(
    "aiml-math-probability",
    "Probability Foundations: Conditional Probability, Bayes' Theorem & Distributions",
    "Medium",
    {
      quickAnswer:
        "Machine learning is **inference under uncertainty**. **Conditional probability** updates beliefs given evidence, **Bayes' Theorem** flips `P(Data | Model)` into `P(Model | Data)` (**maximum-a-posteriori / Naive Bayes**), and core distributions (**Bernoulli, Categorical, Gaussian, Poisson**) directly determine your **loss function** via Maximum Likelihood!",
      mentalModel:
        "Think of **probability distributions as blueprints for randomness**: Bernoulli flips one coin, Categorical rolls a die (next LLM token!), Gaussian describes noisy measurements, and Poisson counts arrivals per minute.",
      whyItExists:
        "• Without probability, loss functions (`MSE`, `Cross-Entropy`) look arbitrary.\n• In reality, **minimizing MSE = MLE under Gaussian noise**, and **minimizing Cross-Entropy = MLE under Bernoulli/Categorical outcomes**!",
      whatItIs:
        "**Core Axioms & Distributions:**\n• **Conditional:** `P(A | B) = P(A ∩ B) / P(B)`.\n• **Independence:** `P(A ∩ B) = P(A) P(B)` (often violated in real features!).\n• **Bayes' Theorem:** `P(H | E) = P(E | H) · P(H) / P(E)` (Posterior = Likelihood × Prior / Evidence).\n• **Bernoulli(`p`):** Binary `0/1` (CTR, fraud → Binary Cross-Entropy).\n• **Categorical(`p₁..p_V`):** Multi-class / LLM vocabulary tokens (Cross-Entropy over Softmax!).\n• **Gaussian `N(μ, σ²)`:** Continuous bell curve (68–95–99.7 rule → MSE loss).\n• **Poisson(`λ`):** Rare event counts per time window (server requests, defect arrivals).",
      internalWorking:
        "$$P(y \\mid x) = \\frac{P(x \\mid y)\\,P(y)}{P(x)}, \\quad \\mathcal{N}(x; \\mu, \\sigma^2) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$$\n1. **Why Log-Probabilities (`log P`) Everywhere:** Multiplying 1,000 token probabilities (`0.01¹⁰⁰⁰`) **underflows float32 straight to `0.0`**! Taking logs turns fragile products into stable sums: `log Π pᵢ = ∑ log pᵢ`.\n2. **Base-Rate Fallacy (Medical/Fraud Trap):** Even a 99%-accurate test on a 0.1% rare disease gives only **~9% precision** when positive (`Bayes' Theorem` saves you from shipping noisy fraud alarms!).",
      code: `import numpy as np

# Bayes' Theorem: 0.1% fraud rate, 99% TPR, 1% FPR
prior_fraud = 0.001
tpr, fpr = 0.99, 0.01
p_alert = tpr * prior_fraud + fpr * (1 - prior_fraud)
posterior = (tpr * prior_fraud) / p_alert  # ~0.090 (ONLY 9% of alerts are real fraud!)

# Log-sum-exp trick prevents float underflow in softmax / log-likelihood
def logsumexp(x):
    m = np.max(x)
    return m + np.log(np.sum(np.exp(x - m)))`,
      codeExp:
        "The base-rate calculation shows why imbalanced alerts need precision-recall tuning, and `logsumexp` keeps softmax numerically stable.",
      comparisonTable: {
        title: "Distribution → Exact ML Loss Connection",
        headers: ["Distribution", "Target Type", "MLE Negative Log-Likelihood"],
        rows: [
          ["Bernoulli", "Binary `{0, 1}`", "Binary Cross-Entropy (Log-Loss)"],
          ["Categorical", "1-of-K / LLM token", "Categorical Cross-Entropy"],
          ["Gaussian", "Continuous `ℝ`", "Mean Squared Error (MSE)"],
          ["Laplace", "Continuous (outliers)", "Mean Absolute Error (MAE)"],
          ["Poisson", "Count `0, 1, 2...`", "Poisson Deviance Loss"],
        ],
      },
      tradeoffs:
        "Gaussian assumptions break sharply on heavy-tailed web metrics (revenue, latency, follower counts) — use `log1p()` transforms or quantile/MAE objectives instead.",
      usedInProduction:
        "Naive Bayes spam filters, LLM softmax next-token sampling, Bayesian A/B testing, anomaly alerts, and calibration.",
      takeaways: [
        "Every standard ML loss is Maximum Likelihood under a specific distribution.",
        "Always sum **log-probabilities** (and shift by `max`) to eliminate float underflow.",
        "Check base rates via Bayes' Theorem before trusting '99% accurate' rare-event detectors.",
      ],
      related: [
        { title: "MLE vs MAP & Bayes", id: "ai-ml-phase2-1" },
        { title: "Cross-Entropy & KL Divergence", id: "ai-ml-kl-cross-entropy" },
      ],
    }
  ),

  aimlConcept(
    "aiml-math-statistics",
    "Descriptive & Inferential Statistics: Covariance, CLT, Hypothesis Testing & p-Values",
    "Medium",
    {
      quickAnswer:
        "Statistics separates **real model improvements from lucky random noise**. **Covariance & correlation** measure feature co-movement, the **Central Limit Theorem (CLT)** lets us build confidence intervals even for skewed metrics, and **Hypothesis Testing (`p-value`, power, MDE)** prevents shipping fake wins in A/B tests and offline evals.",
      mentalModel:
        "Think of a **p-value** as a *surprise meter*: assuming the new model is NO better than the old one (`H₀`), how likely would we see a jump this big just by coin-flip luck?",
      whyItExists:
        "• Without statistical significance checks, engineers ship noisy `+0.3%` A/B 'wins' that actually regress revenue in production.\n• Without checking sample size/power beforehand, tests run blind and miss genuinely valuable launches.",
      whatItIs:
        "**Core Tools:**\n• **Variance & Covariance:** `Var(X) = E[(X - μ)²]`, `Cov(X, Y) = E[(X - μ_X)(Y - μ_Y)]`; Pearson `r = Cov(X,Y)/(σ_X σ_Y) ∈ [-1, 1]` (linear only!).\n• **Central Limit Theorem (CLT):** Sample means `x̄` approach a Normal distribution `N(μ, σ²/n)` as `n` grows — error shrinks by **`1/√n`** (4× more data halves error!).\n• **Hypothesis Test Errors:** **Type I (`α = 0.05`)** = False Positive (shipped a fake win); **Type II (`β = 0.20`, power `= 80%`)** = False Negative (missed a real win).\n• **p-value vs Practical Significance:** Tiny `p < 0.001` on 10M users can still be a useless `+0.01%` lift — always pair `p-value` with **effect size & 95% confidence interval**!",
      internalWorking:
        "$$z = \\frac{\\hat{p}_B - \\hat{p}_A}{\\sqrt{\\hat{p}(1-\\hat{p})(\\frac{1}{n_A} + \\frac{1}{n_B})}}, \\quad n \\approx \\frac{16\\,\\sigma^2}{\\Delta^2} \\; (\\alpha=0.05, \\; \\text{power}=80\\%)$$\n1. **Multiple-Testing Trap (p-Hacking):** Running 20 metric slices at `α = 0.05` guarantees **~1 false win purely by luck!** Apply **Bonferroni (`α / m`)** or **Benjamini–Hochberg FDR**.\n2. **Peeking Trap:** Checking `p < 0.05` every day and stopping early explodes false-positive rates from 5% to 25%+ — fix sample size upfront or use sequential testing.",
      code: `from scipy import stats
import numpy as np

# Welch's t-test (does NOT assume equal variances — safer default!)
control = np.random.normal(12.0, 3.0, size=500)
treatment = np.random.normal(12.5, 3.2, size=500)
t_stat, p_val = stats.ttest_ind(treatment, control, equal_var=False)

# Bootstrap 95% CI when metric is skewed (e.g., p95 latency or revenue)
diffs = [np.mean(np.random.choice(treatment, len(treatment))) -
         np.mean(np.random.choice(control, len(control))) for _ in range(1000)]
ci_low, ci_high = np.percentile(diffs, [2.5, 97.5])`,
      codeExp:
        "Use Welch's t-test for means and non-parametric bootstrapping for skewed revenue/latency metrics like p95.",
      comparisonTable: {
        title: "Statistical Pitfalls in ML Experiments",
        headers: ["Pitfall", "Why It Hurts", "Production Fix"],
        rows: [
          ["Peeking early", "Inflates false positives past 20%", "Fix `n` via power calc upfront"],
          ["20 metrics unchecked", "1 fake win by chance (`1-(0.95)²⁰=64%`)", "Bonferroni / FDR correction"],
          ["Correlation ≠ Causation", "Spurious confounding feature breaks", "Randomized A/B test / causal check"],
          ["Mean on skewed latency", "Hides p99 outages", "Track medians, p95/p99 & bootstrap CIs"],
        ],
      },
      tradeoffs:
        "Strict `p < 0.05` with large power takes weeks for tiny lifts; for fast LLM eval iterations, combine **paired McNemar/bootstrap tests** on a Golden Set with **guardrail canary rollouts**.",
      usedInProduction:
        "Online A/B tests, LLM eval regression significance, feature drift KS/PSI tests, and SLA confidence reporting.",
      takeaways: [
        "Standard error shrinks as `1/√n` — 4× more data halves your uncertainty.",
        "Never peek early or ignore multiple-testing correction across dozens of slices.",
        "Always report **effect size + 95% CI** alongside `p-value`.",
      ],
      related: [
        { title: "Probability & Distributions", id: "aiml-math-probability" },
        { title: "Shadow Mode, Canary & A/B Tests", id: "ai-ml-safe-rollouts" },
      ],
    }
  ),

  aimlConcept(
    "aiml-math-optimization",
    "Optimization & Convexity: Gradient Descent, Saddle Points & Softmax Stability",
    "Hard",
    {
      quickAnswer:
        "Training an ML model is **numerical optimization**: minimizing a loss surface `L(θ)` iteratively. **Convex losses** (Linear/Logistic Regression, SVM) guarantee **one single global minimum**. **Deep nets** are non-convex with millions of **saddle points**, requiring tuned learning rates (`η < 2/L`), momentum/AdamW, warmups, and **numerically stable Softmax**.",
      mentalModel:
        "Rolling a marble down a **bowl (convex)** always lands at the exact bottom. Rolling down a **mountain range (non-convex deep net)** risks oscillating across ravines or stalling flat on saddles — **momentum** rolls cleanly through.",
      whyItExists:
        "• Too tiny a learning rate (`η`) wastes GPU dollars moving millimeters.\n• Too large an `η` overshoots the valley and explodes straight to `NaN`!",
      whatItIs:
        "**Core Concepts:**\n• **Convexity:** Any chord between two points lies *above* the curve (`H ⪰ 0`) → every local minimum is the **global minimum**.\n• **Learning-Rate Stability (`L`-smooth):** For quadratic `L(w) = ½ a w²`, GD `w_{t+1} = (1 - ηa) w_t` converges iff **`0 < η < 2/a`** — overshoot oscillates past `η = 1/a` and diverges past `η = 2/a`!\n• **Saddle Points vs Bad Local Minima:** In high dimensions (`10⁶+`), a critical point is exponentially more likely to be a **saddle point** (up in some axes, down in others) than a bad local minimum.\n• **Lagrange Multipliers / KKT:** Turn constrained problems (`min L(w) s.t. ||w||₂ ≤ c`) into unconstrained penalties (`L(w) + λ||w||₂²`) — the exact derivation of L2 regularization and SVM soft margins!",
      internalWorking:
        "$$\\theta_{t+1} = \\theta_t - \\eta \\nabla L(\\theta_t), \\quad \\text{softmax}(z_i) = \\frac{e^{z_i - m}}{\\sum_j e^{z_j - m}}, \\quad m = \\max_j z_j$$\n1. **Why Softmax Subtracts `max(z)`:** `e^{1000}` overflows float32 to `Inf`, producing `Inf / Inf = NaN`! Shifting logits by `-max(z)` is **mathematically identical** and bounds exponents safely to `(-∞, 0]`.\n2. **Learning-Rate Schedules:** **Linear Warmup** prevents early violent Adam updates before variance estimates stabilize; **Cosine Decay** smoothly anneals into flatter, better-generalizing minima.",
      code: `import numpy as np

# Exact GD trajectories on L(w) = (w - 3)^2 -> grad = 2 * (w - 3)
def trace_gd(lr, steps=12, w0=-2.0):
    w, path = w0, [w0]
    for _ in range(steps):
        w = w - lr * 2 * (w - 3.0)
        path.append(round(w, 3))
    return path

print("Slow (lr=0.1):", trace_gd(0.1))   # monotonic, slow creep toward 3.0
print("Fast (lr=0.4):", trace_gd(0.4))   # crisp exponential convergence
print("Boom (lr=1.05):", trace_gd(1.05)) # diverges! |1 - 2.1| = 1.1 > 1`,
      codeExp:
        "For `L(w) = (w - 3)²` (`a = 2`), stability threshold is `η < 1.0`. At `η = 1.05`, errors multiply by `-1.1` every step and explode!",
      comparisonTable: {
        title: "Convex vs Non-Convex Optimization",
        headers: ["Dimension", "Convex (Lin/LogReg, SVM)", "Non-Convex (Deep Nets / LLMs)"],
        rows: [
          ["Global Minimum", "Unique & guaranteed", "No guarantee (many good basins)"],
          ["Main Obstacle", "Conditioning / collinearity", "Saddle points, ravines, scale"],
          ["Init Sensitivity", "Converges from any start", "Sensitive (Xavier/He + warmup)"],
          ["Typical Optimizer", "L-BFGS / Coordinate Descent", "AdamW + Cosine Decay + Clipping"],
        ],
      },
      tradeoffs:
        "Larger batch sizes yield smoother gradients and higher GPU utilization, yet past a critical batch size they reduce implicit SGD noise and require tuned LR scaling (linear / square-root rule) + warmup.",
      usedInProduction:
        "All LLM pre-training, XGBoost second-order Newton splits, PyTorch AdamW cosine schedules, and numerical stability guards.",
      takeaways: [
        "Convex = single bowl (guaranteed global min); Deep nets = saddle-heavy non-convex.",
        "Always shift logits by `max(z)` before `exp()` to kill `NaN` overflows in Softmax.",
        "Pair **warmup + cosine decay + gradient clipping** for reliable Transformer training.",
      ],
      related: [
        { title: "Backpropagation & Optimizers", id: "ai-ml-backprop-optimizers" },
        { title: "Calculus, Gradients & Chain Rule", id: "aiml-math-calculus" },
      ],
    }
  ),

  // =========================================================================
  // PYTHON FOR AI / ML (3 Concepts)
  // =========================================================================
  aimlConcept(
    "aiml-py-numpy",
    "NumPy Internals: ndarray, Strides, Vectorization & Broadcasting",
    "Medium",
    {
      quickAnswer:
        "**NumPy** stores homogeneous typed arrays in **contiguous C/Fortran memory**, executing math loops in compiled **C/BLAS/SIMD** rather than Python bytecode — delivering **30–100× speedups** and compact memory through **zero-copy views, strides, and broadcasting**.",
      mentalModel:
        "A Python `list` is a box of pointers scattered across RAM (each number boxed as a 28-byte `PyObject`). A NumPy `ndarray` is a **tightly packed brick wall of raw floats** that the CPU reads in full SIMD bursts.",
      whyItExists:
        "• Pure Python `for` loops hit interpreter dispatch and type-checking overhead on every element.\n• Vectorizing matrix/feature math drops minutes of preprocessing down to milliseconds.",
      whatItIs:
        "**Key Mechanics:**\n• **`dtype` + Contiguous Memory:** `float32` = 4 B/item vs Python boxed `float` = 28+ B/item (7× smaller RAM!).\n• **Strides & Zero-Copy Views:** `a.T`, slices `a[::2]`, and `reshape()` often only adjust `(shape, strides)` metadata — **zero data copied!** (Watch out: mutating a slice mutates the parent array!)\n• **Broadcasting Rules:** Compare shapes **right-to-left**: dims match if **equal OR one of them is `1`** (`(N, D) - (D,)` expands seamlessly without copying!).",
      internalWorking:
        "1. **Copy vs View Trap:** Basic slicing (`a[1:5]`) returns a **view** (shares memory!); **fancy indexing** (`a[[0, 2, 5]]` or boolean mask `a[a > 0]`) allocates a **new copy**.\n2. **Pairwise Distance Without `O(N²)` Python Loops:** `||a - b||² = ||a||² + ||b||² - 2 a·bᵀ` uses fast BLAS matrix multiply instead of allocating a giant `(N, N, D)` tensor!",
      code: `import numpy as np

# Broadcasting: center every column of (1000, 128) in 1 C-vectorized op
X = np.random.randn(1000, 128).astype(np.float32)
X_centered = X - X.mean(axis=0, keepdims=True)  # (1000,128) - (1,128)

# Pairwise squared Euclidean distances cleanly via BLAS (no 3D OOM!)
sq = np.sum(X ** 2, axis=1, keepdims=True)
dists_sq = np.maximum(sq + sq.T - 2.0 * (X @ X.T), 0.0)

# View vs Copy safety
view = X[:10]          # shares RAM! mutating view mutates X
safe_copy = X[:10].copy()`,
      codeExp:
        "`keepdims=True` prevents silent broadcasting shape bugs (like subtracting row means instead of column means on square matrices!).",
      comparisonTable: {
        title: "Python List vs NumPy ndarray",
        headers: ["Dimension", "Python List", "NumPy ndarray"],
        rows: [
          ["Memory (1M floats)", "~36 MB (boxed pointers)", "~4 MB (`float32` contiguous)"],
          ["Loop Execution", "Interpreted Python bytecode", "Compiled C / SIMD / BLAS"],
          ["Slicing", "Always allocates shallow copy", "Zero-copy strided view"],
          ["Multi-dim Math", "Nested slow loops", "Native broadcasting & `einsum`"],
        ],
      },
      tradeoffs:
        "Broadcasting can silently allocate huge temporary tensors (e.g., `(10000, 1, 512) - (1, 10000, 512)` = 200 GB OOM!). Always check shapes or batch large pairwise ops.",
      usedInProduction:
        "Every tabular preprocessor, image array pipeline, SciPy/scikit-learn core, and custom PyTorch/JAX tensor code.",
      takeaways: [
        "Always use `float32` (not `float64`) for ML unless precision explicitly requires it (2× less RAM).",
        "Use `keepdims=True` on reductions before broadcasting to avoid silent axis mismatches.",
        "Slices are **views**; boolean/fancy indexes are **copies**.",
      ],
      related: [
        { title: "Linear Algebra Foundations", id: "aiml-math-linalg" },
        { title: "Pandas for ML", id: "aiml-py-pandas" },
      ],
    }
  ),

  aimlConcept(
    "aiml-py-pandas",
    "Pandas for ML: DataFrame, Indexing, GroupBy, Joins & Memory Tuning",
    "Easy",
    {
      quickAnswer:
        "**Pandas** is the workhorse for **tabular data wrangling** in Python — combining SQL-like joins/aggregations (`merge`, `groupby`) with labeled time-series alignment. In production ML, mastering **vectorized ops, `.loc` vs `.iloc`, leak-free time joins (`merge_asof`), and memory dtypes** prevents both OOM crashes and subtle data-leakage bugs.",
      mentalModel:
        "Think of a `DataFrame` as an **in-memory columnar table**: each column is backed by a NumPy/Arrow vector, so column-wide math is fast while row-by-row `.iterrows()` throws all speed away.",
      whyItExists:
        "• Raw warehouse exports arrive messy — duplicates, mixed timestamps, nulls, unaligned event tables.\n• Pandas lets you prototype feature joins, cohort checks, and EDA quickly before porting heavy scale to Polars/Spark/SQL.",
      whatItIs:
        "**Core Patterns:**\n• **Selection:** `.loc[row_label, col_name]` (label-based), `.iloc[row_idx, col_idx]` (integer-based). Always assign with `df.loc[mask, 'col'] = val` to avoid `SettingWithCopyWarning`!\n• **Point-in-Time Joins (`merge_asof`):** Joins each order with the *most recent feature snapshot `<= order_time`* — **eliminates future data leakage in time-series ML!**\n• **Aggregations:** `groupby('user_id').agg(...)` and `shift(1).rolling('7D')` (never forget `shift(1)` or you leak the current target row!).\n• **Memory Tuning:** Convert low-cardinality strings to `category`, downcast `int64/float64` to `int32/float32`, or switch to **Polars / PyArrow backend** past ~10M rows.",
      internalWorking:
        "1. **Avoid `.iterrows()` / `.apply(axis=1)`:** Row-wise Python callbacks run 50–200× slower than vectorized expressions (`np.where`, `pd.Series.str`, `.map()`).\n2. **Scaling Threshold:** Pandas comfortably handles datasets fitting in `<= 25%` of RAM (operations copy columns!). Beyond **~5–20 GB**, switch directly to **DuckDB, Polars, or Spark**.",
      code: `import pandas as pd

# 1) Leak-free rolling feature: shift(1) excludes current row's outcome!
df = df.sort_values(["user_id", "event_ts"])
df["prev_7d_spend"] = (
    df.groupby("user_id")["amount"]
      .transform(lambda s: s.shift(1).rolling(window=7, min_periods=1).sum())
)

# 2) Point-in-time feature join (zero future leakage!)
enriched = pd.merge_asof(
    orders.sort_values("order_ts"),
    user_features.sort_values("snap_ts"),
    left_on="order_ts", right_on="snap_ts",
    by="user_id", direction="backward",
)

# 3) Cut string RAM 5-10x on repeated categoricals
df["country"] = df["country"].astype("category")`,
      codeExp:
        "`shift(1)` + `merge_asof(direction='backward')` are the two most important anti-leakage habits in tabular ML.",
      comparisonTable: {
        title: "Pandas vs Polars vs DuckDB vs Spark",
        headers: ["Tool", "Sweet Spot", "Strength"],
        rows: [
          ["Pandas", "< 5 GB in RAM", "Richest ecosystem & sklearn interop"],
          ["Polars", "5–50 GB single machine", "Rust multi-threaded lazy Arrow execution"],
          ["DuckDB", "Local Parquet / SQL OLAP", "Zero-server blazing SQL on disk files"],
          ["Spark / BigQuery", "100 GB – PB distributed", "Cluster-scale feature engineering"],
        ],
      },
      tradeoffs:
        "Pandas mutates memory heavily under chained copies (`~3–5×` dataset size peak RAM). Load strictly needed `usecols`, read **Parquet** (not slow CSV!), and graduate to DuckDB/Polars once scripts exceed a few GB.",
      usedInProduction:
        "Offline EDA, feature prototyping, evaluation slice slicing, data-quality assertions, and model debugging.",
      takeaways: [
        "Always read/write **Parquet** (typed, columnar, compressed) instead of CSV.",
        "Never iterate with `.iterrows()` — vectorize or use `np.where` / `groupby`.",
        "Use `shift(1)` and `merge_asof(..., direction='backward')` to kill future leakage.",
      ],
      related: [
        { title: "Exploratory Data Analysis (EDA)", id: "aiml-ds-eda" },
        { title: "Data Leakage & Cross-Validation", id: "ai-ml-cv-leakage" },
      ],
    }
  ),

  aimlConcept(
    "aiml-py-matplotlib",
    "Matplotlib & Seaborn Diagnostics: Distributions, Correlations & Residual Plots",
    "Easy",
    {
      quickAnswer:
        "Plots catch fatal ML bugs **in 5 seconds** that summary numbers hide completely (like Anscombe's quartet!). Use **Matplotlib** for fine-grained control and **Seaborn** for fast statistical diagnostics — focusing on **histograms/KDEs, boxplots, correlation heatmaps, residual plots, and learning curves**.",
      mentalModel:
        "Summary metrics (`mean`, `R²`) are **blurry thumbnails**; diagnostic plots are **X-rays** that immediately reveal bimodal clusters, impossible sentinel values (`-999`), skew, and heteroscedasticity.",
      whyItExists:
        "• Two datasets with identical mean, variance, and correlation can look wildly different geometrically.\n• Plotting residuals before trusting a regression model instantly reveals non-linear curves or variance blow-ups.",
      whatItIs:
        "**The 5 Must-Plot Charts Before Shipping Any Model:**\n1. **Histogram + Log-Scale:** Reveals heavy tails, zero-inflation, and sentinel spikes (`age = 999` or `0`).\n2. **Boxplot / Violin by Target Class:** Shows feature separation power and outliers visually.\n3. **Correlation Heatmap (Spearman + Pearson):** Flags collinear pairs and **suspiciously high correlation (`>0.95`) with target = Data Leakage!**\n4. **Residual vs Predicted Plot (`y - ŷ` vs `ŷ`):** Random flat cloud = good! Curved pattern = missing non-linearity! Funnel shape = **heteroscedasticity** (try `log(y)`!).\n5. **Calibration / PR / Learning Curves:** Diagnose over/underfitting and probability trustworthiness.",
      internalWorking:
        "Always plot using the **object-oriented Matplotlib API (`fig, ax = plt.subplots(...)`)**, not global `plt.plot(...)` state, so multi-panel dashboards remain clean, reproducible, and export cleanly (`dpi=150`, `bbox_inches='tight'`).",
      code: `import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(1, 3, figsize=(14, 4))
sns.histplot(df["amount"], log_scale=True, ax=axes[0]).set_title("Skewed Target (log)")
sns.heatmap(df[num_cols].corr(method="spearman"), cmap="coolwarm", center=0, ax=axes[1])
axes[2].scatter(y_pred, y_true - y_pred, alpha=0.3, s=12)
axes[2].axhline(0, color="red", linestyle="--")
axes[2].set(xlabel="Predicted", ylabel="Residual (y - ŷ)", title="Residual Check")
fig.tight_layout()`,
      codeExp:
        "A 3-panel diagnostic (distribution + Spearman heatmap + residual cloud) exposes skew, leakage, and missing non-linearity immediately.",
      comparisonTable: {
        title: "Choosing the Right ML Diagnostic Plot",
        headers: ["Question", "Plot Type", "What Red Flag Looks Like"],
        rows: [
          ["Is feature skewed/dirty?", "Histogram / ECDF", "Spike at `0`/`-999`, long power tail"],
          ["Is there target leakage?", "Correlation / Importance", "Feature with `|r| > 0.95` vs target"],
          ["Is linear model misspecified?", "Residuals vs Predicted", "U-curve or funnel spread"],
          ["Are classes separable?", "Box / Violin / UMAP", "Total overlap = weak signal"],
        ],
      },
      tradeoffs:
        "Scatter plots with 500K points turn into unreadable solid blobs — always **downsample (`n=5000`), use `alpha=0.1`, or switch to `hexbin` / 2D density plots**.",
      usedInProduction:
        "EDA notebooks, automated drift-report PNGs, MLflow eval artifacts, and executive launch reviews.",
      takeaways: [
        "Always inspect raw distributions and residuals — never trust single summary averages.",
        "A correlation `>0.95` with the target is usually **leakage**, not genius feature engineering.",
        "Use `fig, ax = plt.subplots()` (OO API) for clean reproducible figures.",
      ],
      related: [
        { title: "Exploratory Data Analysis (EDA)", id: "aiml-ds-eda" },
        { title: "Model Training & Bias-Variance", id: "ai-ml-bias-variance" },
      ],
    }
  ),

  // =========================================================================
  // DATA SCIENCE & EDA (2 Concepts)
  // =========================================================================
  aimlConcept(
    "aiml-ds-eda",
    "Exploratory Data Analysis (EDA): Distributions, Outliers, Correlations & Leakage",
    "Easy",
    {
      quickAnswer:
        "**EDA** is the disciplined detective phase *before* modeling: auditing schema integrity, class balance, missingness patterns, outliers, feature-target relationships, and **time-based train/test drift** so you catch garbage data before wasting GPU cycles.",
      mentalModel:
        "Like a surgeon checking bloodwork and X-rays before making an incision — 80% of winning Kaggle/production ML comes from what you *discover* in EDA, not swapping XGBoost for LightGBM.",
      whyItExists:
        "• Real enterprise data contains duplicate user IDs, silent UTC/IST timezone mismatches, sentinel `-1` values, and sneaky future-leaking columns.\n• Catching those in 1 hour of EDA saves weeks of debugging bad models later.",
      whatItIs:
        "**Systematic 6-Step Production EDA Checklist:**\n1. **Grain & Integrity:** What does 1 row represent? Duplicate keys? Exact train vs prod row counts?\n2. **Target Audit:** Class imbalance (`0.2%` fraud?), zero-inflation, impossible values (`price < 0`), unit changes over time.\n3. **Missingness Audit:** `% null` per column — did a logger break on a specific date (**missingness shift**)?\n4. **Temporal Drift Check:** Plot feature means & null-rates **by week/month** (catches broken ETL migrations!).\n5. **Leakage Hunt:** Any column populated *after* the prediction event (e.g., `refund_reason`, `churn_date`, `updated_at`)?\n6. **Baseline Check:** Compare simple mean/majority rule and shallow tree before complex deep nets.",
      internalWorking:
        "Use **adversarial validation** as a killer senior trick: train a quick classifier to distinguish `train` rows (`0`) from `test/prod` rows (`1`). If AUC > `0.65`, your **train and test distributions shifted** — inspect top feature importances to pinpoint the exact drifting column!",
      code: `# Quick production EDA summary + Adversarial Validation drift check
summary = df.assign(is_null=False).agg(["count", "nunique", lambda s: s.isna().mean()]).T
summary.columns = ["non_null", "unique", "null_frac"]

# Check duplicates at expected entity grain
assert df.duplicated(subset=["order_id"]).sum() == 0, "Duplicate orders found!"

# Check train vs future test shift by inspecting top feature AUC
from sklearn.metrics import roc_auc_score
# auc = roc_auc_score(y_is_test, clf.predict_proba(X_all)[:, 1])  # >0.65 => shift!`,
      codeExp:
        "Entity-grain duplicate checks, null-rate audits, and adversarial validation expose silent bugs before training begins.",
      comparisonTable: {
        title: "Outlier Handling Decisions",
        headers: ["Root Cause", "Correct Action", "Wrong Action"],
        rows: [
          ["Data entry/sensor bug (`age=999`)", "Replace with `NaN` + impute/flag", "Leave in linear model"],
          ["Real extreme value (whale buyer)", "Winsorize/clip or `log1p()` transform", "Delete row (loses signal!)"],
          ["Anomaly/fraud target itself", "Keep! Flag with Isolation Forest", "Filter out before training"],
        ],
      },
      tradeoffs:
        "Don't over-analyze 500 columns manually — automate profiling (`ydata-profiling`, Great Expectations) and spend human curiosity on **top target drivers, entity grain, and time-series shifts**.",
      usedInProduction:
        "Every new ML project kickoff, incident root-cause triage, and automated CI data-quality gates.",
      takeaways: [
        "Always verify **entity grain, duplicates, target units, and missingness over time** first.",
        "Use **Adversarial Validation** (train vs prod classifier) to detect hidden drift immediately.",
        "Never blindly drop real extreme outliers — `log1p()` or robust scalers preserve signal.",
      ],
      related: [
        { title: "Data Cleaning & Leak-Free Pipelines", id: "aiml-ds-cleaning-pipelines" },
        { title: "Data Leakage & Cross-Validation", id: "ai-ml-cv-leakage" },
      ],
    }
  ),

  aimlConcept(
    "aiml-ds-cleaning-pipelines",
    "Data Cleaning & Reproducible ML Pipelines (MCAR/MAR/MNAR & ColumnTransformer)",
    "Medium",
    {
      quickAnswer:
        "Clean production ML wraps **every imputation, scaling, encoding, and outlier rule inside one serialized pipeline** (`fit` strictly on `X_train`, `transform` on `val/test/prod`). Understanding **why** data is missing (**`MCAR`, `MAR`, `MNAR`**) avoids biasing your model with naive mean-fills.",
      mentalModel:
        "Think of a **pipeline as a sealed factory assembly line**: raw logs go into one end during both training and serving — zero hand-edited notebook cells causing train-serving skew.",
      whyItExists:
        "• Manual notebook cleaning creates silent skew when the serving API forgets to apply `log1p()` or uses a different median.\n• Filling `NaN` blindly when missingness carries meaning (e.g., *unfilled income field = higher default risk!*) destroys predictive signal.",
      whatItIs:
        "**Three Missing-Data Mechanisms:**\n1. **MCAR (Missing Completely at Random):** Random sensor glitch — dropping or median-imputing introduces zero bias.\n2. **MAR (Missing at Random):** Missingness depends on *other observed columns* (e.g., younger users skip `job_title`) — use **group/iterative imputation** + indicator flag.\n3. **MNAR (Missing Not at Random):** Missingness depends on the *hidden value itself* (e.g., high earners hide income) — **ALWAYS add `is_missing` binary flag!**\n**Pipeline Golden Rule:** Fit **imputers, scalers, encoders, and TF-IDF** inside CV folds (`Pipeline`), never before splitting!",
      internalWorking:
        "1. Serialize the entire `ColumnTransformer + Estimator` object with exact versions (`joblib` / ONNX / Pydantic input schema).\n2. Handle **unseen production categories gracefully** (`OneHotEncoder(handle_unknown='ignore')` or `'__RARE__'` bucket) so a new city or browser never throws a `500` error.\n3. Add **schema validation contracts** (Pandera / Great Expectations) at pipeline entry to fail fast on broken upstream types.",
      code: `from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import RobustScaler, OneHotEncoder
from sklearn.ensemble import HistGradientBoostingClassifier

num_pipe = Pipeline([
    ("imputer", SimpleImputer(strategy="median", add_indicator=True)),  # keeps MNAR signal!
    ("scaler", RobustScaler()),
])
cat_pipe = Pipeline([
    ("imputer", SimpleImputer(strategy="constant", fill_value="MISSING")),
    ("ohe", OneHotEncoder(handle_unknown="ignore", min_frequency=20)),
])
model = Pipeline([
    ("prep", ColumnTransformer([("num", num_pipe, num_cols), ("cat", cat_pipe, cat_cols)])),
    ("clf", HistGradientBoostingClassifier()),
])`,
      codeExp:
        "`add_indicator=True` preserves MNAR missingness flags, while `handle_unknown='ignore'` + `min_frequency` protect production serving from unseen/rare strings.",
      comparisonTable: {
        title: "Missing Value Strategy Guide",
        headers: ["Mechanism", "Meaning", "Best Fix"],
        rows: [
          ["MCAR", "Pure random drop", "Median/mode impute (or drop if <1%)"],
          ["MAR", "Tied to observed columns", "Group/KNN/Iterative impute + flag"],
          ["MNAR", "Tied to hidden value itself", "Median/sentinel + **mandatory `is_missing` flag**"],
        ],
      },
      tradeoffs:
        "Iterative/KNN imputation improves tabular accuracy slightly, yet is `O(n²)` slow at serving time and adds dependency drift — prefer **median + `add_indicator=True`** unless offline evals prove a real lift.",
      usedInProduction:
        "Every scikit-learn / Spark ML production service, Feast preprocessing DAGs, and fraud/risk scoring APIs.",
      takeaways: [
        "Always wrap preprocessing + model in ONE leak-free `Pipeline` fitted strictly per CV fold.",
        "Use `add_indicator=True` so missingness signal survives imputation.",
        "Use `handle_unknown='ignore'` so new categories never crash production APIs.",
      ],
      related: [
        { title: "Feature Engineering & Scaling", id: "ai-ml-feature-eng" },
        { title: "ML Feature Stores", id: "ai-ml-feature-stores" },
      ],
    }
  ),

  // =========================================================================
  // CLASSICAL ML FOUNDATION — PERCEPTRON & MLP
  // =========================================================================
  aimlConcept(
    "aiml-ml-perceptron",
    "The Perceptron & Multi-Layer Perceptron (MLP)",
    "Easy",
    {
      quickAnswer:
        "A **Perceptron** is the single-neuron ancestor of all deep learning: it computes a weighted sum `z = w·x + b` and outputs a binary threshold (`step(z)`). It can only draw **one straight hyperplane**, so it **fails on XOR** — adding **hidden layers + smooth non-linear activations** yields the **Multi-Layer Perceptron (MLP)**, a universal function approximator.",
      mentalModel:
        "One Perceptron is a **single straight ruler** trying to separate red and blue dots. An MLP bends and combines **dozens of rulers** together to carve any curved decision region.",
      whyItExists:
        "• Understanding *why* one linear unit fails on XOR immediately explains **why every deep neural network MUST have non-linear activations between layers**!\n• Stack 100 linear layers with *no* activation and `W₃(W₂(W₁x)) = W_eff x` collapses right back into 1 single linear ruler!",
      whatItIs:
        "**Core Evolution:**\n1. **Single Perceptron (1958):** `ŷ = sign(w·x + b)`. Update on mistake: `w ← w + η(y - ŷ)x`. Converges iff data is **linearly separable**.\n2. **The XOR Crisis (1969):** `(0,0)→0, (1,1)→0, (0,1)→1, (1,0)→1` has **no straight line** separating 0s from 1s!\n3. **Multi-Layer Perceptron (MLP):** Input → Hidden Layer(s) with non-linear activation (`ReLU`/`GELU`/`SwiGLU`) → Output Layer. Trained via **Backpropagation** (smooth differentiable loss replaces non-differentiable step function!).",
      internalWorking:
        "$$\\mathbf{h} = \\sigma(\\mathbf{W}_1 \\mathbf{x} + \\mathbf{b}_1), \\quad \\hat{\\mathbf{y}} = \\mathbf{W}_2 \\mathbf{h} + \\mathbf{b}_2$$\n**How a 2-Neuron Hidden Layer Solves XOR:**\n• Neuron 1 learns `OR` (`x₁ + x₂ > 0.5`), Neuron 2 learns `NAND` (`x₁ + x₂ < 1.5`).\n• Output neuron combines **`OR AND NAND = XOR`** — linearly separable in the new hidden coordinate space `(h₁, h₂)`!",
      code: `import torch, torch.nn as nn

X = torch.tensor([[0.,0.],[0.,1.],[1.,0.],[1.,1.]])
y = torch.tensor([[0.],[1.],[1.],[0.]])  # XOR: impossible for 1 linear neuron!

mlp = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 1))
opt = torch.optim.Adam(mlp.parameters(), lr=0.05)
loss_fn = nn.BCEWithLogitsLoss()

for _ in range(300):
    opt.zero_grad(); loss_fn(mlp(X), y).backward(); opt.step()
# torch.sigmoid(mlp(X)).round() -> [[0],[1],[1],[0]]`,
      codeExp:
        "One `Linear(2, 1)` cannot solve XOR; adding one `ReLU` hidden layer bends the feature space so the output layer separates it effortlessly.",
      comparisonTable: {
        title: "Single Perceptron vs MLP vs Modern Transformer FFN",
        headers: ["Model", "Decision Boundary", "Training Rule"],
        rows: [
          ["Perceptron", "1 straight hyperplane (no XOR)", "Mistake-driven step update"],
          ["MLP (2+ layers)", "Arbitrary smooth curves", "Backprop + SGD/AdamW"],
          ["Transformer SwiGLU FFN", "Token-wise gated MLP (2/3 of params!)", "AdamW + residual + RMSNorm"],
        ],
      },
      tradeoffs:
        "MLPs remain **weak on raw tabular data vs XGBoost/LightGBM** (hard to capture sharp axis-aligned splits with smooth curves) and **lack spatial/sequence inductive bias** compared to CNNs and Transformers — yet they still form **~66% of every Transformer's parameters** inside its FFN blocks!",
      usedInProduction:
        "Classification heads, Two-Tower recommender towers, tabular deep nets, and every Transformer's FFN sub-layer.",
      takeaways: [
        "Linear layers without non-linearity collapse into a single matrix (`W₃W₂W₁ = W`).",
        "XOR proved hidden layers + non-linear activations are essential for non-linear boundaries.",
        "Transformers still rely heavily on MLPs — ~2/3 of LLM weights live inside FFN layers.",
      ],
      related: [
        { title: "Activation Functions (ReLU, GELU, SwiGLU)", id: "ai-ml-neural-networks-1" },
        { title: "Backpropagation & Optimizers", id: "ai-ml-backprop-optimizers" },
      ],
    }
  ),
];
