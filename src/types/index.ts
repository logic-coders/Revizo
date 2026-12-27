// Core data types for the Revizo platform

export interface FollowUpQuestion {
  question: string;
  answer: string;
}

export interface FlowStep {
  step: number | string;
  title: string;
  desc?: string;
  icon?: string;
  highlight?: boolean;
}

export interface FlowBranch {
  label: string;
  badgeText?: string;
  description?: string;
  color?: "green" | "amber" | "blue" | "red";
  steps: FlowStep[];
}

export interface AdvancedFeature {
  title: string;
  desc: string;
  icon?: string;
}

export interface SystemFlowDiagram {
  title: string;
  subtitle?: string;
  phase1Label?: string;
  phase3Label?: string;
  convergenceLabel?: string;
  terminalTitle?: string;
  terminalDesc?: string;
  steps: FlowStep[];
  branches?: {
    condition: string;
    options: FlowBranch[];
  };
  postBranchSteps?: FlowStep[];
  advancedFeatures?: AdvancedFeature[];
}

export interface HLDNetworkNode {
  id: string;
  name: string;
  category: "client" | "edge" | "gateway" | "compute" | "cache" | "queue" | "database" | "storage";
  icon: string;
  role: string;
  tech: string;
}

export interface HLDNetworkConnection {
  id: string;
  from: string;
  to: string;
  label: string;
  protocol: string;
  step: number;
  highlight?: boolean;
}

export interface HLDRequestFlowStep {
  step: number;
  title: string;
  action: string;
  connectionId: string;
  fromNodeId: string;
  toNodeId: string;
}

export interface HLDPipelineStage {
  step: number;
  nodeId: string;
  name: string;
  category: "client" | "edge" | "gateway" | "compute" | "cache" | "queue" | "database" | "storage";
  icon: string;
  tech: string;
  role: string;
  action: string;
  protocolToNext?: string;
  arrowLabel?: string;
  latency?: string;
}

export interface HLDEvolutionStage {
  id: string;
  label: string;
  concurrentUsers: string;
  badge: string;
  summary: string;
  activeNodeIds: string[];
  nodeScaleBadges?: Record<string, string>;
}

export interface HLDBlueprintStep {
  num: number;
  title: string;
  detail: string;
  zone: "CLIENT" | "EDGE" | "APP" | "DATA" | "ASYNC" | "MONITORING";
}

export type HLDBlueprintVariant =
  | "acid-ledger"
  | "flash-gate"
  | "realtime-ws"
  | "media-pipeline"
  | "geo-dispatch"
  | "telemetry-stream"
  | "fanout-feed";

export interface HLDBlueprint {
  variant?: HLDBlueprintVariant;
  title: string;
  subtitle: string;
  /** Example request shown below the mobile client (e.g. "POST /orders") */
  clientRequestLabel: string;
  /** CDN edge label (e.g. "Tokyo 12s → 1s") */
  cdnMetric: string;
  /** Rate limiter config & reject code (e.g. "10 tokens · +1/s", "429") */
  rateLimitConfig: string;
  rateLimitCode?: string;
  /** External/downstream service guarded by Circuit Breaker */
  downstreamService: string;
  /** Server subtitle under the 3 app instances */
  appSubtitle?: string;
  /** Cache label + realistic key/TTL sample */
  cacheLabel?: string;
  cacheSample: string;
  /** Shared store label + sample key (sessions, idempotency, distributed locks) */
  sharedStoreLabel: string;
  sharedStoreSample: string;
  /** Shard router label + highlighted shard note (e.g. "order_id % 4", "shard #2") */
  shardRouterLabel?: string;
  shardCount?: number;
  activeShardIndex?: number; // 0..3
  activeShardNote: string;
  /** Object storage note (e.g. "photos → CDN") */
  objectStorageLabel?: string;
  objectStorageNote: string;
  /** Async message queue event name + workers label */
  queueEventLabel: string;
  queueName?: string;
  workersLabel?: string;
  /** Monitoring golden-signals caption */
  monitoringNotes?: {
    latency: string;
    traffic: string;
    errors: string;
    saturation: string;
  };
  /** Step-by-step interactive narration matching numbered badges 1..6 + async/monitoring */
  steps: HLDBlueprintStep[];
}

export interface HLDArchitectureNetwork {
  title: string;
  subtitle: string;
  scenario: string;
  nodes: HLDNetworkNode[];
  connections: HLDNetworkConnection[];
  flowSteps: HLDRequestFlowStep[];
  pipelineStages?: HLDPipelineStage[];
  evolutionStages?: HLDEvolutionStage[];
  blueprint?: HLDBlueprint;
}

