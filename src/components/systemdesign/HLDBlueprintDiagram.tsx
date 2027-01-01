"use client";

import React, { useEffect, useState } from "react";
import { HLDBlueprint, HLDBlueprintVariant } from "@/types";
import { formatInlineText } from "@/components/FormattedText";
import { FiPause, FiPlay, FiSkipBack, FiSkipForward } from "react-icons/fi";
import {
  FanoutFeedSvg,
  FlashGateSvg,
  GeoDispatchSvg,
  MediaPipelineSvg,
  RealtimeWsSvg,
  TelemetryStreamSvg,
} from "./HLDBlueprintVariants";

const VARIANT_LABELS: Record<HLDBlueprintVariant, string> = {
  "flash-gate": "FLASH ADMISSION FUNNEL",
  "realtime-ws": "REALTIME WEBSOCKET MESH",
  "media-pipeline": "SPLIT DATA & CONTROL PLANE",
  "geo-dispatch": "GEO / H3 DISPATCH STREAM",
  "telemetry-stream": "STREAM & TIERED ENGINES",
  "fanout-feed": "EDGE READ & HYBRID FAN-OUT",
  "acid-ledger": "ACID LEDGER & SHARDED CORE",
};

interface HLDBlueprintDiagramProps {
  blueprint: HLDBlueprint;
}

const GOLD = "#f5b841";
const GOLD_GLOW = "rgba(245, 184, 65, 0.25)";
const WIRE = "#94a3b8";
const DIM_WIRE = "#475569";
const PANEL_BORDER = "rgba(148, 163, 184, 0.3)";
const RED = "#f87171";

