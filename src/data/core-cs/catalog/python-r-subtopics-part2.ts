import type { CoreCSConcept, CoreCSRevisionQuestion } from "@/types/core-cs";

export const PYR_MINING_VIZ_EXTRA_CONCEPTS: CoreCSConcept[] = [
  // --------------------------------------------------------------------------
  // 1. pyr-clustering-apriori
  // --------------------------------------------------------------------------
  {
    id: "pyr-clustering-apriori",
    title: "Clustering (K-Means, Hierarchical) & Association Rules (Apriori: Support, Confidence, Lift)",
    difficulty: "Intermediate",
    estimatedReadMins: 14,
    subtopic: "Data Mining & ML Evaluation",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — K-Means WCSS/inertia, linkage, Apriori Support/Confidence/Lift numericals" },
      { exam: "RBI", priority: "High", note: "Unsupervised learning and market-basket rule metrics" },
      { exam: "TRE", priority: "Moderate", note: "Clustering vs classification and Apriori downward-closure property" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**Unsupervised data mining** discovers hidden structure in unlabeled data. **K-Means** partitions observations into `k` spherical clusters by minimizing within-cluster sum of squares (WCSS / inertia); **Hierarchical Clustering** builds a nested **dendrogram** via agglomerative (bottom-up) or divisive (top-down) merging; and **Apriori Association Rule Mining** extracts `X -> Y` co-occurrence rules from transactional baskets using **Support**, **Confidence**, and **Lift**.",
    whyItExists:
      "When labeled ground truth (`y`) is absent—such as customer segmentation, anomalous trading-pattern grouping, or retail/financial cross-sell basket analysis—supervised classifiers cannot be trained. Clustering reveals natural groupings, while Apriori quantifies non-obvious co-occurrence strength beyond mere item popularity.",
    workedExample: {
      title: "Apriori Support, Confidence & Lift on 100 Transactions",
      scenario:
        "In 100 market baskets, `Bread` appears in 40, `Butter` appears in 30, and `{Bread, Butter}` appear together in 24. Evaluate the rule `Bread -> Butter`.",
      expectedOutcome:
        "Support(Bread -> Butter) = 24 / 100 = 0.24 (24%). Confidence(Bread -> Butter) = 24 / 40 = 0.60 (60%). Lift(Bread -> Butter) = 0.60 / 0.30 = 2.0 (> 1, strong positive association—buying Bread doubles the probability of buying Butter).",
    },
    visual: {
      title: "Unsupervised Mining Pipeline: K-Means, Hierarchical Dendrogram, and Apriori Pruning",
      caption: "K-Means iterates assignment and centroid updates; Hierarchical merges closest pairs; Apriori prunes infrequent supersets.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "km",
            title: "K-Means (Centroid)",
            subtitle: "Requires k upfront",
            items: [
              "1. Init k centroids (k-means++)",
              "2. Assign to nearest Euclidean centroid",
              "3. Recompute mean; minimize WCSS",
            ],
            tone: "accent",
          },
          {
            id: "hc",
            title: "Hierarchical (Agglomerative)",
            subtitle: "No k needed upfront",
            items: [
              "Start: n singleton clusters",
              "Merge closest by Single/Complete/Ward",
              "Cut dendrogram at height h",
            ],
            tone: "neutral",
          },
          {
            id: "ap",
            title: "Apriori (Market Basket)",
            subtitle: "Downward Closure",
            items: [
              "Freq itemsets: Support >= min_sup",
              "Prune supersets of infreq sets",
              "Filter rules: Conf & Lift > 1",
            ],
            tone: "success",
          },
        ],
        links: [
          { from: "km", to: "hc", label: "Spherical vs Nested" },
          { from: "hc", to: "ap", label: "Grouped vs Co-occurring" },
        ],
      },
      components: [
        { label: "K-Means WCSS / Elbow", desc: "Inertia always decreases as k increases; choose k at the Elbow bend or maximum Silhouette score." },
        { label: "Linkage Criteria", desc: "Single (min dist, chaining), Complete (max dist, compact), Average, and Ward (min variance increase)." },
        { label: "Apriori Anti-Monotone Property", desc: "If an itemset is infrequent, every superset containing it is guaranteed infrequent and pruned early." },
      ],
      walkthroughSteps: [
        "Standardize numeric features (`StandardScaler` / `scale()`) before K-Means or Hierarchical clustering so large-scale columns do not dominate Euclidean distance.",
        "Run K-Means across `k = 2..10` and inspect Elbow (`inertia_`) and Silhouette (`[-1, 1]`) to pick `k`.",
        "For Hierarchical clustering, compute linkage matrix and cut the dendrogram at the desired distance or cluster count `k`.",
        "For Apriori, encode baskets as a boolean matrix, mine frequent itemsets meeting `min_support`, then rank rules by `Lift > 1`.",
      ],
    },
    howItWorks:
      "### 1. K-Means Clustering (Lloyd's Algorithm)\n" +
      "1. Choose `k` initial centroids (prefer **k-means++** to spread initial centers and avoid poor local minima).\n" +
      "2. **Assignment Step**: Assign each point `x_i` to the cluster `C_j` with the nearest centroid using squared Euclidean distance.\n" +
      "3. **Update Step**: Recompute each centroid as the arithmetic mean of points in `C_j`.\n" +
      "4. Repeat until assignments stabilize or centroid shift falls below tolerance. **Feature scaling is mandatory** because Euclidean distance is scale-sensitive.\n\n" +
      "### 2. Choosing `k`: Elbow Method & Silhouette Score\n" +
      "- **Elbow (WCSS / Inertia)**: Sum of squared distances from points to their assigned centroid. Strictly non-increasing as `k` grows (`WCSS = 0` when `k = n`). Pick the inflection point.\n" +
      "- **Silhouette Score `s(i)`**: Ranges from `-1` (wrong cluster) to `+1` (well-separated, dense cluster); `0` means on the boundary.\n\n" +
      "### 3. Hierarchical Clustering (Agglomerative)\n" +
      "Starts with `n` individual points and iteratively merges the two closest clusters until 1 root cluster remains, producing a **dendrogram** (tree of merges). Time complexity is typically `O(n^2 log n)` or `O(n^3)` with `O(n^2)` pairwise distance memory—unsuitable for huge `n`.\n" +
      "- **Single Linkage** (min pairwise distance): handles elongated shapes but suffers from **chaining**.\n" +
      "- **Complete Linkage** (max pairwise distance): produces compact clusters, sensitive to outliers.\n" +
      "- **Ward's Linkage**: merges the pair that minimizes the total within-cluster variance increase (most similar to K-Means).\n\n" +
      "### 4. Association Rule Mining (Apriori)\n" +
      "Given transaction database `T` and rule `X -> Y` (where `X` and `Y` are disjoint itemsets):\n" +
      "- **Support(X -> Y)** = `P(X union Y)`: fraction of all transactions containing both `X` and `Y`.\n" +
      "- **Confidence(X -> Y)** = `P(Y | X) = Support(X union Y) / Support(X)`: conditional probability of `Y` given `X`.\n" +
      "- **Lift(X -> Y)** = `Confidence(X -> Y) / Support(Y) = P(X union Y) / (P(X) * P(Y))`: `> 1` indicates positive correlation, `= 1` independence, `< 1` negative/substitute relationship.\n" +
      "- **Apriori Principle (Downward Closure)**: Every non-empty subset of a frequent itemset must also be frequent; equivalently, any superset of an infrequent itemset is infrequent.",
    keyDetails: [
      "**Feature Scaling**: K-Means and Euclidean Hierarchical clustering MUST use standardized features (`StandardScaler` in Python, `scale()` in R) when variables have different units.",
      "**K-Means Assumptions**: Assumes roughly spherical, equal-variance clusters and uses means, making it sensitive to outliers (K-Medoids/PAM is the outlier-robust alternative).",
      "**Support & Lift Symmetry vs Confidence Asymmetry**: `Support(X -> Y) == Support(Y -> X)` and `Lift(X -> Y) == Lift(Y -> X)`, whereas `Confidence(X -> Y) != Confidence(Y -> X)` in general.",
      "**Confidence Trap**: High Confidence can be misleading if `Y` is already ubiquitous (`Support(Y)` is high); always verify `Lift > 1`.",
      "**Python & R Libraries**: Python uses `sklearn.cluster.KMeans`, `scipy.cluster.hierarchy`, and `mlxtend.frequent_patterns.apriori`; R uses base `kmeans()`, `hclust()`, and `arules::apriori()`.",
    ],
    formulas: [
      {
        id: "pyr-ca-f1",
        name: "K-Means Objective (WCSS / Inertia)",
        formula: "J = sum_{j=1..k} sum_{x in C_j} ||x - mu_j||^2",
        variables: "k = number of clusters, C_j = j-th cluster, mu_j = centroid (mean) of C_j",
        conditions: "Euclidean distance; monotonically decreases as k increases.",
        example: "If cluster 1 has points {2, 4} (mu=3) and cluster 2 has {10} (mu=10), WCSS = (2-3)^2 + (4-3)^2 + (10-10)^2 = 2.",
        examApplication: "Used in Elbow plots (`kmeans.inertia_` in scikit-learn, `tot.withinss` in R).",
      },
      {
        id: "pyr-ca-f2",
        name: "Silhouette Coefficient",
        formula: "s(i) = (b(i) - a(i)) / max(a(i), b(i))",
        variables: "a(i) = mean intra-cluster distance, b(i) = mean nearest-cluster distance",
        conditions: "-1 <= s(i) <= 1; undefined for k = 1.",
        example: "If a(i) = 0.2 and b(i) = 0.8, s(i) = (0.8 - 0.2) / 0.8 = 0.75 (strong clustering).",
        examApplication: "Compare cluster quality across candidate k values without needing true labels.",
      },
      {
        id: "pyr-ca-f3",
        name: "Apriori Support, Confidence, and Lift",
        formula: "Sup(X->Y) = cnt(X,Y)/N ; Conf(X->Y) = Sup(X,Y)/Sup(X) ; Lift(X->Y) = Conf(X->Y)/Sup(Y)",
        variables: "N = total transactions, X = antecedent, Y = consequent (X intersect Y = empty)",
        conditions: "Lift > 1 positive association; Lift = 1 independent; Lift < 1 negative association.",
        example: "N=200, cnt(A)=50, cnt(B)=40, cnt(A,B)=20 => Sup=0.10, Conf=20/50=0.40, Lift=0.40/0.20=2.0.",
        examApplication: "Direct numerical calculation in SEBI/RBI data analytics MCQs.",
      },
    ],
    examples: [
      {
        title: "K-Means & Agglomerative Clustering in Python (scikit-learn)",
        description: "Scale features, fit K-Means with k-means++, inspect inertia and silhouette score, and run Ward hierarchical clustering.",
        language: "python",
        code: `import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans, AgglomerativeClustering
from sklearn.metrics import silhouette_score

X = np.array([[10, 200], [12, 220], [11, 210], [80, 900], [85, 920], [82, 910]])
X_scaled = StandardScaler().fit_transform(X)

km = KMeans(n_clusters=2, init="k-means++", n_init=10, random_state=42)
labels = km.fit_predict(X_scaled)
print("Labels:", labels, "Inertia:", round(km.inertia_, 3))
print("Silhouette:", round(silhouette_score(X_scaled, labels), 3))

hc = AgglomerativeClustering(n_clusters=2, linkage="ward")
print("Ward labels:", hc.fit_predict(X_scaled))`,
        output: `Labels: [0 0 0 1 1 1] Inertia: 0.032
Silhouette: 0.961
Ward labels: [1 1 1 0 0 0]`,
      },
      {
        title: "K-Means, Hierarchical (hclust) & Apriori in R",
        description: "Run scaled kmeans(), Ward.D2 hclust() with cutree(), and arules::apriori() on a transaction list.",
        language: "r",
        code: `X <- scale(matrix(c(10,12,11,80,85,82, 200,220,210,900,920,910), ncol = 2))
set.seed(42)
km <- kmeans(X, centers = 2, nstart = 10)
cat("Cluster:", km$cluster, "TotWithinSS:", round(km$tot.withinss, 3), "\n")

hc <- hclust(dist(X, method = "euclidean"), method = "ward.D2")
cat("Cutree k=2:", cutree(hc, k = 2), "\n")

# Apriori with arules:
# library(arules)
# rules <- apriori(tx, parameter = list(supp = 0.2, conf = 0.6))
# inspect(sort(rules, by = "lift"))`,
        output: `Cluster: 1 1 1 2 2 2 TotWithinSS: 0.032 
Cutree k=2: 1 1 1 2 2 2`,
      },
    ],
    prosCons: {
      advantages: [
        "K-Means scales linearly O(n * k * t * d) to large datasets with simple centroid interpretation.",
        "Hierarchical clustering requires no upfront k and reveals multi-scale structure via dendrograms.",
        "Apriori produces human-readable if-then rules with exact Support/Confidence/Lift guarantees.",
      ],
      disadvantages: [
        "K-Means fails on non-convex shapes, requires k upfront, and is sensitive to outliers and scaling.",
        "Hierarchical clustering needs O(n^2) memory for the distance matrix and merges cannot be undone.",
        "Apriori can generate an exponential number of candidate itemsets when min_support is set too low.",
      ],
      useCases: [
        "Customer & investor segmentation, anomaly grouping, gene/document taxonomy, and cross-sell basket rules.",
      ],
    },
    examPoints: [
      "As k increases in K-Means, WCSS (inertia) ALWAYS decreases or stays equal, reaching 0 when k = n.",
      "Lift(X -> Y) = 1 means X and Y are statistically independent; Lift > 1 means positive association.",
      "Apriori Downward Closure: if {A, B} is infrequent, {A, B, C} CANNOT be frequent.",
      "In R `hclust()`, `method = \"ward.D2\"` uses squared Euclidean distances matching true Ward's criterion (whereas `\"ward.D\"` does not square distances).",
    ],
    relatedConceptIds: ["pyr-eval-metrics", "algo-da-eda-stats", "algo-da-python-pandas-r"],
    quickRevision: [
      {
        id: "pyr-ca-q1",
        type: "Numerical",
        difficulty: "Intermediate",
        subtopic: "Apriori Metrics",
        question: "In 200 transactions, item A appears 50 times, item B appears 80 times, and {A, B} appear together 30 times. What are Support(A -> B), Confidence(A -> B), and Lift(A -> B)?",
        options: [
          "Support = 0.15, Confidence = 0.60, Lift = 1.50",
          "Support = 0.15, Confidence = 0.375, Lift = 1.50",
          "Support = 0.25, Confidence = 0.60, Lift = 0.75",
          "Support = 0.15, Confidence = 0.60, Lift = 0.40",
        ],
        correctOptionIndex: 0,
        answer: "Support = 0.15, Confidence = 0.60, Lift = 1.50",
        explanation: "Support = 30/200 = 0.15. Confidence(A -> B) = 30/50 = 0.60. Support(B) = 80/200 = 0.40, so Lift = 0.60 / 0.40 = 1.50.",
      },
      {
        id: "pyr-ca-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        subtopic: "Apriori Downward Closure",
        question: "Which statement accurately describes the Apriori downward-closure (anti-monotonicity) property?",
        options: [
          "Every subset of a frequent itemset must also be frequent",
          "Every superset of a frequent itemset must also be frequent",
          "If a rule has Confidence >= 0.8, its Lift must be > 1",
          "Support(X -> Y) is always strictly greater than Confidence(X -> Y)",
        ],
        correctOptionIndex: 0,
        answer: "Every subset of a frequent itemset must also be frequent",
        explanation: "Support can only stay equal or shrink as items are added, so all subsets of a frequent itemset are frequent, and all supersets of an infrequent itemset are infrequent.",
      },
      {
        id: "pyr-ca-q3",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "K-Means & WCSS",
        question: "What happens to K-Means Within-Cluster Sum of Squares (WCSS / inertia) as k increases from 1 to n (number of distinct points)?",
        options: [
          "WCSS monotonically decreases and reaches 0 at k = n",
          "WCSS increases linearly until k = n/2, then drops",
          "WCSS reaches its global minimum at the Elbow point and rises afterward",
          "WCSS remains constant once features are standardized",
        ],
        correctOptionIndex: 0,
        answer: "WCSS monotonically decreases and reaches 0 at k = n",
        explanation: "Adding more centroids can never increase the minimum squared distance from points to their nearest centroid; at k = n, each point is its own centroid so WCSS = 0.",
      },
      {
        id: "pyr-ca-q4",
        type: "Comparison",
        difficulty: "Intermediate",
        subtopic: "Hierarchical Linkage",
        question: "Which hierarchical clustering linkage criterion is prone to the 'chaining effect' (forming long, straggly clusters via bridge points)?",
        options: [
          "Single linkage (minimum pairwise distance)",
          "Complete linkage (maximum pairwise distance)",
          "Ward linkage (minimum variance increase)",
          "Centroid linkage",
        ],
        correctOptionIndex: 0,
        answer: "Single linkage (minimum pairwise distance)",
        explanation: "Single linkage merges clusters based on the closest single pair of points, so a chain of intermediate points can bridge two otherwise distant clusters.",
      },
      {
        id: "pyr-ca-q5",
        type: "Scenario",
        difficulty: "Intermediate",
        subtopic: "Feature Scaling in Clustering",
        question: "A dataset has `Age` (20-65) and `Annual_Income` (300,000-2,500,000). If you run K-Means without scaling, what happens?",
        options: [
          "Annual_Income dominates Euclidean distance and Age has negligible effect on clusters",
          "K-Means automatically standardizes columns to z-scores internally",
          "Age dominates because smaller numbers have larger inverse weights",
          "K-Means throws a ValueError in scikit-learn",
        ],
        correctOptionIndex: 0,
        answer: "Annual_Income dominates Euclidean distance and Age has negligible effect on clusters",
        explanation: "Euclidean distance squares raw coordinate differences; differences of 100,000 in income completely overwhelm differences of 10 in age unless features are scaled.",
      },
      {
        id: "pyr-ca-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        subtopic: "Silhouette Score",
        question: "For point i, mean intra-cluster distance a(i) = 1.5 and mean nearest-cluster distance b(i) = 6.0. What is its Silhouette score s(i)?",
        options: [
          "0.75",
          "0.25",
          "4.50",
          "-0.75",
        ],
        correctOptionIndex: 0,
        answer: "0.75",
        explanation: "s(i) = (b(i) - a(i)) / max(a(i), b(i)) = (6.0 - 1.5) / 6.0 = 4.5 / 6.0 = 0.75.",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 2. pyr-eval-metrics
  // --------------------------------------------------------------------------
  {
    id: "pyr-eval-metrics",
    title: "Model Evaluation: Confusion Matrix, Precision, Recall, F1-Score & ROC-AUC",
    difficulty: "Intermediate",
    estimatedReadMins: 13,
    subtopic: "Data Mining & ML Evaluation",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — Confusion Matrix numericals, Accuracy paradox on imbalanced data, ROC-AUC" },
      { exam: "RBI", priority: "High", note: "Precision vs Recall trade-off in fraud/default detection" },
      { exam: "TRE", priority: "Moderate", note: "Classification metric definitions and harmonic mean F1" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "A **Confusion Matrix** tabulates a classifier's predictions against true labels into **TP** (True Positive), **TN** (True Negative), **FP** (False Positive / Type I Error), and **FN** (False Negative / Type II Error). From these counts we derive **Accuracy**, **Precision**, **Recall (Sensitivity / TPR)**, **Specificity (TNR)**, **F1-Score** (harmonic mean of Precision and Recall), and threshold-independent **ROC-AUC**.",
    whyItExists:
      "Raw **Accuracy** fails catastrophically on imbalanced datasets (e.g., 99% legitimate transactions, 1% fraud: a trivial model predicting all-legitimate gets 99% accuracy while catching 0% of fraud). Precision, Recall, F1, and ROC-AUC measure actual detection quality under asymmetric error costs.",
    workedExample: {
      title: "Confusion Matrix Metrics on Imbalanced Fraud Detection",
      scenario:
        "Out of 1,000 transactions (100 Fraud = Positive, 900 Legit = Negative), a model predicts TP = 80, FN = 20, FP = 40, TN = 860.",
      expectedOutcome:
        "Accuracy = (80 + 860) / 1000 = 0.94 (94%). Precision = 80 / (80 + 40) = 0.667 (66.7%). Recall = 80 / (80 + 20) = 0.80 (80%). Specificity = 860 / (860 + 40) = 0.956. F1 = 2 * (0.667 * 0.80) / (0.667 + 0.80) = 0.727.",
    },
    visual: {
      title: "2x2 Confusion Matrix Layout & Derived Rates",
      caption: "Rows represent Actual classes; Columns represent Predicted classes (scikit-learn convention).",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["Actual: Positive (1)", "Actual: Negative (0)"],
        colHeaders: ["Predicted: Positive (1)", "Predicted: Negative (0)"],
        cells: [
          [
            { value: "TP (True Positive)", highlight: "success" },
            { value: "FN (False Negative / Type II)", highlight: "warn" },
          ],
          [
            { value: "FP (False Positive / Type I)", highlight: "warn" },
            { value: "TN (True Negative)", highlight: "accent" },
          ],
        ],
        footnote: "Precision = TP/(TP+FP) | Recall (TPR) = TP/(TP+FN) | FPR = FP/(FP+TN) = 1 - Specificity",
      },
      components: [
        { label: "Precision (PPV)", desc: "Among all predicted Positives, how many are truly Positive? Controls False Alarms (FP)." },
        { label: "Recall (Sensitivity / TPR)", desc: "Among all actual Positives, how many did we catch? Controls Missed Detections (FN)." },
        { label: "ROC Curve & AUC", desc: "Plots TPR vs FPR across all probability thresholds [0, 1]; AUC = 0.5 is random, 1.0 is perfect." },
      ],
      walkthroughSteps: [
        "Build the 2x2 matrix comparing `y_true` and `y_pred` at the chosen threshold (default 0.5).",
        "Compute Precision when False Positives are costly (e.g., spam filter blocking real email).",
        "Compute Recall when False Negatives are costly (e.g., cancer screening, insider-trading/fraud alert).",
        "Use F1-Score for a balanced single metric, and ROC-AUC (or PR-AUC for severe imbalance) to evaluate probability ranking across all thresholds.",
      ],
    },
    howItWorks:
      "### 1. Core Confusion Matrix Metrics\n" +
      "- **Accuracy** = `(TP + TN) / (TP + TN + FP + FN)`: Misleading when classes are imbalanced (**Accuracy Paradox**).\n" +
      "- **Precision** = `TP / (TP + FP)`: High precision means few False Positives.\n" +
      "- **Recall (Sensitivity / TPR)** = `TP / (TP + FN)`: High recall means few False Negatives.\n" +
      "- **Specificity (TNR)** = `TN / (TN + FP)`: True Negative Rate; note `FPR = 1 - Specificity = FP / (FP + TN)`.\n" +
      "- **F1-Score** = `2 * Precision * Recall / (Precision + Recall)`: The **harmonic mean**, which penalizes extreme imbalances between Precision and Recall far more heavily than the arithmetic mean.\n\n" +
      "### 2. Precision-Recall Trade-off & Thresholding\n" +
      "Lowering the classification threshold (e.g., from `0.5` to `0.2`) predicts Positive more often: **Recall increases (or stays same)** while **Precision typically drops** (more FPs). Raising the threshold increases Precision at the expense of Recall.\n\n" +
      "### 3. ROC Curve & ROC-AUC\n" +
      "- **ROC Curve**: Plots `TPR` (y-axis) against `FPR` (x-axis) as the decision threshold varies from `1` down to `0`.\n" +
      "- **AUC Interpretation**: Probability that a randomly chosen actual Positive receives a higher predicted score than a randomly chosen actual Negative.\n" +
      "- **Benchmarks**: `AUC = 1.0` (perfect), `AUC = 0.5` (diagonal random guesser), `AUC < 0.5` (worse than random; inverting predictions flips `AUC` to `1 - AUC`).\n" +
      "- **ROC-AUC vs PR-AUC**: Under extreme class imbalance (e.g., 0.1% positive), `FPR` stays tiny because `TN` is huge, making ROC-AUC look overly optimistic; **Precision-Recall AUC (PR-AUC)** is more informative there.",
    keyDetails: [
      "**Type I vs Type II**: `FP` is Type I error (false alarm); `FN` is Type II error (missed detection).",
      "**Harmonic Mean Property**: If `Precision = 1.0` and `Recall = 0.0`, arithmetic mean is `0.50`, but `F1 = 0.0` (harmonic mean is pulled toward the smaller number).",
      "**scikit-learn Matrix Orientation**: `confusion_matrix(y_true, y_pred)` puts `y_true` on rows and `y_pred` on columns (`[[TN, FP], [FN, TP]]` for labels `[0, 1]`).",
      "**R `caret::confusionMatrix()` Orientation**: By default puts `Prediction` on rows and `Reference` (actual) on columns—the transpose of scikit-learn!",
      "**Threshold Invariance**: Accuracy, Precision, Recall, and F1 depend on a hard threshold (`0.5`), whereas **ROC-AUC** evaluates the raw probability scores across *all* thresholds.",
    ],
    formulas: [
      {
        id: "pyr-em-f1",
        name: "Precision, Recall, and Specificity",
        formula: "Precision = TP/(TP+FP) ; Recall (TPR) = TP/(TP+FN) ; Specificity (TNR) = TN/(TN+FP)",
        variables: "TP = True Pos, FP = False Pos, FN = False Neg, TN = True Neg",
        conditions: "Denominators must be > 0.",
        example: "TP=45, FP=5, FN=15, TN=35 => Prec = 45/50 = 0.90, Rec = 45/60 = 0.75, Spec = 35/40 = 0.875.",
        examApplication: "Core numericals in SEBI/RBI Phase I.",
      },
      {
        id: "pyr-em-f2",
        name: "F1-Score (and F-beta)",
        formula: "F1 = 2 * P * R / (P + R) = 2*TP / (2*TP + FP + FN)",
        variables: "P = Precision, R = Recall",
        conditions: "F1 <= (P + R) / 2 always; equality only when P = R.",
        example: "P = 0.80, R = 0.50 => F1 = 2 * 0.40 / 1.30 = 0.615.",
        examApplication: "Comparing harmonic vs arithmetic mean traps.",
      },
      {
        id: "pyr-em-f3",
        name: "FPR and ROC-AUC",
        formula: "FPR = FP / (FP + TN) = 1 - Specificity ; AUC = P(score(X+) > score(X-))",
        variables: "X+ = random positive instance, X- = random negative instance",
        conditions: "ROC-AUC = 0.5 for random classifier; 1.0 for perfect ranking.",
        example: "Specificity = 0.92 => FPR = 1 - 0.92 = 0.08.",
        examApplication: "Interpreting ROC curves and threshold shifts.",
      },
    ],
    examples: [
      {
        title: "Confusion Matrix, Classification Report & ROC-AUC in Python",
        description: "Compute confusion matrix, precision, recall, F1, and ROC-AUC from ground truth and predicted probabilities.",
        language: "python",
        code: `from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score, roc_auc_score

y_true = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
y_prob = [0.92, 0.81, 0.60, 0.35, 0.70, 0.25, 0.15, 0.10, 0.05, 0.02]
y_pred = [1 if p >= 0.5 else 0 for p in y_prob]

print("CM:\n", confusion_matrix(y_true, y_pred))
print("Precision:", round(precision_score(y_true, y_pred), 3))
print("Recall:", round(recall_score(y_true, y_pred), 3))
print("F1:", round(f1_score(y_true, y_pred), 3))
print("ROC-AUC:", round(roc_auc_score(y_true, y_prob), 3))`,
        output: `CM:
 [[5 1]
 [1 3]]
Precision: 0.75
Recall: 0.75
F1: 0.75
ROC-AUC: 0.917`,
      },
      {
        title: "Confusion Matrix & Metrics in Base R",
        description: "Build a confusion matrix with table() and compute Precision, Recall, Specificity, and F1 without external packages.",
        language: "r",
        code: `y_true <- c(1, 1, 1, 1, 0, 0, 0, 0, 0, 0)
y_prob <- c(0.92, 0.81, 0.60, 0.35, 0.70, 0.25, 0.15, 0.10, 0.05, 0.02)
y_pred <- ifelse(y_prob >= 0.5, 1, 0)

cm <- table(Actual = y_true, Predicted = y_pred)
TP <- cm["1", "1"]; FN <- cm["1", "0"]
FP <- cm["0", "1"]; TN <- cm["0", "0"]

prec <- TP / (TP + FP)
rec  <- TP / (TP + FN)
f1   <- 2 * prec * rec / (prec + rec)
cat("Precision:", prec, "Recall:", rec, "F1:", f1, "\n")`,
        output: `Precision: 0.75 Recall: 0.75 F1: 0.75`,
      },
    ],
    prosCons: {
      advantages: [
        "Confusion matrix decomposes errors into FP vs FN so business costs can be aligned.",
        "ROC-AUC evaluates ranking quality across all thresholds without committing to 0.5.",
      ],
      disadvantages: [
        "Accuracy is deceptive on imbalanced classes.",
        "ROC-AUC can look overly optimistic when negatives vastly outnumber positives (prefer PR-AUC).",
      ],
      useCases: [
        "Fraud detection, credit default scoring, medical diagnosis, and churn prediction.",
      ],
    },
    examPoints: [
      "Accuracy Paradox: 99% accuracy on a 99:1 imbalanced dataset can still have Recall = 0.",
      "F1-Score is the harmonic mean `2PR / (P + R)`, never the arithmetic mean `(P + R) / 2`.",
      "ROC curve axes: Y-axis = True Positive Rate (Recall), X-axis = False Positive Rate (1 - Specificity).",
      "Lowering the probability threshold generally increases Recall and decreases Precision.",
    ],
    relatedConceptIds: ["pyr-clustering-apriori", "algo-da-correlation-regression", "algo-da-eda-stats"],
    quickRevision: [
      {
        id: "pyr-em-q1",
        type: "Numerical",
        difficulty: "Beginner",
        subtopic: "Confusion Matrix Metrics",
        question: "A classifier yields TP = 60, FP = 20, FN = 40, TN = 80. What are Precision and Recall?",
        options: [
          "Precision = 0.75, Recall = 0.60",
          "Precision = 0.60, Recall = 0.75",
          "Precision = 0.70, Recall = 0.80",
          "Precision = 0.80, Recall = 0.60",
        ],
        correctOptionIndex: 0,
        answer: "Precision = 0.75, Recall = 0.60",
        explanation: "Precision = TP / (TP + FP) = 60 / (60 + 20) = 60/80 = 0.75. Recall = TP / (TP + FN) = 60 / (60 + 40) = 60/100 = 0.60.",
      },
      {
        id: "pyr-em-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        subtopic: "F1-Score",
        question: "If Precision = 0.90 and Recall = 0.10, what is the F1-Score (to 2 decimal places)?",
        options: [
          "0.18",
          "0.50",
          "0.30",
          "0.09",
        ],
        correctOptionIndex: 0,
        answer: "0.18",
        explanation: "F1 = 2 * 0.90 * 0.10 / (0.90 + 0.10) = 0.18 / 1.00 = 0.18 (much lower than the arithmetic mean 0.50).",
      },
      {
        id: "pyr-em-q3",
        type: "Scenario",
        difficulty: "Intermediate",
        subtopic: "Metric Selection",
        question: "In an anti-money-laundering (AML) system, missing a true fraudulent transaction is 50x more costly than flagging a legitimate one for manual review. Which metric should be prioritized?",
        options: [
          "Recall (Sensitivity / TPR)",
          "Specificity (TNR)",
          "Accuracy",
          "Precision",
        ],
        correctOptionIndex: 0,
        answer: "Recall (Sensitivity / TPR)",
        explanation: "Minimizing False Negatives (missed fraud) corresponds to maximizing Recall = TP / (TP + FN).",
      },
      {
        id: "pyr-em-q4",
        type: "Conceptual",
        difficulty: "Intermediate",
        subtopic: "ROC Curve",
        question: "What are the Y-axis and X-axis of a standard ROC curve?",
        options: [
          "Y-axis: True Positive Rate (Recall); X-axis: False Positive Rate (1 - Specificity)",
          "Y-axis: Precision; X-axis: Recall",
          "Y-axis: Accuracy; X-axis: Threshold",
          "Y-axis: False Positive Rate; X-axis: True Negative Rate",
        ],
        correctOptionIndex: 0,
        answer: "Y-axis: True Positive Rate (Recall); X-axis: False Positive Rate (1 - Specificity)",
        explanation: "ROC plots TPR against FPR = FP / (FP + TN) = 1 - Specificity across all classification thresholds.",
      },
      {
        id: "pyr-em-q5",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "ROC-AUC Interpretation",
        question: "A binary classifier achieves ROC-AUC = 0.50 on a balanced test set. What does this indicate?",
        options: [
          "The model has no discrimination ability—equivalent to random guessing",
          "The model achieves 50% Precision and 100% Recall",
          "The model is overfitting the training set",
          "Exactly half of the features have zero variance",
        ],
        correctOptionIndex: 0,
        answer: "The model has no discrimination ability—equivalent to random guessing",
        explanation: "An ROC-AUC of 0.50 corresponds to the diagonal line TPR = FPR, meaning random ranking of positives vs negatives.",
      },
      {
        id: "pyr-em-q6",
        type: "Comparison",
        difficulty: "Intermediate",
        subtopic: "Imbalanced Data Evaluation",
        question: "Why is Accuracy unreliable when 99.5% of samples belong to the Negative class?",
        options: [
          "A naive classifier predicting Negative for every sample still achieves 99.5% Accuracy with 0% Recall",
          "Accuracy cannot be computed when TP = 0",
          "Accuracy equals Precision on imbalanced datasets",
          "Accuracy ignores True Negatives in its numerator",
        ],
        correctOptionIndex: 0,
        answer: "A naive classifier predicting Negative for every sample still achieves 99.5% Accuracy with 0% Recall",
        explanation: "This is the Accuracy Paradox: majority-class predictions inflate (TP+TN)/N even when minority-class Recall is zero.",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 3. pyr-charts-relational
  // --------------------------------------------------------------------------
  {
    id: "pyr-charts-relational",
    title: "Relational & Comparison Charts (Scatter, Line, Bar, Heatmap) in Matplotlib/Seaborn/ggplot2",
    difficulty: "Beginner",
    estimatedReadMins: 12,
    subtopic: "Data Visualization & EDA",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — Chart-to-data-type matching, Matplotlib/Seaborn/ggplot2 syntax" },
      { exam: "RBI", priority: "Moderate", note: "Selecting correct plot for categorical, temporal, and correlation analysis" },
      { exam: "TRE", priority: "Moderate", note: "Visualization primitives and Grammar of Graphics" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**Relational and comparison charts** encode quantitative and categorical relationships visually: **Scatter plots** reveal bivariate correlation/clusters between two continuous variables; **Line charts** track continuous trends over ordered sequences (time series); **Bar charts** compare discrete categories; and **Heatmaps** encode 2D matrix magnitudes (such as correlation matrices) via color intensity.",
    whyItExists:
      "Summary statistics alone can deceive—**Anscombe's Quartet** proves four completely different datasets can share identical mean, variance, and Pearson `r = 0.816` yet look totally different when plotted. Matching the right chart to variable types (continuous vs categorical vs temporal) prevents visual distortion.",
    workedExample: {
      title: "Choosing the Right Chart for Four Analytics Tasks",
      scenario:
        "You have: (1) Daily Nifty closing price over 250 days, (2) Height vs Weight of 500 people, (3) Total sales across 5 regions, (4) Pairwise correlation across 8 numeric features.",
      expectedOutcome:
        "(1) Line chart (ordered time series), (2) Scatter plot (two continuous variables), (3) Bar chart (categorical comparison; zero-based axis), (4) Annotated Heatmap (2D matrix of `[-1, 1]` correlations).",
    },
    visual: {
      title: "Chart Selection Matrix Across Matplotlib, Seaborn, and ggplot2",
      caption: "Match variable types to the right geometric mark and library API.",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["Scatter Plot", "Line Chart", "Bar Chart", "Heatmap"],
        colHeaders: ["Variable Types", "Matplotlib", "Seaborn", "R ggplot2"],
        cells: [
          [
            { value: "2 Continuous (X, Y)", highlight: "accent" },
            { value: "plt.scatter(x, y)", highlight: "dim" },
            { value: "sns.scatterplot()", highlight: "dim" },
            { value: "geom_point()", highlight: "success" },
          ],
          [
            { value: "Time / Ordered X + Cont Y", highlight: "accent" },
            { value: "plt.plot(x, y)", highlight: "dim" },
            { value: "sns.lineplot()", highlight: "dim" },
            { value: "geom_line()", highlight: "success" },
          ],
          [
            { value: "Categorical + Numeric", highlight: "accent" },
            { value: "plt.bar(cat, val)", highlight: "dim" },
            { value: "sns.barplot() / countplot()", highlight: "dim" },
            { value: "geom_col() / geom_bar()", highlight: "success" },
          ],
          [
            { value: "2D Matrix (e.g. corr)", highlight: "accent" },
            { value: "plt.imshow(mat)", highlight: "dim" },
            { value: "sns.heatmap(df.corr(), annot=True)", highlight: "dim" },
            { value: "geom_tile()", highlight: "success" },
          ],
        ],
        footnote: "In ggplot2: geom_bar() counts rows by default (stat='count'); geom_col() plots pre-aggregated y values (stat='identity').",
      },
      components: [
        { label: "Scatter Plot", desc: "Shows linear/non-linear correlation, clusters, and outliers; add `hue`/`color` for a 3rd categorical dimension." },
        { label: "Line Chart", desc: "Implies continuity between adjacent X points—never use for unordered categories." },
        { label: "Bar vs Histogram", desc: "Bar charts compare discrete categories with gaps between bars; histograms bin a single continuous variable with touching bars." },
      ],
      walkthroughSteps: [
        "Identify variable types: Continuous vs Categorical vs Time-ordered.",
        "In Matplotlib, prefer the object-oriented API (`fig, ax = plt.subplots()`) over global `plt.*` state for multi-panel layouts.",
        "In Seaborn, pass a Pandas `DataFrame` to `data=` and map columns to `x`, `y`, and `hue`.",
        "In R `ggplot2`, compose layers with `+`: `ggplot(df, aes(x, y)) + geom_*() + labs(...)`.",
      ],
    },
    howItWorks:
      "### 1. Python Visualization Stack: Matplotlib vs Seaborn\n" +
      "- **Matplotlib**: Low-level, imperative (`plt.plot`) or object-oriented (`fig, ax = plt.subplots()`). Controls every tick, spine, and annotation.\n" +
      "- **Seaborn**: High-level statistical wrapper built on Matplotlib. Integrates natively with Pandas DataFrames (`sns.scatterplot(data=df, x=..., y=..., hue=...)`) and computes aggregations automatically (`sns.barplot` shows mean + 95% confidence interval by default).\n\n" +
      "### 2. R Visualization Stack: Base R vs `ggplot2` (Grammar of Graphics)\n" +
      "- **Base R**: `plot(x, y)` (scatter), `plot(x, y, type='l')` (line), `barplot()`, `heatmap()`.\n" +
      "- **ggplot2**: Declarative layers joined by `+` (**NOT** `%>%`!): `ggplot(data, aes(x = ..., y = ..., color = ...)) + geom_point()`.\n" +
      "- **Critical `ggplot2` Trap**: `geom_bar()` counts occurrences of `x` (`stat = 'count'`) and rejects `y` unless `stat = 'identity'` is passed; **`geom_col()`** directly plots pre-computed `y` heights.\n\n" +
      "### 3. Visual Integrity Rules\n" +
      "- **Bar Charts MUST start at zero** on the value axis so bar lengths stay proportional to values.\n" +
      "- **Heatmaps** use sequential colormaps (`viridis`) for `[0, max]` counts and **diverging colormaps** (`coolwarm`, `RdBu`) centered at `0` for `[-1, +1]` correlations.",
    keyDetails: [
      "**`geom_bar()` vs `geom_col()`**: `geom_bar()` takes only `x` and counts rows; `geom_col()` takes `x` and `y` for pre-aggregated values.",
      "**`+` vs `%>%` in ggplot2**: Data piping uses `%>%` or `|>`, but adding layers in `ggplot(...)` MUST use `+`.",
      "**`sns.barplot()` Default**: Plots the **mean** per category with a 95% CI error bar; `sns.countplot()` plots raw row counts (like `geom_bar()`).",
      "**Bar Chart vs Histogram**: Bar charts have gaps and unordered/discrete categories; histograms have touching bins over a continuous numeric axis.",
      "**Anscombe's Quartet**: Always plot bivariate data—identical `mean`, `sd`, and Pearson `r` can hide quadratic curves or single-point outliers.",
    ],
    formulas: [
      {
        id: "pyr-cr-f1",
        name: "Grammar of Graphics Layer Equation (ggplot2)",
        formula: "Plot = Data + Aesthetics(aes) + Geometry(geom_*) + Facets/Scales/Theme",
        variables: "Data = data.frame, aes = visual mappings (x, y, color, size), geom = marks",
        conditions: "Layers are combined with + operator.",
        example: "ggplot(mtcars, aes(wt, mpg, color = factor(cyl))) + geom_point() + theme_minimal()",
        examApplication: "Predicting valid vs invalid ggplot2 code snippets.",
      },
    ],
    examples: [
      {
        title: "Matplotlib OO API & Seaborn Correlation Heatmap (Python)",
        description: "Create a scatter plot with Matplotlib OO axes and an annotated correlation heatmap with Seaborn.",
        language: "python",
        code: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.DataFrame({"ad_spend": [10, 20, 30, 40], "sales": [25, 48, 62, 85], "region": ["N", "S", "N", "S"]})

fig, axes = plt.subplots(1, 2, figsize=(9, 4))
sns.scatterplot(data=df, x="ad_spend", y="sales", hue="region", ax=axes[0])
axes[0].set_title("Ad Spend vs Sales")

corr = df[["ad_spend", "sales"]].corr()
sns.heatmap(corr, annot=True, cmap="coolwarm", vmin=-1, vmax=1, ax=axes[1])
axes[1].set_title("Correlation Heatmap")
plt.tight_layout()`,
        output: `Rendered 1x2 figure: Scatter plot colored by region (left) and annotated [-1, 1] correlation heatmap (right).`,
      },
      {
        title: "Scatter, Bar (geom_col) & Heatmap in R ggplot2",
        description: "Demonstrate aes() mapping, + layer composition, and geom_col() vs geom_tile().",
        language: "r",
        code: `library(ggplot2)

df <- data.frame(
  region = c("North", "South", "East"),
  revenue = c(120, 185, 150)
)

# Pre-aggregated bar chart uses geom_col()
p_bar <- ggplot(df, aes(x = region, y = revenue, fill = region)) +
  geom_col() +
  labs(title = "Regional Revenue")

# Scatter plot on built-in mtcars
p_scatter <- ggplot(mtcars, aes(x = wt, y = mpg, color = factor(cyl))) +
  geom_point(size = 2.5) +
  geom_smooth(method = "lm", se = FALSE)`,
        output: `Created ggplot objects p_bar (bar chart) and p_scatter (scatter with linear trend lines per cylinder group).`,
      },
    ],
    prosCons: {
      advantages: [
        "Seaborn and ggplot2 map DataFrame columns directly to visual aesthetics with minimal boilerplate.",
        "Heatmaps compress large pairwise correlation matrices into instant visual patterns.",
      ],
      disadvantages: [
        "Scatter plots suffer from overplotting when n is very large (mitigate with alpha transparency or hexbin).",
        "Line charts mislead if used on unordered categorical X-axes.",
      ],
      useCases: [
        "Exploratory data analysis, feature collinearity checks (heatmap), KPI dashboards (bar/line), and residual diagnostics (scatter).",
      ],
    },
    examPoints: [
      "In ggplot2, `geom_bar()` counts rows (1 variable `x`), whereas `geom_col()` plots explicit heights (`x` and `y`).",
      "In Seaborn, `sns.heatmap(df.corr(), annot=True, vmin=-1, vmax=1, cmap='coolwarm')` is the standard idiom for correlation matrices.",
      "Never truncate the Y-axis of a bar chart away from 0, as it exaggerates relative differences.",
      "Anscombe's Quartet demonstrates that identical summary stats (`mean`, `var`, `r`) can correspond to drastically different scatter plots.",
    ],
    relatedConceptIds: ["algo-da-eda-stats", "algo-da-correlation-regression", "pyr-eval-metrics"],
    quickRevision: [
      {
        id: "pyr-cr-q1",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "ggplot2 Geoms",
        question: "In R's `ggplot2`, which geom should you use when your DataFrame already contains a pre-aggregated `revenue` column for each `region`?",
        options: [
          "geom_col()",
          "geom_bar() with no arguments",
          "geom_histogram()",
          "geom_tile()",
        ],
        correctOptionIndex: 0,
        answer: "geom_col()",
        explanation: "`geom_col()` uses `stat = 'identity'` to plot the provided `y` values directly, whereas `geom_bar()` defaults to `stat = 'count'` and expects only `x`.",
      },
      {
        id: "pyr-cr-q2",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Chart Selection",
        question: "Which chart is most appropriate for displaying the pairwise Pearson correlation matrix of 10 numeric features?",
        options: [
          "Annotated Heatmap (`sns.heatmap` / `geom_tile`)",
          "Pie chart",
          "Stacked line chart",
          "Single-variable histogram",
        ],
        correctOptionIndex: 0,
        answer: "Annotated Heatmap (`sns.heatmap` / `geom_tile`)",
        explanation: "A 2D color-encoded heatmap with a diverging palette centered at 0 clearly displays all 10x10 pairwise correlations.",
      },
      {
        id: "pyr-cr-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        subtopic: "Bar Chart vs Histogram",
        question: "What is the key structural difference between a bar chart and a histogram?",
        options: [
          "A bar chart compares discrete categories (with gaps), whereas a histogram bins a continuous variable (touching bars)",
          "A bar chart requires 3 variables, whereas a histogram requires 2",
          "A histogram cannot have a Y-axis starting at zero",
          "Bar charts can only be drawn horizontally",
        ],
        correctOptionIndex: 0,
        answer: "A bar chart compares discrete categories (with gaps), whereas a histogram bins a continuous variable (touching bars)",
        explanation: "Histograms partition a continuous numeric range into contiguous intervals (bins); bar charts represent separate discrete categories.",
      },
      {
        id: "pyr-cr-q4",
        type: "Debugging",
        difficulty: "Beginner",
        subtopic: "ggplot2 Syntax",
        question: "Why does `ggplot(df, aes(x, y)) %>% geom_point()` fail in R?",
        options: [
          "ggplot2 layers must be added with `+`, not the pipe operator `%>%`",
          "aes() must be placed inside geom_point() only",
          "ggplot() does not accept a DataFrame as its first argument",
          "geom_point() requires stat = 'identity'",
        ],
        correctOptionIndex: 0,
        answer: "ggplot2 layers must be added with `+`, not the pipe operator `%>%`",
        explanation: "In ggplot2, `+` is overloaded to add layers, scales, and themes to a ggplot object; `%>%` passes the object as the first argument to `geom_point()`, which fails.",
      },
      {
        id: "pyr-cr-q5",
        type: "Conceptual",
        difficulty: "Intermediate",
        subtopic: "Anscombe's Quartet",
        question: "What fundamental lesson does Anscombe's Quartet teach data analysts?",
        options: [
          "Datasets with identical summary statistics (mean, SD, correlation) can have completely different distributions when visualized",
          "Pearson correlation is always superior to Spearman correlation",
          "Boxplots are always better than scatter plots for time series",
          "Standardization removes all outliers from scatter plots",
        ],
        correctOptionIndex: 0,
        answer: "Datasets with identical summary statistics (mean, SD, correlation) can have completely different distributions when visualized",
        explanation: "Anscombe's four datasets share identical descriptive statistics and regression lines, yet scatter plots reveal linear, curved, and outlier-driven patterns.",
      },
      {
        id: "pyr-cr-q6",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Seaborn API",
        question: "What does `sns.barplot(data=df, x='dept', y='salary')` display by default for each department?",
        options: [
          "The mean salary as bar height along with a 95% confidence interval error bar",
          "The raw row count of employees in each department",
          "The median salary with IQR whiskers",
          "The sum of all salaries without error bars",
        ],
        correctOptionIndex: 0,
        answer: "The mean salary as bar height along with a 95% confidence interval error bar",
        explanation: "Seaborn's `barplot()` aggregates `y` using `mean` by default and draws a bootstrapped 95% CI; use `countplot()` for row counts.",
      },
    ],
  },
];

// ============================================================================
// MCQ Expansions for existing Data Analytics concepts (+4 each -> 6 total)
// ============================================================================
export const ALGO_DA_MCQ_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "algo-da-eda-stats": [
    {
      id: "algo-rev-eda-3",
      type: "Numerical",
      difficulty: "Beginner",
      subtopic: "Linear Transformation of Mean & Variance",
      question: "A dataset has Mean = 50 and Variance = 16. If every observation x_i is transformed to y_i = 3*x_i + 10, what are the new Mean and Variance?",
      options: [
        "Mean = 160, Variance = 144",
        "Mean = 160, Variance = 48",
        "Mean = 150, Variance = 154",
        "Mean = 160, Variance = 58",
      ],
      correctOptionIndex: 0,
      answer: "Mean = 160, Variance = 144",
      explanation: "Mean scales and shifts: 3(50) + 10 = 160. Variance is shift-invariant and scales by k^2: 3^2 * 16 = 9 * 16 = 144.",
    },
    {
      id: "algo-rev-eda-4",
      type: "Conceptual",
      difficulty: "Beginner",
      subtopic: "Skewness & Central Tendency",
      question: "In a strongly right-skewed (positively skewed) distribution such as household income, what is the typical ordering of Mean, Median, and Mode?",
      options: [
        "Mode < Median < Mean",
        "Mean < Median < Mode",
        "Median < Mode < Mean",
        "Mean = Median = Mode",
      ],
      correctOptionIndex: 0,
      answer: "Mode < Median < Mean",
      explanation: "High-value outliers in the right tail pull the Mean rightward most strongly, leaving Mode < Median < Mean.",
    },
    {
      id: "algo-rev-eda-5",
      type: "Numerical",
      difficulty: "Beginner",
      subtopic: "Robust Statistics",
      question: "For the sorted dataset [4, 7, 9, 10, 12, 15, 90], what happens to the Median if 90 is corrected to 20?",
      options: [
        "The Median remains 10 (unchanged)",
        "The Median drops by 10",
        "The Median becomes 12",
        "The Median drops to 9",
      ],
      correctOptionIndex: 0,
      answer: "The Median remains 10 (unchanged)",
      explanation: "The middle (4th of 7) value is 10 in both [4, 7, 9, 10, 12, 15, 90] and [4, 7, 9, 10, 12, 15, 20], illustrating the Median's 50% breakdown point.",
    },
    {
      id: "algo-rev-eda-6",
      type: "Technical",
      difficulty: "Intermediate",
      subtopic: "Coefficient of Variation",
      question: "Which statistic is dimensionless and best suited to compare the relative dispersion of stock prices (in INR) against daily trading volume (in shares)?",
      options: [
        "Coefficient of Variation (CV = SD / Mean)",
        "Interquartile Range (IQR = Q3 - Q1)",
        "Sample Variance (s^2)",
        "Range (Max - Min)",
      ],
      correctOptionIndex: 0,
      answer: "Coefficient of Variation (CV = SD / Mean)",
      explanation: "Dividing SD by Mean cancels units, yielding a dimensionless ratio suitable for comparing spread across different scales.",
    },
  ],

  "algo-da-distributions": [
    {
      id: "algo-rev-dist-3",
      type: "Numerical",
      difficulty: "Beginner",
      subtopic: "Z-Score & Empirical Rule",
      question: "Exam scores are Normally distributed with Mean = 70 and SD = 8. Approximately what percentage of students score between 54 and 86?",
      options: [
        "95%",
        "68%",
        "99.7%",
        "50%",
      ],
      correctOptionIndex: 0,
      answer: "95%",
      explanation: "54 = 70 - 2(8) and 86 = 70 + 2(8), which is Mean +/- 2 SD. By the Empirical Rule, ~95% of data lies within 2 SD.",
    },
    {
      id: "algo-rev-dist-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      subtopic: "Central Limit Theorem",
      question: "According to the Central Limit Theorem (CLT), as sample size n grows large (n >= 30), what is the distribution of the sample mean X_bar when sampling from a skewed population with mean mu and variance sigma^2?",
      options: [
        "Approximately Normal with mean mu and variance sigma^2 / n",
        "Approximately Poisson with mean mu * n",
        "Identical in skewness to the population with variance sigma^2",
        "Approximately Normal with mean mu / n and variance sigma^2",
      ],
      correctOptionIndex: 0,
      answer: "Approximately Normal with mean mu and variance sigma^2 / n",
      explanation: "CLT states X_bar -> N(mu, sigma^2 / n) regardless of population shape (for finite variance), so standard error is sigma / sqrt(n).",
    },
    {
      id: "algo-rev-dist-5",
      type: "Technical",
      difficulty: "Intermediate",
      subtopic: "Python SciPy vs R Distribution Functions",
      question: "In R, `pnorm(1.96)` returns ~0.975 (the CDF P(Z <= 1.96)). What is the exact equivalent call in Python `scipy.stats`?",
      options: [
        "scipy.stats.norm.cdf(1.96)",
        "scipy.stats.norm.pdf(1.96)",
        "scipy.stats.norm.ppf(1.96)",
        "scipy.stats.norm.rvs(1.96)",
      ],
      correctOptionIndex: 0,
      answer: "scipy.stats.norm.cdf(1.96)",
      explanation: "R's `p*` prefix maps to `.cdf()` in SciPy, `d*` maps to `.pdf()`/`.pmf()`, `q*` maps to `.ppf()`, and `r*` maps to `.rvs()`.",
    },
    {
      id: "algo-rev-dist-6",
      type: "Comparison",
      difficulty: "Intermediate",
      subtopic: "Binomial vs Poisson",
      question: "A call center receives an average of lambda = 4 calls per minute independently. Which discrete distribution models the count of calls in a 1-minute window, and what are its mean and variance?",
      options: [
        "Poisson(4); Mean = 4, Variance = 4",
        "Binomial(4, 0.5); Mean = 2, Variance = 1",
        "Poisson(4); Mean = 4, Variance = 2",
        "Normal(4, 4); Mean = 4, Variance = 16",
      ],
      correctOptionIndex: 0,
      answer: "Poisson(4); Mean = 4, Variance = 4",
      explanation: "Poisson(lambda) models independent event counts in a fixed interval and has the defining property Mean = Variance = lambda.",
    },
  ],

  "algo-da-correlation-regression": [
    {
      id: "algo-rev-cr-3",
      type: "Numerical",
      difficulty: "Beginner",
      subtopic: "R-squared & Correlation",
      question: "In a simple linear regression `y = b0 + b1*x`, the Pearson correlation between x and y is r = -0.80. What is the Coefficient of Determination R^2?",
      options: [
        "0.64 (64% of variance in y explained)",
        "-0.64",
        "0.80",
        "0.36",
      ],
      correctOptionIndex: 0,
      answer: "0.64 (64% of variance in y explained)",
      explanation: "For simple linear regression, R^2 = r^2 = (-0.80)^2 = 0.64, which is always non-negative in [0, 1].",
    },
    {
      id: "algo-rev-cr-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      subtopic: "Adjusted R-squared",
      question: "Why is Adjusted R-squared preferred over plain R-squared when comparing multiple regression models with different numbers of predictors?",
      options: [
        "Plain R-squared never decreases when irrelevant predictors are added, whereas Adjusted R-squared penalizes extra predictors",
        "Adjusted R-squared is always larger than plain R-squared",
        "Plain R-squared can be negative on training data, whereas Adjusted R-squared is always >= 0",
        "Adjusted R-squared automatically removes multicollinear features",
      ],
      correctOptionIndex: 0,
      answer: "Plain R-squared never decreases when irrelevant predictors are added, whereas Adjusted R-squared penalizes extra predictors",
      explanation: "Adding any feature (even random noise) can only keep R^2 equal or raise it; Adjusted R^2 penalizes degrees of freedom and drops if a feature adds too little signal.",
    },
    {
      id: "algo-rev-cr-5",
      type: "Comparison",
      difficulty: "Intermediate",
      subtopic: "Pearson vs Spearman Correlation",
      question: "When `y = x^3` for positive values x in [1, 100], how do Pearson r and Spearman rho compare?",
      options: [
        "Spearman rho = 1.00 (perfect monotonic), while Pearson r < 1.00 (non-linear)",
        "Pearson r = 1.00, while Spearman rho < 1.00",
        "Both Pearson r and Spearman rho equal 0",
        "Spearman rho is negative because x^3 grows faster than x",
      ],
      correctOptionIndex: 0,
      answer: "Spearman rho = 1.00 (perfect monotonic), while Pearson r < 1.00 (non-linear)",
      explanation: "Spearman measures rank-order monotonicity (x^3 is strictly increasing, so rho = 1), whereas Pearson measures strict linearity.",
    },
    {
      id: "algo-rev-cr-6",
      type: "Technical",
      difficulty: "Intermediate",
      subtopic: "Multicollinearity & VIF",
      question: "In multiple linear regression, two predictors are nearly collinear (VIF > 10). What is the primary consequence?",
      options: [
        "Coefficient estimates become unstable with inflated standard errors, making t-tests unreliable",
        "The model's R-squared drops to 0",
        "OLS residuals become non-zero in sum",
        "Predictions on the training set become biased",
      ],
      correctOptionIndex: 0,
      answer: "Coefficient estimates become unstable with inflated standard errors, making t-tests unreliable",
      explanation: "Multicollinearity inflates Var(beta_hat), causing coefficients to swing wildly with small data changes while overall R^2 may remain high.",
    },
  ],

  "algo-da-python-pandas-r": [
    {
      id: "algo-rev-pr-r3",
      type: "Output-Based",
      difficulty: "Beginner",
      subtopic: "Pandas loc vs iloc",
      question: "Given `s = pd.Series([10, 20, 30, 40], index=[0, 1, 2, 3])`, what is `len(s.loc[0:2])` vs `len(s.iloc[0:2])`?",
      options: [
        "loc returns 3 elements; iloc returns 2 elements",
        "loc returns 2 elements; iloc returns 3 elements",
        "Both return 2 elements",
        "Both return 3 elements",
      ],
      correctOptionIndex: 0,
      answer: "loc returns 3 elements; iloc returns 2 elements",
      explanation: "Label-based `.loc[0:2]` is inclusive of both endpoints (0, 1, 2 -> 3 items), whereas position-based `.iloc[0:2]` is half-open (0, 1 -> 2 items).",
    },
    {
      id: "algo-rev-pr-r4",
      type: "Technical",
      difficulty: "Intermediate",
      subtopic: "Pandas groupby transform vs agg",
      question: "You want to add a column `dept_avg` to a Pandas DataFrame `df` where every employee row keeps its original shape and receives its department's mean salary. Which method should you use?",
      options: [
        "df.groupby('dept')['salary'].transform('mean')",
        "df.groupby('dept')['salary'].agg('mean')",
        "df.groupby('dept')['salary'].apply(len)",
        "df.pivot_table(index='dept', values='salary')",
      ],
      correctOptionIndex: 0,
      answer: "df.groupby('dept')['salary'].transform('mean')",
      explanation: "`transform()` broadcasts the group aggregate back to the original index length, whereas `agg()` reduces to one row per group.",
    },
    {
      id: "algo-rev-pr-r5",
      type: "Comparison",
      difficulty: "Beginner",
      subtopic: "R dplyr vs SQL",
      question: "Which sequence of R `dplyr` verbs corresponds to `SELECT dept, AVG(sal) FROM emp WHERE sal > 50000 GROUP BY dept`?",
      options: [
        "emp |> filter(sal > 50000) |> group_by(dept) |> summarise(avg_sal = mean(sal))",
        "emp |> select(sal > 50000) |> group_by(dept) |> mutate(avg_sal = mean(sal))",
        "emp |> arrange(sal > 50000) |> group_by(dept) |> summarise(avg_sal = mean(sal))",
        "emp |> filter(sal > 50000) |> mutate(avg_sal = mean(sal))",
      ],
      correctOptionIndex: 0,
      answer: "emp |> filter(sal > 50000) |> group_by(dept) |> summarise(avg_sal = mean(sal))",
      explanation: "`filter()` subsets rows (WHERE), `group_by()` partitions groups (GROUP BY), and `summarise()` collapses each group to one row (aggregate SELECT).",
    },
    {
      id: "algo-rev-pr-r6",
      type: "Debugging",
      difficulty: "Intermediate",
      subtopic: "Pandas SettingWithCopyWarning",
      question: "Why is `df[df['age'] > 30]['score'] = 100` discouraged in Pandas, and what is the safe alternative?",
      options: [
        "Chained indexing may modify a temporary copy rather than `df`; use `df.loc[df['age'] > 30, 'score'] = 100`",
        "Boolean masks cannot be used inside `df[...]`; use `df.iloc` instead",
        "Assigning a scalar requires `np.repeat(100, len(df))`",
        "Pandas DataFrames are immutable once created",
      ],
      correctOptionIndex: 0,
      answer: "Chained indexing may modify a temporary copy rather than `df`; use `df.loc[df['age'] > 30, 'score'] = 100`",
      explanation: "Chained `df[...][...]` performs two `__getitem__` / `__setitem__` calls and can silently fail to update `df`; single-step `.loc[row_mask, col]` mutates `df` directly.",
    },
  ],
};
