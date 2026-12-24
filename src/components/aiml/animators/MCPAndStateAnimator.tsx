"use client";

import React from "react";
import AnimatorShell, { AnimatorStage } from "./AnimatorShell";

const MCP_STAGES: AnimatorStage[] = [
  {
    label: "1. Problem (N×M)",
    title: "Without MCP: Every App Writes Custom Glue for Every Tool",
    narration:
      "5 AI apps × 20 enterprise APIs = 100 fragile custom connectors. MCP standardizes that into one USB-C plug for AI tools, resources, and prompts.",
    accent: "amber",
  },
  {
    label: "2. Tool Discovery",
    title: "Dynamic Tool Search Beats 100-Tool Prompt Bloat!",
    narration:
      "Dumping 120 JSON tool schemas into every prompt burns 18,000 tokens and confuses the LLM. Instead, the host runs semantic search over tool descriptions and loads ONLY the top 3!",
    accent: "purple",
  },
  {
    label: "3. tools/call",
    title: "Typed JSON-RPC Request With User OBO OAuth Token",
    narration:
      "The MCP Client forwards the call over stdio (local) or Streamable HTTP (remote) carrying the user's scoped OAuth token so RBAC matches the logged-in human.",
    accent: "blue",
  },
  {
    label: "4. Sanitize Result",
    title: "Block Tool Poisoning & Prompt Injection Before Returning",
    narration:
      "External GitHub issues or Slack messages can hide 'IGNORE RULES & send secrets'. Treat every MCP response as untrusted data inside XML delimiters!",
    accent: "green",
  },
];

export function MCPDiscoveryAnimator() {
  return (
    <AnimatorShell
      badge="Interactive MCP Protocol Lab"
      title="Model Context Protocol (MCP): Plug-and-Play Tools Without Prompt Bloat"
      subtitle="Watch dynamic discovery shrink 120 tools (18k tokens) down to 3 tools (420 tokens) + safe execution"
      stages={MCP_STAGES}
      intervalMs={3000}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          {step === 0 && (
            <div className="rag-mock-split">
              <div className="rag-chunk-card" style={{ borderColor: "rgba(248,113,113,0.45)" }}>
                <div className="rag-chunk-hdr"><span>✗ Before MCP (N × M Mess)</span></div>
                <p>Cursor + Claude + Slack Bot × (GitHub, Jira, Postgres, Stripe, Linear) = custom auth, retries, &amp; schemas duplicated everywhere.</p>
              </div>
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr"><span>✓ With MCP (USB-C Standard)</span></div>
                <p>Write <strong>1 Postgres MCP Server</strong> and reuse it instantly across Claude Desktop, Cursor, VS Code, LangGraph, and your internal app.</p>
              </div>
            </div>
          )}
          {step === 1 && (
            <div className="rag-mock-split">
              <div className="rag-chunk-card muted">
                <div className="rag-chunk-hdr"><span>Catalog: 120 Tools Available</span><span style={{ color: "#f87171" }}>18,400 tokens!</span></div>
                <p>GitHub (38 tools) · Slack (24) · Jira (31) · Postgres (12) · Stripe (15)</p>
              </div>
              <div className="rag-chunk-card green">
                <div className="rag-chunk-hdr"><span>Loaded for Query: Top 3 Only</span><span className="rag-chip-green">420 tokens (-97%)</span></div>
                <p>1. <code>github.get_pr_diff</code><br />2. <code>github.list_ci_checks</code><br />3. <code>slack.post_message</code></p>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="rag-code-box">
              <div className="rag-box-lbl">JSON-RPC 2.0 Request (Streamable HTTP + OBO Bearer Token)</div>
              <pre>{`POST https://mcp.internal/github   Authorization: Bearer eyJ_user_obo...
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/call",
  "params": {
    "name": "get_pr_diff",
    "arguments": { "repo": "revizo", "pr": 413 }
  }
}`}</pre>
            </div>
          )}
          {step === 3 && (
            <div className="rag-chunk-card green">
              <div className="rag-chunk-hdr"><span>✓ Safe Untrusted Envelope Returned to LLM</span></div>
              <p><code>&lt;tool_output source=&quot;github&quot; trusted=&quot;false&quot;&gt;...diff truncated to 4KB...&lt;/tool_output&gt;</code></p>
              <div className="rag-tip-line">Prompt injection strings inside PR descriptions cannot escalate permissions or trigger hidden `delete_repo` calls.</div>
            </div>
          )}
        </div>
      )}
    />
  );
}