export interface UMLClassAttribute {
  visibility: "+" | "-" | "#";
  name: string;
  type: string;
}

export interface UMLClassMethod {
  visibility: "+" | "-" | "#";
  name: string;
  parameters: string;
  returnType: string;
}

export interface UMLClassEntity {
  name: string;
  stereotype?: "interface" | "abstract" | "class" | "enum";
  patternTag?: string;
  description?: string;
  attributes: UMLClassAttribute[];
  methods: UMLClassMethod[];
}

export interface UMLClassRelationship {
  from: string;
  to: string;
  type: "implements" | "extends" | "composition" | "aggregation" | "dependency";
  label?: string;
  multiplicity?: string;
}

export interface LLDClassDiagram {
  title: string;
  subtitle: string;
  designPatterns: string[];
  classes: UMLClassEntity[];
  relationships: UMLClassRelationship[];
}

export interface PenPaperCode {
  title: string;
  designPatterns: string[];
  classDiagramAscii: string;
  language: string;
  code: string;
  explanation: string;
  interviewTalkingPoints: string[];
}

export interface ComparisonTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface SDTopologyNode {
  id: string;
  label: string;
  sub?: string;
  shape: "client" | "cloud" | "server" | "db" | "cache" | "queue" | "shield";
  x: number; // 0..760 viewBox coords
  y: number; // 0..300 viewBox coords
  tone?: "accent" | "success" | "warn" | "danger" | "neutral";
}

export interface SDTopologyEdge {
  from: string;
  to: string;
  label?: string;
  bidirectional?: boolean;
  dashed?: boolean;
  tone?: "accent" | "success" | "warn" | "danger" | "neutral";
}

export interface SDTopologyStep {
  title: string;
  desc: string;
  activeNodeIds: string[];
  activeEdgeIndices: number[];
}

export type SDVisualDiagram =
  | {
      kind: "topology";
      title: string;
      subtitle?: string;
      viewBoxWidth?: number;
      viewBoxHeight?: number;
      nodes: SDTopologyNode[];
      edges: SDTopologyEdge[];
      steps?: SDTopologyStep[];
      callout?: string;
    }
  | {
      kind: "resolution-flow";
      title: string;
      subtitle?: string;
      steps: {
        step: number;
        actorLabel: string;
        actorSub?: string;
        actorIcon: string;
        actionTitle: string;
        edgeToNextLabel?: string;
      }[];
      bypassPaths?: {
        fromStep: number;
        toStep: number;
        label: string;
        tone?: "success" | "warn" | "danger";
      }[];
      footerNote?: string;
    }
  | {
      kind: "sequence";
      title: string;
      subtitle?: string;
      actors: string[];
      messages: {
        step: number;
        from: number;
        to: number;
        label: string;
        note?: string;
        tone?: "accent" | "success" | "warn" | "danger";
        dashed?: boolean;
      }[];
    }
  | {
      kind: "comparison-split";
      title: string;
      subtitle?: string;
      left: {
        title: string;
        badge: string;
        tone: "accent" | "success" | "warn" | "danger";
        nodes: { icon: string; label: string; sub?: string }[];
        summary: string;
      };
      right: {
        title: string;
        badge: string;
        tone: "accent" | "success" | "warn" | "danger";
        nodes: { icon: string; label: string; sub?: string }[];
        summary: string;
      };
    }
  | {
      kind: "bit-ring";
      title: string;
      subtitle?: string;
      mode: "bits" | "hash-ring";
      segments?: {
        label: string;
        value: string;
        sub: string;
        tone?: "accent" | "success" | "warn" | "danger";
      }[];
      ringNodes?: { angleDeg: number; label: string; tone?: "accent" | "success" | "warn" }[];
      ringKeys?: { angleDeg: number; label: string; target: string }[];
    }
  | {
      kind: "packet-lanes";
      title: string;
      subtitle?: string;
      leftEntity: string;
      rightEntity: string;
      lanes: {
        name: string;
        sub: string;
        tone: "accent" | "success" | "warn" | "danger";
        verdict: string;
        packets: { label: string; state: "ok" | "lost" | "stalled" | "wait" }[];
        explanation: string;
      }[];
    }
  | {
      kind: "dual-topology";
      title: string;
      subtitle?: string;
      leftPanel: {
        label: string;
        badge: string;
        tone: "accent" | "success" | "warn" | "danger";
        nodes: { id: string; label: string; sub?: string; shape: SDTopologyNode["shape"]; x: number; y: number }[];
        edges: { from: string; to: string; label?: string; dashed?: boolean; tone?: "accent" | "success" | "warn" | "danger" }[];
        caption: string;
      };
      rightPanel: {
        label: string;
        badge: string;
        tone: "accent" | "success" | "warn" | "danger";
        nodes: { id: string; label: string; sub?: string; shape: SDTopologyNode["shape"]; x: number; y: number }[];
        edges: { from: string; to: string; label?: string; dashed?: boolean; tone?: "accent" | "success" | "warn" | "danger" }[];
        caption: string;
      };
    };

