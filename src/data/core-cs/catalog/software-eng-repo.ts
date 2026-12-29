import { CoreCSTopic, ExamRelevanceItem } from "@/types/core-cs";

const SE_EXAM_RELEVANCE: ExamRelevanceItem[] = [
  { exam: "RBI", priority: "High" },
  { exam: "TRE", priority: "High" },
  { exam: "SEBI", priority: "Moderate" },
  { exam: "GATE", priority: "Low" },
];

export const SOFTWARE_ENG_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: PROCESS MODELS & AGILE (3 concepts)
  // ============================================================================
  {
    id: "se-t-process",
    title: "1. SDLC, Process Models & Agile",
    moduleId: "se-mod-process",
    moduleTitle: "Module 1 · Process Models & Agile",
    summary:
      "Software Development Life Cycle (SDLC) phases, classic prescriptive process models (Waterfall, V-Model, Prototyping, Iterative, Incremental), risk-driven Spiral and RAD models with selection criteria, and Agile frameworks including the Manifesto, Scrum, Kanban, and XP.",
    concepts: [
      // ------------------------------------------------------------------------
      // 1. SDLC & CLASSIC PROCESS MODELS
      // ------------------------------------------------------------------------
      {
        id: "se-sdlc-classic",
        title: "SDLC & Classic Process Models (Waterfall, V-Model, Prototyping, Iterative, Incremental)",
        difficulty: "Beginner",
        estimatedReadMins: 14,
        subtopic: "Process Models & Agile",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "SDLC",
          "Process Models",
          "Waterfall Model",
          "V-Model",
          "Prototyping",
          "Iterative Model",
          "Incremental Model",
        ],
        definition:
          "The **Software Development Life Cycle (SDLC)** is a structured framework defining the ordered phases a software product passes through—from initial feasibility and requirements to design, implementation, testing, deployment, and maintenance. A **software process model** (or lifecycle model) is a specific prescriptive arrangement of those SDLC activities that governs phase ordering, feedback loops, documentation depth, and risk handling.",
        whyItExists:
          "Ad-hoc \"code-and-fix\" development collapses as system size, team headcount, and regulatory scrutiny grow: requirements drift silently, defects escape into production where fixing them costs **10×–100× more** than in requirements/design, and schedules slip unpredictably. Classic process models impose engineering discipline—defining clear milestones, entry/exit criteria, verification checkpoints, and deliverables tailored to how well requirements are known.",
        howItWorks:
          "1. **Generic SDLC Phases** (mnemonic: *F-R-D-C-T-D-M*):\n   - **Feasibility Study / Planning**: Evaluates Technical, Economic (ROI/CBA), Operational, Legal, and Schedule feasibility (TELOS). Output: Feasibility Report / Project Charter.\n   - **Requirements Analysis & Specification**: Elicits and validates stakeholder needs. Output: **SRS** (IEEE 830 / ISO/IEC/IEEE 29148).\n   - **System & Software Design**: High-Level Design (architecture, DB schema, module interfaces) and Low-Level Design (algorithms, class specs). Output: **SDD / HLD / LLD**.\n   - **Implementation (Coding)**: Translates LLD into executable source code with coding standards and unit tests.\n   - **Testing**: Verifies and validates behavior across Unit, Integration, System, and Acceptance levels.\n   - **Deployment (Release)**: Moves software to production with migration, training, and rollout plans.\n   - **Maintenance**: Post-delivery corrective, adaptive, perfective, and preventive changes (typically the longest and costliest phase—often **60–80%** of total lifecycle cost).\n\n2. **Classical Waterfall Model (Royce, 1970 — Sequential / Linear)**:\n   - Phases flow strictly top-to-bottom like a cascade; a phase begins only after the previous phase is completed, reviewed, and signed off (**baseline freeze**).\n   - **Strength**: Simple to manage, crystal-clear milestones, heavy documentation, minimal rework *if* requirements are genuinely stable.\n   - **Fatal Flaw**: **No overlapping** and rigid change control; working software appears only near the very end, so requirement misunderstandings surface painfully late during Acceptance Testing.\n   - *Exam nuance*: Winston Royce's 1970 paper actually argued the *pure* linear model was risky and proposed **feedback arrows** between adjacent phases—forming the **Iterative Waterfall Model** (also called Waterfall with Feedback).\n\n3. **V-Model (Verification & Validation Model)**:\n   - An extension of Waterfall bent into a **\"V\" shape**: the **left arm** captures specification/design (*Verification* — \"Are we building the product right?\"), the **bottom vertex** is Coding, and the **right arm** mirrors each left-arm phase with a dedicated test phase (*Validation* — \"Are we building the right product?\").\n   - **Exact 1-to-1 Pairing (High-Yield Exam Fact)**:\n     - Requirements Analysis (SRS) ↔ **Acceptance Testing**\n     - System Design (HLD / Architecture) ↔ **System Testing**\n     - Architectural / High-Level Module Design ↔ **Integration Testing**\n     - Detailed / Low-Level Design (LLD) ↔ **Unit Testing**\n   - **Key Insight**: Test plans and test cases are authored *concurrently* with left-arm phases (shift-left testing), catching ambiguities before a single line of code is written.\n\n4. **Prototyping Model**:\n   - Builds a quick, simplified working mock-up (often UI/core flow) to clarify vague or poorly understood requirements through user feedback.\n   - **Two Variants**:\n     - **Throwaway (Rapid) Prototype**: Built solely to elicit/validate requirements, then **discarded**; the production system is engineered cleanly from scratch using the clarified SRS.\n     - **Evolutionary Prototype**: Built with maintainable architecture and **continuously refined** into the final production system.\n   - *Common Mistake*: Shipping a quick-and-dirty throwaway prototype into production without refactoring creates severe technical debt, poor security, and unmaintainable code.\n\n5. **Iterative Model vs Incremental Model (Frequently Confused in Exams!)**:\n   - **Iterative Model**: Starts with a *complete-scope* rough/incomplete version of the entire system and **refines the same features repeatedly** across cycles (like sculpting clay: sketch → rough shape → detailed sculpture). Core question: *\"Is it better each time?\"*\n   - **Incremental Model**: Splits the system into **independent functional modules (builds/increments)** and delivers working, production-ready slices sequentially (Build 1: core login & ledger → Build 2: payments → Build 3: reporting). Each increment typically runs a mini-Waterfall! Core question: *\"Did we add the next working slice?\"*\n   - **Iterative-Incremental Hybrid** (e.g., RUP, Agile): Combines both—delivers new slices incrementally while also refining earlier slices based on feedback.\n\n6. **Cost of Change / Defect Escalation Rule (Boehm's Curve)**:\n   - Relative cost to fix a defect scales roughly exponentially across phases: Requirements (`1×`) → Design (`3–6×`) → Coding (`10×`) → System Testing (`40×`) → Production (`60–100×+`). Early validation in V-Model and Prototyping directly bends this cost curve.",
        keyDetails: [
          "**Pure Waterfall Freeze Trap**: Working software is NOT available until late in the lifecycle, and pure Waterfall assumes **requirements are 100% known, stable, and unambiguous** up front.",
          "**V-Model Mirror Rule**: Requirements ↔ Acceptance Test, System Design ↔ System Test, Module/HLD ↔ Integration Test, Detailed/LLD ↔ Unit Test. Never pair Requirements with Unit Testing!",
          "**Throwaway vs Evolutionary Prototype**: Throwaway clarifies fuzzy requirements and is *discarded*; Evolutionary becomes the *actual production codebase* (requires clean engineering from day one).",
          "**Iterative vs Incremental Distinction**: *Iterative* = refine the whole product in repeated passes; *Incremental* = deliver usable functional subsets build-by-build (Build 1, Build 2, ...).",
          "**Iterative Waterfall vs Classical Waterfall**: Only *Iterative Waterfall* permits controlled feedback loops to prior phases; *Classical Waterfall* is strictly linear with zero backtracking.",
          "**Late Discovery Cost**: A defect introduced in Requirements and caught in Maintenance costs roughly **50×–100×** more to fix than one caught during Requirements review.",
          "**Maintenance Dominance**: Across traditional long-lived enterprise systems, **Maintenance** typically consumes **60%–80%** of total software lifecycle expenditure."
        ],
        workedExample: {
          title: "Mapping a Core-Banking KYC Module to V-Model & Incremental Delivery",
          scenario:
            "A bank commissions a new Digital KYC & Account Opening system with 3 clear modules: (1) Aadhaar/PAN Verification, (2) Video-KYC Workflow, (3) Risk Scoring & Regulatory Reporting. Regulations mandate strict audit trails and test traceability.\n\nStep 1 — Choose Model:\n  Pure Waterfall would delay live launch until all 3 modules complete (~12 months). Instead, use **Incremental + V-Model**: deliver Module 1 in Build 1 (Month 4), Module 2 in Build 2 (Month 8), and Module 3 in Build 3 (Month 12), applying V-Model test planning inside each build.\n\nStep 2 — Left-to-Right V-Model Traceability for Build 1:\n  • SRS Req KYC-01 (\"PAN mismatch rejects application within 2s\") ──▶ Acceptance Test AT-01\n  • System Architecture (API Gateway → KYC Service → NSDL Mock) ──▶ System Test ST-01 (load/latency)\n  • HLD Module Interfaces (KYC Service ↔ Audit Logger)          ──▶ Integration Test IT-01\n  • LLD Method `validatePanFormat(str)`                         ──▶ Unit Test UT-01 (regex & null checks)\n\nStep 3 — Early Defect Savings:\n  Catching an ambiguous requirement (\"What if PAN API times out?\") during SRS review costs ~1× (1 engineer-hour edit) instead of ~60× during post-launch audit remediation.",
          expectedOutcome:
            "Each regulatory build ships usable business value every 4 months while maintaining 100% bidirectional requirement-to-test traceability (RTM) mandated for financial IT audits."
        },
        visual: {
          title: "Classic SDLC Timelines: Waterfall vs Incremental vs Iterative",
          caption:
            "Compare phase execution over a 12-month delivery window: sequential cascade vs parallel/staggered working builds vs repeated refinement passes.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Timeline (Months 0 → 12)",
            rows: [
              {
                lane: "Waterfall",
                segments: [
                  { label: "Req", startPct: 0, widthPct: 18, tone: "accent" },
                  { label: "Design", startPct: 18, widthPct: 22, tone: "warn" },
                  { label: "Code", startPct: 40, widthPct: 30, tone: "neutral" },
                  { label: "Test", startPct: 70, widthPct: 20, tone: "error" },
                  { label: "Deploy", startPct: 90, widthPct: 10, tone: "success" },
                ],
              },
              {
                lane: "Incremental B1",
                segments: [
                  { label: "Core B1 (R-D-C-T)", startPct: 0, widthPct: 36, tone: "accent" },
                  { label: "Live", startPct: 36, widthPct: 6, tone: "success" },
                ],
              },
              {
                lane: "Incremental B2",
                segments: [
                  { label: "Add B2 (R-D-C-T)", startPct: 30, widthPct: 36, tone: "warn" },
                  { label: "Live", startPct: 66, widthPct: 6, tone: "success" },
                ],
              },
              {
                lane: "Incremental B3",
                segments: [
                  { label: "Add B3 (R-D-C-T)", startPct: 58, widthPct: 34, tone: "neutral" },
                  { label: "Live", startPct: 92, widthPct: 8, tone: "success" },
                ],
              },
              {
                lane: "Iterative",
                segments: [
                  { label: "Pass 1: Rough", startPct: 0, widthPct: 32, tone: "dim" },
                  { label: "Pass 2: Refine", startPct: 32, widthPct: 34, tone: "accent" },
                  { label: "Pass 3: Polish", startPct: 66, widthPct: 34, tone: "success" },
                ],
              },
            ],
          },
          components: [
            { label: "Waterfall", desc: "Strictly sequential; zero working release until Month 12." },
            { label: "Incremental B1–B3", desc: "Each build adds complete, shippable functional slices sequentially." },
            { label: "Iterative Passes", desc: "Revisits the whole system across passes, deepening quality and accuracy." },
            { label: "Green Deploy Blocks", desc: "Point where real users first receive working software." },
          ],
          walkthroughSteps: [
            "Read the Waterfall lane left-to-right: Testing does not begin until Month 8.4 (70%), leaving zero early user feedback.",
            "Observe Incremental B1–B3: Users gain working Build 1 around Month 4, then Build 2 around Month 8, overlapping design/build pipelines.",
            "Compare Iterative vs Incremental: Iterative refines the *entire* system three times instead of deferring features to later builds.",
            "Notice how shifting testing earlier (V-Model) or releasing earlier (Incremental) shrinks risk and defect-fixing cost.",
          ],
        },
        diagram: {
          title: "V-Model Verification vs Validation Symmetry",
          ascii:
            "  VERIFICATION (Left Arm)                     VALIDATION (Right Arm)\n" +
            "  Requirements / SRS  ◄─────────────────────► Acceptance Testing\n" +
            "      \\                                              /\n" +
            "       System Design (HLD)  ◄───────────────► System Testing\n" +
            "           \\                                    /\n" +
            "            Module / Arch Design  ◄─────────► Integration Testing\n" +
            "                \\                              /\n" +
            "                 Detailed Design (LLD)  ◄───► Unit Testing\n" +
            "                     \\                      /\n" +
            "                      └──► [  CODING  ] ───┘",
          caption: "Every left-arm specification phase directly defines the test plan for its mirror right-arm phase.",
        },
        comparisonTable: {
          title: "Classic SDLC Process Models — Quick Exam Comparison",
          headers: ["Model", "Requirements Clarity", "Working Software Delivery", "Change Handling", "Key Risk / Limitation", "Best Fit"],
          rows: [
            ["Classical Waterfall", "100% stable & well-known", "Very late (end only)", "Very poor (frozen baseline)", "Late defect discovery, zero backtracking", "Small, well-understood regulatory or hardware-coupled specs"],
            ["V-Model", "Stable & testable", "Late (after coding)", "Poor (rigid left arm)", "Weak for evolving/UI-heavy apps", "Safety-critical, medical, aviation, banking compliance"],
            ["Prototyping", "Unclear / fuzzy", "Early mock-up only", "High during prototyping", "Scope creep; risk of shipping throwaway code", "Novel UI/UX or exploratory systems"],
            ["Iterative", "Partially known; evolves", "Early rough version", "Good across iterations", "Needs strong architecture to avoid rework", "Large systems needing progressive refinement"],
            ["Incremental", "Core known; modules split", "Very early (Build 1)", "Moderate between builds", "Requires modular upfront architecture", "Enterprise suites needing phased rollout"],
          ],
        },
        examples: [
          {
            title: "Requirements Traceability Matrix (RTM) in V-Model",
            description: "Sample regulatory audit mapping verifying every SRS requirement links forward to design, code, and test case.",
            language: "text",
            code:
              "Req ID  | Phase Spec     | HLD Module     | LLD Method            | Test Case ID | Status\n" +
              "--------|----------------|----------------|-----------------------|--------------|--------\n" +
              "REQ-101 | SRS §3.1 Login | AuthGateway    | verifyOtp(user, code) | UT-101,IT-04 | PASS\n" +
              "REQ-102 | SRS §3.2 Limit | RiskEngine     | checkDailyCap(amt)    | UT-108,ST-09 | PASS\n" +
              "REQ-103 | SRS §4.1 Audit | AuditLogger    | appendHashEntry(evt)  | AT-03,ST-14  | PASS",
            output:
              "Traceability Coverage: 3/3 requirements linked forward to tests (100%)\n" +
              "Orphan Requirements (untested): 0  |  Gold-plating (unmapped code): 0",
          },
        ],
        prosCons: {
          advantages: [
            "Clear milestones, formal sign-offs, and predictable governance ideal for fixed-bid government or banking tenders.",
            "V-Model embeds test planning early, dramatically reducing ambiguous specifications and compliance audit failures.",
            "Prototyping eliminates costly misunderstandings before full-scale engineering begins.",
            "Incremental builds deliver early ROI and reduce cash-flow/market-entry risk.",
          ],
          disadvantages: [
            "Waterfall and V-Model struggle badly with volatile, evolving market requirements.",
            "Heavy documentation overhead slows down small, co-located product teams.",
            "Throwaway prototypes can tempt managers into deploying insecure, unscalable code directly to production.",
            "Incremental delivery fails if poor initial architecture causes tight coupling between Build 1 and Build 2.",
          ],
          useCases: [
            "Waterfall: Payroll calculation engine with legally frozen tax formulas.",
            "V-Model: ATM switch software, railway signaling, aviation control, medical devices.",
            "Prototyping: First-of-its-kind trader surveillance dashboard where analysts cannot articulate exact filters upfront.",
            "Incremental: Multi-phase bank ERP rollout (HR → GL → Loans → Treasury).",
          ],
        },
        examPoints: [
          "**V-Model pairing trap**: Requirements ↔ *Acceptance* Test (NOT Unit Test); Detailed Design ↔ *Unit* Test; Architecture/HLD ↔ *Integration* Test; System Design ↔ *System* Test.",
          "**TELOS** stands for Technical, Economic, Legal, Operational, and Schedule feasibility — always checked *before* full SRS commitment.",
          "**Boehm's Cost-of-Change Curve**: Post-release fixes cost roughly **60×–100×** more than requirements-phase fixes.",
          "**Iterative vs Incremental**: Remember **I**terative = **I**mprove the same whole product in passes; **I**ncremental = **I**ncrease features build-by-build.",
          "**Classical vs Iterative Waterfall**: Classical has *no* backward arrows; Iterative Waterfall (Royce's realistic model) allows feedback to adjacent/prior phases.",
          "**Prototyping Trap**: Customers often confuse a working throwaway UI prototype with a finished, scalable, secure product.",
        ],
        relatedConceptIds: ["se-spiral-rad", "se-agile-scrum", "se-testing-levels", "se-requirements"],
        quickRevision: [
          {
            id: "se-sdlc-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "V-Model",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In the V-Model of software development, which testing level directly validates the High-Level / Architectural Module Design phase?",
            options: [
              "Unit Testing",
              "Integration Testing",
              "Acceptance Testing",
              "Beta Testing",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Unit Testing maps to Detailed / Low-Level Design (LLD), verifying individual functions/classes in isolation.",
              "Correct! Architectural / High-Level Module Design defines interfaces and interactions among modules, which Integration Testing directly validates.",
              "Acceptance Testing maps to the Requirements Analysis (SRS) phase to verify business/user needs.",
              "Beta Testing is a form of external Acceptance Testing run by real end users, not the counterpart of module design.",
            ],
            answer: "Integration Testing",
            explanation:
              "The V-Model pairs left-arm design levels symmetrically with right-arm tests: Requirements ↔ Acceptance, System Design ↔ System, Architectural/Module Design ↔ Integration, Detailed Design ↔ Unit.",
          },
          {
            id: "se-sdlc-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Iterative vs Incremental",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which statement accurately differentiates the Incremental Model from the Iterative Model?",
            options: [
              "Incremental discards each build after demoing it; Iterative ships every build directly to production.",
              "Incremental adds complete working functional subsets build-by-build; Iterative refines the entire system repeatedly across cycles.",
              "Incremental forbids any coding until all documentation is frozen; Iterative eliminates testing completely.",
              "Incremental is only for embedded hardware systems; Iterative is strictly restricted to web UI mock-ups.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Discarding after demo describes Throwaway Prototyping, not Incremental delivery.",
              "Correct! Incremental breaks scope into independent shippable builds (e.g., Login, then Payments, then Reports), whereas Iterative successively refines the same broader scope.",
              "Neither model forbids coding until total freeze (that describes Classical Waterfall) nor eliminates testing.",
              "Both models apply broadly across software domains and are often combined (e.g., Agile/RUP).",
            ],
            answer: "Incremental adds complete working functional subsets build-by-build; Iterative refines the entire system repeatedly across cycles.",
            explanation:
              "Classic exam distinction: Incremental = build-by-build feature expansion (usable slices); Iterative = repeated refinement of the system as a whole.",
          },
          {
            id: "se-sdlc-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Prototyping",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A regulatory agency wants an interactive market-surveillance dashboard, but analysts cannot clearly articulate their visualization and alert requirements. Which model is MOST suitable to start with, and what is its biggest management risk?",
            options: [
              "Classical Waterfall; risk is too many parallel builds",
              "Throwaway Prototyping; risk is stakeholders demanding the rough prototype be deployed directly into production",
              "Big-Bang coding; risk is excessive SRS IEEE 830 paperwork",
              "V-Model; risk is zero test traceability",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Classical Waterfall fails when requirements are unclear/fuzzy, and it has zero parallel builds.",
              "Correct! Throwaway prototyping excels at clarifying ambiguous UI/functional needs quickly, but stakeholders often mistake the mock-up for production-ready software and push to skip proper engineering.",
              "Big-Bang coding lacks structure and does not suffer from excessive SRS documentation.",
              "V-Model requires stable requirements upfront and is famous for *strong* traceability, not zero traceability.",
            ],
            answer: "Throwaway Prototyping; risk is stakeholders demanding the rough prototype be deployed directly into production",
            explanation:
              "When requirements are poorly understood, prototyping elicits real feedback early. Managing stakeholder expectations so a hacky mock-up is rebuilt cleanly is its classic risk.",
          },
          {
            id: "se-sdlc-q4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Waterfall Model",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Assertion (A): The Classical Waterfall Model is poorly suited for projects where requirements change frequently.\nReason (R): Working software is not produced until late in the lifecycle, and backtracking to alter baselined earlier phases is heavily restricted.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Because pure Waterfall freezes earlier phases and delivers working code only near the end, frequent requirement changes trigger expensive rework and late defect discovery.",
              "R directly causes and explains why A is true—they are tightly causally linked.",
              "R accurately describes pure Classical Waterfall's core weakness.",
              "A is completely true; Waterfall works best for stable, frozen requirements.",
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation:
              "Pure Waterfall's linear sign-off gates and late software visibility prevent rapid adaptation to changing requirements.",
          },
          {
            id: "se-sdlc-q5",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "SDLC Cost",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "If a requirement defect costs ₹10,000 to fix when caught during the Requirements phase, approximately how much would it typically cost to fix if discovered only after production deployment (per Boehm's standard defect-escalation rule)?",
            options: [
              "₹10,000 (1×)",
              "₹20,000 (2×)",
              "₹60,000 (6×)",
              "₹6,00,000 to ₹10,00,000 (60×–100×)",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "1× applies only if caught immediately in the Requirements phase itself.",
              "2× is far too low; even design-phase fixes typically cost 3×–6×.",
              "6× corresponds roughly to fixing a requirements defect during Design, not post-deployment.",
              "Correct! Across Boehm's curve, fixing an escaped requirements defect in production/maintenance costs roughly 50×–100×+ because code, tests, docs, migrations, and live incidents all incur rework.",
            ],
            answer: "₹6,00,000 to ₹10,00,000 (60×–100×)",
            explanation:
              "Early defect detection is the single strongest economic justification for reviews, V-Model left-arm test planning, and prototyping: ₹10,000 × (60 to 100) = ₹6,00,000 to ₹10,00,000.",
          },
        ],
      },

      // ------------------------------------------------------------------------
      // 2. SPIRAL MODEL & RAD MODEL
      // ------------------------------------------------------------------------
      {
        id: "se-spiral-rad",
        title: "Spiral Model, RAD Model & Process Selection Matrix",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Process Models & Agile",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: ["Spiral Model", "RAD Model", "Risk-Driven", "Boehm", "Model Selection Matrix"],
        definition:
          "The **Spiral Model** (Barry Boehm, 1988) is a **risk-driven meta-model** combining iterative prototyping with the systematic control of Waterfall, looping outward through four quadrants per cycle while **explicitly prioritizing risk analysis before commitment**. **RAD (Rapid Application Development)** (James Martin, 1991) is a high-speed, component-based linear/parallel model targeting **60–90 day delivery** using reusable components, automated code generators, and intensive user involvement.",
        whyItExists:
          "Classic Waterfall ignores explicit risk evaluation until crisis strikes, causing multi-million-dollar cancellations on novel, large-scale systems. Boehm's Spiral embeds risk identification, mitigation, and go/no-go checkpoints into every loop. Conversely, when business time-to-market is urgent (e.g., an internal workflow app needed in 2 months) and risks are *low*, Waterfall is far too slow—so RAD compresses schedule via parallel \"SWAT\" teams and prebuilt components.",
        howItWorks:
          "1. **Spiral Model — Geometry & Meaning (Boehm, 1988)**:\n   - **Radius** = **Cumulative project cost / progress** incurred so far (grows outward with every loop).\n   - **Angular dimension** = **Progress within the current phase/loop** (0° → 360°).\n   - Combines **Waterfall + Prototyping + Risk Management** (often called a *meta-model* because different loops can use Waterfall, Prototyping, or Evolutionary steps inside Quadrant 3).\n\n2. **The 4 Quadrants of EVERY Spiral Loop (Must Memorize Exact Order!)**:\n   - **Q1 — Determine Objectives, Alternatives & Constraints**: Identify goals, performance/cost/security constraints, and alternative architectures (e.g., build vs buy vs cloud SaaS).\n   - **Q2 — Evaluate Alternatives, Identify & Resolve Risks** *(The Signature Quadrant!)*: Analyze technical, schedule, security, and cost risks; build **prototypes/simulations/benchmarks** to resolve unknowns. Includes a **Go/No-Go exit**—if risk is insurmountable, terminate early and save budget!\n   - **Q3 — Develop & Verify Next-Level Product**: Once major risks are resolved, engineer, code, integrate, and test the iteration's deliverable (can use Waterfall, V-Model, or Evolutionary development).\n   - **Q4 — Plan Next Iteration (Customer Review & Commitment)**: Stakeholders review the output, sign off milestones, and plan objectives/resources for the next outward loop.\n\n3. **Typical Progression of Spiral Loops**:\n   - *Loop 1*: Concept of Operation / Feasibility & risk prototype.\n   - *Loop 2*: Software Requirements & UI/SRS prototype.\n   - *Loop 3*: Software Product Design & architecture validation.\n   - *Loop 4+*: Coding, integration, acceptance testing, deployment.\n   - *Note*: The **number of loops is NOT fixed**; it is decided dynamically by the project manager based on remaining risk.\n\n4. **RAD (Rapid Application Development) — 5 Phases (Pressman)**:\n   - **Phase 1 — Business Modeling**: Maps information flow across business functions (what data drives operations, who generates/consumes it).\n   - **Phase 2 — Data Modeling**: Refines information flow into data objects/entities, attributes, and relationships.\n   - **Phase 3 — Process Modeling**: Defines transformations (CRUD) for adding, modifying, deleting, or retrieving data objects.\n   - **Phase 4 — Application Generation**: Uses **4GLs, low-code platforms, CASE tools, and reusable prebuilt components** to assemble code rapidly.\n   - **Phase 5 — Testing & Turnover**: Reuses tested components (cutting unit-test time) and focuses testing on *new custom interfaces and glue code*, delivering within **60–90 days**.\n\n5. **RAD Prerequisites & Failure Modes (Exam Favorites!)**:\n   - **Parallel Teams**: Splits the app into modular components built simultaneously by multiple small teams.\n   - **Fails when**: (a) The system **cannot be cleanly modularized**, (b) **High performance/low-latency tuning** is critical (4GL/component overhead hurts), (c) **High technical risk** exists (new unproven tech), or (d) **Customer/developer commitment** is lacking (RAD demands continuous daily availability).",
        keyDetails: [
          "**Spiral's Defining Word = RISK**: If an exam prompt says \"large, expensive, high-risk, mission-critical system\", the textbook answer is almost always **Spiral Model**.",
          "**Spiral Axes**: *Radius* = cumulative cost/effort; *Angle* = progress made within the current cycle. Each full 360° pass visits all 4 quadrants.",
          "**Spiral Early Termination**: Quadrant 2 allows aborting a doomed project cleanly before spending millions in coding.",
          "**Spiral Weakness**: Expensive, complex to manage, and **demands rare risk-assessment expertise**; overkill for small, low-risk projects.",
          "**RAD Timeframe & Formula**: **60–90 days**, achieved via **modularization + parallel teams + reusable components + 4GL/automation**.",
          "**RAD Anti-Patterns**: Poor fit for **non-modularizable monoliths**, **high technical risk**, **embedded real-time performance systems**, and projects with **unavailable end users**.",
          "**Meta-Model Note**: Spiral is called a *meta-model* because it can encapsulate Waterfall, Prototyping, or Evolutionary methods inside Quadrant 3."
        ],
        workedExample: {
          title: "Applying Spiral vs RAD: Choosing the Right Model for Two Banking Projects",
          scenario:
            "Compare two real-world IT mandates inside a stock exchange:\n\nProject A — **Next-Gen Ultra-Low-Latency Options Matching Engine (₹80 Cr, 24 months)**\n  • Unknowns: Custom FPGA kernel bypass, sub-10 microsecond tail latency, new clearing-house regulations, catastrophic market-outage risk.\n  • Spiral Application:\n    - Loop 1 (Q2 Risk): Benchmark FPGA vs C++ DPDK prototype. Cost: ₹3 Cr. If latency > 15 μs, abort/pivot!\n    - Loop 2 (Q2 Risk): Failover consensus simulation across two DC sites.\n    - Loop 3 (Q3 Dev): Core matching kernel + V-Model verification.\n    - Loop 4 (Q4 Review): Parallel shadow-run with live market feeds before cutover.\n\nProject B — **Internal Broker Compliance Ticket Portal (₹25 Lakh, 75 days)**\n  • Properties: Standard CRUD workflows, well-understood requirements, low technical risk, easily split into 3 independent modules (Intake UI, Escalation Rules, Audit Export), reusable SSO/React/Spring components, compliance team available daily.\n  • RAD Application: 3 small parallel teams assemble reusable UI/DB blocks using low-code generators and ship in **72 days** (well inside RAD's 60–90 day window).",
          expectedOutcome:
            "Project A uses **Spiral** to eliminate fatal latency/regulatory risks *before* committing full budget; Project B uses **RAD** to deliver a modular internal portal 3× faster than Waterfall."
        },
        visual: {
          title: "Spiral Model — 4 Quadrants of a Single Risk-Driven Loop",
          caption:
            "Every 360° revolution executes four quadrants in strict sequence; radius grows with cumulative project cost.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Q1 · Determine Objectives & Alternatives",
                statusNote: "0° → 90° (Planning Basis)",
                cells: [
                  { label: "Goals & KPIs", highlight: "accent" },
                  { label: "Constraints (Cost/Law)", highlight: "accent" },
                  { label: "Alt A: Build Custom", highlight: "dim" },
                  { label: "Alt B: Buy / Cloud", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Q2 · Identify & Resolve Risks",
                statusNote: "90° → 180° (Signature Quadrant!)",
                cells: [
                  { label: "Risk Analysis", highlight: "warn" },
                  { label: "Prototype / Sim", highlight: "warn" },
                  { label: "Benchmarking", highlight: "warn" },
                  { label: "Go / No-Go Gate", highlight: "error" },
                ],
              },
              {
                stepTitle: "Q3 · Develop & Verify Next-Level Product",
                statusNote: "180° → 270° (Engineering)",
                cells: [
                  { label: "Design (HLD/LLD)", highlight: "accent" },
                  { label: "Code / Build", highlight: "accent" },
                  { label: "Integration & Test", highlight: "success" },
                ],
              },
              {
                stepTitle: "Q4 · Review & Plan Next Loop",
                statusNote: "270° → 360° (Commitment)",
                cells: [
                  { label: "Customer Evaluation", highlight: "success" },
                  { label: "Partition Next Phase", highlight: "dim" },
                  { label: "Radius += Cost → Loop+1", highlight: "accent" },
                ],
              },
            ],
          },
          components: [
            { label: "Q1 Objectives", desc: "Sets scope, constraints, and candidate technical alternatives." },
            { label: "Q2 Risk Analysis", desc: "Boehm's core differentiator: prototypes mitigate fatal risks before coding." },
            { label: "Go / No-Go Gate", desc: "Allows terminating unviable high-risk projects early to save capital." },
            { label: "Q3 Develop & Q4 Plan", desc: "Builds verified deliverable and commits resources for the next outward loop." },
          ],
          walkthroughSteps: [
            "Start at Q1 (top-left): clearly frame objectives, regulatory constraints, and at least two alternative solutions.",
            "Move to Q2 (top-right): quantify risks for each alternative and build a rapid prototype/benchmark to resolve uncertainty.",
            "Only if risks fall to acceptable levels, enter Q3 (bottom-right) to execute engineering, coding, and rigorous testing.",
            "Finish at Q4 (bottom-left) with stakeholder sign-off and planning for the next loop—increasing the spiral radius (cumulative cost).",
          ],
        },
        comparisonTable: {
          title: "Comprehensive Process Model Selection Matrix (Exam Cheat-Sheet)",
          headers: ["Scenario / Project Trait", "Waterfall", "V-Model", "Prototyping", "Spiral", "RAD", "Agile / Scrum"],
          rows: [
            ["Small, fixed, crystal-clear requirements", "★ Best", "Good", "Unnecessary", "Overkill", "Good", "Moderate"],
            ["Large, high-risk, mission-critical", "Poor", "Moderate", "Partial", "★ Best", "Poor", "Moderate"],
            ["Safety-critical compliance / audit", "Moderate", "★ Best", "Poor", "Good", "Poor", "Needs tailoring"],
            ["Unclear / evolving customer needs", "Poor", "Poor", "★ Best (early)", "Good", "Moderate", "★ Best (ongoing)"],
            ["Urgent 60–90 day modular business app", "Poor", "Poor", "Partial", "Poor", "★ Best", "Good"],
            ["High-performance embedded real-time", "Moderate", "Good", "Poor", "★ Best", "Poor (4GL)", "Moderate"],
            ["Continuous product with bi-weekly releases", "Poor", "Poor", "Poor", "Moderate", "Good", "★ Best"],
          ],
        },
        examples: [
          {
            title: "Spiral Risk Gate vs RAD Schedule Check (Decision Pseudo-Logic)",
            description: "Quick deterministic checklist illustrating how a PMO selects between Spiral, RAD, V-Model, Waterfall, and Agile.",
            language: "python",
            code:
              "def select_model(req_stable, risk_high, modular, urgent_90d, audit_strict):\n" +
              "    if risk_high:\n" +
              "        return 'Spiral Model (prioritize Q2 risk analysis & prototyping)'\n" +
              "    if audit_strict and req_stable:\n" +
              "        return 'V-Model (bidirectional verification/validation traceability)'\n" +
              "    if urgent_90d and modular and not risk_high:\n" +
              "        return 'RAD Model (parallel teams + reusable components, 60-90 days)'\n" +
              "    if not req_stable:\n" +
              "        return 'Agile / Scrum (or throwaway Prototype if only UX is fuzzy)'\n" +
              "    return 'Classical / Iterative Waterfall'\n\n" +
              "print(select_model(False, True,  False, False, True))\n" +
              "print(select_model(True,  False, True,  True,  False))\n" +
              "print(select_model(True,  False, False, False, True))",
            output:
              "Spiral Model (prioritize Q2 risk analysis & prototyping)\n" +
              "RAD Model (parallel teams + reusable components, 60-90 days)\n" +
              "V-Model (bidirectional verification/validation traceability)",
          },
        ],
        prosCons: {
          advantages: [
            "Spiral explicitly quantifies and mitigates technical/business risks at every phase before committing large capital.",
            "Spiral adapts flexibly as new requirements or risks emerge in later loops (meta-model flexibility).",
            "RAD achieves dramatic schedule compression (60–90 days) via parallel teams, 4GL tools, and component reuse.",
            "RAD lowers unit-testing effort by assembling already-verified components.",
          ],
          disadvantages: [
            "Spiral is costly, document-heavy, and relies heavily on experienced risk-management specialists.",
            "Spiral has no fixed end condition/loop count, risking endless cycles without firm governance.",
            "RAD requires intense daily commitment from both customers and senior developers.",
            "RAD breaks down on non-modular monoliths, high-risk R&D, or strict low-level performance constraints.",
          ],
          useCases: [
            "Spiral: Core banking transformation, defense/aerospace command systems, novel AI/ML fraud platform.",
            "RAD: Internal HR leave portal, MIS dashboards, broker onboarding CRUD apps with reusable enterprise widgets.",
          ],
        },
        examPoints: [
          "**Boehm (1988) Spiral = Risk-Driven Meta-Model**: Unifies Waterfall discipline + Prototyping flexibility + explicit Risk Analysis.",
          "**Spiral 4 Quadrants**: (1) Objectives/Alternatives, (2) **Risk Analysis & Prototyping**, (3) Engineering/Development & Testing, (4) Review & Next-Loop Planning.",
          "**Spiral Radius vs Angle**: *Radius* = cumulative cost incurred; *Angle* = progress inside the current cycle.",
          "**RAD 60–90 Days**: Requires modular components + parallel teams + reusable assets + committed customers. **NOT suitable** for high technical risk or high-performance non-modular systems.",
          "**RAD's 5 Phases**: Business Modeling → Data Modeling → Process Modeling → Application Generation → Testing & Turnover.",
          "**Small Project Trap**: Never choose Spiral for a small, low-risk project—risk-assessment overhead exceeds the project's own cost!",
        ],
        relatedConceptIds: ["se-sdlc-classic", "se-agile-scrum", "se-estimation-cocomo-risk"],
        quickRevision: [
          {
            id: "se-spiral-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Spiral Model",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In Barry Boehm's Spiral Model, what does the radial distance from the origin represent?",
            options: [
              "Total number of programmers assigned",
              "Cumulative cost incurred on the project so far",
              "Lines of code deleted during refactoring",
              "Number of rejected test cases",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Team headcount fluctuates and is not plotted on the spiral radius.",
              "Correct! In the classic Spiral diagram, the *radius* represents cumulative project cost/effort, while the *angular* dimension represents progress within a single phase/loop.",
              "Deleted LOC is not a Spiral axis.",
              "Rejected test cases are defect metrics, not the spiral coordinate axis.",
            ],
            answer: "Cumulative cost incurred on the project so far",
            explanation:
              "Standard Boehm Spiral geometry: radial dimension = cumulative cost; angular dimension = progress made in completing each cycle.",
          },
          {
            id: "se-spiral-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Spiral Model",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which quadrant of the Spiral Model is its signature differentiator from Waterfall and Incremental models?",
            options: [
              "Database normalization and table indexing",
              "Evaluate alternatives, identify and resolve risks (often via prototyping)",
              "Writing user training manuals",
              "Continuous deployment to app stores",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Database normalization belongs to design, not a defining Spiral quadrant.",
              "Correct! Quadrant 2 (Risk Analysis & Resolution) is what makes the Spiral Model uniquely *risk-driven*, complete with prototypes and Go/No-Go exit gates.",
              "Documentation/training happens in engineering/deployment, not as Spiral's signature phase.",
              "Continuous app-store deployment characterizes Agile/DevOps rather than classic Spiral.",
            ],
            answer: "Evaluate alternatives, identify and resolve risks (often via prototyping)",
            explanation:
              "Spiral's 4 quadrants are Objectives → Risk Analysis/Resolution → Development & Verification → Review & Plan Next Loop. Q2 is its core innovation.",
          },
          {
            id: "se-spiral-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "RAD Model",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In which of the following situations is the Rapid Application Development (RAD) model LEAST appropriate?",
            options: [
              "A modular internal MIS dashboard needed in 75 days",
              "A standard HR leave-management app built with reusable UI components",
              "A non-modular, high-technical-risk real-time flight control kernel with extreme performance tuning",
              "A broker workflow portal with full-time committed business users",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "RAD is ideally suited for modular internal dashboards targeting 60–90 day delivery.",
              "Standard CRUD apps leveraging reusable components are textbook RAD fits.",
              "Correct! RAD fails when a system cannot be cleanly modularized, faces high technical risk, or demands ultra-tight low-level performance where 4GL/component overhead is unacceptable.",
              "Active, continuous customer commitment is an *enabler* of RAD, not a blocker.",
            ],
            answer: "A non-modular, high-technical-risk real-time flight control kernel with extreme performance tuning",
            explanation:
              "RAD trades deep custom tuning and risk mitigation for speed via modularization and reusable components. High-risk real-time flight control calls for Spiral / V-Model.",
          },
          {
            id: "se-spiral-q4",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "RAD Phases",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the correct chronological sequence of the 5 phases in Pressman's RAD model?",
            options: [
              "Data Modeling → Business Modeling → Application Generation → Process Modeling → Testing & Turnover",
              "Business Modeling → Data Modeling → Process Modeling → Application Generation → Testing & Turnover",
              "Process Modeling → Business Modeling → Testing & Turnover → Data Modeling → Application Generation",
              "Business Modeling → Application Generation → Data Modeling → Process Modeling → Testing & Turnover",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Information flows (Business Modeling) must precede defining data entities (Data Modeling), and Process Modeling precedes Application Generation.",
              "Correct! RAD progresses from Business Modeling (info flow) → Data Modeling (data objects) → Process Modeling (CRUD transformations) → Application Generation (4GL/reuse) → Testing & Turnover.",
              "Testing cannot precede data modeling and code generation.",
              "You cannot generate the application before modeling its data and processes.",
            ],
            answer: "Business Modeling → Data Modeling → Process Modeling → Application Generation → Testing & Turnover",
            explanation:
              "Mnemonic for RAD's 5 phases: **B-D-P-A-T** (Business → Data → Process → Application Generation → Testing & Turnover).",
          },
          {
            id: "se-spiral-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Model Selection",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Assertion (A): The Spiral Model is generally NOT recommended for small, low-risk software projects.\nReason (R): The time and cost required for formal risk assessment, alternative analysis, and prototyping in every loop can outweigh the total budget of a small project.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Spiral's specialized risk-analysis governance makes financial sense on large, high-risk, expensive systems, not tiny straightforward builds.",
              "R directly explains why Spiral is overkill for small, low-risk systems.",
              "R is factually true; expert risk evaluation is expensive and time-consuming.",
              "A is true—Waterfall or lightweight Agile beats Spiral on small low-risk apps.",
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation:
              "Process overhead must be proportional to project risk. For a small low-risk tool, Spiral's recurring Q2 risk loops are pure overhead.",
          },
        ],
      },

      // ------------------------------------------------------------------------
      // 3. AGILE, SCRUM, KANBAN & XP
      // ------------------------------------------------------------------------
      {
        id: "se-agile-scrum",
        title: "Agile Manifesto, Scrum, Kanban & Extreme Programming (XP)",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Process Models & Agile",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Agile Manifesto",
          "12 Principles",
          "Scrum",
          "Scrum Roles",
          "Scrum Artifacts",
          "Scrum Ceremonies",
          "Kanban",
          "XP",
        ],
        definition:
          "**Agile** is an iterative, incremental, people-centric philosophy codified in the **2001 Agile Manifesto** (4 core values + 12 principles) designed to deliver working software frequently while welcoming changing requirements. **Scrum** is the most widely used Agile framework (time-boxed Sprints), **Kanban** is a continuous flow-based system with **WIP limits**, and **Extreme Programming (XP)** emphasizes rigorous engineering practices such as TDD, Pair Programming, and Continuous Integration.",
        whyItExists:
          "Traditional plan-driven models assume you can accurately predict every requirement, architecture detail, and market shift 18 months ahead. In fast-moving fintech, web, and product environments, that assumption fails catastrophically: teams deliver software \"on spec\" that users no longer want. Agile shrinks feedback loops to **1–4 weeks**, measures progress by *working software*, and empowers cross-functional teams to inspect and adapt continuously.",
        howItWorks:
          "1. **Agile Manifesto — The 4 Core Values (2001)** (*\"While there is value in the items on the right, we value the items on the left MORE\"*):\n   - **Individuals and interactions** over processes and tools\n   - **Working software** over comprehensive documentation\n   - **Customer collaboration** over contract negotiation\n   - **Responding to change** over following a plan\n   *(Classic exam trap: Agile does NOT mean zero documentation or zero planning—it values working software/response MORE!)*\n\n2. **The 12 Agile Principles (Exam Highlights)**:\n   - (1) Satisfy customer via early & continuous delivery; (2) Welcome changing requirements even late; (3) Deliver working software frequently (couple of weeks to months, shorter preferred); (4) Business & devs work together daily; (5) Build around motivated individuals & trust them; (6) **Face-to-face conversation** is the most efficient method; (7) **Working software** is the primary measure of progress; (8) Sustainable pace indefinitely; (9) Continuous attention to technical excellence & good design; (10) **Simplicity** — maximizing the amount of work *not* done; (11) Best architectures emerge from **self-organizing teams**; (12) Regular reflection & tuning (Retrospective).\n\n3. **Scrum Framework — 3 Pillars, 3 Accountabilities (Roles), 3 Artifacts (+ Commitments), 5 Events**:\n   - **3 Empirical Pillars**: **Transparency**, **Inspection**, **Adaptation**.\n   - **3 Roles / Accountabilities** (Scrum Guide 2020 uses *Developers* rather than \"Dev Team\"):\n     - **Product Owner (PO)**: Maximizes product value; owns and prioritizes the **Product Backlog** (*\"WHAT to build next\"*).\n     - **Scrum Master (SM)**: Servant leader; coaches Scrum, facilitates events, removes **impediments/blockers** (*NOT a traditional command-and-control project manager!*).\n     - **Developers**: Cross-functional, self-managing professionals (coders, QA, UX, DevOps) who build the usable Increment (*\"HOW to build it\"*).\n   - **3 Artifacts & Their Commitments**:\n     - **Product Backlog** → *Product Goal* (single ordered list of all desired features/fixes, owned by PO).\n     - **Sprint Backlog** → *Sprint Goal* (subset selected for the current Sprint + plan, owned by Developers).\n     - **Increment** → *Definition of Done (DoD)* (sum of completed, potentially shippable work meeting DoD).\n   - **5 Time-Boxed Events (Ceremonies)** (numbers below are max boxes for a **1-month Sprint**):\n     - **The Sprint**: Container event, fixed length **≤ 1 month** (most commonly **2 weeks**); no scope changes that endanger Sprint Goal.\n     - **Sprint Planning**: Max **8 hours** (1-mo Sprint; ~4h for 2-wk). Decides *Why* (Goal), *What* (items), and *How* (plan).\n     - **Daily Scrum (Stand-up)**: Max **15 minutes**, same time/place daily. Inspects progress toward Sprint Goal & updates plan (*NOT a status report to the SM!*).\n     - **Sprint Review**: Max **4 hours** (1-mo Sprint). Inspects the **working Increment** with stakeholders and adapts Product Backlog.\n     - **Sprint Retrospective**: Max **3 hours** (1-mo Sprint). Inspects **people, process, tools & DoD** to plan team improvements for next Sprint.\n   - **Key Agile Metrics**: **Velocity** = Story Points completed per Sprint (team-specific, *never compare across teams!*); **Burndown Chart** = remaining work vs time (slopes down to 0); **Burnup Chart** = completed work vs total scope (exposes scope creep clearly!).\n\n4. **Kanban (Toyota Lean Origin)**:\n   - **No fixed-length Sprints** and **no mandatory roles**—continuous pull-based flow across board columns (`To Do → In Progress → Review → Done`).\n   - Core practices: **Visualize workflow**, **Limit Work-In-Progress (WIP limits)** (prevents multitasking bottlenecks!), manage flow, make policies explicit, continuous improvement.\n   - Key metrics: **Lead Time** (request created → delivered), **Cycle Time** (work started → done), **Throughput** (items/week). **Little's Law**: `WIP = Throughput × Cycle Time`.\n\n5. **Extreme Programming (XP — Kent Beck)**:\n   - Hyper-focused on **technical/engineering excellence** with 1–2 week iterations.\n   - **Signature Practices**: **TDD** (Test-Driven Development: *Red → Green → Refactor*), **Pair Programming** (Driver types, Navigator reviews), **Continuous Integration (CI)**, **Refactoring**, **Simple Design (YAGNI — You Aren't Gonna Need It)**, **Small Releases**, **Collective Code Ownership**, **On-site Customer**, **Coding Standards**, **40-hour Sustainable Week**.",
        keyDetails: [
          "**Manifesto Trap**: Agile does *NOT* reject documentation, processes, tools, contracts, or plans—it values the **left-side items MORE**.",
          "**Scrum Master ≠ Project Manager**: SM does not assign tasks or approve salaries; SM is a *servant leader* removing impediments and coaching Scrum.",
          "**Review vs Retrospective Trap**: **Sprint Review** inspects the **PRODUCT (Increment)** with stakeholders; **Sprint Retrospective** inspects the **PROCESS & TEAM** internally!",
          "**Burndown vs Burnup**: *Burndown* tracks remaining work downward (hides scope additions mixed with progress); *Burnup* plots completed work AND total scope line separately, exposing **scope creep**.",
          "**Scrum vs Kanban**: Scrum uses **fixed Sprints + prescribed roles + Velocity**; Kanban uses **continuous flow + WIP limits + Cycle/Lead Time** (no required Sprints/roles).",
          "**XP Engineering Duo**: **TDD** (write failing test *before* production code) + **Pair Programming** (Driver + Navigator) + **YAGNI** (avoid speculative over-engineering).",
          "**Definition of Ready (DoR) vs Definition of Done (DoD)**: DoR = criteria to enter Sprint Planning; DoD = shared quality checklist proving an Increment is genuinely shippable."
        ],
        workedExample: {
          title: "Sprint Planning, Velocity & Little's Law in Kanban",
          scenario:
            "Part A — **Scrum Velocity Forecasting**:\n  A 2-week Scrum team completed: Sprint 1 = 24 SP, Sprint 2 = 28 SP, Sprint 3 = 32 SP, Sprint 4 = 28 SP.\n  • Average Velocity = (24 + 28 + 32 + 28) ÷ 4 = **28 Story Points / Sprint**.\n  • Remaining Product Backlog = **140 Story Points**.\n  • Expected Sprints remaining = 140 ÷ 28 = **5 Sprints** (10 weeks, assuming stable scope & team).\n\nPart B — **Kanban Little's Law Calculation**:\n  A production-support team enforces a **WIP limit = 6 tickets** and resolves **3 tickets/day** (Throughput).\n  • Average Cycle Time = WIP ÷ Throughput = 6 ÷ 3 = **2.0 days/ticket**.\n  • If management removes the WIP limit and lets developers juggle **15 tickets** simultaneously (same throughput = 3/day), Cycle Time explodes to 15 ÷ 3 = **5.0 days/ticket** (2.5× slower response with ZERO extra output!).",
          expectedOutcome:
            "Scrum predicts ~5 Sprints (10 weeks) for 140 SP at 28 SP/Sprint; Kanban proves mathematically via Little's Law why capping WIP dramatically slashes Cycle Time."
        },
        visual: {
          title: "2-Week Scrum Sprint Interaction Sequence",
          caption:
            "How Product Owner, Scrum Master, Developers, and Stakeholders collaborate across all 5 Scrum events inside a single time-boxed Sprint.",
          spec: {
            kind: "sequence",
            actors: ["Product Owner", "Scrum Master", "Developers", "Stakeholders"],
            messages: [
              { step: 1, from: 0, to: 2, label: "Sprint Planning (≤4h): Prioritize Backlog & Sprint Goal", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "Daily Scrum (15m/day): Remove blockers & inspect plan", tone: "warn" },
              { step: 3, from: 2, to: 2, label: "Build, Test & Integrate Increment (meets DoD)", tone: "neutral" },
              { step: 4, from: 2, to: 3, label: "Sprint Review (≤2h): Demo live Increment & gather feedback", tone: "success" },
              { step: 5, from: 3, to: 0, label: "Feedback adapts Product Backlog priorities", tone: "accent" },
              { step: 6, from: 1, to: 2, label: "Sprint Retro (≤1.5h): Inspect process & plan improvements", tone: "dim" },
            ],
          },
          components: [
            { label: "Product Owner", desc: "Owns Product Backlog ordering and Product Goal (maximizes value)." },
            { label: "Scrum Master", desc: "Facilitates events, coaches empiricism, clears impediments." },
            { label: "Developers", desc: "Self-manage Sprint Backlog and deliver Done Increment." },
            { label: "Stakeholders", desc: "Attend Sprint Review to inspect working software and shape future scope." },
          ],
          walkthroughSteps: [
            "Day 1 begins with Sprint Planning: PO brings prioritized items; Developers commit to what fits their capacity and craft the Sprint Goal.",
            "Every morning, Developers run the 15-min Daily Scrum to adapt their plan; Scrum Master unblocks impediments.",
            "Developers build, test, and integrate items continuously until they satisfy the Definition of Done (DoD).",
            "At Sprint end, Sprint Review demos the *product* to Stakeholders (adapting Product Backlog), followed by the internal Sprint Retrospective inspecting *how* the team worked.",
          ],
        },
        comparisonTable: {
          title: "Scrum vs Kanban vs Extreme Programming (XP)",
          headers: ["Dimension", "Scrum", "Kanban", "Extreme Programming (XP)"],
          rows: [
            ["Cadence", "Fixed time-boxed Sprints (1–4 wks)", "Continuous flow (no Sprints)", "Short iterations (1–2 wks)"],
            ["Prescribed Roles", "PO, Scrum Master, Developers", "None required (keeps existing)", "Coach, Customer, Programmer, Tracker"],
            ["Mid-Cycle Changes", "Discouraged if breaking Sprint Goal", "Allowed anytime if WIP permits", "Allowed if feature not yet started"],
            ["WIP / Capacity Control", "Sprint Backlog capacity (Velocity)", "Explicit column WIP limits", "Iteration budget / Yesterday's Weather"],
            ["Key Metric", "Velocity, Burndown/Burnup", "Cycle Time, Lead Time, Throughput", "Test pass rate, Velocity, Defect rate"],
            ["Engineering Mandates", "None (team chooses practices)", "None (visualizes existing process)", "Strict: TDD, Pair Prog, CI, Refactoring"],
            ["Best Fit", "Cross-functional product dev", "Ops, support tickets, DevOps flow", "High-quality, rapidly changing codebases"],
          ],
        },
        examples: [
          {
            title: "Kanban Board Snapshot with WIP Limits & Little's Law Check",
            description: "Sample engineering support board tracking ticket flow and verifying Little's Law metrics in Python.",
            language: "python",
            code:
              "wip_in_progress = 6\n" +
              "throughput_per_day = 3.0\n" +
              "cycle_time_days = wip_in_progress / throughput_per_day\n\n" +
              "velocity_history = [24, 28, 32, 28]\n" +
              "avg_velocity = sum(velocity_history) / len(velocity_history)\n" +
              "backlog_sp = 140\n" +
              "sprints_needed = backlog_sp / avg_velocity\n\n" +
              "print(f'Cycle Time (WIP={wip_in_progress}): {cycle_time_days:.1f} days')\n" +
              "print(f'Avg Velocity: {avg_velocity:.0f} SP/Sprint')\n" +
              "print(f'Estimated Sprints: {sprints_needed:.0f} ({sprints_needed * 2:.0f} weeks)')",
            output:
              "Cycle Time (WIP=6): 2.0 days\n" +
              "Avg Velocity: 28 SP/Sprint\n" +
              "Estimated Sprints: 5 (10 weeks)",
          },
        ],
        prosCons: {
          advantages: [
            "Fast value delivery (every 1–4 weeks) and early ROI validation with real stakeholders.",
            "Embraces changing regulatory or market requirements with dramatically lower rework cost.",
            "High visibility into bottlenecks (Kanban WIP limits) and defects (XP TDD + CI).",
            "Improves team morale, ownership, and quality through self-organization and Retrospectives.",
          ],
          disadvantages: [
            "Hard to quote fixed-price, fixed-scope, fixed-date government tenders upfront.",
            "Scope creep occurs if Product Owner fails to protect the backlog and prioritize ruthlessly.",
            "Requires disciplined engineering (automated tests, CI/CD); \"Agile without tests\" collapses into chaos.",
            "Distributed teams across time zones struggle with Agile's preference for face-to-face communication.",
          ],
          useCases: [
            "Scrum: Digital banking mobile apps, fintech SaaS products, iterative portal modernization.",
            "Kanban: L2/L3 production support desks, cybersecurity incident response, DevOps release pipelines.",
            "XP: Core libraries, API engines, and high-change codebases where regression safety via TDD is critical.",
          ],
        },
        examPoints: [
          "**4 Agile Values**: Individuals & interactions > processes/tools; Working software > comprehensive docs; Customer collaboration > contract negotiation; Responding to change > following a plan.",
          "**Scrum 3-3-5**: 3 Roles (PO, SM, Developers), 3 Artifacts (Product Backlog → Product Goal, Sprint Backlog → Sprint Goal, Increment → DoD), 5 Events (Sprint, Planning, Daily Scrum, Review, Retro).",
          "**Review vs Retrospective**: Review = **Product** (with stakeholders); Retro = **Process/Team** (internal improvement).",
          "**1-Month Sprint Time-boxes**: Planning ≤ **8h**, Daily Scrum ≤ **15m**, Review ≤ **4h**, Retro ≤ **3h** (scale proportionally for 2-week Sprints: 4h / 15m / 2h / 1.5h).",
          "**Little's Law (Kanban)**: `WIP = Throughput × Cycle Time` — lower WIP directly lowers Cycle Time!",
          "**XP Signature Trio**: **TDD** (Red-Green-Refactor), **Pair Programming** (Driver + Navigator), **YAGNI** + **Continuous Integration**.",
        ],
        relatedConceptIds: ["se-sdlc-classic", "se-spiral-rad", "se-testing-levels"],
        quickRevision: [
          {
            id: "se-agile-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Scrum Ceremonies",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which Scrum event is dedicated specifically to inspecting how the team collaborated, its tools, processes, and Definition of Done in order to plan internal improvements for the next Sprint?",
            options: [
              "Daily Scrum",
              "Sprint Planning",
              "Sprint Review",
              "Sprint Retrospective",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Daily Scrum is a 15-minute daily inspection of progress toward the Sprint Goal and task plan.",
              "Sprint Planning defines the Sprint Goal and selects backlog items for the upcoming Sprint.",
              "Sprint Review inspects the *working product Increment* with stakeholders to adapt the Product Backlog.",
              "Correct! The Sprint Retrospective concludes the Sprint and focuses purely on *people, interactions, process, and tools* for continuous team improvement.",
            ],
            answer: "Sprint Retrospective",
            explanation:
              "Easy exam rule: Sprint Review = *What we built* (product/stakeholders); Sprint Retrospective = *How we worked* (process/team).",
          },
          {
            id: "se-agile-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Agile Manifesto",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which of the following pairs is NOT one of the four core values stated in the 2001 Agile Manifesto?",
            options: [
              "Individuals and interactions over processes and tools",
              "Working software over comprehensive documentation",
              "Comprehensive upfront design over automated testing",
              "Responding to change over following a plan",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "This is Core Value #1 verbatim.",
              "This is Core Value #2 verbatim.",
              "Correct! Agile never advocates upfront design *over* automated testing—it encourages emergent design, simplicity, and continuous technical excellence (such as TDD).",
              "This is Core Value #4 verbatim (Value #3 is Customer collaboration over contract negotiation).",
            ],
            answer: "Comprehensive upfront design over automated testing",
            explanation:
              "The 4 Manifesto values prioritize: Individuals/interactions, Working software, Customer collaboration, and Responding to change.",
          },
          {
            id: "se-agile-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Scrum vs Kanban",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "How does Kanban primarily differ from Scrum in controlling how much work a team handles at once?",
            options: [
              "Kanban relies on fixed 2-week Sprint Backlogs estimated in Story Points.",
              "Kanban enforces explicit column-level Work-In-Progress (WIP) limits on a continuous flow board.",
              "Kanban prohibits visualizing tasks on a board.",
              "Kanban requires a mandatory Scrum Master to assign daily tickets.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Fixed 2-week Sprints and Story Points belong to Scrum, not Kanban.",
              "Correct! Kanban limits multitasking directly via explicit WIP limits per workflow state (e.g., max 3 items in Code Review) across continuous flow.",
              "Visualizing workflow on a board is literally the first core practice of Kanban.",
              "Kanban prescribes no mandatory roles such as Scrum Master.",
            ],
            answer: "Kanban enforces explicit column-level Work-In-Progress (WIP) limits on a continuous flow board.",
            explanation:
              "Scrum restricts commitment via time-boxed Sprints; Kanban restricts concurrent tasks via explicit WIP limits.",
          },
          {
            id: "se-agile-q4",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Kanban Little's Law",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An IT operations Kanban team maintains an average Work-In-Progress (WIP) of 12 incidents and completes 4 incidents per day. By Little's Law, what is its average Cycle Time per incident?",
            options: ["0.33 days", "3 days", "8 days", "48 days"],
            correctOptionIndex: 1,
            optionExplanations: [
              "0.33 = 4 ÷ 12, which mistakenly inverts the formula (Throughput ÷ WIP).",
              "Correct! Little's Law states WIP = Throughput × Cycle Time, so Cycle Time = WIP ÷ Throughput = 12 ÷ 4 = 3 days.",
              "8 = 12 − 4, which has no basis in queuing theory.",
              "48 = 12 × 4, mistakenly multiplying instead of dividing.",
            ],
            answer: "3 days",
            explanation:
              "Applying Little's Law: Cycle Time = WIP / Throughput = 12 / 4 = 3 days. Cutting WIP in half (to 6) cuts Cycle Time to 1.5 days if throughput stays constant.",
          },
          {
            id: "se-agile-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Extreme Programming",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In Extreme Programming (XP), which engineering practice requires writing a failing automated test BEFORE writing the minimal production code to pass it, followed by code cleanup?",
            options: [
              "Beta Testing",
              "Test-Driven Development (TDD)",
              "Acceptance Matrix Freeze",
              "Big-Bang Integration",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Beta Testing is external end-user validation run after the product is built.",
              "Correct! XP's TDD follows the strict Red (failing test) → Green (minimal code to pass) → Refactor (clean design) micro-cycle.",
              "Acceptance Matrix Freeze is not an XP practice.",
              "Big-Bang Integration delays all module combination until the end—the opposite of XP's continuous integration.",
            ],
            answer: "Test-Driven Development (TDD)",
            explanation:
              "TDD keeps code minimal, testable, and protected by an automated regression suite from line one.",
          },
        ],
      },
    ],
  },

  // ============================================================================
  // MODULE 2: REQUIREMENTS, DESIGN & UML (3 concepts)
  // ============================================================================
  {
    id: "se-t-design",
    title: "2. Requirements Engineering, Design & UML",
    moduleId: "se-mod-design",
    moduleTitle: "Module 2 · Requirements, Design & UML",
    summary:
      "Requirement Engineering lifecycle, Functional vs Non-Functional Requirements, IEEE 830 SRS characteristics, DFD rules/balancing and Decision Tables; Software Design principles including all 7 Cohesion and 6 Coupling levels; and UML 2.5 Structural and Behavioral diagrams.",
    concepts: [
      // ------------------------------------------------------------------------
      // 4. REQUIREMENTS ENGINEERING, SRS, DFD & DECISION TABLES
      // ------------------------------------------------------------------------
      {
        id: "se-requirements",
        title: "Requirements Engineering, IEEE 830 SRS, DFDs & Decision Tables",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Requirements, Design & UML",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Requirements Engineering",
          "Functional vs NFR",
          "SRS IEEE 830",
          "Elicitation",
          "DFD",
          "DFD Balancing",
          "Decision Tables",
        ],
        definition:
          "**Requirements Engineering (RE)** is the systematic process of discovering, analyzing, documenting, validating, and managing the services a software system must provide and the constraints under which it operates. Its formal contract artifact is the **SRS (Software Requirements Specification)** governed by **IEEE 830** (modern successor: ISO/IEC/IEEE 29148), supported by structured modeling tools such as **Data Flow Diagrams (DFDs)** and **Decision Tables**.",
        whyItExists:
          "Industry studies repeatedly identify **incomplete, ambiguous, or changing requirements** as the #1 root cause of software project failure. An SRS translates messy stakeholder wish-lists into testable engineering truth, preventing scope disputes between client and vendor, while DFDs and Decision Tables catch hidden missing branches and data-flow gaps *before* coding begins.",
        howItWorks:
          "1. **5 Core RE Activities**:\n   - **Elicitation**: Interviews, **JAD (Joint Application Development)** workshops, questionnaires, observation/ethnography, prototyping, brainstorming, and legacy document study.\n   - **Analysis & Negotiation**: Resolves conflicting stakeholder goals, separates essential vs nice-to-have (MoSCoW: Must/Should/Could/Won't), models data & logic (DFD, ERD, Decision Tables).\n   - **Specification (SRS)**: Writes structured, unambiguous statements (IEEE 830 / 29148).\n   - **Validation**: Formal walkthroughs, inspections, checklist reviews, and prototyping to verify the SRS reflects *what users actually want*.\n   - **Management**: Version control, Traceability Matrix (RTM), and Change Control Board (CCB) for post-baseline changes.\n\n2. **Functional (FR) vs Non-Functional Requirements (NFR)**:\n   - **Functional Requirements (FR)**: Define **WHAT** the system does—inputs, processing logic, outputs, error responses (e.g., *\"Transfer funds up to ₹5 lakh/day after 2FA OTP verification\"*).\n   - **Non-Functional Requirements (NFR)**: Define **HOW WELL** the system operates—quality attributes and constraints: Performance (latency < 200 ms p99), Security (AES-256, TLS 1.3), Availability (99.99%), Scalability, Usability, Maintainability, Portability, Regulatory Compliance.\n   - *Exam Rule*: An SRS should say **WHAT** the system does, **NOT HOW** (avoid prematurely locking algorithms/UI colors unless mandated as an external constraint!).\n\n3. **IEEE 830 — The 8 Golden Characteristics of a Good SRS** (*Mnemonic: C-U-C-C-R-V-M-T*):\n   - **Correct**: Every requirement accurately represents real stakeholder need.\n   - **Unambiguous**: Exactly **one** interpretation (ban vague words like *\"fast\"*, *\"user-friendly\"*, *\"usually\"*, *\"approx\"*!).\n   - **Complete**: Covers all functions, inputs, outputs, exceptions, and boundary states—no *\"TBD\"* placeholders left.\n   - **Consistent**: No two requirements contradict each other (e.g., §2 says \"max 3 retries\" while §5 says \"lock after 5 retries\").\n   - **Ranked for Importance/Stability**: Tagged Essential / Conditional / Optional.\n   - **Verifiable**: Finite, cost-effective test can prove pass/fail (\"p95 latency ≤ 300 ms at 1,000 TPS\" is verifiable; \"system shall be fast\" is NOT).\n   - **Modifiable**: Clear structure, numbered IDs, zero redundant duplication so changes propagate cleanly.\n   - **Traceable**: *Backward-traceable* to origin (stakeholder/law) and *Forward-traceable* to design/code/test cases.\n\n4. **Data Flow Diagrams (DFD — Gane & Sarson / Yourdon-DeMarco)**:\n   - Models **how data flows and transforms** through the system (NOT control flow/loops!).\n   - **4 Symbols**: **External Entity** (Rectangle — source/sink outside system), **Process** (Circle/Rounded box — transforms data, active verb-noun label), **Data Store** (Open-ended rectangle / parallel lines — data at rest), **Data Flow** (Labeled arrow — data in motion).\n   - **DFD Levels**: **Level-0 (Context Diagram)** shows the *entire system as ONE single bubble* interacting with External Entities (NO data stores inside Level-0!). **Level-1** decomposes that bubble into 4–7 major processes + internal data stores. **Level-2** explodes individual Level-1 processes further.\n   - **STRICT DFD Syntax Rules (Top Exam Traps!)**:\n     - ✗ **NO Entity ↔ Entity** flow directly (outside system boundary!).\n     - ✗ **NO Data Store ↔ Data Store** flow directly (needs a Process in between!).\n     - ✗ **NO Entity ↔ Data Store** flow directly (external users cannot bypass software processes!).\n     - ✗ **Black Hole**: Process with **inputs only, zero outputs**.\n     - ✗ **Miracle**: Process with **outputs only, zero inputs**.\n     - ✗ **Gray Hole**: Process whose inputs are *insufficient* to produce its outputs (e.g., input = `Customer_ID` only, output = `Approved_Loan_Amount` with no lookup store!).\n   - **DFD Balancing Rule**: The **net external inputs and outputs** crossing a parent bubble (e.g., Level-0) MUST match the net external inputs and outputs entering/leaving its exploded child diagram (Level-1) *exactly*! (Internal flows between child processes are fine.)\n\n5. **Decision Tables (Logic Specification for Complex Business Rules)**:\n   - Maps combinations of boolean **Conditions** (upper rows) to **Actions** (lower rows) across numbered **Rule Columns**. For **n binary conditions**, there are `2^n` exhaustive rule combinations (guaranteeing zero missed edge cases!).\n   - **Limited-Entry** table uses only `Y / N / −` (don't care) and `X` (execute action); **Extended-Entry** embeds specific value ranges (e.g., `< 5000`, `≥ 5000`). **Rule Consolidation** collapses columns sharing identical actions when a condition becomes irrelevant (`−`), cutting redundant columns sharply!",
        keyDetails: [
          "**DFD Forbidden Direct Links**: Remember `E → E`, `DS → DS`, and `E → DS` (or `DS → E`) are ALL **illegal**! Every valid data flow must touch at least one **Process (Bubble)**.",
          "**DFD Three Anomalies**: **Black Hole** (in only, no out), **Miracle** (out only, no in), **Gray Hole** (input data insufficient to compute output).",
          "**DFD Context Diagram (Level-0)**: Contains **exactly 1 Process bubble**, External Entities, and flows—**NO internal data stores** shown externally.",
          "**DFD Balancing**: External flows into/out of a child diagram MUST equal the flows into/out of its parent bubble (conservation of boundary flows).",
          "**DFD ≠ Flowchart**: DFDs show **data transformation** with **NO arrows for loops, if-else decisions, or execution sequence**!",
          "**SRS Vague-Word Ban**: \"System shall respond *quickly*\" fails both **Unambiguous** and **Verifiable** criteria of IEEE 830; rewrite with measurable threshold + load.",
          "**Decision Table Completeness**: `n` binary conditions ⇒ **`2^n` total rule columns** before consolidation (`n = 3` ⇒ 8 rules; `n = 4` ⇒ 16 rules)."
        ],
        workedExample: {
          title: "Consolidated Decision Table for Broker Order Approval (2³ = 8 → 4 Rules)",
          scenario:
            "A trading system approves an equity buy order based on 3 binary conditions:\n  • C1: KYC Verified? (`Y/N`)\n  • C2: Sufficient Margin? (`Y/N`)\n  • C3: Market Open? (`Y/N`)\n\nActions:\n  • A1: Reject — KYC Pending\n  • A2: Reject — Insufficient Margin\n  • A3: Queue as After-Market Order (AMO)\n  • A4: Execute Immediately\n\nStep 1 — Full Count: `n = 3` binary conditions ⇒ **`2^3 = 8` raw combinations**.\nStep 2 — Consolidation using Don't-Care (`−`):\n  • Rule 1 (`C1=N, C2=−, C3=−`) → **A1** (covers **4** raw rows: NNN, NNY, NYN, NYY)\n  • Rule 2 (`C1=Y, C2=N, C3=−`) → **A2** (covers **2** raw rows: YNN, YNY)\n  • Rule 3 (`C1=Y, C2=Y, C3=N`) → **A3** (covers **1** raw row: YYN)\n  • Rule 4 (`C1=Y, C2=Y, C3=Y`) → **A4** (covers **1** raw row: YYY)\n\nStep 3 — Completeness Check:\n  `4 + 2 + 1 + 1 = 8 = 2^3` ✓ — Zero missing gaps, zero contradictory overlaps!",
          expectedOutcome:
            "All 8 possible condition combinations collapse cleanly into 4 mutually exclusive, collectively exhaustive rules—proving completeness mathematically before coding."
        },
        visual: {
          title: "Requirements Engineering Pipeline (IEEE 830 Lifecycle)",
          caption:
            "Iterative flow transforming raw stakeholder needs into a verified, traceable, change-controlled SRS contract.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "elicit",
                title: "1. Elicitation",
                subtitle: "Discover Needs",
                items: ["Interviews & JAD", "Observation", "Prototypes & Surveys"],
                tone: "accent",
              },
              {
                id: "analyze",
                title: "2. Analysis",
                subtitle: "Model & Resolve",
                items: ["FR vs NFR", "DFD + ERD", "Decision Tables"],
                tone: "warn",
              },
              {
                id: "srs",
                title: "3. SRS (IEEE 830)",
                subtitle: "Formal Spec",
                items: ["8 Quality Traits", "Measurable NFRs", "Numbered Req IDs"],
                tone: "neutral",
              },
              {
                id: "validate",
                title: "4. Validation",
                subtitle: "Verify Correctness",
                items: ["Walkthroughs", "Inspections", "No Ambiguity / TBD"],
                tone: "success",
              },
              {
                id: "manage",
                title: "5. Management",
                subtitle: "Control Change",
                items: ["RTM Traceability", "CCB Approval", "Baseline Versions"],
                tone: "dim",
              },
            ],
            links: [
              { from: "elicit", to: "analyze", label: "Raw needs" },
              { from: "analyze", to: "srs", label: "Models" },
              { from: "srs", to: "validate", label: "Draft SRS" },
              { from: "validate", to: "manage", label: "Baseline", bidirectional: false },
            ],
          },
          components: [
            { label: "Elicitation", desc: "Uncovers tacit and explicit needs from end users, compliance, and ops." },
            { label: "Analysis & Modeling", desc: "Exposes conflicts and builds DFD/Decision Table views to verify completeness." },
            { label: "IEEE 830 SRS", desc: "Contractual specification satisfying all 8 properties (Correct..Traceable)." },
            { label: "Validation & CCB", desc: "Reviews eliminate vague specs before Change Control Board locks the baseline." },
          ],
          walkthroughSteps: [
            "Start at Elicitation: blend JAD workshops and observation—users often omit routine steps during interviews alone.",
            "Move to Analysis: model data flows (DFDs obeying balancing) and multi-condition rules (Decision Tables summing to 2^n).",
            "Author the SRS using unique IDs (`REQ-001`) and testable quantitative metrics for every NFR.",
            "Pass Validation reviews to freeze the baseline, then govern every later change through RTM impact checks and the CCB.",
          ],
        },
        diagram: {
          title: "DFD Level-0 (Context) vs Balanced Level-1 Decomposition",
          ascii:
            "LEVEL-0 (Context Diagram — 1 Process, NO Data Store):\n" +
            "  [Customer] ──Order_Req──▶ ( 0. Order System ) ──Receipt──▶ [Customer]\n" +
            "                                   │\n" +
            "                              Pay_Details\n" +
            "                                   ▼\n" +
            "                              [Bank Gateway]\n\n" +
            "LEVEL-1 (Balanced Child — Same External Flows: Order_Req, Receipt, Pay_Details!):\n" +
            "  [Customer] ──Order_Req──▶ ( 1.0 Validate ) ──Valid_Ord──▶ ( 2.0 Bill & Pay ) ──Receipt──▶ [Customer]\n" +
            "                                   │                               │       │\n" +
            "                              Read Catalog                   Log Order  Pay_Details\n" +
            "                                   ▼                               ▼       ▼\n" +
            "                             ═| D1: Products |═             ═| D2: Orders |═   [Bank Gateway]",
          caption: "Boundary inflows (Order_Req) and outflows (Receipt, Pay_Details) match 1-to-1 across Level-0 and Level-1.",
        },
        comparisonTable: {
          title: "Functional Requirements vs Non-Functional Requirements vs Constraints",
          headers: ["Aspect", "Functional Requirement (FR)", "Non-Functional Requirement (NFR)"],
          rows: [
            ["Core Question", "WHAT must the system do?", "HOW WELL must the system perform/behave?"],
            ["Primary Focus", "Features, calculations, workflows, APIs", "Quality attributes (FURPS+: Performance, Security, Reliability)"],
            ["Example (Trading)", "Calculate brokerage fee = 0.03% capped at ₹20", "Execute 99% of order requests in ≤ 50 ms at 5,000 TPS"],
            ["Test Approach", "Unit / Functional / Acceptance test cases", "Load, Stress, Penetration, Failover, Usability testing"],
            ["If Violated", "Missing or broken feature", "System works functionally but is unusable, slow, or insecure"],
            ["Common IEEE 830 Pitfall", "Hardcoding internal algorithm (\"HOW\")", "Vague adjectives like \"fast\", \"secure\", \"scalable\" without numbers"],
          ],
        },
        examples: [
          {
            title: "Decision Table Verification Script (Checking 2^n Completeness)",
            description: "Limited-entry rule consolidation validator checking that all 8 combinations map to exactly one unique action.",
            language: "python",
            code:
              "rules = [\n" +
              "    ('R1', lambda k, m, o: not k,         'A1: Reject KYC'),\n" +
              "    ('R2', lambda k, m, o: k and not m,   'A2: Reject Margin'),\n" +
              "    ('R3', lambda k, m, o: k and m and not o, 'A3: Queue AMO'),\n" +
              "    ('R4', lambda k, m, o: k and m and o, 'A4: Execute Now'),\n" +
              "]\n" +
              "for k in (False, True):\n" +
              "    for m in (False, True):\n" +
              "        for o in (False, True):\n" +
              "            matches = [act for _, pred, act in rules if pred(k, m, o)]\n" +
              "            assert len(matches) == 1, f'Overlap/Gap for {(k,m,o)}'\n" +
              "            print(f'K={int(k)} M={int(m)} O={int(o)} -> {matches[0]}')",
            output:
              "K=0 M=0 O=0 -> A1: Reject KYC\n" +
              "K=0 M=0 O=1 -> A1: Reject KYC\n" +
              "K=0 M=1 O=0 -> A1: Reject KYC\n" +
              "K=0 M=1 O=1 -> A1: Reject KYC\n" +
              "K=1 M=0 O=0 -> A2: Reject Margin\n" +
              "K=1 M=0 O=1 -> A2: Reject Margin\n" +
              "K=1 M=1 O=0 -> A3: Queue AMO\n" +
              "K=1 M=1 O=1 -> A4: Execute Now",
          },
        ],
        prosCons: {
          advantages: [
            "IEEE 830 SRS creates an unambiguous legal and technical contract between client and developer.",
            "DFDs visualize end-to-end data lineage clearly for both business analysts and architects.",
            "Decision tables mathematically eliminate missing edge cases and contradictory business rules.",
            "RTM traceability enables rapid impact analysis when a law or regulation changes.",
          ],
          disadvantages: [
            "Overly bulky SRS documents quickly grow stale if not actively maintained alongside code.",
            "DFDs cannot express real-time timing constraints, loops, or concurrency/branching control logic.",
            "Decision tables explode exponentially (`2^n`) if too many ungrouped conditions enter one table (split into linked tables instead).",
          ],
          useCases: [
            "IEEE 830 SRS: Core banking RFPs, SEBI/RBI compliance systems, outsourced vendor contracts.",
            "DFD: Understanding legacy data pipelines, batch settlement flows, regulatory reporting lineage.",
            "Decision Table: Tax slabs, loan eligibility, insurance underwriting, trading margin rules.",
          ],
        },
        examPoints: [
          "**Illegal DFD Flows (Always Tested!)**: Entity→Entity, Data Store→Data Store, Entity↔Data Store — ALL require a **Process bubble** between them.",
          "**DFD Anomalies**: **Black Hole** = inputs only; **Miracle** = outputs only; **Gray Hole** = inputs insufficient to derive output.",
          "**Context Diagram (Level-0)**: Exactly **1 bubble** representing the whole system; **NO data stores** displayed.",
          "**SRS IEEE 830 Trap**: \"The system shall be fast and user-friendly\" fails **Unambiguous** and **Verifiable**. Quantify it!",
          "**SRS Rule**: Describes **WHAT**, NOT **HOW** (avoid dictating internal data structures or implementation language unless mandated).",
          "**Decision Table Rule Count**: `n` binary conditions = **`2^n` combinations** before don't-care consolidation.",
        ],
        relatedConceptIds: ["se-sdlc-classic", "se-uml", "se-black-white-box"],
        quickRevision: [
          {
            id: "se-req-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "DFD Rules",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which of the following data flows is VALID in a standard Data Flow Diagram (DFD)?",
            options: [
              "External Entity → External Entity directly",
              "Data Store → Data Store directly",
              "External Entity → Data Store directly",
              "External Entity → Process → Data Store",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Entity-to-Entity happens outside the system boundary and is illegal in a DFD.",
              "Data Store-to-Data Store cannot move data on its own; a Process must read from one and write to the other.",
              "External entities cannot read/write a database store directly bypassing system logic.",
              "Correct! Every valid DFD movement passes through a Process (bubble) that transforms or routes data.",
            ],
            answer: "External Entity → Process → Data Store",
            explanation:
              "Golden DFD syntax rule: at least one endpoint of every valid data flow arrow must be a Process.",
          },
          {
            id: "se-req-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "DFD Anomalies",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In a DFD, a process bubble that receives `Customer_Name` as its ONLY input and outputs `Approved_Credit_Limit` (with no connection to any credit-history data store) illustrates which error?",
            options: [
              "Black Hole",
              "Miracle",
              "Gray Hole",
              "Context Balancing Error",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "A Black Hole has input flows and ZERO output flows—this bubble *does* have an output.",
              "A Miracle has output flows and ZERO input flows—this bubble *does* have an input.",
              "Correct! A Gray Hole has *some* input(s), yet they are logically insufficient to produce the stated output.",
              "Balancing errors compare parent vs child diagram boundaries, not the internal sufficiency of a single bubble.",
            ],
            answer: "Gray Hole",
            explanation:
              "DFD anomaly trio: Black Hole (no out), Miracle (no in), Gray Hole (insufficient in to compute out).",
          },
          {
            id: "se-req-q3",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Decision Tables",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A limited-entry Decision Table for loan sanctioning contains 4 independent binary (Yes/No) conditions. How many total distinct rule columns exist BEFORE any don't-care consolidation?",
            options: ["4", "8", "16", "32"],
            correctOptionIndex: 2,
            optionExplanations: [
              "4 is simply `n`, missing exponential combinations.",
              "8 = `2^3` (for 3 binary conditions, not 4).",
              "Correct! For `n` binary conditions, there are `2^n = 2^4 = 16` exhaustive rule columns.",
              "32 = `2^5` (for 5 binary conditions).",
            ],
            answer: "16",
            explanation:
              "Each binary condition doubles the combination space: `2 × 2 × 2 × 2 = 2^4 = 16` rules.",
          },
          {
            id: "se-req-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "SRS IEEE 830",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Consider the SRS statement: \"The payment portal shall process transactions quickly and securely.\" Which IEEE 830 SRS quality attributes does this statement MOST directly violate?",
            options: [
              "Unambiguous and Verifiable",
              "Traceable and Modifiable",
              "Ranked for Importance and Concise",
              "Functional Decomposition and Cohesion",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Words like \"quickly\" and \"securely\" mean different things to different readers (ambiguous) and have no objective pass/fail test threshold (unverifiable).",
              "While IDs help traceability/modifiability, the wording flaw itself is lack of precision and testability.",
              "Conciseness isn't violated—the sentence is too short and vague!",
              "Functional Decomposition and Cohesion are design concepts, not IEEE 830 SRS attributes.",
            ],
            answer: "Unambiguous and Verifiable",
            explanation:
              "A good NFR quantifies measurable criteria: e.g., \"99th percentile latency ≤ 250 ms at 2,000 TPS; TLS 1.3 and AES-256 at rest.\"",
          },
          {
            id: "se-req-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "DFD Balancing",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Assertion (A): In a balanced set of DFDs, a Level-1 diagram cannot introduce an external flow to an External Entity that did not exist on the Level-0 Context Diagram.\nReason (R): DFD balancing mandates conservation of boundary inputs and outputs between a parent process and its exploded child diagram.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Any new external inflow/outflow appearing only at Level-1 breaks equivalence with the Level-0 Context bubble, violating balancing.",
              "R directly explains the rule asserted in A.",
              "R is literally the exact definition of DFD balancing.",
              "A is true—only *internal* flows between child processes and internal data stores may be newly introduced in Level-1.",
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation:
              "DFD Balancing preserves the black-box interface: child external flows ≡ parent external flows.",
          },
        ],
      },

      // ------------------------------------------------------------------------
      // 5. SOFTWARE DESIGN: ALL 7 COHESION & 6 COUPLING LEVELS + PRINCIPLES
      // ------------------------------------------------------------------------
      {
        id: "se-design-cohesion-coupling",
        title: "Software Design, All 7 Cohesion Levels & All 6 Coupling Levels",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Requirements, Design & UML",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Software Design",
          "Cohesion",
          "Coupling",
          "Modularity",
          "Information Hiding",
          "Fan-in Fan-out",
          "SOLID",
        ],
        definition:
          "**Software Design** translates the SRS (*what*) into an engineered blueprint (*how*) organized into clean, manageable modules. Its gold-standard quality law is **HIGH Cohesion** (*strength of functional relatedness inside a single module*) combined with **LOW (Loose) Coupling** (*degree of interdependence between different modules*).",
        whyItExists:
          "Without modular design discipline, codebases turn into \"Big Balls of Mud\" where tweaking one tax formula silently breaks login, invoicing, and PDF exports (ripple-effect bugs). High cohesion makes each module easy to understand, test, and reuse; low coupling isolates failures, enables parallel team coding, and keeps maintenance costs linear instead of quadratic.",
        howItWorks:
          "1. **Foundational Design Principles**:\n   - **Abstraction**: Expose essential behavior while suppressing irrelevant detail (procedural & data abstraction).\n   - **Information Hiding (Parnas, 1972)**: Keep internal data structures/algorithms private behind clean interfaces so changes remain local.\n   - **Modularity (Divide & Conquer)**: Decompose software into discrete modules. *Crucial Cost Curve*: Total software cost = Cost of developing modules (falls as count grows) + Cost of **integration** (rises exponentially with count!). Thus there is an **optimal module size**—neither 1 giant monolith nor 10,000 tiny 2-line modules!\n   - **Separation of Concerns (SoC) & SRP**: Each layer/module addresses a distinct concern (UI, Business Logic, Persistence).\n   - **Refactoring & Structure Chart Metrics**: **Fan-in** = number of modules *calling* module M (**high fan-in is GOOD** — strong reuse!); **Fan-out** = number of modules *called by* M (**low/moderate fan-out is GOOD** — avoid overly wide coordinators, typically ≤ 5–7).\n   - **SOLID (OOP Design Quick Summary)**: *S*ingle Responsibility, *O*pen/Closed, *L*iskov Substitution, *I*nterface Segregation, *D*ependency Inversion.\n\n2. **ALL 7 LEVELS OF COHESION — Ordered WORST → BEST** *(Mnemonic: **C**ats **L**ove **T**asting **P**ure **C**ream **S**weetly **F**orever → Coincidental, Logical, Temporal, Procedural, Communicational, Sequential, Functional)*:\n   - **1. Coincidental (WORST — Avoid!)**: Unrelated tasks dumped into one module purely by chance or convenience (e.g., `miscUtils()` holding `sendEmail()`, `calcTax()`, `parseDate()`).\n   - **2. Logical**: Tasks perform *categorically similar* operations selected by an external control flag (e.g., `handleIO(mode)` doing keyboard, disk, OR printer I/O based on `mode`).\n   - **3. Temporal**: Tasks are grouped ONLY because they execute around the **same time** (e.g., `startupInit()` opening DB pool, reading config, clearing temp logs, and starting UI banner).\n   - **4. Procedural**: Tasks are grouped because they must run in a **specific execution sequence**, even though they operate on *different data* (e.g., `validateInput() → updateAuditFlag() → displayMenu()`).\n   - **5. Communicational (Informational)**: Tasks operate on the **same shared input or output data structure** (e.g., `processStudent(record)` computes GPA *and* prints mailing label *and* logs transcript from `record`).\n   - **6. Sequential**: **Output** of one task feeds directly as the **input** to the next task inside the module—assembly-line pipeline! (e.g., `parseCSV() → cleanRows() → computeSummary()`).\n   - **7. Functional (BEST — Target!)**: Every single line/statement inside the module contributes to **ONE well-defined, indivisible task** (e.g., `computeCompoundInterest(p, r, t)` or `calculateSHA256(bytes)`).\n\n3. **ALL 6 LEVELS OF COUPLING — Ordered BEST (Lowest) → WORST (Highest)** *(Mnemonic: **D**ogs **S**leep **C**almly **E**ven **C**asing **C**ats → Data, Stamp, Control, External, Common, Content)*:\n   - **1. Data Coupling (BEST — Lowest!)**: Modules share ONLY **simple primitive/scalar data** explicitly needed via parameter lists (e.g., `calcTax(double income, double rate)`).\n   - **2. Stamp (Data-Structured) Coupling**: Modules pass an **entire composite data structure/object** when the callee uses only a few fields (e.g., passing full `Employee` object of 40 fields just to read `employee.city`). *Risk*: Caller/callee become sensitive to unrelated struct changes; *tramp data* leaks privacy.\n   - **3. Control Coupling**: One module passes a **control flag/switch** that dictates the *internal execution path* of the callee (e.g., `generateReport(data, int mode)` where `1 = PDF`, `2 = CSV`, `3 = Email`).\n   - **4. External Coupling**: Multiple modules share an **externally imposed format, communication protocol, or hardware/OS device interface** (e.g., fixed EDI file format, TCP packet layout, printer port).\n   - **5. Common (Global) Coupling**: Multiple modules read/write the **same shared global data area/variable** (e.g., `extern int globalBalance;`). *Nightmare*: Any module can silently corrupt state, breaking testability and traceability!\n   - **6. Content (Pathological) Coupling (WORST — Highest!)**: One module directly **accesses, modifies, or jumps into the private internals** of another module (e.g., `goto` inside another function, directly mutating private memory/fields via reflection or pointer hacks, branching into the middle of another routine).",
        keyDetails: [
          "**Golden Rule**: Always maximize **Cohesion (aim for Functional)** and minimize **Coupling (aim for Data)**! High Cohesion usually *naturally drives* Low Coupling.",
          "**Exact Cohesion Order (Worst → Best)**: Coincidental < Logical < Temporal < Procedural < Communicational < Sequential < Functional. (Exam loves swapping *Temporal vs Procedural* or *Communicational vs Sequential*!)",
          "**Exact Coupling Order (Best → Worst)**: Data < Stamp < Control < External < Common < Content. *(Note: some textbooks omit External or list 5 types—memorize all 6 including External between Control and Common!)*",
          "**Temporal vs Procedural vs Sequential Trap**: *Temporal* = same time; *Procedural* = fixed order (different data); *Sequential* = output of step A IS input to step B (data pipeline)!",
          "**Data vs Stamp vs Control Coupling Trap**: *Data* = exact scalar args; *Stamp* = whole struct/record when only part is needed; *Control* = flag alters *callee's control flow*.",
          "**Fan-In vs Fan-Out**: Prefer **HIGH Fan-In** (many callers reusing a utility module) and **LOW/Moderate Fan-Out** (module doesn't micromanage dozens of subordinates).",
          "**Message Coupling (OOP bonus)**: Some texts mention *Message Coupling* (zero shared state, pure message passing/events) as even looser than Data Coupling."
        ],
        workedExample: {
          title: "Refactoring Bad Design: Content/Common/Coincidental → Data/Functional",
          scenario:
            "Inspect an anti-pattern module from a legacy payroll system:\n\n  `extern double globalTaxRate; // Common Coupling!`\n  `void doEverything(Employee emp, int mode) { // Coincidental/Logical + Stamp + Control!`\n  `    if (mode == 1) { initLogs(); clearCache(); } // Temporal!`\n  `    else if (mode == 2) { printAddress(emp); } // only uses emp.address!`\n  `    else { emp.salary *= (1 - globalTaxRate); } // mutates shared global & struct!`\n  `}`\n\nStep-by-Step Diagnosis:\n  • Cohesion: **Coincidental / Logical** (unrelated tasks switched by `mode` flag).\n  • Coupling: **Stamp** (passes whole `Employee` when only `address` or `salary` is needed) + **Control** (`mode` dictates internal branch) + **Common** (`globalTaxRate`).\n\nRefactored Clean Design:\n  • `double calculateNetSalary(double gross, double taxRate)` → **Functional Cohesion + Data Coupling**!\n  • `void printMailingLabel(string name, string city, string pin)` → **Functional Cohesion + Data Coupling**!\n  • `void initializeRuntime()` → **Temporal Cohesion** (acceptable specifically for explicit app startup!).",
          expectedOutcome:
            "Unit tests now verify `calculateNetSalary(100000, 0.10) == 90000` in 1 line with zero global state, zero fake `Employee` objects, and zero hidden mode flags."
        },
        visual: {
          title: "The Two Master Spectra: 7 Cohesion & 6 Coupling Levels",
          caption:
            "Memorize exact worst-to-best direction: Cohesion climbs from red (Coincidental) to green (Functional); Coupling drops from green (Data) to red (Content).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "COHESION Spectrum (Worst → Best: Maximize This!)",
                statusNote: "1 = Worst (Low) · 7 = Best (High)",
                cells: [
                  { label: "1. Coincidental", highlight: "error" },
                  { label: "2. Logical", highlight: "error" },
                  { label: "3. Temporal", highlight: "warn" },
                  { label: "4. Procedural", highlight: "warn" },
                  { label: "5. Communicational", highlight: "accent" },
                  { label: "6. Sequential", highlight: "success" },
                  { label: "7. Functional", highlight: "success" },
                ],
              },
              {
                stepTitle: "COUPLING Spectrum (Best → Worst: Minimize This!)",
                statusNote: "1 = Best (Loose) · 6 = Worst (Tight)",
                cells: [
                  { label: "1. Data", highlight: "success" },
                  { label: "2. Stamp", highlight: "success" },
                  { label: "3. Control", highlight: "accent" },
                  { label: "4. External", highlight: "warn" },
                  { label: "5. Common (Global)", highlight: "error" },
                  { label: "6. Content (Worst)", highlight: "error" },
                ],
              },
            ],
          },
          components: [
            { label: "Coincidental / Logical", desc: "Worst cohesion: unrelated grab-bag or flag-switched category tasks." },
            { label: "Sequential / Functional", desc: "Best cohesion: data pipeline or one single indivisible responsibility." },
            { label: "Data / Stamp Coupling", desc: "Loosest coupling: clean parameter passing without control flags or globals." },
            { label: "Common / Content Coupling", desc: "Worst coupling: global mutable state or direct tampering inside another module." },
          ],
          walkthroughSteps: [
            "Read Row 1 left-to-right (Cohesion climbs toward BETTER): Coincidental → Logical → Temporal → Procedural → Communicational → Sequential → Functional.",
            "Distinguish the middle trio: Temporal (same time) < Procedural (same order) < Communicational (same data) < Sequential (output = next input).",
            "Read Row 2 left-to-right (Coupling worsens toward TIGHT): Data → Stamp → Control → External → Common → Content.",
            "Remember the design bullseye: pair **Functional Cohesion** (Row 1 right end, green) with **Data Coupling** (Row 2 left end, green).",
          ],
        },
        comparisonTable: {
          title: "Quick Reference: Classic Confusing Cohesion & Coupling Pairs",
          headers: ["Pair Compared", "Module A (Left)", "Module B (Right)", "Exam Clue Word"],
          rows: [
            ["Temporal vs Procedural", "Runs at the *same time* (e.g., `init()`)", "Runs in a *fixed order* (different data)", "\"At startup / shutdown\" vs \"Step 1 then Step 2\""],
            ["Communicational vs Sequential", "Operates on the *same data set*", "Output of A is *input* of B (chained)", "\"Same record/table\" vs \"Pipeline / output feeds next\""],
            ["Data vs Stamp Coupling", "Passes only needed primitives (`id`, `amt`)", "Passes whole `Customer` struct unnecessarily", "\"Scalar parameters\" vs \"Entire composite record/object\""],
            ["Control vs Common Coupling", "Passes a *flag* dictating internal `if/else`", "Shares a *global variable* or common block", "\"Boolean/mode switch\" vs \"Global / `extern` variable\""],
            ["Common vs Content Coupling", "Both access a *shared global* area", "Modifies/jumps into *private internals* of other", "\"Shared global\" vs \"`goto` / alters private data\""],
          ],
        },
        examples: [
          {
            title: "Java Example: Coupling Upgrade (Common/Stamp/Control → Data Coupling)",
            description: "Side-by-side comparison showing tight coupling anti-patterns replaced by clean functional/data-coupled methods.",
            language: "java",
            code:
              "class TaxService {\n" +
              "    // BAD: Control + Stamp coupling (whole record + flag)\n" +
              "    // double compute(Employee e, int mode) { ... }\n\n" +
              "    // GOOD: Functional Cohesion + Data Coupling (pure, primitive params)\n" +
              "    static double computeIncomeTax(double taxableIncome, double ratePct) {\n" +
              "        return taxableIncome * (ratePct / 100.0);\n" +
              "    }\n\n" +
              "    public static void main(String[] args) {\n" +
              "        System.out.printf(\"Tax = Rs. %.2f%n\", computeIncomeTax(1200000.0, 15.0));\n" +
              "    }\n" +
              "}",
            output: "Tax = Rs. 180000.00",
          },
        ],
        prosCons: {
          advantages: [
            "Changes stay localized inside one cohesive module without triggering cross-system regressions.",
            "Enables independent unit testing (no need to spin up global state or giant dummy structs).",
            "High fan-in reusable modules reduce duplicated logic and defect density.",
            "Different developers can code loosely coupled modules in parallel with clear contracts.",
          ],
          disadvantages: [
            "Over-decomposition into hundreds of micro-modules raises integration and indirection overhead.",
            "Strict Data Coupling can occasionally require longer parameter lists unless value objects are thoughtfully scoped.",
          ],
          useCases: [
            "Microservices boundaries (low coupling via APIs/events, high cohesion per bounded context).",
            "Banking/ERP core calculation engines (pure functional cohesion for interest, fee, and margin math).",
            "Legacy modernization / refactoring (eliminating Common global state and Content coupling first).",
          ],
        },
        examPoints: [
          "**Best Design Pair**: **HIGH (Functional) Cohesion + LOW (Data) Coupling** — appears in nearly every RBI/TRE/SEBI paper!",
          "**Cohesion Worst → Best (7)**: Coincidental → Logical → Temporal → Procedural → Communicational → Sequential → Functional.",
          "**Coupling Best → Worst (6)**: Data → Stamp → Control → External → Common → Content.",
          "**Content Coupling Trap**: One module branching into the middle of another or directly mutating another's private internal data = **WORST** coupling.",
          "**Optimal Modularity Curve**: Too few modules = huge per-module coding/debug cost; too many = huge integration cost. Balance sits at the minimum of *total* cost!",
          "**Fan-In / Fan-Out**: **High Fan-In** = great reuse; **High Fan-Out** = overly complex coordinator (keep moderate).",
        ],
        relatedConceptIds: ["se-requirements", "se-uml", "se-testing-levels", "se-maintenance-quality"],
        quickRevision: [
          {
            id: "se-des-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Cohesion Levels",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Arrange the following cohesion types strictly from WORST (lowest) to BEST (highest):",
            options: [
              "Coincidental < Temporal < Communicational < Sequential < Functional",
              "Coincidental < Communicational < Temporal < Functional < Sequential",
              "Temporal < Coincidental < Sequential < Communicational < Functional",
              "Functional < Sequential < Communicational < Temporal < Coincidental",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Full ladder worst→best is: Coincidental < Logical < Temporal < Procedural < Communicational < Sequential < Functional.",
              "Communicational is *stronger* than Temporal, and Functional is strictly *stronger* than Sequential.",
              "Coincidental is always the worst (below Temporal), and Sequential beats Communicational.",
              "This order is completely reversed (Best → Worst instead of Worst → Best).",
            ],
            answer: "Coincidental < Temporal < Communicational < Sequential < Functional",
            explanation:
              "Remember the 7-level ladder: **C-L-T-P-C-S-F** (Coincidental < Logical < Temporal < Procedural < Communicational < Sequential < Functional).",
          },
          {
            id: "se-des-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Coupling Levels",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Passing an entire 25-field `CustomerProfile` record into a function that only reads `customer.pincode` to look up shipping charges is an example of which coupling?",
            options: [
              "Data Coupling",
              "Stamp Coupling",
              "Common Coupling",
              "Content Coupling",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Data Coupling passes ONLY the single needed primitive (`pincode`), not the whole composite record.",
              "Correct! Stamp (data-structured) coupling occurs when a composite data structure is passed as a parameter and the callee uses only a subset of its fields.",
              "Common Coupling involves sharing global variables, not passing a struct parameter.",
              "Content Coupling involves directly modifying or branching into another module's internal code/private state.",
            ],
            answer: "Stamp Coupling",
            explanation:
              "Better fix: change signature from `getShipping(CustomerProfile c)` to `getShipping(String pincode)` to downgrade coupling from Stamp → Data!",
          },
          {
            id: "se-des-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Cohesion Distinction",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A module `runPipeline(rawFile)` contains three steps: `rows = parseCSV(rawFile)`, `clean = removeNulls(rows)`, and `report = aggregateTotals(clean)`. Which cohesion level does this module exhibit?",
            options: [
              "Coincidental Cohesion",
              "Temporal Cohesion",
              "Communicational Cohesion",
              "Sequential Cohesion",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "The steps are tightly related in a meaningful workflow, not thrown together randomly.",
              "Temporal grouping is purely based on executing at the same clock moment (like startup init), not output-to-input chaining.",
              "Communicational elements share the *same* input/output dataset independently; here each step's *output becomes the next step's input*!",
              "Correct! When the output data of one part directly serves as the input data of the next part inside a module, that is **Sequential Cohesion**.",
            ],
            answer: "Sequential Cohesion",
            explanation:
              "Data-flow chaining (`A → rows → B → clean → C`) inside a module is the textbook signature of Sequential Cohesion (level 6 of 7, just below Functional).",
          },
          {
            id: "se-des-q4",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Coupling Levels",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which type of coupling is considered the WORST (tightest and most destructive to maintainability)?",
            options: [
              "Data Coupling",
              "Control Coupling",
              "Common Coupling",
              "Content Coupling",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Data Coupling is the *best* (loosest) classic coupling type.",
              "Control Coupling is moderate (passing a flag), much safer than Common or Content.",
              "Common (global) Coupling is very bad (2nd worst), but Content Coupling is even worse!",
              "Correct! Content (pathological) coupling happens when one module directly reaches into, modifies, or jumps into another module's internal code or private data.",
            ],
            answer: "Content Coupling",
            explanation:
              "Coupling Best → Worst: Data < Stamp < Control < External < Common < Content.",
          },
          {
            id: "se-des-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Structure Chart Metrics",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In structured software design (Structure Charts), what is the ideal goal for **Fan-In** and **Fan-Out** of well-factored utility modules?",
            options: [
              "Low Fan-In and High Fan-Out",
              "High Fan-In and Low/Moderate Fan-Out",
              "Zero Fan-In and Maximum Fan-Out",
              "Equal Fan-In and Fan-Out always exceeding 20",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Low Fan-In implies poor reuse, and High Fan-Out implies an overly complex god-module coordinating too many subroutines.",
              "Correct! **High Fan-In** means many modules reuse a well-designed utility (DRY/reuse), while **Low/Moderate Fan-Out** (roughly ≤ 5–7) keeps control complexity low.",
              "Zero Fan-In means dead/unused code (except main entry point).",
              "Fan-Out > 20 signals poor abstraction and extreme complexity.",
            ],
            answer: "High Fan-In and Low/Moderate Fan-Out",
            explanation:
              "Think of `printf()` or `validatePAN()`: hundreds of callers (High Fan-In), calls only a couple of low-level helpers (Low Fan-Out).",
          },
        ],
      },

      // ------------------------------------------------------------------------
      // 6. UML 2.5 DIAGRAMS
      // ------------------------------------------------------------------------
      {
        id: "se-uml",
        title: "UML 2.5 Diagrams (Structural vs Behavioral, Use Case include/extend & More)",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Requirements, Design & UML",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "UML",
          "Class Diagram",
          "Use Case Diagram",
          "Include vs Extend",
          "Sequence Diagram",
          "Activity Diagram",
          "State Diagram",
          "Component Diagram",
          "Deployment Diagram",
        ],
        definition:
          "**UML (Unified Modeling Language)** (standardized by **OMG**, current line **UML 2.5**, created by the *Three Amigos*: Booch, Rumbaugh & Jacobson) is a language-independent visual notation for specifying, visualizing, constructing, and documenting object-oriented software systems. UML 2.5 defines **14 diagrams** split cleanly into **7 Structural (Static)** diagrams and **7 Behavioral (Dynamic)** diagrams.",
        whyItExists:
          "Prose specifications hide structural dependencies, message timing, concurrency, and failure states. UML provides an industry-standard blueprint understood identically by architects, developers, QA engineers, and banking auditors—whether the implementation uses Java, C++, Python, or C#.",
        howItWorks:
          "1. **Structural (Static) Diagrams** — model *what exists* in the system (unchanging architecture):\n   - **Class Diagram** *(Most Tested Structural!)*: Shows classes (`Name | Attributes | Methods`), visibility (`+` public, `-` private, `#` protected, `~` package), multiplicity (`1`, `0..1`, `*`, `1..*`), and **6 core relationships**:\n     - *Association* (solid line — \"uses / knows a\", e.g., Student ↔ Course).\n     - *Aggregation* (hollow diamond ◇ on whole — **weak \"has-a\"**; parts **survive** if whole is deleted, e.g., Department ◇── Professor).\n     - *Composition* (filled diamond ◆ on whole — **strong \"has-a\"**; parts **die** with whole, e.g., House ◆── Room, Order ◆── OrderItem).\n     - *Generalization / Inheritance* (solid line + hollow triangle ▷ — **\"is-a\"**, e.g., SavingsAccount ──▷ Account).\n     - *Realization* (dashed line + hollow triangle ⇢▷ — class implements **Interface**).\n     - *Dependency* (dashed arrow `⇢>` — temporary \"uses-a\", e.g., parameter type change affects caller).\n   - **Component Diagram**: Shows physical/logical software **components/modules** (`.jar`, microservices, APIs), provided interfaces (*lollipop* `─○`) and required interfaces (*socket* `─⊂`).\n   - **Deployment Diagram**: Shows **runtime hardware/cloud nodes** (3D cubes: servers, containers, IoT devices), execution environments, communication paths, and deployed artifacts.\n   - *(Also in UML 2.5)*: Object Diagram (runtime snapshot of instances), Package Diagram (namespaces), Composite Structure, Profile Diagram.\n\n2. **Behavioral (Dynamic) Diagrams** — model *what happens over time*:\n   - **Use Case Diagram** *(Top Exam Trap: `<<include>>` vs `<<extend>>`!)*:\n     - Actors (stick figures outside the system boundary box) + Use Cases (ovals inside system boundary).\n     - **`<<include>>` (Mandatory, Arrow: Base ──`<<include>>`──▶ Included)**: Base use case **ALWAYS** executes the included common behavior (like a required subroutine). Example: *Withdraw Cash* ──`<<include>>`──▶ *Authenticate PIN*.\n     - **`<<extend>>` (Optional / Conditional, Arrow: Extension ──`<<extend>>`──▶ Base!)**: Extension runs **ONLY under a specific condition** (extension point). **MEMORIZE ARROW DIRECTION**: arrow points **FROM Extension TO Base**! Example: *Print Receipt* ──`<<extend>>`──▶ *Withdraw Cash* (optional — user may press \"No\").\n     - *Exam Tip*: Mnemonic **\"BASE includes REQUIRED; optional EXTENDS into base\"**!\n   - **Sequence Diagram** *(Interaction)*: Emphasizes **time-ordered message exchange** vertically top-to-bottom along object **lifelines** (dashed vertical lines), with activation bars, synchronous solid arrows (`──▶`), asynchronous open arrows, dashed return arrows, and combined fragments (`alt`, `opt`, `loop`, `par`).\n   - **Activity Diagram**: OO flowchart modeling **business workflows, parallel forks/joins** (thick horizontal/vertical bars!), decision diamonds, merge nodes, and **swimlanes** (assigning activities to roles/departments).\n   - **State Machine (Statechart) Diagram**: Models the **lifecycle states of ONE object** reacting to **events** (`Event [Guard] / Action`), with initial pseudo-state (`●`), final state (`◉`), entry/exit actions (e.g., Order: `Created → Paid → Shipped → Delivered → Cancelled`).\n   - *(Also in UML 2.5)*: Communication Diagram (formerly Collaboration — emphasizes structural links with numbered messages; *semantically equivalent to Sequence*!), Interaction Overview, Timing Diagram.",
        keyDetails: [
          "**Structural vs Behavioral Split**: UML 2.5 = **7 Structural** (Class, Object, Component, Deployment, Package, Composite Structure, Profile) + **7 Behavioral** (Use Case, Activity, State Machine, Sequence, Communication, Interaction Overview, Timing).",
          "**`<<include>>` vs `<<extend>>` Arrow Trap (Huge Exam Favorite!)**: **`<<include>>`** points *Base → Included* (**mandatory**); **`<<extend>>`** points *Extension → Base* (**optional/conditional**)! Reversing the arrow is a classic exam trap!",
          "**Aggregation (◇) vs Composition (◆)**: Hollow diamond ◇ = **weak** ownership (child survives parent deletion: *Team ◇ Professor*); Filled diamond ◆ = **strong** ownership (child destroyed with parent: *Order ◆ LineItem*).",
          "**Sequence vs Communication Diagram**: Both are *Interaction* diagrams and convey the same logic—**Sequence** emphasizes **time ordering**, **Communication** emphasizes **structural object links** (numbered messages).",
          "**State Machine vs Activity Diagram**: **State Machine** tracks *one object's* states across events; **Activity** tracks *workflow control* (including **parallel Fork/Join** bars and **Swimlanes**).",
          "**Component vs Deployment Diagram**: **Component** = software building blocks (APIs, `.jar`, lollipop/socket); **Deployment** = **physical/hardware nodes** (servers, VMs, K8s nodes, 3D boxes).",
          "**Class Visibility Symbols**: `+` public, `-` private, `#` protected, `~` package-private; static members are **underlined**; abstract classes/methods are *italicized*."
        ],
        workedExample: {
          title: "Designing an ATM Cash Withdrawal System in UML",
          scenario:
            "Classify every modeling requirement to its exact UML diagram & arrow direction:\n\n  1. **User checks balance, withdraws cash (always needs PIN auth; optionally prints receipt)**:\n     • **Use Case Diagram**:\n       - `Withdraw Cash` ──`<<include>>`──▶ `Authenticate PIN` *(mandatory; arrow Base → Included)*\n       - `Print Receipt` ──`<<extend>>`──▶ `Withdraw Cash` *(optional; arrow Extension → Base!)*\n\n  2. **Account class owns TransactionLog items that cannot exist without the Account; Bank aggregates Customers who survive account closure**:\n     • **Class Diagram**:\n       - `Account ◆──── TransactionLog` (**Composition**, filled diamond on `Account`)\n       - `Bank ◇──── Customer` (**Aggregation**, hollow diamond on `Bank`)\n       - `SavingsAccount ────▷ Account` (**Generalization**, hollow triangle)\n\n  3. **Exact millisecond sequence of PIN verify → debit → dispense cash → timeout rollback**:\n     • **Sequence Diagram** (lifelines: `Customer`, `ATM_UI`, `Switch`, `CoreDB` with `alt [balance >= amt] ... else ...`).\n\n  4. **Production bank servers, HSM security appliance, and ATM kiosk connected via TLS**:\n     • **Deployment Diagram** (3D hardware nodes + `<<TLS 1.3>>` communication path).",
          expectedOutcome:
            "Every concern lands in the exact UML diagram engineered for it—zero confusion between logical software components vs hardware deployment, or mandatory `<<include>>` vs optional `<<extend>>`."
        },
        visual: {
          title: "UML 2.5 Taxonomy Tree (Structural vs Behavioral)",
          caption:
            "Complete exam-ready classification of UML diagrams separating static architecture (left) from dynamic behavior (right).",
          spec: {
            kind: "tree",
            viewBoxWidth: 760,
            viewBoxHeight: 270,
            nodes: [
              { id: "root", x: 380, y: 34, label: "UML 2.5", sub: "14 Diagrams", highlight: "accent" },
              { id: "struct", x: 190, y: 112, label: "Structural (7)", sub: "Static / What exists", highlight: "success" },
              { id: "behav", x: 570, y: 112, label: "Behavioral (7)", sub: "Dynamic / What happens", highlight: "warn" },
              { id: "class", x: 65, y: 210, label: "Class / Obj", sub: "◆ ◇ ▷" },
              { id: "comp", x: 190, y: 210, label: "Component", sub: "APIs / .jar" },
              { id: "depl", x: 315, y: 210, label: "Deployment", sub: "HW Nodes" },
              { id: "uc", x: 445, y: 210, label: "Use Case", sub: "inc / ext" },
              { id: "act", x: 570, y: 210, label: "Activity/State", sub: "Fork/Events" },
              { id: "int", x: 695, y: 210, label: "Interaction", sub: "Seq / Comm" },
            ],
            edges: [
              { from: "root", to: "struct", highlight: true },
              { from: "root", to: "behav", highlight: true },
              { from: "struct", to: "class" },
              { from: "struct", to: "comp" },
              { from: "struct", to: "depl" },
              { from: "behav", to: "uc" },
              { from: "behav", to: "act" },
              { from: "behav", to: "int" },
            ],
          },
          components: [
            { label: "Structural (Static)", desc: "Class, Object, Component, Deployment, Package, Composite Structure, Profile." },
            { label: "Behavioral (Dynamic)", desc: "Use Case, Activity, State Machine + 4 Interaction diagrams (Sequence, Communication, Timing, Overview)." },
            { label: "Class Relationships", desc: "Composition (◆ strong), Aggregation (◇ weak), Generalization (▷ is-a), Realization (⇢▷ interface)." },
            { label: "Interaction Subtype", desc: "Sequence focuses on time ordering; Communication focuses on structural message links." },
          ],
          walkthroughSteps: [
            "First ask in any MCQ: is the diagram showing *static structure* (left branch, green) or *runtime behavior* (right branch, amber)?",
            "On the Structural branch: Class = OOP types, Component = software modules/APIs, Deployment = physical/cloud nodes.",
            "On the Behavioral branch: Use Case = actor goals, Activity = parallel workflow + swimlanes, State Machine = one object's state lifecycle.",
            "Under Interaction: Sequence shows time top-to-bottom; Communication shows numbered messages over linked objects.",
          ],
        },
        extraVisuals: [
          {
            title: "UML Sequence Diagram: ATM Withdrawal Flow",
            caption: "Time flows vertically top-to-bottom across 4 lifelines showing synchronous calls and return messages.",
            spec: {
              kind: "sequence",
              actors: ["Customer", "ATM UI", "Bank Server", "Core DB"],
              messages: [
                { step: 1, from: 0, to: 1, label: "insertCard(), enterPIN()", tone: "accent" },
                { step: 2, from: 1, to: 2, label: "verifyPIN(card, pin)", tone: "neutral" },
                { step: 3, from: 2, to: 3, label: "debit(acct, amt) [balance >= amt]", tone: "warn" },
                { step: 4, from: 3, to: 2, label: "txCommitted(txId)", tone: "success" },
                { step: 5, from: 2, to: 1, label: "authorizeDispense()", tone: "success" },
                { step: 6, from: 1, to: 0, label: "dispenseCash() + optionalReceipt", tone: "accent" },
              ],
            },
            components: [
              { label: "Lifelines", desc: "Vertical lanes represent participating objects over time." },
              { label: "Guard `[balance >= amt]`", desc: "Condition controlling whether debit succeeds (inside `alt` fragment in full UML)." },
            ],
            walkthroughSteps: [
              "Messages flow chronologically from Step 1 (top) to Step 6 (bottom).",
              "Bank Server mediates security—ATM UI never accesses Core DB directly.",
            ],
          },
        ],
        comparisonTable: {
          title: "UML Class Diagram Relationships & Use Case Stereotypes",
          headers: ["Notation / Stereotype", "Meaning", "Arrow / Symbol", "Classic Example"],
          rows: [
            ["Association", "General link (knows-a)", "Solid line `──────`", "Student ── Course"],
            ["Aggregation", "Weak whole-part (part survives)", "Hollow diamond `◇──` on whole", "Department ◇── Professor"],
            ["Composition", "Strong whole-part (part dies)", "Filled diamond `◆──` on whole", "Order ◆── OrderItem"],
            ["Generalization", "Inheritance (is-a)", "Solid line + hollow triangle `──▷`", "SavingAcct ──▷ Account"],
            ["Realization", "Implements interface", "Dashed line + hollow triangle `⇢▷`", "Razorpay ⇢▷ PaymentGateway"],
            ["Dependency", "Temporary usage (uses-a)", "Dashed arrow `⇢>`", "ReportService ⇢> PDFWriter"],
            ["`<<include>>`", "Mandatory shared sub-use-case", "Dashed: Base `⇢>` Included", "Withdraw `<<include>>` Auth PIN"],
            ["`<<extend>>`", "Optional conditional extension", "Dashed: Extension `⇢>` Base", "Print Receipt `<<extend>>` Withdraw"],
          ],
        },
        examples: [
          {
            title: "Java Mapping of Composition (◆) vs Aggregation (◇)",
            description: "Code-level lifecycle difference proving why OrderItem dies with Order (Composition) while Professor outlives Department (Aggregation).",
            language: "java",
            code:
              "import java.util.*;\n" +
              "class Professor { final String name; Professor(String n) { name = n; } }\n" +
              "class LineItem { final String sku; LineItem(String s) { sku = s; } }\n\n" +
              "class Department {\n" +
              "    // Aggregation: Professor created OUTSIDE and passed in\n" +
              "    final List<Professor> faculty;\n" +
              "    Department(List<Professor> f) { this.faculty = f; }\n" +
              "}\n" +
              "class Order {\n" +
              "    // Composition: LineItem created & owned EXCLUSIVELY inside Order\n" +
              "    private final List<LineItem> items = new ArrayList<>();\n" +
              "    void addItem(String sku) { items.add(new LineItem(sku)); }\n" +
              "    int count() { return items.size(); }\n" +
              "}\n" +
              "public class UmlDemo {\n" +
              "    public static void main(String[] args) {\n" +
              "        Professor p = new Professor(\"Dr. Rao\");\n" +
              "        Department d = new Department(List.of(p));\n" +
              "        d = null; // Department deleted, p still lives!\n" +
              "        Order o = new Order(); o.addItem(\"ISIN-01\");\n" +
              "        System.out.println(\"Professor alive: \" + p.name + \" | Order items: \" + o.count());\n" +
              "    }\n" +
              "}",
            output: "Professor alive: Dr. Rao | Order items: 1",
          },
        ],
        prosCons: {
          advantages: [
            "Language-independent OMG standard understood across analysts, developers, QA, and auditors.",
            "Separates structural blueprints from dynamic timing/state behavior cleanly.",
            "Directly supports Model-Driven Architecture (MDA) and automated code/doc generation.",
          ],
          disadvantages: [
            "Over-diagramming every tiny helper class leads to \"Big Design Up Front\" waste and stale diagrams.",
            "Requires tool discipline to keep UML synced with evolving Agile codebases.",
          ],
          useCases: [
            "Use Case + Activity: Stakeholder requirements sign-off and business-process discovery.",
            "Class + Sequence: Designing complex OOP APIs, payment flows, and concurrency protocols.",
            "State Machine: Order lifecycles, ATM sessions, TCP connection states, workflow approvals.",
            "Component + Deployment: Cloud architecture docs, SOC/regulatory network-topology reviews.",
          ],
        },
        examPoints: [
          "**`<<include>>` vs `<<extend>>` Arrow Direction**: Base `⇢>` Included (**mandatory**); Extension `⇢>` Base (**optional**). One of the single most repeated SE MCQs!",
          "**Composition (◆) vs Aggregation (◇)**: Diamond ALWAYS sits on the **WHOLE** side; **Filled ◆** = strong death-coupling (`House ◆ Room`), **Hollow ◇** = weak (`Dept ◇ Prof`).",
          "**Static vs Dynamic**: Class, Component, Deployment, Object = **Structural (Static)**. Use Case, Sequence, Communication, Activity, State = **Behavioral (Dynamic)**.",
          "**Sequence vs Communication**: Sequence highlights **time sequence**; Communication highlights **object links / topology**.",
          "**Activity Diagram Extras**: **Fork/Join bars** depict parallel concurrent execution; **Swimlanes** partition responsibility across actors/departments.",
          "**Deployment Diagram**: Only diagram specifically showing **physical/hardware nodes** and runtime artifact placement.",
        ],
        relatedConceptIds: ["se-requirements", "se-design-cohesion-coupling", "se-testing-levels"],
        quickRevision: [
          {
            id: "se-uml-q1",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Use Case Diagrams",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In a UML Use Case diagram for an ATM system, withdrawing cash ALWAYS requires PIN verification, while printing a paper receipt is OPTIONAL. How must the two dashed arrows be drawn?",
            options: [
              "Withdraw Cash --«extend»--> Verify PIN; Withdraw Cash --«include»--> Print Receipt",
              "Withdraw Cash --«include»--> Verify PIN; Print Receipt --«extend»--> Withdraw Cash",
              "Verify PIN --«include»--> Withdraw Cash; Withdraw Cash --«extend»--> Print Receipt",
              "Verify PIN --«extend»--> Withdraw Cash; Print Receipt --«include»--> Withdraw Cash",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "This swaps mandatory (`<<include>>`) with optional (`<<extend>>`).",
              "Correct! `<<include>>` points *from Base to mandatory sub-use-case* (Withdraw → Verify PIN), while `<<extend>>` points *from optional Extension back to Base* (Print Receipt → Withdraw).",
              "The `<<include>>` arrow is reversed (Verify PIN doesn't require Withdraw Cash!), and `<<extend>>` is reversed.",
              "Both stereotypes and directions are wrong.",
            ],
            answer: "Withdraw Cash --«include»--> Verify PIN; Print Receipt --«extend»--> Withdraw Cash",
            explanation:
              "Memorize: **Base includes Required (Base → Req)**; **Optional extends Base (Opt → Base)**.",
          },
          {
            id: "se-uml-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "UML Classification",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which of the following is a **Structural (Static)** UML diagram rather than a Behavioral diagram?",
            options: [
              "Sequence Diagram",
              "Activity Diagram",
              "State Machine Diagram",
              "Deployment Diagram",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Sequence Diagram is a Behavioral (Interaction) diagram showing time-ordered messages.",
              "Activity Diagram is a Behavioral diagram modeling workflows and parallel forks.",
              "State Machine Diagram is a Behavioral diagram tracking an object's state transitions.",
              "Correct! Deployment Diagram is a Structural (Static) diagram depicting hardware/cloud nodes and deployed software artifacts.",
            ],
            answer: "Deployment Diagram",
            explanation:
              "Key Structural diagrams: Class, Object, Component, Deployment, Package, Composite Structure, Profile.",
          },
          {
            id: "se-uml-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Class Diagram",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In a UML Class diagram, deleting a `University` object does NOT delete its `Professor` objects, whereas deleting an `Invoice` object automatically deletes all its `InvoiceLine` objects. Which symbols belong on `University` and `Invoice` respectively?",
            options: [
              "Filled diamond (◆) on University; Hollow diamond (◇) on Invoice",
              "Hollow diamond (◇) on University; Filled diamond (◆) on Invoice",
              "Dashed arrow on University; Solid triangle on Invoice",
              "Hollow triangle (▷) on University; Filled circle on Invoice",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Reversed! Filled diamond ◆ means strong ownership (lifetime dependency), which fits Invoice–InvoiceLine, not University–Professor.",
              "Correct! Weak ownership (**Aggregation**, part survives) uses a hollow diamond ◇ on `University`; strong ownership (**Composition**, part dies with whole) uses a filled diamond ◆ on `Invoice`.",
              "Dashed arrow denotes Dependency; triangle denotes Generalization/Realization.",
              "Hollow triangle denotes Inheritance (is-a), not whole-part ownership.",
            ],
            answer: "Hollow diamond (◇) on University; Filled diamond (◆) on Invoice",
            explanation:
              "Always place the diamond on the **WHOLE** class: Hollow ◇ = Aggregation (independent lifetime), Filled ◆ = Composition (bound lifetime).",
          },
          {
            id: "se-uml-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Interaction Diagrams",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which pair of UML diagrams are semantically equivalent Interaction diagrams where one emphasizes **chronological time order** of messages and the other emphasizes **structural links** between objects?",
            options: [
              "Class Diagram and Object Diagram",
              "Component Diagram and Deployment Diagram",
              "Sequence Diagram and Communication Diagram",
              "Use Case Diagram and Activity Diagram",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Both are static structural diagrams (type vs instance snapshot), not Interaction diagrams.",
              "Component vs Deployment contrast software artifacts vs physical nodes.",
              "Correct! Sequence (time-ordered lifelines) and Communication (numbered messages over link topology) are semantically isomorphic Interaction diagrams.",
              "Use Case lists actor goals while Activity models step-by-step control flow.",
            ],
            answer: "Sequence Diagram and Communication Diagram",
            explanation:
              "UML tools can automatically convert a Sequence Diagram into a Communication (formerly Collaboration) Diagram and vice versa.",
          },
          {
            id: "se-uml-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Activity & State Diagrams",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which UML diagram is BEST suited to model concurrent parallel execution paths (using Fork and Join synchronization bars) along with departmental **swimlanes**?",
            options: [
              "Activity Diagram",
              "Use Case Diagram",
              "Package Diagram",
              "Class Diagram",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Activity Diagrams natively support **Fork/Join bars** for concurrency and **Swimlanes** to assign actions to specific roles/departments.",
              "Use Case Diagrams show high-level actor goals without workflow concurrency bars.",
              "Package Diagrams group namespaces/classes statically.",
              "Class Diagrams depict static OOP structures, not concurrent business workflows.",
            ],
            answer: "Activity Diagram",
            explanation:
              "Activity Diagram = OO flowchart upgraded with **parallelism (Fork/Join)** and **ownership partitions (Swimlanes)**.",
          },
        ],
      },
    ],
  },

  // ============================================================================
  // MODULE 3: SOFTWARE TESTING & VERIFICATION (2 concepts)
  // ============================================================================
  {
    id: "se-t-test",
    title: "3. Testing Levels, Black-Box & White-Box Testing",
    moduleId: "se-mod-test",
    moduleTitle: "Module 3 · Software Testing & Verification",
    summary:
      "Verification vs Validation, full testing pyramid (Unit, Integration strategies with Stubs vs Drivers, System, Acceptance Alpha/Beta, Regression), Black-Box design techniques (BVA, Equivalence Partitioning, Decision Table, State Transition), and White-Box structural testing with Cyclomatic Complexity numericals.",
    concepts: [
      // ------------------------------------------------------------------------
      // 7. VERIFICATION vs VALIDATION & TESTING LEVELS
      // ------------------------------------------------------------------------
      {
        id: "se-testing-levels",
        title: "Verification vs Validation & Testing Levels (Stubs, Drivers, Alpha/Beta, Regression)",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Software Testing & Verification",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Verification vs Validation",
          "Unit Testing",
          "Integration Testing",
          "Stubs vs Drivers",
          "System Testing",
          "Acceptance Testing",
          "Alpha Beta",
          "Regression Testing",
        ],
        definition:
          "**Software Testing** is the disciplined execution and review process aimed at finding defects and proving software satisfies its specification and user needs—remember Dijkstra's famous law: **\"Testing shows the presence, NOT the absence, of bugs.\"** Testing progresses across four formal levels (**Unit → Integration → System → Acceptance**) plus ongoing **Regression Testing**, anchored by Barry Boehm's distinction between **Verification** (*static/spec conformance*) and **Validation** (*dynamic/user fitness*).",
        whyItExists:
          "Testing only at the end as one giant executable leaves engineers unable to tell whether a crash comes from a faulty algorithm, a mismatched API contract, a race condition under load, or a misunderstood requirement. Layered testing isolates defect classes cheaply—catching arithmetic bugs in milliseconds (Unit), contract mismatches before deployment (Integration), SLA limits under load (System), and business misfits before public launch (Acceptance).",
        howItWorks:
          "1. **Verification vs Validation (Boehm's Golden Questions — Memorize!)**:\n   - **Verification**: *\"Are we building the **product RIGHT**?\"* — Process/specification check; typically **static** (reviews, walkthroughs, inspections, static analysis; **no code execution required**!). Prevents defects.\n   - **Validation**: *\"Are we building the **RIGHT product**?\"* — Actual product behavior check against real user expectations; typically **dynamic** (**executes code** during Unit/Integration/System/Acceptance testing). Detects defects.\n   - **QA vs QC**: **QA** (Quality Assurance) is *process-oriented & proactive* (aligned with Verification); **QC** (Quality Control) is *product-oriented & reactive* (aligned with Validation/Testing).\n\n2. **The 4 Formal Testing Levels**:\n   - **Level 1 — Unit Testing**: Tests the smallest testable unit (function, method, class) **in isolation**, usually by **Developers** (White-Box). Uses mocks/fakes, JUnit/pytest. Fastest & cheapest!\n   - **Level 2 — Integration Testing**: Combines modules to expose **interface, parameter, format, protocol, and data-loss defects**. Four classic strategies:\n     - **Big Bang Integration**: Combines *all* modules at once at the end. High risk, hard fault localization; `N` modules have up to `N(N−1)/2` interacting interfaces.\n     - **Top-Down Integration**: Starts from top-level **control/main module** and moves downward (BFS/DFS). Missing *lower-level* modules are temporarily replaced by **STUBS** (*called* dummy functions returning hardcoded/simulated output!).\n     - **Bottom-Up Integration**: Starts from lowest-level **leaf/utility modules** and moves upward. Missing *upper-level* calling modules are replaced by **DRIVERS** (*calling* test harnesses that invoke the unit with sample inputs and print results!).\n     - **Sandwich (Hybrid) Integration**: Runs **Top-Down** from the top layer (using Stubs) AND **Bottom-Up** from the bottom layer (using Drivers) converging on a **target middle layer**! Balances early UI visibility with early utility verification.\n     *(Classic Exam Mnemonic: **T**op-**D**own uses **S**tubs [TD → S, think \"calling down to a **S**hort **S**tub\"]; **B**ottom-**U**p uses **D**rivers [BU → D, think \"**D**river **D**rives/calls the lower module\"!])*\n   - **Level 3 — System Testing**: Tests the **fully integrated end-to-end system** against the SRS (both FR & NFR) in a staging environment mirroring production. Includes Functional, **Performance/Load** (expected peak), **Stress** (beyond capacity to check graceful degradation), **Security**, **Recovery/Failover**, **Volume**, and **Usability** testing.\n   - **Level 4 — Acceptance Testing (UAT)**: Final validation against real business workflows before go-live. Two famous variants:\n     - **Alpha Testing**: Performed at the **developer's site** (controlled environment) by representative end users / internal QA *while developers watch and log bugs*.\n     - **Beta Testing**: Performed at **real customers' sites** (uncontrolled real-world environment) **without developers present**; catches obscure OS/network/usage combinations.\n\n3. **Regression Testing, Smoke Testing & Sanity Testing**:\n   - **Regression Testing**: Re-running previously passed test cases **after any bug fix, patch, enhancement, or dependency upgrade** to verify existing features did NOT break (*unintended side-effects*). Automated CI/CD suites make regression economically viable.\n   - **Smoke Testing** (*\"Build Verification Test\"*): Shallow, **wide** quick check on a *new build* to ensure core paths don't crash immediately (*origin: powering on hardware to see if smoke comes out!*). Decides whether build is stable enough for full QA.\n   - **Sanity Testing**: Shallow, **narrow/deep** check after a *minor bug fix or patch* verifying only the specific changed area works properly before deeper regression.",
        keyDetails: [
          "**Verification vs Validation**: Verification = *building the product **right*** (static, reviews/inspections); Validation = *building the **right** product* (dynamic, executes code).",
          "**Stub vs Driver (Most Repeated Testing Trap!)**: **Stub** = *called* fake subordinate used in **Top-Down** integration; **Driver** = *calling* test harness used in **Bottom-Up** integration. **Sandwich** uses *both*!",
          "**Alpha vs Beta Testing**: **Alpha** = developer's site, controlled, devs present; **Beta** = customer's site, uncontrolled real world, devs *absent*.",
          "**Smoke vs Sanity vs Regression**: **Smoke** = wide check on *new unstable build*; **Sanity** = narrow check on *specific bug fix*; **Regression** = re-run *existing suite* to prove old features didn't break!",
          "**Error → Fault (Defect/Bug) → Failure**: **Error** = human mistake in coding/thinking; **Fault/Bug** = static flaw stored in code; **Failure** = observable wrong runtime behavior when fault executes.",
          "**Testing Exhaustiveness Law**: Complete/exhaustive testing is **impossible** for non-trivial programs (infinite input/path space); testing reduces risk—it never proves zero bugs.",
          "**Pesticide Paradox**: Running the exact same unchanged tests forever stops catching *new* defects—test suites must be periodically refreshed and expanded."
        ],
        workedExample: {
          title: "Stubs vs Drivers in a 4-Module Banking Transfer System",
          scenario:
            "Module call hierarchy: `MainUI` calls `TransferSvc`; `TransferSvc` calls `BalanceDB` and `OtpGateway`.\n\n• **If integrating TOP-DOWN (starting from `MainUI`)**:\n  - Step 1: Test `MainUI` alone. `TransferSvc` isn't ready → replace it with a **STUB** `stubTransferSvc()` returning `\"SUCCESS_MOCK\"`.\n  - Step 2: Integrate real `TransferSvc`. `BalanceDB` and `OtpGateway` aren't ready → replace both with **STUBS** (e.g., `stubOtpVerify()` always returns `true`).\n  - *Benefit*: Early demo of UI flow to stakeholders!\n\n• **If integrating BOTTOM-UP (starting from `BalanceDB` & `OtpGateway`)**:\n  - Step 1: Test `BalanceDB` & `OtpGateway` first. `TransferSvc` isn't ready → write a **DRIVER** `driverTestDebit()` that invokes `BalanceDB.debit(acct, 500)` and asserts balance drops by 500.\n  - *Benefit*: Critical ledger math is battle-tested first!\n\n• **Big Bang Interface Explosion Check**:\n  For `N = 6` modules integrated simultaneously, pairwise interactions reach `N(N−1)/2 = 6 × 5 ÷ 2 =` **15 interfaces**—if a crash occurs, diagnosing which interface failed is painfully slow.",
          expectedOutcome:
            "Top-Down substitutes *missing lower callees* with **Stubs**; Bottom-Up substitutes *missing upper callers* with **Drivers**; Sandwich uses Stubs above and Drivers below."
        },
        visual: {
          title: "Software Testing Levels & Regression Feedback Loop",
          caption:
            "Defects travel cheapest when caught on the left (Unit/Integration); Regression protects every level whenever code changes.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "unit",
                title: "1. Unit Test",
                subtitle: "Developers · White-Box",
                items: ["Single function/class", "Mocks / isolation", "Cheapest & fastest"],
                tone: "success",
              },
              {
                id: "integ",
                title: "2. Integration",
                subtitle: "Interfaces & APIs",
                items: ["Top-Down (Stubs)", "Bottom-Up (Drivers)", "Sandwich / Big Bang"],
                tone: "accent",
              },
              {
                id: "sys",
                title: "3. System Test",
                subtitle: "QA · Black-Box + NFR",
                items: ["End-to-end SRS", "Load / Stress / Sec", "Staging = Prod clone"],
                tone: "warn",
              },
              {
                id: "acc",
                title: "4. Acceptance",
                subtitle: "Business / Real Users",
                items: ["UAT sign-off", "Alpha (dev site)", "Beta (user site)"],
                tone: "error",
              },
            ],
            links: [
              { from: "unit", to: "integ", label: "Combine" },
              { from: "integ", to: "sys", label: "Full app" },
              { from: "sys", to: "acc", label: "Release cand." },
            ],
          },
          components: [
            { label: "Unit Testing", desc: "Verifies individual functions against LLD; high volume, sub-second execution." },
            { label: "Integration Testing", desc: "Checks module boundaries using Stubs (Top-Down) or Drivers (Bottom-Up)." },
            { label: "System Testing", desc: "Validates complete product against FR and NFR (Load, Stress, Security)." },
            { label: "Acceptance Testing", desc: "Confirms fitness for business use (Alpha in-house, Beta at customer sites)." },
          ],
          walkthroughSteps: [
            "Start at Unit Testing (left): test individual functions/classes in isolation immediately as code is written.",
            "Move to Integration: catch parameter mismatch, null/encoding, and protocol bugs—use Stubs when lower modules are missing, Drivers when upper callers are missing.",
            "Execute System Testing: run the full application against both functional SRS cases and NFR limits (load, stress, security, recovery).",
            "Finish with Acceptance Testing (Alpha/Beta), and trigger **Regression Testing** across prior levels after *every* bug fix or release change.",
          ],
        },
        extraVisuals: [
          {
            title: "Integration Strategy Visual: Top-Down (Stubs) vs Bottom-Up (Drivers)",
            caption: "Dash-linked fake nodes replace unbuilt lower modules (Stubs) or missing upper callers (Drivers).",
            spec: {
              kind: "tree",
              viewBoxWidth: 740,
              viewBoxHeight: 230,
              nodes: [
                { id: "td-top", x: 185, y: 40, label: "MainUI", sub: "Real (Built 1st)", highlight: "success" },
                { id: "td-l", x: 95, y: 155, label: "Stub: Auth", sub: "Dummy Callee", highlight: "warn" },
                { id: "td-r", x: 275, y: 155, label: "Stub: DB", sub: "Dummy Callee", highlight: "warn" },
                { id: "bu-top", x: 555, y: 40, label: "Test Driver", sub: "Dummy Caller", highlight: "accent" },
                { id: "bu-l", x: 465, y: 155, label: "Real: Auth", sub: "Built 1st", highlight: "success" },
                { id: "bu-r", x: 645, y: 155, label: "Real: DB", sub: "Built 1st", highlight: "success" },
              ],
              edges: [
                { from: "td-top", to: "td-l", label: "calls", dashed: true },
                { from: "td-top", to: "td-r", label: "calls", dashed: true },
                { from: "bu-top", to: "bu-l", label: "drives", dashed: true },
                { from: "bu-top", to: "bu-r", label: "drives", dashed: true },
              ],
            },
            components: [
              { label: "Top-Down + Stubs", desc: "Real top module calls dummy lower Stubs returning canned responses." },
              { label: "Bottom-Up + Drivers", desc: "Temporary test Driver invokes real lower modules and prints/asserts outputs." },
            ],
            walkthroughSteps: [
              "Left subtree (Top-Down): `MainUI` is ready early, so fake Stubs stand in for `Auth` and `DB`.",
              "Right subtree (Bottom-Up): `Auth` and `DB` are ready early, so a fake Driver triggers them from above.",
            ],
          },
        ],
        comparisonTable: {
          title: "Key Confusing Testing Pairs (High-Yield Exam Matrix)",
          headers: ["Comparison", "Option A", "Option B"],
          rows: [
            ["Verification vs Validation", "Static; \"Building product RIGHT?\" (Reviews, Walkthroughs)", "Dynamic; \"Building the RIGHT product?\" (Executes code)"],
            ["Stub vs Driver", "Stub = *called* dummy lower module (**Top-Down**)", "Driver = *calling* dummy upper harness (**Bottom-Up**)"],
            ["Alpha vs Beta Testing", "Alpha = developer site, controlled, devs present", "Beta = user site, real-world uncontrolled, devs absent"],
            ["Load vs Stress Testing", "Load = behavior at *expected peak* traffic", "Stress = pushes *beyond max capacity* to break/recover"],
            ["Smoke vs Sanity Testing", "Smoke = *wide, shallow* health check of new build", "Sanity = *narrow* check of one fixed bug/change"],
            ["Regression vs Retesting", "Regression = check *unchanged* features still pass", "Retesting = re-run the *failed test* verifying its bug fix"],
          ],
        },
        examples: [
          {
            title: "Python Unit Test Using Stub (Called Fake) vs Driver (Caller Harness)",
            description: "Minimal runnable demonstration showing the exact structural role of a Stub vs a Driver in testing `process_withdrawal()`.",
            language: "python",
            code:
              "# Target module: checks balance via callee, executes withdrawal\n" +
              "def process_withdrawal(acct_id, amount, get_balance_fn):\n" +
              "    bal = get_balance_fn(acct_id)\n" +
              "    if amount <= 0 or amount > bal:\n" +
              "        return 'DECLINED'\n" +
              "    return f'APPROVED:{bal - amount}'\n\n" +
              "# STUB (Top-Down): replaces unbuilt lower BalanceDB callee\n" +
              "def stub_balance_db(acct_id):\n" +
              "    return 1000\n\n" +
              "# DRIVER (Bottom-Up): invokes module with inputs & asserts outputs\n" +
              "def driver_test_withdrawal():\n" +
              "    print('T1:', process_withdrawal('A1', 400, stub_balance_db))\n" +
              "    print('T2:', process_withdrawal('A1', 1500, stub_balance_db))\n\n" +
              "driver_test_withdrawal()",
            output:
              "T1: APPROVED:600\n" +
              "T2: DECLINED",
          },
        ],
        prosCons: {
          advantages: [
            "Layered testing pinpoints defect origin rapidly (logic vs interface vs environment vs requirement).",
            "Automated Unit + Regression tests in CI/CD allow safe daily deployments.",
            "Top-Down gives early stakeholder UI demos; Bottom-Up verifies core infrastructure early.",
            "Beta testing exposes real-world device, ISP, and human behaviors labs miss.",
          ],
          disadvantages: [
            "Writing and maintaining Stubs/Drivers adds scaffolding overhead.",
            "Big Bang integration hides interface bugs until the final week, causing unpredictable slips.",
            "Full manual regression suites grow exponentially slow unless automated and prioritized.",
          ],
          useCases: [
            "Financial clearing releases: automated Unit + Integration + full Regression before every market patch.",
            "Consumer mobile banking apps: internal Alpha testing, then staged Beta rollout to 5% of users.",
          ],
        },
        examPoints: [
          "**Boehm's Pair**: **Verification** = \"Building the product *right*\" (static); **Validation** = \"Building the *right* product\" (dynamic).",
          "**Stub vs Driver**: **Top-Down → Stubs** (dummy *called* modules); **Bottom-Up → Drivers** (dummy *calling* modules); **Sandwich → Both**!",
          "**Alpha vs Beta**: **Alpha** = at developer's site (controlled); **Beta** = at customer's site (real world, no devs).",
          "**Retesting vs Regression**: *Retesting* checks the **fixed bug**; *Regression* checks **previously working features** weren't broken by the fix!",
          "**Error → Fault → Failure**: Human *Error* creates a code *Fault/Bug*, which triggers an observable *Failure* at runtime.",
          "**Dijkstra's Law**: Testing proves the **presence** of defects, *never* their complete absence.",
        ],
        relatedConceptIds: ["se-sdlc-classic", "se-black-white-box", "se-maintenance-quality"],
        quickRevision: [
          {
            id: "se-tlvl-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Stubs vs Drivers",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "During **Bottom-Up** integration testing, temporary dummy software components written specifically to **call** the lower-level module under test and pass it test data are known as:",
            options: ["Stubs", "Drivers", "Walkthroughs", "Oracles"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Stubs are dummy *called* (lower-level) modules used in **Top-Down** integration, NOT Bottom-Up.",
              "Correct! Drivers act as temporary *calling* harnesses above lower-level modules in **Bottom-Up** integration.",
              "Walkthroughs are peer review meetings (Verification), not integration harnesses.",
              "A test oracle determines the *expected correct output* for a given test input, not the calling harness.",
            ],
            answer: "Drivers",
            explanation:
              "Top-Down needs **Stubs** (below); Bottom-Up needs **Drivers** (above); Sandwich uses both.",
          },
          {
            id: "se-tlvl-q2",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Verification vs Validation",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which activity is an example of **Verification** rather than **Validation**?",
            options: [
              "Running a Selenium end-to-end checkout test on staging",
              "Conducting a formal peer code inspection of the design/SRS without executing code",
              "Beta testing a mobile banking app with 500 live customers",
              "Measuring p99 latency using JMeter load scripts",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Executing checkout tests dynamically validates the running product.",
              "Correct! Formal inspections, walkthroughs, and static reviews examine artifacts *without running code* to check \"Are we building the product right?\" — pure Verification.",
              "Beta testing is dynamic external Validation by end users.",
              "JMeter load execution dynamically validates runtime performance NFRs.",
            ],
            answer: "Conducting a formal peer code inspection of the design/SRS without executing code",
            explanation:
              "Verification = static artifact checking (reviews/inspections). Validation = dynamic code execution (tests).",
          },
          {
            id: "se-tlvl-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Regression Testing",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "After a developer patches a bug in the NEFT fee-calculation module, QA re-runs the entire suite of existing RTGS, IMPS, and statement-generation test cases to confirm nothing else broke. What type of testing is this?",
            options: [
              "Regression Testing",
              "Alpha Testing",
              "Mutation Testing",
              "Stress Testing",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Re-executing existing passing tests after a change to detect unintended side effects is **Regression Testing**.",
              "Alpha Testing is in-house acceptance testing by end users prior to release.",
              "Mutation Testing injects artificial tiny bugs (mutants) into code to measure the quality of the *test suite itself*.",
              "Stress Testing pushes system resources beyond normal peak capacity.",
            ],
            answer: "Regression Testing",
            explanation:
              "Re-running *unchanged existing tests* after code modifications to guard against side-effect bugs = Regression Testing (whereas checking the patched NEFT fee itself = Retesting).",
          },
          {
            id: "se-tlvl-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Alpha vs Beta Testing",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "How does **Beta Testing** differ from **Alpha Testing**?",
            options: [
              "Beta testing is white-box testing of single functions; Alpha is integration testing.",
              "Beta testing takes place at real customers' environments without developers present; Alpha occurs at the developer's controlled site.",
              "Beta testing requires zero users; Alpha testing is performed only after final public GA release.",
              "Beta testing is static inspection; Alpha testing is automated load testing.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Both Alpha and Beta are **Black-Box Acceptance Testing** variants, not unit or integration testing.",
              "Correct! Alpha runs in-house (controlled, developer site, devs observe); Beta runs externally at customer sites (real-world uncontrolled environment, devs absent).",
              "Beta explicitly relies on real external users *before* general availability (GA).",
              "Neither is static inspection or load testing.",
            ],
            answer: "Beta testing takes place at real customers' environments without developers present; Alpha occurs at the developer's controlled site.",
            explanation:
              "Both Alpha and Beta are forms of Acceptance Testing—Alpha first (internal/controlled), Beta second (external/real-world).",
          },
          {
            id: "se-tlvl-q5",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Integration Testing",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In a worst-case Big-Bang integration of `N = 8` mutually interacting modules, what is the maximum number of pairwise module-to-module interfaces that may need simultaneous debugging?",
            options: ["8", "16", "28", "56"],
            correctOptionIndex: 2,
            optionExplanations: [
              "8 is just the number of modules, ignoring pairwise combinations.",
              "16 = `2N`, undercounting fully connected pairs.",
              "Correct! Pairwise links in an undirected complete graph = `N(N−1)/2 = 8 × 7 ÷ 2 = 28` interfaces!",
              "56 = `N(N−1)` counts directed A→B and B→A separately rather than pairwise undirected interfaces.",
            ],
            answer: "28",
            explanation:
              "Same formula as team communication channels (Brooks's Law): `N(N−1)/2 = 8 × 7 / 2 = 28`. Incremental Top-Down/Bottom-Up avoids facing all 28 at once!",
          },
        ],
      },

      // ------------------------------------------------------------------------
      // 8. BLACK-BOX & WHITE-BOX TESTING + CYCLOMATIC COMPLEXITY
      // ------------------------------------------------------------------------
      {
        id: "se-black-white-box",
        title: "Black-Box & White-Box Testing (BVA, EP, Coverage & Cyclomatic Complexity)",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "Software Testing & Verification",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Black-Box Testing",
          "Boundary Value Analysis",
          "Equivalence Partitioning",
          "Decision Table Testing",
          "State Transition Testing",
          "White-Box Testing",
          "Statement Branch Path Coverage",
          "Cyclomatic Complexity",
        ],
        definition:
          "**Black-Box (Specification-Based / Behavioral) Testing** derives test cases solely from external requirements/inputs/outputs with **zero knowledge of internal source code**, using techniques like **BVA**, **Equivalence Partitioning**, **Decision Tables**, and **State Transitions**. **White-Box (Glass-Box / Structural) Testing** inspects internal source code, control-flow graphs, and logic branches to guarantee structural **Statement, Branch, Path coverage** and measure complexity via McCabe's **Cyclomatic Complexity `V(G)`**.",
        whyItExists:
          "Black-Box excels at catching *missing features, off-by-one requirement errors, and bad UI inputs*, but can completely miss dead code, sneaky hidden backdoors (`if user == 'debug'`), or untested `else` error branches. White-Box catches internal logic defects and unreachable branches, yet cannot detect a *missing* feature that was never coded! **Real quality mandates BOTH.**",
        howItWorks:
          "1. **BLACK-BOX TEST DESIGN TECHNIQUES (Zero Code Visibility)**:\n   - **Equivalence Partitioning (EP)**: Divides the infinite input domain into disjoint **equivalence classes** (valid & invalid) such that any single value inside a class is expected to behave identically—test **1 representative per class** to cut redundancy drastically! Example: Age `18..60` ⇒ 3 classes: `< 18` (invalid), `18..60` (valid), `> 60` (invalid).\n   - **Boundary Value Analysis (BVA)** *(Defects cluster at edges: `<` vs `<=`!)*: For input range `[min, max]` with nominal midpoint `nom`, test the edges:\n     - **Standard BVA (5 values per variable)**: `{min, min+1, nom, max−1, max}` → For **`n` independent variables** (single-fault assumption: vary one at a time while others sit at `nom`), total test cases = **`4n + 1`**!\n     - **Robust BVA (7 values per variable)**: Adds invalid outer bounds `{min−1, max+1}` → **`6n + 1`** test cases!\n     - **Worst-Case BVA** (drops single-fault assumption — full Cartesian product!): **`5^n`** (standard worst-case) and **`7^n`** (robust worst-case)!\n     *(Quick Table: `n = 2` ⇒ `4(2)+1 = 9`, Robust `6(2)+1 = 13`, Worst-case `5² = 25`, Robust worst-case `7² = 49`!)*\n   - **Decision Table Testing**: Directly turns each consolidated column of a **cause-effect / business-rule Decision Table** into 1 test case (ideal when combinations of inputs interact!).\n   - **State Transition Testing**: Models allowed/disallowed state changes (e.g., ATM PIN attempts: `Attempt1 → Attempt2 → Attempt3 → CardLocked`) and tests *both* valid transitions and invalid event sequences.\n   - *(Also Black-Box: Error Guessing, Cause-Effect Graphing, Pairwise Testing.)*\n\n2. **WHITE-BOX (STRUCTURAL) TESTING & COVERAGE HIERARCHY**:\n   - **Statement Coverage (Weakest)**: % of executable statements run at least once.\n     `Statement Coverage = (Executed Statements / Total Executable Statements) × 100%`\n     *Blind Spot*: Can hit **100% statement coverage** while completely skipping the false branch of an `if` with no `else`!\n   - **Branch / Decision Coverage (Stronger)**: Every `if/while/switch` decision evaluates to **BOTH `True` AND `False`** at least once. **100% Branch ⇒ 100% Statement** *(converse is FALSE!)*.\n   - **Condition Coverage (Atomic Boolean)**: Every *individual atomic condition* inside a compound `if (A && B)` takes both `T` and `F` (*surprisingly*, alone it does NOT guarantee Branch coverage! Example: `(T,F)` and `(F,T)` test A and B both T/F, yet `A && B` stays `F` both times!). **Modified Condition/Decision Coverage (MC/DC)** (avionics/safety-critical) fixes that!\n   - **Path Coverage (Strongest)**: Every linearly independent (or all!) execution paths traversed. With loops, *all* paths = infinite; hence **Basis Path Testing** targets exactly `V(G)` linearly independent paths!\n   - **Strict Subsumption Rule**: `Path Coverage ⊃ Branch (Decision) Coverage ⊃ Statement Coverage`.\n\n3. **McCabe's Cyclomatic Complexity `V(G)` — ALL 3 Equivalent Formulas (Guaranteed Exam Numerical!)**:\n   Construct the **Control Flow Graph (CFG)**: **Nodes (`N`)** = basic blocks/statements, **Edges (`E`)** = control transfer arrows, **Connected Components (`P`)** = `1` for a single function/program.\n   - **Formula 1 (Edges & Nodes)**: **`V(G) = E − N + 2P`** (for single module `P = 1`: **`E − N + 2`**)\n   - **Formula 2 (Predicate / Decision Nodes)**: **`V(G) = P_pred + 1`** (count `if`, `while`, `for`, `case` binary decision splits!)\n   - **Formula 3 (Planar Regions)**: **`V(G) = R`** (total bounded inner regions + **1 outer unbounded region**!)\n   - **Meaning of `V(G)`**:\n     1. Gives the **UPPER BOUND** on the number of tests needed for **Branch Coverage** and the **exact size of a Basis Path set** (linearly independent paths!).\n     2. Measures logical complexity / bug risk (McCabe guideline: `1–10` low risk/clean; `11–20` moderate; `21–50` high risk; `> 50` untestable — refactor!).\n   - **Compound Condition Exam Nuance (`if (a && b)`)**:\n     - As a *single CFG diamond*, `if (a && b)` adds `+1`.\n     - Under **short-circuit / atomic predicate splitting** (Pressman / Myers / GATE style when specified), `a && b` splits into **2 binary predicates**, adding **`+2`** (similarly `a || b || c` adds **`+3`**)! Watch the wording of the question carefully!\n\n4. **Grey-Box Testing**: Combines Black-Box execution with *partial* internal knowledge (e.g., DB schema, API docs, session cookies)—common in **security/penetration testing** and API integration tests.",
        keyDetails: [
          "**BVA Formulas (`n` variables)**: Standard = **`4n + 1`**, Robust = **`6n + 1`**, Worst-Case = **`5^n`**, Robust Worst-Case = **`7^n`**. (Always verify single-fault vs worst-case wording!)",
          "**100% Branch ⇒ 100% Statement (NOT vice versa!)**: A simple `if (x > 0) y = 1;` achieves 100% statement coverage with just `x = 5`, while never testing the `False` path (`x = −2`)!",
          "**Cyclomatic Complexity Trio**: **`V(G) = E − N + 2P = P_pred + 1 = R`** (remember to count the **+1 outer unbounded region** in `R`!).",
          "**V(G) Exact Meaning**: Number of **linearly independent paths** in the basis set (also the **upper bound** on tests for Branch Coverage, and **lower bound** on full Path Coverage when loops exist).",
          "**Single Function `P` = 1; Multiple Disconnected Modules**: If a graph has 2 separate subroutines/components, `P = 2`, so **`E − N + 2(2) = E − N + 4`**!",
          "**Sequential Statements Never Change `V(G)`**: Adding 10 assignment statements adds `+10` nodes and `+10` edges, canceling out (`E − N + 2` unchanged!). Pure linear code has **`V(G) = 1`**.",
          "**Condition Coverage ≠ Branch Coverage Trap**: Testing `(A=T,B=F)` and `(A=F,B=T)` gives 100% Condition coverage on `if (A && B)` but **0% True-branch** execution!"
        ],
        workedExample: {
          title: "Complete Worked Numerical: Cyclomatic Complexity V(G) + BVA Case Count",
          scenario:
            "Part A — **Cyclomatic Complexity of `check_margin_alert(balance, threshold, is_vip)`** (shown in CFG visual below):\n  `1: status = 'OK'`\n  `2: if balance < threshold:` *(Predicate #1)*\n  `3:   if is_vip:` *(Predicate #2)*\n  `4:     status = 'WARN'`\n  `5:   else: status = 'CALL'`\n  `6: else: status = 'SAFE'`\n  `7: while balance < 0:` *(Predicate #3)*\n  `8:   balance += 100`\n  `9: return status`\n\n  • Nodes (`N`) = **9** (`{1, 2, 3, 4, 5, 6, 7, 8, 9}`)\n  • Edges (`E`) = **11** (`1→2, 2→3, 2→6, 3→4, 3→5, 4→7, 5→7, 6→7, 7→8, 8→7, 7→9`)\n  • Connected components (`P`) = **1**\n  • **Formula 1**: `V(G) = E − N + 2P = 11 − 9 + 2(1) =` **4**\n  • **Formula 2**: `V(G) = P_pred + 1 = 3 + 1 =` **4**\n  • **Formula 3**: Regions `R` = 3 enclosed + 1 outer = **4**\n  • **4 Basis Paths** (every edge hit, linearly independent):\n    - P1: `1 → 2 → 6 → 7 → 9` (`bal=500, thr=100`)\n    - P2: `1 → 2 → 3 → 4 → 7 → 9` (`bal=50, thr=100, vip=True`)\n    - P3: `1 → 2 → 3 → 5 → 7 → 9` (`bal=50, thr=100, vip=False`)\n    - P4: `1 → 2 → 3 → 5 → 7 → 8 → 7 → 9` (`bal=−50, thr=100, vip=False`)\n\nPart B — **BVA Test Case Count** for an input form with `age ∈ [18, 60]` and `years ∈ [0, 30]` (`n = 2` variables):\n  • Standard BVA (`4n + 1`) = `4(2) + 1 =` **9** cases\n  • Robust BVA (`6n + 1`) = `6(2) + 1 =` **13** cases\n  • Worst-Case BVA (`5^n`) = `5² =` **25** cases\n  • Robust Worst-Case (`7^n`) = `7² =` **49** cases",
          expectedOutcome:
            "All three McCabe formulas verify **`V(G) = 4`** independently, generating 4 basis path test cases achieving 100% branch coverage; BVA yields 9 standard / 13 robust cases for `n = 2`."
        },
        visual: {
          title: "Control Flow Graph (CFG) for check_margin_alert — V(G) = 4",
          caption:
            "N = 9 nodes, E = 11 edges, 3 amber predicate nodes ({2, 3, 7}), P = 1 ⇒ V(G) = 11 − 9 + 2 = 4 linearly independent paths.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 700,
            viewBoxHeight: 330,
            nodes: [
              { id: "1", x: 350, y: 28, label: "1", sub: "status='OK'", highlight: "success" },
              { id: "2", x: 350, y: 84, label: "2", sub: "bal < thr?", highlight: "warn" },
              { id: "3", x: 210, y: 145, label: "3", sub: "is_vip?", highlight: "warn" },
              { id: "6", x: 500, y: 145, label: "6", sub: "'SAFE'" },
              { id: "4", x: 115, y: 205, label: "4", sub: "'WARN'" },
              { id: "5", x: 300, y: 205, label: "5", sub: "'CALL'" },
              { id: "7", x: 350, y: 255, label: "7", sub: "bal < 0?", highlight: "warn" },
              { id: "8", x: 530, y: 255, label: "8", sub: "bal += 100", highlight: "accent" },
              { id: "9", x: 350, y: 310, label: "9", sub: "return", highlight: "success" },
            ],
            edges: [
              { from: "1", to: "2" },
              { from: "2", to: "3", weight: "T", highlight: true },
              { from: "2", to: "6", weight: "F" },
              { from: "3", to: "4", weight: "T", highlight: true },
              { from: "3", to: "5", weight: "F" },
              { from: "4", to: "7" },
              { from: "5", to: "7" },
              { from: "6", to: "7" },
              { from: "7", to: "8", weight: "T", highlight: true },
              { from: "8", to: "7", weight: "loop", dashed: true },
              { from: "7", to: "9", weight: "F" },
            ],
          },
          components: [
            { label: "Amber Nodes {2, 3, 7}", desc: "The 3 binary predicate nodes (2× `if`, 1× `while`): `P_pred + 1 = 3 + 1 = 4`." },
            { label: "Loop Edge 8 → 7", desc: "Creates 1 enclosed loop region (plus 2 nested `if` regions + 1 outer = 4 regions)." },
            { label: "Entry (1) & Exit (9)", desc: "Single connected component (`P = 1`); start/end of every basis path." },
          ],
          walkthroughSteps: [
            "Count nodes (`N = 9`) and directed edges (`E = 11`, remembering the dashed back-edge `8 → 7`).",
            "Verify Formula 1: `E − N + 2P = 11 − 9 + 2(1) = 4`.",
            "Verify Formula 2: Count amber predicate nodes with out-degree 2 (`{2, 3, 7}` = 3) + 1 = `4`.",
            "Verify Formula 3: Count planar faces—3 closed faces + 1 unbounded outer face = `4` basis paths.",
          ],
        },
        extraVisuals: [
          {
            title: "Boundary Value Analysis (BVA) & Equivalence Partitioning for Age ∈ [18, 60]",
            caption: "Most off-by-one bugs (`<` vs `<=`) hide right at `min` and `max`; Robust BVA probes just outside both valid edges.",
            spec: {
              kind: "memory-array",
              cells: [
                { index: "min−1", value: "17", address: "Invalid", highlight: "warn" },
                { index: "min", value: "18", address: "Valid Edge", highlight: "accent" },
                { index: "min+1", value: "19", address: "Valid", highlight: "success" },
                { index: "nom", value: "39", address: "Midpoint", highlight: "success" },
                { index: "max−1", value: "59", address: "Valid", highlight: "success" },
                { index: "max", value: "60", address: "Valid Edge", highlight: "accent" },
                { index: "max+1", value: "61", address: "Invalid", highlight: "warn" },
              ],
              bracket: { from: 1, to: 5, label: "Standard BVA = 5 values (4n+1); Full 7 = Robust BVA (6n+1)" },
            },
            components: [
              { label: "Invalid Outer Bounds (17, 61)", desc: "Added by Robust BVA to catch missing lower/upper rejection checks." },
              { label: "Valid Edges (18, 60)", desc: "Catch `<` vs `<=` and `>` vs `>=` off-by-one bugs instantly." },
              { label: "Nominal (39)", desc: "Baseline valid midpoint held constant when varying other variables." },
            ],
            walkthroughSteps: [
              "Start with Equivalence Partitioning: split domain into 3 classes (`<18` invalid, `18..60` valid, `>60` invalid).",
              "Zoom onto the edges with Standard BVA: pick `{18, 19, 39, 59, 60}` (`4n + 1 = 5` for `n = 1`).",
              "Extend to Robust BVA: add `{17, 61}` just outside the valid range (`6n + 1 = 7` for `n = 1`).",
            ],
          },
        ],
        comparisonTable: {
          title: "Black-Box Testing vs White-Box Testing vs Grey-Box Testing",
          headers: ["Dimension", "Black-Box Testing", "White-Box Testing", "Grey-Box Testing"],
          rows: [
            ["Code Visibility", "None (external spec/UI only)", "Full source code & CFG", "Partial (DB schema, API specs)"],
            ["Also Known As", "Behavioral / Functional / Closed-Box", "Structural / Glass-Box / Clear-Box", "Translucent Testing"],
            ["Primary Testers", "QA Engineers & End Users", "Developers", "QA / SDET / Pen-testers"],
            ["Core Techniques", "BVA, EP, Decision Table, State Transition", "Statement, Branch, Path, MC/DC, `V(G)`", "API contract, Matrix, Security fuzzing"],
            ["Typical Levels", "System & Acceptance (mostly)", "Unit & low-level Integration", "Integration, API, Security"],
            ["Blind Spot", "Misses dead code / hidden backdoors", "Misses *unimplemented* requirements", "Depends on scope of shared internals"],
          ],
        },
        examples: [
          {
            title: "Executable Trace of `check_margin_alert` — All 4 Basis Paths",
            description: "Running 4 test inputs corresponding 1-to-1 to the 4 linearly independent basis paths covering every edge (`11/11`) in the CFG.",
            language: "python",
            code:
              "def check_margin_alert(balance, threshold, is_vip):\n" +
              "    status = 'OK'\n" +
              "    if balance < threshold:\n" +
              "        if is_vip:\n" +
              "            status = 'WARN'\n" +
              "        else:\n" +
              "            status = 'CALL'\n" +
              "    else:\n" +
              "        status = 'SAFE'\n" +
              "    while balance < 0:\n" +
              "        balance += 100\n" +
              "    return status\n\n" +
              "cases = [\n" +
              "    ('P1: 1->2->6->7->9',       (500, 100, False)),\n" +
              "    ('P2: 1->2->3->4->7->9',    (50,  100, True)),\n" +
              "    ('P3: 1->2->3->5->7->9',    (50,  100, False)),\n" +
              "    ('P4: 1->2->3->5->7->8->7->9', (-50, 100, False)),\n" +
              "]\n" +
              "for label, args in cases:\n" +
              "    print(f'{label:28s} => {check_margin_alert(*args)}')",
            output:
              "P1: 1->2->6->7->9            => SAFE\n" +
              "P2: 1->2->3->4->7->9         => WARN\n" +
              "P3: 1->2->3->5->7->9         => CALL\n" +
              "P4: 1->2->3->5->7->8->7->9   => CALL",
          },
        ],
        prosCons: {
          advantages: [
            "Black-Box directly validates real user specs and catches edge-case requirement bugs (BVA/EP) early.",
            "White-Box achieves mathematical code coverage rigor and flags overly complex spaghetti modules (`V(G) > 10`).",
            "Combining EP + BVA + Basis Path Testing cuts bloated manual test suites by 80%+ without sacrificing defect detection.",
          ],
          disadvantages: [
            "Worst-case BVA (`5^n` / `7^n`) explodes combinatorially for large forms with 10+ inputs.",
            "White-Box requires developer skills and breaks whenever code is heavily refactored.",
            "100% Statement/Branch coverage still does NOT guarantee zero logical bugs (e.g., division by zero or missing requirement).",
          ],
          useCases: [
            "BVA + EP: Form validations, tax brackets, KYC age/PIN limits, ATM withdrawal ceilings.",
            "Basis Path / `V(G)` / MC/DC: Core banking interest calculators, avionics, railway signaling, cryptographic parsers.",
            "State Transition: Order lifecycle, UPI transaction state machines, ATM card lockout logic.",
          ],
        },
        examPoints: [
          "**Cyclomatic Complexity Formulas**: `V(G) = E − N + 2P = P_pred + 1 = R` (single component `P = 1`; remember outer region `+1` in `R`!).",
          "**Compound Condition Alert**: Simple CFG counts `if (a && b)` as `+1`; **atomic/short-circuit splitting** (check question wording!) counts `a` and `b` separately as **`+2`**.",
          "**Coverage Hierarchy**: `Path ⊃ Branch (Decision) ⊃ Statement`. `100% Branch ⇒ 100% Statement`, **NOT** converse!",
          "**BVA Formulas**: Standard = **`4n + 1`**; Robust = **`6n + 1`**; Worst-Case = **`5^n`**; Robust Worst-Case = **`7^n`**.",
          "**EP vs BVA**: *EP* groups identical behavior ranges and picks 1 sample per class; *BVA* zooms tightly onto the exact boundaries where `<` vs `<=` bugs hide.",
          "**What `V(G)` ≠ Zero**: Even a straight-line function with ZERO `if`/loops has **`V(G) = 1`** (1 path to execute!), never 0.",
        ],
        relatedConceptIds: ["se-testing-levels", "se-requirements", "se-maintenance-quality"],
        quickRevision: [
          {
            id: "se-bwb-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Cyclomatic Complexity",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A single-entry, single-exit Control Flow Graph (CFG) has **14 edges**, **10 nodes**, and **1 connected component**. What is its Cyclomatic Complexity `V(G)`?",
            options: ["4", "5", "6", "8"],
            correctOptionIndex: 2,
            optionExplanations: [
              "4 = `14 − 10`, forgetting to add `+ 2P`!",
              "5 = `14 − 10 + 1`, mistakenly adding `P` instead of `2P`.",
              "Correct! `V(G) = E − N + 2P = 14 − 10 + 2(1) = 6` linearly independent paths.",
              "8 mistakenly subtracts 2 less or double-counts components.",
            ],
            answer: "6",
            explanation:
              "McCabe's exact edge-node formula: `V(G) = E − N + 2P = 14 − 10 + 2 = 6`.",
          },
          {
            id: "se-bwb-q2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Cyclomatic Complexity",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the Cyclomatic Complexity `V(G)` of the following function (counting each simple decision node directly — no compound boolean operators exist)?",
            codeSnippet: {
              language: "c",
              code:
                "int compute(int a, int n) {\n" +
                "    int sum = 0;\n" +
                "    for (int i = 0; i < n; i++) {\n" +
                "        if (i % 2 == 0) {\n" +
                "            if (a > 0) sum += i;\n" +
                "            else sum -= i;\n" +
                "        }\n" +
                "    }\n" +
                "    return sum;\n" +
                "}",
            },
            options: ["2", "3", "4", "5"],
            correctOptionIndex: 2,
            optionExplanations: [
              "2 only counts 1 predicate; there are 3 (`for`, outer `if`, inner `if`).",
              "3 forgets the `+ 1` in `P_pred + 1` (common exam trap!).",
              "Correct! Predicate nodes: (1) `i < n`, (2) `i % 2 == 0`, (3) `a > 0` ⇒ `P_pred = 3` ⇒ `V(G) = 3 + 1 = 4`.",
              "5 overcounts the `else` keyword as a separate predicate—`if/else` together form only ONE binary decision!",
            ],
            answer: "4",
            explanation:
              "Count binary decisions: `for` (+1) + outer `if` (+1) + inner `if` (+1) = 3 predicates ⇒ `V(G) = P_pred + 1 = 4`. Remember: `else` never adds another predicate!",
          },
          {
            id: "se-bwb-q3",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Boundary Value Analysis",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A form accepts **3 independent numeric input fields** `(x, y, z)`, each bounded by `[1, 100]`. How many test cases are produced by **Standard BVA** vs **Robust BVA** (under the single-fault assumption)?",
            options: [
              "12 and 18",
              "13 and 19",
              "15 and 21",
              "125 and 343",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "12 and 18 forget the single shared nominal baseline test case (`+ 1`).",
              "Correct! Standard BVA = `4n + 1 = 4(3) + 1 = 13`; Robust BVA = `6n + 1 = 6(3) + 1 = 19`.",
              "15 = `5n` and 21 = `7n`, double-counting the shared `(nom, nom, nom)` case!",
              "125 (`5³`) and 343 (`7³`) are *Worst-Case* BVA (dropping the single-fault assumption), not Standard/Robust BVA.",
            ],
            answer: "13 and 19",
            explanation:
              "Under single-fault assumption with `n = 3`: Standard BVA = `4(3) + 1 = 13`; Robust BVA (adding `min−1`, `max+1`) = `6(3) + 1 = 19`.",
          },
          {
            id: "se-bwb-q4",
            type: "Assertion-Reasoning",
            difficulty: "Advanced",
            subtopic: "Code Coverage",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Assertion (A): Achieving 100% Statement Coverage guarantees 100% Branch (Decision) Coverage.\nReason (R): Every executable line inside an `if` block runs only when the decision evaluates to True.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "A is FALSE! Consider `if (x > 0) y = 1;`: running `x = 5` hits 100% of statements while never taking the False branch!",
              "A is false, not true.",
              "R is actually TRUE (an `if` body executes when true), whereas A is FALSE!",
              "Correct! **Branch ⇒ Statement**, NOT Statement ⇒ Branch! Statement coverage can hit 100% on a branchless `if` while leaving the False edge completely untested.",
            ],
            answer: "A is false, but R is true.",
            explanation:
              "Classic coverage trap: 100% **Branch** guarantees 100% **Statement**, whereas 100% **Statement** does NOT guarantee 100% **Branch**.",
          },
          {
            id: "se-bwb-q5",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Black-Box Techniques",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which test design technique specifically detects missing or contradictory behavior caused by **combinations of multiple interacting boolean business conditions** without reading source code?",
            options: [
              "Basis Path Testing",
              "Decision Table Testing",
              "Statement Coverage",
              "Cyclomatic Complexity Profiling",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Basis Path Testing is a White-Box CFG technique requiring source code.",
              "Correct! **Decision Table Testing** is a Black-Box technique mapping combinations of input conditions (up to `2^n` rules) to expected actions.",
              "Statement Coverage is a White-Box metric.",
              "Cyclomatic Complexity is a White-Box structural metric.",
            ],
            answer: "Decision Table Testing",
            explanation:
              "When rules combine multiple conditions (e.g., KYC ∧ Margin ∧ MarketOpen), Decision Table Testing guarantees complete Black-Box coverage.",
          },
        ],
      },
    ],
  },

  // ============================================================================
  // MODULE 4: MAINTENANCE, QUALITY, ESTIMATION & RISK (2 concepts)
  // ============================================================================
  {
    id: "se-t-mgmt",
    title: "4. Maintenance, Quality Standards, Estimation & Risk",
    moduleId: "se-mod-mgmt",
    moduleTitle: "Module 4 · Maintenance, Quality, Estimation & Risk",
    summary:
      "Post-delivery Software Maintenance categories and textbook cost shares, Software Quality frameworks (ISO 9001, CMMI Levels 1–5, Six Sigma, MTBF/MTTR/Availability), Project Estimation (Function Points, Basic & Intermediate COCOMO numericals), and Risk Management (RMMM, Risk Exposure RE = P × C).",
    concepts: [
      // ------------------------------------------------------------------------
      // 9. SOFTWARE MAINTENANCE & QUALITY STANDARDS
      // ------------------------------------------------------------------------
      {
        id: "se-maintenance-quality",
        title: "Software Maintenance, ISO 9001, CMMI (Levels 1–5), Six Sigma & Reliability",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Maintenance & Quality",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Software Maintenance",
          "Corrective Adaptive Perfective Preventive",
          "Software Quality",
          "ISO 9001",
          "CMMI Levels 1-5",
          "Six Sigma",
          "MTBF MTTR Availability",
        ],
        definition:
          "**Software Maintenance** encompasses all modifications performed on a software product *after delivery* to fix faults, adapt to changing environments, enhance value, or prevent future failures—typically consuming **60%–80%** of total lifecycle cost. **Software Quality** frameworks—**ISO 9001**, **CMMI (Levels 1–5)**, and **Six Sigma**—standardize repeatable engineering processes, while **Reliability metrics (MTTF, MTTR, MTBF, Availability)** quantify operational dependability.",
        whyItExists:
          "Software does not wear out physically like a brake pad, **yet it deteriorates over time** (*\"Software Aging / Change Curve\"*): each quick patch injects subtle regressions, OS/cloud/regulatory shifts break assumptions, and user expectations evolve. Formal maintenance classification controls budgets and tech debt, while ISO 9001/CMMI certifications assure banks, regulators, and clients that quality comes from a repeatable *process* rather than heroics.",
        howItWorks:
          "1. **The 4 Types of Software Maintenance (ISO/IEC 14764 & Lientz-Swanson Classic Shares!)**:\n   - **1. Corrective Maintenance (~20%–21%)**: Fixes **bugs/defects discovered after delivery** (reactive: wrong tax rounding, null crash, security patch).\n   - **2. Adaptive Maintenance (~20%–25%)**: Modifies software to work in a **changed external environment**—new OS, Java/Python upgrade, cloud migration, new hardware, or **new RBI/SEBI/GST regulatory rule**!\n   - **3. Perfective Maintenance (~50%–55% — LARGEST SHARE!)**: Adds **new user-requested features**, boosts performance, improves UX, or enhances reporting while the software is already working correctly.\n   - **4. Preventive Maintenance (~4%–5% — \"Reengineering\")**: Proactive internal restructuring (*refactoring, dead-code removal, doc updates, modularity improvements*) to make software **easier to maintain in the future** and stop aging—*no new external feature and no current bug fix*!\n   *(Note on Textbook % Variants: Classical Lientz & Swanson ≈ Perfective **50%–55%**, Adaptive **25%**, Corrective **20%**; Pressman/Sommerville with Preventive split out ≈ Perfective **50%**, Adaptive **25%**, Corrective **21%**, Preventive **4%**! Key takeaway: **Perfective is always #1 (~50%+)** and **Preventive is smallest (~4–5%)**!)*\n   - **Reverse Engineering vs Reengineering**: *Reverse Engineering* recovers design/specs from legacy code (read-only analysis); *Forward Engineering* builds code from specs; *Software Reengineering* = Reverse + Restructure + Forward!\n\n2. **ISO 9001 (Quality Management System — Specifically ISO 9001:2015 / Software guidance ISO/IEC 90003)**:\n   - International standard focusing on **documented quality processes, customer focus, audits, and continual improvement** (*Plan-Do-Check-Act — PDCA*). Certifies the **PROCESS**, NOT individual software products (*\"Pass/Fail\" binary certification*—no levels 1–5!). Remember: *ISO 9001 asks \"Do you say what you do, do what you say, and prove it?\"*\n\n3. **CMMI (Capability Maturity Model Integration — SEI / ISACA, 5 Maturity Levels!)** *(MUST Memorize Exact Level Names in Order!)*:\n   - **Level 1 — Initial**: Ad-hoc, chaotic, unpredictable; success depends solely on individual **\"heroes\"**; budgets/deadlines slip frequently.\n   - **Level 2 — Managed** *(called \"Repeatable\" in older SW-CMM!)*: Basic **project management** established (requirements, scheduling, SCM, SQA); past successes on *similar projects* can be repeated.\n   - **Level 3 — Defined**: Organization-wide **standardized, documented engineering process** tailored per project; proactive training & peer reviews.\n   - **Level 4 — Quantitatively Managed**: Process performance controlled statistically using **quantitative metrics** (defect density, control charts, variance limits).\n   - **Level 5 — Optimizing**: **Continuous process improvement** driven by root-cause analysis, quantitative feedback, and technological innovation!\n   *(Mnemonic: **I** **M**ust **D**o **Q**uality **O**ften → **I**nitial, **M**anaged, **D**efined, **Q**uantitatively Managed, **O**ptimizing!)*\n\n4. **Six Sigma (Motorola / GE — Statistical Defect Reduction)**:\n   - Targets near-zero variance: **≤ 3.4 Defects Per Million Opportunities (DPMO)** (**99.99966%** defect-free, accounting for the classic `1.5σ` mean shift!).\n   - **DMAIC** *(for improving **existing** processes)*: **D**efine → **M**easure → **A**nalyze → **I**mprove → **C**ontrol.\n   - **DMADV** *(DFSS — for designing **new** processes/products)*: **D**efine → **M**easure → **A**nalyze → **D**esign → **V**erify.\n\n5. **Software Quality Models & Reliability Formulas**:\n   - **McCall's Quality Factors** (3 categories): Product **Operation** (Correctness, Reliability, Efficiency, Integrity, Usability), **Revision** (Maintainability, Flexibility, Testability), **Transition** (Portability, Reusability, Interoperability). Modern equivalent: **ISO/IEC 25010** (8 traits).\n   - **Reliability & Availability Formulas (Guaranteed Exam Math!)**:\n     - **MTTF** = Mean Time To Failure (average *uptime* before a failure).\n     - **MTTR** = Mean Time To Repair (average *downtime* to fix & restore).\n     - **MTBF** = Mean Time Between Failures = **`MTTF + MTTR`**.\n     - **Availability (`A`)** = **`MTTF ÷ (MTTF + MTTR)`** = **`MTTF ÷ MTBF`** (expressed as %).\n     - **Failure Rate (`λ`)** ≈ `1 ÷ MTTF`.\n   - **\"Nines\" Availability Downtime / Year** (`365 × 24 × 60 = 525,600 min/yr`):\n     - `99%` (two 9s) ≈ **3.65 days/yr** (`5,256 min`)\n     - `99.9%` (three 9s) ≈ **8.76 hours/yr**\n     - `99.99%` (four 9s) ≈ **52.56 min/yr**\n     - `99.999%` (five 9s) ≈ **5.26 min/yr**!",
        keyDetails: [
          "**Maintenance Share Ranking**: **Perfective (~50–55%) > Adaptive (~20–25%) > Corrective (~20%) > Preventive (~4–5%)**. Perfective is the *largest*, NOT Corrective!",
          "**Corrective vs Perfective vs Adaptive vs Preventive**: *Bug fix* = Corrective; *New OS / Cloud / Law* = Adaptive; *New feature / faster UX* = Perfective; *Proactive refactoring for future ease* = Preventive.",
          "**CMMI Exact Names (1 → 5)**: 1 **Initial** → 2 **Managed** (old SW-CMM: *Repeatable*) → 3 **Defined** → 4 **Quantitatively Managed** → 5 **Optimizing**. (Don't confuse Level 2 with Level 3!)",
          "**ISO 9001 vs CMMI**: **ISO 9001** is binary (*certified or not*), general-purpose quality system; **CMMI** is software/systems-specific with **5 gradual maturity levels** (continuous/staged).",
          "**Six Sigma Benchmark**: **3.4 DPMO** (`99.99966%` yield); use **DMAIC** for *existing* processes, **DMADV** for *new* processes.",
          "**MTBF Formula Trap**: **`MTBF = MTTF + MTTR`** (NOT `MTTF − MTTR`!). **Availability = `MTTF / MTBF`**.",
          "**Hardware vs Software Wear Curve**: Hardware follows a **Bathtub Curve** (wear-out rises physically); Software **does NOT physically wear out**—its failure rate spikes repeatedly after *changes/patches*!"
        ],
        workedExample: {
          title: "Reliability, MTBF & Availability Calculation for a Stock-Exchange Gateway",
          scenario:
            "A trading API gateway logs **MTTF = 495 hours** (average continuous uptime before outage) and **MTTR = 5 hours** (average failover/patch recovery time).\n\nStep 1 — Compute MTBF:\n  `MTBF = MTTF + MTTR = 495 + 5 =` **500 hours**\n\nStep 2 — Compute Availability (`A`):\n  `A = MTTF ÷ (MTTF + MTTR) = 495 ÷ 500 = 0.99 =` **99.00%** (*two nines*)\n\nStep 3 — Annual Unplanned Downtime:\n  `1% × 365 days × 24 hours/day = 0.01 × 8,760 hours =` **87.6 hours/year** (`5,256 min/yr`)!\n\nStep 4 — Regulatory Upgrade Target (`99.99%` — *four nines*):\n  Cutting MTTR via automated failover from 5 hours → **3 minutes** (0.05 hr) while keeping MTTF = 495 hr:\n  `A = 495 ÷ (495 + 0.05) =` **99.9899%** (annual downtime shrinks to ≈ **53 minutes/year**!).",
          expectedOutcome:
            "Automated failover cuts MTTR drastically—turning a 99% system (87.6 hr/yr downtime) into nearly **four-nines (99.99%)** availability (~53 min/yr downtime) without even changing MTTF!"
        },
        visual: {
          title: "CMMI 5-Level Process Maturity Staircase",
          caption:
            "Each CMMI maturity level builds institutional predictability on top of the previous level—from hero-driven chaos (L1) to statistically optimized innovation (L5).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Level 1 · Initial (Ad-hoc / Chaotic)",
                statusNote: "Unpredictable cost & schedule",
                cells: [
                  { label: "No formal process", highlight: "error" },
                  { label: "Relies on heroes", highlight: "error" },
                  { label: "Frequent overruns", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Level 2 · Managed (Project-Level Control)",
                statusNote: "Called 'Repeatable' in old SW-CMM",
                cells: [
                  { label: "Req Mgmt & Planning", highlight: "warn" },
                  { label: "SCM & SQA basics", highlight: "warn" },
                  { label: "Repeatable per project", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Level 3 · Defined (Org-Wide Standard)",
                statusNote: "Proactive & tailored",
                cells: [
                  { label: "Standard Org Process", highlight: "accent" },
                  { label: "Peer Reviews", highlight: "accent" },
                  { label: "Integrated Training", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Level 4 · Quantitatively Managed",
                statusNote: "Statistical control",
                cells: [
                  { label: "Numeric KPIs / SPC", highlight: "success" },
                  { label: "Predictable Variance", highlight: "success" },
                  { label: "Quality Objectives", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Level 5 · Optimizing (Continuous Improvement)",
                statusNote: "Causal analysis & innovation",
                cells: [
                  { label: "Root-Cause Prevention", highlight: "success" },
                  { label: "Tech Innovation", highlight: "success" },
                  { label: "Agile Feedback Loop", highlight: "accent" },
                ],
              },
            ],
          },
          components: [
            { label: "L1 Initial", desc: "Reactive firefighting; success cannot be reliably reproduced." },
            { label: "L2 Managed", desc: "Basic project-level discipline (planning, tracking, config management)." },
            { label: "L3 Defined", desc: "Enterprise-wide documented engineering standard tailored across projects." },
            { label: "L4 Quantitatively Managed", desc: "Statistical process control (SPC) quantifies defect rates and variance." },
            { label: "L5 Optimizing", desc: "Continuous innovation and defect prevention based on quantitative metrics." },
          ],
          walkthroughSteps: [
            "Move L1 → L2: stop hero-driven chaos by introducing project planning, tracking, requirements control, and SCM.",
            "Move L2 → L3: standardize processes across the *entire organization* rather than letting every team invent its own.",
            "Move L3 → L4: govern processes with *numbers* (statistical control charts, predictable variance bounds).",
            "Move L4 → L5: systematically innovate and eliminate defect root causes continuously.",
          ],
        },
        comparisonTable: {
          title: "ISO 9001 vs CMMI vs Six Sigma — Quick Exam Comparison",
          headers: ["Framework", "Origin / Body", "Structure / Scoring", "Primary Focus", "Key Exam Fact"],
          rows: [
            ["ISO 9001", "ISO (International)", "Binary (Certified / Not)", "Documented QMS & customer focus", "Certifies *process*, NOT product bugs; PDCA cycle"],
            ["CMMI", "SEI (CMU) / ISACA", "5 Levels (1 Initial → 5 Optimizing)", "Software/systems process maturity", "L2=Managed (*old: Repeatable*), L3=Defined, L4=Quant. Mgmt"],
            ["Six Sigma", "Motorola / GE", "Statistical σ-level (3.4 DPMO)", "Eliminating defects & process variation", "DMAIC (existing) vs DMADV (new product/process)"],
          ],
        },
        examples: [
          {
            title: "Python Availability & Annual Downtime Calculator ('Nines' Reference)",
            description: "Computes exact MTBF, Availability %, and annual downtime across classic SLAs (99% through 99.999%).",
            language: "python",
            code:
              "mttf, mttr = 495.0, 5.0\n" +
              "mtbf = mttf + mttr\n" +
              "avail = (mttf / mtbf) * 100\n" +
              "print(f'MTBF={mtbf:.0f}h | Availability={avail:.2f}% | Downtime={(1-mttf/mtbf)*8760:.2f} hr/yr')\n\n" +
              "for p in [0.99, 0.999, 0.9999, 0.99999]:\n" +
              "    mins = (1 - p) * 365 * 24 * 60\n" +
              "    print(f'SLA {p*100:7.3f}% -> {mins:7.2f} min/year downtime')",
            output:
              "MTBF=500h | Availability=99.00% | Downtime=87.60 hr/yr\n" +
              "SLA  99.000% -> 5256.00 min/year downtime\n" +
              "SLA  99.900% ->  525.60 min/year downtime\n" +
              "SLA  99.990% ->   52.56 min/year downtime\n" +
              "SLA  99.999% ->    5.26 min/year downtime",
          },
        ],
        prosCons: {
          advantages: [
            "Preventive maintenance reduces long-term technical debt and slows software aging.",
            "CMMI and ISO 9001 create auditable, predictable delivery prized by banking/government procurement.",
            "Six Sigma drives disciplined root-cause analysis using objective statistical data.",
            "Tracking MTTF/MTTR reveals whether reliability investments should target *bug prevention* or *faster failover*.",
          ],
          disadvantages: [
            "CMMI L4/L5 certifications are costly and bureaucratic for tiny 5-person startups.",
            "Paper-compliance (\"checkbox ISO 9001\") creates documentation bloat without real quality gains.",
            "Neglecting Preventive maintenance causes maintenance costs to balloon past 80% of IT budget.",
          ],
          useCases: [
            "Corrective: Hotfix for wrong GST rounding in settlement report.",
            "Adaptive: Migrating Java 8 → Java 21 or updating APIs for new SEBI T+0 settlement rules.",
            "Perfective: Adding dark-mode analytics and 1-click Excel export requested by analysts.",
            "Preventive: Refactoring a 4,000-line legacy monolith class into clean cohesive services before future changes.",
          ],
        },
        examPoints: [
          "**Maintenance Percentages**: **Perfective ~50–55%** (largest!) > **Adaptive ~20–25%** > **Corrective ~20%** > **Preventive ~4–5%** (smallest!).",
          "**OS / Cloud / Legal Change Trap**: Updating working software for a *new OS, database, or government regulation* is **Adaptive**, NOT Perfective or Corrective!",
          "**CMMI Levels 1–5**: 1 Initial → 2 Managed (*old SW-CMM: Repeatable*) → 3 Defined → 4 Quantitatively Managed → 5 Optimizing.",
          "**Six Sigma**: **3.4 DPMO** (`99.99966%`); **DMAIC** = improve *existing*; **DMADV** = build *new*.",
          "**Reliability Equations**: **`MTBF = MTTF + MTTR`**, **`Availability = MTTF / MTBF`**, **5 Nines (`99.999%`) ≈ 5.26 min/yr**.",
          "**ISO 9001 vs Product Quality**: ISO 9001 certifies the **quality management PROCESS**, *not* that every line of code is bug-free!",
        ],
        relatedConceptIds: ["se-design-cohesion-coupling", "se-testing-levels", "se-estimation-cocomo-risk"],
        quickRevision: [
          {
            id: "se-mq-q1",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Maintenance Types",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Upgrading a bug-free banking portal from Oracle 12c to PostgreSQL 16 and Linux Kernel 6.x — with zero new user features — is classified as which type of software maintenance?",
            options: [
              "Corrective Maintenance",
              "Adaptive Maintenance",
              "Perfective Maintenance",
              "Preventive Maintenance",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Corrective fixes actual *bugs/defects*, not environmental platform upgrades.",
              "Correct! Modifying working software to run in a changed external environment (OS, DBMS, hardware, cloud, or regulatory law) is **Adaptive Maintenance**.",
              "Perfective adds new user-requested features or improves functionality/UX.",
              "Preventive proactively refactors internal code/docs to ease future maintenance—not external OS/DB migrations.",
            ],
            answer: "Adaptive Maintenance",
            explanation:
              "Quick trigger words: Bug fix → Corrective; New OS/DB/Law → Adaptive; New Feature/UX → Perfective; Refactoring for future → Preventive.",
          },
          {
            id: "se-mq-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Maintenance Distribution",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "According to classic empirical surveys (Lientz & Swanson / Pressman), which category accounts for the **LARGEST** share (roughly 50%+) of total software maintenance effort?",
            options: [
              "Corrective Maintenance",
              "Adaptive Maintenance",
              "Perfective Maintenance",
              "Preventive Maintenance",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Corrective fixing of post-delivery bugs accounts for only ~20%–21%, surprisingly NOT the largest!",
              "Adaptive accounts for ~20%–25%.",
              "Correct! **Perfective Maintenance** (enhancements, new user features, performance/UX improvements) consumes roughly **50%–55%** of total maintenance effort!",
              "Preventive maintenance (reengineering/refactoring) is typically the *smallest* (~4%–5%).",
            ],
            answer: "Perfective Maintenance",
            explanation:
              "Most students wrongly guess Corrective—in reality, users constantly ask for new enhancements, making **Perfective** roughly half of all maintenance work.",
          },
          {
            id: "se-mq-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "CMMI Levels",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In **CMMI (Capability Maturity Model Integration)**, which maturity level introduces **organization-wide standardized, documented processes** tailored across all projects (above project-level Managed, below statistical Quantitatively Managed)?",
            options: [
              "Level 1 — Initial",
              "Level 2 — Managed",
              "Level 3 — Defined",
              "Level 5 — Optimizing",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Level 1 (Initial) is ad-hoc and chaotic with no standard process.",
              "Level 2 (Managed, old: Repeatable) stabilizes *project-level* management, not yet org-wide standardized processes.",
              "Correct! **Level 3 — Defined** establishes a proactive, documented, organization-wide standard software process tailored for each project.",
              "Level 5 (Optimizing) focuses on continuous innovation and root-cause defect prevention built atop Level 4 statistical control.",
            ],
            answer: "Level 3 — Defined",
            explanation:
              "CMMI order: 1 Initial → 2 Managed → **3 Defined** → 4 Quantitatively Managed → 5 Optimizing.",
          },
          {
            id: "se-mq-q4",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Availability & MTBF",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A payment switch has **MTTF = 198 hours** and **MTTR = 2 hours**. What are its **MTBF** and **Availability**?",
            options: [
              "MTBF = 196 hr, Availability = 98.98%",
              "MTBF = 200 hr, Availability = 99.00%",
              "MTBF = 200 hr, Availability = 1.00%",
              "MTBF = 396 hr, Availability = 99.50%",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "196 = `198 − 2` (wrongly subtracting MTTR instead of adding!).",
              "Correct! `MTBF = MTTF + MTTR = 198 + 2 = 200 hr`; `Availability = MTTF / MTBF = 198 / 200 = 0.99 = 99.00%`.",
              "1.00% = `MTTR / MTBF` = *unavailability* (downtime fraction), NOT availability!",
              "396 = `198 × 2`, wrong formula.",
            ],
            answer: "MTBF = 200 hr, Availability = 99.00%",
            explanation:
              "Always check: `MTBF = MTTF + MTTR = 200`, and `Availability = MTTF / MTBF = 198 / 200 = 99%`.",
          },
          {
            id: "se-mq-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Six Sigma",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the maximum defect threshold defining **Six Sigma** quality, and which acronym applies when **improving an existing** software delivery process?",
            options: [
              "340 DPMO; SDLC",
              "3.4 DPMO; DMAIC",
              "3.4 DPMO; DMADV",
              "0.034 DPMO; PDCA",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "340 DPMO is far looser than Six Sigma (3.4 DPMO).",
              "Correct! Six Sigma targets **≤ 3.4 Defects Per Million Opportunities (DPMO)** (99.99966% yield), and **DMAIC** (Define-Measure-Analyze-Improve-Control) optimizes *existing* processes.",
              "DMADV is specifically for designing *brand-new* processes/products (DFSS), not improving an existing one.",
              "PDCA is Deming's ISO 9001 cycle, and 0.034 DPMO is off by 100×.",
            ],
            answer: "3.4 DPMO; DMAIC",
            explanation:
              "Six Sigma golden numbers: **3.4 DPMO** (`99.99966%`), **DMAIC** (*existing* process), **DMADV** (*new* design).",
          },
        ],
      },

      // ------------------------------------------------------------------------
      // 10. PROJECT ESTIMATION, FUNCTION POINTS, COCOMO & RISK MANAGEMENT
      // ------------------------------------------------------------------------
      {
        id: "se-estimation-cocomo-risk",
        title: "Project Estimation (Function Points & COCOMO) & Risk Management (RMMM)",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "Estimation & Risk Management",
        phaseAlignment: "Both",
        examRelevance: SE_EXAM_RELEVANCE,
        syllabusTags: [
          "Project Estimation",
          "Function Points",
          "FP Numerical",
          "COCOMO Basic",
          "COCOMO Intermediate",
          "Organic Semi-Detached Embedded",
          "Risk Management",
          "RMMM",
          "Risk Exposure",
        ],
        definition:
          "**Software Project Estimation** predicts *size, effort (person-months), schedule (months), staff, and cost* before coding starts, using **size-oriented metrics** (**KLOC / COCOMO**) or **function-oriented metrics** (**Function Points — FP**). **Risk Management** proactively identifies, quantifies (**Risk Exposure `RE = P × C`**), mitigates, monitors, and prepares contingency responses inside an **RMMM** plan.",
        whyItExists:
          "Underestimating effort causes missed regulatory deadlines, burnout, and **Brooks's Law** (*\"Adding manpower to a late software project makes it later\"* — communication channels explode as `n(n−1)/2`!). Overestimating loses competitive bids. Function Points fix the major flaw of LOC (language-dependence!), COCOMO converts size into realistic nonlinear effort/schedule, and RMMM converts blind optimism into managed risk reserves.",
        howItWorks:
          "1. **Function Point Analysis (Allan Albrecht, 1979 — Language-Independent Size Metric!)**:\n   - Counts **5 Information Domain Components** (*Simple / Average / Complex* standard weights — **MUST MEMORIZE AVERAGE WEIGHTS: `4, 5, 4, 10, 7`!**):\n     - **EI** (External Inputs — e.g., login form, data entry): `3 / 4 / 6`\n     - **EO** (External Outputs — e.g., computed report/PDF/error summary): `4 / 5 / 7`\n     - **EQ** (External Inquiries — interactive lookup, *no derived math/file update*): `3 / 4 / 6`\n     - **ILF** (Internal Logical Files — tables maintained *inside* the system): `7 / 10 / 15`\n     - **EIF** (External Interface Files — read-only tables *owned externally*): `5 / 7 / 10`\n   - **Step 1 — Unadjusted Function Points (UFP)**: `UFP = ∑ (Count_i × Weight_i)`\n   - **Step 2 — Complexity Adjustment Factor (CAF / VAF)**: Rate **14 General System Characteristics (GSCs)** (`F_1..F_14`, e.g., data comm, distributed processing, performance, reusability) each on **`0` (no influence) to `5` (essential)**. Thus `0 ≤ ∑F_i ≤ 70`!\n     **`CAF = 0.65 + (0.01 × ∑F_i)`**  → Range: **`[0.65, 1.35]`** (so CAF varies by ±35%!)\n   - **Step 3 — Final Adjusted Function Points**: **`FP = UFP × CAF`**.\n   - *Derived Metrics*: Productivity = `FP / PM`; Quality = `Defects / FP`; Cost = `Cost / FP`. (Backfiring note: ~50–60 LOC/FP in Java, ~128 in C, ~300+ in Assembly — proving why raw LOC punishes concise languages!)\n\n2. **COCOMO (Constructive Cost Model — Barry Boehm, 1981)** — *3 Hierarchy Levels: Basic, Intermediate, Detailed*:\n   - **3 Project Modes**:\n     - **Organic**: Small (`2–50 KLOC`), familiar domain, small experienced team, relaxed requirements (e.g., payroll/inventory app).\n     - **Semi-Detached**: Medium (`50–300 KLOC`), mixed team experience, blend of rigid & relaxed specs (e.g., database/compiler/inventory suite).\n     - **Embedded**: Large/complex (`> 300 KLOC` or strict constraints), tight hardware/software/regulatory coupling, high reliability (e.g., avionics, ATM switch, real-time defense).\n   - **Basic COCOMO Equations** (`E` in **Person-Months**, `D` in **Months**, `KLOC` in thousands of LOC):\n     - **Effort**: **`E = a_b × (KLOC)^(b_b)`** *(nonlinear! `b_b > 1` ⇒ doubling KLOC more than doubles effort!)*\n     - **Development Time**: **`D = c_b × E^(d_b)`**\n     - **Average Staff Size**: **`P = E ÷ D`** (persons)\n     - **Productivity**: **`KLOC ÷ E`** (KLOC / PM)\n   - **Basic COCOMO Exact Constants (`a_b, b_b, c_b, d_b`) — MUST MEMORIZE!**:\n     - **Organic**: `a=2.4,  b=1.05,  c=2.5,  d=0.38`\n     - **Semi-Detached**: `a=3.0,  b=1.12,  c=2.5,  d=0.35`\n     - **Embedded**: `a=3.6,  b=1.20,  c=2.5,  d=0.32`\n     *(Notice `c = 2.5` for ALL three modes! `a` increases `2.4 → 3.0 → 3.6` (+0.6 steps!); `b` increases `1.05 → 1.12 → 1.20`; `d` drops `0.38 → 0.35 → 0.32` (−0.03 steps!).)*\n   - **Intermediate COCOMO**: Adds **15 Cost Drivers** grouped into 4 categories (Product, Hardware/Platform, Personnel, Project) multiplied together into the **Effort Adjustment Factor (`EAF`)**:\n     **`E_int = a_i × (KLOC)^(b_i) × EAF`** where Intermediate `a_i = 3.2 (Org), 3.0 (Semi), 2.8 (Emb)` and same `b_i = 1.05, 1.12, 1.20`! *(Typical EAF ≈ 0.9–1.4; nominal = 1.0).* *(Note: **COCOMO II (2000)** modernizes this for Agile/reuse/Object Points!)*\n   - **Detailed COCOMO**: Applies cost-driver multipliers *phase-by-phase* (Requirements, Design, Code, Test).\n\n3. **Risk Management, Risk Exposure & RMMM**:\n   - **Reactive Risk Strategy** (*\"Indiana Jones / firefighting\"*): Wait until crisis hits, scramble resources.\n   - **Proactive Risk Strategy (Preferred)**: Identify → Analyze → Prioritize → Plan mitigation *before* coding begins.\n   - **Risk Categories**: **Project** (budget, schedule, staff turnover), **Technical** (design/interface/tech immaturity), **Business** (market, strategic, regulatory changes).\n   - **Risk Exposure (`RE` — Expected Monetary Loss)**:\n     **`RE = P × C`** where `P` = probability of occurrence (`0..1`), `C` = cost/impact if it occurs (in ₹ / days). Rank risks highest-RE first and focus on top ~80% (**Risk Cut-off Line**).\n   - **RMMM Plan (Pressman)**:\n     - **R — Risk Mitigation** *(Proactive avoidance)*: Actions taken **BEFORE** the risk occurs to cut probability `P` or impact `C` (e.g., cross-training backups, early POC benchmark, SLA penalty clauses).\n     - **M — Risk Monitoring** *(Tracking triggers)*: Watch **warning indicators** continuously (e.g., attrition chatter, sprint slip > 10%, API latency creeping up).\n     - **M — Risk Management & Contingency** *(Reactive Plan B)*: Execute *ONLY if* mitigation fails and the risk actually materializes (e.g., activate backup vendor, hire contractor, cut non-essential scope).\n   - **Brooks's Law (Staffing Check)**: `n` engineers have **`n(n − 1) ÷ 2`** pairwise communication paths! Going from 5 → 10 engineers doubles headcount (2×) but **4.5×** communication channels (`10 → 45`)!",
        keyDetails: [
          "**FP vs LOC**: **Function Points** are **programming-language independent** and computable *early* from SRS/requirements! **LOC** is language-dependent and known accurately only *after* coding.",
          "**FP Formula & Bounds**: `UFP = ∑(Count × Weight)`, `CAF = 0.65 + 0.01 × ∑F_i` (`0 ≤ ∑F_i ≤ 70` ⇒ **`0.65 ≤ CAF ≤ 1.35`**!), **`FP = UFP × CAF`**. Avg weights: **EI=4, EO=5, EQ=4, ILF=10, EIF=7**.",
          "**Basic COCOMO Trick Pattern**: `c_b = 2.5` ALWAYS; `a_b = 2.4 / 3.0 / 3.6` (+0.6); `d_b = 0.38 / 0.35 / 0.32` (−0.03); `b_b = 1.05 / 1.12 / 1.20`!",
          "**Intermediate COCOMO `a_i` Shift**: Note **`a_i = 3.2 (Organic), 3.0 (Semi), 2.8 (Embedded)`**—unlike Basic (`2.4, 3.0, 3.6`), `a_i` *decreases* from Organic to Embedded while `b_i` increases!",
          "**Nonlinear Effort Trap**: Because `b > 1` (`1.05..1.20`), doubling project size **more than doubles** effort (`2^1.20 ≈ 2.30×` in Embedded mode!).",
          "**Risk Exposure (`RE = P × C`)**: A low-probability catastrophic risk (`0.1 × ₹1 Cr = ₹10 L`) has **higher RE** than a likely tiny annoyance (`0.8 × ₹50k = ₹40k`)!",
          "**RMMM Triad**: **Mitigation** = *before* (reduce P/C); **Monitoring** = *track indicators*; **Management/Contingency** = *Plan B if it actually happens*."
        ],
        workedExample: {
          title: "Full Worked Numericals: Function Points (FP), COCOMO Basic & Risk Exposure (RE)",
          scenario:
            "Part A — **Function Point (FP) Calculation**:\n  A broker MIS module has: 4 Simple EI (`3`), 2 Avg EI (`4`), 3 Avg EO (`5`), 1 Complex EO (`7`), 5 Simple EQ (`3`), 2 Avg ILF (`10`), 1 Simple EIF (`5`). The 14 GSC ratings sum to **`∑F_i = 40`**.\n  • `EI = 4(3) + 2(4) = 20`\n  • `EO = 3(5) + 1(7) = 22`\n  • `EQ = 5(3)        = 15`\n  • `ILF = 2(10)      = 20`\n  • `EIF = 1(5)       =  5`\n  • **`UFP`** = `20 + 22 + 15 + 20 + 5 =` **82**\n  • **`CAF`** = `0.65 + 0.01 × 40 =` **1.05**\n  • **`FP`**  = `82 × 1.05 =` **86.10 FP** *(At 8 FP/PM productivity ⇒ `86.1 ÷ 8 =` **10.76 PM** effort!)*\n\nPart B — **Basic COCOMO for `32 KLOC` (Exact Embedded Check + Organic)**:\n  • **Organic** (`a=2.4, b=1.05, c=2.5, d=0.38`):\n    - `E = 2.4 × 32^1.05 =` **91.33 PM**\n    - `D = 2.5 × 91.33^0.38 =` **13.90 months**\n    - `Staff P = 91.33 ÷ 13.90 =` **6.57 ≈ 7 persons**\n  • **Embedded** (`a=3.6, b=1.20, c=2.5, d=0.32` — *Notice `32^1.20 = (2^5)^1.2 = 2^6 = 64` EXACT!*):\n    - `E = 3.6 × 64 =` **230.40 PM** *(2.5× Organic effort for the SAME 32 KLOC!)*\n    - `D = 2.5 × 230.40^0.32 =` **14.25 months**\n    - `Staff P = 230.40 ÷ 14.25 =` **16.16 ≈ 16 persons**\n\nPart C — **Risk Exposure Prioritization (`RE = P × C`)**:\n  • R1: Key architect resigns (`P = 0.25, C = ₹20,00,000`) → `RE =` **₹5,00,000** *(Priority #1!)*\n  • R2: Regulatory schema change (`P = 0.40, C = ₹12,00,000`) → `RE =` **₹4,80,000** *(Priority #2)*\n  • R3: Third-party KYC API delay (`P = 0.60, C = ₹5,00,000`) → `RE =` **₹3,00,000** *(Priority #3)*\n  • R4: Minor UAT outage (`P = 0.15, C = ₹8,00,000`) → `RE =` **₹1,20,000** *(Low — accept/monitor)*",
          expectedOutcome:
            "FP yields **86.10 FP**; Basic COCOMO shows why the exact same `32 KLOC` explodes from **91.33 PM (Organic)** to **230.40 PM (Embedded)**; Risk Exposure ranks R1 (`₹5L`) ahead of higher-probability R3 (`₹3L`)."
        },
        visual: {
          title: "Basic COCOMO Coefficients Matrix (a_b, b_b, c_b, d_b)",
          caption:
            "Standard Boehm (1981) Basic COCOMO parameters: notice `c_b = 2.5` is constant while `a_b, b_b` climb and `d_b` drops.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Organic", "Semi-Detached", "Embedded"],
            colHeaders: ["a_b (Effort)", "b_b (Scale Exp)", "c_b (Time)", "d_b (Time Exp)"],
            cells: [
              [
                { value: "2.4", highlight: "success" },
                { value: "1.05", highlight: "success" },
                { value: "2.5", highlight: "accent" },
                { value: "0.38", highlight: "dim" },
              ],
              [
                { value: "3.0", highlight: "warn" },
                { value: "1.12", highlight: "warn" },
                { value: "2.5", highlight: "accent" },
                { value: "0.35", highlight: "dim" },
              ],
              [
                { value: "3.6", highlight: "accent" },
                { value: "1.20", highlight: "accent" },
                { value: "2.5", highlight: "accent" },
                { value: "0.32", highlight: "dim" },
              ],
            ],
            footnote: "E = a_b × (KLOC)^(b_b) [PM]  |  D = c_b × E^(d_b) [Months]  |  Staff = E / D  |  Intermediate adds × EAF (a_i: 3.2 / 3.0 / 2.8)",
          },
          components: [
            { label: "a_b (+0.6 steps)", desc: "2.4 (Organic) → 3.0 (Semi-Detached) → 3.6 (Embedded)." },
            { label: "b_b (> 1.0)", desc: "Diseconomy of scale exponent: effort grows super-linearly with KLOC." },
            { label: "c_b (constant 2.5)", desc: "Identical constant across all three Basic COCOMO modes." },
            { label: "d_b (−0.03 steps)", desc: "0.38 → 0.35 → 0.32; smaller exponent reflects larger parallel teams." },
          ],
          walkthroughSteps: [
            "Pick the mode row first based on team familiarity, size, and hardware/regulatory coupling.",
            "Plug `KLOC` into `E = a_b × KLOC^(b_b)` to get total Effort in Person-Months (remember: multiply by `EAF` in Intermediate mode!).",
            "Feed `E` into `D = 2.5 × E^(d_b)` to obtain nominal schedule duration in calendar months.",
            "Divide `E ÷ D` to compute average team size (never compress `D` arbitrarily without risking Brooks's Law overhead!).",
          ],
        },
        extraVisuals: [
          {
            title: "Risk Exposure Matrix (Probability × Cost/Impact) — RMMM Triage",
            caption: "Combine probability `P` and loss `C` (`RE = P × C`) to focus mitigation budgets on red/amber high-exposure cells.",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["High P (>0.5)", "Med P (0.2–0.5)", "Low P (<0.2)"],
              colHeaders: ["Low Impact", "Med Impact", "High Impact"],
              cells: [
                [
                  { value: "Monitor", highlight: "warn" },
                  { value: "Mitigate", highlight: "warn" },
                  { value: "CRITICAL", highlight: "accent" },
                ],
                [
                  { value: "Accept", highlight: "dim" },
                  { value: "Monitor", highlight: "warn" },
                  { value: "Mitigate", highlight: "accent" },
                ],
                [
                  { value: "Accept", highlight: "dim" },
                  { value: "Accept", highlight: "dim" },
                  { value: "Plan B", highlight: "warn" },
                ],
              ],
              footnote: "RE = P × C  |  Focus active Mitigation + Contingency planning on top risks above the Risk Cut-Off Line!",
            },
            components: [
              { label: "CRITICAL (High P, High C)", desc: "Immediate mitigation + weekly monitoring + pre-funded contingency (Plan B)." },
              { label: "Plan B (Low P, High C)", desc: "Catastrophic rare risks (e.g., DC outage) require DR/backup plans despite low P." },
              { label: "Accept (Low P, Low C)", desc: "Document in register; spend zero budget over-engineering minor risks." },
            ],
            walkthroughSteps: [
              "Score every risk with probability `P` (0..1) and monetary/schedule loss `C`.",
              "Multiply `RE = P × C` and sort descending to draw the Risk Cut-Off Line.",
              "Write Mitigation (prevent), Monitoring (early trigger), and Management (Plan B) inside the RMMM plan.",
            ],
          },
        ],
        comparisonTable: {
          title: "Function Point (FP) Standard Complexity Weighting Table (IFPUG / Albrecht)",
          headers: ["Component Type", "Simple", "Average (Memorize!)", "Complex", "Quick Meaning"],
          rows: [
            ["EI (External Input)", "3", "4", "6", "Data/control entering app (forms, add/edit APIs)"],
            ["EO (External Output)", "4", "5", "7", "Output with *derived math / updated store* (reports)"],
            ["EQ (External Inquiry)", "3", "4", "6", "Direct input→lookup→output, *no derived calculation*"],
            ["ILF (Internal Logical File)", "7", "10", "15", "Logical table/store *maintained inside* boundary"],
            ["EIF (External Interface File)", "5", "7", "10", "Logical store *read-only*, owned by external app"],
          ],
        },
        examples: [
          {
            title: "Python Estimator: Function Points + Basic & Intermediate COCOMO",
            description: "Runnable estimator verifying every exact numerical calculation in this chapter.",
            language: "python",
            code:
              "# 1. Function Point Analysis\n" +
              "ufp = (4*3 + 2*4) + (3*5 + 1*7) + (5*3) + (2*10) + (1*5)\n" +
              "sum_fi = 40\n" +
              "caf = 0.65 + 0.01 * sum_fi\n" +
              "fp = ufp * caf\n" +
              "print(f'UFP={ufp} | CAF={caf:.2f} | FP={fp:.2f}')\n\n" +
              "# 2. Basic COCOMO (32 KLOC)\n" +
              "for mode, (a, b, c, d) in {\n" +
              "    'Organic':       (2.4, 1.05, 2.5, 0.38),\n" +
              "    'Semi-Detached': (3.0, 1.12, 2.5, 0.35),\n" +
              "    'Embedded':      (3.6, 1.20, 2.5, 0.32),\n" +
              "}.items():\n" +
              "    E = a * (32 ** b)\n" +
              "    D = c * (E ** d)\n" +
              "    print(f'{mode:13s}: E={E:6.2f} PM | D={D:5.2f} mo | Staff={E/D:5.2f}')\n\n" +
              "# 3. Intermediate COCOMO (50 KLOC Organic, EAF = 1.15 * 1.15 * 0.86)\n" +
              "eaf = 1.15 * 1.15 * 0.86\n" +
              "e_int = 3.2 * (50 ** 1.05) * eaf\n" +
              "print(f'Int Organic 50 KLOC: EAF={eaf:.4f} | E={e_int:.2f} PM')",
            output:
              "UFP=82 | CAF=1.05 | FP=86.10\n" +
              "Organic      : E= 91.33 PM | D=13.90 mo | Staff= 6.57\n" +
              "Semi-Detached: E=145.51 PM | D=14.29 mo | Staff=10.18\n" +
              "Embedded     : E=230.40 PM | D=14.25 mo | Staff=16.16\n" +
              "Int Organic 50 KLOC: EAF=1.1373 | E=221.29 PM",
          },
        ],
        prosCons: {
          advantages: [
            "Function Points work *before* coding begins, independent of programming language, making outsourcing bids comparable.",
            "COCOMO captures realistic super-linear diseconomy of scale (`b > 1`) and schedule compression limits.",
            "RMMM transforms vague worry into ranked `RE = P × C` budgets with proactive early triggers.",
          ],
          disadvantages: [
            "Basic COCOMO ignores team skill, tooling, reliability, and reuse—requiring Intermediate/COCOMO II EAF adjustments.",
            "Counting FP involves subjective complexity ratings (Simple/Avg/Complex) across analysts.",
            "Risk probabilities `P` are often rough estimates unless calibrated from historical project logs.",
          ],
          useCases: [
            "FP: Fixed-price IT RFPs, outsourcing vendor billing, comparing Java vs Python vs low-code productivity.",
            "COCOMO: Large public-sector/defense/banking project sizing and schedule feasibility checks.",
            "RMMM: Multi-quarter core-banking migrations, cloud cutovers, and regulatory go-lives.",
          ],
        },
        examPoints: [
          "**FP Average Weights**: **EI=4, EO=5, EQ=4, ILF=10, EIF=7**; **`CAF = 0.65 + 0.01 × ∑F_i`** (`0.65 ≤ CAF ≤ 1.35`); **`FP = UFP × CAF`**.",
          "**EO vs EQ Trap**: Both display data outward—**EO** includes *derived calculations / totals / updates internal state*; **EQ** is *pure lookup/retrieval* with zero math!",
          "**Basic COCOMO**: Organic `(2.4, 1.05, 2.5, 0.38)`, Semi `(3.0, 1.12, 2.5, 0.35)`, Embedded `(3.6, 1.20, 2.5, 0.32)`. **Intermediate**: `E = a_i × KLOC^b × EAF` with `a_i = 3.2 / 3.0 / 2.8`!",
          "**Effort Shortcut**: `32^1.20 = (2^5)^1.20 = 2^6 = 64` → Embedded 32 KLOC = `3.6 × 64 = 230.40 PM` *exactly*!",
          "**Risk Exposure**: **`RE = P × C`**. **RMMM** = **Mitigation** (proactive *before*), **Monitoring** (track indicators), **Management/Contingency** (Plan B *after*).",
          "**Brooks's Law**: Adding staff to a late project makes it *later*—communication overhead scales quadratically as **`n(n−1)/2`**!",
        ],
        relatedConceptIds: ["se-spiral-rad", "se-maintenance-quality", "se-sdlc-classic"],
        quickRevision: [
          {
            id: "se-est-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Function Points",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A project has **10 Average EI (`w=4`)**, **6 Simple EO (`w=4`)**, **4 Complex EQ (`w=6`)**, **3 Average ILF (`w=10`)**, and **2 Simple EIF (`w=5`)**. If the 14 General System Characteristics sum to **`∑F_i = 35`**, what is the adjusted **Function Point (FP)** count?",
            options: ["98.0", "112.0", "128.0", "140.8"],
            correctOptionIndex: 2,
            optionExplanations: [
              "98 misses the 30 points contributed by the 3 Average ILFs (`3 × 10 = 30`).",
              "112 misses part of EO/EIF calculations.",
              "Correct! `UFP = 10(4) + 6(4) + 4(6) + 3(10) + 2(5) = 40 + 24 + 24 + 30 + 10 = 128`. `CAF = 0.65 + 0.01(35) = 1.00`. `FP = 128 × 1.00 = 128.0`!",
              "140.8 wrongly uses `CAF = 1.10` (`∑F_i = 45`) instead of `1.00`.",
            ],
            answer: "128.0",
            explanation:
              "When `∑F_i = 35` (exact midpoint of `0..70`), `CAF = 0.65 + 0.35 = 1.00`, so `FP = UFP = 40 + 24 + 24 + 30 + 10 = 128.0`!",
          },
          {
            id: "se-est-q2",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "COCOMO Basic",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Using the **Basic COCOMO** model in **Embedded Mode** (`a_b = 3.6, b_b = 1.20`), what is the estimated development **Effort (`E`)** for a **32 KLOC** real-time trading switch?",
            options: ["91.33 PM", "115.20 PM", "145.51 PM", "230.40 PM"],
            correctOptionIndex: 3,
            optionExplanations: [
              "91.33 PM is the *Organic* mode effort (`2.4 × 32^1.05`).",
              "115.20 PM is half of 230.40 (arithmetic error using `32` instead of `64`).",
              "145.51 PM is the *Semi-Detached* mode effort (`3.0 × 32^1.12`).",
              "Correct! `32^1.20 = (2^5)^1.20 = 2^6 = 64`. Thus `E = 3.6 × 64 = 230.40` Person-Months exactly!",
            ],
            answer: "230.40 PM",
            explanation:
              "Nice exam shortcut: recognize `32 = 2^5`, so `32^1.20 = 2^(5×1.20) = 2^6 = 64`. Multiply `3.6 × 64 = 230.40 PM` without even a calculator!",
          },
          {
            id: "se-est-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "COCOMO Modes",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which statement accurately contrasts **Intermediate COCOMO** against **Basic COCOMO**?",
            options: [
              "Intermediate removes KLOC entirely and replaces it with Function Points.",
              "Intermediate multiplies nominal effort by an Effort Adjustment Factor (EAF) derived from 15 product/platform/personnel/project cost drivers.",
              "Intermediate keeps `a_i = 2.4` across all three modes and sets `b = 1.0`.",
              "Intermediate ignores development time and staffing formulas completely.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "COCOMO still uses KLOC; Function Points are Albrecht's separate model (though FP can be converted to KLOC via backfiring).",
              "Correct! Intermediate COCOMO adds **15 Cost Drivers** whose product forms **`EAF`**: `E = a_i × (KLOC)^(b_i) × EAF` (with `a_i = 3.2, 3.0, 2.8`).",
              "Intermediate uses `a_i = 3.2` (Organic), `3.0` (Semi), `2.8` (Embedded) and keeps `b = 1.05, 1.12, 1.20`.",
              "Duration `D = c_b × E^(d_b)` and Staff `E / D` apply directly using the adjusted `E`.",
            ],
            answer: "Intermediate multiplies nominal effort by an Effort Adjustment Factor (EAF) derived from 15 product/platform/personnel/project cost drivers.",
            explanation:
              "Basic = size + mode only; Intermediate = adds **15 Cost Drivers (EAF)**; Detailed = applies cost drivers phase-by-phase.",
          },
          {
            id: "se-est-q4",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Risk Exposure",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Risk A has a **60% probability** of causing a **₹5 lakh** delay; Risk B has a **25% probability** of causing a **₹20 lakh** compliance penalty. Which risk has the HIGHER **Risk Exposure (`RE`)**, and by how much?",
            options: [
              "Risk A is higher by ₹2 lakh",
              "Risk B is higher by ₹2 lakh",
              "Both have identical RE of ₹3 lakh",
              "Risk B is higher by ₹15 lakh",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `RE(A) = 0.60 × 5 = ₹3 lakh`, which is *lower* than `RE(B)`.",
              "Correct! `RE(A) = 0.60 × ₹5L = ₹3.0L`; `RE(B) = 0.25 × ₹20L = ₹5.0L`. Risk B exceeds Risk A by **₹2 lakh** despite lower probability!",
              "`RE(A) = ₹3L`, but `RE(B) = ₹5L`, not ₹3L.",
              "₹15L simply subtracts raw impacts (`₹20L − ₹5L`), ignoring probability weighting!",
            ],
            answer: "Risk B is higher by ₹2 lakh",
            explanation:
              "Always rank using `RE = P × C`: `RE(A) = ₹3L`, `RE(B) = ₹5L` ⇒ Risk B takes higher mitigation priority (`+₹2L`).",
          },
          {
            id: "se-est-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "RMMM & Brooks's Law",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In Pressman's **RMMM** plan, cross-training a junior engineer on a critical payment module *months before* the lead architect considers resigning is an example of **Risk ________**, whereas activating a pre-vetted contractor *after* the resignation occurs is **Risk ________**.",
            options: [
              "Monitoring; Mitigation",
              "Mitigation; Management (Contingency)",
              "Acceptance; Elimination",
              "Escalation; Regression",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Monitoring tracks warning signs (e.g., team morale/attrition signals); cross-training actively reduces impact *before* loss.",
              "Correct! **Mitigation** = proactive steps *before* the risk hits to cut `P` or `C`; **Management/Contingency** = reactive Plan B *after* the risk materializes!",
              "Cross-training isn't passive Acceptance, and hiring after departure isn't Elimination.",
              "Escalation/Regression are not the RMMM triad phases.",
            ],
            answer: "Mitigation; Management (Contingency)",
            explanation:
              "RMMM = **Mitigation** (prevent/reduce *before*), **Monitoring** (watch *triggers*), **Management/Contingency** (execute *Plan B* if it occurs).",
          },
        ],
      },
    ],
  },
];
