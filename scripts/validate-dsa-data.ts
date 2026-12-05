import fs from "node:fs";
import path from "node:path";
import type { CoreCSVisualDiagram } from "../src/types/core-cs";
import type { DSAApproach, DSACodingProblem } from "../src/types/dsa";

const VALID_VISUAL_KINDS = new Set([
  "memory-array",
  "state-steps",
  "sequence",
  "linked-nodes",
  "stack-queue",
  "tree",
  "graph",
  "gantt-timeline",
  "matrix-dp",
  "architecture-flow",
  "table-transform",
]);

const PLACEHOLDER_RE = /(\bTODO\b|\bFIXME\b|Your code goes here|\/\/\s*your code|coming soon|placeholder|not implemented)/i;

function assertVisual(v: CoreCSVisualDiagram, label: string, errors: string[]) {
  if (!v || !v.title?.trim()) errors.push(`${label}: missing visual title`);
  if (!v?.spec || !VALID_VISUAL_KINDS.has(v.spec.kind)) {
    errors.push(`${label}: invalid visual.spec.kind=${String(v?.spec?.kind)}`);
    return;
  }
  if (!Array.isArray(v.components) || v.components.length < 2) {
    errors.push(`${label}: visual.components must have >= 2 items`);
  }
  if (!Array.isArray(v.walkthroughSteps) || v.walkthroughSteps.length < 2) {
    errors.push(`${label}: visual.walkthroughSteps must have >= 2 steps`);
  }
  const spec = v.spec;
  if (spec.kind === "tree" || spec.kind === "graph") {
    const ids = new Set(spec.nodes.map((n) => n.id));
    for (const e of spec.edges) {
      if (!ids.has(e.from) || !ids.has(e.to)) {
        errors.push(`${label}: ${spec.kind} edge ${e.from}->${e.to} references missing node id`);
      }
    }
  }
  if (spec.kind === "memory-array" && (!Array.isArray(spec.cells) || spec.cells.length === 0)) {
    errors.push(`${label}: memory-array cells empty`);
  }
  if (spec.kind === "state-steps" && (!Array.isArray(spec.steps) || spec.steps.length === 0)) {
    errors.push(`${label}: state-steps steps empty`);
  }
  if (spec.kind === "linked-nodes" && (!Array.isArray(spec.nodes) || spec.nodes.length === 0)) {
    errors.push(`${label}: linked-nodes empty`);
  }
  if (spec.kind === "stack-queue" && !Array.isArray(spec.items)) {
    errors.push(`${label}: stack-queue items missing`);
  }
  if (spec.kind === "matrix-dp" && (!Array.isArray(spec.cells) || spec.cells.length === 0)) {
    errors.push(`${label}: matrix-dp cells empty`);
  }
}

function assertApproach(a: DSAApproach, kind: "bruteForce" | "optimized", slug: string, expectedClassNames: string[], errors: string[]) {
  const ctx = `${slug}.${kind}`;
  if (!a?.label?.trim()) errors.push(`${ctx}: missing label`);
  if (!a?.intuition?.thinking || a.intuition.thinking.trim().length < 25) errors.push(`${ctx}: shallow thinking`);
  if (!a?.intuition?.coreIdea || a.intuition.coreIdea.trim().length < 25) errors.push(`${ctx}: shallow coreIdea`);
  if (!a?.intuition?.whyItWorks || a.intuition.whyItWorks.trim().length < 20) errors.push(`${ctx}: shallow whyItWorks`);
  if (kind === "optimized") {
    if (!a.intuition.bruteForceBottleneck?.trim()) errors.push(`${ctx}: missing bruteForceBottleneck`);
    if (!a.intuition.eliminatedWork?.trim()) errors.push(`${ctx}: missing eliminatedWork`);
    if (!a.intuition.techniqueUsed?.trim()) errors.push(`${ctx}: missing techniqueUsed`);
    if (!a.intuition.comparisonWithBruteForce?.trim()) errors.push(`${ctx}: missing comparisonWithBruteForce`);
  }
  assertVisual(a.visual, `${ctx}.visual`, errors);
  if (!Array.isArray(a.algorithm?.steps) || a.algorithm.steps.length < 3) errors.push(`${ctx}: algorithm.steps < 3`);
  if (!a.algorithm?.pseudocode || a.algorithm.pseudocode.trim().length < 20) errors.push(`${ctx}: missing pseudocode`);
  for (const lang of ["cpp", "java"] as const) {
    const code = a.code?.[lang] || "";
    if (code.trim().length < 50) errors.push(`${ctx}: ${lang} code too short`);
    if (PLACEHOLDER_RE.test(code)) errors.push(`${ctx}: ${lang} contains placeholder comment`);
    for (const cls of expectedClassNames) {
      if (!code.includes(cls)) {
        errors.push(`${ctx}: ${lang} missing expected symbol/class '${cls}'`);
      }
    }
  }
  if (!Array.isArray(a.code?.lineByLineNotes) || a.code.lineByLineNotes.length < 2) {
    errors.push(`${ctx}: lineByLineNotes < 2`);
  }
  if (!a.complexity?.time?.trim() || !a.complexity?.space?.trim()) {
    errors.push(`${ctx}: missing complexity time/space`);
  }
  if (!a.complexity?.timeExplanation?.trim() || !a.complexity?.spaceExplanation?.trim()) {
    errors.push(`${ctx}: missing complexity explanations`);
  }
}

