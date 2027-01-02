import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const DBMS_PART3_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dbms-norm-fd": [
    {
      id: "exp-dbms-norm-fd-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which set of inference rules forms Armstrong's axioms—sound and complete for deriving all implied functional dependencies in $F^+$?",
      options: [
        "Reflexivity, Augmentation, and Transitivity",
        "Union, Decomposition, and Pseudotransitivity",
        "Reflexivity, Union, and Decomposition",
        "Augmentation, Transitivity, and Pseudotransitivity",
      ],
      correctOptionIndex: 0,
      answer: "Reflexivity, Augmentation, and Transitivity",
      explanation:
        "Armstrong's axioms consist of Reflexivity ($Y \\subseteq X \\implies X \\to Y$), Augmentation ($X \\to Y \\implies XZ \\to YZ$), and Transitivity ($X \\to Y, Y \\to Z \\implies X \\to Z$). Union, Decomposition, and Pseudotransitivity are derived rules.",
    },
    {
      id: "exp-dbms-norm-fd-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Given $X \\to Y$ and $YW \\to Z$, which derived inference rule allows us to conclude $XW \\to Z$?",
      options: [
        "Pseudotransitivity",
        "Augmentation",
        "Decomposition",
        "Union",
      ],
      correctOptionIndex: 0,
      answer: "Pseudotransitivity",
      explanation:
        "Pseudotransitivity states that if $X \\to Y$ and $YW \\to Z$, then $XW \\to Z$. It follows by augmenting $X \\to Y$ with $W$ to get $XW \\to YW$, then applying transitivity with $YW \\to Z$.",
    },
    {
      id: "exp-dbms-norm-fd-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "When is a functional dependency $X \\to Y$ classified as trivial?",
      options: [
        "When $Y \\subseteq X$",
        "When $X \\subseteq Y$",
        "When $X \\cap Y = \\emptyset$",
        "When $X$ is a superkey of the relation",
      ],
      correctOptionIndex: 0,
      answer: "When $Y \\subseteq X$",
      explanation:
        "A functional dependency $X \\to Y$ is trivial if $Y$ is a subset of $X$ ($Y \\subseteq X$). Trivial FDs hold in every valid relation instance by Armstrong's reflexivity axiom.",
    },
    {
      id: "exp-dbms-norm-fd-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Suppose $AB \\to CD$ holds in a relation $R(A,B,C,D)$. Which of the following functional dependencies does NOT necessarily follow?",
      options: [
        "$A \\to C$",
        "$AB \\to C$",
        "$AB \\to D$",
        "$ABC \\to D$",
      ],
      correctOptionIndex: 0,
      answer: "$A \\to C$",
      explanation:
        "Decomposition applies only to the right-hand side ($AB \\to C$ and $AB \\to D$ are valid). Decomposing the left-hand side ($A \\to C$ from $AB \\to CD$) is invalid. $ABC \\to D$ follows by augmentation/reflexivity.",
    },
  ],

  "dbms-norm-attribute-closure": [
    {
      id: "exp-dbms-norm-attclosure-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "For $R(A,B,C,D,E)$ with $F = \\{A \\to B, BC \\to D, D \\to E, E \\to A\\}$, what is the attribute closure $(AC)^+$?",
      options: [
        "$\\{A, B, C, D, E\\}$",
        "$\\{A, B, C\\}$",
        "$\\{A, B, C, D\\}$",
        "$\\{A, C, D, E\\}$",
      ],
      correctOptionIndex: 0,
      answer: "$\\{A, B, C, D, E\\}$",
      explanation:
        "Start with $\\{A, C\\}$. Using $A \\to B$, add $B \\to \\{A, B, C\\}$. Using $BC \\to D$, add $D \\to \\{A, B, C, D\\}$. Using $D \\to E$, add $E \\to \\{A, B, C, D, E\\}$.",
    },
    {
      id: "exp-dbms-norm-attclosure-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "For $R(A,B,C,D,E,F)$ with $F = \\{AB \\to C, C \\to D, D \\to E, E \\to B\\}$, what is $(AD)^+$?",
      options: [
        "$\\{A, B, C, D, E\\}$",
        "$\\{A, D, E\\}$",
        "$\\{A, B, D, E\\}$",
        "$\\{A, B, C, D, E, F\\}$",
      ],
      correctOptionIndex: 0,
      answer: "$\\{A, B, C, D, E\\}$",
      explanation:
        "Start with $\\{A, D\\}$. $D \\to E$ adds $E$; $E \\to B$ adds $B$; $AB \\to C$ adds $C$. Attribute $F$ never appears on any RHS, so $(AD)^+ = \\{A, B, C, D, E\\}$.",
    },
    {
      id: "exp-dbms-norm-attclosure-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "How do you test whether a functional dependency $X \\to Y$ belongs to $F^+$ without computing the entire closure $F^+$?",
      options: [
        "Compute $X^+$ under $F$ and check whether $Y \\subseteq X^+$",
        "Compute $Y^+$ under $F$ and check whether $X \\subseteq Y^+$",
        "Check whether $X \\to Y$ is syntactically listed in $F$",
        "Check whether $X \\cap Y \\neq \\emptyset$",
      ],
      correctOptionIndex: 0,
      answer: "Compute $X^+$ under $F$ and check whether $Y \\subseteq X^+$",
      explanation:
        "By soundness and completeness of Armstrong's axioms, $X \\to Y \\in F^+$ if and only if $Y \\subseteq X^+$ under $F$. Computing $X^+$ avoids the exponential cost of enumerating $F^+$.",
    },
    {
      id: "exp-dbms-norm-attclosure-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "When computing a canonical cover $F_c$ for $F$, how do you test whether attribute $B$ is extraneous on the left-hand side of $AB \\to C \\in F$?",
      options: [
        "Check if $C \\in (A)^+$ computed under $F$",
        "Check if $B \\in (A)^+$ computed under $F - \\{AB \\to C\\}$",
        "Check if $C \\in (B)^+$ computed under $F$",
        "Check if $A \\in (BC)^+$ computed under $F$",
      ],
      correctOptionIndex: 0,
      answer: "Check if $C \\in (A)^+$ computed under $F$",
      explanation:
        "Replacing $AB \\to C$ with $A \\to C$ produces an equivalent set iff $F \\models A \\to C$, which holds iff $C \\in (A)^+$ under $F$.",
    },
  ],

  "dbms-norm-candidate-key-id": [
    {
      id: "exp-dbms-norm-ck-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many candidate keys does $R(A,B,C,D)$ have under $F = \\{A \\to B, B \\to C, C \\to A\\}$?",
      options: [
        "3 ($AD, BD, CD$)",
        "1 ($AD$)",
        "2 ($AD, BD$)",
        "4 ($A, B, C, D$)",
      ],
      correctOptionIndex: 0,
      answer: "3 ($AD, BD, CD$)",
      explanation:
        "Attribute $D$ never appears on the RHS of any FD, so $D$ must be in every candidate key. Since $A, B, C$ form a cycle ($A^+ = B^+ = C^+ = \\{A,B,C\\}$), $(AD)^+ = (BD)^+ = (CD)^+ = \\{A,B,C,D\\}$, giving 3 candidate keys.",
    },
    {
      id: "exp-dbms-norm-ck-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "Find all candidate keys of $R(A,B,C,D,E)$ with $F = \\{AB \\to C, C \\to D, D \\to B, D \\to E\\}$.",
      options: [
        "$AB, AC, AD$",
        "$AB, AD$",
        "$ABC, ACD$",
        "$A, AB, AC$",
      ],
      correctOptionIndex: 0,
      answer: "$AB, AC, AD$",
      explanation:
        "$A$ is not on any RHS, so $A$ is in every candidate key, and $A^+ = \\{A\\}$. Testing pairs with $A$: $(AB)^+ = \\{A,B,C,D,E\\}$, $(AC)^+ = \\{A,C,D,B,E\\}$, $(AD)^+ = \\{A,D,B,E,C\\}$, while $(AE)^+ = \\{A,E\\}$. Thus $AB, AC, AD$ are all the candidate keys.",
    },
    {
      id: "exp-dbms-norm-ck-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "If a relation $R(A,B,C,D)$ has candidate keys $\\{AB, BC\\}$, which attributes are prime and which are non-prime?",
      options: [
        "Prime: $\\{A, B, C\\}$; Non-prime: $\\{D\\}$",
        "Prime: $\\{B\\}$; Non-prime: $\\{A, C, D\\}$",
        "Prime: $\\{A, C\\}$; Non-prime: $\\{B, D\\}$",
        "Prime: $\\{A, B, C, D\\}$; Non-prime: $\\emptyset$",
      ],
      correctOptionIndex: 0,
      answer: "Prime: $\\{A, B, C\\}$; Non-prime: $\\{D\\}$",
      explanation:
        "An attribute is prime if it belongs to at least one candidate key. Since $A, B, C$ each appear in $AB$ or $BC$, they are prime; $D$ appears in no candidate key and is non-prime.",
    },
    {
      id: "exp-dbms-norm-ck-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If relation $R(A,B,C,D)$ has $A$ as its only candidate key, how many superkeys does $R$ have?",
      options: [
        "8",
        "4",
        "15",
        "16",
      ],
      correctOptionIndex: 0,
      answer: "8",
      explanation:
        "Every superkey must contain the sole candidate key $A$, and may independently include or exclude each of the remaining 3 attributes ($B, C, D$). Thus there are $2^{4-1} = 8$ superkeys.",
    },
  ],

  "dbms-norm-1nf": [
    {
      id: "exp-dbms-norm-1nf-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the defining requirement for a relation schema to be in First Normal Form (1NF)?",
      options: [
        "Every attribute domain must contain only atomic (indivisible) values",
        "No non-prime attribute may be partially dependent on a candidate key",
        "Every determinant must be a candidate key",
        "All attributes must be free of transitive dependencies",
      ],
      correctOptionIndex: 0,
      answer: "Every attribute domain must contain only atomic (indivisible) values",
      explanation:
        "1NF disallows multi-valued attributes, composite attributes, and nested relations—every cell in a tuple must hold a single atomic value from its domain.",
    },
    {
      id: "exp-dbms-norm-1nf-4",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "A table `Employee(EmpID, Name, Skills)` stores multiple comma-separated skills like `'SQL, Python, Go'` in the `Skills` column. How should this be normalized to 1NF?",
      options: [
        "Decompose into `Employee(EmpID, Name)` and `EmpSkill(EmpID, Skill)` with one atomic skill per row",
        "Add columns `Skill1, Skill2, Skill3` to `Employee` and leave unused ones NULL",
        "Store `Skills` as a JSON array instead of a comma-separated string",
        "Make `Skills` part of the primary key without splitting the values",
      ],
      correctOptionIndex: 0,
      answer:
        "Decompose into `Employee(EmpID, Name)` and `EmpSkill(EmpID, Skill)` with one atomic skill per row",
      explanation:
        "Extracting multi-valued attributes into a separate child table with `(EmpID, Skill)` eliminates repeating groups and ensures every column holds atomic values without fixed-column limits or NULL bloat.",
    },
    {
      id: "exp-dbms-norm-1nf-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Which of the following is NOT permitted in a relation that satisfies 1NF?",
      options: [
        "A nested table (relation-valued attribute) inside a column",
        "A composite primary key spanning two columns",
        "A foreign key referencing another table",
        "A non-prime attribute transitively dependent on the primary key",
      ],
      correctOptionIndex: 0,
      answer: "A nested table (relation-valued attribute) inside a column",
      explanation:
        "Nested relations violate atomicity and are forbidden in 1NF. Composite keys, foreign keys, and transitive dependencies (which violate 3NF, not 1NF) are all permitted in 1NF.",
    },
    {
      id: "exp-dbms-norm-1nf-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which problem still persists in a relation that is in 1NF but not yet in 2NF or 3NF?",
      options: [
        "Insertion, deletion, and update anomalies due to partial and transitive dependencies",
        "Non-atomic multi-valued cells within a single attribute",
        "Ambiguity in identifying individual rows due to missing primary keys",
        "Join dependencies across three or more independent projections",
      ],
      correctOptionIndex: 0,
      answer:
        "Insertion, deletion, and update anomalies due to partial and transitive dependencies",
      explanation:
        "1NF only enforces atomic values; redundancy and modification anomalies caused by partial dependencies (addressed by 2NF) and transitive dependencies (addressed by 3NF) remain.",
    },
  ],

  "dbms-norm-2nf": [
    {
      id: "exp-dbms-norm-2nf-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "A 1NF relation $R$ is in Second Normal Form (2NF) if and only if:",
      options: [
        "No non-prime attribute is partially dependent on any candidate key of $R$",
        "No prime attribute is functionally dependent on a non-prime attribute",
        "Every non-trivial FD has a superkey on its left-hand side",
        "Every attribute in $R$ is part of the primary key",
      ],
      correctOptionIndex: 0,
      answer:
        "No non-prime attribute is partially dependent on any candidate key of $R$",
      explanation:
        "2NF requires that every non-prime attribute be fully functionally dependent on every candidate key—meaning no proper subset of a candidate key can determine a non-prime attribute.",
    },
    {
      id: "exp-dbms-norm-2nf-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C,D)$ with candidate key $AB$ and $F = \\{AB \\to C, B \\to D\\}$, why does $R$ violate 2NF?",
      options: [
        "Non-prime attribute $D$ is partially dependent on candidate key $AB$ via $B \\to D$",
        "Non-prime attribute $C$ is transitively dependent on $AB$",
        "$AB \\to C$ is a trivial functional dependency",
        "$A$ and $B$ are not atomic attributes",
      ],
      correctOptionIndex: 0,
      answer:
        "Non-prime attribute $D$ is partially dependent on candidate key $AB$ via $B \\to D$",
      explanation:
        "The candidate key is $AB$, so prime attributes are $\\{A, B\\}$ and non-prime attributes are $\\{C, D\\}$. Since $B \\subset AB$ and $B \\to D$, $D$ has a partial dependency on $AB$, violating 2NF.",
    },
    {
      id: "exp-dbms-norm-2nf-5",
      type: "Assertion-Reasoning",
      difficulty: "Intermediate",
      question:
        "If every candidate key of a 1NF relation $R$ consists of a single attribute, what can be concluded about $R$'s normal form?",
      options: [
        "$R$ is guaranteed to be in 2NF",
        "$R$ is guaranteed to be in 3NF",
        "$R$ is guaranteed to be in BCNF",
        "$R$ may still violate 2NF if a transitive dependency exists",
      ],
      correctOptionIndex: 0,
      answer: "$R$ is guaranteed to be in 2NF",
      explanation:
        "A single-attribute candidate key has no non-empty proper subset, so a partial dependency on a candidate key is impossible. Thus every 1NF relation with only single-attribute candidate keys is automatically in 2NF (though it may still violate 3NF).",
    },
    {
      id: "exp-dbms-norm-2nf-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Consider $R(A,B,C)$ with $F = \\{AB \\to C, C \\to B\\}$. Is $R$ in 2NF?",
      options: [
        "Yes, because all attributes $A, B, C$ are prime attributes",
        "No, because $C \\to B$ is a partial dependency",
        "No, because $C$ is not a superkey",
        "Yes, only if $A \\to B$ also holds",
      ],
      correctOptionIndex: 0,
      answer: "Yes, because all attributes $A, B, C$ are prime attributes",
      explanation:
        "The candidate keys are $AB$ and $AC$, so every attribute ($A, B, C$) is prime. With zero non-prime attributes, no partial dependency of a non-prime attribute on a candidate key can exist, so $R$ is in 2NF (and 3NF).",
    },
  ],

  "dbms-norm-3nf": [
    {
      id: "exp-dbms-norm-3nf-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "A relation $R$ is in Third Normal Form (3NF) if for every non-trivial functional dependency $X \\to A$ in $F^+$:",
      options: [
        "Either $X$ is a superkey of $R$, or $A$ is a prime attribute",
        "Both $X$ is a superkey of $R$ and $A$ is a prime attribute",
        "$X$ is a candidate key of $R$ and $A$ is non-prime",
        "$A$ is a superkey of $R$ or $X$ is a prime attribute",
      ],
      correctOptionIndex: 0,
      answer: "Either $X$ is a superkey of $R$, or $A$ is a prime attribute",
      explanation:
        "3NF relaxes BCNF by allowing a non-trivial FD $X \\to A$ when $X$ is not a superkey, provided the RHS attribute $A$ belongs to at least one candidate key (is prime).",
    },
    {
      id: "exp-dbms-norm-3nf-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C,D)$ with $F = \\{A \\to B, B \\to C, A \\to D\\}$, which dependency causes $R$ to fail 3NF?",
      options: [
        "$B \\to C$",
        "$A \\to B$",
        "$A \\to D$",
        "None; $R$ is in 3NF",
      ],
      correctOptionIndex: 0,
      answer: "$B \\to C$",
      explanation:
        "The sole candidate key is $A$, so $B, C, D$ are non-prime. In $B \\to C$, $B$ is not a superkey ($B^+ = \\{B,C\\}$) and $C$ is not prime—a transitive dependency $A \\to B \\to C$ violating 3NF.",
    },
    {
      id: "exp-dbms-norm-3nf-5",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Consider $R(A,B,C)$ with $F = \\{AB \\to C, C \\to B\\}$. Which is the highest normal form satisfied by $R$?",
      options: [
        "3NF (but not BCNF)",
        "2NF (but not 3NF)",
        "BCNF",
        "1NF (but not 2NF)",
      ],
      correctOptionIndex: 0,
      answer: "3NF (but not BCNF)",
      explanation:
        "Candidate keys are $AB$ and $AC$, so all attributes are prime. In $C \\to B$, $B$ is prime (so 3NF holds), but $C$ is not a superkey (so BCNF fails).",
    },
    {
      id: "exp-dbms-norm-3nf-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which decomposition property is guaranteed for EVERY relation schema $(R, F)$ when normalizing to 3NF using the canonical cover synthesis algorithm?",
      options: [
        "Both lossless join and dependency preservation",
        "Lossless join only; dependency preservation is not guaranteed",
        "Dependency preservation only; lossless join is not guaranteed",
        "Neither lossless join nor dependency preservation",
      ],
      correctOptionIndex: 0,
      answer: "Both lossless join and dependency preservation",
      explanation:
        "3NF synthesis (using a canonical cover $F_c$ and adding a candidate key relation if none is contained) always produces a 3NF decomposition that is both lossless-join and dependency-preserving.",
    },
  ],

  "dbms-norm-bcnf": [
    {
      id: "exp-dbms-norm-bcnf-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the exact condition for a relation schema $R$ to be in Boyce-Codd Normal Form (BCNF)?",
      options: [
        "For every non-trivial FD $X \\to Y$ in $F^+$, $X$ must be a superkey of $R$",
        "For every non-trivial FD $X \\to Y$ in $F^+$, $Y$ must be a prime attribute",
        "Every non-prime attribute must be fully dependent on a candidate key",
        "No attribute may appear on both the LHS and RHS of different FDs",
      ],
      correctOptionIndex: 0,
      answer:
        "For every non-trivial FD $X \\to Y$ in $F^+$, $X$ must be a superkey of $R$",
      explanation:
        "BCNF eliminates the prime-attribute exception of 3NF: every non-trivial functional dependency's determinant ($X$) must be a superkey of $R$.",
    },
    {
      id: "exp-dbms-norm-bcnf-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C,D)$ with $F = \\{AB \\to C, BC \\to D, D \\to A\\}$, which FD violates BCNF?",
      options: [
        "$D \\to A$",
        "$AB \\to C$",
        "$BC \\to D$",
        "None; $R$ is in BCNF",
      ],
      correctOptionIndex: 0,
      answer: "$D \\to A$",
      explanation:
        "The candidate keys are $AB, BC, BD$ (since $(AB)^+ = (BC)^+ = (BD)^+ = \\{A,B,C,D\\}$). For $D \\to A$, $D^+ = \\{D, A\\}$, so $D$ is not a superkey, violating BCNF.",
    },
    {
      id: "exp-dbms-norm-bcnf-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What is the fundamental trade-off when decomposing a 3NF relation into BCNF?",
      options: [
        "A lossless-join BCNF decomposition always exists, but dependency preservation may be lost",
        "Dependency preservation is always kept, but lossless join may be lost",
        "BCNF may reintroduce partial dependencies",
        "BCNF is impossible to achieve for relations with composite keys",
      ],
      correctOptionIndex: 0,
      answer:
        "A lossless-join BCNF decomposition always exists, but dependency preservation may be lost",
      explanation:
        "Every schema has a lossless-join BCNF decomposition, but some schemas (such as $R(A,B,C)$ with $\\{AB \\to C, C \\to B\\}$) cannot be decomposed into BCNF without losing at least one FD.",
    },
    {
      id: "exp-dbms-norm-bcnf-6",
      type: "Assertion-Reasoning",
      difficulty: "Intermediate",
      question:
        "Which statement is always true for any two-attribute relation $R(A, B)$?",
      options: [
        "$R$ is always in BCNF",
        "$R$ is in 3NF but not necessarily in BCNF",
        "$R$ is in BCNF only if $A \\to B$ and $B \\to A$ both hold",
        "$R$ violates BCNF if neither $A \\to B$ nor $B \\to A$ holds",
      ],
      correctOptionIndex: 0,
      answer: "$R$ is always in BCNF",
      explanation:
        "In $R(A, B)$, the only possible non-trivial FDs are $A \\to B$ and $B \\to A$. In either case, the determinant ($A$ or $B$) determines all attributes and is therefore a superkey, so BCNF always holds.",
    },
  ],

  "dbms-norm-4nf": [
    {
      id: "exp-dbms-norm-4nf-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "A relation $R$ is in Fourth Normal Form (4NF) if and only if for every non-trivial multivalued dependency (MVD) $X \\twoheadrightarrow Y$:",
      options: [
        "$X$ is a superkey of $R$",
        "$Y$ is a prime attribute of $R$",
        "$X \\cup Y$ is a candidate key of $R$",
        "$X$ and $Y$ are disjoint single attributes",
      ],
      correctOptionIndex: 0,
      answer: "$X$ is a superkey of $R$",
      explanation:
        "4NF generalizes BCNF from functional dependencies to multivalued dependencies: every non-trivial MVD $X \\twoheadrightarrow Y$ must have a superkey $X$ on its left-hand side.",
    },
    {
      id: "exp-dbms-norm-4nf-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A table `CourseOffering(Course, Faculty, Book)` records which faculty teach a course and which textbooks the course uses—two independent multi-valued facts per course, with all three columns forming the primary key. Why is it in BCNF yet NOT in 4NF?",
      options: [
        "It contains non-trivial MVDs `Course ->> Faculty` and `Course ->> Book` where `Course` is not a superkey",
        "It contains a partial dependency `Course -> Faculty`",
        "It contains a transitive dependency `Faculty -> Book`",
        "It violates 1NF atomicity",
      ],
      correctOptionIndex: 0,
      answer:
        "It contains non-trivial MVDs `Course ->> Faculty` and `Course ->> Book` where `Course` is not a superkey",
      explanation:
        "With no non-trivial FDs, the all-key table is trivially in BCNF. However, `Course` independently determines sets of `Faculty` and `Book` values, forcing Cartesian-product rows that violate 4NF.",
    },
    {
      id: "exp-dbms-norm-4nf-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why does every relation in 4NF automatically satisfy BCNF?",
      options: [
        "Every functional dependency $X \\to Y$ implies the multivalued dependency $X \\twoheadrightarrow Y$",
        "Every multivalued dependency implies a functional dependency",
        "4NF forbids composite candidate keys",
        "BCNF is a special case of 1NF only",
      ],
      correctOptionIndex: 0,
      answer:
        "Every functional dependency $X \\to Y$ implies the multivalued dependency $X \\twoheadrightarrow Y$",
      explanation:
        "Since every FD $X \\to Y$ is also an MVD $X \\twoheadrightarrow Y$, any FD that violates BCNF ($X$ not a superkey) also violates 4NF. Hence $4\\text{NF} \\subseteq \\text{BCNF}$.",
    },
    {
      id: "exp-dbms-norm-4nf-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "When is a multivalued dependency $X \\twoheadrightarrow Y$ on relation $R$ considered trivial?",
      options: [
        "When $Y \\subseteq X$ or $X \\cup Y = R$",
        "When $Y \\subseteq X$ only",
        "When $X \\cap Y = \\emptyset$",
        "When $X$ is a single attribute",
      ],
      correctOptionIndex: 0,
      answer: "When $Y \\subseteq X$ or $X \\cup Y = R$",
      explanation:
        "An MVD $X \\twoheadrightarrow Y$ holds trivially in every relation instance if $Y \\subseteq X$ or if $X$ and $Y$ together cover all attributes of $R$ ($X \\cup Y = R$).",
    },
  ],

  "dbms-norm-5nf": [
    {
      id: "exp-dbms-norm-5nf-3",
      type: "Conceptual",
      difficulty: "Advanced",
      question:
        "A relation $R$ is in Fifth Normal Form (5NF / PJNF) if and only if:",
      options: [
        "Every non-trivial join dependency $*(R_1, R_2, \\dots, R_n)$ in $R$ is implied by the candidate keys of $R$",
        "Every non-trivial MVD $X \\twoheadrightarrow Y$ has a superkey $X$",
        "$R$ has at most two candidate keys",
        "$R$ can be decomposed into binary relations without any joins",
      ],
      correctOptionIndex: 0,
      answer:
        "Every non-trivial join dependency $*(R_1, R_2, \\dots, R_n)$ in $R$ is implied by the candidate keys of $R$",
      explanation:
        "5NF (Project-Join Normal Form) requires that every join dependency holding on $R$ be either trivial or a logical consequence of $R$'s candidate keys (meaning every $R_i$ contains a candidate key).",
    },
    {
      id: "exp-dbms-norm-5nf-4",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "A ternary relation `Supply(Supplier, Part, Project)` obeys a cyclic business rule: if `(S, P)` exists, `(P, J)` exists, and `(S, J)` exists, then `(S, P, J)` must exist. Why is this relation in 4NF yet NOT in 5NF?",
      options: [
        "It has a 3-way join dependency `*((S,P), (P,J), (S,J))` not implied by its candidate key, and cannot be losslessly decomposed into two projections",
        "It has a non-trivial MVD `Supplier ->> Part`",
        "It has a transitive dependency `Supplier -> Part -> Project`",
        "Its primary key is composite",
      ],
      correctOptionIndex: 0,
      answer:
        "It has a 3-way join dependency `*((S,P), (P,J), (S,J))` not implied by its candidate key, and cannot be losslessly decomposed into two projections",
      explanation:
        "Because the cyclic constraint involves all three pairs simultaneously, any binary split is lossy (so no non-trivial MVD exists and 4NF holds), but decomposing into the 3 binary projections is lossless and removes redundancy.",
    },
    {
      id: "exp-dbms-norm-5nf-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why is Fifth Normal Form also known as Project-Join Normal Form (PJNF)?",
      options: [
        "It addresses redundancy caused by join dependencies when reconstructing a table from three or more projections",
        "It requires every SQL query on the schema to use inner joins only",
        "It eliminates the need for foreign keys between projected tables",
        "It guarantees that every projection has a single-attribute primary key",
      ],
      correctOptionIndex: 0,
      answer:
        "It addresses redundancy caused by join dependencies when reconstructing a table from three or more projections",
      explanation:
        "PJNF is defined directly in terms of projection and natural join: a table has no remaining lossless non-key decompositions when every valid join dependency is implied by its candidate keys.",
    },
    {
      id: "exp-dbms-norm-5nf-6",
      type: "Assertion-Reasoning",
      difficulty: "Advanced",
      question:
        "How does 5NF relate to 4NF in the normalization hierarchy?",
      options: [
        "Every relation in 5NF is also in 4NF, because an MVD $X \\twoheadrightarrow Y$ is a special case of a binary join dependency $*(XY, X(R - Y))$",
        "4NF and 5NF are incomparable normal forms",
        "Every relation in 4NF is automatically in 5NF",
        "5NF is weaker than 4NF for ternary relations",
      ],
      correctOptionIndex: 0,
      answer:
        "Every relation in 5NF is also in 4NF, because an MVD $X \\twoheadrightarrow Y$ is a special case of a binary join dependency $*(XY, X(R - Y))$",
      explanation:
        "A multivalued dependency is equivalent to a 2-component join dependency. Since 5NF handles all $n$-ary join dependencies ($n \\ge 2$), satisfying 5NF implies satisfying 4NF.",
    },
  ],

  "dbms-norm-lossless-decomp": [
    {
      id: "exp-dbms-norm-lossless-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "A decomposition of relation $R$ into two relations $(R_1, R_2)$ is guaranteed to have a lossless join with respect to $F$ if and only if:",
      options: [
        "$(R_1 \\cap R_2) \\to R_1 \\in F^+$ or $(R_1 \\cap R_2) \\to R_2 \\in F^+$",
        "$R_1 \\cap R_2 = \\emptyset$",
        "$(R_1 \\cup R_2)$ is a superkey of $R_1$",
        "$R_1 \\to R_2 \\in F^+$ and $R_2 \\to R_1 \\in F^+$",
      ],
      correctOptionIndex: 0,
      answer:
        "$(R_1 \\cap R_2) \\to R_1 \\in F^+$ or $(R_1 \\cap R_2) \\to R_2 \\in F^+$",
      explanation:
        "For a binary decomposition, the common attributes $R_1 \\cap R_2$ must form a superkey of at least one of $R_1$ or $R_2$ so that natural join $R_1 \\bowtie R_2$ produces no spurious tuples.",
    },
    {
      id: "exp-dbms-norm-lossless-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C,D)$ with $F = \\{A \\to B, B \\to C, C \\to D\\}$, is the decomposition $R_1(A,B,C)$ and $R_2(C,D)$ lossless?",
      options: [
        "Yes, because $R_1 \\cap R_2 = \\{C\\}$ and $C \\to CD$ holds ($C$ is a superkey of $R_2$)",
        "No, because $C$ is not a superkey of $R_1$",
        "No, because $A \\to D$ is not directly listed in $F$",
        "Yes, because $R_1 \\cup R_2 = R$",
      ],
      correctOptionIndex: 0,
      answer:
        "Yes, because $R_1 \\cap R_2 = \\{C\\}$ and $C \\to CD$ holds ($C$ is a superkey of $R_2$)",
      explanation:
        "The intersection is $R_1 \\cap R_2 = \\{C\\}$. Since $C \\to D \\in F$, $C^+ = \\{C, D\\} = R_2$, so $(R_1 \\cap R_2) \\to R_2$ holds and the decomposition is lossless.",
    },
    {
      id: "exp-dbms-norm-lossless-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C)$ with $F = \\{A \\to B\\}$, what happens if $R$ is decomposed into $R_1(A,B)$ and $R_2(B,C)$?",
      options: [
        "It is lossy: $R_1 \\cap R_2 = \\{B\\}$ is a superkey of neither $R_1$ nor $R_2$, so $R_1 \\bowtie R_2$ can generate spurious tuples",
        "It is lossless because $A \\to B$ is preserved in $R_1$",
        "It is lossless because $B$ appears in both relations",
        "It is lossy only if $R$ has fewer than 3 tuples",
      ],
      correctOptionIndex: 0,
      answer:
        "It is lossy: $R_1 \\cap R_2 = \\{B\\}$ is a superkey of neither $R_1$ nor $R_2$, so $R_1 \\bowtie R_2$ can generate spurious tuples",
      explanation:
        "Here $R_1 \\cap R_2 = \\{B\\}$ and $B^+ = \\{B\\}$, which determines neither $R_1(A,B)$ nor $R_2(B,C)$. Joining on $B$ can match unrelated $A$ and $C$ values, producing spurious tuples.",
    },
    {
      id: "exp-dbms-norm-lossless-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Which general algorithm tests whether an $n$-way decomposition $(R_1, R_2, \\dots, R_n)$ is lossless under a set of FDs $F$?",
      options: [
        "The Chase (tableau) test, checking if applying $F$ yields a row with all distinguished symbols $a_1, a_2, \\dots, a_k$",
        "Checking whether $R_i \\cap R_j \\neq \\emptyset$ for all pairs $i, j$",
        "Computing $F_1 \\cup F_2 \\cup \\dots \\cup F_n$ and checking equality with $F$",
        "Verifying that each $R_i$ is in BCNF",
      ],
      correctOptionIndex: 0,
      answer:
        "The Chase (tableau) test, checking if applying $F$ yields a row with all distinguished symbols $a_1, a_2, \\dots, a_k$",
      explanation:
        "The binary intersection rule does not generalize directly to $n > 2$ tables. The Chase test initializes an $n \\times k$ tableau and equates symbols using $F$; the decomposition is lossless iff a row becomes all $a_j$ symbols.",
    },
  ],

  "dbms-norm-dep-preservation": [
    {
      id: "exp-dbms-norm-deppres-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "When is a decomposition $(R_1, R_2, \\dots, R_n)$ of $(R, F)$ said to be dependency-preserving?",
      options: [
        "When $(F_1 \\cup F_2 \\cup \\dots \\cup F_n)^+ = F^+$, where $F_i$ is the projection of $F^+$ onto $R_i$",
        "When every FD in $F$ appears verbatim in at least one $R_i$ without using closure",
        "When $R_1 \\bowtie R_2 \\bowtie \\dots \\bowtie R_n = R$",
        "When every $R_i$ has at least one candidate key of $R$",
      ],
      correctOptionIndex: 0,
      answer:
        "When $(F_1 \\cup F_2 \\cup \\dots \\cup F_n)^+ = F^+$, where $F_i$ is the projection of $F^+$ onto $R_i$",
      explanation:
        "Dependency preservation means the union of local projected FDs $F_i$ (each enforceable within a single table $R_i$) logically implies all FDs in $F^+$.",
    },
    {
      id: "exp-dbms-norm-deppres-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C)$ with $F = \\{A \\to B, B \\to C, C \\to A\\}$ decomposed into $R_1(A,B)$ and $R_2(B,C)$, is the decomposition dependency-preserving?",
      options: [
        "Yes, because $F_1 = \\{A \\to B, B \\to A\\}$ and $F_2 = \\{B \\to C, C \\to B\\}$ together imply $C \\to A$",
        "No, because $C \\to A$ spans both $R_1$ and $R_2$",
        "No, because $R_1 \\cap R_2 = \\{B\\}$ is not a candidate key",
        "Yes, only if $C \\to A$ is dropped from $F$",
      ],
      correctOptionIndex: 0,
      answer:
        "Yes, because $F_1 = \\{A \\to B, B \\to A\\}$ and $F_2 = \\{B \\to C, C \\to B\\}$ together imply $C \\to A$",
      explanation:
        "In $F^+$, $B \\to C \\to A$ gives $B \\to A \\in F_1$, and $C \\to A \\to B$ gives $C \\to B \\in F_2$. Together $C \\to B$ and $B \\to A$ imply $C \\to A$, so $(F_1 \\cup F_2)^+ = F^+$.",
    },
    {
      id: "exp-dbms-norm-deppres-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given $R(A,B,C)$ with $F = \\{AB \\to C, C \\to A\\}$ decomposed into $R_1(B,C)$ and $R_2(A,C)$, which dependency is lost?",
      options: [
        "$AB \\to C$",
        "$C \\to A$",
        "Both $AB \\to C$ and $C \\to A$",
        "Neither; both are preserved",
      ],
      correctOptionIndex: 0,
      answer: "$AB \\to C$",
      explanation:
        "$C \\to A$ is preserved in $R_2(A,C)$, while $R_1(B,C)$ has no non-trivial FDs. Under $F_1 \\cup F_2 = \\{C \\to A\\}$, $(AB)^+ = \\{A, B\\}$, which does not contain $C$, so $AB \\to C$ is lost.",
    },
    {
      id: "exp-dbms-norm-deppres-6",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "Why is dependency preservation important in practical relational database design?",
      options: [
        "Every FD constraint can be enforced within a single table without performing expensive multi-table joins on inserts or updates",
        "It reduces the number of tables in the schema to at most two",
        "It guarantees that all tables are in 5NF",
        "It eliminates the need for indexes on primary keys",
      ],
      correctOptionIndex: 0,
      answer:
        "Every FD constraint can be enforced within a single table without performing expensive multi-table joins on inserts or updates",
      explanation:
        "If an FD is not preserved in any single decomposed relation, checking it on every `INSERT` or `UPDATE` requires joining multiple tables, degrading write performance.",
    },
  ],
};
