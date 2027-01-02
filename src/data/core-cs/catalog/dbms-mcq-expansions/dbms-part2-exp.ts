import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const DBMS_PART2_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dbms-rel-relation": [
    {
      id: "exp-dbms-rel-relation-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In the pure relational model, why are duplicate rows disallowed in a relation?",
      options: [
        "A relation is mathematically defined as a set of tuples, and sets cannot contain duplicate elements",
        "Relational databases store rows in sorted B-trees that reject identical keys",
        "SQL prohibits creating tables without an explicit PRIMARY KEY",
        "Duplicate rows cannot be serialized across network connections",
      ],
      correctOptionIndex: 0,
      answer:
        "A relation is mathematically defined as a set of tuples, and sets cannot contain duplicate elements",
      explanation:
        "By Codd's definition, a relation is a subset of the Cartesian product of attribute domains, making it a mathematical set with unordered, distinct tuples.",
    },
    {
      id: "exp-dbms-rel-relation-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "A relation R(A, B, C, D) currently contains 12 tuples. If 1 new attribute and 3 new distinct tuples are added, what are the new degree and cardinality of R?",
      options: [
        "Degree = 5, Cardinality = 15",
        "Degree = 15, Cardinality = 5",
        "Degree = 4, Cardinality = 15",
        "Degree = 5, Cardinality = 12",
      ],
      correctOptionIndex: 0,
      answer: "Degree = 5, Cardinality = 15",
      explanation:
        "Degree (arity) is the number of attributes (4 + 1 = 5), and cardinality is the number of tuples (12 + 3 = 15).",
    },
    {
      id: "exp-dbms-rel-relation-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which statement accurately distinguishes a relation schema from a relation instance?",
      options: [
        "A relation schema is the time-invariant structure (intension), whereas a relation instance is the set of tuples at a specific moment (extension)",
        "A relation schema changes on every INSERT, whereas a relation instance is fixed at database creation",
        "A relation schema stores actual data values, whereas a relation instance stores only constraints",
        "A relation schema applies only to views, whereas a relation instance applies only to base tables",
      ],
      correctOptionIndex: 0,
      answer:
        "A relation schema is the time-invariant structure (intension), whereas a relation instance is the set of tuples at a specific moment (extension)",
      explanation:
        "The schema (intension) defines the relation name, attributes, and domains, while the instance (extension) is the current snapshot of tuples.",
    },
    {
      id: "exp-dbms-rel-relation-6",
      type: "Assertion-Reasoning",
      difficulty: "Advanced",
      question:
        "In the named-attribute formulation of the relational model, two relation instances with the same attribute names listed in different column orders are considered:",
      options: [
        "Equivalent relations, because each tuple maps attribute names to values rather than relying on column position",
        "Distinct relations, because tuple components are strictly positional",
        "Invalid relations, because attributes must always be ordered alphabetically",
        "Equivalent only if both relations have cardinality 0",
      ],
      correctOptionIndex: 0,
      answer:
        "Equivalent relations, because each tuple maps attribute names to values rather than relying on column position",
      explanation:
        "When attributes are identified by name, a tuple is a mapping from attribute names to domain values, so attribute ordering is irrelevant.",
    },
  ],

  "dbms-rel-tuple": [
    {
      id: "exp-dbms-rel-tuple-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which property holds true for tuples in a valid relational model relation?",
      options: [
        "Tuples have no inherent ordering and no two tuples can be identical",
        "Tuples are always ordered by insertion timestamp",
        "Tuples may be duplicated if they have different physical addresses",
        "Each tuple must contain at least one NULL value",
      ],
      correctOptionIndex: 0,
      answer:
        "Tuples have no inherent ordering and no two tuples can be identical",
      explanation:
        "Because a relation is a set of tuples, tuple order has no semantic meaning and every tuple in the instance is distinct.",
    },
    {
      id: "exp-dbms-rel-tuple-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Suppose relation R(A, B) has |dom(A)| = 3 and |dom(B)| = 4. What is the maximum possible number of tuples in an instance of R?",
      options: ["12", "7", "64", "81"],
      correctOptionIndex: 0,
      answer: "12",
      explanation:
        "An instance of R is a subset of dom(A) x dom(B), which contains 3 * 4 = 12 distinct ordered pairs.",
    },
    {
      id: "exp-dbms-rel-tuple-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does a tuple in the formal relational model differ from a row in a standard SQL table?",
      options: [
        "A formal relation cannot contain duplicate tuples, whereas an SQL table without keys allows duplicate rows (multiset/bag semantics)",
        "An SQL row cannot contain NULLs, whereas a formal tuple always allows NULLs",
        "A formal tuple can have variable numbers of attributes per row, whereas SQL rows have fixed columns",
        "SQL rows are unordered sets, whereas formal tuples are strictly ordered arrays",
      ],
      correctOptionIndex: 0,
      answer:
        "A formal relation cannot contain duplicate tuples, whereas an SQL table without keys allows duplicate rows (multiset/bag semantics)",
      explanation:
        "Pure relational algebra uses set semantics (no duplicate tuples), whereas SQL uses bag (multiset) semantics unless DISTINCT or a key constraint is applied.",
    },
    {
      id: "exp-dbms-rel-tuple-6",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "In a valid relation instance R with superkey K, if two tuple references t1 and t2 satisfy t1[K] = t2[K], what must be true?",
      options: [
        "t1 and t2 must represent the exact same tuple (t1 = t2)",
        "t1 and t2 must differ on all non-key attributes",
        "K cannot be a candidate key of R",
        "At least one of t1[K] or t2[K] must be NULL",
      ],
      correctOptionIndex: 0,
      answer:
        "t1 and t2 must represent the exact same tuple (t1 = t2)",
      explanation:
        "By definition of a superkey, no two distinct tuples can agree on K; hence t1[K] = t2[K] implies t1 = t2.",
    },
  ],

  "dbms-rel-attribute": [
    {
      id: "exp-dbms-rel-attribute-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In a First Normal Form (1NF) relation, what restriction is placed on every attribute value in a tuple?",
      options: [
        "It must be an atomic (indivisible) value from the attribute's domain",
        "It must be a fixed-length integer or string",
        "It must be unique across all tuples in the relation",
        "It must not be NULL",
      ],
      correctOptionIndex: 0,
      answer:
        "It must be an atomic (indivisible) value from the attribute's domain",
      explanation:
        "1NF requires every attribute value to be atomic, disallowing nested relations, sets, or arrays as column values.",
    },
    {
      id: "exp-dbms-rel-attribute-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When mapping an ER diagram to the relational model, how is a multi-valued attribute (e.g., PhoneNumbers of an Employee) represented?",
      options: [
        "By creating a separate relation containing the entity's primary key and the attribute",
        "By storing comma-separated values in a single column of the Employee table",
        "By declaring the attribute as a composite primary key in Employee",
        "By omitting it from the schema because relational databases cannot store multiple values",
      ],
      correctOptionIndex: 0,
      answer:
        "By creating a separate relation containing the entity's primary key and the attribute",
      explanation:
        "Storing multiple values in one cell violates 1NF atomicity; decomposing into a separate relation with (EmpID, PhoneNumber) as PK preserves 1NF.",
    },
    {
      id: "exp-dbms-rel-attribute-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Relation R has 6 attributes and relation S has 4 attributes, with 2 attributes sharing the same name and domain. What are the degrees of (R x S) and (R natural join S)?",
      options: [
        "10 and 8 respectively",
        "8 and 10 respectively",
        "10 and 6 respectively",
        "24 and 8 respectively",
      ],
      correctOptionIndex: 0,
      answer: "10 and 8 respectively",
      explanation:
        "Cartesian product keeps all attributes (6 + 4 = 10), whereas natural join merges the 2 common attributes into one copy each (6 + 4 - 2 = 8).",
    },
    {
      id: "exp-dbms-rel-attribute-6",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "A table Employee(EmpID, DOB, Age) stores both Date of Birth and Age physically. Why is Age considered poor schema design as a stored base attribute?",
      options: [
        "It is a derived attribute that introduces redundancy and becomes stale as time passes unless continuously updated",
        "Age is a composite attribute that violates 1NF",
        "Storing two integer/date attributes prevents creating a primary key",
        "Derived attributes cannot participate in WHERE clause predicates",
      ],
      correctOptionIndex: 0,
      answer:
        "It is a derived attribute that introduces redundancy and becomes stale as time passes unless continuously updated",
      explanation:
        "Age can be computed from DOB and current date; storing it physically wastes space and risks inconsistency.",
    },
  ],

  "dbms-rel-domain": [
    {
      id: "exp-dbms-rel-domain-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What does an attribute's domain specify in the relational model?",
      options: [
        "The pool of atomic, permissible values that the attribute is allowed to take",
        "The maximum number of tuples allowed in the relation",
        "The physical disk block size used to store the column",
        "The index structure (B+ tree or Hash) built on the attribute",
      ],
      correctOptionIndex: 0,
      answer:
        "The pool of atomic, permissible values that the attribute is allowed to take",
      explanation:
        "A domain defines the logical set of valid atomic values (type and value range) for an attribute.",
    },
    {
      id: "exp-dbms-rel-domain-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which SQL operation directly triggers a domain constraint violation?",
      options: [
        "Inserting -5 into a column defined as Marks INT CHECK (Marks BETWEEN 0 AND 100)",
        "Inserting a duplicate value into a PRIMARY KEY column",
        "Inserting a child row whose foreign key does not exist in the parent table",
        "Deleting a parent row that is still referenced by a child row",
      ],
      correctOptionIndex: 0,
      answer:
        "Inserting -5 into a column defined as Marks INT CHECK (Marks BETWEEN 0 AND 100)",
      explanation:
        "-5 is outside the defined permissible value pool [0, 100] for Marks, violating the domain constraint (whereas the others violate key or referential integrity).",
    },
    {
      id: "exp-dbms-rel-domain-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Why is comparing Student.Age = Course.Credits flagged as semantically flawed even though both use the INT data type?",
      options: [
        "They share the same underlying implementation type but belong to different semantic domains",
        "INT columns cannot be compared across different tables in SQL",
        "Course.Credits is a derived attribute and cannot appear in joins",
        "Primary keys must be included in every equality comparison",
      ],
      correctOptionIndex: 0,
      answer:
        "They share the same underlying implementation type but belong to different semantic domains",
      explanation:
        "Domains carry semantic meaning beyond raw data types; equating age in years with course credits is logically meaningless.",
    },
    {
      id: "exp-dbms-rel-domain-6",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "Given dom(A) = {1, 2} and dom(B) = {x, y, z}, how many distinct non-empty relation instances can exist over the schema R(A, B)?",
      options: ["63", "64", "6", "32"],
      correctOptionIndex: 0,
      answer: "63",
      explanation:
        "|dom(A) x dom(B)| = 2 * 3 = 6 possible tuples. The number of subsets is 2^6 = 64; excluding the empty relation leaves 64 - 1 = 63.",
    },
  ],

  "dbms-key-super": [
    {
      id: "exp-dbms-key-super-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A relation R(A, B, C, D, E) has only one candidate key: {A, B}. How many superkeys does R have?",
      options: ["8", "16", "4", "32"],
      correctOptionIndex: 0,
      answer: "8",
      explanation:
        "Every superset of the single candidate key {A, B} is a superkey. With n = 5 attributes and k = 2 in the key, there are 2^(5 - 2) = 2^3 = 8 superkeys.",
    },
    {
      id: "exp-dbms-key-super-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "A relation R(A, B, C, D) has exactly two candidate keys: {A} and {B}. What is the total number of superkeys of R?",
      options: ["12", "16", "8", "10"],
      correctOptionIndex: 0,
      answer: "12",
      explanation:
        "Superkeys containing {A} = 2^(4-1) = 8; superkeys containing {B} = 2^(4-1) = 8; superkeys containing both {A, B} = 2^(4-2) = 4. By inclusion-exclusion: 8 + 8 - 4 = 12.",
    },
    {
      id: "exp-dbms-key-super-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which statement about superkeys is ALWAYS true for any valid relation R?",
      options: [
        "The set of all attributes of R is always a superkey",
        "Every superkey is also a candidate key",
        "A superkey must consist of at least two attributes",
        "A relation can have at most one superkey",
      ],
      correctOptionIndex: 0,
      answer: "The set of all attributes of R is always a superkey",
      explanation:
        "Because a relation cannot contain two identical tuples, the full attribute set always uniquely identifies every tuple.",
    },
    {
      id: "exp-dbms-key-super-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "If K is a superkey of relation R(U) and X is any subset of U, which of the following is guaranteed to be a superkey of R?",
      options: [
        "K union X",
        "K intersect X",
        "U - K",
        "X - K",
      ],
      correctOptionIndex: 0,
      answer: "K union X",
      explanation:
        "Any superset of a superkey preserves uniqueness and is therefore also a superkey.",
    },
  ],

  "dbms-key-candidate": [
    {
      id: "exp-dbms-key-candidate-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What additional property turns a superkey K into a candidate key?",
      options: [
        "Minimality: no proper subset of K is a superkey",
        "K must contain only a single integer attribute",
        "K must be referenced by a foreign key in another table",
        "K must allow NULL values for optional rows",
      ],
      correctOptionIndex: 0,
      answer: "Minimality: no proper subset of K is a superkey",
      explanation:
        "A candidate key is an irreducible (minimal) superkey—removing any attribute from it destroys the uniqueness property.",
    },
    {
      id: "exp-dbms-key-candidate-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Given relation R(A, B, C, D) with functional dependencies A -> B, B -> C, and C -> D, what are all the candidate keys of R?",
      options: [
        "Only {A}",
        "{A} and {B}",
        "{A, B}",
        "{A}, {B}, {C}, and {D}",
      ],
      correctOptionIndex: 0,
      answer: "Only {A}",
      explanation:
        "The closure A+ = {A, B, C, D}, and A never appears on the right-hand side of any FD, so {A} must be in every candidate key and is itself a minimal superkey.",
    },
    {
      id: "exp-dbms-key-candidate-5",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "Given relation R(A, B, C, D) with functional dependencies AB -> C, C -> D, and D -> A, how many candidate keys does R have?",
      options: ["3", "1", "2", "4"],
      correctOptionIndex: 0,
      answer: "3",
      explanation:
        "B never appears on any RHS, so B must be in every candidate key. Computing closures: (AB)+ = ABCD, (BC)+ = BCDA, (BD)+ = BDAC. Thus {A, B}, {B, C}, and {B, D} are the 3 candidate keys.",
    },
    {
      id: "exp-dbms-key-candidate-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Can two different candidate keys of the same relation have different numbers of attributes?",
      options: [
        "Yes; minimality means neither is a subset of the other, not that they have equal size",
        "No; all candidate keys of a relation must have the exact same cardinality",
        "Only if the relation is not in First Normal Form",
        "Only when one of the candidate keys contains NULLs",
      ],
      correctOptionIndex: 0,
      answer:
        "Yes; minimality means neither is a subset of the other, not that they have equal size",
      explanation:
        "For example, in Citizen(SSN, Name, DOB, Zip), both {SSN} (size 1) and {Name, DOB, Zip} (size 3) can be minimal candidate keys.",
    },
  ],

  "dbms-key-primary": [
    {
      id: "exp-dbms-key-primary-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What does the Entity Integrity constraint mandate for the primary key of a base relation?",
      options: [
        "No attribute of the primary key may have a NULL value",
        "The primary key must be an auto-incrementing integer",
        "Every table must have at least two primary keys",
        "Primary key values must be sequentially ordered without gaps",
      ],
      correctOptionIndex: 0,
      answer: "No attribute of the primary key may have a NULL value",
      explanation:
        "Entity integrity requires primary keys to be completely non-NULL so every tuple can be uniquely and unambiguously identified.",
    },
    {
      id: "exp-dbms-key-primary-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does a PRIMARY KEY constraint differ from a UNIQUE constraint in standard SQL?",
      options: [
        "A table can have only one PRIMARY KEY (which forbids NULLs), whereas it can have multiple UNIQUE constraints (which permit NULLs unless NOT NULL is added)",
        "UNIQUE constraints are faster because they never create indexes",
        "PRIMARY KEY allows duplicate values if another column differs, whereas UNIQUE does not",
        "UNIQUE constraints cannot be referenced by a FOREIGN KEY",
      ],
      correctOptionIndex: 0,
      answer:
        "A table can have only one PRIMARY KEY (which forbids NULLs), whereas it can have multiple UNIQUE constraints (which permit NULLs unless NOT NULL is added)",
      explanation:
        "SQL allows at most one PRIMARY KEY per table (implicitly NOT NULL + UNIQUE), while multiple UNIQUE constraints can exist and allow NULLs by default.",
    },
    {
      id: "exp-dbms-key-primary-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A Users table has three candidate keys: UserID (surrogate integer), SSN (national ID), and Email. Which is the best choice for the PRIMARY KEY?",
      options: [
        "UserID, because it is compact, immutable, non-NULL, and avoids exposing sensitive or mutable data in foreign keys",
        "Email, because users remember it easily and never change it",
        "SSN, because government IDs are always faster to index than integers",
        "All three combined as a composite primary key",
      ],
      correctOptionIndex: 0,
      answer:
        "UserID, because it is compact, immutable, non-NULL, and avoids exposing sensitive or mutable data in foreign keys",
      explanation:
        "Good primary keys are stable, minimal, and non-sensitive; Email can change and SSN carries privacy risks if propagated to child tables.",
    },
    {
      id: "exp-dbms-key-primary-6",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "From which set of keys is the primary key of a relation selected?",
      options: [
        "The set of candidate keys",
        "The set of foreign keys",
        "The set of non-prime attributes",
        "The set of all proper subsets of the superkeys",
      ],
      correctOptionIndex: 0,
      answer: "The set of candidate keys",
      explanation:
        "The database designer selects one candidate key as the primary key; the remaining candidate keys become alternate keys.",
    },
  ],

  "dbms-key-alternate": [
    {
      id: "exp-dbms-key-alternate-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In relational database terminology, what is an alternate key?",
      options: [
        "Any candidate key of a relation that is not chosen as the primary key",
        "A foreign key that points to a secondary table",
        "A backup primary key used only during database recovery",
        "Any non-key attribute that has an index built on it",
      ],
      correctOptionIndex: 0,
      answer:
        "Any candidate key of a relation that is not chosen as the primary key",
      explanation:
        "Alternate keys (secondary keys) are the remaining candidate keys after one candidate key has been designated as the primary key.",
    },
    {
      id: "exp-dbms-key-alternate-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If a relation R has 4 candidate keys and 12 superkeys, how many alternate keys does R have?",
      options: ["3", "4", "11", "8"],
      correctOptionIndex: 0,
      answer: "3",
      explanation:
        "Exactly one candidate key is chosen as the primary key, so the number of alternate keys is 4 - 1 = 3.",
    },
    {
      id: "exp-dbms-key-alternate-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How is an alternate key typically enforced in SQL DDL when a table already has a PRIMARY KEY?",
      options: [
        "By declaring a UNIQUE NOT NULL constraint on the alternate key attribute(s)",
        "By declaring a second PRIMARY KEY on the table",
        "By declaring a FOREIGN KEY referencing the same table",
        "By adding a CHECK (col > 0) constraint",
      ],
      correctOptionIndex: 0,
      answer:
        "By declaring a UNIQUE NOT NULL constraint on the alternate key attribute(s)",
      explanation:
        "SQL permits only one PRIMARY KEY per table, so alternate keys are enforced using UNIQUE (with NOT NULL).",
    },
    {
      id: "exp-dbms-key-alternate-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which capability is true of an alternate key in standard SQL?",
      options: [
        "It can be referenced by a FOREIGN KEY from another table",
        "It can contain duplicate non-NULL values",
        "It is automatically dropped when a primary key is defined",
        "It must contain at least one attribute from the primary key",
      ],
      correctOptionIndex: 0,
      answer: "It can be referenced by a FOREIGN KEY from another table",
      explanation:
        "SQL allows a FOREIGN KEY to reference either a PRIMARY KEY or any UNIQUE candidate (alternate) key in the parent table.",
    },
  ],

  "dbms-key-foreign": [
    {
      id: "exp-dbms-key-foreign-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "According to the formal definition of a foreign key FK in relation R1 referencing relation R2, every tuple t1 in R1 must satisfy:",
      options: [
        "t1[FK] either equals t2[PK] for some tuple t2 in R2, or t1[FK] is NULL",
        "t1[FK] must be strictly unique within R1",
        "t1[FK] must never be NULL under any circumstances",
        "R1 and R2 must be different relations with identical attribute names",
      ],
      correctOptionIndex: 0,
      answer:
        "t1[FK] either equals t2[PK] for some tuple t2 in R2, or t1[FK] is NULL",
      explanation:
        "A foreign key value must either match an existing candidate/primary key value in the referenced relation or be NULL (if the FK column allows NULLs).",
    },
    {
      id: "exp-dbms-key-foreign-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which statement about self-referencing foreign keys (e.g., Employee.ManagerID referencing Employee.EmpID) is correct?",
      options: [
        "They are valid and commonly used to represent hierarchical or tree-like relationships within a single relation",
        "They are forbidden because a foreign key cannot reference the same table",
        "They require ManagerID to be NOT NULL for every tuple, including the CEO",
        "They force EmpID and ManagerID to be equal in every row",
      ],
      correctOptionIndex: 0,
      answer:
        "They are valid and commonly used to represent hierarchical or tree-like relationships within a single relation",
      explanation:
        "A relation can reference its own primary key; the root tuple (e.g., CEO) typically has ManagerID = NULL.",
    },
    {
      id: "exp-dbms-key-foreign-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "When deleting a parent tuple, how does ON DELETE SET NULL differ from ON DELETE CASCADE?",
      options: [
        "SET NULL retains the child tuples and sets their foreign key to NULL, whereas CASCADE deletes the matching child tuples",
        "SET NULL deletes the parent and leaves dangling child references, whereas CASCADE rejects the delete",
        "SET NULL sets the parent's primary key to NULL, whereas CASCADE updates it to 0",
        "Both delete the child tuples, but SET NULL logs them first",
      ],
      correctOptionIndex: 0,
      answer:
        "SET NULL retains the child tuples and sets their foreign key to NULL, whereas CASCADE deletes the matching child tuples",
      explanation:
        "SET NULL preserves child records by breaking the link (requires nullable FK), while CASCADE propagates deletion to all dependent child rows.",
    },
    {
      id: "exp-dbms-key-foreign-6",
      type: "Debugging",
      difficulty: "Advanced",
      question:
        "Executing CREATE TABLE Orders (OrderID INT PRIMARY KEY, CustEmail VARCHAR(100) REFERENCES Customers(Email)) fails in a DBMS. What is the most likely cause?",
      options: [
        "Customers(Email) does not have a PRIMARY KEY or UNIQUE constraint",
        "A foreign key cannot be of type VARCHAR",
        "Orders already has a PRIMARY KEY, so it cannot have a FOREIGN KEY",
        "Foreign key columns must have the exact same name as the referenced column",
      ],
      correctOptionIndex: 0,
      answer:
        "Customers(Email) does not have a PRIMARY KEY or UNIQUE constraint",
      explanation:
        "A foreign key must reference a candidate key (enforced via PRIMARY KEY or UNIQUE) in the parent table so each reference resolves unambiguously.",
    },
  ],

  "dbms-key-composite": [
    {
      id: "exp-dbms-key-composite-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "When is a key classified as a composite key?",
      options: [
        "When it consists of two or more attributes that together uniquely identify each tuple",
        "When it is formed by concatenating a primary key and a foreign key into a single string column",
        "When a table has multiple independent single-attribute candidate keys",
        "When a key attribute can store multiple values in one cell",
      ],
      correctOptionIndex: 0,
      answer:
        "When it consists of two or more attributes that together uniquely identify each tuple",
      explanation:
        "A composite key uses multiple attributes together because no single attribute in the set is sufficient for uniqueness.",
    },
    {
      id: "exp-dbms-key-composite-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a junction table Enrollment(StudentID, CourseID, Grade) representing a many-to-many relationship, why is (StudentID, CourseID) a composite primary key?",
      options: [
        "A student can take multiple courses and a course can have multiple students, so neither column is unique alone, but the pair is unique",
        "Grade depends only on StudentID",
        "Foreign keys cannot exist without being part of a composite primary key",
        "SQL requires junction tables to have at least two columns in the primary key",
      ],
      correctOptionIndex: 0,
      answer:
        "A student can take multiple courses and a course can have multiple students, so neither column is unique alone, but the pair is unique",
      explanation:
        "In M:N associative tables, duplicates occur in each individual FK column, while their combination uniquely identifies each enrollment.",
    },
    {
      id: "exp-dbms-key-composite-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A table has composite primary key (DeptID, ProjectID). Which row insertion violates Entity Integrity?",
      options: [
        "Inserting (10, NULL)",
        "Inserting (10, 200) when (10, 300) already exists",
        "Inserting (20, 200) when (10, 200) already exists",
        "Inserting (30, 400) when neither 30 nor 400 appeared before",
      ],
      correctOptionIndex: 0,
      answer: "Inserting (10, NULL)",
      explanation:
        "Entity integrity forbids NULL in ANY component attribute of a primary key, including partial NULLs in a composite primary key.",
    },
    {
      id: "exp-dbms-key-composite-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question:
        "Relation R(A, B, C) has composite primary key (A, B) and functional dependency A -> C. Which normal form does R violate?",
      options: [
        "Second Normal Form (2NF), due to partial dependency of C on A",
        "First Normal Form (1NF), because the primary key is composite",
        "Domain integrity, because A determines C",
        "Referential integrity, because B is not referenced",
      ],
      correctOptionIndex: 0,
      answer:
        "Second Normal Form (2NF), due to partial dependency of C on A",
      explanation:
        "A non-prime attribute C depends on a proper subset (A) of the composite candidate key (A, B), which is the definition of a partial dependency violating 2NF.",
    },
  ],

  "dbms-rel-constraints": [
    {
      id: "exp-dbms-rel-constraints-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which of the following are the three fundamental schema-based integrity constraints in the relational data model?",
      options: [
        "Domain constraints, Key/Entity Integrity constraints, and Referential Integrity constraints",
        "Indexing constraints, Partitioning constraints, and Caching constraints",
        "Selection constraints, Projection constraints, and Join constraints",
        "Normalization constraints, View constraints, and Trigger constraints",
      ],
      correctOptionIndex: 0,
      answer:
        "Domain constraints, Key/Entity Integrity constraints, and Referential Integrity constraints",
      explanation:
        "The core relational schema constraints govern valid attribute values (domain), tuple uniqueness/non-null PK (key/entity integrity), and cross-table references (referential integrity).",
    },
    {
      id: "exp-dbms-rel-constraints-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How is a business rule like 'An employee's salary must not exceed their manager's salary' typically classified and enforced?",
      options: [
        "As an application/semantic (state) constraint enforced via triggers or assertions, rather than a simple key or domain constraint",
        "As an entity integrity constraint enforced by PRIMARY KEY",
        "As a domain constraint on the Salary column alone",
        "As a referential integrity constraint with ON DELETE CASCADE",
      ],
      correctOptionIndex: 0,
      answer:
        "As an application/semantic (state) constraint enforced via triggers or assertions, rather than a simple key or domain constraint",
      explanation:
        "Rules comparing values across different tuples or tables cannot be expressed via standard domain, key, or FK declarations and require general semantic constraints (triggers/assertions).",
    },
    {
      id: "exp-dbms-rel-constraints-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Table Student(RollNo INT PRIMARY KEY, Name VARCHAR(50)) contains (101, 'Alice'). Attempting to insert (101, 'Bob') violates which constraint?",
      options: [
        "Key constraint",
        "Domain constraint",
        "Referential integrity constraint",
        "NULL constraint",
      ],
      correctOptionIndex: 0,
      answer: "Key constraint",
      explanation:
        "RollNo 101 already exists in the relation, violating the uniqueness requirement of the primary key.",
    },
    {
      id: "exp-dbms-rel-constraints-6",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "Which database modification operation can NEVER cause a referential integrity violation?",
      options: [
        "Deleting a tuple from the referencing (child) relation",
        "Deleting a tuple from the referenced (parent) relation",
        "Inserting a tuple into the referencing (child) relation",
        "Updating the primary key of a tuple in the referenced (parent) relation",
      ],
      correctOptionIndex: 0,
      answer: "Deleting a tuple from the referencing (child) relation",
      explanation:
        "Removing a child tuple only removes a reference; it cannot leave any remaining foreign key pointing to a non-existent parent tuple.",
    },
  ],

  "dbms-rel-referential-integrity": [
    {
      id: "exp-dbms-rel-referential-integrity-3",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "What happens when you attempt to delete a Department row that is still referenced by Employee rows if the foreign key uses ON DELETE RESTRICT?",
      options: [
        "The DELETE operation is rejected and an error is raised",
        "The matching Employee rows are automatically deleted",
        "The matching Employee rows have their DeptID set to NULL",
        "The Department row is deleted and Employee.DeptID becomes a dangling pointer",
      ],
      correctOptionIndex: 0,
      answer: "The DELETE operation is rejected and an error is raised",
      explanation:
        "ON DELETE RESTRICT blocks deletion of any parent tuple that still has referencing child tuples.",
    },
    {
      id: "exp-dbms-rel-referential-integrity-4",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Dept(DeptID PK) has {(10, 'HR'), (20, 'IT')}. Emp(EmpID PK, DeptID FK REFERENCES Dept ON DELETE CASCADE) has {(1, 10), (2, 10), (3, 20)}. After executing DELETE FROM Dept WHERE DeptID = 10;, how many rows remain in Emp?",
      options: ["1", "2", "3", "0"],
      correctOptionIndex: 0,
      answer: "1",
      explanation:
        "ON DELETE CASCADE automatically deletes employees (1, 10) and (2, 10) when Dept 10 is deleted, leaving only (3, 20).",
    },
    {
      id: "exp-dbms-rel-referential-integrity-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which operation on a child table with a foreign key FK referencing Parent(PK) violates referential integrity?",
      options: [
        "Inserting a child tuple with a non-NULL FK value that does not appear in Parent(PK)",
        "Inserting a child tuple with FK = NULL when FK is nullable",
        "Inserting multiple child tuples that reference the same Parent(PK) value",
        "Deleting a child tuple whose Parent(PK) still exists",
      ],
      correctOptionIndex: 0,
      answer:
        "Inserting a child tuple with a non-NULL FK value that does not appear in Parent(PK)",
      explanation:
        "Every non-NULL foreign key value in the child table must match an existing primary/candidate key in the parent table.",
    },
    {
      id: "exp-dbms-rel-referential-integrity-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question:
        "If Employee.DeptID references Dept.DeptID with ON UPDATE CASCADE, what happens when Dept.DeptID is updated from 10 to 100?",
      options: [
        "The Dept row updates to 100 and all Employee rows with DeptID = 10 are automatically updated to 100",
        "The update is rejected because DeptID is referenced by Employee",
        "Dept.DeptID updates to 100 and matching Employee.DeptID values are set to NULL",
        "All Employee rows with DeptID = 10 are deleted",
      ],
      correctOptionIndex: 0,
      answer:
        "The Dept row updates to 100 and all Employee rows with DeptID = 10 are automatically updated to 100",
      explanation:
        "ON UPDATE CASCADE propagates primary key changes in the parent table to all matching foreign key values in the child table.",
    },
  ],

  "dbms-ra-selection": [
    {
      id: "exp-dbms-ra-selection-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What does the relational algebra selection operator (sigma_p(R)) do to the schema and size of relation R?",
      options: [
        "It keeps the exact same attributes (same degree) and returns a subset of tuples (cardinality <= |R|)",
        "It reduces the number of attributes while keeping all tuples",
        "It creates a new relation with degree equal to the number of conditions in p",
        "It automatically removes attributes mentioned in predicate p",
      ],
      correctOptionIndex: 0,
      answer:
        "It keeps the exact same attributes (same degree) and returns a subset of tuples (cardinality <= |R|)",
      explanation:
        "Selection performs horizontal filtering: it retains all columns of R and keeps only tuples satisfying predicate p.",
    },
    {
      id: "exp-dbms-ra-selection-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which algebraic equivalence is ALWAYS valid for cascading selections on relation R?",
      options: [
        "sigma_p1(sigma_p2(R)) = sigma_p2(sigma_p1(R)) = sigma_(p1 AND p2)(R)",
        "sigma_p1(sigma_p2(R)) = sigma_(p1 OR p2)(R)",
        "sigma_p1(sigma_p2(R)) = sigma_p1(R) union sigma_p2(R)",
        "sigma_p1(sigma_p2(R)) = sigma_p1(R) - sigma_p2(R)",
      ],
      correctOptionIndex: 0,
      answer:
        "sigma_p1(sigma_p2(R)) = sigma_p2(sigma_p1(R)) = sigma_(p1 AND p2)(R)",
      explanation:
        "Selection is commutative and cascading selections combine conjunctively (AND).",
    },
    {
      id: "exp-dbms-ra-selection-5",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Given Emp(ID, Dept, Sal) = {(1, 'IT', 50), (2, 'HR', 40), (3, 'IT', 70), (4, 'HR', 60)}, what is the cardinality of sigma_(Dept='IT' OR Sal > 55)(Emp)?",
      options: ["3", "2", "1", "4"],
      correctOptionIndex: 0,
      answer: "3",
      explanation:
        "Tuples 1 (Dept='IT'), 3 (Dept='IT' and Sal > 55), and 4 (Sal > 55) satisfy the predicate, giving 3 tuples.",
    },
    {
      id: "exp-dbms-ra-selection-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "When is a query optimizer permitted to push selection sigma_p inside a join as sigma_p(R join S) = sigma_p(R) join S?",
      options: [
        "When all attributes referenced in predicate p belong solely to relation R",
        "Always, regardless of which attributes appear in p",
        "Only when R and S have identical schemas",
        "Only when p uses an OR connective across attributes of R and S",
      ],
      correctOptionIndex: 0,
      answer:
        "When all attributes referenced in predicate p belong solely to relation R",
      explanation:
        "Selection pushdown to R is valid only if p references attributes exclusively in R; doing so shrinks intermediate join input.",
    },
  ],

  "dbms-ra-projection": [
    {
      id: "exp-dbms-ra-projection-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "How does relational algebra projection (pi_L(R)) differ from SQL's default SELECT L FROM R?",
      options: [
        "Relational algebra projection automatically eliminates duplicate tuples, whereas SQL SELECT retains duplicates unless DISTINCT is specified",
        "Relational algebra projection retains duplicates, whereas SQL SELECT always removes them",
        "Relational algebra projection filters rows, whereas SQL SELECT filters columns",
        "SQL SELECT cannot project a subset of columns",
      ],
      correctOptionIndex: 0,
      answer:
        "Relational algebra projection automatically eliminates duplicate tuples, whereas SQL SELECT retains duplicates unless DISTINCT is specified",
      explanation:
        "Because relational algebra outputs sets, pi_L(R) always deduplicates; SQL uses bag semantics unless SELECT DISTINCT is written.",
    },
    {
      id: "exp-dbms-ra-projection-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Relation R(A, B, C) contains 5 tuples: (1,2,3), (1,2,4), (1,3,3), (2,2,3), (2,2,4). What is the cardinality of pi_{A, B}(R)?",
      options: ["3", "5", "4", "2"],
      correctOptionIndex: 0,
      answer: "3",
      explanation:
        "Projecting onto (A, B) yields (1,2), (1,2), (1,3), (2,2), (2,2). After duplicate elimination, 3 distinct tuples remain: (1,2), (1,3), (2,2).",
    },
    {
      id: "exp-dbms-ra-projection-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Under what condition does the projection cascade pi_L1(pi_L2(R)) = pi_L1(R) hold?",
      options: [
        "L1 is a subset of L2 (L1 <= L2)",
        "L2 is a subset of L1",
        "L1 and L2 are disjoint",
        "R has no duplicate tuples",
      ],
      correctOptionIndex: 0,
      answer: "L1 is a subset of L2 (L1 <= L2)",
      explanation:
        "The outer projection pi_L1 can only access attributes retained by the inner projection pi_L2, which requires L1 to be a subset of L2.",
    },
    {
      id: "exp-dbms-ra-projection-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "When can selection and projection commute: pi_L(sigma_p(R)) = sigma_p(pi_L(R))?",
      options: [
        "When all attributes referenced in predicate p are included in the projection list L",
        "Always, for any predicate p and attribute list L",
        "Never, because selection must always execute before projection",
        "Only when L contains a candidate key of R",
      ],
      correctOptionIndex: 0,
      answer:
        "When all attributes referenced in predicate p are included in the projection list L",
      explanation:
        "If p references an attribute not in L, applying pi_L first removes that attribute and makes sigma_p(pi_L(R)) invalid.",
    },
  ],

  "dbms-ra-union": [
    {
      id: "exp-dbms-ra-union-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What does union compatibility (type compatibility) require for R union S to be valid?",
      options: [
        "R and S must have the same degree (number of attributes) and pairwise compatible domains for corresponding attributes",
        "R and S must have the exact same cardinality",
        "R and S must share at least one common tuple",
        "R and S must have identical primary key names",
      ],
      correctOptionIndex: 0,
      answer:
        "R and S must have the same degree (number of attributes) and pairwise compatible domains for corresponding attributes",
      explanation:
        "Union, intersection, and set difference require both operands to have equal arity and compatible domains in each column position.",
    },
    {
      id: "exp-dbms-ra-union-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If union-compatible relations R and S have cardinalities |R| = 10 and |S| = 7, what are the minimum and maximum possible cardinalities of R union S?",
      options: [
        "Minimum = 10, Maximum = 17",
        "Minimum = 7, Maximum = 17",
        "Minimum = 3, Maximum = 10",
        "Minimum = 0, Maximum = 70",
      ],
      correctOptionIndex: 0,
      answer: "Minimum = 10, Maximum = 17",
      explanation:
        "Minimum occurs when S is a subset of R (|R union S| = 10); maximum occurs when R and S are disjoint (10 + 7 = 17).",
    },
    {
      id: "exp-dbms-ra-union-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which algebraic properties hold for the union operator in relational algebra?",
      options: [
        "Both commutative (R union S = S union R) and associative ((R union S) union T = R union (S union T))",
        "Commutative only, not associative",
        "Associative only, not commutative",
        "Neither commutative nor associative",
      ],
      correctOptionIndex: 0,
      answer:
        "Both commutative (R union S = S union R) and associative ((R union S) union T = R union (S union T))",
      explanation:
        "Set union is both commutative and associative, allowing optimizers to reorder multi-way unions.",
    },
    {
      id: "exp-dbms-ra-union-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which SQL operator corresponds directly to relational algebra union (R union S)?",
      options: [
        "UNION (which eliminates duplicates)",
        "UNION ALL (which retains duplicates)",
        "CROSS JOIN",
        "FULL OUTER JOIN",
      ],
      correctOptionIndex: 0,
      answer: "UNION (which eliminates duplicates)",
      explanation:
        "Relational algebra union follows set semantics and removes duplicates, matching SQL UNION rather than UNION ALL.",
    },
  ],

  "dbms-ra-intersection": [
    {
      id: "exp-dbms-ra-intersection-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Why is intersection (R intersect S) classified as a derived (non-fundamental) operator in relational algebra?",
      options: [
        "It can be expressed using set difference as R - (R - S)",
        "It can be expressed using selection and projection alone",
        "It is only defined for relations of degree 1",
        "It violates closure under the relational model",
      ],
      correctOptionIndex: 0,
      answer: "It can be expressed using set difference as R - (R - S)",
      explanation:
        "The five fundamental operators are selection, projection, union, set difference, and Cartesian product; R intersect S = R - (R - S).",
    },
    {
      id: "exp-dbms-ra-intersection-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If union-compatible relations R and S have |R| = 12 and |S| = 8, what is the possible range of |R intersect S|?",
      options: [
        "0 to 8",
        "4 to 12",
        "0 to 12",
        "8 to 20",
      ],
      correctOptionIndex: 0,
      answer: "0 to 8",
      explanation:
        "If R and S are disjoint, |R intersect S| = 0; if S is a subset of R, |R intersect S| = min(12, 8) = 8.",
    },
    {
      id: "exp-dbms-ra-intersection-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which equivalence holds for selection over intersection?",
      options: [
        "sigma_p(R intersect S) = sigma_p(R) intersect sigma_p(S)",
        "sigma_p(R intersect S) = sigma_p(R) union sigma_p(S)",
        "sigma_p(R intersect S) = R intersect S",
        "sigma_p(R intersect S) = sigma_p(R) - S",
      ],
      correctOptionIndex: 0,
      answer: "sigma_p(R intersect S) = sigma_p(R) intersect sigma_p(S)",
      explanation:
        "Selection distributes over intersection (and also over union and set difference).",
    },
    {
      id: "exp-dbms-ra-intersection-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question:
        "If R(A, B) and S(A, B) have the exact same attribute names and domains, which operation produces the exact same result as R intersect S?",
      options: [
        "R natural join S",
        "R x S",
        "R - S",
        "R left outer join S",
      ],
      correctOptionIndex: 0,
      answer: "R natural join S",
      explanation:
        "When all attributes of R and S are common, natural join matches tuples equal on every attribute and keeps one copy, which is identical to R intersect S.",
    },
  ],

  "dbms-ra-set-difference": [
    {
      id: "exp-dbms-ra-set-difference-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which property is TRUE of the relational algebra set difference operator (R - S)?",
      options: [
        "It is neither commutative nor associative",
        "It is commutative but not associative",
        "It is associative but not commutative",
        "It does not require R and S to be union-compatible",
      ],
      correctOptionIndex: 0,
      answer: "It is neither commutative nor associative",
      explanation:
        "In general, R - S != S - R and (R - S) - T != R - (S - T).",
    },
    {
      id: "exp-dbms-ra-set-difference-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given union-compatible relations R and S with |R| = 15 and |S| = 6, what are the minimum and maximum possible cardinalities of R - S?",
      options: [
        "Minimum = 9, Maximum = 15",
        "Minimum = 0, Maximum = 15",
        "Minimum = 6, Maximum = 15",
        "Minimum = 9, Maximum = 21",
      ],
      correctOptionIndex: 0,
      answer: "Minimum = 9, Maximum = 15",
      explanation:
        "Minimum occurs when S is a subset of R (15 - 6 = 9); maximum occurs when R and S are disjoint (15 - 0 = 15).",
    },
    {
      id: "exp-dbms-ra-set-difference-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Given Student(SID, Name) and Enrolled(SID, CID), which relational algebra expression finds the SIDs of students not enrolled in any course?",
      options: [
        "pi_SID(Student) - pi_SID(Enrolled)",
        "pi_SID(Student) union pi_SID(Enrolled)",
        "Student - Enrolled",
        "pi_SID(Student) intersect pi_SID(Enrolled)",
      ],
      correctOptionIndex: 0,
      answer: "pi_SID(Student) - pi_SID(Enrolled)",
      explanation:
        "Projecting both relations onto SID makes them union-compatible; subtracting enrolled SIDs from all student SIDs yields unenrolled students.",
    },
    {
      id: "exp-dbms-ra-set-difference-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Which equivalence holds for pushing selection past set difference?",
      options: [
        "sigma_p(R - S) = sigma_p(R) - sigma_p(S)",
        "sigma_p(R - S) = sigma_p(R) union S",
        "sigma_p(R - S) = R - sigma_p(S)",
        "Selection cannot be pushed into set difference",
      ],
      correctOptionIndex: 0,
      answer: "sigma_p(R - S) = sigma_p(R) - sigma_p(S)",
      explanation:
        "A tuple is in sigma_p(R - S) iff it satisfies p, is in R, and is not in S—which equals sigma_p(R) - sigma_p(S) (and also sigma_p(R) - S).",
    },
  ],

  "dbms-ra-cartesian-product": [
    {
      id: "exp-dbms-ra-cartesian-product-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "Relation R has degree 3 and 10 tuples, and relation S has degree 4 and 5 tuples. What are the degree and cardinality of R x S?",
      options: [
        "Degree = 7, Cardinality = 50",
        "Degree = 12, Cardinality = 15",
        "Degree = 7, Cardinality = 15",
        "Degree = 12, Cardinality = 50",
      ],
      correctOptionIndex: 0,
      answer: "Degree = 7, Cardinality = 50",
      explanation:
        "Cartesian product concatenates attributes (3 + 4 = 7) and pairs every tuple of R with every tuple of S (10 * 5 = 50).",
    },
    {
      id: "exp-dbms-ra-cartesian-product-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "If R and S share an attribute named ID, what happens when computing R x S?",
      options: [
        "Both attributes are retained and disambiguated using relation prefixes (R.ID and S.ID)",
        "The operation fails because operands of Cartesian product must have disjoint attribute names",
        "The two ID columns are automatically merged into one",
        "Only tuples where R.ID = S.ID are included in the output",
      ],
      correctOptionIndex: 0,
      answer:
        "Both attributes are retained and disambiguated using relation prefixes (R.ID and S.ID)",
      explanation:
        "Unlike union-based operators, Cartesian product does not require union compatibility and keeps all attributes, qualifying ambiguous names with their relation name.",
    },
    {
      id: "exp-dbms-ra-cartesian-product-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How is a theta join (R join_theta S) expressed using fundamental relational algebra operators?",
      options: [
        "sigma_theta(R x S)",
        "pi_theta(R x S)",
        "R x sigma_theta(S)",
        "(R union S) - theta",
      ],
      correctOptionIndex: 0,
      answer: "sigma_theta(R x S)",
      explanation:
        "A theta join is logically defined as a Cartesian product followed by a selection using the join predicate theta.",
    },
    {
      id: "exp-dbms-ra-cartesian-product-6",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "Why do query optimizers avoid materializing R x S directly when executing a join?",
      options: [
        "R x S produces |R| * |S| intermediate tuples, most of which do not satisfy the join condition and waste I/O and memory",
        "Cartesian product is not closed under the relational model",
        "Cartesian product cannot be computed when either R or S has a primary key",
        "Cartesian product eliminates tuples with NULL values",
      ],
      correctOptionIndex: 0,
      answer:
        "R x S produces |R| * |S| intermediate tuples, most of which do not satisfy the join condition and waste I/O and memory",
      explanation:
        "Materializing a cross product of large tables explodes in size (O(|R| * |S|)); hash join or sort-merge join avoids generating non-matching pairs.",
    },
  ],

  "dbms-ra-rename": [
    {
      id: "exp-dbms-ra-rename-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What does the relational algebra rename operator rho_S(B1, ..., Bn)(R) modify?",
      options: [
        "Only the relation name and/or attribute names; the tuples, degree, and cardinality remain unchanged",
        "The tuple values inside R",
        "The number of attributes in R by dropping unnamed columns",
        "The underlying stored table schema permanently on disk",
      ],
      correctOptionIndex: 0,
      answer:
        "Only the relation name and/or attribute names; the tuples, degree, and cardinality remain unchanged",
      explanation:
        "Rename is a purely metadata/schema-level operator on the result relation; it does not filter or alter data values.",
    },
    {
      id: "exp-dbms-ra-rename-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "In which situation is the rename operator essential in relational algebra?",
      options: [
        "When performing a self-join, such as finding employees who earn more than their own manager from Emp(ID, MgrID, Sal)",
        "When filtering rows using a single-table selection sigma_p(R)",
        "When counting the number of attributes in a relation",
        "When removing duplicate rows after a projection",
      ],
      correctOptionIndex: 0,
      answer:
        "When performing a self-join, such as finding employees who earn more than their own manager from Emp(ID, MgrID, Sal)",
      explanation:
        "Joining Emp with itself requires renaming one copy (e.g., rho_Mgr(Emp)) so attributes like Emp.MgrID and Mgr.ID can be distinguished.",
    },
    {
      id: "exp-dbms-ra-rename-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Given Emp(ID, Name) with 20 tuples, what is the schema and cardinality of rho_Staff(EID, EName)(Emp)?",
      options: [
        "Schema Staff(EID, EName), Cardinality = 20",
        "Schema Emp(ID, Name), Cardinality = 20",
        "Schema Staff(ID, Name, EID, EName), Cardinality = 20",
        "Schema Staff(EID, EName), Cardinality = 0",
      ],
      correctOptionIndex: 0,
      answer: "Schema Staff(EID, EName), Cardinality = 20",
      explanation:
        "rho renames the relation to Staff and its attributes to (EID, EName) while preserving all 20 tuples.",
    },
    {
      id: "exp-dbms-ra-rename-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "Which SQL construct directly corresponds to the relational algebra rename operator?",
      options: [
        "The AS alias clause for tables in FROM and columns in SELECT",
        "The ALTER TABLE ... RENAME DDL statement",
        "The DISTINCT keyword in SELECT",
        "The GROUP BY clause",
      ],
      correctOptionIndex: 0,
      answer:
        "The AS alias clause for tables in FROM and columns in SELECT",
      explanation:
        "Query-scoped aliasing via AS (e.g., FROM Emp AS M) mirrors rho, whereas ALTER TABLE mutates persistent catalog metadata.",
    },
  ],

  "dbms-ra-join-operations": [
    {
      id: "exp-dbms-ra-join-operations-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given R(A, B, C) and S(B, C, D), what are the degrees of the natural join (R natural join S) and the theta join (R join_(R.B = S.B) S)?",
      options: [
        "Natural join degree = 4; Theta join degree = 6",
        "Natural join degree = 6; Theta join degree = 4",
        "Natural join degree = 4; Theta join degree = 4",
        "Natural join degree = 5; Theta join degree = 6",
      ],
      correctOptionIndex: 0,
      answer: "Natural join degree = 4; Theta join degree = 6",
      explanation:
        "Natural join equates both B and C and deduplicates common columns (3 + 3 - 2 = 4). Theta join keeps all columns from both operands (3 + 3 = 6).",
    },
    {
      id: "exp-dbms-ra-join-operations-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Relation R(A, B) has 5 tuples and S(B, C) has 4 tuples. If R.B is a NOT NULL foreign key referencing primary key S.B, what is the exact cardinality of R natural join S?",
      options: ["5", "4", "9", "20"],
      correctOptionIndex: 0,
      answer: "5",
      explanation:
        "Because R.B is a NOT NULL FK referencing PK S.B, every tuple in R matches exactly one tuple in S, yielding |R| = 5 tuples.",
    },
    {
      id: "exp-dbms-ra-join-operations-5",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "How does a natural join differ from an equi-join in relational algebra?",
      options: [
        "Natural join implicitly equates all identically named attributes and removes duplicate columns, whereas equi-join uses an explicit equality predicate and retains both compared columns",
        "Natural join allows < and > comparisons, whereas equi-join only allows =",
        "Equi-join removes unmatched tuples, whereas natural join pads them with NULLs",
        "Natural join requires union compatibility, whereas equi-join does not",
      ],
      correctOptionIndex: 0,
      answer:
        "Natural join implicitly equates all identically named attributes and removes duplicate columns, whereas equi-join uses an explicit equality predicate and retains both compared columns",
      explanation:
        "Equi-join is a special case of theta join using = predicates (retaining all attributes); natural join adds automatic common-attribute matching and column deduplication.",
    },
    {
      id: "exp-dbms-ra-join-operations-6",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Given R(A, B) = {(1, 10), (2, 20), (3, 30)} and S(B, C) = {(10, 'x'), (40, 'y')}, what is the result of the left outer join (R left outer join S) on B?",
      options: [
        "{(1, 10, 'x'), (2, 20, NULL), (3, 30, NULL)}",
        "{(1, 10, 'x')}",
        "{(1, 10, 'x'), (NULL, 40, 'y')}",
        "{(1, 10, 'x'), (2, 20, NULL), (3, 30, NULL), (NULL, 40, 'y')}",
      ],
      correctOptionIndex: 0,
      answer: "{(1, 10, 'x'), (2, 20, NULL), (3, 30, NULL)}",
      explanation:
        "Left outer join preserves all tuples of R: (1, 10) matches (10, 'x'), while (2, 20) and (3, 30) have no match in S and are padded with NULL for C.",
    },
  ],

  "dbms-ra-division": [
    {
      id: "exp-dbms-ra-division-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which type of query requirement is the relational algebra division operator (R / S) specifically designed to express?",
      options: [
        "Universal quantification ('for all'), such as finding entities associated with every tuple in S",
        "Existential quantification ('there exists at least one')",
        "Computing numeric averages across grouped tuples",
        "Finding tuples in R that have no match in S",
      ],
      correctOptionIndex: 0,
      answer:
        "Universal quantification ('for all'), such as finding entities associated with every tuple in S",
      explanation:
        "Division answers 'for all' queries (e.g., students who completed all required courses in S).",
    },
    {
      id: "exp-dbms-ra-division-4",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Given R(A, B) = {(1, x), (1, y), (2, x), (3, x), (3, y), (3, z)} and S(B) = {(x), (y)}, what is R / S?",
      options: [
        "{(1), (3)}",
        "{(1), (2), (3)}",
        "{(3)}",
        "{(1)}",
      ],
      correctOptionIndex: 0,
      answer: "{(1), (3)}",
      explanation:
        "Values 1 and 3 are each paired with both x and y from S (extra values like z for 3 are allowed); 2 is missing y, so it is excluded.",
    },
    {
      id: "exp-dbms-ra-division-5",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "How is division R(A, B) / S(B) expressed using the five fundamental relational algebra operators?",
      options: [
        "pi_A(R) - pi_A((pi_A(R) x S) - R)",
        "pi_A(R) - pi_A(R x S)",
        "pi_A(R natural join S)",
        "pi_A(R) union pi_A(S)",
      ],
      correctOptionIndex: 0,
      answer: "pi_A(R) - pi_A((pi_A(R) x S) - R)",
      explanation:
        "(pi_A(R) x S) - R finds all (A, B) pairs that are missing from R; projecting A gives disqualified A values, which are subtracted from pi_A(R).",
    },
    {
      id: "exp-dbms-ra-division-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If relation R(A, B, C) has 10 tuples and relation S(B, C) has 4 tuples, what are the degree and maximum possible cardinality of R / S?",
      options: [
        "Degree = 1, Maximum cardinality = 2",
        "Degree = 2, Maximum cardinality = 4",
        "Degree = 1, Maximum cardinality = 10",
        "Degree = 3, Maximum cardinality = 2",
      ],
      correctOptionIndex: 0,
      answer: "Degree = 1, Maximum cardinality = 2",
      explanation:
        "The schema of R / S is attrs(R) - attrs(S) = {A} (degree 1). Each qualifying A value must pair with all 4 tuples of S, so at most floor(10 / 4) = 2 values can qualify.",
    },
  ],
};
