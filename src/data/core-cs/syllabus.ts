import { ExamSyllabusItem } from "@/types/core-cs";

/**
 * Exact 9 Official SEBI Grade A IT Brochure Subjects — each mapped 1-to-1 to its
 * own separate canonical repository (zero piling, zero duplicate content).
 */
export const EXAM_SYLLABUS_WEIGHTAGE: ExamSyllabusItem[] = [
  {
    no: 1,
    subject: "Programming Concepts (Java / C / C++)",
    weightagePercent: 30,
    marks: 30,
    focusNotes:
      "Phase I: 30% | Phase II: 20% OOP + 10% Strings — program control, iteration, recursion, functions, scope, binding, parameter passing, functional & logic programming, OOP, inheritance, classes/objects, constructors & exception handling.",
    mappedSubjectSlugs: ["programming-concepts"],
  },
  {
    no: 2,
    subject: "Database Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Phase I: 10% — ER-model, relational model, relational algebra, tuple calculus, integrity constraints, normal forms, file organization, indexing (B and B+ trees), transactions & concurrency control.",
    mappedSubjectSlugs: ["database-concepts"],
  },
  {
    no: 3,
    subject: "SQL Queries",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Phase I: 10% — Select, view, truncate, delete, update, alter, inner join, outer joins, aggregate functions, union, intersection, except, IN and EXISTS clauses, nested queries.",
    mappedSubjectSlugs: ["sql-queries"],
  },
  {
    no: 4,
    subject: "Data Analytics Languages (Python / R)",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Phase I: 10% — Regex, slicing, data reshaping, DataFrames, dictionaries & sets, file management, classes & functions, data mining, lists, importing/exporting data, charts & graphs.",
    mappedSubjectSlugs: ["data-analytics"],
  },
  {
    no: 5,
    subject: "Algorithms for Problem Solving",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Phase I: 10% | Phase II: 30% (+ 40% Data Structures in separate /core-cs/dsa/) — tree/graph traversals, connected components, spanning trees, shortest paths, hashing, sorting (in-place, stable, adaptive & all 8), searching, greedy, DP & divide-and-conquer.",
    mappedSubjectSlugs: ["algorithms", "dsa"],
  },
  {
    no: 6,
    subject: "Networking Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Phase I: 10% — ISO/OSI stack, LAN technologies (Ethernet, Token Ring), TCP/UDP, IP, switches, gateways & routers, DNS, SMTP, POP, FTP, HTTP & firewalls.",
    mappedSubjectSlugs: ["computer-networks"],
  },
  {
    no: 7,
    subject: "Information & Cyber Security Concepts",
    weightagePercent: 10,
    marks: 10,
    focusNotes:
      "Phase I: 10% — Cyber attacks, software development security, network security, authentication, CIA triad, network audit & systems audit.",
    mappedSubjectSlugs: ["cyber-security"],
  },
  {
    no: 8,
    subject: "Data Warehousing",
    weightagePercent: 5,
    marks: 5,
    focusNotes:
      "Phase I: 5% — Data extraction, cleaning, transformation, loading, metadata, data cube, data mart & data models.",
    mappedSubjectSlugs: ["data-warehousing"],
  },
  {
    no: 9,
    subject: "Shell Programming",
    weightagePercent: 5,
    marks: 5,
    focusNotes:
      "Phase I: 5% — Shell scripting basics, shell variables, script arguments, if statement, loop, return & basic UNIX commands.",
    mappedSubjectSlugs: ["shell-programming"],
  },
];
