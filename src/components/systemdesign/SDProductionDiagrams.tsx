"use client";

import React, { useEffect, useRef, useState } from "react";

export interface ProductionDiagramMeta {
  eyebrow: string;
  title: string;
  pill: string;
  height?: number;
  render: (animated: boolean, uid: string) => React.ReactNode;
}

const AMBER = "var(--sdp-amber)";
const TEAL = "var(--sdp-teal)";
const RED = "var(--sdp-red)";
const LINE = "var(--sdp-line)";
const SURFACE = "var(--sdp-surface)";
const SURFACE_ALT = "var(--sdp-surface-alt)";
const TEXT = "var(--sdp-text)";
const MUTED = "var(--sdp-muted)";

function StackedRect({
  x,
  y,
  w,
  h,
  r = 12,
  layers = 1,
  dx = 10,
  dy = 10,
  stroke = LINE,
  fill = SURFACE,
  strokeWidth = 1.8,
  activeFill,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  layers?: number;
  dx?: number;
  dy?: number;
  stroke?: string;
  fill?: string;
  strokeWidth?: number;
  activeFill?: string;
}) {
  const backs = [];
  for (let i = layers - 1; i >= 1; i--) {
    backs.push(
      <rect
        key={i}
        x={x + i * dx}
        y={y + i * dy}
        width={w}
        height={h}
        rx={r}
        fill={SURFACE_ALT}
        stroke={stroke}
        strokeWidth={strokeWidth}
        opacity={i === 1 ? 0.85 : 0.6}
      />
    );
  }
  return (
    <g>
      {backs}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        fill={activeFill || fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </g>
  );
}

function ServiceBox({
  x,
  y,
  w,
  h,
  label,
  sub,
  stroke = LINE,
  fill = SURFACE,
  labelColor = TEXT,
  layers = 1,
  dx = 8,
  dy = 8,
  highlight = false,
  dashed = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  stroke?: string;
  fill?: string;
  labelColor?: string;
  layers?: number;
  dx?: number;
  dy?: number;
  highlight?: boolean;
  dashed?: boolean;
}) {
  const backs = [];
  for (let i = layers - 1; i >= 1; i--) {
    backs.push(
      <rect
        key={i}
        x={x + i * dx}
        y={y + i * dy}
        width={w}
        height={h}
        rx={10}
        fill={SURFACE_ALT}
        stroke={stroke}
        strokeWidth={1.7}
        opacity={i === 1 ? 0.85 : 0.58}
      />
    );
  }
  return (
    <g>
      {backs}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill={fill}
        stroke={stroke}
        strokeWidth={highlight ? 2 : 1.5}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 4 : y + h / 2 + 5}
        textAnchor="middle"
        fill={labelColor}
        fontSize="14"
        fontWeight="700"
        fontFamily="var(--font-sans, Inter, system-ui, sans-serif)"
      >
        {label}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 14}
          textAnchor="middle"
          fill={MUTED}
          fontSize="11"
          fontWeight="500"
          fontFamily="var(--font-mono, 'JetBrains Mono', ui-monospace, monospace)"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

function PacketDots({
  path,
  color,
  count = 4,
  dur = 2.6,
  r = 4.6,
  animated,
  uid,
}: {
  path: string;
  color: string;
  count?: number;
  dur?: number;
  r?: number;
  animated: boolean;
  uid: string;
}) {
  const pathId = `sdp-p-${uid}`;
  return (
    <g>
      <path id={pathId} d={path} fill="none" stroke="none" />
      {Array.from({ length: count }).map((_, i) => {
        const begin = `${(-(i * dur) / count).toFixed(2)}s`;
        if (!animated) {
          return (
            <circle key={i} r={r} fill={color} opacity={0.92}>
              <animateMotion
                dur={`${dur}s`}
                begin={begin}
                repeatCount="indefinite"
                calcMode="linear"
                keyPoints={`${(i + 0.5) / count};${(i + 0.5) / count}`}
                keyTimes="0;1"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
            </circle>
          );
        }
        return (
          <circle key={i} r={r} fill={color} opacity={0.95}>
            <animateMotion dur={`${dur}s`} begin={begin} repeatCount="indefinite" calcMode="linear">
              <mpath href={`#${pathId}`} />
            </animateMotion>
          </circle>
        );
      })}
    </g>
  );
}

function StaticDots({
  points,
  color,
  r = 4.8,
}: {
  points: [number, number][];
  color: string;
  r?: number;
}) {
  return (
    <g>
      {points.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={r} fill={color} />
      ))}
    </g>
  );
}

function BandHeader({
  y,
  label,
  tag,
  color,
}: {
  y: number;
  label: string;
  tag: string;
  color: string;
}) {
  return (
    <g>
      <text
        x={38}
        y={y}
        fill={color}
        fontSize="16"
        fontWeight="800"
        letterSpacing="0.06em"
        fontFamily="var(--font-sans, Inter, system-ui, sans-serif)"
      >
        {label}
      </text>
      <text
        x={722}
        y={y}
        textAnchor="end"
        fill={MUTED}
        fontSize="12.5"
        fontWeight="500"
        fontFamily="var(--font-mono, 'JetBrains Mono', ui-monospace, monospace)"
      >
        {tag}
      </text>
    </g>
  );
}

function Punchline({
  y,
  text,
  color,
}: {
  y: number;
  text: string;
  color: string;
}) {
  return (
    <text
      x={380}
      y={y}
      textAnchor="middle"
      fill={color}
      fontSize="15.5"
      fontWeight="700"
      fontFamily="var(--font-sans, Inter, system-ui, sans-serif)"
    >
      {text}
    </text>
  );
}

function Divider({ y }: { y: number }) {
  return <line x1={38} y1={y} x2={722} y2={y} stroke={LINE} strokeWidth={1} opacity={0.65} />;
}