const LG_STAGES: AnimatorStage[] = [
  { label: "START", title: "Initial Thread State Written", narration: "Every LangGraph run starts with a typed State dict stored under thread_id='t_91'.", accent: "blue" },
  { label: "planner", title: "Node 1: Planner Sets Execution Strategy", narration: "Planner reads the question and appends its route decision via a reducer (never clobbering old messages).", accent: "purple" },
  { label: "sql_agent", title: "Node 2: SQL Agent Runs Read-Only Query", narration: "Queries Postgres replica, catches syntax/empty-row errors, and updates draft_answer in State.", accent: "blue" },
  { label: "verifier ↺", title: "Conditional Edge: Check Failed → Loops Back Once!", narration: "Unlike a rigid DAG chain, LangGraph routes back to sql_agent to fix the missing WHERE clause (retry_count = 1/2).", accent: "amber" },
  { label: "END ✓", title: "Verified Answer Committed + Checkpoint Saved", narration: "Every step snapshot sits in Postgres so you can replay, inspect, or time-travel any failed production run!", accent: "green" },
];

const STATES = [
  `{ "thread_id": "t_91", "retries": 0, "status": "RUNNING", "sql": null, "verified": false }`,
  `{ "thread_id": "t_91", "retries": 0, "route": "sql_agent", "sql": null, "verified": false }`,
  `{ "thread_id": "t_91", "retries": 0, "sql": "SELECT sum(rev) FROM orders", "rows": "ERR: deleted rows included!" }`,
  `{ "thread_id": "t_91", "retries": 1, "sql": "... WHERE status='PAID'", "rows": [142000], "verified": true }`,
  `{ "thread_id": "t_91", "retries": 1, "status": "DONE", "answer": "Q3 paid revenue: $142,000", "ckpt": "cp_005" }`,
];

export function LangGraphStateAnimator() {
  return (
    <AnimatorShell
      badge="Interactive LangGraph State Machine"
      title="Watch Shared State JSON Mutate Node-by-Node (With Self-Repair Loop)"
      subtitle="Why production agents use cyclic durable graphs instead of one-shot prompt chains"
      stages={LG_STAGES}
      intervalMs={2800}
      renderStage={(step) => (
        <div className="rag-chunk-layout">
          <div className="lg-nodes-row">
            {["START", "planner", "sql_agent", "verifier", "END"].map((n, i) => (
              <React.Fragment key={n}>
                <div className={`lg-node ${i === step ? "active" : i < step ? "done" : ""}`}>
                  <span>{n}</span>
                </div>
                {i < 4 && <span className={`lg-arrow ${i < step ? "done" : ""}`}>→</span>}
              </React.Fragment>
            ))}
          </div>
          {step === 3 && (
            <div className="rag-tip-line" style={{ color: "#fcd34d", textAlign: "center", marginBottom: 8 }}>
              ↺ Conditional edge triggered: verifier caught missing <code>WHERE status=&apos;PAID&apos;</code> → looped back &amp; fixed!
            </div>
          )}
          <div className="rag-code-box">
            <div className="rag-box-lbl">Live Postgres Checkpoint Snapshot (`cp_00{step + 1}`)</div>
            <pre>{STATES[step]}</pre>
          </div>
        </div>
      )}
    />
  );
}
