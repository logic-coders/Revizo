import { ExamSyllabusItem } from "@/types/core-cs";

export const EXAM_SYLLABUS_WEIGHTAGE: ExamSyllabusItem[] = [
  {
    no: 1,
    subject: "Programming Concepts (Java/C/C++)",
    weightagePercent: 30,
    marks: 30,
    focusNotes:
      "Highest-weight area: pointers/memory model, OOP, scope/binding, parameter passing, functional & logic programming, recursion, code tracing, and Java/C++ implementation.",
    mappedSubjectSlugs: ["programming-concepts", "dsa", "algorithms"],
  },
  {
    no: 2,
    subject: "Database Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Relational model, keys, ER modeling, relational algebra, tuple calculus, file organisation, normalization (1NF–BCNF), ACID transactions, locks, deadlocks, serializability, and B/B+ tree indexing.",
    mappedSubjectSlugs: ["dbms"],
  },
  {
    no: 3,
    subject: "SQL Queries",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "SELECT, VIEW, TRUNCATE/DELETE/UPDATE, ALTER, INNER & OUTER JOINs, aggregates, UNION/INTERSECT/EXCEPT, IN/EXISTS, nested queries, CTEs, window functions, and triggers.",
    mappedSubjectSlugs: ["sql", "dbms"],
  },
  {
    no: 4,
    subject: "Data Analytics (Python/R)",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Regex, slicing, reshaping, DataFrames, dicts/sets, lists, file management, classes/functions, data mining (Apriori/clustering/classification), import/export, and charts in Python & R.",
    mappedSubjectSlugs: ["python-r-analytics", "algorithms"],
  },
  {
    no: 5,
    subject: "Algorithms for Problem Solving",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Asymptotic analysis, tree/graph traversals, connected components, MST, shortest paths, hashing, sorting, searching, greedy, dynamic programming, and divide & conquer.",
    mappedSubjectSlugs: ["algorithms", "dsa"],
  },
  {
    no: 6,
    subject: "Networking Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "OSI & TCP/IP layers, LAN technologies, Ethernet, Token Ring, IPv4/IPv6 addressing, CIDR subnetting, TCP/UDP, switches/gateways/routers, DNS, SMTP, POP, FTP, HTTP, and firewalls.",
    mappedSubjectSlugs: ["computer-networks"],
  },
  {
    no: 7,
    subject: "Information & Cyber Security",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "CIA triad, authentication, RBAC/ABAC, cryptography, PKI/TLS, network & software development security, OWASP attacks, network audit, and systems audit.",
    mappedSubjectSlugs: ["cyber-security"],
  },
  {
    no: 8,
    subject: "Data Warehousing",
    weightagePercent: 5,
    marks: 5,
    focusNotes:
      "Data extraction, cleaning, transformation (SCDs), ETL/ELT loading, metadata & lineage, data cube (OLAP ops), data marts, and Star/Snowflake/Galaxy data models.",
    mappedSubjectSlugs: ["data-warehousing"],
  },
  {
    no: 9,
    subject: "Shell Programming & Supporting Linux",
    weightagePercent: 5,
    marks: 5,
    focusNotes:
      "Official SEBI Phase I syllabus includes Shell Programming (POSIX/Bash, variables, loops, grep/sed/awk, pipes, exit codes, UNIX commands). Separate Linux repository provides additional supporting system-administration knowledge (not listed as a separate official weighted paper).",
    mappedSubjectSlugs: ["shell-programming", "linux", "operating-systems"],
  },
];