async function main() {
  const batchArg = process.argv[2];
  if (!batchArg) {
    console.error("Usage: npx tsx scripts/validate-dsa-data.ts <01..24|all>");
    process.exit(1);
  }

  const targets =
    batchArg === "all"
      ? Array.from({ length: 21 }, (_, i) => String(i + 4).padStart(2, "0"))
      : [batchArg.padStart(2, "0")];

  let totalChecked = 0;
  const allErrors: string[] = [];

  for (const bNum of targets) {
    const jsonPath = path.join(process.cwd(), "scripts/dsa-specs", `batch_${bNum}.json`);
    const tsPath = path.join(process.cwd(), "src/data/dsa/batches", `batch-${bNum}.ts`);
    if (!fs.existsSync(tsPath)) {
      allErrors.push(`Missing batch TS file: ${tsPath}`);
      continue;
    }

    const expected = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as Array<{
      seq: number;
      slug: string;
      title: string;
      topicId: string;
      difficultyLabel: string;
      extracted: { starterCpp: string; starterJava: string };
    }>;

    const mod = await import(tsPath);
    const exportKey = `DSA_BATCH_${bNum}`;
    const actual = (mod[exportKey] || mod.default) as DSACodingProblem[];
    if (!Array.isArray(actual)) {
      allErrors.push(`${tsPath}: must export ${exportKey}: DSACodingProblem[]`);
      continue;
    }
    if (actual.length !== expected.length) {
      allErrors.push(`batch-${bNum}: expected ${expected.length} problems, got ${actual.length}`);
    }

    const byId = new Map(actual.map((p) => [p.id, p]));
    for (const exp of expected) {
      const p = byId.get(exp.slug);
      if (!p) {
        allErrors.push(`batch-${bNum}: missing problem id '${exp.slug}' (#${exp.seq})`);
        continue;
      }
      totalChecked++;
      if (p.sequenceNumber !== exp.seq) allErrors.push(`${exp.slug}: sequenceNumber ${p.sequenceNumber} != ${exp.seq}`);
      if (p.topicId !== exp.topicId) allErrors.push(`${exp.slug}: topicId ${p.topicId} != ${exp.topicId}`);
      if (p.title !== exp.title) allErrors.push(`${exp.slug}: title '${p.title}' != '${exp.title}'`);
      if (p.difficulty !== exp.difficultyLabel) {
        allErrors.push(`${exp.slug}: difficulty '${p.difficulty}' != '${exp.difficultyLabel}'`);
      }
      if (!p.statement?.summary || p.statement.summary.trim().length < 25) {
        allErrors.push(`${exp.slug}: statement.summary too short`);
      }
      if (!p.statement?.inputFormat?.trim() || !p.statement?.outputFormat?.trim()) {
        allErrors.push(`${exp.slug}: missing inputFormat/outputFormat`);
      }
      if (!Array.isArray(p.statement?.constraints) || p.statement.constraints.length === 0) {
        allErrors.push(`${exp.slug}: missing constraints`);
      }
      if (!Array.isArray(p.statement?.examples) || p.statement.examples.length === 0) {
        allErrors.push(`${exp.slug}: missing examples`);
      } else {
        p.statement.examples.forEach((ex, i) => {
          if (!ex.input?.trim() || !ex.output?.trim()) {
            allErrors.push(`${exp.slug}: example ${i + 1} missing input or output`);
          }
        });
      }

      const classMatches = [...(exp.extracted.starterJava || "").matchAll(/class\s+(\w+)/g)].map((m) => m[1]);
      const requiredClasses = classMatches.filter((c) => !["ListNode", "TreeNode", "Node"].includes(c));

      assertApproach(p.bruteForce, "bruteForce", exp.slug, requiredClasses, allErrors);
      assertApproach(p.optimized, "optimized", exp.slug, requiredClasses, allErrors);

      if (!Array.isArray(p.comparison?.rows) || p.comparison.rows.length < 5) {
        allErrors.push(`${exp.slug}: comparison.rows < 5`);
      }
      if (!p.comparison?.preferableReason?.trim() || !p.comparison?.tradeoffNote?.trim()) {
        allErrors.push(`${exp.slug}: missing comparison preferableReason/tradeoffNote`);
      }
      if (!p.takeaways?.keyConcept?.trim() || !p.takeaways?.algorithmicPattern?.trim()) {
        allErrors.push(`${exp.slug}: missing takeaways keyConcept/algorithmicPattern`);
      }
      if ((p.takeaways?.commonMistakes?.length || 0) < 2) allErrors.push(`${exp.slug}: commonMistakes < 2`);
      if ((p.takeaways?.edgeCases?.length || 0) < 2) allErrors.push(`${exp.slug}: edgeCases < 2`);
      if ((p.takeaways?.interviewTips?.length || 0) < 2) allErrors.push(`${exp.slug}: interviewTips < 2`);
      if ((p.takeaways?.relatedProblemIds?.length || 0) < 1) allErrors.push(`${exp.slug}: relatedProblemIds < 1`);
    }
  }

  if (allErrors.length > 0) {
    console.error(`Validation FAILED (${allErrors.length} issues across ${totalChecked} problems):`);
    for (const err of allErrors.slice(0, 60)) console.error(" -", err);
    if (allErrors.length > 60) console.error(` ... and ${allErrors.length - 60} more`);
    process.exit(1);
  }
  console.log(`Validation PASSED: ${totalChecked} problems validated cleanly.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
