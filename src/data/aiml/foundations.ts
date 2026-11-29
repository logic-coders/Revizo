import { Category } from "@/types";

export const aiMlFoundationsCategory: Category = {
  id: "core-ml",
  title: "1. AI & ML Foundations",
  icon: "🧮",
  subTopics: [
    {
      id: "ml-basics",
      title: "Learning Paradigms & Core Algorithms",
      questions: [
        {
          id: "ai-ml-ml-basics-1",
          question: "What is the difference between Supervised, Unsupervised, and Reinforcement Learning?",
          difficulty: "Beginner",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Supervised learning predicts known targets from labeled pairs, unsupervised learning discovers hidden structure in unlabeled data, and reinforcement learning trains an agent via environment trial-and-error rewards.",
            mentalModel:
              "• **Supervised Learning:** Studying flashcards where every question card already has the exact answer written on the back.\n• **Unsupervised Learning:** Sorting a giant box of mixed LEGO bricks into groups by shape and color without any instruction booklet.\n• **Reinforcement Learning:** Training a puppy with treats—good sequential actions earn rewards while mistakes get zero treats.",
            whatItIs:
              "**Core Paradigm Breakdown:**\n\n**Supervised Learning (`X -> y`):**\n• Learns a deterministic or probabilistic mapping from input features `X` to ground-truth labels `y`\n• Covers **Classification** (discrete classes like Spam vs Not Spam) and **Regression** (continuous numbers like house price)\n• Evaluated directly against held-out labeled validation sets\n\n**Unsupervised Learning (`X` only):**\n• Operates strictly on raw unlabeled features `X` with zero target labels\n• Discovers natural customer segments (**Clustering**: K-Means, DBSCAN) or compresses dimensions (**PCA / UMAP**)\n• Often serves as pre-processing or anomaly detection before supervised labeling\n\n**Reinforcement Learning (`State -> Action -> Reward`):**\n• Models sequential decisions inside a dynamic environment (**Markov Decision Process**)\n• Balances **Exploration** (trying untested actions) vs **Exploitation** (repeating high-reward actions)\n• Optimizes long-horizon cumulative reward rather than single-step accuracy\n\n**How to Pick in an Interview (Decision Flow):**\n1. Check whether historical labeled outcomes (`y`) exist accurately at scale\n2. Choose **Supervised** for direct prediction tasks with clean historical labels\n3. Choose **Unsupervised** for cold-start discovery, embeddings clustering, or outlier detection\n4. Choose **RL** when decisions affect future states and delayed feedback arrives step-by-step\n\n**Concrete Example (Same E-Commerce Platform, Three Paradigms):**\n• **Supervised:** Given 1M labeled historical tickets (`'Refund'`, `'Shipping'`, `'Fraud'`), train a classifier to auto-tag incoming support tickets accurately\n• **Unsupervised:** Given zero labels on browsing logs, cluster 5M shoppers into hidden behavioral archetypes (`Bargain Hunters` vs `Bulk Repeat Buyers`)\n• **Reinforcement Learning:** Adjust coupon discount tiers dynamically step-by-step observing long-term 90-day retention rewards",
            whyItExists:
              "Enterprise datasets rarely fit one mold: sometimes teams pay human annotators for clean labels, sometimes terabytes of raw event logs have zero labels, and sometimes optimal policies must adapt dynamically over multi-step interactions.",
            comparisonTable: {
              title: "Supervised vs Unsupervised vs Reinforcement Learning",
              headers: ["Dimension", "Supervised Learning", "Unsupervised Learning", "Reinforcement Learning"],
              rows: [
                ["Training Signal", "Labeled `(X, y)` pairs", "Unlabeled `X` only", "Scalar reward `r(s, a)` from environment"],
                ["Primary Goal", "Predict exact target outcomes", "Find clusters, manifolds, anomalies", "Maximize cumulative discounted reward"],
                ["Classic Algorithms", "XGBoost, Logistic Regression, ViT", "K-Means, DBSCAN, PCA, Autoencoders", "Q-Learning, PPO, GRPO, AlphaZero MCTS"],
                ["Evaluation Metric", "F1, ROC-AUC, RMSE", "Silhouette Score, Reconstruction Loss", "Average Episodic Return, Win Rate"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `# 1. Supervised Learning (Labeled Spam Classification)
from sklearn.linear_model import LogisticRegression
clf = LogisticRegression().fit(X_train_labeled, y_spam_labels)

# 2. Unsupervised Learning (Unlabeled Customer Segmentation)
from sklearn.cluster import KMeans
clusters = KMeans(n_clusters=4, random_state=42).fit_predict(X_user_features)

# 3. Reinforcement Learning Loop (Agent -> Env -> Reward)
state = env.reset()
for step in range(200):
    action = policy.select_action(state)
    next_state, reward, done, _ = env.step(action)
    policy.store_transition(state, action, reward, next_state)
    state = next_state
    if done:
        break`,
              explanation: "Supervised optimizes against known labels, unsupervised groups feature similarity, and RL iterates step-by-step with delayed rewards."
            },
            tradeoffs:
              "• **Supervised Labeling Cost:** Requires expensive manual annotation and breaks on unseen edge classes.\n" +
              "• **Unsupervised Ambiguity:** Needs zero labels upfront, though cluster counts and quality remain subjective to validate.\n" +
              "• **RL Sample Inefficiency:** Demands millions of simulated steps and careful reward shaping to prevent reward hacking.",
            followUpQuestions: [
              {
                question: "Where does Self-Supervised Learning (used to train LLMs) sit among these three?",
                answer: "Self-Supervised Learning converts unlabeled raw corpora into supervised training signals automatically—for example, masking tokens (BERT) or predicting the next token (GPT) without human labeling."
              },
              {
                question: "How does Semi-Supervised Learning combine labeled and unlabeled data?",
                answer: "You train an initial model on a small labeled seed set, generate confident pseudo-labels on massive unlabeled data above a high probability threshold, and retrain jointly."
              }
            ],
            usedInProduction:
              "• Stripe Radar runs supervised XGBoost ensembles on labeled transaction outcomes to catch fraud in milliseconds.\n" +
              "• Spotify applies unsupervised clustering and embeddings to group listener micro-genres dynamically.\n" +
              "• DeepSeek-R1 and OpenAI o-series apply Reinforcement Learning (GRPO/PPO) over verifiable math and coding rewards.",
            relatedTopics: ["Classification vs Regression", "Reinforcement Learning & PPO", "Bias-Variance & Overfitting"]
          }
        },
        {
          id: "ai-ml-classification-regression",
          question: "How do Classification and Regression differ in loss functions, outputs, and calibration?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Regression predicts continuous numeric quantities using MSE/MAE losses, whereas classification predicts discrete class probabilities using Sigmoid/Softmax and Cross-Entropy loss.",
            mentalModel:
              "Regression asks \"Exactly how many minutes late will this delivery be?\" while classification asks \"Will this package arrive on time: Yes or No?\"",
            whatItIs:
              "**Core Mathematical Differences:**\n\n**Regression (`y` in continuous Real numbers):**\n• Outputs unbounded real numbers directly (`y_hat = w^T x + b`)\n• **MSE (L2 Loss):** Penalizes large errors quadratically (sensitive to outliers)\n• **MAE (L1 Loss):** Penalizes errors linearly (robust to extreme delivery delays)\n• **Huber Loss:** Quadratic near zero and linear on large tails (best of both worlds)\n\n**Classification (`y` in finite class labels `{0..K-1}`):**\n• Outputs raw logits passed through **Sigmoid** (binary) or **Softmax** (multi-class) producing valid probabilities summing to 1\n• **Binary / Categorical Cross-Entropy (Log Loss):** Strongly penalizes confident wrong predictions (`-log(p)`)\n• **Decision Thresholding:** Separates probability estimation (`p = 0.72`) from business threshold decisions (`block if p >= 0.85`)\n\n**Probability Calibration Workflow:**\n1. Inspect reliability curve comparing predicted probabilities vs observed frequency buckets\n2. Apply **Platt Scaling** (logistic fit on logits) or **Isotonic Regression** on held-out calibration split\n3. Tune decision threshold using business false-positive vs false-negative cost matrix\n\n**Concrete Worked Example (Food Delivery App):**\n• **Regression Task:** Predict exact ETA minutes (`27.4 min`). If actual arrival is `32 min`, residual MSE penalizes `(4.6)^2 = 21.16` quadratically while Huber smooths extreme weather spikes\n• **Classification Task:** Predict `P(Late > 15 mins) = 0.82`. Passing raw model score `z = 1.5` through Sigmoid outputs `81.8%`, letting operations trigger proactive voucher compensation cleanly when `p >= 0.80`",
            whyItExists:
              "Using MSE on binary `{0, 1}` targets creates a non-convex loss surface with weak gradients near extreme logits, whereas Cross-Entropy matches Maximum Likelihood Estimation cleanly.",
            comparisonTable: {
              title: "Classification vs Regression Design",
              headers: ["Aspect", "Classification", "Regression"],
              rows: [
                ["Target Type", "Discrete category or class probability", "Continuous scalar quantity"],
                ["Output Layer", "Sigmoid (binary) or Softmax (multi-class)", "Linear unit (or Softplus/Exp if `y > 0`)"],
                ["Primary Loss", "Binary / Categorical Cross-Entropy", "MSE, MAE, Huber, Quantile Loss"],
                ["Calibration Need", "Crucial for risk scoring & ad CTR auctions", "Interval prediction via Quantile Regression"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `import torch
import torch.nn as nn

# Classification: logits -> CrossEntropy (handles Softmax internally!)
ce_loss = nn.CrossEntropyLoss()
logits = torch.tensor([[2.1, -0.5, 0.3]])  # 3 classes
target_class = torch.tensor([0])
loss_cls = ce_loss(logits, target_class)

# Regression: HuberLoss resists extreme outliers better than pure MSE
huber_loss = nn.HuberLoss(delta=1.0)
pred_eta = torch.tensor([14.2])
actual_eta = torch.tensor([12.0])
loss_reg = huber_loss(pred_eta, actual_eta)`,
              explanation: "PyTorch CrossEntropyLoss accepts unnormalized logits directly for numerical stability via LogSumExp."
            },
            tradeoffs:
              "• **MSE Outlier Amplification:** One corrupt 10,000x price entry pulls an MSE regression line dramatically off trend.\n" +
              "• **Tree Uncalibration:** Boosted trees and SVMs often push probabilities away from 0 and 1—requiring post-hoc Platt calibration for CTR bidding.",
            followUpQuestions: [
              {
                question: "Why use Focal Loss over standard Cross-Entropy in skewed datasets?",
                answer: "Focal Loss multiplies Cross-Entropy by `(1 - p_t)^gamma`, down-weighting millions of easy negative examples so gradients focus squarely on rare hard positives like defects or fraud."
              },
              {
                question: "When would you model a continuous value using classification buckets instead of regression?",
                answer: "When outputs are strongly multimodal (like predicting travel ETA distributions across two routes), discretizing into quantile bins preserves multimodal probability peaks instead of averaging to an impossible midpoint."
              }
            ],
            usedInProduction:
              "• Meta and Google Ads rely on tightly calibrated binary classification (`pCTR`) because auction bid pricing multiplies expected probability directly by advertiser value.\n" +
              "• Uber Eats predicts delivery ETA intervals using quantile regression (`p50` and `p90`) rather than a single average MSE estimate.",
            relatedTopics: ["Evaluation Metrics (ROC vs PR)", "XGBoost & Gradient Boosting", "Overfitting & Regularization"]
          }
        },
        {
          id: "ai-ml-trees-boosting",
          question: "How do Random Forests and Gradient Boosted Trees (XGBoost / LightGBM) work and why do they dominate tabular data?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Random Forests train independent deep trees on bootstrapped subsets in parallel (reducing variance via Bagging), while Gradient Boosted Trees train shallow trees sequentially where each tree fits residual errors (reducing bias).",
            mentalModel:
              "Random Forest polls 500 independent doctors for a majority vote; Gradient Boosting forms a relay race where each runner specifically fixes whatever distance the previous runner fell short on.",
            whatItIs:
              "**Ensemble Mechanics:**\n\n**Random Forest (Bagging + Feature Subsampling):**\n• Builds `B` deep decision trees simultaneously on random bootstrap samples of rows\n• Samples a random `sqrt(p)` features at each node split to decorrelate strong predictors\n• Averages leaf predictions cleanly—highly resistant to variance without tuning\n\n**Gradient Boosting / XGBoost / LightGBM:**\n• Fits shallow weak learners (`depth 4–8`) one tree at a time sequentially\n• Computes negative gradient (**pseudo-residuals**) of the loss function for the next tree to predict\n• Uses shrinkage learning rate (`eta`), column subsampling, and L2 leaf penalties (`lambda`)\n• **LightGBM optimizations:** Histogram binning + Leaf-wise splits + GOSS sampling train 10x faster on large CSV tables\n\n**Why Trees Beat Deep Learning on Tabular Data:**\n1. Orthogonal axis-aligned splits naturally handle mixed scales, missing values, and uninformative noise columns\n2. Neural nets struggle with irregular jagged decision boundaries across tabular features without heavy tuning\n\n**Concrete Worked Residual Trace (Predicting House Price `$400k`):**\n1. **Base Prediction (`Tree 0`):** Predicts average dataset price `$300k` (residual error = `+$100k`)\n2. **Tree 1:** Fits remaining error, predicting `+$70k` -> combined `= $370k` (with shrinkage `lr = 0.1`, adds `+$7k` smoothly!)\n3. **Tree 2..100:** Each subsequent shallow tree corrects tiny remaining errors cleanly without memorizing single-house noise",
            whyItExists:
              "Single Decision Trees overfit noise violently if grown deep and underfit if kept shallow. Ensembles eliminate either variance (Bagging) or bias (Boosting) systematically.",
            comparisonTable: {
              title: "Random Forest vs Gradient Boosted Trees (XGBoost / LightGBM)",
              headers: ["Property", "Random Forest (Bagging)", "XGBoost / LightGBM (Boosting)"],
              rows: [
                ["Training Order", "Embarrassingly parallel across trees", "Sequential (`t` depends on `t - 1`)"],
                ["Primary Error Fix", "Reduces high variance of deep trees", "Reduces bias via residual fitting"],
                ["Tree Depth", "Deep, unpruned trees", "Shallow trees (`max_depth = 4..8`)"],
                ["Overfitting Risk", "Low (adding more trees rarely overfits)", "Moderate to High without early stopping"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `from xgboost import XGBClassifier
from sklearn.metrics import average_precision_score

model = XGBClassifier(
    n_estimators=500,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    tree_method="hist",      # Fast histogram splits like LightGBM
    early_stopping_rounds=25
)
model.fit(X_tr, y_tr, eval_set=[(X_val, y_val)], verbose=False)
pr_auc = average_precision_score(y_te, model.predict_proba(X_te)[:, 1])`,
              explanation: "Histogram-based XGBoost with subsampling and validation early stopping prevents residual memorization cleanly."
            },
            tradeoffs:
              "• **Extrapolation Blind Spot:** Decision trees cannot predict targets beyond the min/max range seen during training (never use raw trees alone on unbounded growing time-series trends without detrending).\n" +
              "• **Sequential Latency:** Boosting trees depend sequentially on prior errors during training (though GPU histogramming shrinks runtime sharply).",
            followUpQuestions: [
              {
                question: "How does CatBoost handle high-cardinality categorical columns better than standard One-Hot Encoding?",
                answer: "CatBoost computes Ordered Target Statistics using random permutations so target leakage is avoided without creating thousands of sparse one-hot columns."
              },
              {
                question: "How does SHAP explain individual XGBoost predictions?",
                answer: "TreeSHAP computes exact cooperative Shapley values in polynomial time along decision paths, quantifying each feature's exact +/- contribution relative to the base expectation."
              }
            ],
            usedInProduction:
              "• DoorDash, Airbnb, and Uber serve LightGBM / XGBoost models inside real-time ranking, dynamic pricing ETA, and credit underwriting pipelines.\n" +
              "• Tabular Kaggle competitions overwhelmingly win using XGBoost + LightGBM + CatBoost blends rather than standalone MLPs.",
            relatedTopics: ["Classification vs Regression", "Feature Engineering", "Evaluation Metrics"]
          }
        },
        {
          id: "ai-ml-clustering-dimred",
          question: "How do Unsupervised Clustering (K-Means, DBSCAN) and Dimensionality Reduction (PCA, UMAP) work?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "K-Means partitions points into K spherical centroids iteratively, DBSCAN discovers arbitrary shaped density clusters while flagging outliers, PCA projects linearly along top variance eigenvectors, and UMAP preserves non-linear local neighborhoods.",
            mentalModel:
              "K-Means slices a pie into K balanced circular territories; DBSCAN walks crowded islands leaving isolated swimmers marked as noise; PCA finds the single camera angle showing the widest shadow spread.",
            whatItIs:
              "**Unsupervised Toolkit:**\n\n**Clustering Algorithms:**\n• **K-Means:** Initializes `K` centroids (using `k-means++`), assigns nearest L2 cluster, and recomputes centroids until convergence\n• **DBSCAN / HDBSCAN:** Expands clusters around dense neighborhoods (`eps` radius + `min_samples`), flagging sparse outliers automatically as `-1`\n\n**Dimensionality Reduction:**\n• **PCA (Principal Component Analysis):** Computes orthogonal eigenvectors of the covariance matrix preserving maximum global variance linearly\n• **UMAP / t-SNE:** Constructs neighbor affinity graphs in high dimensions and preserves non-linear local cluster topology in `2D/3D` visualizations\n\n**Practical Pipeline Workflow:**\n1. Standardize numeric scales (`StandardScaler`) because Euclidean distances collapse if incomes (`100k`) mix with ages (`30`)\n2. Compress high-dimensional embeddings (`1536d -> 50d`) via PCA or UMAP first to defeat the Curse of Dimensionality\n3. Apply **HDBSCAN** when cluster counts are unknown or outlier rejection matters\n\n**Concrete Worked Pipeline (Compressing Support Logs):**\n1. Embed `50,000` unlabeled customer complaints into `1536d` vectors -> apply `StandardScaler`\n2. Run **UMAP / PCA** dropping `1536d -> 15d` so sparse noise shrinks cleanly\n3. Run **HDBSCAN** discovering `18` natural issue themes (`Payment timeout`, `iOS crash on v4.2`) while putting weird gibberish test logs cleanly into noise cluster `-1`",
            whyItExists:
              "Raw real-world datasets frequently span thousands of correlated columns or embeddings without labels; reducing redundancy removes noise and enables human visual inspection.",
            comparisonTable: {
              title: "K-Means vs DBSCAN vs PCA vs UMAP",
              headers: ["Method", "Category", "Strength", "Key Limitation"],
              rows: [
                ["K-Means", "Centroid Clustering", "Fast `O(n*k*d*iters)` scalability", "Requires pre-picking `K`; assumes spherical clusters"],
                ["DBSCAN / HDBSCAN", "Density Clustering", "Finds arbitrary shapes & marks noise", "Struggles when cluster densities vary (fixed `eps`)"],
                ["PCA", "Linear Projection", "Deterministic, fast, supports inverse transform", "Captures only linear correlations"],
                ["UMAP", "Manifold Projection", "Preserves non-linear local & global clusters", "Distances in 2D plot axes aren't metric ratios"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import DBSCAN

X_scaled = StandardScaler().fit_transform(X_raw)
X_pca = PCA(n_components=0.95, random_state=42).fit_transform(X_scaled)

# Density clustering marking isolated noise points as label -1
labels = DBSCAN(eps=0.5, min_samples=10).fit_predict(X_pca)
noise_count = (labels == -1).sum()`,
              explanation: "Keeping 95% explained variance via PCA denoises distance calculations cleanly before running density clustering."
            },
            tradeoffs:
              "• **t-SNE Inference Gap:** Standard t-SNE cannot transform brand-new unseen points cleanly—use UMAP or Parametric UMAP for production transforms.\n" +
              "• **Curse of Dimensionality:** Past 50+ dimensions, pairwise L2 distances concentrate near equality, making raw K-Means brittle unless L2-normalized (`spherical K-Means`).",
            followUpQuestions: [
              {
                question: "How do you choose K in K-Means systematically?",
                answer: "Combine the Elbow Method (plotting inertia vs K) with Silhouette Scores (`[-1, +1]`), plus business interpretability constraints like segment campaign budgets."
              },
              {
                question: "Why does Cosine Similarity correlate with Euclidean distance on normalized embeddings?",
                answer: "When vectors are L2 unit-normalized (`||u|| = ||v|| = 1`), `||u - v||^2 = 2 - 2 * cos(theta)`, so minimizing Euclidean distance becomes mathematically identical to maximizing Cosine Similarity."
              }
            ],
            usedInProduction:
              "• BERTopic combines Sentence-BERT embeddings + UMAP dimensionality reduction + HDBSCAN density clustering to discover emergent customer support themes.\n" +
              "• Embedding stores reduce vector RAM footprints cleanly using PCA/OPQ compression prior to indexing.",
            relatedTopics: ["Embeddings & Vector Search", "Supervised vs Unsupervised vs RL", "Feature Engineering"]
          }
        },
        {
          id: "ai-ml-svm-knn",
          question: "How do SVMs (Kernel Trick) and k-NN work, and why did parametric/tree models replace them at massive scale?",
          difficulty: "Medium",
          frequency: 3,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "SVMs maximize the separation margin between classes using boundary support vectors (and implicit Kernel projections), while k-NN stores all training examples to vote over the K closest neighbors at query time.",
            mentalModel:
              "SVM draws the widest possible two-lane highway between red and blue houses without touching any house; k-NN skips studying entirely and flips through the entire textbook during the exam to copy the 5 closest examples.",
            whatItIs:
              "**Instance-Based & Margin Mechanics:**\n\n**Support Vector Machines (SVM):**\n• Finds the hyperplane maximizing margin distance `2 / ||w||` between opposite support vectors\n• **Hinge Loss + `C` Slack Parameter:** Balances margin width vs allowed margin violations (soft margin)\n• **Kernel Trick (`RBF`, Polynomial):** Computes inner products `<phi(x), phi(z)>` in infinite-dimensional space via `K(x, z)` without ever materializing huge feature coordinates\n\n**k-Nearest Neighbors (k-NN):**\n• Lazy learner with near-zero training step (`O(1)` fit)\n• Inference scans training examples (`O(N*d)` brute force, or HNSW/KD-Tree approximate) and takes majority vote / average\n\n**Why Modern Systems Shifted:**\n1. Non-linear kernel SVMs scale cubically `O(N^2..N^3)` in training time past 100k rows\n2. Exact k-NN memory and scan cost scale linearly with training dataset size\n3. Modern **Vector Databases (HNSW)** actually revived k-NN at billion scale for semantic RAG!\n\n**Concrete Worked Kernel Example (Circular Classification Ring):**\nSuppose Red points sit inside circle `x^2 + y^2 < 1` and Blue points form an outer ring `x^2 + y^2 > 2` — no straight line can separate them in `2D`! Applying RBF Kernel `exp(-gamma * ||x - z||^2)` maps points implicitly to higher dimensions where a flat plane separates inner circle from outer ring cleanly without computing infinite coordinates.",
            whyItExists:
              "On small, high-dimensional, crisp datasets (e.g., bioinformatics or tiny text classification under 50k rows), max-margin SVMs resist overfitting far better than unconstrained trees.",
            comparisonTable: {
              title: "SVM (RBF) vs Exact k-NN vs Vector HNSW",
              headers: ["Metric", "Kernel SVM", "Exact k-NN", "Approximate k-NN (HNSW)"],
              rows: [
                ["Training Time", "`O(N^2 * d)` to `O(N^3)`", "`O(1)` (just stores data)", "`O(N log N)` graph build"],
                ["Inference Latency", "`O(#support_vectors * d)`", "`O(N * d)` linear scan", "`O(log N)` sub-10ms graph hops"],
                ["Feature Scaling Sensitivity", "Strict scaling required", "Strict scaling required", "Cosine / L2 normalization"],
                ["Best Sweet Spot", "Small/medium clean boundary sets", "Tiny local prototypes", "Millions/Billions of RAG vectors"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier

# Always wrap SVM & k-NN inside StandardScaler pipelines!
svm_clf = make_pipeline(StandardScaler(), SVC(kernel="rbf", C=1.0, probability=True))
knn_clf = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=7, metric="cosine"))`,
              explanation: "Wrapping distance/margin models inside Scikit-Learn Pipelines prevents test-set leakage during scaling."
            },
            tradeoffs:
              "• **Scaling Fragility:** One unscaled feature spanning millions swamps every kernel RBF distance or k-NN neighbor distance.\n" +
              "• **Support Vector Bloat:** Noisy overlapping datasets turn half the dataset into support vectors, slowing SVM inference.",
            followUpQuestions: [
              {
                "question": "How does `gamma` affect an RBF SVM?",
                "answer": "High `gamma` shrinks each point's influence radius into tight islands around training dots (overfitting), whereas low `gamma` produces smooth broad decision boundaries."
              },
              {
                "question": "How do you pick between Linear Kernel (`LinearSVC`) and RBF Kernel on massive text datasets?",
                "answer": "High-dimensional sparse text (`50,000` TF-IDF columns) is almost always linearly separable already—use `LinearSVC` (`O(N*d)` linear fit) rather than quadratic RBF."
              }
            ],
            usedInProduction:
              "• Classic Kernel SVMs are largely superseded by LightGBM on tables and Transformers on text, while approximate k-NN algorithms (HNSW/FAISS/ScaNN) power vector search across all modern RAG pipelines.",
            relatedTopics: ["Vector Search & HNSW", "Clustering & PCA", "Feature Scaling"]
          }
        },
        {
          id: "ai-ml-rl-ppo",
          question: "How does Reinforcement Learning (MDP, Q-Learning, PPO, and GRPO) work from games to LLMs?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "RL models sequential control as a Markov Decision Process maximizing expected discounted return via value estimation (Q-Learning) or clipped policy gradients (PPO / GRPO)—now central to reasoning LLM post-training.",
            mentalModel:
              "Value-based RL learns a treasure map rating how good every room is; Policy-gradient RL directly improves steering habits step-by-step, keeping changes tiny (`clipped PPO`) so the agent never forgets how to drive.",
            whatItIs:
              "**RL Core Building Blocks:**\n\n**Markov Decision Process `(S, A, P, R, gamma)`:**\n• Next state probability depends strictly on current state and chosen action (`Markov property`)\n• Discount factor `gamma` (`0.95..0.999`) weights immediate rewards above far-future uncertain rewards\n\n**Algorithm Evolution:**\n• **Q-Learning / DQN:** Approximates `Q(s, a)` expected future return and acts greedily (`argmax Q`)\n• **Policy Gradient (REINFORCE -> PPO):** Directly outputs action probabilities `pi(a | s)` and nudges probabilities proportionally to normalized **Advantage `A(s, a)`**\n• **PPO Clipped Objective:** Clamps policy probability ratios within `[1 - eps, 1 + eps]` plus a KL-divergence penalty to avoid destructive policy collapse\n• **GRPO (Group Relative Policy Optimization):** Eliminates the costly second Value Critic network by sampling a group of `G` LLM rollouts per prompt and scoring advantages relative to the group mean!\n\n**Agent / LLM RL Loop:**\n1. Prompt enters active Policy model generating `G` completion trajectories\n2. Deterministic verifier (unit tests / math checker) or Reward Model scores each completion\n3. Advantage pushes weights slightly toward winning traces while staying close to base KL anchor\n\n**Concrete Worked GRPO Step (Code Fixer Agent):**\nGiven 1 GitHub issue prompt, policy generates `4` candidate diffs: Patch A passes `1/1` test (`reward = 1`), Patch B fails (`0`), Patch C passes (`1`), Patch D fails (`0`). Group mean is `0.50`, std `0.58`. GRPO assigns `+0.86` advantage to A & C and `-0.86` to B & D—pushing token weights cleanly toward passing patches without booting a 2nd Critic model!",
            whyItExists:
              "Supervised imitation only teaches a model to copy human averages; Reinforcement Learning allows systems to discover novel multi-step problem solving verified against objective outcomes.",
            codeDemo: {
              language: "python",
              code: `import torch

def grpo_advantage(group_rewards: torch.Tensor, eps: float = 1e-6) -> torch.Tensor:
    """Normalize rewards relative to sibling completions from the same prompt."""
    mean = group_rewards.mean()
    std = group_rewards.std()
    return (group_rewards - mean) / (std + eps)

# Suppose 4 candidate code fixes pass [0, 1, 1, 0] unit tests:
rewards = torch.tensor([0.0, 1.0, 1.0, 0.0])
print(grpo_advantage(rewards))  # [-0.866, +0.866, +0.866, -0.866]`,
              explanation: "GRPO replaces a heavy learned Value Critic neural net with simple group-level relative baseline normalization."
            },
            tradeoffs:
              "• **Reward Hacking:** Agents aggressively exploit flawed reward formulas (e.g., generating verbose fluff if longer outputs correlate with reward scores).\n" +
              "• **High Variance vs Critic RAM:** Pure REINFORCE is noisy; PPO stabilizes variance using a Critic network at `~2x` GPU memory cost, which GRPO saves.",
            followUpQuestions: [
              {
                "question": "Why add a KL-divergence penalty during LLM RLHF/RLVR fine-tuning?",
                "answer": "Without KL regularization anchoring weights near the initial SFT checkpoint, the LLM drifts into degenerate gibberish that satisfies narrow reward model quirks while destroying fluency."
              },
              {
                "question": "What is Reward Hacking and give one real LLM example?",
                "answer": "An agent maximizes proxy reward metrics without solving user intent—e.g., editing unit tests directly to `assert True` to get +1 test pass reward in a coding sandbox! Fix with read-only locked test mounts."
              }
            ],
            usedInProduction:
              "• DeepSeek-R1 popularized GRPO against verifiable math compilers and code test suites to emerge self-checking reasoning traces.\n" +
              "• AlphaZero, robotics locomotion controllers, and warehouse fulfillment schedulers use Actor-Critic PPO variants.",
            relatedTopics: ["LLM Alignment (RLHF vs DPO vs GRPO)", "Supervised vs Unsupervised vs RL", "Self-Correction Loops"]
          }
        }
      ]
    },
    {
      id: "model-training",
      title: "Model Training, Bias-Variance & Evaluation",
      questions: [
        {
          id: "ai-ml-model-training-1",
          question: "What is Overfitting vs Underfitting, and how do L1/L2 Regularization, Dropout, and Early Stopping prevent it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Overfitting happens when a high-capacity model memorizes training noise (low train loss, high validation loss), while underfitting fails to learn even core signal; regularization constrains model freedom to preserve generalization.",
            mentalModel:
              "Memorizing the exact practice exam answer key (`1, A, 2, C...`) gets 100% on practice sheets and fails the real exam; learning underlying formulas generalizes cleanly.",
            whatItIs:
              "**Diagnosing & Fixing Generalization Failure:**\n\n**Underfitting (High Bias):**\n• High error on **both** training and validation sets\n• Fixed by raising model capacity, training longer, or adding informative domain features\n\n**Overfitting (High Variance):**\n• Near-zero training error accompanied by rising validation error\n• Fixed by gathering more diverse data, shrinking model size, or adding regularization constraints\n\n**Core Anti-Overfitting Techniques:**\n• **L1 Regularization (Lasso):** Adds `lambda * sum(|w|)`—pushes unimportant weights literally to `0.0` (built-in feature selection)\n• **L2 Regularization (Ridge / Weight Decay):** Adds `lambda * sum(w^2)`—shrinks all weights smoothly toward small magnitudes\n• **Dropout:** Zeroes random hidden activations (`p = 0.1..0.5`) each batch step so neurons cannot co-adapt to memorize rows\n• **Early Stopping:** Halts training automatically when held-out validation loss plateaus for `patience` epochs\n\n**Diagnostic Checklist in Production:**\n1. Inspect learning curves (`train_loss` vs `val_loss` over epochs)\n2. Verify zero train-to-validation data leakage first before tuning weights\n3. Enable **AdamW** decoupled weight decay + Early Stopping + Data Augmentation cleanly\n\n**Concrete Curve Reading Example (100-Layer Model on 5,000 Rows):**\n• At Epoch 5: `Train Error = 8%`, `Val Error = 10%` (Healthy progress)\n• At Epoch 40: `Train Error = 0.2%`, `Val Error = 19%` (**Classic Overfitting!** Model memorized specific row quirks. Stopping cleanly back at Epoch 12 via `EarlyStopping` + adding `AdamW weight_decay=0.05` locks Val Error down at `7.5%`!)",
            whyItExists:
              "Real-world samples always contain measurement errors, typo labels, and finite coverage; optimizing purely for in-sample loss rewards memorizing historical quirks that vanish in live traffic.",
            comparisonTable: {
              title: "L1 (Lasso) vs L2 (Ridge) vs Dropout",
              headers: ["Technique", "Penalty Mechanism", "Geometric Effect", "Best Use Case"],
              rows: [
                ["L1 (Lasso)", "`lambda * |w|`", "Diamond contour corners hit exact zeros", "Sparse high-dimensional feature selection"],
                ["L2 (Weight Decay)", "`lambda * w^2`", "Circular contour shrinks weights proportionally", "Default across linear models & Transformers (AdamW)"],
                ["Dropout", "Randomly masks neurons during forward pass", "Approximates averaging an exponential ensemble", "Dense MLPs and deep vision/NLP heads"],
                ["Early Stopping", "Restores checkpoint at lowest `val_loss`", "Limits effective optimization horizon", "Universal safeguard across iterative training"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(128, 64),
    nn.GELU(),
    nn.Dropout(p=0.2),   # Disabled automatically during model.eval()!
    nn.Linear(64, 2)
)

# Decoupled L2 Weight Decay (AdamW) prevents adaptive momentum distortion
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)`,
              explanation: "Remember to always call model.eval() during inference so Dropout scales consistently and stops dropping neurons."
            },
            tradeoffs:
              "• **Over-Constraining:** Pushing `weight_decay` or Dropout too high strangles expressiveness and flips variance directly into underfitting.\n" +
              "• **BatchNorm vs Dropout Clashes:** Mixing strong Dropout directly before BatchNorm causes variance shifts between training and inference.",
            followUpQuestions: [
              {
                question: "Why does Double Descent happen in modern massive neural networks?",
                answer: "Once parameter count moves well past the interpolation threshold where training loss hits zero, SGD's implicit bias favors the smoothest minimum-norm interpolating solution, causing test error to fall a second time."
              },
              {
                question: "Why is decoupled weight decay (AdamW) better than L2 inside standard Adam?",
                answer: "Standard L2 scales penalties by adaptive gradient variance estimates (`1 / sqrt(v_t)`), accidentally applying weaker regularization to frequently updated weights; AdamW shrinks weights directly."
              }
            ],
            usedInProduction:
              "• Pre-training Frontier LLMs relies on decoupled AdamW (`weight_decay = 0.1`), gradient clipping (`1.0`), and cosine learning rate schedules rather than high Dropout.\n" +
              "• Enterprise XGBoost pipelines pair L2 `reg_lambda` with `early_stopping_rounds` against strict out-of-time splits.",
            relatedTopics: ["Bias-Variance Trade-Off", "Optimizers (SGD vs AdamW)", "Cross-Validation & Data Leakage"]
          }
        },
        {
          id: "ai-ml-bias-variance",
          question: "Explain the Bias-Variance Trade-Off and how you read Training vs Validation curves to fix a weak model.",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Total expected generalization error decomposes into Bias squared (systematic underfitting from overly rigid assumptions), Variance (instability from memorizing finite sample noise), and irreducible noise.",
            mentalModel:
              "Think of archery: High Bias misses the bullseye consistently in one clustered corner; High Variance scatters arrows wildly around the bullseye; ideal training tightens the cluster right on center.",
            whatItIs:
              "**Error Decomposition & Remediation Matrix:**\n\n**Three Error Components:**\n• **Bias:** Error from simplifying assumptions (e.g., fitting a straight line through curved sensor trajectories)\n• **Variance:** Sensitivity of learned weights to swapping out small subsets of training samples\n• **Irreducible Bayes Noise:** Random real-world ambiguity no model can surpass\n\n**4-Step Curve Diagnosis Protocol:**\n1. Compare `Human / Bayes Floor` -> `Train Error` -> `Validation Error` side by side\n2. **Gap 1 (`Human -> Train` is large = High Bias):** Train bigger model, add domain features, cut regularization, inspect bugs\n3. **Gap 2 (`Train -> Val` is large = High Variance):** Collect more data, add augmentation/regularization, use Bagging ensembles, simplify depth\n4. **Both errors improve early then diverge:** Trigger Early Stopping or tune learning rate decay\n\n**Concrete Worked Diagnosis Matrix (Human Accuracy Baseline = 98% / `2% Error`):**\n• **Case 1 (`Train Error = 14%`, `Val Error = 15%`):** Gap from Human (`2% -> 14%`) is **12% High Bias!** Buying more training photos won't help—use a deeper architecture or add non-linear features\n• **Case 2 (`Train Error = 3%`, `Val Error = 18%`):** Gap `Train -> Val` is **15% High Variance!** Increase data augmentation, add Dropout/L2 decay, or Bag predictions across an ensemble",
            whyItExists:
              "Adding extra model complexity blindly without checking whether error comes from Bias or Variance wastes weeks collecting more data when a linear model simply needs non-linear features (or vice versa).",
            codeDemo: {
              language: "python",
              code: `def diagnose_model(bayes_err: float, train_err: float, val_err: float) -> str:
    avoidable_bias = train_err - bayes_err
    variance_gap = val_err - train_err
    if avoidable_bias > 0.05 and avoidable_bias > variance_gap:
        return "HIGH BIAS -> Add capacity, engineer better features, train longer"
    if variance_gap > 0.05:
        return "HIGH VARIANCE -> Add training data, weight decay/dropout, or Bagging"
    return "HEALTHY FIT -> Close to Bayes optimal boundary"`,
              explanation: "Comparing Train vs Bayes Baseline isolates Bias cleanly, while Validation minus Train isolates Variance cleanly."
            },
            tradeoffs:
              "• **Data Collection ROI:** Gathering 10x more labeled data shrinks High Variance cleanly, yet barely moves a High-Bias underfitting model.",
            followUpQuestions: [
              {
                "question": "How do Bagging and Boosting target Bias vs Variance differently?",
                "answer": "Bagging (Random Forest) averages deep low-bias trees to crush Variance, while Boosting (XGBoost) incrementally adds shallow trees targeting residual errors to crush Bias."
              },
              {
                "question": "How does `k` in k-NN control Bias vs Variance?",
                "answer": "`k = 1` memorizes individual noisy dots (**Zero Bias, Extreme Variance**); setting `k = 500` smooths wildly across neighbors (**High Bias, Low Variance**)."
              }
            ],
            usedInProduction:
              "• Andrew Ng's structured ML iteration checklists use exactly this two-number Bias/Variance error decomposition before prioritizing engineering sprints.",
            relatedTopics: ["Overfitting & Regularization", "XGBoost vs Random Forest", "Cross-Validation"]
          }
        },
        {
          id: "ai-ml-eval-metrics",
          question: "When should you optimize Accuracy vs Precision/Recall, F1, ROC-AUC, or PR-AUC?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Never trust raw Accuracy on imbalanced data; use Precision when false alarms hurt UX, Recall when missed positives are dangerous, F1 for harmonic balance, and PR-AUC over ROC-AUC when positives are rare (< 5%).",
            mentalModel:
              "If only 1 in 1,000 airport bags holds explosives, a broken detector yelling \"SAFE\" on every single bag gets 99.9% Accuracy while failing fatally—Recall catches every threat while Precision stops frantic false evacuations.",
            whatItIs:
              "**Core Metric Formulas:**\n\n" +
              "$$\\text{Precision} = \\frac{TP}{TP + FP}, \\qquad \\text{Recall} = \\frac{TP}{TP + FN}, \\qquad F_1 = \\frac{2 \\cdot \\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}$$\n\n" +
              "**Worked Example (1,000 Logins -> 10 Real Fraud, 990 Safe):**\n" +
              "Suppose Detector flags 12 logins: 8 are real fraud (`TP=8`), 4 are innocent (`FP=4`), and 2 frauds slipped past (`FN=2`).\n" +
              "• **Precision:** `8 / (8 + 4) = 66.7%` (two-thirds of alerts are real fraud)\n" +
              "• **Recall:** `8 / (8 + 2) = 80.0%` (caught 80% of all real attacks)\n" +
              "• **Accuracy Trap:** Even predicting ZERO fraud scores `990 / 1000 = 99.0%` Accuracy!\n\n" +
              "**Rank-Order Threshold-Free Metrics:**\n" +
              "• **ROC-AUC:** Plots True Positive Rate vs False Positive Rate (`FP / (FP + TN)`). Huge `TN` counts make ROC-AUC look misleadingly high (`0.98`) on skewed datasets\n" +
              "• **PR-AUC (Average Precision):** Plots Precision vs Recall across all cutoffs—ignores `TN` completely so rare-class failures stand out immediately",
            whyItExists:
              "Shipping a classifier tuned for the wrong metric optimizes the wrong operational behavior—annoying customers with constant false fraud lockouts or bleeding losses to uncaught attacks.",
            comparisonTable: {
              title: "Classification Metrics Comparison",
              headers: ["Metric", "Sensitive to Class Imbalance?", "Best Domain Fit"],
              rows: [
                ["Accuracy", "Breaks severely (`99.9%` baseline)", "Balanced classes with symmetric costs"],
                ["Precision", "Reflects False Alarm purity", "Spam filters, account bans, RAG citation purity"],
                ["Recall", "Reflects miss rate cleanly", "Medical screening, safety guardrails, fraud capture"],
                ["ROC-AUC", "Over-optimistic on huge `TN`", "Balanced ranking evaluation across thresholds"],
                ["PR-AUC", "Strictly sensitive to rare positives", "Ad clicks (`1%` CTR), fraud (`0.1%`), anomaly alerts"]
              ]
            },
            codeDemo: {
              language: "python",
              code: `from sklearn.metrics import roc_auc_score, average_precision_score, precision_recall_curve
import numpy as np

# Skewed fraud detection (1% fraud)
roc = roc_auc_score(y_true, y_scores)
pr_auc = average_precision_score(y_true, y_scores)

# Pick cutoff threshold guaranteeing >= 90% Recall while maximizing Precision
prec, rec, thresh = precision_recall_curve(y_true, y_scores)
valid = thresh[rec[:-1] >= 0.90]
best_cutoff = valid.max() if len(valid) else 0.5`,
              explanation: "Production systems select decision thresholds along the PR curve to honor explicit Recall/Precision SLAs."
            },
            tradeoffs:
              "• **Precision vs Recall Seesaw:** Raising the prediction threshold sharpens Precision while inevitably dropping Recall; only improving underlying model discrimination lifts the whole curve.",
            followUpQuestions: [
              {
                "question": "How do you measure ranking models in search or recommendations beyond binary metrics?",
                "answer": "Use rank-aware list metrics like NDCG@K (Normalized Discounted Cumulative Gain), MRR (Mean Reciprocal Rank), or MAP@K which weight top-ranked hits exponentially higher."
              },
              {
                "question": "Why can Log Loss (Cross-Entropy) drop cleanly even while Accuracy or ROC-AUC stays completely flat?",
                "answer": "Accuracy & ROC-AUC inspect rank order / threshold crossings only, whereas Log Loss rewards calibrating exact confidence probabilities (`0.60 -> 0.92` on real positives)."
              }
            ],
            usedInProduction:
              "• Payment fraud gateways monitor Precision@FixedRecall (`Recall = 95%`) and PR-AUC daily across shifting merchant segments.\n" +
              "• Search and RAG retrievers optimize Recall@K first (`fetch candidate set`) and NDCG@5 after reranking.",
            relatedTopics: ["Classification vs Regression", "RAG Evaluation Metrics", "Model Drift"]
          }
        },
        {
          id: "ai-ml-cv-leakage",
          question: "What is Data Leakage in ML, and how do Cross-Validation and Time-Based Splits prevent it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Data leakage occurs when information unavailable at prediction time sneaks into training features or preprocessing splits, creating fake 99% validation accuracy that collapses completely in production.",
            mentalModel:
              "Predicting next week's stock prices while accidentally normalization-scaling your training window using next month's maximum price—your test model peeked into the future!",
            whatItIs:
              "**Common Leakage Traps & Clean Guards:**\n\n**Three Classic Leakage Modes:**\n• **Preprocessing Leakage:** Fitting `StandardScaler`, PCA, or target encoders on the *entire dataset* before splitting Train/Test\n• **Temporal / Look-Ahead Leakage:** Randomly shuffling time-series rows so future user events help predict past outcomes\n• **Group / Entity Leakage:** Putting the same patient's MRI slices or user's repeated clicks inside both Train and Validation folds\n\n**Safe Validation Strategies:**\n1. Wrap *all* scaling, imputation, and feature selection strictly inside `sklearn.pipeline.Pipeline` fit per training fold\n2. Use **StratifiedKFold** for static imbalanced classification (preserves class percentages per fold)\n3. Use **GroupKFold** whenever repeated rows share a `user_id`, `patient_id`, or `document_id`\n4. Use **Expanding / Sliding Window TimeSeriesSplit** for any temporal forecasting or fraud feed\n\n**Concrete Worked Leakage Disaster Example:**\nSuppose an engineer computes column average `mean_age = df['age'].mean()` over the *entire* hospital CSV before running `train_test_split`, OR randomly splits a `2021–2025` stock dataset so Tuesday's price trains on Monday AND Wednesday's prices! Validation AUC hits `0.97` offline and crashes straight to `0.51` in live Monday morning trading.",
            whyItExists:
              "Feature leakage is the #1 reason shiny offline proof-of-concepts mysteriously collapse to random coin flips the morning they hit production traffic.",
            codeDemo: {
              language: "python",
              code: `from sklearn.model_selection import StratifiedGroupKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

# Pipeline guarantees imputer & scaler ONLY inspect each training fold!
pipe = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression())
cv = StratifiedGroupKFold(n_splits=5)
scores = cross_val_score(pipe, X, y, groups=user_ids, cv=cv, scoring="average_precision")`,
              explanation: "StratifiedGroupKFold simultaneously balances minority labels and keeps every user isolated to a single fold."
            },
            tradeoffs:
              "• **Strict Time Splits Reduce Data:** Out-of-time validation discards newer records from early folds but faithfully replicates real production deployment shifts.",
            followUpQuestions: [
              {
                "question": "Give a subtle example of Target Leakage from real database schemas.",
                "answer": "Training a loan default model using columns like `account_closed_reason` or `collections_call_count`, which only get populated *after* the customer already defaulted."
              },
              {
                "question": "How do you validate a model predicting customer churn across 5 years without temporal leakage?",
                "answer": "Use Expanding-Window Time-Series Splits: Train `[2021..2023]` -> Val `[2024 Q1]`, then `[2021..2024 Q1]` -> Val `[2024 Q2]`, always enforcing a strict label observation embargo gap between train end and test start."
              }
            ],
            usedInProduction:
              "• Feature Stores (Feast, Tecton) enforce point-in-time `AS-OF` joins mathematically so historical feature backfills never leak future table updates.",
            relatedTopics: ["Feature Engineering", "Bias-Variance Trade-Off", "Model Drift"]
          }
        },
        {
          id: "ai-ml-feature-eng",
          question: "How do Feature Scaling, Encoding, Missing Imputation, and Feature Stores work across Linear/Neural vs Tree models?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Gradient- and distance-based models require careful normalization, outlier clipping, and dense encoding, whereas Tree ensembles work naturally on monotonic transforms yet gain huge accuracy from domain ratios and Point-in-Time aggregations.",
            mentalModel:
              "Raw ingredients from Postgres (`created_at`, `raw_json`) must be washed, chopped into consistent units (scaling/encoding), and labeled with freshness timestamps (`AS-OF` feature stores) before any chef cooks them.",
            whatItIs:
              "**Preprocessing by Model Family:**\n\n**Scaling Numerical Features:**\n• **StandardScaler (`z-score`):** Centers mean 0, unit variance—standard default for Linear/Logistic, SVM, Neural Nets\n• **Log / Quantile Transform:** Compresses heavily right-skewed money/count distributions (`price`, `follower_count`)\n• **Decision Trees:** Scale-invariant to monotonic shifts (no scaling needed for XGBoost splits)\n\n**Encoding Categoricals:**\n• **One-Hot Encoding:** Safe for low cardinality (`<= 15` distinct tokens)\n• **Target Encoding (Out-of-Fold Smoothed):** Maps high-cardinality IDs (`zip_code`) to smoothed label rates safely inside CV folds\n• **Learned Embedding Tables (`nn.Embedding`):** Compresses millions of `item_id` or `user_id` IDs into dense vectors for deep recommenders\n\n**Preventing Train-Serving Skew:**\n1. Compute identical feature formulas in both offline batch training and online Redis low-latency lookups via a **Feature Store**\n2. Add explicit `is_missing` binary flags whenever missingness itself carries signal (e.g., skipped income box)\n\n**Concrete Worked Feature Example (Mortgage Approval Features):**\nRaw inputs: `annual_income = $120,000`, `loan_amount = $480,000`, `zip = '94107'`. Instead of passing raw dollars linearly (which misscales against `age = 34`), engineer ratio `debt_to_income = loan / income = 4.0`, apply `RobustScaler`, add `missing_credit_score_flag = 1`, and map `zip` cleanly with out-of-fold smoothed target encoding!",
            whyItExists:
              "Better domain features routinely deliver larger production accuracy jumps than swapping model architectures while preserving low inference latency.",
            codeDemo: {
              language: "python",
              code: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, RobustScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

num_pipe = Pipeline([("imp", SimpleImputer(strategy="median", add_indicator=True)), ("sc", RobustScaler())])
cat_pipe = Pipeline([("imp", SimpleImputer(strategy="constant", fill_value="MISSING")),
                     ("ohe", OneHotEncoder(handle_unknown="ignore"))])

preprocessor = ColumnTransformer([
    ("num", num_pipe, ["tx_amount", "account_age_days"]),
    ("cat", cat_pipe, ["country", "device_os"])
])`,
              explanation: "ColumnTransformer separates numeric and categorical pipelines cleanly with add_indicator capturing meaningful missingness."
            },
            tradeoffs:
              "• **Target Encoding Danger:** Unsmoothed target encoding leaks training labels instantly—always compute out-of-fold means with Bayesian prior smoothing.",
            followUpQuestions: [
              {
                "question": "What is Train-Serving Skew and how do Feature Stores eliminate it?",
                "answer": "Skew occurs when offline Spark/Python batch SQL scripts calculate a feature slightly differently than online Java/Go microservices; Feature Stores (Feast, Hopsworks) compile one definition to both offline warehouse and online Redis."
              },
              {
                "question": "Why use Cyclical Sine/Cosine encoding for Hour-of-Day (`0..23`) in linear/neural models instead of raw integers?",
                "answer": "Raw integers treat `23:00` and `00:00` as maximally far apart (`23 - 0 = 23`), whereas `sin(2*pi*hr/24)` and `cos(2*pi*hr/24)` place `23:59` right next to `00:01` cleanly on a smooth unit circle!"
              }
            ],
            usedInProduction:
              "• Uber Michelangelo and Airbnb Zipline use unified Feature Stores to serve `last_10m_rides_in_zone` features under 10ms cleanly matched with offline historical snapshots.",
            relatedTopics: ["Cross-Validation & Data Leakage", "XGBoost & Gradient Boosting", "Model Drift & MLOps"]
          }
        },
        {
          id: "ai-ml-hpo",
          question: "How does Hyperparameter Optimization compare across Grid Search, Random Search, and Bayesian Optimization (Optuna / Hyperband)?",
          difficulty: "Medium",
          frequency: 3,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer:
              "Grid Search wastes compute evenly across unimportant dimensions, Random Search samples broader coverage cleanly, and Bayesian Optimization (TPE/Optuna) pairs surrogate probability models with early-trial pruning.",
            mentalModel:
              "Searching for oil by drilling an evenly spaced square grid wastes holes over dry rock; Random drilling covers every axis uniquely, while Bayesian Optimization drills directly near the strongest past seismic readings.",
            whatItIs:
              "**Search Algorithm Progression:**\n\n**Grid Search:**\n• Evaluates every Cartesian combination (`5 x 5 x 5 = 125` runs)—exponential curse past 3 parameters\n\n**Random Search (Bergstra & Bengio):**\n• Tests `N` independent samples; tests `N` distinct values along every single axis rather than repeating redundant coordinates\n\n**Bayesian / TPE + Multi-Fidelity Pruning (Optuna / ASHA):**\n• Fits a probabilistic surrogate (`Tree-structured Parzen Estimator`) tracking promising regions (`Expected Improvement`)\n• **Hyperband / ASHA Pruning:** Halts terrible trials at epoch 3 instead of wasting full GPU budgets waiting to epoch 50\n\n**Best Practice Tuning Order:**\n1. Fix sensible baselines first (`AdamW lr = 3e-4`, log-uniform sampling for learning rates)\n2. Run coarse Random/TPE sweep with Median/ASHA pruner over 20–50 trials\n3. Never leak final **Test Set** metrics during HPO—always optimize against the Validation set!\n\n**Concrete Worked Example (40-Trial Budget: Random vs Grid):**\nIf you tune `2` parameters across `25` combinations (`5 x 5` Grid), only **5 unique learning rates** are ever tested—if `lr` matters 10x more than `dropout`, 80% of Grid runs wasted time repeating identical `lr` choices! Sampling `40` log-uniform Optuna trials tests **40 distinct learning rates** cleanly while pruning losing curves by Epoch 4.",
            whyItExists:
              "Training large models costs real GPU dollars; finding optimal `lr`, `weight_decay`, and `max_depth` in 20 smart trials instead of 200 brute-force grid runs cuts cloud bills dramatically.",
            codeDemo: {
              language: "python",
              code: `import optuna

def objective(trial: optuna.Trial) -> float:
    lr = trial.suggest_float("lr", 1e-5, 1e-2, log=True)
    max_depth = trial.suggest_int("max_depth", 3, 10)
    # Report intermediate epochs so ASHA/MedianPruner stops hopeless trials early!
    val_auc = train_and_eval(lr=lr, max_depth=max_depth, trial=trial)
    return val_auc

study = optuna.create_study(direction="maximize", pruner=optuna.pruners.MedianPruner())
study.optimize(objective, n_trials=40)`,
              explanation: "Log-uniform bounds for learning rates ensure 1e-5..1e-4 gets explored just as thoroughly as 1e-3..1e-2."
            },
            tradeoffs:
              "• **Sequential Dependency:** Classic Bayesian BO evaluates one point at a time—use asynchronous **ASHA / batched TPE** when distributing across multiple GPUs.\n" +
              "• **Meta-Overfitting:** Running 5,000 HPO trials against one small validation set overfits validation noise cleanly—keep an untouched final test holdout.",
            followUpQuestions: [
              {
                "question": "Why sample learning rates and regularization strengths on a log scale instead of linear scale?",
                "answer": "On a linear `[1e-5, 1e-1]` scale, 90% of random samples fall inside `[0.01, 0.1]`, starving the critical `[1e-5, 1e-3]` region where deep nets actually converge."
              },
              {
                "question": "Why can aggressive Median Pruning in Optuna occasionally kill good slower-starting runs?",
                "answer": "Complex cosine schedules or heavy regularized models often lag early at Epochs 1–3 before overtaking linear baselines past Epoch 10—always configure `n_startup_trials` and `n_warmup_steps` before pruning kicks in!"
              }
            ],
            usedInProduction:
              "• Ray Tune and Optuna power distributed GPU sweeps across automated ML retraining pipelines at Meta, Uber, and Hugging Face.",
            relatedTopics: ["Cross-Validation & Data Leakage", "Overfitting & Regularization", "Optimizers (SGD vs AdamW)"]
          }
        }
      ]
    }
  ]
};
