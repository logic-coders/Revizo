"use client";

import React from "react";
import { HLDBlueprint } from "@/types";

const GOLD = "#f5b841";
const WIRE = "#94a3b8";
const CYAN = "#38bdf8";
const EMERALD = "#34d399";
const RED = "#f87171";
const PANEL_BORDER = "rgba(148, 163, 184, 0.28)";

function trimLabel(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

interface VariantSvgProps {
  blueprint: HLDBlueprint;
  activeNum: number;
}

function SvgDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-gold`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0 L7,3.5 L0,7 Z" fill={GOLD} />
      </marker>
      <marker id={`${idPrefix}-wire`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0 L7,3.5 L0,7 Z" fill={WIRE} />
      </marker>
      <marker id={`${idPrefix}-cyan`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0 L7,3.5 L0,7 Z" fill={CYAN} />
      </marker>
      <marker id={`${idPrefix}-em`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0 L7,3.5 L0,7 Z" fill={EMERALD} />
      </marker>
    </defs>
  );
}

function ZoneBox({
  x,
  y,
  w,
  h,
  label,
  active,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  active?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill="rgba(255,255,255,0.01)"
        stroke={active ? GOLD : PANEL_BORDER}
        strokeWidth={active ? 1.8 : 1.15}
      />
      <text
        x={x + 12}
        y={y + 20}
        fontSize="10"
        fontWeight="700"
        letterSpacing="1.1"
        fill={active ? GOLD : "#94a3b8"}
      >
        {label}
      </text>
    </g>
  );
}

function HopDot({
  x,
  y,
  num,
  activeNum,
}: {
  x: number;
  y: number;
  num: number;
  activeNum: number;
}) {
  const active = activeNum >= num;
  const current = activeNum === num;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle
        r={current ? 11.5 : 10}
        fill={current ? GOLD : active ? "#d99a26" : "#1e293b"}
        stroke={current ? "#fff6dc" : active ? GOLD : "#64748b"}
        strokeWidth={current ? 2 : 1.2}
      />
      <text
        textAnchor="middle"
        y="3.6"
        fontSize="9.8"
        fontWeight="800"
        fill={active ? "#0b0d12" : "#e2e8f0"}
      >
        {num}
      </text>
    </g>
  );
}

function NodeCard({
  x,
  y,
  w,
  h,
  title,
  sub,
  active,
  accent,
  dashed,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  active?: boolean;
  accent?: string;
  dashed?: boolean;
}) {
  const stroke = active ? GOLD : accent || "#64748b";
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="8"
        fill="#0f141e"
        stroke={stroke}
        strokeWidth={active ? 2.2 : 1.4}
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 3 : y + h / 2 + 4}
        textAnchor="middle"
        fontSize="11.2"
        fontWeight="750"
        fill="#f8fafc"
      >
        {trimLabel(title, Math.floor(w / 6.5))}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          fontSize="9.2"
          fill="#94a3b8"
        >
          {trimLabel(sub, Math.floor(w / 5.4))}
        </text>
      )}
    </g>
  );
}

function DbNode({
  x,
  y,
  w,
  h,
  title,
  sub,
  active,
  accent,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  active?: boolean;
  accent?: string;
}) {
  const stroke = active ? GOLD : accent || "#94a3b8";
  const rx = w / 2;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M0,10 C0,2 ${w},2 ${w},10 L${w},${h - 10} C${w},${h + 1} 0,${h + 1} 0,${h - 10} Z`}
        fill="#0f141e"
        stroke={stroke}
        strokeWidth={active ? 2.2 : 1.5}
      />
      <ellipse cx={rx} cy="10" rx={rx} ry="7.5" fill="#131926" stroke={stroke} strokeWidth="1.2" />
      <text
        x={rx}
        y={h / 2 + 8}
        textAnchor="middle"
        fontSize="10.2"
        fontWeight="750"
        fill="#f8fafc"
      >
        {trimLabel(title, Math.floor(w / 6.1))}
      </text>
      {sub && (
        <text x={rx} y={h + 14} textAnchor="middle" fontSize="9" fill="#94a3b8">
          {trimLabel(sub, Math.floor(w / 4.8))}
        </text>
      )}
    </g>
  );
}

function GoldenBar({
  blueprint,
  activeNum,
  x = 14,
  y = 446,
  w = 348,
}: {
  blueprint: HLDBlueprint;
  activeNum: number;
  x?: number;
  y?: number;
  w?: number;
}) {
  const notes = blueprint.monitoringNotes;
  const items = [
    { k: "latency", v: notes?.latency || "p99 < 150ms", c: CYAN },
    { k: "traffic", v: notes?.traffic || "RPS", c: EMERALD },
    { k: "errors", v: notes?.errors || "5xx < 0.1%", c: RED },
    { k: "saturation", v: notes?.saturation || "CPU/Pool", c: GOLD },
  ];
  const cw = (w - 30) / 4;
  return (
    <g>
      <ZoneBox x={x} y={y} w={w} h={108} label="OBSERVABILITY · 4 GOLDEN SIGNALS" active={activeNum >= 8} />
      {items.map((it, i) => (
        <g key={it.k} transform={`translate(${x + 12 + i * (cw + 2)}, ${y + 32})`}>
          <rect width={cw - 4} height="58" rx="6" fill="#0f141e" stroke={activeNum >= 8 ? GOLD : "#334155"} strokeWidth="1.2" />
          <text x={(cw - 4) / 2} y="22" textAnchor="middle" fontSize="9.8" fontWeight="700" fill={it.c}>
            {it.k}
          </text>
          <text x={(cw - 4) / 2} y="41" textAnchor="middle" fontSize="8.8" fill="#cbd5e1">
            {trimLabel(it.v, 13)}
          </text>
        </g>
      ))}
    </g>
  );
}