function trimLabel(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export default function HLDBlueprintDiagram({
  blueprint,
}: HLDBlueprintDiagramProps) {
  const steps = blueprint.steps;
  const totalSteps = steps.length;
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying || totalSteps < 2) return;
    if (stepIdx >= totalSteps - 1) {
      const done = setTimeout(() => setIsPlaying(false), 900);
      return () => clearTimeout(done);
    }
    const timer = setTimeout(() => {
      setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
    }, 1700);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, totalSteps]);

  const currentStep = steps[Math.min(stepIdx, Math.max(0, totalSteps - 1))];
  const activeNum = currentStep?.num ?? 1;
  const activeShard = Math.max(0, Math.min(3, blueprint.activeShardIndex ?? 2));
  const shardYs = [132, 194, 256, 318];
  const shardY = shardYs[activeShard];

  const isHopActive = (hop: number) => activeNum >= hop;
  const isHopCurrent = (hop: number) => activeNum === hop;
  const strokeFor = (hop: number, defaultCol = WIRE) =>
    isHopCurrent(hop) ? GOLD : isHopActive(hop) ? GOLD : defaultCol;
  const widthFor = (hop: number, base = 1.6) =>
    isHopCurrent(hop) ? 3.2 : isHopActive(hop) ? 2.6 : base;

  const badgeFill = (hop: number) =>
    isHopCurrent(hop) ? GOLD : isHopActive(hop) ? "#d99a26" : "#1e293b";
  const badgeText = (hop: number) => (isHopActive(hop) ? "#0b0d12" : "#e2e8f0");

  return (
    <div className="flow-diagram-container sd-visual-card hld-bp-card">
      <div className="flow-diagram-header">
        <div className="flow-diagram-badge">
          <span className="pulse-dot" />
          MULTI-ZONE HLD · {VARIANT_LABELS[blueprint.variant || "acid-ledger"]}
        </div>
        <h3 className="flow-diagram-title">{formatInlineText(blueprint.title)}</h3>
        <p className="flow-diagram-subtitle">{formatInlineText(blueprint.subtitle)}</p>

        <div className="flow-step-player-bar">
          <div className="dsa-viz-transport">
            <button
              type="button"
              className="dsa-viz-ctrl-btn primary"
              onClick={() => {
                if (!isPlaying && stepIdx >= totalSteps - 1) {
                  setStepIdx(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
            >
              {isPlaying ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FiPause size={12} /> Pause
                </span>
              ) : stepIdx >= totalSteps - 1 ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FiPlay size={12} /> Replay Flow
                </span>
              ) : (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FiPlay size={12} /> Play Request Flow
                </span>
              )}
            </button>
            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              disabled={stepIdx === 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              <FiSkipBack size={12} /> Prev
            </button>
            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              disabled={stepIdx >= totalSteps - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
              }}
              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              Next <FiSkipForward size={12} />
            </button>
            <button
              type="button"
              className="dsa-viz-ctrl-btn"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
            >
              ↺ Reset
            </button>
          </div>

          {currentStep && (
            <div
              className="dsa-viz-narration"
              style={{ width: "100%", marginTop: "8px" }}
            >
              <span className="dsa-viz-narration-badge">
                {currentStep.zone} · {stepIdx + 1}/{totalSteps}
              </span>
              <div className="dsa-viz-narration-text">
                <strong>
                  Step {currentStep.num}: {formatInlineText(currentStep.title)}
                </strong>{" "}
                — {formatInlineText(currentStep.detail)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable domain-specific blueprint canvas */}
      <div className="sd-svg-scroll hld-bp-scroll">
        {blueprint.variant === "flash-gate" ? (
          <FlashGateSvg blueprint={blueprint} activeNum={activeNum} />
        ) : blueprint.variant === "realtime-ws" ? (
          <RealtimeWsSvg blueprint={blueprint} activeNum={activeNum} />
        ) : blueprint.variant === "media-pipeline" ? (
          <MediaPipelineSvg blueprint={blueprint} activeNum={activeNum} />
        ) : blueprint.variant === "geo-dispatch" ? (
          <GeoDispatchSvg blueprint={blueprint} activeNum={activeNum} />
        ) : blueprint.variant === "telemetry-stream" ? (
          <TelemetryStreamSvg blueprint={blueprint} activeNum={activeNum} />
        ) : blueprint.variant === "fanout-feed" ? (
          <FanoutFeedSvg blueprint={blueprint} activeNum={activeNum} />
        ) : (
        <svg
          viewBox="0 0 1120 568"
          className="hld-bp-svg"
          role="img"
          aria-label={blueprint.title}
        >
          <defs>
            <marker
              id="bp-arr-gold"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0 L7,3.5 L0,7 Z" fill={GOLD} />
            </marker>
            <marker
              id="bp-arr-wire"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0 L7,3.5 L0,7 Z" fill={WIRE} />
            </marker>
            <marker
              id="bp-arr-dim"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0 L7,3.5 L0,7 Z" fill={DIM_WIRE} />
            </marker>
          </defs>

          {/* Subtle dark blueprint background */}
          <rect x="0" y="0" width="1120" height="568" rx="14" fill="#090b10" />

          {/* ================= ZONE FRAMES ================= */}
          {/* CLIENT */}
          <rect x="14" y="14" width="118" height="416" rx="10" fill="none" stroke={PANEL_BORDER} strokeWidth="1.2" />
          <text x="26" y="34" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fill="#94a3b8">
            CLIENT
          </text>

          {/* EDGE */}
          <rect x="144" y="14" width="218" height="416" rx="10" fill="none" stroke={PANEL_BORDER} strokeWidth="1.2" />
          <text x="156" y="34" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fill="#94a3b8">
            EDGE
          </text>

          {/* APP */}
          <rect x="374" y="14" width="256" height="416" rx="10" fill="none" stroke={PANEL_BORDER} strokeWidth="1.2" />
          <text x="386" y="34" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fill="#94a3b8">
            APP
          </text>

          {/* DATA */}
          <rect x="642" y="14" width="464" height="416" rx="10" fill="none" stroke={PANEL_BORDER} strokeWidth="1.2" />
          <text x="654" y="34" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fill="#94a3b8">
            DATA
          </text>

          {/* MONITORING */}
          <rect x="14" y="442" width="348" height="112" rx="10" fill="none" stroke={activeNum >= 8 ? GOLD : PANEL_BORDER} strokeWidth={activeNum >= 8 ? 2 : 1.2} />
          <text x="26" y="462" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fill={activeNum >= 8 ? GOLD : "#94a3b8"}>
            MONITORING
          </text>

          {/* ASYNC */}
          <rect x="374" y="442" width="732" height="112" rx="10" fill="none" stroke={activeNum >= 7 ? GOLD : PANEL_BORDER} strokeWidth={activeNum >= 7 ? 2 : 1.2} />
          <text x="386" y="462" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fill={activeNum >= 7 ? GOLD : "#94a3b8"}>
            ASYNC
          </text>

          {/* ================= CLIENT ZONE ================= */}
          {/* Users Icon */}
          <g transform="translate(73, 98)">
            <circle cx="-14" cy="-8" r="8" fill="none" stroke="#e2e8f0" strokeWidth="1.8" />
            <circle cx="14" cy="-8" r="8" fill="none" stroke="#e2e8f0" strokeWidth="1.8" />
            <circle cx="0" cy="-14" r="9.5" fill="#090b10" stroke="#e2e8f0" strokeWidth="2" />
            <path d="M-26,18 C-26,6 -12,4 -4,10 M26,18 C26,6 12,4 4,10 M-14,22 C-14,8 14,8 14,22" fill="none" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
            <text x="0" y="40" textAnchor="middle" fontSize="12" fontWeight="750" fill="#f8fafc">
              Users
            </text>
          </g>

          {/* Mobile Request Device */}
          <g transform="translate(73, 250)">
            <rect x="-18" y="-30" width="36" height="58" rx="6" fill="#0f131b" stroke={isHopActive(1) ? GOLD : "#e2e8f0"} strokeWidth="2" />
            <rect x="-12" y="-21" width="24" height="36" rx="2" fill="rgba(245,184,65,0.06)" />
            <circle cx="0" cy="21" r="2.2" fill="#94a3b8" />
            <text x="0" y="48" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isHopActive(1) ? GOLD : "#cbd5e1"}>
              {trimLabel(blueprint.clientRequestLabel, 16)}
            </text>
          </g>

          {/* ================= EDGE ZONE ================= */}
          {/* CDN Globe */}
          <g transform="translate(204, 98)">
            <circle cx="0" cy="0" r="24" fill="#0f131b" stroke="#cbd5e1" strokeWidth="1.8" />
            <ellipse cx="0" cy="0" rx="11" ry="24" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            <line x1="-24" y1="0" x2="24" y2="0" stroke="#cbd5e1" strokeWidth="1.3" />
            <line x1="-21" y1="-11" x2="21" y2="-11" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="-21" y1="11" x2="21" y2="11" stroke="#cbd5e1" strokeWidth="1" />
            <text x="36" y="-4" fontSize="12" fontWeight="750" fill="#f8fafc">
              CDN
            </text>
            <text x="36" y="13" fontSize="9.8" fill="#94a3b8">
              {trimLabel(blueprint.cdnMetric, 18)}
            </text>
          </g>

          {/* Users -> CDN arrow */}
          <line x1="106" y1="98" x2="174" y2="98" stroke={WIRE} strokeWidth="1.6" markerEnd="url(#bp-arr-wire)" />

          {/* Rate Limiter (Token Bucket) */}
          <g transform="translate(200, 250)">
            <polygon points="-24,-22 24,-22 17,22 -17,22" fill="#0f131b" stroke={isHopActive(1) ? GOLD : "#e2e8f0"} strokeWidth="2" />
            {[-9, 0, 9].map((cx, i) => (
              <circle key={`t1-${i}`} cx={cx} cy={12} r="3.6" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            ))}
            {[-6, 4].map((cx, i) => (
              <circle key={`t2-${i}`} cx={cx} cy={3} r="3.6" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            ))}
            <circle cx="0" cy="-6" r="3.6" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            <text x="22" y="-26" fontSize="10.5" fontWeight="800" fill={RED}>
              {blueprint.rateLimitCode || "429"}
            </text>
            <text x="0" y="42" textAnchor="middle" fontSize="11.5" fontWeight="750" fill="#f8fafc">
              Rate limiter
            </text>
            <text x="0" y="56" textAnchor="middle" fontSize="9.2" fill="#94a3b8">
              {trimLabel(blueprint.rateLimitConfig, 22)}
            </text>
          </g>

          {/* Load Balancer (Hexagon Fan-out) */}
          <g transform="translate(306, 250)">
            <polygon points="0,-29 27,-15 27,15 0,29 -27,15 -27,-15" fill="#0f131b" stroke={isHopActive(2) ? GOLD : "#e2e8f0"} strokeWidth="2" />
            <line x1="-14" y1="0" x2="10" y2="0" stroke={isHopActive(2) ? GOLD : "#e2e8f0"} strokeWidth="1.6" />
            <path d="M-2,0 L12,-10 M-2,0 L12,10" fill="none" stroke={isHopActive(2) ? GOLD : "#e2e8f0"} strokeWidth="1.6" />
            <text x="0" y="-38" textAnchor="middle" fontSize="11.5" fontWeight="750" fill="#f8fafc">
              Load balancer
            </text>
          </g>

          {/* ================= APP ZONE ================= */}
          {/* Circuit Breaker + Downstream Service */}
          <g transform="translate(495, 76)">
            <line x1="-70" y1="54" x2="-70" y2="12" stroke={WIRE} strokeWidth="1.6" />
            <line x1="-70" y1="12" x2="-38" y2="12" stroke={WIRE} strokeWidth="1.6" />
            <circle cx="-35" cy="12" r="3.2" fill="#090b10" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="-32" y1="11" x2="-8" y2="2" stroke="#e2e8f0" strokeWidth="1.8" />
            <circle cx="-4" cy="12" r="3.2" fill="#090b10" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="-1" y1="12" x2="20" y2="12" stroke={WIRE} strokeWidth="1.6" markerEnd="url(#bp-arr-wire)" />
            <text x="-18" y="34" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#cbd5e1">
              Circuit breaker
            </text>
            {/* Downstream dashed pill */}
            <rect x="24" y="-12" width="110" height="44" rx="8" fill="#0f131b" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="79" y="-19" textAnchor="middle" fontSize="10.2" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.downstreamService, 20)}
            </text>
            <text x="79" y="14" textAnchor="middle" fontSize="10" fontWeight="600" fill="#94a3b8">
              Downstream API
            </text>
          </g>

          {/* 3 Stateless App Server Instances */}
          {[
            { y: 158, active: false },
            { y: 250, active: isHopActive(3) },
            { y: 342, active: false },
          ].map((srv, idx) => (
            <g key={idx} transform={`translate(425, ${srv.y})`}>
              {srv.active && (
                <rect x="-29" y="-33" width="58" height="66" rx="9" fill={GOLD_GLOW} stroke="none" />
              )}
              <rect
                x="-24"
                y="-28"
                width="48"
                height="56"
                rx="6"
                fill="#0f131b"
                stroke={srv.active ? GOLD : "#cbd5e1"}
                strokeWidth={srv.active ? 2.4 : 1.7}
              />
              {[-14, 0, 14].map((ry) => (
                <g key={ry}>
                  <rect x="-17" y={ry - 5} width="34" height="9" rx="1.5" fill="#171e2b" stroke={srv.active ? GOLD : "#64748b"} strokeWidth="1" />
                  <circle cx="11" cy={ry - 0.5} r="1.5" fill={srv.active ? GOLD : "#22c55e"} />
                </g>
              ))}
            </g>
          ))}
          <text x="425" y="392" textAnchor="middle" fontSize="12" fontWeight="750" fill="#f8fafc">
            Servers
          </text>
          <text x="425" y="407" textAnchor="middle" fontSize="9.8" fill="#94a3b8">
            {trimLabel(blueprint.appSubtitle || "stateless pods", 22)}
          </text>

          {/* Load Balancer -> 3 App Servers */}
          <path d="M333,250 L368,250 L368,158 L398,158" fill="none" stroke={WIRE} strokeWidth="1.5" markerEnd="url(#bp-arr-wire)" />
          <path d="M333,250 L368,250 L368,342 L398,342" fill="none" stroke={WIRE} strokeWidth="1.5" markerEnd="url(#bp-arr-wire)" />

          {/* Top Server -> Cache (dashed read-through) */}
          <path d="M449,158 L674,158 L674,116 L690,116" fill="none" stroke={WIRE} strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#bp-arr-wire)" />

          {/* ================= DATA ZONE ================= */}
          {/* Cache */}
          <g transform="translate(724, 110)">
            <ellipse cx="0" cy="-16" rx="28" ry="9" fill="#0f131b" stroke="#e2e8f0" strokeWidth="1.8" />
            <path d="M-28,-16 L-28,16 C-28,24 28,24 28,16 L28,-16" fill="#0f131b" stroke="#e2e8f0" strokeWidth="1.8" />
            <path d="M4,-6 L-5,5 L2,5 L-3,15 L7,3 L0,3 Z" fill="#cbd5e1" />
            <text x="0" y="-32" textAnchor="middle" fontSize="11.5" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.cacheLabel || "Cache (Redis)", 20)}
            </text>
            <text x="0" y="38" textAnchor="middle" fontSize="9.2" fill="#94a3b8">
              {trimLabel(blueprint.cacheSample, 28)}
            </text>
          </g>

          {/* Shard Router */}
          <g transform="translate(724, 250)">
            <rect
              x="-26"
              y="-34"
              width="52"
              height="68"
              rx="6"
              fill="#0f131b"
              stroke={isHopActive(5) ? GOLD : "#e2e8f0"}
              strokeWidth={isHopActive(5) ? 2.4 : 1.8}
            />
            {[-18, -6, 6, 18].map((ry, i) => (
              <g key={i}>
                <line x1="-16" y1={ry} x2="8" y2={ry} stroke={i === activeShard && isHopActive(5) ? GOLD : "#cbd5e1"} strokeWidth="1.6" />
                <circle cx="14" cy={ry} r="2.2" fill={i === activeShard && isHopActive(5) ? GOLD : "#cbd5e1"} />
              </g>
            ))}
            <text x="0" y="52" textAnchor="middle" fontSize="11" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.shardRouterLabel || "Shard router", 20)}
            </text>
          </g>

          {/* Top & bottom server -> shard router */}
          <path d="M449,170 L560,170 L560,236 L695,236" fill="none" stroke={DIM_WIRE} strokeWidth="1.4" markerEnd="url(#bp-arr-dim)" />
          <path d="M449,332 L560,332 L560,264 L695,264" fill="none" stroke={DIM_WIRE} strokeWidth="1.4" markerEnd="url(#bp-arr-dim)" />

          {/* Shared Store (Session / Idempotency / Distributed Locks) */}
          <g transform="translate(724, 376)">
            <rect
              x="-62"
              y="-22"
              width="124"
              height="44"
              rx="6"
              fill="#0f131b"
              stroke={isHopActive(4) ? GOLD : "#cbd5e1"}
              strokeWidth={isHopActive(4) ? 2.3 : 1.6}
            />
            <line x1="-4" y1="-22" x2="-4" y2="22" stroke="#475569" strokeWidth="1.3" />
            <line x1="-50" y1="-6" x2="-16" y2="-6" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="-50" y1="6" x2="-24" y2="6" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Key icon */}
            <circle cx="18" cy="0" r="6" fill="none" stroke={isHopActive(4) ? GOLD : "#cbd5e1"} strokeWidth="1.7" />
            <path d="M24,0 L46,0 M38,0 L38,6 M44,0 L44,5" stroke={isHopActive(4) ? GOLD : "#cbd5e1"} strokeWidth="1.7" fill="none" />
            <text x="0" y="-29" textAnchor="middle" fontSize="9.3" fontWeight="600" fill={isHopActive(4) ? GOLD : "#94a3b8"}>
              {trimLabel(blueprint.sharedStoreSample, 26)}
            </text>
            <text x="0" y="38" textAnchor="middle" fontSize="11" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.sharedStoreLabel, 22)}
            </text>
          </g>

          {/* Shards & Read Replicas Column */}
          <text x="844" y="96" textAnchor="middle" fontSize="11" fontWeight="750" fill="#f8fafc">
            Shards
          </text>
          <text x="908" y="96" textAnchor="middle" fontSize="11" fontWeight="750" fill="#94a3b8">
            Replicas
          </text>
          {shardYs.map((sy, idx) => {
            const isSel = idx === activeShard && isHopActive(6);
            return (
              <g key={idx}>
                {/* Router -> Shard line */}
                {idx !== activeShard && (
                  <path
                    d={`M750,${236 + idx * 9} L792,${236 + idx * 9} L792,${sy} L820,${sy}`}
                    fill="none"
                    stroke={WIRE}
                    strokeWidth="1.4"
                    markerEnd="url(#bp-arr-wire)"
                  />
                )}
                {/* Primary Shard */}
                <g transform={`translate(844, ${sy})`}>
                  {isSel && <rect x="-24" y="-24" width="48" height="48" rx="8" fill={GOLD_GLOW} />}
                  <ellipse cx="0" cy="-12" rx="18" ry="6" fill="#0f131b" stroke={isSel ? GOLD : "#e2e8f0"} strokeWidth={isSel ? 2.2 : 1.6} />
                  <path d="M-18,-12 L-18,12 C-18,18 18,18 18,12 L18,-12" fill="#0f131b" stroke={isSel ? GOLD : "#e2e8f0"} strokeWidth={isSel ? 2.2 : 1.6} />
                  <line x1="-18" y1="-2" x2="18" y2="-2" stroke={isSel ? GOLD : "#64748b"} strokeWidth="1.1" />
                </g>
                {/* 2 Read Replicas */}
                {[896, 924].map((rx) => (
                  <g key={rx} transform={`translate(${rx}, ${sy})`}>
                    <ellipse cx="0" cy="-10" rx="11" ry="4" fill="#0f131b" stroke="#64748b" strokeWidth="1.2" />
                    <path d="M-11,-10 L-11,10 C-11,14 11,14 11,10 L11,-10" fill="#0f131b" stroke="#64748b" strokeWidth="1.2" />
                  </g>
                ))}
                {idx === activeShard && (
                  <text x="946" y={sy + 4} fontSize="10" fontWeight="750" fill={isSel ? GOLD : "#94a3b8"}>
                    {trimLabel(blueprint.activeShardNote, 18)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Object Storage */}
          <g transform="translate(1038, 360)">
            <rect x="-42" y="-22" width="84" height="44" rx="5" fill="#0f131b" stroke="#cbd5e1" strokeWidth="1.7" />
            <rect x="-32" y="-12" width="16" height="16" rx="2" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            <rect x="-8" y="-12" width="16" height="16" rx="2" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            <rect x="16" y="-12" width="16" height="16" rx="2" fill="none" stroke="#cbd5e1" strokeWidth="1.3" />
            <text x="0" y="-30" textAnchor="middle" fontSize="9.2" fill="#94a3b8">
              {trimLabel(blueprint.objectStorageNote, 20)}
            </text>
            <text x="0" y="38" textAnchor="middle" fontSize="10.8" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.objectStorageLabel || "Object storage", 18)}
            </text>
          </g>

          {/* ================= GOLDEN CRITICAL REQUEST PATH (Hops 1..6) ================= */}
          {/* 1: Mobile -> Rate Limiter */}
          <line x1="91" y1="250" x2="173" y2="250" stroke={strokeFor(1)} strokeWidth={widthFor(1)} markerEnd={isHopActive(1) ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />
          {/* 2: Rate Limiter -> Load Balancer */}
          <line x1="224" y1="250" x2="275" y2="250" stroke={strokeFor(2)} strokeWidth={widthFor(2)} markerEnd={isHopActive(2) ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />
          {/* 3: Load Balancer -> Active App Server */}
          <line x1="333" y1="250" x2="398" y2="250" stroke={strokeFor(3)} strokeWidth={widthFor(3)} markerEnd={isHopActive(3) ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />
          {/* 4: Active App Server -> Shared Store (dashed amber) */}
          <path d="M449,266 L500,266 L500,376 L659,376" fill="none" stroke={strokeFor(4, WIRE)} strokeWidth={widthFor(4, 1.5)} strokeDasharray="6 4" markerEnd={isHopActive(4) ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />
          {/* 5: Active App Server -> Shard Router */}
          <line x1="449" y1="250" x2="695" y2="250" stroke={strokeFor(5)} strokeWidth={widthFor(5)} markerEnd={isHopActive(5) ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />
          {/* 6: Shard Router -> Active Shard */}
          <path d={`M750,250 L792,250 L792,${shardY} L822,${shardY}`} fill="none" stroke={strokeFor(6)} strokeWidth={widthFor(6)} markerEnd={isHopActive(6) ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />

          {/* Numbered Step Badges 1..6 */}
          {[
            { num: 1, x: 132, y: 250 },
            { num: 2, x: 250, y: 250 },
            { num: 3, x: 368, y: 250 },
            { num: 4, x: 500, y: 318 },
            { num: 5, x: 660, y: 250 },
            { num: 6, x: 786, y: shardY },
          ].map((b) => (
            <g key={b.num}>
              <circle cx={b.x} cy={b.y} r="11" fill={badgeFill(b.num)} stroke={isHopActive(b.num) ? "#0b0d12" : "#64748b"} strokeWidth="1.5" />
              <text x={b.x} y={b.y + 4} textAnchor="middle" fontSize="10.8" fontWeight="800" fill={badgeText(b.num)}>
                {b.num}
              </text>
            </g>
          ))}

          {/* ================= ASYNC ZONE ================= */}
          {/* Bottom App Server -> Message Queue */}
          <path
            d="M425,372 L425,498 L544,498"
            fill="none"
            stroke={activeNum >= 7 ? GOLD : WIRE}
            strokeWidth={activeNum >= 7 ? 2.6 : 1.5}
            markerEnd={activeNum >= 7 ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"}
          />

          {/* Message Queue Tube */}
          <g transform="translate(658, 498)">
            <rect x="-110" y="-19" width="220" height="38" rx="19" fill="#0f131b" stroke={activeNum >= 7 ? GOLD : "#e2e8f0"} strokeWidth={activeNum >= 7 ? 2.2 : 1.7} />
            {[-72, -24, 24, 72].map((ex) => (
              <g key={ex} transform={`translate(${ex}, 0)`}>
                <rect x="-15" y="-9" width="30" height="18" rx="2" fill="none" stroke={activeNum >= 7 ? GOLD : "#cbd5e1"} strokeWidth="1.4" />
                <path d="M-15,-9 L0,2 L15,-9" fill="none" stroke={activeNum >= 7 ? GOLD : "#cbd5e1"} strokeWidth="1.4" />
              </g>
            ))}
            <text x="0" y="-26" textAnchor="middle" fontSize="10" fontWeight="650" fill={activeNum >= 7 ? GOLD : "#cbd5e1"}>
              &ldquo;{trimLabel(blueprint.queueEventLabel, 28)}&rdquo;
            </text>
            <text x="0" y="34" textAnchor="middle" fontSize="11.2" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.queueName || "Message queue (Kafka)", 26)}
            </text>
          </g>

          {/* Message Queue -> Workers */}
          <line x1="768" y1="498" x2="826" y2="498" stroke={activeNum >= 7 ? GOLD : WIRE} strokeWidth={activeNum >= 7 ? 2.6 : 1.6} markerEnd={activeNum >= 7 ? "url(#bp-arr-gold)" : "url(#bp-arr-wire)"} />
          <g transform="translate(894, 498)">
            {[-38, 0, 38].map((wx) => (
              <g key={wx} transform={`translate(${wx}, 0)`}>
                <rect x="-13" y="-20" width="26" height="40" rx="4" fill="#0f131b" stroke={activeNum >= 7 ? GOLD : "#cbd5e1"} strokeWidth="1.6" />
                {[-9, 0, 9].map((wy) => (
                  <line key={wy} x1="-7" y1={wy} x2="7" y2={wy} stroke={activeNum >= 7 ? GOLD : "#94a3b8"} strokeWidth="1.6" />
                ))}
              </g>
            ))}
            <text x="0" y="34" textAnchor="middle" fontSize="11.2" fontWeight="750" fill="#f8fafc">
              {trimLabel(blueprint.workersLabel || "Workers", 24)}
            </text>
          </g>

          {/* ================= MONITORING ZONE (4 GOLDEN SIGNALS) ================= */}
          {[
            { label: "latency", sub: blueprint.monitoringNotes?.latency || "p99 < 150ms", x: 26, type: "line" },
            { label: "traffic", sub: blueprint.monitoringNotes?.traffic || "RPS", x: 109, type: "bars" },
            { label: "errors", sub: blueprint.monitoringNotes?.errors || "5xx < 0.1%", x: 192, type: "spikes" },
            { label: "saturation", sub: blueprint.monitoringNotes?.saturation || "CPU / Pool", x: 275, type: "meter" },
          ].map((m) => (
            <g key={m.label} transform={`translate(${m.x}, 474)`}>
              <rect x="0" y="0" width="74" height="48" rx="6" fill="#0f131b" stroke={activeNum >= 8 ? GOLD : "#475569"} strokeWidth="1.3" />
              {m.type === "line" && (
                <polyline points="8,36 20,28 30,32 42,14 54,26 66,18" fill="none" stroke={activeNum >= 8 ? GOLD : "#cbd5e1"} strokeWidth="1.8" />
              )}
              {m.type === "bars" &&
                [18, 28, 36, 22, 32, 24].map((bh, i) => (
                  <rect key={i} x={10 + i * 9.5} y={40 - bh} width="4" height={bh} rx="1" fill={activeNum >= 8 ? GOLD : "#cbd5e1"} />
                ))}
              {m.type === "spikes" && (
                <>
                  <line x1="8" y1="38" x2="66" y2="38" stroke="#64748b" strokeWidth="1.2" />
                  <line x1="24" y1="38" x2="24" y2="18" stroke={RED} strokeWidth="2.4" />
                  <line x1="48" y1="38" x2="48" y2="24" stroke={RED} strokeWidth="2.4" />
                </>
              )}
              {m.type === "meter" && (
                <>
                  <rect x="10" y="18" width="54" height="12" rx="6" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
                  <rect x="12" y="20" width="34" height="8" rx="4" fill={activeNum >= 8 ? GOLD : "#e2e8f0"} />
                </>
              )}
              <text x="37" y="61" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#cbd5e1">
                {m.label}
              </text>
              <text x="37" y="73" textAnchor="middle" fontSize="8.2" fill="#94a3b8">
                {trimLabel(m.sub, 14)}
              </text>
            </g>
          ))}
        </svg>
        )}
      </div>
    </div>
  );
}