export const PRODUCTION_DIAGRAMS: Record<string, ProductionDiagramMeta> = {
  // 1. Monolith vs Microservices (Flagship — modeled directly on production scaling layout)
  "sd-hld-theory-arch-1": {
    eyebrow: "SYSTEM DESIGN · ARCHITECTURE",
    title: "Monolith vs Microservices",
    pill: "Time to scale",
    height: 600,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="MONOLITH" tag="one app, one deployment" color={AMBER} />

        {/* Incoming traffic dots into whole monolith */}
        <line x1={32} y1={146} x2={132} y2={146} stroke={AMBER} strokeWidth={1.6} opacity={0.35} />
        <PacketDots path="M 32 146 L 132 146" color={AMBER} count={5} dur={1.8} r={4.6} animated={animated} uid={`${uid}-m1`} />
        <text x={78} y={182} textAnchor="middle" fill={MUTED} fontSize="12.5" fontWeight="500">
          orders
        </text>

        {/* 3x Stacked Whole App Container */}
        <StackedRect x={136} y={64} w={544} h={164} r={14} layers={3} dx={11} dy={11} stroke={AMBER} fill={SURFACE} strokeWidth={2} />

        {/* 6 Internal Modules */}
        <ServiceBox x={160} y={84} w={152} h={52} label="Users" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={332} y={84} w={152} h={52} label="Restaurants" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={504} y={84} w={152} h={52} label="Orders" stroke={AMBER} fill={SURFACE_ALT} highlight />

        <ServiceBox x={160} y={154} w={152} h={52} label="Payments" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={332} y={154} w={152} h={52} label="Delivery" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={504} y={154} w={152} h={52} label="Notifications" stroke={LINE} fill={SURFACE_ALT} />

        <Punchline y={272} text="Scale = copy the WHOLE app" color={AMBER} />

        <Divider y={300} />

        <BandHeader y={332} label="MICROSERVICES" tag="independent services" color={TEAL} />

        {/* Orthogonal network-call bus connecting all 6 independent services */}
        <line x1={216} y1={430} x2={216} y2={494} stroke={LINE} strokeWidth={1.6} />
        <line x1={398} y1={430} x2={398} y2={494} stroke={LINE} strokeWidth={1.6} />
        <line x1={580} y1={430} x2={580} y2={494} stroke={LINE} strokeWidth={1.6} />
        <line x1={216} y1={462} x2={580} y2={462} stroke={LINE} strokeWidth={1.6} />

        {/* Teal animated network calls */}
        <PacketDots path="M 580 462 L 216 462" color={TEAL} count={4} dur={3.0} r={4.5} animated={animated} uid={`${uid}-ms1`} />
        <text x={82} y={458} textAnchor="middle" fill={MUTED} fontSize="12.5" fontWeight="500">
          network
        </text>
        <text x={82} y={474} textAnchor="middle" fill={MUTED} fontSize="12.5" fontWeight="500">
          calls
        </text>

        {/* Orange order requests hitting ONLY Orders directly (clear of header tag) */}
        <line x1={550} y1={342} x2={550} y2={376} stroke={AMBER} strokeWidth={1.6} opacity={0.35} />
        <PacketDots path="M 550 342 L 550 376" color={AMBER} count={3} dur={1.4} r={4.3} animated={animated} uid={`${uid}-ms2`} />

        {/* 6 Independent Services — ONLY Orders is stacked 3x */}
        <ServiceBox x={136} y={378} w={160} h={52} label="Users" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={318} y={378} w={160} h={52} label="Restaurants" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={500} y={378} w={160} h={52} label="Orders" stroke={TEAL} fill={SURFACE} layers={3} dx={9} dy={9} highlight />

        <ServiceBox x={136} y={494} w={160} h={52} label="Payments" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={318} y={494} w={160} h={52} label="Delivery" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={500} y={494} w={160} h={52} label="Notifications" stroke={LINE} fill={SURFACE} />

        <Punchline y={580} text="Scale = copy ONLY the Order Service" color={TEAL} />
      </>
    ),
  },

  // 2. Vertical vs Horizontal Scaling
  "hld-atomic-scaling": {
    eyebrow: "SYSTEM DESIGN · SCALABILITY",
    title: "Vertical vs Horizontal Scaling",
    pill: "Traffic spikes 10×",
    height: 590,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="VERTICAL (SCALE UP)" tag="bigger hardware, single box" color={AMBER} />

        {/* Ceiling limit line */}
        <line x1={380} y1={66} x2={680} y2={66} stroke={RED} strokeWidth={1.6} strokeDasharray="6 5" />
        <text x={530} y={58} textAnchor="middle" fill={RED} fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono, monospace)">
          HARDWARE CEILING · SPOF
        </text>

        <ServiceBox x={100} y={136} w={128} h={64} label="Small Host" sub="4 vCPU · 8 GB" stroke={LINE} fill={SURFACE} />
        <path d="M 232 168 L 284 168" stroke={AMBER} strokeWidth={2} />
        <polygon points="284,163 294,168 284,173" fill={AMBER} />

        <ServiceBox x={298} y={108} w={156} h={92} label="Larger Host" sub="16 vCPU · 64 GB" stroke={AMBER} fill={SURFACE} />
        <path d="M 458 154 L 500 154" stroke={AMBER} strokeWidth={2} />
        <polygon points="500,149 510,154 500,159" fill={AMBER} />

        <ServiceBox x={514} y={76} w={166} h={124} label="Max Box" sub="96 vCPU · 512 GB" stroke={RED} fill={SURFACE_ALT} highlight />
        <PacketDots path="M 38 168 L 98 168" color={AMBER} count={3} dur={1.5} r={4.2} animated={animated} uid={`${uid}-vs`} />

        <Punchline y={252} text="Hits hardware ceiling + single point of failure" color={AMBER} />
        <Divider y={282} />

        <BandHeader y={322} label="HORIZONTAL (SCALE OUT)" tag="add identical stateless nodes" color={TEAL} />

        {/* Traffic into Load Balancer */}
        <PacketDots path="M 38 416 L 122 416" color={AMBER} count={4} dur={1.6} r={4.4} animated={animated} uid={`${uid}-hs0`} />
        <ServiceBox x={126} y={386} w={120} h={60} label="Load Balancer" sub="L7 / Round-Robin" stroke={TEAL} fill={SURFACE} highlight />

        {/* Orthogonal fan-out bus to 3 identical app nodes */}
        <line x1={246} y1={416} x2={294} y2={416} stroke={LINE} strokeWidth={1.6} />
        <line x1={294} y1={356} x2={294} y2={476} stroke={LINE} strokeWidth={1.6} />
        <line x1={294} y1={356} x2={342} y2={356} stroke={TEAL} strokeWidth={1.6} />
        <line x1={294} y1={416} x2={342} y2={416} stroke={TEAL} strokeWidth={1.6} />
        <line x1={294} y1={476} x2={342} y2={476} stroke={TEAL} strokeWidth={1.6} />
        <PacketDots path="M 246 416 L 294 416 L 294 356 L 342 356" color={TEAL} count={2} dur={2.0} r={4} animated={animated} uid={`${uid}-hs1`} />
        <PacketDots path="M 246 416 L 342 416" color={TEAL} count={2} dur={1.6} r={4} animated={animated} uid={`${uid}-hs2`} />
        <PacketDots path="M 246 416 L 294 416 L 294 476 L 342 476" color={TEAL} count={2} dur={2.2} r={4} animated={animated} uid={`${uid}-hs3`} />

        <ServiceBox x={344} y={334} w={144} h={44} label="App Node 1" sub="4 vCPU · 8 GB" stroke={TEAL} fill={SURFACE} />
        <ServiceBox x={344} y={394} w={144} h={44} label="App Node 2" sub="4 vCPU · 8 GB" stroke={TEAL} fill={SURFACE} />
        <ServiceBox x={344} y={454} w={144} h={44} label="App Node N" sub="Autoscale +" stroke={TEAL} fill={SURFACE} dashed />

        {/* Merge bus to shared DB + Redis */}
        <line x1={488} y1={356} x2={526} y2={356} stroke={LINE} strokeWidth={1.6} />
        <line x1={488} y1={416} x2={526} y2={416} stroke={LINE} strokeWidth={1.6} />
        <line x1={488} y1={476} x2={526} y2={476} stroke={LINE} strokeWidth={1.6} />
        <line x1={526} y1={356} x2={526} y2={476} stroke={LINE} strokeWidth={1.6} />
        <line x1={526} y1={416} x2={560} y2={416} stroke={LINE} strokeWidth={1.6} />

        <ServiceBox x={562} y={366} w={156} h={44} label="Redis Cluster" sub="Shared cache" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={562} y={426} w={156} h={44} label="Primary DB" sub="+ Read replicas" stroke={LINE} fill={SURFACE_ALT} layers={2} dx={7} dy={7} />

        <Punchline y={556} text="Add cheap commodity nodes linearly — survive single-node crashes" color={TEAL} />
      </>
    ),
  },

  // 3. Stateful vs Stateless Services
  "hld-atomic-stateful-stateless": {
    eyebrow: "SYSTEM DESIGN · ARCHITECTURE",
    title: "Stateful vs Stateless Servers",
    pill: "When a node crashes",
    height: 580,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="STATEFUL (STICKY)" tag="session trapped in local RAM" color={AMBER} />

        <ServiceBox x={44} y={118} w={112} h={52} label="Client A" sub="cookie: s1" stroke={AMBER} fill={SURFACE} />
        <ServiceBox x={228} y={118} w={122} h={52} label="Sticky LB" sub="Pinned to Node 1" stroke={AMBER} fill={SURFACE} />
        <line x1={156} y1={144} x2={228} y2={144} stroke={AMBER} strokeWidth={1.8} />
        <line x1={350} y1={144} x2={440} y2={108} stroke={RED} strokeWidth={1.8} strokeDasharray="5 4" />
        <StaticDots points={[[192, 144]]} color={AMBER} />

        <ServiceBox x={444} y={70} w={184} h={66} label="Server 1 (CRASH)" sub="RAM: {userA, cart}" stroke={RED} fill={SURFACE_ALT} highlight />
        <text x={656} y={108} fill={RED} fontSize="22" fontWeight="900">✕</text>
        <ServiceBox x={444} y={154} w={184} h={54} label="Server 2 (Idle)" sub="No session for A" stroke={LINE} fill={SURFACE} />

        <Punchline y={250} text="Crash wipes user session · Rebalancing breaks sticky routing" color={AMBER} />
        <Divider y={280} />

        <BandHeader y={320} label="STATELESS" tag="session externalized in Redis" color={TEAL} />

        <ServiceBox x={44} y={404} w={112} h={52} label="Client A" sub="JWT / sid=9f" stroke={TEAL} fill={SURFACE} />
        <ServiceBox x={208} y={404} w={110} h={52} label="Any LB" sub="Round-Robin" stroke={TEAL} fill={SURFACE} />
        <line x1={156} y1={430} x2={208} y2={430} stroke={TEAL} strokeWidth={1.8} />

        {/* Orthogonal route shifting smoothly to Server 2 */}
        <line x1={318} y1={430} x2={346} y2={430} stroke={LINE} strokeWidth={1.5} />
        <line x1={346} y1={374} x2={346} y2={486} stroke={LINE} strokeWidth={1.5} />
        <line x1={346} y1={374} x2={380} y2={374} stroke={RED} strokeWidth={1.5} strokeDasharray="4 4" />
        <line x1={346} y1={430} x2={380} y2={430} stroke={TEAL} strokeWidth={2} />
        <line x1={346} y1={486} x2={380} y2={486} stroke={TEAL} strokeWidth={1.5} opacity={0.65} />
        <PacketDots path="M 156 430 L 380 430" color={TEAL} count={3} dur={1.9} r={4.2} animated={animated} uid={`${uid}-sl1`} />

        <ServiceBox x={382} y={352} w={128} h={44} label="Server 1" sub="Down / replaced" stroke={RED} fill={SURFACE_ALT} dashed />
        <ServiceBox x={382} y={408} w={128} h={44} label="Server 2" sub="Handles A" stroke={TEAL} fill={SURFACE} highlight />
        <ServiceBox x={382} y={464} w={128} h={44} label="Server 3" sub="Ready" stroke={LINE} fill={SURFACE} />

        {/* External shared session bus */}
        <line x1={510} y1={430} x2={558} y2={430} stroke={TEAL} strokeWidth={1.8} />
        <line x1={510} y1={486} x2={536} y2={486} stroke={LINE} strokeWidth={1.4} />
        <line x1={536} y1={430} x2={536} y2={486} stroke={LINE} strokeWidth={1.4} />
        <PacketDots path="M 510 430 L 558 430" color={TEAL} count={2} dur={1.4} r={3.8} animated={animated} uid={`${uid}-sl2`} />

        <ServiceBox x={560} y={390} w={158} h={80} label="Redis Session" sub="Replicated TTL store" stroke={TEAL} fill={SURFACE_ALT} layers={2} dx={8} dy={8} highlight />

        <Punchline y={548} text="Any server serves any request · Auto-healing & instant autoscaling" color={TEAL} />
      </>
    ),
  },

  // 4. Layer 4 vs Layer 7 Load Balancers
  "hld-scale-2": {
    eyebrow: "SYSTEM DESIGN · NETWORKING",
    title: "Layer 4 vs Layer 7 Load Balancers",
    pill: "What the LB can inspect",
    height: 580,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="LAYER 4 (TRANSPORT · TCP/UDP)" tag="no TLS decrypt, ultra-fast" color={AMBER} />

        <ServiceBox x={42} y={114} w={140} h={64} label="Client Packet" sub="IP:Port only" stroke={LINE} fill={SURFACE} />
        <line x1={182} y1={146} x2={244} y2={146} stroke={AMBER} strokeWidth={1.8} />
        <PacketDots path="M 182 146 L 244 146" color={AMBER} count={3} dur={1.2} r={4.2} animated={animated} uid={`${uid}-l4`} />

        <ServiceBox x={246} y={102} w={180} h={88} label="L4 Balancer (NLB)" sub="IP + TCP Port hash" stroke={AMBER} fill={SURFACE} highlight />
        <text x={336} y={208} textAnchor="middle" fill={MUTED} fontSize="11" fontFamily="var(--font-mono, monospace)">
          blind to URL, headers &amp; cookies
        </text>

        <line x1={426} y1={146} x2={474} y2={146} stroke={LINE} strokeWidth={1.5} />
        <line x1={474} y1={96} x2={474} y2={196} stroke={LINE} strokeWidth={1.5} />
        <line x1={474} y1={96} x2={520} y2={96} stroke={AMBER} strokeWidth={1.6} />
        <line x1={474} y1={146} x2={520} y2={146} stroke={AMBER} strokeWidth={1.6} />
        <line x1={474} y1={196} x2={520} y2={196} stroke={AMBER} strokeWidth={1.6} />

        <ServiceBox x={522} y={74} w={188} h={42} label="Backend Pool A" sub="Same TCP pass-through" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={522} y={125} w={188} h={42} label="Backend Pool B" sub="1M+ concurrent sockets" stroke={AMBER} fill={SURFACE_ALT} />
        <ServiceBox x={522} y={176} w={188} h={42} label="Backend Pool C" sub="Best for WebSocket/gRPC" stroke={LINE} fill={SURFACE_ALT} />

        <Punchline y={252} text="Fastest raw packet forwarding — zero URL or header-based routing" color={AMBER} />
        <Divider y={282} />

        <BandHeader y={322} label="LAYER 7 (APPLICATION · HTTP/gRPC)" tag="terminates TLS, reads content" color={TEAL} />

        <ServiceBox x={42} y={396} w={140} h={64} label="HTTPS Request" sub="GET /api/orders" stroke={LINE} fill={SURFACE} />
        <line x1={182} y1={428} x2={244} y2={428} stroke={TEAL} strokeWidth={1.8} />
        <PacketDots path="M 182 428 L 244 428" color={TEAL} count={3} dur={1.4} r={4.2} animated={animated} uid={`${uid}-l7`} />

        <ServiceBox x={246} y={384} w={180} h={88} label="L7 Balancer (ALB)" sub="Path · Header · Cookie" stroke={TEAL} fill={SURFACE} highlight />
        <text x={336} y={490} textAnchor="middle" fill={MUTED} fontSize="11" fontFamily="var(--font-mono, monospace)">
          Auth · Rate-Limit · Canary %
        </text>

        <line x1={426} y1={428} x2={466} y2={428} stroke={LINE} strokeWidth={1.5} />
        <line x1={466} y1={374} x2={466} y2={482} stroke={LINE} strokeWidth={1.5} />
        <line x1={466} y1={374} x2={520} y2={374} stroke={TEAL} strokeWidth={1.8} />
        <line x1={466} y1={428} x2={520} y2={428} stroke={TEAL} strokeWidth={1.8} />
        <line x1={466} y1={482} x2={520} y2={482} stroke={TEAL} strokeWidth={1.8} />

        <text x={494} y={366} textAnchor="middle" fill={TEAL} fontSize="10" fontFamily="var(--font-mono, monospace)">/api</text>
        <text x={494} y={420} textAnchor="middle" fill={TEAL} fontSize="10" fontFamily="var(--font-mono, monospace)">/img</text>
        <text x={494} y={474} textAnchor="middle" fill={AMBER} fontSize="10" fontFamily="var(--font-mono, monospace)">v2=1</text>

        <ServiceBox x={522} y={352} w={188} h={42} label="Order Service" sub="API cluster" stroke={TEAL} fill={SURFACE} highlight />
        <ServiceBox x={522} y={407} w={188} h={42} label="Media Service" sub="Static / resize" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={522} y={462} w={188} h={42} label="Canary v2 Pod" sub="5% traffic slice" stroke={AMBER} fill={SURFACE} />

        <Punchline y={548} text="Smart content routing — pair L4 edge NLB in front of L7 Envoy/ALB" color={TEAL} />
      </>
    ),
  },

  // 5. Consistent Hashing vs Modulo Hashing
  "hld-scale-3": {
    eyebrow: "SYSTEM DESIGN · LOAD BALANCING",
    title: "Modulo Hashing vs Consistent Hashing",
    pill: "Add 1 cache node (N: 3 → 4)",
    height: 600,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="MODULO HASHING" tag="hash(key) % N" color={AMBER} />

        {/* Key remapping mess */}
        <ServiceBox x={44} y={76} w={154} h={42} label="key: user_1" sub="% 3 = 0  →  % 4 = 1" stroke={RED} fill={SURFACE_ALT} />
        <ServiceBox x={44} y={132} w={154} h={42} label="key: user_2" sub="% 3 = 1  →  % 4 = 3" stroke={RED} fill={SURFACE_ALT} />
        <ServiceBox x={44} y={188} w={154} h={42} label="key: user_3" sub="% 3 = 2  →  % 4 = 0" stroke={RED} fill={SURFACE_ALT} />

        {/* Crossing invalidation lines */}
        <line x1={198} y1={97} x2={498} y2={138} stroke={RED} strokeWidth={1.6} strokeDasharray="5 4" />
        <line x1={198} y1={153} x2={498} y2={220} stroke={RED} strokeWidth={1.6} strokeDasharray="5 4" />
        <line x1={198} y1={209} x2={498} y2={82} stroke={AMBER} strokeWidth={1.6} strokeDasharray="5 4" />
        <text x={348} y={78} textAnchor="middle" fill={RED} fontSize="12" fontWeight="700" fontFamily="var(--font-mono, monospace)">
          ~75% CACHE MISS STORM
        </text>

        <ServiceBox x={500} y={66} w={212} h={34} label="Node 0  (remapped)" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={500} y={114} w={212} h={34} label="Node 1  (remapped)" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={500} y={162} w={212} h={34} label="Node 2  (remapped)" stroke={LINE} fill={SURFACE} />
        <ServiceBox x={500} y={210} w={212} h={34} label="Node 3  (added)" stroke={AMBER} fill={SURFACE_ALT} highlight />

        <Punchline y={278} text="Changing N reshuffles almost every key → DB overload" color={AMBER} />
        <Divider y={306} />

        <BandHeader y={344} label="CONSISTENT HASH RING" tag="virtual nodes smooth load" color={TEAL} />

        {/* Hash Ring */}
        <circle cx={230} cy={456} r={88} fill="none" stroke={LINE} strokeWidth={2.5} />
        {/* Highlighted small arc moved to new node D */}
        <path d="M 230 368 A 88 88 0 0 1 318 456" fill="none" stroke={TEAL} strokeWidth={5} strokeLinecap="round" />

        {/* Ring nodes */}
        <circle cx={230} cy={368} r={14} fill={SURFACE_ALT} stroke={LINE} strokeWidth={2} />
        <text x={230} y={372} textAnchor="middle" fill={TEXT} fontSize="10.5" fontWeight="800">A</text>

        <circle cx={318} cy={456} r={15} fill={SURFACE_ALT} stroke={TEAL} strokeWidth={2.6} />
        <text x={318} y={460} textAnchor="middle" fill={TEAL} fontSize="11" fontWeight="900">+D</text>

        <circle cx={230} cy={544} r={14} fill={SURFACE_ALT} stroke={LINE} strokeWidth={2} />
        <text x={230} y={548} textAnchor="middle" fill={TEXT} fontSize="10.5" fontWeight="800">B</text>

        <circle cx={142} cy={456} r={14} fill={SURFACE_ALT} stroke={LINE} strokeWidth={2} />
        <text x={142} y={460} textAnchor="middle" fill={TEXT} fontSize="10.5" fontWeight="800">C</text>

        {/* Key dot sliding clockwise to +D */}
        <PacketDots path="M 262 376 A 88 88 0 0 1 310 434" color={TEAL} count={1} dur={2.2} r={5} animated={animated} uid={`${uid}-ch`} />
        <text x={230} y={452} textAnchor="middle" fill={TEXT} fontSize="12.5" fontWeight="700">0 .. 2³²-1</text>
        <text x={230} y={470} textAnchor="middle" fill={MUTED} fontSize="10.5" fontFamily="var(--font-mono, monospace)">clockwise lookup</text>

        {/* Right summary cards */}
        <ServiceBox x={410} y={380} w={300} h={48} label="Only arc A → +D moves" sub="~1/N keys reassigned (~25%)" stroke={TEAL} fill={SURFACE} highlight />
        <ServiceBox x={410} y={442} w={300} h={48} label="All other keys stay warm" sub="B, C & A remain cache hits" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={410} y={504} w={300} h={48} label="150–200 virtual nodes / host" sub="Prevents uneven hot shards" stroke={LINE} fill={SURFACE_ALT} />

        <Punchline y={580} text="Adding a node moves only K/N keys — caches stay warm" color={TEAL} />
      </>
    ),
  },

  // 6. Replication Lag & Read-Your-Own-Writes
  "hld-db-3": {
    eyebrow: "SYSTEM DESIGN · DATABASES",
    title: "Replication Lag & Read-Your-Own-Writes",
    pill: "User writes then refreshes immediately",
    height: 580,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="NAIVE REPLICA READ" tag="async lag causes stale reads" color={AMBER} />

        <ServiceBox x={44} y={114} w={132} h={58} label="Alice App" sub="POST /profile" stroke={AMBER} fill={SURFACE} />

        {/* Write arrow to primary */}
        <line x1={176} y1={128} x2={300} y2={98} stroke={AMBER} strokeWidth={1.8} />
        <text x={234} y={102} textAnchor="middle" fill={AMBER} fontSize="10.5" fontFamily="var(--font-mono, monospace)">1. WRITE</text>

        {/* Immediate refresh arrow to lagging replica */}
        <line x1={176} y1={158} x2={300} y2={188} stroke={RED} strokeWidth={1.8} strokeDasharray="5 4" />
        <text x={234} y={190} textAnchor="middle" fill={RED} fontSize="10.5" fontFamily="var(--font-mono, monospace)">2. READ (5ms)</text>

        <ServiceBox x={304} y={66} w={184} h={58} label="Primary DB" sub="bio = 'Staff Eng' ✓" stroke={TEAL} fill={SURFACE} />
        <line x1={396} y1={124} x2={396} y2={162} stroke={AMBER} strokeWidth={1.8} strokeDasharray="4 4" />
        <text x={408} y={147} textAnchor="start" fill={AMBER} fontSize="10.5" fontFamily="var(--font-mono, monospace)">WAL lag: 400ms</text>
        <ServiceBox x={304} y={162} w={184} h={58} label="Read Replica" sub="bio = OLD value ✕" stroke={RED} fill={SURFACE_ALT} highlight />

        <ServiceBox x={548} y={162} w={164} h={58} label="Stale Screen" sub="'Where is my edit?'" stroke={RED} fill={SURFACE_ALT} />
        <line x1={488} y1={191} x2={548} y2={191} stroke={RED} strokeWidth={1.8} />

        <Punchline y={256} text="Async replica lags behind Primary → user sees vanished update" color={AMBER} />
        <Divider y={286} />

        <BandHeader y={326} label="READ-YOUR-OWN-WRITES" tag="pin author briefly to Primary / LSN" color={TEAL} />

        <ServiceBox x={44} y={404} w={132} h={58} label="App Router" sub="checks writeTs" stroke={TEAL} fill={SURFACE} highlight />

        {/* Author path pinned to Primary */}
        <line x1={176} y1={416} x2={316} y2={384} stroke={TEAL} strokeWidth={2} />
        <PacketDots path="M 176 416 L 316 384" color={TEAL} count={2} dur={1.5} r={4} animated={animated} uid={`${uid}-ryow1`} />
        <text x={242} y={388} textAnchor="middle" fill={TEAL} fontSize="10.5" fontFamily="var(--font-mono, monospace)">author (&lt;10s)</text>

        {/* Public read path fanned out to Replicas */}
        <line x1={176} y1={448} x2={316} y2={480} stroke={LINE} strokeWidth={1.8} />
        <PacketDots path="M 176 448 L 316 480" color={AMBER} count={3} dur={1.8} r={4} animated={animated} uid={`${uid}-ryow2`} />
        <text x={242} y={482} textAnchor="middle" fill={MUTED} fontSize="10.5" fontFamily="var(--font-mono, monospace)">public reads</text>

        <ServiceBox x={318} y={352} w={216} h={60} label="Primary DB (R/W)" sub="Author always reads fresh" stroke={TEAL} fill={SURFACE} highlight />
        <line x1={426} y1={412} x2={426} y2={450} stroke={TEAL} strokeWidth={1.6} />
        <text x={506} y={435} textAnchor="middle" fill={MUTED} fontSize="10.5" fontFamily="var(--font-mono, monospace)">async WAL</text>
        <ServiceBox x={318} y={450} w={216} h={60} label="Read Replicas (3×)" sub="Scale 95% public reads" stroke={LINE} fill={SURFACE_ALT} layers={3} dx={8} dy={8} />

        <ServiceBox x={582} y={352} w={132} h={60} label="Alice Sees ✓" sub="Consistent" stroke={TEAL} fill={SURFACE_ALT} />
        <line x1={534} y1={382} x2={582} y2={382} stroke={TEAL} strokeWidth={1.6} />

        <Punchline y={554} text="Author reads hit Primary (or wait for LSN) · Replicas absorb public load" color={TEAL} />
      </>
    ),
  },

  // 7. Partitioning vs Horizontal Sharding
  "hld-atomic-partitioning-sharding": {
    eyebrow: "SYSTEM DESIGN · DATABASES",
    title: "Partitioning vs Sharding",
    pill: "One table hits 2 TB & 50k TPS",
    height: 590,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="PARTITIONING (SINGLE HOST)" tag="split inside 1 DB instance" color={AMBER} />

        <StackedRect x={144} y={66} w={472} h={146} r={14} layers={1} stroke={AMBER} fill={SURFACE} strokeWidth={2} />
        <text x={380} y={88} textAnchor="middle" fill={AMBER} fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono, monospace)">
          ONE POSTGRES HOST · SHARED CPU &amp; DISK
        </text>

        <ServiceBox x={166} y={102} w={136} h={90} label="orders_2024" sub="Local partition" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={312} y={102} w={136} h={90} label="orders_2025" sub="Local partition" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={458} y={102} w={136} h={90} label="orders_2026" sub="Hot B-Tree" stroke={AMBER} fill={SURFACE_ALT} highlight />

        <PacketDots path="M 40 138 L 142 138" color={AMBER} count={4} dur={1.6} r={4.4} animated={animated} uid={`${uid}-pt1`} />

        <Punchline y={252} text="Fast local queries & archival — still capped by ONE machine's CPU/RAM" color={AMBER} />
        <Divider y={282} />

        <BandHeader y={322} label="SHARDING (MULTI-HOST)" tag="split across independent DB servers" color={TEAL} />

        <PacketDots path="M 36 426 L 118 426" color={AMBER} count={4} dur={1.5} r={4.3} animated={animated} uid={`${uid}-sh0`} />
        <ServiceBox x={122} y={390} w={144} h={72} label="Shard Router" sub="hash(user_id) % 3" stroke={TEAL} fill={SURFACE} highlight />

        {/* Orthogonal bus fanning to 3 independent hosts */}
        <line x1={266} y1={426} x2={320} y2={426} stroke={LINE} strokeWidth={1.6} />
        <line x1={320} y1={372} x2={320} y2={480} stroke={LINE} strokeWidth={1.6} />
        <line x1={320} y1={372} x2={382} y2={372} stroke={TEAL} strokeWidth={1.8} />
        <line x1={320} y1={426} x2={382} y2={426} stroke={TEAL} strokeWidth={1.8} />
        <line x1={320} y1={480} x2={382} y2={480} stroke={TEAL} strokeWidth={1.8} />

        <PacketDots path="M 266 426 L 320 426 L 320 372 L 382 372" color={TEAL} count={2} dur={2.0} r={4} animated={animated} uid={`${uid}-sh1`} />
        <PacketDots path="M 266 426 L 382 426" color={TEAL} count={2} dur={1.6} r={4} animated={animated} uid={`${uid}-sh2`} />
        <PacketDots path="M 266 426 L 320 426 L 320 480 L 382 480" color={TEAL} count={2} dur={2.2} r={4} animated={animated} uid={`${uid}-sh3`} />

        <ServiceBox x={384} y={350} w={218} h={44} label="DB Shard 0 (Host A)" sub="650 GB · Own CPU" stroke={TEAL} fill={SURFACE} layers={2} dx={7} dy={6} />
        <ServiceBox x={384} y={404} w={218} h={44} label="DB Shard 1 (Host B)" sub="650 GB · Own CPU" stroke={TEAL} fill={SURFACE} layers={2} dx={7} dy={6} />
        <ServiceBox x={384} y={458} w={218} h={44} label="DB Shard 2 (Host C)" sub="650 GB · Own CPU" stroke={TEAL} fill={SURFACE} layers={2} dx={7} dy={6} />

        <text x={674} y={412} textAnchor="middle" fill={MUTED} fontSize="11" fontFamily="var(--font-mono, monospace)">trade-off:</text>
        <text x={674} y={428} textAnchor="middle" fill={AMBER} fontSize="11" fontWeight="700">avoid cross-</text>
        <text x={674} y={444} textAnchor="middle" fill={AMBER} fontSize="11" fontWeight="700">shard JOINs</text>

        <Punchline y={554} text="Linear write & storage scaling — pick a high-cardinality shard key" color={TEAL} />
      </>
    ),
  },

  // 8. Naive Dual-Write vs Transactional Outbox + Debezium CDC
  "hld-deep-outbox-saga": {
    eyebrow: "SYSTEM DESIGN · CONSISTENCY",
    title: "Dual-Write vs Transactional Outbox",
    pill: "DB commit & Kafka event must stay atomic",
    height: 580,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="NAIVE DUAL-WRITE (BUGGY)" tag="2 separate network calls" color={AMBER} />

        <ServiceBox x={50} y={114} w={164} h={66} label="Order Service" sub="save DB then send Kafka" stroke={AMBER} fill={SURFACE} />

        <line x1={214} y1={132} x2={346} y2={98} stroke={TEAL} strokeWidth={2} />
        <text x={280} y={102} textAnchor="middle" fill={TEAL} fontSize="10.5" fontFamily="var(--font-mono, monospace)">1. COMMIT OK</text>
        <ServiceBox x={350} y={66} w={196} h={56} label="PostgreSQL" sub="orders row saved ✓" stroke={TEAL} fill={SURFACE} />

        <line x1={214} y1={164} x2={346} y2={194} stroke={RED} strokeWidth={2} strokeDasharray="5 4" />
        <text x={280} y={196} textAnchor="middle" fill={RED} fontSize="10.5" fontFamily="var(--font-mono, monospace)">2. Pod dies!</text>
        <ServiceBox x={350} y={162} w={196} h={56} label="Kafka Topic" sub="Event LOST forever ✕" stroke={RED} fill={SURFACE_ALT} highlight />

        <line x1={546} y1={94} x2={586} y2={132} stroke={RED} strokeWidth={1.5} strokeDasharray="4 4" />
        <line x1={546} y1={190} x2={586} y2={162} stroke={RED} strokeWidth={1.5} strokeDasharray="4 4" />
        <ServiceBox x={586} y={114} w={132} h={66} label="Split-Brain" sub="Order != Ship" stroke={RED} fill={SURFACE_ALT} />

        <Punchline y={256} text="Silent mismatch: paid order exists in DB, downstream never notified" color={AMBER} />
        <Divider y={286} />

        <BandHeader y={326} label="TRANSACTIONAL OUTBOX + CDC" tag="1 local ACID commit" color={TEAL} />

        <ServiceBox x={42} y={404} w={132} h={64} label="Order Service" sub="BEGIN … COMMIT" stroke={TEAL} fill={SURFACE} highlight />
        <line x1={174} y1={436} x2={228} y2={436} stroke={TEAL} strokeWidth={2} />
        <PacketDots path="M 174 436 L 228 436" color={TEAL} count={2} dur={1.4} r={4} animated={animated} uid={`${uid}-ob1`} />

        {/* Single ACID DB holding both orders + outbox */}
        <StackedRect x={230} y={366} w={184} h={142} r={12} layers={1} stroke={TEAL} fill={SURFACE} strokeWidth={2} />
        <text x={322} y={386} textAnchor="middle" fill={TEAL} fontSize="10.5" fontWeight="800" fontFamily="var(--font-mono, monospace)">
          1 ACID TRANSACTION
        </text>
        <ServiceBox x={248} y={398} w={148} h={42} label="orders table" sub="INSERT row" stroke={LINE} fill={SURFACE_ALT} />
        <ServiceBox x={248} y={450} w={148} h={42} label="outbox table" sub="INSERT event" stroke={TEAL} fill={SURFACE_ALT} highlight />

        {/* WAL stream to Debezium -> Kafka */}
        <line x1={414} y1={471} x2={466} y2={471} stroke={TEAL} strokeWidth={2} />
        <PacketDots path="M 414 471 L 466 471" color={TEAL} count={2} dur={1.5} r={4} animated={animated} uid={`${uid}-ob2`} />
        <text x={440} y={460} textAnchor="middle" fill={MUTED} fontSize="10" fontFamily="var(--font-mono, monospace)">WAL</text>

        <ServiceBox x={468} y={436} w={118} h={68} label="Debezium" sub="CDC connector" stroke={TEAL} fill={SURFACE} />
        <line x1={586} y1={471} x2={618} y2={471} stroke={TEAL} strokeWidth={2} />
        <PacketDots path="M 586 471 L 618 471" color={AMBER} count={2} dur={1.2} r={4} animated={animated} uid={`${uid}-ob3`} />

        <ServiceBox x={620} y={436} w={100} h={68} label="Kafka" sub="At-least-once" stroke={TEAL} fill={SURFACE_ALT} highlight />

        <Punchline y={554} text="Both or none committed atomically · Consumers dedupe by event_id" color={TEAL} />
      </>
    ),
  },

  // 9. Optimistic (CAS) vs Pessimistic Locking
  "hld-deep-locking": {
    eyebrow: "SYSTEM DESIGN · CONCURRENCY",
    title: "Optimistic vs Pessimistic Locking",
    pill: "Two users grab the same seat / spot",
    height: 580,
    render: (animated, uid) => (
      <>
        <BandHeader y={34} label="OPTIMISTIC LOCKING (CAS)" tag="no waiting locks · version column" color={AMBER} />

        <ServiceBox x={46} y={78} w={132} h={48} label="Gate A" sub="reads v=7" stroke={TEAL} fill={SURFACE} />
        <ServiceBox x={46} y={156} w={132} h={48} label="Gate B" sub="reads v=7" stroke={AMBER} fill={SURFACE} />

        <line x1={178} y1={102} x2={292} y2={122} stroke={TEAL} strokeWidth={1.8} />
        <line x1={178} y1={180} x2={292} y2={156} stroke={AMBER} strokeWidth={1.8} strokeDasharray="5 4" />
        <PacketDots path="M 178 102 L 292 122" color={TEAL} count={2} dur={1.6} r={4} animated={animated} uid={`${uid}-op1`} />

        <ServiceBox x={296} y={102} w={218} h={76} label="WHERE id=14 AND v=7" sub="SET status='HELD', v=8" stroke={AMBER} fill={SURFACE_ALT} highlight />

        <line x1={514} y1={122} x2={560} y2={102} stroke={TEAL} strokeWidth={1.8} />
        <line x1={514} y1={158} x2={560} y2={180} stroke={RED} strokeWidth={1.8} />

        <ServiceBox x={562} y={78} w={156} h={48} label="Gate A: 1 row ✓" sub="Winner (v→8)" stroke={TEAL} fill={SURFACE} />
        <ServiceBox x={562} y={156} w={156} h={48} label="Gate B: 0 rows" sub="Retry next spot" stroke={RED} fill={SURFACE_ALT} />

        <Punchline y={252} text="Zero lock waits — best for low to medium contention" color={AMBER} />
        <Divider y={282} />

        <BandHeader y={322} label="PESSIMISTIC LOCKING" tag="SELECT ... FOR UPDATE" color={TEAL} />

        <ServiceBox x={46} y={366} w={132} h={50} label="TX 1 (Holder)" sub="holds row lock" stroke={TEAL} fill={SURFACE} highlight />
        <ServiceBox x={46} y={446} w={132} h={50} label="TX 2 (Waiter)" sub="blocked / skips" stroke={AMBER} fill={SURFACE} dashed />

        <line x1={178} y1={391} x2={316} y2={412} stroke={TEAL} strokeWidth={2.2} />
        <line x1={178} y1={471} x2={316} y2={446} stroke={RED} strokeWidth={1.8} strokeDasharray="5 4" />
        <PacketDots path="M 178 391 L 316 412" color={TEAL} count={2} dur={1.6} r={4} animated={animated} uid={`${uid}-pl1`} />

        <ServiceBox x={318} y={388} w={210} h={82} label="Row F2-C14 [LOCKED]" sub="Exclusive until COMMIT" stroke={TEAL} fill={SURFACE_ALT} highlight />

        <ServiceBox x={566} y={366} w={152} h={50} label="COMMIT releases" sub="Zero lost updates" stroke={TEAL} fill={SURFACE} />
        <ServiceBox x={566} y={446} w={152} h={50} label="SKIP LOCKED" sub="Good for job queues" stroke={LINE} fill={SURFACE_ALT} />
        <line x1={528} y1={412} x2={566} y2={391} stroke={TEAL} strokeWidth={1.6} />
        <line x1={528} y1={446} x2={566} y2={471} stroke={LINE} strokeWidth={1.5} strokeDasharray="4 4" />

        <Punchline y={548} text="Zero retry churn under hot contention — never hold across HTTP calls" color={TEAL} />
      </>
    ),
  },
};