/* ============================================================================
   1. FLASH-GATE FUNNEL (BookMyShow, Ticketmaster/IRCTC, Flash Sale)
   Distinctive wide-to-narrow admission funnel protecting DB seat/SKU locks!
   ============================================================================ */
export function FlashGateSvg({ blueprint, activeNum }: VariantSvgProps) {
  const p = "bp-fg";
  const on = (n: number) => activeNum >= n;
  return (
    <svg viewBox="0 0 1120 568" className="hld-bp-svg" role="img" aria-label={blueprint.title}>
      <SvgDefs idPrefix={p} />
      <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

      <ZoneBox x={14} y={14} w={156} h={418} label="FLASH CROWD" active={on(1)} />
      <ZoneBox x={182} y={14} w={278} h={418} label="ADMISSION FUNNEL (200K → 2K)" active={on(1) || on(2)} />
      <ZoneBox x={472} y={14} w={236} h={418} label="LOCK & CHECKOUT" active={on(3) || on(4)} />
      <ZoneBox x={720} y={14} w={386} h={418} label="ISOLATED SHARDS & PSP" active={on(5) || on(6)} />
      <GoldenBar blueprint={blueprint} activeNum={activeNum} />
      <ZoneBox x={374} y={446} w={732} h={108} label="ASYNC TICKET / ORDER PIPELINE" active={on(7)} />

      {/* Crowd spike left */}
      <g transform="translate(30, 82)">
        <rect width="124" height="72" rx="8" fill="#0f141e" stroke={on(1) ? GOLD : CYAN} strokeWidth="1.5" />
        <text x="62" y="29" textAnchor="middle" fontSize="11.5" fontWeight="750" fill="#f8fafc">Static Browsers</text>
        <text x="62" y="48" textAnchor="middle" fontSize="9.2" fill="#94a3b8">{trimLabel(blueprint.cdnMetric, 18)}</text>
      </g>
      <g transform="translate(30, 210)">
        <rect width="124" height="122" rx="8" fill="#0f141e" stroke={on(1) ? GOLD : RED} strokeWidth="1.8" />
        <text x="62" y="34" textAnchor="middle" fontSize="12" fontWeight="800" fill={RED}>200K+ RPS</text>
        <text x="62" y="54" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#f8fafc">Drop Stampede</text>
        <text x="62" y="76" textAnchor="middle" fontSize="9.2" fill="#cbd5e1">{trimLabel(blueprint.clientRequestLabel, 18)}</text>
        <text x="62" y="98" textAnchor="middle" fontSize="8.8" fill="#94a3b8">Turnstile / Bot check</text>
      </g>

      {/* CDN static bypass */}
      <NodeCard x={212} y={82} w={218} h={72} title="CDN Micro-Cache (2s TTL)" sub={blueprint.cdnMetric} active={false} accent={CYAN} />
      <line x1="154" y1="118" x2="210" y2="118" stroke={CYAN} strokeWidth="1.7" markerEnd={`url(#${p}-cyan)`} />

      {/* Trapezoid Virtual Waiting Room Funnel! */}
      <polygon
        points="200,192 442,192 384,352 258,352"
        fill="rgba(245,184,65,0.06)"
        stroke={on(1) || on(2) ? GOLD : "#cbd5e1"}
        strokeWidth={on(2) ? 2.4 : 1.7}
      />
      <text x="321" y="226" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#f8fafc">
        Virtual Waiting Room
      </text>
      <text x="321" y="246" textAnchor="middle" fontSize="9.5" fill={GOLD}>
        Redis ZSET FIFO Queue
      </text>
      <text x="321" y="274" textAnchor="middle" fontSize="9.2" fill="#cbd5e1">
        {trimLabel(blueprint.rateLimitConfig, 24)}
      </text>
      <text x="321" y="302" textAnchor="middle" fontSize="9" fill="#94a3b8">
        Mints X-Admission-Token
      </text>
      <text x="321" y="330" textAnchor="middle" fontSize="9.5" fontWeight="750" fill={EMERALD}>
        Steady 2K admitted/s ▼
      </text>
      <line x1="154" y1="270" x2="226" y2="270" stroke={on(1) ? GOLD : WIRE} strokeWidth="2.2" markerEnd={`url(#${p}-${on(1) ? "gold" : "wire"})`} />
      <HopDot x={188} y={270} num={1} activeNum={activeNum} />

      {/* Reject branch */}
      <text x="321" y="394" textAnchor="middle" fontSize="9.6" fontWeight="700" fill={RED}>
        Bots / Expired pass → 401 / 429
      </text>
      <line x1="321" y1="352" x2="321" y2="378" stroke={RED} strokeWidth="1.4" strokeDasharray="3 3" />

      {/* Booking Service + Atomic Redis Lua Soft Lock */}
      <NodeCard x={496} y={96} w={188} h={74} title="Booking / Hold Pods" sub={blueprint.appSubtitle || "stateless pods"} active={on(3)} />
      <NodeCard x={496} y={216} w={188} h={86} title={blueprint.cacheLabel || "Redis Lua Soft Lock"} sub={blueprint.cacheSample} active={on(4)} accent={GOLD} />
      <NodeCard x={496} y={336} w={188} h={64} title={blueprint.sharedStoreLabel} sub={blueprint.sharedStoreSample} active={on(4)} />

      {/* Funnel -> Booking */}
      <path d="M412,268 L452,268 L452,133 L494,133" fill="none" stroke={on(2) ? GOLD : WIRE} strokeWidth="2.1" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <HopDot x={452} y={200} num={2} activeNum={activeNum} />
      <line x1="590" y1="170" x2="590" y2="214" stroke={on(3) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(3) ? "gold" : "wire"})`} />
      <HopDot x={590} y={192} num={3} activeNum={activeNum} />
      <line x1="590" y1="302" x2="590" y2="334" stroke={on(4) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(4) ? "gold" : "wire"})`} />
      <HopDot x={590} y={318} num={4} activeNum={activeNum} />

      {/* Payment Circuit Breaker + Isolated Shards + S3 */}
      <NodeCard x={752} y={64} w={172} h={62} title={blueprint.downstreamService} sub="Circuit-broken PSP" active={on(5)} dashed accent={CYAN} />
      <NodeCard x={944} y={64} w={140} h={62} title={blueprint.objectStorageLabel || "Ticket S3"} sub={blueprint.objectStorageNote} active={on(7)} />
      <DbNode x={756} y={190} w={118} h={72} title="Event Shard 1" sub="normal traffic" active={false} />
      <DbNode x={922} y={190} w={146} h={72} title={blueprint.shardRouterLabel || "Hot Event Shard"} sub={blueprint.activeShardNote} active={on(6)} accent={GOLD} />
      <DbNode x={756} y={306} w={118} h={68} title="Read Replica" sub="availability" active={on(6)} />
      <DbNode x={922} y={306} w={146} h={68} title="Audit / Ledger" sub="UNIQUE + CHECK" active={on(6)} />

      <path d="M684,122 L750,95" fill="none" stroke={on(5) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <HopDot x={718} y={108} num={5} activeNum={activeNum} />
      <path d="M684,252 L736,252 L736,158 L995,158 L995,186" fill="none" stroke={on(6) ? GOLD : WIRE} strokeWidth="2.1" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />
      <HopDot x={866} y={158} num={6} activeNum={activeNum} />
      <line x1="995" y1="262" x2="995" y2="304" stroke={on(6) ? GOLD : WIRE} strokeWidth="1.6" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />

      {/* Async lane */}
      <path d="M556,400 L556,472" fill="none" stroke={on(7) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <NodeCard x={402} y={474} w={218} h={56} title={blueprint.queueName || "Kafka / Delay Q"} sub={`"${blueprint.queueEventLabel}"`} active={on(7)} />
      <NodeCard x={658} y={474} w={196} h={56} title={blueprint.workersLabel || "Release & PDF Workers"} sub="TTL sweep + QR email" active={on(7)} />
      <NodeCard x={888} y={474} w={192} h={56} title="Auto-Refund Saga" sub="Late PSP capture" active={on(7)} dashed />
      <line x1="620" y1="502" x2="656" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="854" y1="502" x2="886" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.6" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <HopDot x={638} y={502} num={7} activeNum={activeNum} />
    </svg>
  );
}

