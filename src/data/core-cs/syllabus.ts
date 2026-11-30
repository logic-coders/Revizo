import { ExamSyllabusItem } from "@/types/core-cs";

export const EXAM_SYLLABUS_WEIGHTAGE: ExamSyllabusItem[] = [
  {
    no: 1,
    subject: "Programming Concepts (Java/C/C++)",
    weightagePercent: 30,
    marks: 30,
    focusNotes:
      "Highest-weight area: pointers/memory model, OOP, recursion, code tracing, standard containers, and implementation in Java, C, and C++.",
    mappedSubjectSlugs: ["dsa", "algorithms"],
  },
  {
    no: 2,
    subject: "Database Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Relational model, keys, ER modeling, normalization (1NF–BCNF), ACID transactions, locks, deadlocks, serializability, and B/B+ tree indexing.",
    mappedSubjectSlugs: ["dbms"],
  },
  {
    no: 3,
    subject: "SQL Queries",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Joins, subqueries, GROUP BY / HAVING, window functions, views, triggers, stored procedures, and DDL/DML constraints.",
    mappedSubjectSlugs: ["dbms"],
  },
  {
    no: 4,
    subject: "Data Analytics (Python/R)",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Exploratory metrics, aggregations, statistical distributions, data cleaning transformations, and analytical query patterns.",
    mappedSubjectSlugs: ["dbms", "algorithms"],
  },
  {
    no: 5,
    subject: "Algorithms for Problem Solving",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Asymptotic analysis, Master Theorem, Divide & Conquer, Greedy, Dynamic Programming, Backtracking, Graph shortest paths, MST, and NP classes.",
    mappedSubjectSlugs: ["algorithms", "dsa"],
  },
  {
    no: 6,
    subject: "Networking Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "OSI & TCP/IP layers, IPv4/IPv6 addressing, CIDR subnetting, ARP/ICMP, TCP handshake & congestion control, DNS, DHCP, HTTP/HTTPS, and firewalls.",
    mappedSubjectSlugs: ["computer-networks"],
  },
  {
    no: 7,
    subject: "Information & Cyber Security",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "CIA triad, RBAC/ABAC access control, symmetric/asymmetric cryptography, hashing, PKI, SSL/TLS, IDS/IPS, OWASP Top threats (SQLi/XSS/CSRF/DDoS), and auditing.",
    mappedSubjectSlugs: ["cyber-security"],
  },
  {
    no: 8,
    subject: "Data Warehousing",
    weightagePercent: 5,
    marks: 5,
    focusNotes:
      "OLTP vs OLAP, Star & Snowflake schemas, fact vs dimension tables, and ETL/ELT data pipelines.",
    mappedSubjectSlugs: ["dbms"],
  },
  {
    no: 9,
    subject: "Shell Programming",
    weightagePercent: 5,
    marks: 5,
    focusNotes:
      "POSIX/Bash scripting, pipes & redirection, exit codes, grep/sed/awk text processing, cron jobs, and process signals.",
    mappedSubjectSlugs: ["operating-systems"],
  },
];