export function hasProductionDiagram(questionId?: string): boolean {
  return Boolean(questionId && PRODUCTION_DIAGRAMS[questionId]);
}

export default function SDProductionDiagram({ questionId }: { questionId: string }) {
  const meta = PRODUCTION_DIAGRAMS[questionId];
  const [animated, setAnimated] = useState(true);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (animated && typeof svg.unpauseAnimations === "function") {
      svg.unpauseAnimations();
    } else if (!animated && typeof svg.pauseAnimations === "function") {
      svg.pauseAnimations();
    }
  }, [animated]);

  if (!meta) return null;

  const H = meta.height ?? 590;
  const uid = questionId.replace(/[^a-zA-Z0-9]/g, "");

  return (
    <figure className="sdp-card" aria-label={meta.title}>
      <div className="sdp-topbar">
        <span className="sdp-eyebrow">{meta.eyebrow}</span>
        <button
          type="button"
          className="sdp-motion-btn"
          onClick={() => setAnimated((v) => !v)}
          aria-pressed={!animated}
          title={animated ? "Pause packet animation" : "Resume packet animation"}
        >
          {animated ? "Pause" : "Animate"}
        </button>
      </div>

      <h3 className="sdp-title">{meta.title}</h3>
      <div className="sdp-pill-wrap">
        <span className="sdp-pill">{meta.pill}</span>
      </div>

      <div className="sdp-svg-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 760 ${H}`}
          className="sdp-svg"
          role="img"
          aria-label={`${meta.title} — ${meta.pill}`}
        >
          {meta.render(animated, uid)}
        </svg>
      </div>
    </figure>
  );
}
