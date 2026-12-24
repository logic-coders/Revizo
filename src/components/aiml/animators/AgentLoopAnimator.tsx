"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const STAGES: AnimatorStage[] = [
  {
    label: "1. Goal + Tools",
    title: "User Request Enters With Typed Tool Schemas",
    narration:
      "User asks: 'Refund order #8821 if damaged and post a Slack update.' The orchestrator sends the prompt plus strict JSON schemas for only the allowed tools.",
    accent: "blue",
  },
  {
    label: "2. LLM Plans",
    title: "LLM Emits Structured Tool Call JSON (Does NOT Execute Code!)",
    narration:
      "Crucial truth: the LLM NEVER touches your database directly. It only outputs a typed JSON request asking your app to run get_order(order_id='8821').",
    accent: "purple",
  },
  {
    label: "3. Execute Tool",
    title: "Your Backend Validates Policy & Runs Postgres Query",
    narration:
      "Your code checks user OBO auth, validates Pydantic schema, executes SQL safely, and returns real JSON: { amount: 145.00, status: 'damaged' }.",
    accent: "green",
  },
  {
    label: "4. HITL Gate",
    title: "Risk Check Pauses Before High-Impact Write (> $100)!",
    narration:
      "Agent next proposes refund_order(order_id='8821', amount=145). Deterministic guardrail intercepts (> $100 requires human approval), saves Postgres checkpoint, and pings Slack!",
    accent: "amber",
  },
  {
    label: "5. Resume + Done",
    title: "Human Clicks Approve → Idempotent Action → Final Answer",
    narration:
      "After manager clicks Approve 3 hours later, the graph resumes from the exact checkpoint with an Idempotency-Key so retries never double-refund, then posts the summary!",
    accent: "green",
  },
];

const COSTS = [
  { tok: "420 tok", cost: "$0.0006", step: "Step 1/5" },
  { tok: "590 tok", cost: "$0.0011", step: "Step 2/5" },
  { tok: "760 tok", cost: "$0.0015", step: "Step 3/5" },
  { tok: "980 tok", cost: "$0.0021", step: "Paused ($0 idle!)" },
  { tok: "1,190 tok", cost: "$0.0026", step: "Complete ✓" },
];

export default function AgentLoopAnimator() {
  return (
    <AnimatorShell
      badge="Interactive Agent Execution Trace"
      title="How a Production AI Agent Actually Works (Real Order Refund Task)"
      subtitle="See how the LLM thinks, calls typed tools, hits a $100 human approval gate, and resumes crash-safely"
      stages={STAGES}
      intervalMs={3100}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          <div className="rag-metrics-strip" style={{ marginBottom: 10 }}>
            <span>Loop Step: <strong>{COSTS[step].step}</strong></span>
            <span>Cumulative Tokens: <strong>{COSTS[step].tok}</strong></span>
            <span>Total Cost: <strong>{COSTS[step].cost}</strong></span>
            <span>Max Step Budget: <strong>5 / 8</strong></span>
          </div>

          {step === 0 && (
            <div className="rag-mock-split">
              <div className="rag-code-box">
                <div className="rag-box-lbl">USER TASK</div>
                <pre>{`"Refund order #8821 if marked damaged
and notify #ops-refunds in Slack."`}</pre>
              </div>
              <div className="rag-code-box">
                <div className="rag-box-lbl">ALLOWED TOOL SCHEMAS (3 tools only)</div>
                <pre>{`1. get_order(order_id: str) -> Order
2. issue_refund(order_id: str, amount: float)
3. post_slack(channel: str, text: str)`}</pre>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="rag-code-box">
              <div className="rag-box-lbl" style={{ color: "#c4b5fd" }}>LLM Output (finish_reason: &quot;tool_calls&quot;)</div>
              <pre>{`{
  "thought": "First inspect order #8821 before deciding on refund.",
  "tool_call": {
    "id": "call_9a2f",
    "name": "get_order",
    "arguments": { "order_id": "8821" }
  }
}`}</pre>
              <div className="rag-tip-line">LLMs emit text JSON. Your runtime owns credentials, execution, retries, and timeouts!</div>
            </div>
          )}

          {step === 2 && (
            <div className="rag-mock-split">
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr"><span>✓ Guardrail Checks Passed</span><span>4ms</span></div>
                <p>• User OBO JWT valid (support_agent role)<br />• Pydantic schema OK<br />• Read-only query allowed automatically</p>
              </div>
              <div className="rag-code-box">
                <div className="rag-box-lbl">Observation Returned to Agent</div>
                <pre>{`{
  "order_id": "8821",
  "amount_usd": 145.00,
  "status": "DAMAGED_IN_TRANSIT",
  "already_refunded": false
}`}</pre>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rag-chunk-card amber">
              <div className="rag-chunk-hdr"><span>⏸ HITL INTERRUPT — Policy Rule Triggered!</span><span className="rag-chip-amber">amount $145 &gt; $100 cap</span></div>
              <p>
                Agent proposed <code>issue_refund(order_id=&quot;8821&quot;, amount=145.00)</code>. Because <code>amount &gt; $100</code>, deterministic policy <strong>blocks auto-execution</strong>, persists state to Postgres (<code>thread_id=&quot;rf_8821&quot;</code>), frees the worker container (<strong>$0/hr while waiting!</strong>), and sends an interactive Slack Approve/Reject button to Finance.
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="rag-answer-card">
              <div className="rag-box-lbl">Resumed From Checkpoint → Completed ✓</div>
              <p>
                1. Manager approved via signed webhook.<br />
                2. Executed <code>issue_refund(..., idempotency_key=&quot;rf_8821&quot;)</code> → Stripe <code>re_992a</code>.<br />
                3. Posted summary to <code>#ops-refunds</code>.<br />
                4. Audit log stored with full tool trace + human approver ID.
              </p>
              <div className="rag-citation-chip">✅ Done · Zero double-refunds · Full OTel trace linked</div>
            </div>
          )}
        </div>
      )}
    />
  );
}