/* ============================================================================
   2. REALTIME WEBSOCKET MESH (WhatsApp, Slack/Discord)
   Sender (Left) <-> Stateful WS Gateways + Cross-Node Kafka <-> Receiver (Right)!
   ============================================================================ */
export function RealtimeWsSvg({ blueprint, activeNum }: VariantSvgProps) {
  const p = "bp-ws";
  const on = (n: number) => activeNum >= n;
  return (
    <svg viewBox="0 0 1120 568" className="hld-bp-svg" role="img" aria-label={blueprint.title}>
      <SvgDefs idPrefix={p} />
      <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

      <ZoneBox x={14} y={14} w={156} h={418} label="SENDER CLIENT" active={on(1)} />
      <ZoneBox x={182} y={14} w={544} h={418} label="STATEFUL WEBSOCKET MESH + SESSION REGISTRY" active={on(2) || on(3) || on(4)} />
      <ZoneBox x={738} y={14} w={196} h={418} label="STORAGE & PUSH" active={on(5) || on(6)} />
      <ZoneBox x={946} y={14} w={160} h={418} label="RECEIVER CLIENT" active={on(6)} />
      <GoldenBar blueprint={blueprint} activeNum={activeNum} />
      <ZoneBox x={374} y={446} w={732} h={108} label="ASYNC GROUP FAN-OUT, SEARCH & E2EE MEDIA" active={on(7)} />

      {/* Sender */}
      <NodeCard x={30} y={118} w={124} h={92} title="Sender Phone" sub={blueprint.clientRequestLabel} active={on(1)} accent={CYAN} />
      <NodeCard x={30} y={258} w={124} h={72} title="E2EE Media PUT" sub={blueprint.objectStorageNote} active={on(7)} dashed />

      {/* Receiver opposite side */}
      <NodeCard x={962} y={118} w={128} h={92} title="Receiver Phone" sub="online WS push" active={on(6)} accent={EMERALD} />
      <NodeCard x={962} y={260} w={128} h={72} title="Offline Device" sub={blueprint.downstreamService} active={on(6)} dashed />

      {/* L4 NLB + Dual WS Gateways linked horizontally! */}
      <NodeCard x={208} y={132} w={106} h={64} title="L4 NLB" sub="sticky TCP" active={on(2)} />
      <NodeCard x={346} y={84} w={146} h={68} title="WS Gateway A" sub="holds sender sock" active={on(3)} accent={CYAN} />
      <NodeCard x={556} y={84} w={146} h={68} title="WS Gateway B" sub="holds receiver sock" active={on(6)} accent={EMERALD} />

      {/* Horizontal cross-node router */}
      <NodeCard x={386} y={214} w={278} h={64} title="Cross-Node Kafka / Mesh" sub={`topic: "${blueprint.queueEventLabel}"`} active={on(4)} accent={GOLD} />
      <NodeCard x={218} y={322} w={236} h={74} title={blueprint.cacheLabel || "Redis Session Registry"} sub={blueprint.cacheSample} active={on(4)} />
      <NodeCard x={476} y={322} w={228} h={74} title={blueprint.sharedStoreLabel} sub={blueprint.sharedStoreSample} active={on(5)} />

      {/* Arrows across mesh */}
      <line x1="154" y1="164" x2="206" y2="164" stroke={on(1) ? GOLD : WIRE} strokeWidth="2.2" markerEnd={`url(#${p}-${on(1) ? "gold" : "wire"})`} />
      <HopDot x={180} y={164} num={1} activeNum={activeNum} />
      <path d="M314,154 L344,118" fill="none" stroke={on(2) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <HopDot x={328} y={136} num={2} activeNum={activeNum} />
      <path d="M419,152 L419,212" fill="none" stroke={on(3) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(3) ? "gold" : "wire"})`} />
      <HopDot x={419} y={182} num={3} activeNum={activeNum} />
      <path d="M368,322 L420,280" fill="none" stroke={on(4) ? GOLD : WIRE} strokeWidth="1.8" strokeDasharray="4 3" />
      <path d="M626,214 L626,154" fill="none" stroke={on(4) ? GOLD : WIRE} strokeWidth="2.1" markerEnd={`url(#${p}-${on(4) ? "gold" : "wire"})`} />
      <HopDot x={526} y={246} num={4} activeNum={activeNum} />

      {/* Delivery + Offline DB + Push */}
      <DbNode x={762} y={84} w={148} h={74} title="Cassandra Inbox" sub={blueprint.activeShardNote} active={on(5)} accent={GOLD} />
      <NodeCard x={762} y={214} w={148} h={64} title="Receipt & ACK Svc" sub="1 ✓ · 2 ✓✓ · Blue" active={on(5)} />
      <NodeCard x={762} y={322} w={148} h={68} title={blueprint.downstreamService} sub="wake offline user" active={on(6)} dashed />

      <path d="M702,102 L724,102 L724,52 L1026,52 L1026,116" fill="none" stroke={on(6) ? EMERALD : WIRE} strokeWidth="2.2" markerEnd={`url(#${p}-${on(6) ? "em" : "wire"})`} />
      <path d="M664,246 L724,246 L724,121 L760,121" fill="none" stroke={on(5) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <line x1="724" y1="246" x2="760" y2="246" stroke={on(5) ? GOLD : WIRE} strokeWidth="1.6" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <HopDot x={724} y={196} num={5} activeNum={activeNum} />
      <line x1="910" y1="356" x2="960" y2="306" stroke={on(6) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />
      <HopDot x={936} y={328} num={6} activeNum={activeNum} />

      {/* Bottom async */}
      <NodeCard x={402} y={474} w={218} h={56} title={blueprint.queueName || "Fan-out Workers"} sub={blueprint.workersLabel || "Group + Search index"} active={on(7)} />
      <NodeCard x={652} y={474} w={214} h={56} title={blueprint.objectStorageLabel || "S3 Media Bucket"} sub={blueprint.objectStorageNote} active={on(7)} />
      <NodeCard x={896} y={474} w={186} h={56} title="Global Edge CDN" sub={blueprint.cdnMetric} active={on(7)} accent={CYAN} />
      <line x1="620" y1="502" x2="650" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="866" y1="502" x2="894" y2="502" stroke={on(7) ? CYAN : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "cyan" : "wire"})`} />
      <HopDot x={511} y={448} num={7} activeNum={activeNum} />
    </svg>
  );
}

/* ============================================================================
   3. MEDIA PIPELINE (YouTube/Netflix, Instagram, Google Drive/Dropbox)
   Split Data Plane (Top: Direct Upload -> Worker DAG -> CDN) vs Control Plane!
   ============================================================================ */
export function MediaPipelineSvg({ blueprint, activeNum }: VariantSvgProps) {
  const p = "bp-mp";
  const on = (n: number) => activeNum >= n;
  return (
    <svg viewBox="0 0 1120 568" className="hld-bp-svg" role="img" aria-label={blueprint.title}>
      <SvgDefs idPrefix={p} />
      <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

      <ZoneBox x={14} y={14} w={1092} h={208} label="DATA PLANE — DIRECT BINARY BYTES (NEVER THROUGH APP PODS!)" active={on(4) || on(7)} />
      <ZoneBox x={14} y={236} w={1092} h={196} label="CONTROL PLANE — METADATA, CHUNK HASHES, DEDUP & FEED" active={on(1) || on(2) || on(3) || on(5) || on(6)} />
      <GoldenBar blueprint={blueprint} activeNum={activeNum} />
      <ZoneBox x={374} y={446} w={732} h={108} label="ASYNC MODERATION, THUMBNAILS & SYNC NOTIFICATIONS" active={on(7)} />

      {/* TOP DATA PLANE */}
      <NodeCard x={36} y={76} w={146} h={96} title="Creator / Sync Client" sub="tus / 4MB chunks" active={on(1)} accent={CYAN} />
      <NodeCard x={226} y={76} w={156} h={96} title={blueprint.objectStorageLabel || "Raw S3 Ingest"} sub="presigned PUT" active={on(4)} accent={GOLD} />
      {/* Parallel DAG workers */}
      <NodeCard x={426} y={48} w={184} h={42} title="Worker: 360p / Chunk" sub="stateless DAG" active={on(7)} />
      <NodeCard x={426} y={100} w={184} h={42} title="Worker: 1080p / SHA-256" sub="parallel retry" active={on(7)} />
      <NodeCard x={426} y={152} w={184} h={42} title="Worker: 4K / Dedup" sub="AV1 / manifest" active={on(7)} />

      <NodeCard x={656} y={76} w={162} h={96} title="Processed S3" sub={blueprint.objectStorageNote} active={on(7)} />
      <NodeCard x={862} y={76} w={218} h={96} title="Multi-PoP Edge CDN" sub={blueprint.cdnMetric} active={on(7)} accent={EMERALD} />

      <line x1="182" y1="124" x2="224" y2="124" stroke={on(4) ? GOLD : CYAN} strokeWidth="2.4" markerEnd={`url(#${p}-${on(4) ? "gold" : "cyan"})`} />
      <path d="M382,124 L424,69 M382,124 L424,121 M382,124 L424,173" fill="none" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <path d="M610,69 L654,124 M610,121 L654,124 M610,173 L654,124" fill="none" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="818" y1="124" x2="860" y2="124" stroke={on(7) ? EMERALD : WIRE} strokeWidth="2.4" markerEnd={`url(#${p}-${on(7) ? "em" : "wire"})`} />

      {/* BOTTOM CONTROL PLANE */}
      <NodeCard x={36} y={292} w={146} h={84} title="API Gateway / Limiter" sub={blueprint.rateLimitConfig} active={on(1)} />
      <NodeCard x={226} y={292} w={156} h={84} title="L7 Load Balancer" sub={blueprint.clientRequestLabel} active={on(2)} />
      <NodeCard x={426} y={292} w={184} h={84} title="Metadata / Upload Svc" sub={blueprint.appSubtitle || "signed URLs"} active={on(3)} />
      <NodeCard x={656} y={272} w={162} h={58} title={blueprint.cacheLabel || "Redis Manifest Cache"} sub={blueprint.cacheSample} active={on(5)} />
      <NodeCard x={656} y={346} w={162} h={58} title={blueprint.sharedStoreLabel} sub={blueprint.sharedStoreSample} active={on(5)} />
      <DbNode x={872} y={286} w={200} h={82} title={blueprint.shardRouterLabel || "Metadata Shards"} sub={blueprint.activeShardNote} active={on(6)} accent={GOLD} />

      <line x1="182" y1="334" x2="224" y2="334" stroke={on(1) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(1) ? "gold" : "wire"})`} />
      <HopDot x={203} y={334} num={1} activeNum={activeNum} />
      <line x1="382" y1="334" x2="424" y2="334" stroke={on(2) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <HopDot x={403} y={334} num={2} activeNum={activeNum} />
      <line x1="518" y1="292" x2="518" y2="206" stroke={on(3) ? GOLD : WIRE} strokeWidth="1.8" strokeDasharray="4 3" markerEnd={`url(#${p}-${on(3) ? "gold" : "wire"})`} />
      <HopDot x={518} y={258} num={3} activeNum={activeNum} />
      <HopDot x={203} y={124} num={4} activeNum={activeNum} />
      <path d="M610,334 L654,302 M610,334 L654,372" fill="none" stroke={on(5) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <HopDot x={632} y={334} num={5} activeNum={activeNum} />
      <line x1="818" y1="334" x2="870" y2="334" stroke={on(6) ? GOLD : WIRE} strokeWidth="2.1" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />
      <HopDot x={844} y={334} num={6} activeNum={activeNum} />

      {/* Bottom async */}
      <NodeCard x={402} y={474} w={218} h={56} title={blueprint.queueName || "Kafka Pipeline"} sub={`"${blueprint.queueEventLabel}"`} active={on(7)} />
      <NodeCard x={652} y={474} w={206} h={56} title={blueprint.workersLabel || "Moderation & Index"} sub="Safety + thumbnails" active={on(7)} />
      <NodeCard x={890} y={474} w={190} h={56} title={blueprint.downstreamService} sub="Sync ping / Feed update" active={on(7)} dashed />
      <line x1="620" y1="502" x2="650" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="858" y1="502" x2="888" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <HopDot x={755} y={448} num={7} activeNum={activeNum} />
    </svg>
  );
}

/* ============================================================================
   4. GEO-DISPATCH (Uber / Lyft, Swiggy / Zomato)
   Dual-Stream: Fast Driver GPS -> H3 Hex Grid + Transactional Match/Order!
   ============================================================================ */
export function GeoDispatchSvg({ blueprint, activeNum }: VariantSvgProps) {
  const p = "bp-geo";
  const on = (n: number) => activeNum >= n;
  return (
    <svg viewBox="0 0 1120 568" className="hld-bp-svg" role="img" aria-label={blueprint.title}>
      <SvgDefs idPrefix={p} />
      <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

      <ZoneBox x={14} y={14} w={190} h={418} label="DUAL CLIENTS" active={on(1)} />
      <ZoneBox x={216} y={14} w={456} h={418} label="GEO STREAM & DISPATCH ENGINE" active={on(2) || on(3) || on(4)} />
      <ZoneBox x={684} y={14} w={422} h={418} label="SPATIAL RAM & SHARDED TRIPS / ORDERS" active={on(5) || on(6)} />
      <GoldenBar blueprint={blueprint} activeNum={activeNum} />
      <ZoneBox x={374} y={446} w={732} h={108} label="ASYNC ETA, BILLING & SURGE ANALYTICS" active={on(7)} />

      {/* Dual Clients */}
      <NodeCard x={32} y={84} w={154} h={94} title="Drivers / Riders" sub="GPS ping every 4s" active={on(1)} accent={EMERALD} />
      <NodeCard x={32} y={248} w={154} h={106} title="Customer App" sub={blueprint.clientRequestLabel} active={on(1)} accent={CYAN} />

      {/* Fast GPS Stream on top */}
      <NodeCard x={242} y={88} w={164} h={84} title="WS Location Ingest" sub="250K–500K pings/s" active={on(2)} accent={EMERALD} />
      <NodeCard x={442} y={88} w={204} h={84} title="H3 Hex Spatial Index" sub="in-RAM kRing(1) lookup" active={on(4)} accent={GOLD} />
      {/* Mini H3 hex cluster visual inside Data Zone! */}
      <g transform="translate(888, 128)">
        {[
          [0, 0],
          [38, -22],
          [38, 22],
          [-38, -22],
          [-38, 22],
          [0, -44],
          [0, 44],
        ].map(([hx, hy], idx) => (
          <polygon
            key={idx}
            points={`${hx},${hy - 20} ${hx + 18},${hy - 10} ${hx + 18},${hy + 10} ${hx},${hy + 20} ${hx - 18},${hy + 10} ${hx - 18},${hy - 10}`}
            fill={idx === 0 ? "rgba(245,184,65,0.22)" : "#0f141e"}
            stroke={on(4) ? GOLD : idx === 0 ? EMERALD : "#475569"}
            strokeWidth={idx === 0 ? 2 : 1.3}
          />
        ))}
        <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#f8fafc">H3</text>
        <text x="0" y="80" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#cbd5e1">
          {trimLabel(blueprint.cacheLabel || "Redis Geo / H3 RAM", 24)}
        </text>
        <text x="0" y="94" textAnchor="middle" fontSize="8.8" fill="#94a3b8">
          {trimLabel(blueprint.cacheSample, 26)}
        </text>
      </g>

      {/* Bottom Order/Ride Dispatch */}
      <NodeCard x={242} y={260} w={164} h={82} title="API GW + Limiter" sub={blueprint.rateLimitConfig} active={on(2)} />
      <NodeCard x={442} y={260} w={204} h={82} title="Match / Dispatch Svc" sub={blueprint.appSubtitle || "atomic offer CAS"} active={on(3)} />
      <NodeCard x={442} y={358} w={204} h={56} title={blueprint.downstreamService} sub="Circuit-broken partner" active={on(5)} dashed accent={CYAN} />

      <NodeCard x={718} y={260} w={166} h={72} title={blueprint.sharedStoreLabel} sub={blueprint.sharedStoreSample} active={on(5)} />
      <DbNode x={916} y={258} w={164} h={76} title={blueprint.shardRouterLabel || "City Shards"} sub={blueprint.activeShardNote} active={on(6)} accent={GOLD} />
      <NodeCard x={718} y={354} w={362} h={58} title="Live SSE / WebSocket ETA Push" sub={blueprint.cdnMetric} active={on(6)} accent={EMERALD} />

      {/* Connections */}
      <line x1="186" y1="131" x2="240" y2="131" stroke={on(1) ? GOLD : EMERALD} strokeWidth="2.1" markerEnd={`url(#${p}-${on(1) ? "gold" : "em"})`} />
      <line x1="406" y1="131" x2="440" y2="131" stroke={on(2) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <line x1="646" y1="131" x2="818" y2="131" stroke={on(4) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(4) ? "gold" : "wire"})`} />
      <HopDot x={423} y={131} num={4} activeNum={activeNum} />

      <line x1="186" y1="301" x2="240" y2="301" stroke={on(1) ? GOLD : CYAN} strokeWidth="2.1" markerEnd={`url(#${p}-${on(1) ? "gold" : "cyan"})`} />
      <HopDot x={213} y={301} num={1} activeNum={activeNum} />
      <line x1="406" y1="301" x2="440" y2="301" stroke={on(2) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <HopDot x={423} y={301} num={2} activeNum={activeNum} />
      <line x1="544" y1="260" x2="544" y2="174" stroke={on(3) ? GOLD : WIRE} strokeWidth="2" strokeDasharray="4 3" markerEnd={`url(#${p}-${on(3) ? "gold" : "wire"})`} />
      <HopDot x={544} y={216} num={3} activeNum={activeNum} />
      <line x1="646" y1="296" x2="716" y2="296" stroke={on(5) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <HopDot x={681} y={296} num={5} activeNum={activeNum} />
      <line x1="884" y1="296" x2="914" y2="296" stroke={on(6) ? GOLD : WIRE} strokeWidth="2.1" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />
      <HopDot x={899} y={296} num={6} activeNum={activeNum} />

      {/* Bottom async */}
      <NodeCard x={402} y={474} w={218} h={56} title={blueprint.queueName || "Kafka Bus"} sub={`"${blueprint.queueEventLabel}"`} active={on(7)} />
      <NodeCard x={652} y={474} w={204} h={56} title={blueprint.workersLabel || "ETA & Billing Workers"} sub="Route archive + payouts" active={on(7)} />
      <NodeCard x={888} y={474} w={192} h={56} title={blueprint.objectStorageLabel || "Cold Trace S3"} sub={blueprint.objectStorageNote} active={on(7)} />
      <line x1="620" y1="502" x2="650" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="856" y1="502" x2="886" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <HopDot x={511} y={448} num={7} activeNum={activeNum} />
    </svg>
  );
}

/* ============================================================================
   5. TELEMETRY / STREAMING / EDGE CLUSTER (Rate Limiter, Cache, Crawler,
      Notifications, Autocomplete, Datadog/ELK)
   Fan-In Sources -> Central Partitioned Ring/Bus -> 3 Specialized Engines!
   ============================================================================ */
export function TelemetryStreamSvg({ blueprint, activeNum }: VariantSvgProps) {
  const p = "bp-ts";
  const on = (n: number) => activeNum >= n;
  return (
    <svg viewBox="0 0 1120 568" className="hld-bp-svg" role="img" aria-label={blueprint.title}>
      <SvgDefs idPrefix={p} />
      <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

      <ZoneBox x={14} y={14} w={224} h={418} label="PRODUCERS / EDGE AGENTS" active={on(1)} />
      <ZoneBox x={250} y={14} w={218} h={418} label="INGEST & BACKPRESSURE" active={on(2) || on(3)} />
      <ZoneBox x={480} y={14} w={252} h={418} label="PARTITIONED BUS / SHARD RING" active={on(4) || on(5)} />
      <ZoneBox x={744} y={14} w={362} h={418} label="SPECIALIZED TIERED ENGINES" active={on(6) || on(7)} />
      <GoldenBar blueprint={blueprint} activeNum={activeNum} />
      <ZoneBox x={374} y={446} w={732} h={108} label="CONTROL PLANE — RULES, BLOCKLISTS & ALERTS" active={on(7)} />

      {/* Fan-in sources */}
      <NodeCard x={34} y={76} w={184} h={72} title="Source Fleet A" sub={blueprint.clientRequestLabel} active={on(1)} accent={CYAN} />
      <NodeCard x={34} y={182} w={184} h={72} title="Source Fleet B" sub={blueprint.cdnMetric} active={on(1)} accent={CYAN} />
      <NodeCard x={34} y={288} w={184} h={72} title="Source Fleet C" sub="local ring-buffer" active={on(1)} accent={CYAN} />

      {/* Ingest */}
      <NodeCard x={274} y={120} w={170} h={92} title="Edge Collector / LB" sub={blueprint.rateLimitConfig} active={on(2)} />
      <NodeCard x={274} y={252} w={170} h={84} title={blueprint.appSubtitle || "Batch / Filter Svc"} sub="Zstd · Dedup · Bloom" active={on(3)} />

      {/* Central vertical ring / topics */}
      <rect x={510} y={64} width={192} height={328} rx="14" fill="#0f141e" stroke={on(4) ? GOLD : "#475569"} strokeWidth={on(4) ? 2.2 : 1.5} />
      <text x="606" y="92" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#f8fafc">
        {trimLabel(blueprint.queueName || "Partitioned Bus", 22)}
      </text>
      <text x="606" y="109" textAnchor="middle" fontSize="9.2" fill={GOLD}>
        {trimLabel(blueprint.queueEventLabel, 24)}
      </text>
      {[138, 200, 262, 324].map((ry, i) => (
        <g key={ry}>
          <rect x="530" y={ry} width="152" height="44" rx="8" fill="#131926" stroke={i === (blueprint.activeShardIndex ?? 1) && on(5) ? GOLD : "#334155"} strokeWidth="1.5" />
          <text x="606" y={ry + 26} textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#cbd5e1">
            {i === (blueprint.activeShardIndex ?? 1) ? trimLabel(blueprint.activeShardNote, 20) : `Partition / Slot #${i + 1}`}
          </text>
        </g>
      ))}

      {/* 3 Tiered Engines */}
      <NodeCard x={772} y={68} w={308} h={92} title={`Hot Tier — ${blueprint.cacheLabel || "RAM Engine"}`} sub={blueprint.cacheSample} active={on(6)} accent={EMERALD} />
      <NodeCard x={772} y={184} w={308} h={92} title={`Warm / Rule Tier — ${blueprint.sharedStoreLabel}`} sub={blueprint.sharedStoreSample} active={on(6)} accent={CYAN} />
      <NodeCard x={772} y={300} w={308} h={92} title={`Cold / Egress — ${blueprint.objectStorageLabel || "S3 / PSP"}`} sub={blueprint.objectStorageNote} active={on(7)} />

      {/* Fan-in lines */}
      <path d="M218,112 L272,158 M218,218 L272,166 M218,324 L272,174" fill="none" stroke={on(1) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(1) ? "gold" : "wire"})`} />
      <HopDot x={244} y={166} num={1} activeNum={activeNum} />
      <line x1="359" y1="212" x2="359" y2="250" stroke={on(2) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <HopDot x={359} y={231} num={2} activeNum={activeNum} />
      <line x1="444" y1="292" x2="508" y2="240" stroke={on(3) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(3) ? "gold" : "wire"})`} />
      <HopDot x={474} y={266} num={3} activeNum={activeNum} />
      <path d="M702,160 L770,114 M702,226 L770,230 M702,292 L770,346" fill="none" stroke={on(6) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />
      <HopDot x={738} y={226} num={6} activeNum={activeNum} />
      <HopDot x={606} y={64} num={4} activeNum={activeNum} />
      <HopDot x={702} y={222} num={5} activeNum={activeNum} />

      {/* Control plane */}
      <NodeCard x={402} y={474} w={218} h={56} title={blueprint.downstreamService} sub="Fallback / Alerting" active={on(7)} dashed />
      <NodeCard x={652} y={474} w={212} h={56} title={blueprint.workersLabel || "Rollup / Sync Workers"} sub="1m / 1h compaction" active={on(7)} />
      <NodeCard x={896} y={474} w={184} h={56} title="Config / Policy DB" sub="PostgreSQL ACID" active={on(7)} />
      <line x1="620" y1="502" x2="650" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="864" y1="502" x2="894" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <HopDot x={758} y={448} num={7} activeNum={activeNum} />
    </svg>
  );
}

/* ============================================================================
   6. FAN-OUT FEED & EDGE REDIRECT (URL Shortener, Twitter/X, ML News Feed)
   Top: Ultra-Fast Read Path (CDN + Bloom + Redis ID Cache)
   Bottom: Write Path + Hybrid Celebrity Pull / Two-Stage ML Ranker!
   ============================================================================ */
export function FanoutFeedSvg({ blueprint, activeNum }: VariantSvgProps) {
  const p = "bp-ff";
  const on = (n: number) => activeNum >= n;
  return (
    <svg viewBox="0 0 1120 568" className="hld-bp-svg" role="img" aria-label={blueprint.title}>
      <SvgDefs idPrefix={p} />
      <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

      <ZoneBox x={14} y={14} w={1092} h={176} label="ULTRA-FAST READ PATH (90%+ CACHE / EDGE HIT · < 20ms)" active={on(1) || on(2)} />
      <ZoneBox x={14} y={204} w={1092} h={228} label="WRITE PATH, HYBRID FAN-OUT & RANKING / ID GENERATION" active={on(3) || on(4) || on(5) || on(6)} />
      <GoldenBar blueprint={blueprint} activeNum={activeNum} />
      <ZoneBox x={374} y={446} w={732} h={108} label="ASYNC CLICK ANALYTICS, CELEBRITY PULL & ML FEEDBACK" active={on(7)} />

      {/* Fast Read Path Top */}
      <NodeCard x={36} y={64} w={154} h={84} title="Readers (100K+ RPS)" sub="GET /feed or /{code}" active={on(1)} accent={CYAN} />
      <NodeCard x={238} y={64} w={172} h={84} title="Edge CDN + L1 LRU" sub={blueprint.cdnMetric} active={on(2)} accent={EMERALD} />
      <NodeCard x={456} y={64} w={168} h={84} title="Bloom / Seen Filter" sub="kills 404 / dupes" active={on(2)} accent={CYAN} />
      <NodeCard x={672} y={64} w={204} h={84} title={blueprint.cacheLabel || "Redis Hot Cache"} sub={blueprint.cacheSample} active={on(5)} accent={GOLD} />
      <NodeCard x={922} y={64} w={160} h={84} title="Fast Response" sub="302 / Ranked IDs" active={on(6)} accent={EMERALD} />

      <line x1="190" y1="106" x2="236" y2="106" stroke={CYAN} strokeWidth="2.4" markerEnd={`url(#${p}-cyan)`} />
      <line x1="410" y1="106" x2="454" y2="106" stroke={EMERALD} strokeWidth="2.2" markerEnd={`url(#${p}-em)`} />
      <line x1="624" y1="106" x2="670" y2="106" stroke={on(5) ? GOLD : WIRE} strokeWidth="2.2" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <line x1="876" y1="106" x2="920" y2="106" stroke={EMERALD} strokeWidth="2.4" markerEnd={`url(#${p}-em)`} />

      {/* Write + Hybrid Path */}
      <NodeCard x={36} y={268} w={154} h={92} title="Write / Auth API" sub={blueprint.clientRequestLabel} active={on(1)} />
      <NodeCard x={238} y={268} w={172} h={92} title="Rate Limiter + LB" sub={blueprint.rateLimitConfig} active={on(2)} />
      <NodeCard x={456} y={268} w={168} h={92} title="Core App / Ranker" sub={blueprint.appSubtitle || "hybrid push/pull"} active={on(3)} />
      <NodeCard x={672} y={242} w={204} h={62} title={blueprint.sharedStoreLabel} sub={blueprint.sharedStoreSample} active={on(4)} />
      <NodeCard x={672} y={328} w={204} h={62} title={blueprint.downstreamService} sub="Fallback / Safety API" active={on(4)} dashed />
      <DbNode x={922} y={268} w={160} h={84} title={blueprint.shardRouterLabel || "Sharded Store"} sub={blueprint.activeShardNote} active={on(6)} accent={GOLD} />

      <line x1="190" y1="314" x2="236" y2="314" stroke={on(1) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(1) ? "gold" : "wire"})`} />
      <HopDot x={213} y={314} num={1} activeNum={activeNum} />
      <line x1="410" y1="314" x2="454" y2="314" stroke={on(2) ? GOLD : WIRE} strokeWidth="2" markerEnd={`url(#${p}-${on(2) ? "gold" : "wire"})`} />
      <HopDot x={432} y={314} num={2} activeNum={activeNum} />
      <path d="M624,300 L670,273 M624,328 L670,356" fill="none" stroke={on(3) ? GOLD : WIRE} strokeWidth="1.9" markerEnd={`url(#${p}-${on(3) ? "gold" : "wire"})`} />
      <HopDot x={647} y={288} num={3} activeNum={activeNum} />
      <HopDot x={647} y={348} num={4} activeNum={activeNum} />
      <line x1="876" y1="273" x2="920" y2="296" stroke={on(6) ? GOLD : WIRE} strokeWidth="2.1" markerEnd={`url(#${p}-${on(6) ? "gold" : "wire"})`} />
      <line x1="774" y1="242" x2="774" y2="150" stroke={on(5) ? GOLD : WIRE} strokeWidth="1.8" strokeDasharray="4 3" markerEnd={`url(#${p}-${on(5) ? "gold" : "wire"})`} />
      <HopDot x={774} y={196} num={5} activeNum={activeNum} />
      <HopDot x={900} y={286} num={6} activeNum={activeNum} />

      {/* Bottom async */}
      <NodeCard x={402} y={474} w={218} h={56} title={blueprint.queueName || "Kafka Fan-out"} sub={`"${blueprint.queueEventLabel}"`} active={on(7)} />
      <NodeCard x={652} y={474} w={206} h={56} title={blueprint.workersLabel || "Fan-out / OLAP Workers"} sub="Normal push · Celebrity pull" active={on(7)} />
      <NodeCard x={890} y={474} w={190} h={56} title={blueprint.objectStorageLabel || "OLAP / S3"} sub={blueprint.objectStorageNote} active={on(7)} />
      <line x1="620" y1="502" x2="650" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <line x1="858" y1="502" x2="888" y2="502" stroke={on(7) ? GOLD : WIRE} strokeWidth="1.8" markerEnd={`url(#${p}-${on(7) ? "gold" : "wire"})`} />
      <HopDot x={511} y={448} num={7} activeNum={activeNum} />
    </svg>
  );
}
