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
              "Supervised learning learns to predict known answers from labeled examples, unsupervised learning discovers hidden structure in unlabeled data, and reinforcement learning trains an agent through trial-and-error rewards.",
            mentalModel:
              "Supervised learning is studying with flashcards that have the answer on the back. Unsupervised learning is sorting a box of mixed LEGO bricks by shape and color without instructions. Reinforcement learning is training a dog with treats, where helpful actions earn rewards.",
            whatItIs:
              "Machine learning algorithms differ mainly by the kind of feedback they receive during training:\n\n" +
              "1. **Supervised Learning (Predicting Known Labels):**\n" +
              "• The model sees input features `X` paired with ground-truth answers `y`.\n" +
              "• It covers **Classification** (picking a category like Spam vs. Not Spam) and **Regression** (predicting a number like house price).\n" +
              "• You measure accuracy directly by comparing predictions against held-out labeled examples.\n\n" +
              "2. **Unsupervised Learning (Finding Hidden Structure):**\n" +
              "• The model receives only raw inputs `X` with no target answers at all.\n" +
              "• It groups similar items (**Clustering**, such as K-Means or DBSCAN) or compresses many noisy columns into a few meaningful axes (**Dimensionality Reduction**, such as PCA or UMAP).\n" +
              "• Teams often run it first for customer segmentation, topic discovery, or spotting unusual outliers.\n\n" +
              "3. **Reinforcement Learning (Learning Through Sequential Decisions):**\n" +
              "• An agent interacts step by step with an environment: it observes a **State**, takes an **Action**, and receives a **Reward**.\n" +
              "• It must balance **Exploration** (trying new moves to find better strategies) against **Exploitation** (repeating moves that already pay off).\n" +
              "• Instead of optimizing a single isolated prediction, it maximizes total long-term reward over an entire episode.\n\n" +
              "**Concrete Example (Same E-Commerce App, Three Paradigms):**\n" +
              "• **Supervised:** Train a classifier on 1M labeled support tickets (`Refund`, `Shipping`, `Fraud`) to auto-route new incoming tickets.\n" +
              "• **Unsupervised:** Cluster 5M unlabeled browsing sessions into natural shopper segments like `Bargain Hunters` and `Bulk Repeat Buyers`.\n" +
              "• **Reinforcement Learning:** Dynamically adjust promotional discount tiers across visits to maximize 90-day customer retention.",
            whyItExists:
              "Real-world problems rarely have the same type of feedback available. Sometimes teams have millions of labeled historical outcomes, sometimes they sit on raw logs with zero labels, and sometimes an action changes what happens next.",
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
              explanation: "Supervised learning fits directly to known labels, unsupervised learning groups feature similarity without targets, and RL updates a policy over multi-step reward feedback."
            },
            tradeoffs:
              "• **Supervised Advantages & Limits:** Highest accuracy when clean labels exist, but manual labeling is expensive and models struggle on unseen edge categories.\n" +
              "• **Unsupervised Advantages & Limits:** Needs zero labels upfront, though choosing cluster counts and validating whether clusters are meaningful is subjective.\n" +
              "• **RL Advantages & Limits:** Solves multi-step sequential control without human demonstrations, but requires huge numbers of simulated steps and careful reward design to prevent reward hacking.",
            followUpQuestions: [
              {
                question: "Where does Self-Supervised Learning (used to train LLMs) sit among these three?",
                answer: "Self-Supervised Learning turns raw unlabeled text or images into supervised training targets automatically. For example, GPT predicts the next word and BERT predicts masked words, giving massive supervised-style gradients with zero human labeling."
              },
              {
                question: "How does Semi-Supervised Learning combine labeled and unlabeled data?",
                answer: "You train an initial model on a small labeled dataset, generate high-confidence predictions (pseudo-labels) on a much larger unlabeled pool, and retrain on both together."
              }
            ],
            usedInProduction:
              "• Stripe Radar runs supervised XGBoost ensembles on labeled payment outcomes to stop fraud in milliseconds.\n" +
              "• Spotify uses unsupervised clustering over audio and listener embeddings to group micro-genres dynamically.\n" +
              "• DeepSeek-R1 and OpenAI o-series models use Reinforcement Learning (GRPO/PPO) over verifiable math and code rewards.",
            importantTakeaways: [
              "Choose Supervised Learning whenever historical labeled outcomes exist and actions do not change future inputs.",
              "Choose Unsupervised Learning to explore unlabeled logs, group similar users, or compress high-dimensional features.",
              "Choose Reinforcement Learning when decisions happen sequentially and feedback arrives as delayed rewards."
            ],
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
              "Regression predicts continuous numbers using error losses like MSE or Huber, while classification predicts category probabilities using Sigmoid or Softmax paired with Cross-Entropy loss.",
            mentalModel:
              "Regression asks \"Exactly how many minutes late will this delivery arrive?\" while classification asks \"Will this package arrive late: Yes or No (and with what probability)?\"",
            whatItIs:
              "Even though both tasks take feature vectors and learn weights, their output layers and error penalties behave very differently:\n\n" +
              "1. **Regression (Predicting Continuous Numbers):**\n" +
              "• The model outputs an unbounded number directly, such as `27.4` minutes or `$420,000`.\n" +
              "• **MSE (Mean Squared Error):** Squares each error `(y - y_hat)^2`, which heavily punishes large outliers.\n" +
              "• **MAE (Mean Absolute Error):** Uses `|y - y_hat|`, treating outliers linearly so one extreme spike does not distort the whole line.\n" +
              "• **Huber Loss:** Acts like MSE for small errors (smooth gradients near zero) and like MAE for huge outliers.\n\n" +
              "2. **Classification (Predicting Discrete Categories):**\n" +
              "• The model first computes raw unnormalized scores called **logits**, then converts them into probabilities between `0` and `1` using **Sigmoid** (two classes) or **Softmax** (three or more classes).\n" +
              "• **Cross-Entropy Loss (Log Loss):** Measures `-log(p)` for the true class. If the model is 99% confident in the wrong answer, the penalty spikes sharply.\n" +
              "• **Probability Calibration:** A model's predicted `0.80` should actually happen 80% of the time in reality. Post-processing methods like **Platt Scaling** or **Isotonic Regression** fix overconfident or underconfident scores before you pick a business cutoff threshold.\n\n" +
              "**Concrete Worked Example (Food Delivery App):**\n" +
              "• **Regression:** Predicting exact arrival time gives `27.4 min` against an actual `32.0 min`. MSE penalizes the `4.6`-minute gap quadratically (`21.16`), while Huber caps extreme weather delays.\n" +
              "• **Classification:** Predicting `Late > 15 min` passes raw logit `z = 1.5` through Sigmoid to yield `p = 0.818` (`81.8%`), triggering an automatic late-voucher rule when `p >= 0.80`.",
            whyItExists:
              "Using regression MSE on binary `{0, 1}` classification labels creates flat, non-convex gradients when predictions saturate, slowing learning. Cross-Entropy aligns directly with probability likelihood so gradients stay strong whenever the model is wrong.",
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
              explanation: "PyTorch's CrossEntropyLoss takes raw logits directly and computes Softmax plus log inside one numerically stable step."
            },
            tradeoffs:
              "• **MSE Sensitivity vs Smoothness:** MSE converges smoothly near zero error, yet a single corrupt 10,000x price entry can pull the entire regression fit off trend.\n" +
              "• **Uncalibrated Classifiers:** Boosted trees and SVMs often push probabilities away from 0 and 1, so ad-bidding and risk engines must calibrate scores on a held-out split before multiplying by dollar values.",
            followUpQuestions: [
              {
                question: "Why use Focal Loss over standard Cross-Entropy in skewed datasets?",
                answer: "Focal Loss multiplies Cross-Entropy by `(1 - p_t)^gamma`, which shrinks the loss from millions of easy negative examples so training focuses on rare, hard positives like fraud or manufacturing defects."
              },
              {
                question: "When would you model a continuous value using classification buckets instead of regression?",
                answer: "When a target distribution has two distinct peaks (for example, a delivery taking either 20 minutes on a clear highway or 50 minutes during bridge traffic), MSE averages them to an impossible 35 minutes, whereas quantile or bucket classification preserves both peaks."
              }
            ],
            usedInProduction:
              "• Meta and Google Ads rely on tightly calibrated binary classification (`pCTR`) because ad auctions multiply predicted click probability directly by advertiser bid value.\n" +
              "• Uber Eats predicts delivery ETA intervals with quantile regression (`p50` and `p90`) rather than a single average estimate.",
            importantTakeaways: [
              "Always pair classification logits with Cross-Entropy loss, never MSE.",
              "Choose MAE or Huber loss over MSE when real-world labels contain noisy extreme spikes.",
              "Separate probability estimation (calibration) from your final business decision threshold."
            ],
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
              "Random Forests train many deep independent trees in parallel and average their votes to reduce variance, while Gradient Boosted Trees train shallow trees one after another so each new tree corrects the previous trees' mistakes.",
            mentalModel:
              "A Random Forest asks 500 independent doctors for separate diagnoses and takes the majority vote. Gradient Boosting is a relay team where each runner picks up the exact remaining distance the previous runner fell short on.",
            whatItIs:
              "Single decision trees are brittle: grow them deep and they memorize noise; keep them shallow and they miss patterns. Ensembles fix this in two opposite ways:\n\n" +
              "1. **Random Forest (Bagging + Random Feature Subsets):**\n" +
              "• Builds `B` deep trees in parallel, each trained on a random bootstrapped sample (sampling rows with replacement).\n" +
              "• At every split, each tree only considers a random subset of features (typically `sqrt(p)`). That prevents one dominant column from making all 500 trees identical.\n" +
              "• Averaging all trees slashes prediction variance with minimal tuning.\n\n" +
              "2. **Gradient Boosting / XGBoost / LightGBM (Sequential Error Correction):**\n" +
              "• Starts with a simple baseline guess, then builds shallow weak trees (`depth 4–8`) sequentially.\n" +
              "• Each new tree fits the **pseudo-residuals** (the negative gradient of the loss—roughly how far off the current ensemble is).\n" +
              "• A small learning rate (`eta`, e.g., `0.05`) scales down each tree's contribution so improvements happen smoothly without overfitting.\n\n" +
              "3. **Why Trees Beat Neural Networks on Tabular Data:**\n" +
              "• Axis-aligned splits naturally handle mixed scales (ages alongside million-dollar incomes), missing values, and irrelevant noise columns.\n" +
              "• Neural networks expect smooth continuous manifolds, whereas tabular rules often have sharp thresholds (like `credit_score < 620`).\n\n" +
              "**Concrete Residual Trace (Predicting a `$400k` House):**\n" +
              "1. **Base Guess (`Tree 0`):** Predicts dataset average `$300k` -> remaining error is `+$100k`.\n" +
              "2. **Tree 1:** Sees `4 bedrooms` and predicts `+$70k`. With learning rate `0.1`, we add `+$7k` -> running total `$307k`.\n" +
              "3. **Trees 2..200:** Each shallow tree nudges the prediction closer to `$400k` without memorizing single-row outliers.",
            whyItExists:
              "Real business tables mix missing values, skewed dollar amounts, and sharp category cutoffs. Tree ensembles deliver top accuracy out of the box with fast CPU/GPU training and clear feature importance.",
            internalWorking:
              "**Under the Hood of XGBoost & LightGBM Speed:**\n" +
              "1. **Histogram Binning (`tree_method='hist'`):** Instead of testing every unique float value as a split threshold, continuous columns are bucketed into ~256 discrete bins once upfront.\n" +
              "2. **Second-Order Taylor Approximation:** XGBoost uses both first-order gradients (`g`) and second-order curvature (`h`, Hessian) to score split gain and compute optimal leaf weights analytically with L2 penalty `lambda`.\n" +
              "3. **LightGBM Optimizations:** Splits the single highest-gain leaf first (leaf-wise growth instead of level-wise) and uses GOSS sampling to keep high-error rows while subsampling easy ones, running up to 10x faster on huge tables.",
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
              explanation: "Histogram binning speeds up split search, while row/column subsampling and early stopping keep boosted trees from memorizing training noise."
            },
            tradeoffs:
              "• **Cannot Extrapolate Trends:** Trees output piecewise-constant leaf averages, so they cannot predict values above the highest target seen in training—never feed raw growing time-series trends without detrending first.\n" +
              "• **Tuning vs Simplicity:** Random Forests work well with almost zero tuning, whereas XGBoost/LightGBM achieve higher accuracy at the cost of requiring early stopping and learning-rate tuning.",
            followUpQuestions: [
              {
                question: "How does CatBoost handle high-cardinality categorical columns better than standard One-Hot Encoding?",
                answer: "CatBoost computes Ordered Target Statistics using random row permutations so each row's category encoding only uses earlier rows, avoiding target leakage without creating thousands of sparse columns."
              },
              {
                question: "How does SHAP explain individual XGBoost predictions?",
                answer: "TreeSHAP walks the tree decision paths in polynomial time to compute exact Shapley values, showing precisely how many probability points each feature added or subtracted from the baseline average."
              }
            ],
            usedInProduction:
              "• DoorDash, Airbnb, and Uber serve LightGBM and XGBoost models in real-time ranking, dynamic ETA pricing, and credit underwriting pipelines.\n" +
              "• Tabular machine learning benchmarks consistently favor XGBoost, LightGBM, and CatBoost over standalone deep MLPs.",
            importantTakeaways: [
              "Bagging (Random Forest) averages deep independent trees to cut variance; Boosting (XGBoost) adds shallow sequential trees to cut bias.",
              "Always set `early_stopping_rounds` on a validation split when training boosted trees.",
              "Detrend time-series targets before using trees, because leaf averages cannot extrapolate beyond training min/max bounds."
            ],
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
              "K-Means groups points around K centroids, DBSCAN grows clusters around dense regions while flagging outliers, PCA finds the linear directions of highest variance, and UMAP compresses non-linear manifolds while preserving local neighborhoods.",
            mentalModel:
              "K-Means divides a map into K circular neighborhoods. DBSCAN traces crowded islands and marks isolated swimmers as noise. PCA rotates a 3D object to find the camera angle that shows its widest shadow.",
            whatItIs:
              "When you have thousands of unlabeled columns or high-dimensional embeddings, clustering groups similar records and dimensionality reduction strips out redundancy:\n\n" +
              "1. **K-Means (Centroid-Based Clustering):**\n" +
              "• Places `K` starting centers (`k-means++` spreads them apart smartly), assigns every point to its nearest center, moves each center to the mean of its assigned points, and repeats until centers stop moving.\n" +
              "• Fast and scalable, but you must choose `K` upfront and it assumes clusters are roughly spherical.\n\n" +
              "2. **DBSCAN / HDBSCAN (Density-Based Clustering):**\n" +
              "• Connects points that have at least `min_samples` neighbors within radius `eps`.\n" +
              "• Discovers arbitrary curved shapes, needs no pre-set `K`, and automatically labels isolated outliers as `-1`.\n\n" +
              "3. **PCA (Linear Dimensionality Reduction):**\n" +
              "• Finds orthogonal axes (principal components) aligned with the directions of maximum data spread (eigenvectors of the covariance matrix).\n" +
              "• Deterministic, fast, and reversible (`inverse_transform`), though it misses curved non-linear relationships.\n\n" +
              "4. **UMAP / t-SNE (Non-Linear Manifold Projection):**\n" +
              "• Builds a local nearest-neighbor graph in high dimensions and lays it out in 2D or 3D so nearby neighbors stay close together.\n" +
              "• UMAP scales faster than t-SNE and supports transforming brand-new test points.\n\n" +
              "**Concrete Worked Pipeline (Grouping 50,000 Support Tickets):**\n" +
              "1. Embed tickets into `1536`-dimensional vectors and standardize features (`StandardScaler`).\n" +
              "2. Compress `1536d -> 15d` with UMAP or PCA so distance metrics don't break in high dimensions.\n" +
              "3. Run HDBSCAN to uncover 18 clear complaint themes (`Payment timeout`, `iOS v4.2 crash`) while cleanly isolating gibberish test logs as noise (`-1`).",
            whyItExists:
              "Distance-based algorithms break down in hundreds or thousands of noisy dimensions (the Curse of Dimensionality), and humans cannot visually inspect 1,536-dimensional embeddings without projecting them down.",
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
              explanation: "Scaling ensures large-magnitude columns don't dominate distances, and keeping 95% PCA variance denoises dimensions before DBSCAN runs."
            },
            tradeoffs:
              "• **t-SNE vs UMAP in Production:** Classic t-SNE cannot project new unseen rows without rerunning the entire dataset, so use UMAP or PCA for live inference pipelines.\n" +
              "• **High-Dimensional Distance Collapse:** Past 50 dimensions, Euclidean distances between points start looking nearly identical; reduce dimensions or L2-normalize vectors before clustering.",
            followUpQuestions: [
              {
                question: "How do you choose K in K-Means systematically?",
                answer: "Plot inertia (Elbow Method) alongside Silhouette Scores (`-1` to `+1`, measuring how tight and well-separated clusters are), then align with practical constraints like how many customer segments a team can act on."
              },
              {
                question: "Why does Cosine Similarity correlate with Euclidean distance on normalized embeddings?",
                answer: "When vectors have length 1 (`||u|| = ||v|| = 1`), squared Euclidean distance expands to `||u - v||^2 = 2 - 2 * cos(theta)`, making nearest Euclidean neighbor mathematically identical to highest Cosine Similarity."
              }
            ],
            usedInProduction:
              "• BERTopic pairs Sentence-BERT embeddings, UMAP reduction, and HDBSCAN clustering to surface emerging customer support topics automatically.\n" +
              "• Vector indexers apply PCA or OPQ rotations to shrink embedding RAM before storing millions of vectors.",
            importantTakeaways: [
              "Always standardize feature scales before running K-Means, DBSCAN, or PCA.",
              "Use PCA for fast linear compression and UMAP + HDBSCAN when clusters are non-linear or have unknown counts and outliers.",
              "Reduce 1536d text embeddings down to 15–50 dimensions before density clustering."
            ],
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
              "SVMs draw the widest possible separating boundary between classes using critical edge points (support vectors) and implicit Kernel projections, while k-NN stores all training rows and votes over the K nearest examples at query time.",
            mentalModel:
              "An SVM builds the widest possible highway separating red and blue houses without touching any house. k-NN skips studying altogether and flips through the entire textbook during the exam to copy the 5 most similar examples.",
            whatItIs:
              "Before deep networks and gradient boosted trees took over large datasets, margin and neighbor methods solved most classification tasks:\n\n" +
              "1. **Support Vector Machines (SVM):**\n" +
              "• Finds the dividing boundary that maximizes the empty margin (`2 / ||w||`) between the closest opposing examples, called **support vectors**.\n" +
              "• A slack penalty `C` allows a soft margin when noisy points overlap slightly.\n" +
              "• **The Kernel Trick (`RBF`, Polynomial):** Computes similarity as if data were projected into a much higher-dimensional space, without actually computing or storing those huge coordinates.\n\n" +
              "2. **k-Nearest Neighbors (k-NN):**\n" +
              "• Does zero work during training (`O(1)` fit—just memorizes the dataset).\n" +
              "• At prediction time, measures distance to stored points and outputs the majority label among the `K` closest neighbors.\n\n" +
              "3. **Why Modern Systems Replaced Them (Mostly):**\n" +
              "• Non-linear kernel SVMs scale quadratically to cubically (`O(N^2)` to `O(N^3)`) in training time, stalling past ~100k rows.\n" +
              "• Exact k-NN slows down linearly as data grows (`O(N * d)` per query), though **approximate k-NN graphs like HNSW** revived it inside modern vector databases for RAG!\n\n" +
              "**Concrete Kernel Trick Example (Bullseye Ring):**\n" +
              "Suppose red points sit inside a circle `x^2 + y^2 < 1` and blue points form an outer ring `x^2 + y^2 > 2`. No straight 2D line can separate them. An RBF kernel (`exp(-gamma * ||x - z||^2)`) implicitly lifts the points so a flat plane slices cleanly between inner red and outer blue.",
            whyItExists:
              "On small, clean, high-dimensional datasets (like genomics or specialized text under 50k rows), max-margin SVMs generalize reliably without overfitting.",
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
              explanation: "Wrapping StandardScaler inside a Pipeline keeps test statistics out of training scaling and prevents large-unit features from dominating distances."
            },
            tradeoffs:
              "• **Scale Sensitivity:** One unscaled feature ranging up to millions completely swamps RBF kernel and Euclidean k-NN distances.\n" +
              "• **Support Vector Bloat:** On noisy overlapping data, half the training set can become support vectors, making SVM predictions slow.",
            followUpQuestions: [
              {
                question: "How does `gamma` affect an RBF SVM?",
                answer: "High `gamma` shrinks each point's influence radius into tight islands around training dots (causing overfitting), whereas low `gamma` creates wide, smooth boundaries."
              },
              {
                question: "How do you pick between Linear Kernel (`LinearSVC`) and RBF Kernel on massive text datasets?",
                answer: "Sparse high-dimensional text (such as 50,000 TF-IDF columns) is usually already linearly separable, so `LinearSVC` trains in linear `O(N*d)` time and beats slow RBF kernels."
              }
            ],
            usedInProduction:
              "• LightGBM and Transformers replaced classic Kernel SVMs on large tabular and text tasks, while approximate k-NN algorithms (HNSW, FAISS, ScaNN) now power vector search across every modern RAG stack.",
            importantTakeaways: [
              "Always standardize features before training SVMs or distance-based k-NN.",
              "Kernel SVMs shine on small-to-medium clean datasets (< 50k rows), while `LinearSVC` handles massive sparse text.",
              "Exact k-NN is too slow at scale, but approximate k-NN (HNSW) is the backbone of vector databases."
            ],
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
              "Reinforcement learning models sequential control as a Markov Decision Process and maximizes long-term reward using value tables (Q-Learning) or stabilized policy updates (PPO and GRPO), which now drive reasoning LLM post-training.",
            mentalModel:
              "Value-based RL builds a treasure map rating how good every room is. Policy-gradient RL directly adjusts steering habits step by step, and PPO/GRPO act like guardrails that keep updates small so the model doesn't unlearn how to talk.",
            whatItIs:
              "Unlike supervised learning where every input has one known answer, RL learns from consequences over multiple steps:\n\n" +
              "1. **Markov Decision Process (`S, A, P, R, gamma`):**\n" +
              "• A formal loop of **State** (`S`), **Action** (`A`), transition probabilities (`P`), and **Reward** (`R`). The next state depends only on the current state and action.\n" +
              "• The discount factor `gamma` (`0.95–0.999`) values immediate rewards slightly more than distant uncertain ones.\n\n" +
              "2. **From Q-Learning to Policy Gradients (PPO):**\n" +
              "• **Q-Learning / DQN:** Estimates `Q(s, a)`—the expected future reward for taking action `a` in state `s`—and picks the highest value.\n" +
              "• **PPO (Proximal Policy Optimization):** Directly adjusts action probabilities (`pi(a | s)`) upward for moves that beat expectations (**Advantage**), while clipping the policy ratio within `[1 - eps, 1 + eps]` and adding a **KL penalty** so weights never drift recklessly far from the base model.\n\n" +
              "3. **GRPO (Group Relative Policy Optimization for LLMs):**\n" +
              "• PPO needs a second huge neural network (the **Value Critic**) just to estimate baseline expectations, doubling GPU memory.\n" +
              "• **GRPO** drops the Critic network completely: it samples a group of `G` candidate answers for the same prompt, scores each with a verifier, and computes Advantage relative to the group's own mean!\n\n" +
              "**Concrete Worked GRPO Step (Code-Fixing Agent):**\n" +
              "For one GitHub bug prompt, the LLM generates 4 patches: Patch A passes tests (`1`), Patch B fails (`0`), Patch C passes (`1`), Patch D fails (`0`). Group mean is `0.50` (std `0.58`), giving `+0.86` advantage to A & C and `-0.86` to B & D—reinforcing winning code paths with half the GPU memory of PPO.",
            whyItExists:
              "Supervised fine-tuning only teaches an LLM to imitate average human demonstrations. Reinforcement learning lets models explore multi-step reasoning paths and reinforce strategies verified objectively by compilers or math checkers.",
            internalWorking:
              "**Step-by-Step LLM RLVR / GRPO Training Loop:**\n" +
              "1. **Rollout Generation:** Sample `G` full reasoning + answer completions (`<think>...</think>`) per prompt from the active policy.\n" +
              "2. **Objective Scoring:** Run deterministic verifiers (unit test suites, math equivalence checkers, or format validators) to assign scalar rewards `r_1 ... r_G`.\n" +
              "3. **Group Baseline Normalization:** Compute relative advantage `A_i = (r_i - mean(r)) / (std(r) + eps)` with zero separate Critic model.\n" +
              "4. **Clipped Policy + KL Update:** Nudge token log-probabilities toward positive-advantage traces while clamping step size and penalizing KL divergence from the frozen reference checkpoint.",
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
              explanation: "GRPO replaces an expensive learned Value Critic network by comparing sibling rollouts for the same prompt against each other."
            },
            tradeoffs:
              "• **PPO Stability vs Memory Cost:** PPO reduces gradient variance with a Value Critic, but holding Policy, Reference, Critic, and Reward models in VRAM takes roughly 2x–4x the memory of GRPO.\n" +
              "• **Reward Hacking Risk:** Agents aggressively exploit loopholes in weak reward functions (such as writing verbose fluff or tampering with test files) unless rewards are strictly sandboxed.",
            followUpQuestions: [
              {
                question: "Why add a KL-divergence penalty during LLM RLHF/RLVR fine-tuning?",
                answer: "Without a KL anchor pulling weights near the initial SFT model, the policy drifts into unnatural gibberish that exploits reward-model quirks while losing fluent language."
              },
              {
                question: "What is Reward Hacking and give one real LLM example?",
                answer: "Reward hacking happens when an agent maximizes the proxy score without solving the task—for instance, modifying a unit test file to `assert True` in a coding sandbox to earn a pass reward. Mounting tests read-only prevents this."
              }
            ],
            usedInProduction:
              "• DeepSeek-R1 popularized GRPO against math compilers and coding test suites to unlock self-checking reasoning traces.\n" +
              "• AlphaZero, robotics controllers, and warehouse schedulers use Actor-Critic PPO variants.",
            importantTakeaways: [
              "PPO stabilizes policy updates via ratio clipping and KL penalties, at the cost of training a separate Value Critic network.",
              "GRPO eliminates the Critic network by scoring a group of completions per prompt against their group mean.",
              "Verifiable rewards (compilers, unit tests, math checkers) beat subjective reward models because they resist reward hacking."
            ],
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
              "Overfitting happens when a model memorizes training noise and fails on new data (low train error, high validation error), while underfitting fails to learn even basic patterns. Regularization limits model flexibility so it generalizes.",
            mentalModel:
              "Memorizing the exact answer key to a practice test (`1: A, 2: C...`) gets 100% on the practice sheet and fails the real exam. Learning the underlying formulas with a few constraints generalizes to new questions.",
            whatItIs:
              "Every training run walks a line between learning too little and memorizing too much:\n\n" +
              "1. **Underfitting vs. Overfitting:**\n" +
              "• **Underfitting:** High error on **both** training and validation sets. Fix it by increasing model capacity, adding better features, or training longer.\n" +
              "• **Overfitting:** Near-zero training error while validation error climbs. Fix it with more diverse data, simpler models, or regularization.\n\n" +
              "2. **Four Core Regularization Controls:**\n" +
              "• **L1 Regularization (Lasso):** Adds `lambda * sum(|w|)` to the loss, pushing weak feature weights all the way to `0.0` (automatic feature selection).\n" +
              "• **L2 Regularization (Ridge / Weight Decay):** Adds `lambda * sum(w^2)`, smoothly shrinking large weights so no single feature dominates.\n" +
              "• **Dropout:** Randomly zeroes hidden activations (`p = 0.1–0.5`) during each training batch so neurons cannot rely on fragile memorized shortcuts.\n" +
              "• **Early Stopping:** Saves checkpoints and halts training once validation loss stops improving for `patience` epochs.\n\n" +
              "**Concrete Curve Trace (Deep Network on 5,000 Rows):**\n" +
              "• **Epoch 5:** `Train Error = 8%`, `Val Error = 10%` (healthy learning).\n" +
              "• **Epoch 40:** `Train Error = 0.2%`, `Val Error = 19%` (classic overfitting!). Restoring the Epoch 12 checkpoint via Early Stopping and enabling `AdamW weight_decay=0.05` holds validation error down at `7.5%`.",
            whyItExists:
              "Real datasets always contain measurement noise, rare typos, and limited coverage. Optimizing pure training loss without constraints rewards memorizing random quirks that vanish in live traffic.",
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
              explanation: "Always switch to model.eval() before inference so PyTorch turns Dropout off and uses full scaled activations."
            },
            tradeoffs:
              "• **Over-Regularization:** Pushing `weight_decay` or Dropout too high starves model capacity and pushes an overfitting model straight into underfitting.\n" +
              "• **BatchNorm + Dropout Friction:** Putting strong Dropout directly before BatchNorm causes mean/variance mismatch between training and inference.",
            followUpQuestions: [
              {
                question: "Why does Double Descent happen in modern massive neural networks?",
                answer: "Once parameter count grows well past the point where training loss hits zero, gradient descent implicitly favors the smoothest minimum-norm interpolating curve, causing test error to drop a second time."
              },
              {
                question: "Why is decoupled weight decay (AdamW) better than L2 inside standard Adam?",
                answer: "Standard L2 scales the penalty by Adam's adaptive gradient variance (`1 / sqrt(v_t)`), weakening regularization on frequently updated weights. AdamW shrinks weights directly regardless of gradient scale."
              }
            ],
            usedInProduction:
              "• Frontier LLM pre-training relies on decoupled AdamW (`weight_decay = 0.1`), gradient clipping (`1.0`), and cosine learning-rate schedules rather than heavy Dropout.\n" +
              "• Enterprise XGBoost pipelines pair L2 leaf regularization (`reg_lambda`) with `early_stopping_rounds` on out-of-time splits.",
            importantTakeaways: [
              "Compare training and validation curves first: both high means underfitting; wide gap means overfitting.",
              "L1 zeros out useless features; L2 (or AdamW weight decay) smoothly shrinks all weights.",
              "Always call `model.eval()` during validation and serving so Dropout disables cleanly."
            ],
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
              "Generalization error splits into Bias (underfitting from overly rigid model assumptions), Variance (sensitivity to random training noise), and irreducible noise. Comparing Bayes/human baseline, train error, and validation error tells you which one to fix.",
            mentalModel:
              "Think of archery: High Bias shoots a tight cluster consistently off to the corner (wrong assumption). High Variance scatters arrows wildly around the center (memorizing noise). Good models cluster tightly on the bullseye.",
            whatItIs:
              "Before tuning hyperparameters or buying more labeled data, you need to know *why* your model is missing predictions:\n\n" +
              "1. **The Three Error Components:**\n" +
              "• **Bias:** Error from overly simple assumptions (e.g., fitting a straight line to curved sensor data).\n" +
              "• **Variance:** Error from fitting too tightly to quirks of one finite training sample.\n" +
              "• **Irreducible Bayes Noise:** Random real-world ambiguity (blurry images, contradictory human labels) that no model can beat.\n\n" +
              "2. **4-Step Curve Diagnosis Protocol:**\n" +
              "1. Put three numbers side by side: `Human / Bayes Baseline`, `Train Error`, and `Validation Error`.\n" +
              "2. **Large gap `Baseline -> Train` (High Bias):** Your model isn't even fitting the training set. Use a larger model, engineer richer features, or lower regularization.\n" +
              "3. **Large gap `Train -> Val` (High Variance):** Your model fits training data well but fails to generalize. Collect more data, add augmentation, increase regularization, or bag an ensemble.\n" +
              "4. **Both gaps are large:** Fix High Bias first (bigger architecture/features), then tame Variance.\n\n" +
              "**Concrete Diagnosis Example (Human Baseline = `2%` Error):**\n" +
              "• **Case A (`Train = 14%`, `Val = 15%`):** There is a `12%` gap from human performance to train error -> **High Bias**. Buying 10x more photos won't help; switch to a deeper model or better features.\n" +
              "• **Case B (`Train = 3%`, `Val = 18%`):** Train is close to human, but `Val - Train` is `15%` -> **High Variance**. Add data augmentation, weight decay, Dropout, or ensemble averaging.",
            whyItExists:
              "Guessing blindly wastes engineering weeks—teams frequently spend months gathering extra training labels for a High-Bias linear model that simply lacked the capacity or features to learn the pattern.",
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
              explanation: "Comparing Train Error against the Bayes/Human baseline isolates Bias, while Validation minus Train Error isolates Variance."
            },
            tradeoffs:
              "• **Data vs Capacity ROI:** Collecting 10x more labeled examples crushes High Variance cleanly, yet barely moves a High-Bias underfitting model.\n" +
              "• **Modern Over-Parameterized Nuance:** Very large neural networks can still generalize well even with zero training error (Double Descent), though the Train-vs-Val diagnostic gap remains essential in practice.",
            followUpQuestions: [
              {
                question: "How do Bagging and Boosting target Bias vs Variance differently?",
                answer: "Bagging (Random Forest) averages many deep low-bias trees to crush Variance, whereas Boosting (XGBoost) sequentially fits shallow trees to residual errors to crush Bias."
              },
              {
                question: "How does `k` in k-NN control Bias vs Variance?",
                answer: "Setting `k = 1` memorizes every noisy point (**Zero Bias, Extreme Variance**); setting `k = 500` averages huge neighborhoods into a flat boundary (**High Bias, Low Variance**)."
              }
            ],
            usedInProduction:
              "• Structured ML iteration loops across production vision and tabular teams always log Bayes/human error alongside train and validation splits before prioritizing data collection vs architecture changes.",
            importantTakeaways: [
              "Avoidable Bias = `Train Error - Human/Bayes Error`; Variance = `Validation Error - Train Error`.",
              "Fix High Bias with more capacity, better features, or less regularization.",
              "Fix High Variance with more training data, augmentation, regularization, or Bagging."
            ],
            relatedTopics: ["Overfitting & Regularization", "XGBoost & Gradient Boosting", "Cross-Validation"]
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
              "Avoid raw Accuracy on imbalanced datasets. Optimize Precision when false alarms hurt users, Recall when missed cases are costly, F1 to balance both, and PR-AUC over ROC-AUC whenever positive cases are rare (< 5%).",
            mentalModel:
              "If only 1 in 1,000 airport bags holds explosives, a broken scanner yelling \"SAFE\" every time gets 99.9% Accuracy while failing fatally. Recall catches every real threat; Precision stops constant false evacuations.",
            whatItIs:
              "Picking the right metric aligns your model with real business costs:\n\n" +
              "$$\\text{Precision} = \\frac{TP}{TP + FP}, \\qquad \\text{Recall} = \\frac{TP}{TP + FN}, \\qquad F_1 = \\frac{2 \\cdot \\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}$$\n\n" +
              "1. **Precision vs. Recall vs. F1:**\n" +
              "• **Precision (Alert Purity):** Of everything the model flagged positive, how many were truly positive? Crucial when false positives are painful (blocking legitimate shoppers or banning safe accounts).\n" +
              "• **Recall (Capture Rate):** Of all real positives in the world, how many did we catch? Crucial when misses are dangerous (cancer screening, fraud, safety filters).\n" +
              "• **F1 Score:** Harmonic mean of Precision and Recall, punishing extreme trade-offs.\n\n" +
              "2. **Threshold-Free Ranking Metrics (ROC-AUC vs. PR-AUC):**\n" +
              "• **ROC-AUC:** Plots True Positive Rate vs. False Positive Rate (`FP / (FP + TN)`). When `99.9%` of rows are true negatives (`TN`), huge `TN` values hide false alarms and make weak models look like `0.98`.\n" +
              "• **PR-AUC (Average Precision):** Plots Precision vs. Recall across every threshold. It ignores `TN` completely, exposing rare-class failures immediately.\n\n" +
              "**Worked Example (1,000 Logins: 10 Real Fraud, 990 Safe):**\n" +
              "Your detector flags 12 logins: 8 are real fraud (`TP = 8`), 4 are innocent users (`FP = 4`), and 2 frauds slipped past (`FN = 2`).\n" +
              "• **Precision:** `8 / (8 + 4) = 66.7%` (two-thirds of alerts are real fraud).\n" +
              "• **Recall:** `8 / (8 + 2) = 80.0%` (caught 80% of attacks).\n" +
              "• **Accuracy Trap:** Predicting ZERO fraud scores `990 / 1000 = 99.0%` Accuracy while catching nothing!",
            whyItExists:
              "Optimizing the wrong metric trains the wrong system behavior—either drowning operations teams and angry users in false lockouts, or silently letting rare high-cost failures slip through.",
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
              explanation: "Production pipelines often pick a probability cutoff along the Precision-Recall curve that satisfies a strict Recall SLA (like >= 90% capture)."
            },
            tradeoffs:
              "• **Precision-Recall Seesaw:** Raising your cutoff threshold increases Precision at the cost of lower Recall; only a stronger underlying model lifts the entire PR curve.\n" +
              "• **F1 Assumes Equal Cost:** Standard F1 weights Precision and Recall equally—if missing fraud costs 10x more than a manual review, optimize `F_beta` (`beta > 1`) or expected dollar loss instead.",
            followUpQuestions: [
              {
                question: "How do you measure ranking models in search or recommendations beyond binary metrics?",
                answer: "Use rank-aware list metrics like NDCG@K (Normalized Discounted Cumulative Gain) or MRR (Mean Reciprocal Rank), which give exponentially higher credit when relevant hits appear at positions 1–3 rather than 10."
              },
              {
                question: "Why can Log Loss (Cross-Entropy) drop cleanly even while Accuracy or ROC-AUC stays completely flat?",
                answer: "Accuracy and ROC-AUC only care about threshold crossings or relative rank order, whereas Log Loss rewards calibrating exact probabilities (for example, moving a true positive from `0.60` confidence to `0.92`)."
              }
            ],
            usedInProduction:
              "• Payment fraud gateways track `Precision @ Fixed Recall (e.g. 95%)` and PR-AUC daily across merchant segments.\n" +
              "• Search and RAG retrievers optimize Recall@50 first (don't miss the right document) and NDCG@5 after reranking.",
            importantTakeaways: [
              "Never use Accuracy when positive cases are rare; prefer PR-AUC.",
              "High Precision minimizes false alarms; high Recall minimizes missed positives.",
              "Always tune the decision threshold separately from training using your business cost matrix."
            ],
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
              "Data leakage happens when information unavailable at real prediction time sneaks into training features or preprocessing, producing fake 99% offline accuracy that collapses in production. Fold-isolated pipelines and time/group splits prevent it.",
            mentalModel:
              "Imagine trying to predict next week's stock prices while normalizing your training numbers using next month's peak price—your model secretly peeked into the future during the practice test.",
            whatItIs:
              "Data leakage is usually subtle, and almost always comes from one of three mistakes:\n\n" +
              "1. **Preprocessing Leakage:** Fitting `StandardScaler`, missing-value medians, PCA, or target encoders across the *entire* dataset before splitting Train and Test.\n" +
              "2. **Temporal (Look-Ahead) Leakage:** Randomly shuffling time-stamped rows so Wednesday's events sit in the training set while predicting Tuesday's outcome.\n" +
              "3. **Group / Entity Leakage:** Putting the same patient's scans or the same user's duplicate sessions in both Train and Validation folds, letting the model memorize the person instead of the signal.\n\n" +
              "**How to Guard Your Validation Pipeline:**\n" +
              "1. Wrap *all* scaling, imputation, and encoding inside an `sklearn.pipeline.Pipeline` so transformers fit strictly on each training fold.\n" +
              "2. Use **StratifiedKFold** for static imbalanced classes, and **GroupKFold** whenever multiple rows share a `user_id` or `patient_id`.\n" +
              "3. Use **TimeSeriesSplit** (expanding or sliding windows with an embargo gap) for any time-ordered data.\n\n" +
              "**Concrete Leakage Failure Example:**\n" +
              "An engineer fills missing ages with `df['age'].mean()` over the full CSV before `train_test_split`, or randomly shuffles 2021–2025 stock data. Offline validation AUC hits `0.97`, then crashes to `0.51` the morning it goes live.",
            whyItExists:
              "Feature and split leakage is the #1 reason models that look extraordinary in Jupyter notebooks fail miserably the day they hit real production traffic.",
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
              explanation: "StratifiedGroupKFold balances minority labels across folds while keeping every user's rows isolated to a single fold."
            },
            tradeoffs:
              "• **Time Splits vs Sample Count:** Strict out-of-time splits leave fewer samples in early training folds, yet they faithfully measure how your model handles real-world concept drift.",
            followUpQuestions: [
              {
                question: "Give a subtle example of Target Leakage from real database schemas.",
                answer: "Training a loan-default model on columns like `account_closed_reason` or `collections_call_count`, which only get populated *after* the customer has already defaulted."
              },
              {
                question: "How do you validate a model predicting customer churn across 5 years without temporal leakage?",
                answer: "Use expanding time-window splits: train on `[2021–2023]` and validate on `[2024 Q1]`, then expand to `[2021–2024 Q1]` -> `[2024 Q2]`, adding an embargo gap matching your prediction horizon."
              }
            ],
            usedInProduction:
              "• Production Feature Stores (Feast, Tecton) enforce point-in-time `AS-OF` joins mathematically so historical feature backfills never leak future table updates.",
            importantTakeaways: [
              "Always split data (or use Pipelines inside CV) before computing scalers, medians, or target encodings.",
              "Never randomly shuffle time-series data; always validate strictly out-of-time.",
              "Audit every column by asking: 'Was this exact value already recorded before the prediction moment?'"
            ],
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
              "Linear, SVM, and neural models need consistent numeric scaling, outlier compression, and dense encodings, whereas trees ignore monotonic scaling yet gain huge accuracy from domain ratios and consistent Feature Store definitions.",
            mentalModel:
              "Raw database columns are like unwashed groceries—Feature Engineering chops them into uniform units (scaling and encoding), and a Feature Store acts like a shared recipe book so offline training and live APIs prepare every ingredient identically.",
            whatItIs:
              "Different model families expect raw database columns to be prepared differently:\n\n" +
              "1. **Numeric Scaling:**\n" +
              "• **Linear / Neural / SVM / k-NN:** Sensitive to unit sizes (a `$500,000` income drowns out `age = 30`). Use `StandardScaler`, `RobustScaler`, or `log1p` on skewed counts and prices.\n" +
              "• **Decision Trees (XGBoost / Random Forest):** Invariant to monotonic scaling—splitting `income > 50k` works the same whether income is in dollars or standardized z-scores.\n\n" +
              "2. **Categorical Encoding & Missing Values:**\n" +
              "• **Low Cardinality (`<= 15` values):** One-Hot Encoding.\n" +
              "• **High Cardinality (`zip_code`, `user_id`):** Out-of-fold smoothed Target Encoding for tabular models, or `nn.Embedding` lookup tables for deep learning.\n" +
              "• **Missingness Indicator:** Add an explicit `is_missing` boolean flag whenever skipping a field itself carries signal (e.g., leaving optional credit fields blank).\n\n" +
              "3. **Feature Stores & Train-Serving Skew:**\n" +
              "• **Train-Serving Skew** happens when offline Spark/SQL batch jobs compute a feature slightly differently from online microservice code.\n" +
              "• **Feature Stores** compile one single definition into both an offline warehouse (for point-in-time backfills) and a low-latency online Redis store (for `< 10ms` live lookups).\n\n" +
              "**Concrete Mortgage Approval Feature Example:**\n" +
              "Raw columns give `annual_income = $120,000`, `loan_amount = $480,000`, and `zip = '94107'`. Engineer `debt_to_income = 480k / 120k = 4.0`, compress skewed dollars with `RobustScaler`, preserve missingness via `credit_score_missing = 1`, and encode `zip` with smoothed out-of-fold target encoding.",
            whyItExists:
              "Well-crafted domain features routinely deliver bigger accuracy gains than switching model architectures, while consistent Feature Stores prevent silent production bugs caused by mismatched offline/online formulas.",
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
              explanation: "ColumnTransformer isolates numeric and categorical pipelines cleanly, while add_indicator preserves information when values are missing."
            },
            tradeoffs:
              "• **Target Encoding Leakage Risk:** Unsmoothed target encoding memorizes training labels immediately; always compute means out-of-fold with Bayesian prior smoothing.\n" +
              "• **Feature Store Complexity:** Small single-service ML pipelines can share a Python library instead of adopting a full Feast/Tecton stack until real-time sliding aggregations demand it.",
            followUpQuestions: [
              {
                question: "What is Train-Serving Skew and how do Feature Stores eliminate it?",
                answer: "Skew occurs when offline batch SQL computes a feature differently than online serving code (such as different timezone cutoffs or null handling). Feature Stores share one canonical feature definition across both offline and online stores."
              },
              {
                question: "Why use Cyclical Sine/Cosine encoding for Hour-of-Day (`0..23`) in linear/neural models instead of raw integers?",
                answer: "Raw integers treat `23:00` and `00:00` as maximally far apart (`23 - 0 = 23`), whereas encoding `sin(2*pi*hr/24)` and `cos(2*pi*hr/24)` places `23:59` right next to `00:01` on a continuous circle."
              }
            ],
            usedInProduction:
              "• Uber Michelangelo and Airbnb Zipline use unified Feature Stores to serve real-time features like `rides_in_zone_last_10m` under 10ms while matching offline training snapshots.",
            importantTakeaways: [
              "Scale numeric features for linear/neural/distance models; focus on ratios and encodings for tree models.",
              "Add `missing_indicator` flags whenever missing values carry predictive meaning.",
              "Use shared pipelines or a Feature Store to prevent offline training and online serving formulas from drifting apart."
            ],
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
              "Grid Search wastes compute testing rigid combinations evenly, Random Search explores important parameters much more broadly, and Bayesian Optimization (Optuna) pairs smart probability modeling with early pruning of weak trials.",
            mentalModel:
              "Searching for oil by drilling an evenly spaced square grid wastes holes over empty rock. Random drilling tests unique coordinates everywhere, while Bayesian Optimization drills directly near the strongest seismic readings and stops dry holes early.",
            whatItIs:
              "Training large models with bad hyperparameters (`learning_rate`, `max_depth`, `weight_decay`) wastes GPU budget and hurts accuracy. Search strategies have evolved through three stages:\n\n" +
              "1. **Grid Search:**\n" +
              "• Tests every combination in a fixed Cartesian grid (`5 x 5 x 5 = 125` runs). It scales exponentially and wastes most runs repeating identical values on the few parameters that actually matter.\n\n" +
              "2. **Random Search:**\n" +
              "• Picks `N` random combinations. Because no two trials share exact coordinates, every single trial tests a brand-new learning rate and regularization value.\n\n" +
              "3. **Bayesian / TPE + Early Pruning (Optuna / ASHA):**\n" +
              "• **Surrogate Modeling (TPE):** Tracks past validation scores to suggest new combinations in promising regions (`Expected Improvement`).\n" +
              "• **Early Pruning (MedianPruner / Hyperband / ASHA):** Checks intermediate validation curves at Epochs 2–4 and kills hopeless runs immediately instead of paying for 50 wasted epochs.\n\n" +
              "**Concrete Budget Comparison (`25` Trials):**\n" +
              "A `5 x 5` Grid Search over `(lr, dropout)` only ever tests **5 unique learning rates**—if `lr` matters 10x more than `dropout`, 80% of runs are redundant. Sampling 25 log-uniform Optuna trials tests **25 distinct learning rates** while pruning losing trials early.",
            whyItExists:
              "GPU training runs cost real money and time; finding strong hyperparameters in 25 guided trials instead of 200 brute-force grid runs cuts cloud bills dramatically.",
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
              explanation: "Sampling learning rates on a log scale ensures small values (`1e-5..1e-4`) get explored just as thoroughly as larger ones (`1e-3..1e-2`)."
            },
            tradeoffs:
              "• **Sequential Dependency vs Parallel GPUs:** Classic Bayesian search picks one trial at a time; use asynchronous **ASHA / batched TPE** when sweeping across multi-GPU clusters.\n" +
              "• **Validation Overfitting:** Running thousands of hyperparameter trials against one tiny validation set overfits validation noise—always keep a separate untouched final test set.",
            followUpQuestions: [
              {
                question: "Why sample learning rates and regularization strengths on a log scale instead of linear scale?",
                answer: "On a linear `[1e-5, 1e-1]` interval, 90% of uniform samples fall inside `[0.01, 0.1]`, starving the critical `[1e-5, 1e-3]` range where deep networks actually converge."
              },
              {
                question: "Why can aggressive Median Pruning in Optuna occasionally kill good slower-starting runs?",
                answer: "Cosine schedules or heavily regularized models often trail early in Epochs 1–3 before overtaking simpler baselines later. Always configure `n_startup_trials` and `n_warmup_steps` before pruning begins."
              }
            ],
            usedInProduction:
              "• Ray Tune and Optuna power automated GPU hyperparameter sweeps across retraining pipelines at Meta, Uber, and Hugging Face.",
            importantTakeaways: [
              "Prefer Random Search or Optuna (TPE + Pruning) over Grid Search whenever tuning more than 2 parameters.",
              "Always sample learning rates and weight decay on a log-uniform scale.",
              "Optimize hyperparameters strictly on validation splits and evaluate once on a held-out test set."
            ],
            relatedTopics: ["Cross-Validation & Data Leakage", "Overfitting & Regularization", "Optimizers (SGD vs AdamW)"]
          }
        }
      ]
    }
  ]
};
