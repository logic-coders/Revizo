"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { FiPause, FiPlay, FiSkipBack, FiSkipForward, FiRotateCcw } from "react-icons/fi";
import {
  HLDArchitectureNetwork,
  HLDEvolutionStage,
  HLDNetworkNode,
  HLDPipelineStage,
} from "@/types";

interface HLDArchitectureFlowProps {
  network: HLDArchitectureNetwork;
}

function truncateText(text: string, maxLen: number): string {
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

function deriveEvolutionStages(network: HLDArchitectureNetwork): HLDEvolutionStage[] {
  if (network.evolutionStages && network.evolutionStages.length > 0) {
    return network.evolutionStages;
  }

  const allIds = network.nodes.map((n) => n.id);
  const stage1Ids = network.nodes
    .filter((n) => n.category === "client" || n.category === "compute" || n.category === "database")
    .filter((n, idx, arr) => {
      // Keep first client, first 1 compute, and primary database for 1K initial setup
      if (n.category === "client") return arr.findIndex((x) => x.category === "client") === idx;
      if (n.category === "compute") return arr.findIndex((x) => x.category === "compute") === idx;
      if (n.category === "database") return arr.findIndex((x) => x.category === "database") === idx;
      return false;
    })
    .map((n) => n.id);

  // Fallback: ensure at least first & last node active in Stage 1
  const s1 =
    stage1Ids.length >= 2
      ? stage1Ids
      : [allIds[0], allIds[allIds.length - 1]].filter(Boolean);

  const stage2Ids = network.nodes
    .filter(
      (n) =>
        s1.includes(n.id) ||
        n.category === "gateway" ||
        n.category === "cache" ||
        n.category === "edge" ||
        n.category === "compute"
    )
    .map((n) => n.id);

  const s1Badges: Record<string, string> = {};
  const s2Badges: Record<string, string> = {};
  const s3Badges: Record<string, string> = {};

  network.nodes.forEach((n) => {
    if (n.category === "compute") {
      s1Badges[n.id] = "1-2 Pods";
      s2Badges[n.id] = "6-12 Pods";
      s3Badges[n.id] = "40+ Multi-AZ";
    } else if (n.category === "database") {
      s1Badges[n.id] = "Single Primary";
      s2Badges[n.id] = "Primary + Replica";
      s3Badges[n.id] = "Sharded + Replicas";
    } else if (n.category === "cache") {
      s2Badges[n.id] = "Redis Single/HA";
      s3Badges[n.id] = "Sharded + L1";
    } else if (n.category === "gateway") {
      s2Badges[n.id] = "2 Active LBs";
      s3Badges[n.id] = "Anycast Multi-AZ";
    } else if (n.category === "edge") {
      s2Badges[n.id] = "Edge CDN";
      s3Badges[n.id] = "Global PoPs";
    } else if (n.category === "queue") {
      s3Badges[n.id] = "Partitioned Kafka";
    } else if (n.category === "storage") {
      s3Badges[n.id] = "Multi-Region S3";
    }
  });

  return [
    {
      id: "stage-1m",
      label: "Stage 3: 1M Concurrent",
      concurrentUsers: "1,000,000 Concurrent",
      badge: "Full Hyperscale",
      summary:
        "Full multi-AZ architecture: Edge CDN + Anycast LB offload static/hot reads, auto-scaled stateless pods handle bursts, Redis Cluster prevents DB hot-spots, Kafka decouples async writes, and DB sharding scales writes.",
      activeNodeIds: allIds,
      nodeScaleBadges: s3Badges,
    },
    {
      id: "stage-100k",
      label: "Stage 2: 100K Concurrent",
      concurrentUsers: "100,000 Concurrent",
      badge: "Horizontal + Cache",
      summary:
        "Adds Load Balancing / API Gateway, horizontal stateless app pods, Redis caching for hot reads, and DB Read Replicas to relieve primary database CPU.",
      activeNodeIds: stage2Ids,
      nodeScaleBadges: s2Badges,
    },
    {
      id: "stage-1k",
      label: "Stage 1: 1K Concurrent",
      concurrentUsers: "1,000 Concurrent",
      badge: "Initial Lean",
      summary:
        "Minimal viable architecture: Clients talk directly to 1-2 app instances backed by a single primary database. No Kafka, CDN, or sharding overhead needed yet.",
      activeNodeIds: s1,
      nodeScaleBadges: s1Badges,
    },
  ];
}

export default function HLDArchitectureFlow({ network }: HLDArchitectureFlowProps) {
  const evolutionStages = useMemo(() => deriveEvolutionStages(network), [network]);
  const [selectedStageId, setSelectedStageId] = useState<string>(evolutionStages[0]?.id || "stage-1m");
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<"diagram" | "snake" | "horizontal">("diagram");
  const trackRef = useRef<HTMLDivElement>(null);

  const currentStage =
    evolutionStages.find((s) => s.id === selectedStageId) || evolutionStages[0];
  const activeStageNodeSet = useMemo(
    () => new Set(currentStage?.activeNodeIds || network.nodes.map((n) => n.id)),
    [currentStage, network.nodes]
  );

  // Build a complete stage list covering active nodes in the selected evolution stage
  const pipelineStages: HLDPipelineStage[] = useMemo(() => {
    if (!network) return [];
    const baseStages: HLDPipelineStage[] =
      network.pipelineStages && network.pipelineStages.length > 0
        ? network.pipelineStages
        : (network.flowSteps || []).map((st) => {
            const fromNode = network.nodes.find((n) => n.id === st.fromNodeId);
            const connection = network.connections.find((c) => c.id === st.connectionId);
            return {
              step: st.step,
              nodeId: st.fromNodeId,
              name: fromNode?.name || st.fromNodeId,
              category: (fromNode?.category || "compute") as HLDPipelineStage["category"],
              icon: fromNode?.icon || "",
              tech: fromNode?.tech || "",
              role: fromNode?.role || "",
              action: st.action,
              protocolToNext: connection?.protocol || "TCP",
              arrowLabel: connection?.label || "Next hop",
              latency: "1-5ms",
            };
          });

    const stageByNode = new Map(baseStages.map((s) => [s.nodeId, s]));
    const allStages: HLDPipelineStage[] = [...baseStages];
    for (const node of network.nodes) {
      if (!stageByNode.has(node.id)) {
        const outConn = network.connections.find((c) => c.from === node.id);
        const inConn = network.connections.find((c) => c.to === node.id);
        const refFlow = (network.flowSteps || []).find(
          (f) => f.fromNodeId === node.id || f.toNodeId === node.id
        );
        allStages.push({
          step: allStages.length + 1,
          nodeId: node.id,
          name: node.name,
          category: node.category,
          icon: node.icon,
          tech: node.tech,
          role: node.role,
          action:
            refFlow?.action ||
            outConn?.label ||
            inConn?.label ||
            `${node.name}: ${node.role}`,
          protocolToNext: outConn?.protocol || inConn?.protocol || "TCP",
          arrowLabel: outConn?.label || inConn?.label || "Forward",
          latency: "2-5ms",
        });
      }
    }

    const filtered = allStages.filter((st) => activeStageNodeSet.has(st.nodeId));
    const list = filtered.length > 0 ? filtered : allStages;
    return list.map((st, idx) => ({ ...st, step: idx + 1 }));
  }, [network, activeStageNodeSet]);

  // Split into rows of 3 for 3-column Grid Pipeline layout
  const rowsOf3: HLDPipelineStage[][] = [];
  for (let i = 0; i < pipelineStages.length; i += 3) {
    rowsOf3.push(pipelineStages.slice(i, i + 3));
  }

  const activeStage = pipelineStages[activeStepIdx] || pipelineStages[0];

  // Auto-play through all stages cleanly, stopping at the final component
  useEffect(() => {
    if (!isPlaying || pipelineStages.length < 2) return;
    if (activeStepIdx >= pipelineStages.length - 1) {
      const doneTimer = setTimeout(() => setIsPlaying(false), 700);
      return () => clearTimeout(doneTimer);
    }
    const timer = setTimeout(() => {
      setActiveStepIdx((prev) => Math.min(prev + 1, pipelineStages.length - 1));
    }, 1800);
    return () => clearTimeout(timer);
  }, [isPlaying, activeStepIdx, pipelineStages.length]);

  // Scroll active card into view in horizontal track mode
  useEffect(() => {
    if (layoutMode === "horizontal" && trackRef.current) {
      const activeEl = trackRef.current.querySelector(`[data-step-index="${activeStepIdx}"]`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }
  }, [activeStepIdx, layoutMode]);

  if (!network) return null;

  const getTierColor = (category?: string) => {
    switch (category) {
      case "client":
        return "#38bdf8"; // Cyan
      case "edge":
        return "#818cf8"; // Indigo
      case "gateway":
        return "#a855f7"; // Purple
      case "compute":
        return "#22c55e"; // Green
      case "cache":
        return "#f59e0b"; // Amber
      case "queue":
        return "#f97316"; // Orange
      case "database":
        return "#ec4899"; // Rose
      case "storage":
        return "#e11d48"; // Crimson
      default:
        return "#0ea5e9";
    }
  };

  const renderStepBlock = (stage: HLDPipelineStage, globalIdx: number) => {
    const isActive = globalIdx === activeStepIdx;
    const isPassed = globalIdx < activeStepIdx;
    const tierColor = getTierColor(stage.category);

    return (
      <div
        key={globalIdx}
        className={`pipeline-block ${isActive ? "block-active" : ""} ${
          isPassed ? "block-passed" : ""
        }`}
        data-step-index={globalIdx}
        onClick={() => {
          setActiveStepIdx(globalIdx);
          setIsPlaying(false);
        }}
        style={{
          borderColor: isActive ? tierColor : undefined,
          boxShadow: isActive ? `0 0 18px ${tierColor}45` : undefined,
        }}
      >
        <div className="block-header">
          <span
            className="block-step-badge"
            style={{ background: tierColor }}
          >
            STEP {stage.step}
          </span>
          <span className="block-category-tag">
            {stage.category.toUpperCase()}
          </span>
        </div>

        <div className="block-identity">
          {stage.icon && <span className="block-icon">{stage.icon}</span>}
          <div className="block-title-group">
            <span className="block-name">{stage.name}</span>
            {stage.tech && <span className="block-tech">{stage.tech}</span>}
          </div>
        </div>

        <p className="block-action-summary">{stage.action}</p>

        <div className="block-footer-meta">
          {stage.latency && (
            <span className="block-latency-tag">
              {stage.latency}
            </span>
          )}
          {stage.role && (
            <span className="block-role-tag">
              {stage.role}
            </span>
          )}
        </div>

        {isActive && (
          <div className="block-active-badge">
            <span className="pulse-dot" />
            ACTIVE HOP
          </div>
        )}
      </div>
    );
  };

  const renderArrowConnector = (
    stage: HLDPipelineStage,
    globalIdx: number,
    isRowTransition = false
  ) => {
    const isActive = globalIdx === activeStepIdx;

    return (
      <div
        key={`arrow-${globalIdx}`}
        className={`pipeline-arrow-connector ${isActive ? "arrow-active" : ""} ${
          isRowTransition ? "is-row-transition" : ""
        }`}
      >
        <div className="arrow-meta">
          <span className="arrow-protocol">{stage.protocolToNext}</span>
        </div>

        {/* Desktop Horizontal Line & Arrowhead */}
        <div className="arrow-line-container arrow-desktop-line">
          <div className="arrow-horizontal-line">
            <span className="arrow-pulse-particle" />
          </div>
          <svg
            className="arrow-head-svg desktop-arrow-svg"
            viewBox="0 0 16 16"
            width="14"
            height="14"
          >
            <polygon points="2,1 14,8 2,15" fill="#38bdf8" />
          </svg>
        </div>

        {/* Mobile Big Vertical Stem & Big Arrowhead */}
        <div className="arrow-line-container arrow-mobile-line">
          <div className="arrow-vertical-stem">
            <span className="arrow-vertical-pulse" />
          </div>
          <div className="arrow-big-head-wrap">
            <svg
              className="arrow-big-svg-head"
              viewBox="0 0 28 20"
              width="26"
              height="18"
            >
              <polygon points="14,20 1,3 27,3" fill="#38bdf8" />
            </svg>
          </div>
        </div>

        <span className="arrow-conn-label">{stage.arrowLabel}</span>
      </div>
    );
  };

  return (
    <div className="hld-network-container">
      {/* 1. Header Banner */}
      <div className="hld-network-header">
        <div className="hld-network-badge">
          <span className="pulse-dot" />
          INTERACTIVE 2D ARCHITECTURE &amp; TRAFFIC SCALING
        </div>
        <h3 className="hld-network-title">{network.title}</h3>
        <p className="hld-network-subtitle">{network.subtitle}</p>
        <div className="hld-scenario-tag">
          <span className="scenario-label">End-to-End Scenario:</span>
          <span className="scenario-val">{network.scenario}</span>
        </div>
      </div>

      {/* 1B. Architecture Evolution Stage Switcher (1K -> 100K -> 1M) */}
      <div className="hld-stage-switcher">
        <div className="hld-stage-tabs" role="tablist" aria-label="Traffic scale stages">
          {evolutionStages.map((stg) => {
            const isSelected = stg.id === currentStage?.id;
            return (
              <button
                key={stg.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`hld-stage-tab ${isSelected ? "active" : ""}`}
                onClick={() => {
                  setSelectedStageId(stg.id);
                  setActiveStepIdx(0);
                  setIsPlaying(false);
                }}
              >
                <span className="hld-stage-tab-title">{stg.label}</span>
                <span className="hld-stage-tab-badge">{stg.badge}</span>
              </button>
            );
          })}
        </div>
        {currentStage && (
          <div className="hld-stage-summary-bar">
            <strong>{currentStage.concurrentUsers}:</strong> {currentStage.summary}
          </div>
        )}
      </div>

      {/* 2. Pipeline Controls & Stepper */}
      <div className="hld-stepper-panel">
        <div className="hld-stepper-top">
          <div className="stepper-status">
            <span className="stepper-step-indicator">
              STEP {activeStepIdx + 1} OF {pipelineStages.length}
            </span>
            <span className="stepper-active-title">
              {activeStage?.name}
            </span>
          </div>

          <div className="stepper-controls-wrapper">
            {/* View Mode Toggle */}
            <div className="hld-mode-toggle">
              <button
                type="button"
                className={`mode-btn ${layoutMode === "diagram" ? "active" : ""}`}
                onClick={() => setLayoutMode("diagram")}
                title="2D Layered System Architecture Diagram"
              >
                2D Architecture
              </button>
              <button
                type="button"
                className={`mode-btn ${layoutMode === "snake" ? "active" : ""}`}
                onClick={() => setLayoutMode("snake")}
                title="Structured 3-column grid pipeline"
              >
                ▦ Flow Cards
              </button>
              <button
                type="button"
                className={`mode-btn ${layoutMode === "horizontal" ? "active" : ""}`}
                onClick={() => setLayoutMode("horizontal")}
                title="Continuous horizontal scroll track"
              >
                ↔ Track
              </button>
            </div>

            {/* Simulation controls */}
            <div className="stepper-controls">
              <button
                type="button"
                className="stepper-btn"
                disabled={activeStepIdx === 0}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx((prev) => Math.max(0, prev - 1));
                }}
                aria-label="Previous step"
                style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
              >
                <FiSkipBack size={12} /> Prev
              </button>
              <button
                type="button"
                className={`stepper-btn stepper-play-btn ${isPlaying ? "playing" : ""}`}
                style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                onClick={() => {
                  if (!isPlaying && activeStepIdx >= pipelineStages.length - 1) {
                    setActiveStepIdx(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying(!isPlaying);
                  }
                }}
              >
                {isPlaying ? (
                  <>
                    <FiPause size={12} /> Pause
                  </>
                ) : activeStepIdx >= pipelineStages.length - 1 ? (
                  <>
                    <FiPlay size={12} /> Replay
                  </>
                ) : (
                  <>
                    <FiPlay size={12} /> Play
                  </>
                )}
              </button>
              <button
                type="button"
                className="stepper-btn"
                disabled={activeStepIdx >= pipelineStages.length - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx((prev) =>
                    Math.min(pipelineStages.length - 1, prev + 1)
                  );
                }}
                aria-label="Next step"
                style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
              >
                Next <FiSkipForward size={12} />
              </button>
              <button
                type="button"
                className="stepper-btn"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx(0);
                }}
                aria-label="Reset simulation"
                title="Reset"
                style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
              >
                <FiRotateCcw size={12} /> Reset
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Active Step Narration Bar */}
      {activeStage && (
        <div className="hld-active-narration">
          {activeStage.icon && <span className="hld-narration-icon">{activeStage.icon}</span>}
          <div className="hld-narration-body">
            <div className="hld-narration-title">
              <span>{activeStage.name}</span>
              {activeStage.tech && <span className="hld-narration-tech">{activeStage.tech}</span>}
              {activeStage.latency && <span className="hld-narration-lat">{activeStage.latency}</span>}
            </div>
            <p className="hld-narration-desc">{activeStage.action}</p>
          </div>
        </div>
      )}

      {/* 3. Architecture Diagram / Pipeline Viewport */}
      <div
        className={`hld-pipeline-viewport ${
          layoutMode === "horizontal"
            ? "hld-viewport-scroll"
            : layoutMode === "diagram"
            ? "hld-viewport-diagram"
            : "hld-viewport-snake"
        }`}
        ref={trackRef}
      >
        {layoutMode === "diagram" ? (
          (() => {
            const tierDefs: { id: string; title: string; cats: HLDNetworkNode["category"][] }[] = [
              { id: "edge", title: "CLIENT & EDGE LAYER", cats: ["client", "edge"] },
              { id: "gateway", title: "LOAD BALANCING & API GATEWAY", cats: ["gateway"] },
              { id: "compute", title: "APPLICATION & MICROSERVICES TIER", cats: ["compute"] },
              { id: "data", title: "CACHE, ASYNC QUEUE & PERSISTENT DATA", cats: ["cache", "queue", "database", "storage"] },
            ];

            const populatedTiers = tierDefs
              .map((t) => ({
                ...t,
                nodes: network.nodes.filter((n) => t.cats.includes(n.category)),
              }))
              .filter((t) => t.nodes.length > 0);

            const svgW = 1020;
            const boxW = 192;
            const boxH = 74;
            const tierHeaderH = 30;
            const subRowGap = 52;
            const tierBottomPad = 18;
            const betweenTierGap = 42;
            const startY = 82;

            interface PositionedNode extends HLDNetworkNode {
              x: number;
              y: number;
              tierId: string;
              subRow: number;
              colCount: number;
            }

            type Rect = { x1: number; y1: number; x2: number; y2: number };
            const rectsOverlap = (r1: Rect, r2: Rect) =>
              r1.x1 < r2.x2 && r1.x2 > r2.x1 && r1.y1 < r2.y2 && r1.y2 > r2.y1;

            const tierBoxes: { title: string; y: number; h: number }[] = [];
            const titleRects: Rect[] = [];
            const positioned: PositionedNode[] = [];
            let curY = startY;

            populatedTiers.forEach((tier) => {
              const maxPerRow = 3;
              const rowsNeeded = Math.ceil(tier.nodes.length / maxPerRow);
              const tierTop = curY - boxH / 2 - tierHeaderH;
              const lastRowY = curY + (rowsNeeded - 1) * (boxH + subRowGap);
              const tierBottom = lastRowY + boxH / 2 + tierBottomPad;
              const tierH = tierBottom - tierTop;

              tierBoxes.push({ title: tier.title, y: tierTop, h: tierH });
              titleRects.push({
                x1: 28,
                y1: tierTop + 4,
                x2: 32 + tier.title.length * 6.8 + 12,
                y2: tierTop + 22,
              });

              for (let r = 0; r < rowsNeeded; r++) {
                const slice = tier.nodes.slice(r * maxPerRow, r * maxPerRow + maxPerRow);
                const count = slice.length;
                const rowY = curY + r * (boxH + subRowGap);
                const usableW = svgW - 80;
                const spacing = usableW / Math.max(1, count);

                slice.forEach((n, idx) => {
                  const cx = 40 + spacing * idx + spacing / 2;
                  positioned.push({
                    ...n,
                    x: cx,
                    y: rowY,
                    tierId: tier.id,
                    subRow: r,
                    colCount: count,
                  });
                });
              }

              curY = tierBottom + betweenTierGap + tierHeaderH + boxH / 2;
            });

            const svgH = Math.max(300, curY - betweenTierGap - tierHeaderH - boxH / 2 + 18);
            const nodePosMap = new Map(positioned.map((n) => [n.id, n]));
            const activeNodeId = activeStage?.nodeId;

            const nodeRects: Rect[] = positioned.map((n) => ({
              x1: n.x - boxW / 2 - 6,
              y1: n.y - boxH / 2 - 6,
              x2: n.x + boxW / 2 + 6,
              y2: n.y + boxH / 2 + 6,
            }));

            // Build connections covering active nodes in this stage
            const visibleEdges =
              network.connections.filter(
                (c) => activeStageNodeSet.has(c.from) && activeStageNodeSet.has(c.to)
              ).length > 0
                ? network.connections.filter(
                    (c) => activeStageNodeSet.has(c.from) && activeStageNodeSet.has(c.to)
                  )
                : pipelineStages.slice(0, -1).map((st, idx) => ({
                    id: `auto-${idx}`,
                    from: st.nodeId,
                    to: pipelineStages[idx + 1].nodeId,
                    label: st.arrowLabel || st.protocolToNext || "Next",
                    protocol: st.protocolToNext || "HTTPS",
                    step: idx + 1,
                  }));

            const placedPills: Rect[] = [];
            const renderedEdges = visibleEdges
              .map((conn, cIdx) => {
                const a = nodePosMap.get(conn.from);
                const b = nodePosMap.get(conn.to);
                if (!a || !b) return null;

                const sameRow = Math.abs(a.y - b.y) < 10;
                const rowSpacing = (svgW - 80) / Math.max(1, a.colCount);
                const isSkipSameRow = sameRow && Math.abs(b.x - a.x) > rowSpacing * 1.15;

                let pathD = "";
                const samplePts: { x: number; y: number }[] = [];

                if (isSkipSameRow) {
                  const x1 = a.x;
                  const y1 = a.y - boxH / 2;
                  const x2 = b.x;
                  const y2 = b.y - boxH / 2;
                  const arcY = y1 - 24;
                  const mx = (x1 + x2) / 2;
                  pathD = `M ${x1} ${y1} Q ${mx} ${arcY} ${x2} ${y2}`;
                  [0.5, 0.35, 0.65].forEach((t) => {
                    const mt = 1 - t;
                    samplePts.push({
                      x: mt * mt * x1 + 2 * mt * t * mx + t * t * x2,
                      y: mt * mt * y1 + 2 * mt * t * arcY + t * t * y2,
                    });
                  });
                } else if (sameRow) {
                  const dir = b.x >= a.x ? 1 : -1;
                  const x1 = a.x + dir * (boxW / 2);
                  const x2 = b.x - dir * (boxW / 2);
                  const y1 = a.y;
                  const y2 = b.y;
                  pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
                  [0.5, 0.4, 0.6].forEach((t) => {
                    samplePts.push({ x: x1 + (x2 - x1) * t, y: y1 - 14 });
                    samplePts.push({ x: x1 + (x2 - x1) * t, y: y1 + 14 });
                  });
                } else {
                  const down = b.y >= a.y ? 1 : -1;
                  const x1 = a.x;
                  const y1 = a.y + down * (boxH / 2);
                  const x2 = b.x;
                  const y2 = b.y - down * (boxH / 2);
                  const ctrlY = (y1 + y2) / 2;
                  pathD = `M ${x1} ${y1} C ${x1} ${ctrlY}, ${x2} ${ctrlY}, ${x2} ${y2}`;
                  [0.5, 0.35, 0.65, 0.25, 0.75].forEach((t) => {
                    const mt = 1 - t;
                    const px =
                      mt * mt * mt * x1 +
                      3 * mt * mt * t * x1 +
                      3 * mt * t * t * x2 +
                      t * t * t * x2;
                    const py =
                      mt * mt * mt * y1 +
                      3 * mt * mt * t * ctrlY +
                      3 * mt * t * t * ctrlY +
                      t * t * t * y2;
                    samplePts.push({ x: px, y: py });
                  });
                }

                const isEdgeActive =
                  conn.from === activeNodeId ||
                  (activeStepIdx > 0 &&
                    conn.from === pipelineStages[activeStepIdx - 1]?.nodeId &&
                    conn.to === activeNodeId);
                const pillText = truncateText(conn.protocol || conn.label, 16);
                const pillW = Math.max(52, pillText.length * 5.9 + 14);

                let chosenX = samplePts[0]?.x ?? (a.x + b.x) / 2;
                let chosenY = samplePts[0]?.y ?? (a.y + b.y) / 2;
                let found = false;

                for (const pt of samplePts) {
                  for (const dy of [0, -18, 18, -32, 32]) {
                    const cx = Math.max(pillW / 2 + 10, Math.min(svgW - pillW / 2 - 10, pt.x));
                    const cy = Math.max(14, Math.min(svgH - 14, pt.y + dy));
                    const cand: Rect = {
                      x1: cx - pillW / 2 - 2,
                      y1: cy - 10,
                      x2: cx + pillW / 2 + 2,
                      y2: cy + 10,
                    };
                    const hitsNode = nodeRects.some((nr) => rectsOverlap(cand, nr));
                    const hitsTitle = titleRects.some((tr) => rectsOverlap(cand, tr));
                    const hitsPill = placedPills.some((pr) => rectsOverlap(cand, pr));
                    if (!hitsNode && !hitsTitle && !hitsPill) {
                      chosenX = cx;
                      chosenY = cy;
                      placedPills.push(cand);
                      found = true;
                      break;
                    }
                  }
                  if (found) break;
                }
                if (!found) {
                  placedPills.push({
                    x1: chosenX - pillW / 2,
                    y1: chosenY - 9,
                    x2: chosenX + pillW / 2,
                    y2: chosenY + 9,
                  });
                }

                return {
                  key: conn.id || cIdx,
                  pathD,
                  isEdgeActive,
                  pillText,
                  pillW,
                  labelX: chosenX,
                  labelY: chosenY,
                };
              })
              .filter((e): e is NonNullable<typeof e> => e !== null);

            return (
              <div className="sd-svg-scroll">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="hld-2d-svg"
                  role="img"
                  aria-label={network.title}
                >
                  <defs>
                    <marker id="hld-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                      <path d="M0,0 L8,4 L0,8 Z" fill="#475569" />
                    </marker>
                    <marker id="hld-arr-act" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                      <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
                    </marker>
                  </defs>

                  {/* 1. Tier Group Frames */}
                  {tierBoxes.map((tb, idx) => (
                    <g key={idx}>
                      <rect
                        x={18}
                        y={tb.y}
                        width={svgW - 36}
                        height={tb.h}
                        rx={12}
                        fill="rgba(24, 24, 28, 0.65)"
                        stroke="rgba(148, 163, 184, 0.18)"
                        strokeDasharray="6 4"
                        strokeWidth={1.2}
                      />
                      <text
                        x={32}
                        y={tb.y + 17}
                        fontSize="10"
                        fontWeight="800"
                        letterSpacing="0.08em"
                        fill="#64748b"
                      >
                        {tb.title}
                      </text>
                    </g>
                  ))}

                  {/* 2. Edge Lines */}
                  {renderedEdges.map((e) => (
                    <g key={`line-${e.key}`}>
                      <path
                        d={e.pathD}
                        fill="none"
                        stroke={e.isEdgeActive ? "#38bdf8" : "#475569"}
                        strokeWidth={e.isEdgeActive ? 2.6 : 1.6}
                        strokeDasharray={e.isEdgeActive ? undefined : "5 4"}
                        markerEnd={e.isEdgeActive ? "url(#hld-arr-act)" : "url(#hld-arr)"}
                      />
                      {e.isEdgeActive && (
                        <circle r="4.5" fill="#38bdf8">
                          <animateMotion dur="1.4s" repeatCount="indefinite" path={e.pathD} />
                        </circle>
                      )}
                    </g>
                  ))}

                  {/* 3. Component Nodes */}
                  {positioned.map((node) => {
                    const isIncludedInStage = activeStageNodeSet.has(node.id);
                    const isNodeActive = node.id === activeNodeId;
                    const tierColor = getTierColor(node.category);
                    const stageBadge = currentStage?.nodeScaleBadges?.[node.id];
                    const stepNum = pipelineStages.find((s) => s.nodeId === node.id)?.step;

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x - boxW / 2}, ${node.y - boxH / 2})`}
                        opacity={isIncludedInStage ? 1 : 0.3}
                        style={{ cursor: isIncludedInStage ? "pointer" : "default" }}
                        onClick={() => {
                          if (!isIncludedInStage) return;
                          const idx = pipelineStages.findIndex((s) => s.nodeId === node.id);
                          if (idx >= 0) {
                            setActiveStepIdx(idx);
                            setIsPlaying(false);
                          }
                        }}
                      >
                        <rect
                          x={0}
                          y={0}
                          width={boxW}
                          height={boxH}
                          rx={10}
                          fill={isNodeActive ? "#1c1c24" : "#121216"}
                          stroke={isNodeActive ? tierColor : isIncludedInStage ? "#334155" : "#1e293b"}
                          strokeWidth={isNodeActive ? 2.4 : 1.2}
                          strokeDasharray={isIncludedInStage ? undefined : "4 3"}
                        />
                        <rect x={0} y={0} width={boxW} height={4} rx={2} fill={tierColor} opacity={isIncludedInStage ? 0.9 : 0.35} />
                        {node.icon && (
                          <text x={14} y={32} fontSize="18">
                            {node.icon}
                          </text>
                        )}
                        <text x={node.icon ? 38 : 14} y={28} fontSize="11.5" fontWeight="800" fill="#f8fafc">
                          {truncateText(node.name, node.icon ? 20 : 24)}
                        </text>
                        <text x={node.icon ? 38 : 14} y={44} fontSize="9.5" fill="#94a3b8">
                          {truncateText(node.tech, node.icon ? 24 : 28)}
                        </text>
                        {isIncludedInStage ? (
                          <>
                            {stepNum && (
                              <g transform="translate(12, 53)">
                                <rect x={0} y={0} width={44} height={15} rx={4} fill={tierColor} opacity={0.22} />
                                <text x={22} y={10.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill={tierColor}>
                                  STEP {stepNum}
                                </text>
                              </g>
                            )}
                            {stageBadge && (
                              <g transform={`translate(${boxW - 96}, 53)`}>
                                <rect x={0} y={0} width={86} height={15} rx={4} fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.3)" strokeWidth={0.7} />
                                <text x={43} y={10.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#bae6fd">
                                  {truncateText(stageBadge, 15)}
                                </text>
                              </g>
                            )}
                          </>
                        ) : (
                          <text x={boxW / 2} y={64} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">
                            Added at higher traffic
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* 4. Edge Protocol Pills (Collision-checked top layer) */}
                  {renderedEdges.map((e) => (
                    <g key={`pill-${e.key}`} transform={`translate(${e.labelX}, ${e.labelY})`}>
                      <rect
                        x={-e.pillW / 2}
                        y={-9}
                        width={e.pillW}
                        height={18}
                        rx={4}
                        fill="#0b0b0e"
                        stroke={e.isEdgeActive ? "#38bdf8" : "#334155"}
                        strokeWidth={e.isEdgeActive ? 1.2 : 0.8}
                      />
                      <text
                        x={0}
                        y={3}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={e.isEdgeActive ? "#7dd3fc" : "#94a3b8"}
                      >
                        {e.pillText}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            );
          })()
        ) : layoutMode === "snake" ? (
          /* Structured 3-Column Grid Pipeline: Rows of 3 blocks with arrows between them */
          <div className="hld-pipeline-grid">
            {rowsOf3.map((row, rIdx) => {
              const isPartialRow = row.length < 3;

              return (
                <div key={rIdx} className="grid-row-group">
                  <div className={`pipeline-grid-row ${isPartialRow ? "partial-row" : ""}`}>
                    {row.map((stage, cIdx) => {
                      const globalIdx = rIdx * 3 + cIdx;
                      const isLastInRow = cIdx === row.length - 1;
                      const isLastInWholePipeline = globalIdx === pipelineStages.length - 1;

                      return (
                        <React.Fragment key={globalIdx}>
                          {/* Step Block */}
                          {renderStepBlock(stage, globalIdx)}

                          {/* Arrow between blocks in the same row */}
                          {!isLastInRow && renderArrowConnector(stage, globalIdx, false)}

                          {/* Arrow between rows (visible in mobile view between all divs) */}
                          {isLastInRow && !isLastInWholePipeline && renderArrowConnector(stage, globalIdx, true)}

                          {/* Terminal badge at end of entire pipeline */}
                          {isLastInWholePipeline && (
                            <>
                              <div className="pipeline-arrow-connector arrow-terminal-conn">
                                <div className="arrow-meta">
                                  <span className="arrow-protocol">HTTP 200 OK</span>
                                </div>
                                <div className="arrow-line-container arrow-desktop-line">
                                  <div className="arrow-horizontal-line">
                                    <span className="arrow-pulse-particle" />
                                  </div>
                                  <svg
                                    className="arrow-head-svg desktop-arrow-svg"
                                    viewBox="0 0 16 16"
                                    width="14"
                                    height="14"
                                  >
                                    <polygon points="2,1 14,8 2,15" fill="#4ade80" />
                                  </svg>
                                </div>
                                <div className="arrow-line-container arrow-mobile-line">
                                  <div className="arrow-vertical-stem terminal-stem">
                                    <span className="arrow-vertical-pulse terminal-pulse" />
                                  </div>
                                  <div className="arrow-big-head-wrap">
                                    <svg
                                      className="arrow-big-svg-head"
                                      viewBox="0 0 28 20"
                                      width="26"
                                      height="18"
                                    >
                                      <polygon points="14,20 1,3 27,3" fill="#4ade80" />
                                    </svg>
                                  </div>
                                </div>
                                <span className="arrow-conn-label">Complete</span>
                              </div>
                              <div className="pipeline-terminal-tag">
                                <span className="terminal-check">✓</span>
                                <span className="terminal-label">RESPONSE 200 OK</span>
                              </div>
                            </>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>


                </div>
              );
            })}
          </div>
        ) : (
          /* Continuous Horizontal Scroll Track */
          <div className="hld-pipeline-track">
            {pipelineStages.map((stage, idx) => {
              const isLast = idx === pipelineStages.length - 1;

              return (
                <React.Fragment key={idx}>
                  {renderStepBlock(stage, idx)}
                  {!isLast && renderArrowConnector(stage, idx)}
                  {isLast && (
                    <div className="pipeline-terminal-tag">
                      <span className="terminal-check">✓</span>
                      <span className="terminal-label">RESPONSE 200 OK</span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