export interface CapacityBreakdown {
  registeredUsers: string;
  dau: string;
  concurrentUsers: string;
  avgRps: string;
  peakRps: string;
  readWriteRatio: string;
  storageEstimate: string;
  bandwidthEstimate: string;
  assumptionsAndMath: string[];
}

export interface TrafficEvolutionStage {
  stage: string;
  concurrentUsers: string;
  rps: string;
  architectureSummary: string;
  componentsAddedOrScaled: string[];
  bottleneckSolved: string;
}

export interface ScalingDecisionDetail {
  technique: string;
  problemSolved: string;
  whereApplied: string;
  howItWorks: string;
  withoutIt: string;
  tradeoffs: string;
}

export interface UnifiedHldSection {
  clarifyingQuestions?: { question: string; impact: string }[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  nfrAchievementTable?: { requirement: string; howAchieved: string }[];
  capacityEstimation?: string;
  capacityBreakdown?: CapacityBreakdown;
  birdEyeArchitecture: string;
  components: { name: string; responsibility: string }[];
  requestFlowSteps?: string[];
  communicationAndDataFlow: string;
  /** Clear explanation of why the API exists, who calls each endpoint, and what guarantees it enforces */
  apiPurpose?: string;
  /** Short crisp corner labels for each API contract box (e.g. "Book Ticket", "Checkout & Pay") */
  apiCardTitles?: string[];
  /** Exact HTTP endpoints, JSON payloads, pagination cursors, idempotency headers & error status codes */
  apiContracts?: string;
  /** Cross-repository deep-dive topic links for technical mechanisms used in this design */
  deepConceptLinks?: { label: string; repo: string; href: string }[];
  databaseAndSchema: string;
  cachingAndMessaging: string;
  capAndConsistencyDecision?: string;
  scalabilityAndReliability: string;
  trafficEvolution?: TrafficEvolutionStage[];
  scalingDecisions?: ScalingDecisionDetail[];
  bottlenecksAndTradeoffs: string;
  futureImprovements: string;
}

export interface UnifiedLldSection {
  hldToLldBridge: string;
  solidPrinciplesApplied: string[];
  designPatternsUsed: {
    pattern: string;
    justification: string;
    problemWithoutPattern?: string;
  }[];
  executionFlow: string;
  extensibilityAndTradeoffs: string;
}

export interface CodeFileItem {
  fileName: string;
  role?: string;
  code: string;
}

export type AiMlAnimatorId =
  | "rag-pipeline"
  | "vector-db-hnsw"
  | "chunking-compare"
  | "doc-parsing"
  | "hybrid-rerank"
  | "rag-eval"
  | "agent-loop"
  | "mcp-discovery"
  | "langgraph-state"
  | "lora-vs-rag"
  | "attention-tokens";

export type SchematicIconKind =
  | "db"
  | "doc"
  | "chunks"
  | "vectordb"
  | "retrieved"
  | "response"
  | "cache"
  | "search"
  | "rerank"
  | "graph"
  | "agent"
  | "tool"
  | "memory"
  | "shield"
  | "user"
  | "llm"
  | "router"
  | "web"
  | "image"
  | "eval"
  | "human"
  | "check"
  | "prompt";

export interface SchematicStage {
  id: string;
  label: string;
  sublabel?: string;
  icon: SchematicIconKind;
  /** Optional split input pair shown stacked on the left merging into the next stage */
  stackTop?: { label: string; icon: SchematicIconKind };
  stackBottom?: { label: string; icon: SchematicIconKind };
}

export interface SchematicBracket {
  /** 0-indexed start stage index (inclusive) where the left amber divider sits */
  fromIdx: number;
  /** 0-indexed end stage index (inclusive) where the right amber divider sits */
  toIdx: number;
  label: string;
}

export interface ConceptSchematicSpec {
  title: string;
  badge?: string;
  subtitle?: string;
  stages: SchematicStage[];
  /** Vertical amber divider bars + bottom golden labels (exact clean editorial style) */
  brackets?: SchematicBracket[];
  /** Optional subtle takeaway line under diagram */
  footnote?: string;
}

export type AiMlGuideSection =
  | { kind: "prose"; heading?: string; body: string }
  | { kind: "callout"; tone: "insight" | "example" | "warn" | "memory" | "prod"; title: string; body: string }
  | { kind: "animator"; id: AiMlAnimatorId; caption?: string }
  | { kind: "schematic"; spec: ConceptSchematicSpec; caption?: string }
  | { kind: "visual-steps"; heading?: string; subtitle?: string; steps: { badge: string; title: string; input?: string; transform: string; output?: string; note?: string; tone?: "blue" | "green" | "amber" | "purple" | "red" }[] }
  | { kind: "code"; heading?: string; language: string; code: string; caption?: string }
  | { kind: "table"; heading?: string; table: ComparisonTable }
  | { kind: "xy-plot"; plot: XYPlotSpec };

export interface HandsOnCheck {
  /** Human-readable requirement checked inside the learner's draft */
  label: string;
  /** Regex source string (case-insensitive) that MUST match for pass */
  pattern?: string;
  /** Regex source string (case-insensitive) that MUST NOT match (anti-pattern trap) */
  forbidPattern?: string;
}

export interface HandsOnLab {
  title: string;
  mode: "code-challenge" | "sql-query" | "debug-incident" | "architecture-drill" | "prompt-lab" | "cli-lab";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedMins: number;
  scenario: string;
  language: "java" | "sql" | "python" | "bash" | "yaml" | "json" | "text";
  starterCode: string;
  tasks: string[];
  hints: string[];
  checks: HandsOnCheck[];
  solutionCode: string;
  solutionExplanation: string;
  expectedOutput?: string;
  runLocally?: string;
}

export interface Question {
  id: string;
  question: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Beginner" | "Intermediate" | "Advanced";
  frequency: number; // 1-5 popularity rating
  lastVerified: string; // ISO date string
  questionType?:
    | "Concept"
    | "Fundamentals"
    | "Comparison"
    | "Internal Working"
    | "Code-Based"
    | "Scenario-Based"
    | "Design-Based"
    | "Follow-Up";
  /** Company or interview-source tags (e.g. "Deloitte Interview") */
  sourceTags?: string[];
  answer: {
    quickAnswer: string;
    mentalModel: string;
    whatItIs: string;
    whyItExists: string;
    internalWorking?: string;
    codeDemo: {
      language: string;
      code: string;
      explanation?: string;
    };
    codeFiles?: CodeFileItem[];
    tradeoffs?: string;
    tradeOffs?: string;
    flowDiagram?: SystemFlowDiagram;
    visualDiagrams?: SDVisualDiagram[];
    xyPlots?: XYPlotSpec[];
    aiMlAnimator?: AiMlAnimatorId;
    guideSections?: AiMlGuideSection[];
    hldNetworkFlow?: HLDArchitectureNetwork;
    classDiagram?: LLDClassDiagram;
    penPaperCode?: PenPaperCode;
    unifiedHld?: UnifiedHldSection;
    unifiedLld?: UnifiedLldSection;
    comparisonTable?: ComparisonTable | string;
    followUpQuestions?: FollowUpQuestion[];
    theyMightAskNext?: FollowUpQuestion[];
    usedInProduction: string;
    realWorldApplication?: string;
    importantTakeaways?: string[];
    relatedTopics: (string | { title: string; id: string })[];
  };
}

export interface SubTopic {
  id: string;
  title: string;
  questions: Question[];
}

export interface Category {
  id: string;
  title: string;
  icon?: string;
  subTopics: SubTopic[];
}

export interface SubjectModule {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  categories: Category[];
}

export interface XYPlotSeries {
  label: string;
  color: string;
  dashed?: boolean;
  points: [number, number][];
}

export interface XYPlotAnnotation {
  x: number;
  y: number;
  label: string;
  color?: string;
}

export interface XYPlotSpec {
  title: string;
  subtitle?: string;
  xLabel: string;
  yLabel: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  series: XYPlotSeries[];
  annotations?: XYPlotAnnotation[];
  scatter?: { x: number; y: number; color: string; label?: string }[];
  caption?: string;
}

export interface Subject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  icon: string; // emoji or icon identifier
  difficulty: string;
  totalQuestions: number;
  modules?: SubjectModule[];
  categories: Category[];
  color: string; // primary accent color for the subject
  gradient: string; // gradient CSS for card
}

export interface SearchableItem {
  type: "question" | "subtopic" | "category" | "core-cs-concept" | "core-cs-topic";
  subjectSlug: string;
  subjectTitle: string;
  moduleId?: string;
  moduleTitle?: string;
  categoryId: string;
  categoryTitle: string;
  subTopicId: string;
  subTopicTitle: string;
  questionId?: string;
  questionText?: string;
  difficulty?: string;
  href?: string;
  text: string; // combined searchable text
}
