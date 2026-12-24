"use client";

import React from "react";
import { AiMlAnimatorId } from "@/types";
import RAGPipelineAnimator from "./animators/RAGPipelineAnimator";
import VectorDBAnimator from "./animators/VectorDBAnimator";
import ChunkingAnimator from "./animators/ChunkingAnimator";
import DocParsingAnimator from "./animators/DocParsingAnimator";
import HybridRerankAnimator from "./animators/HybridRerankAnimator";
import RAGEvalAnimator from "./animators/RAGEvalAnimator";
import AgentLoopAnimator from "./animators/AgentLoopAnimator";
import {
  LangGraphStateAnimator,
  MCPDiscoveryAnimator,
} from "./animators/MCPAndStateAnimator";
import LoraVsRagAnimator from "./animators/LoraVsRagAnimator";
import AttentionAndTokenAnimator from "./animators/AttentionAndTokenAnimator";

export default function AiMlAnimatorSwitch({ id }: { id: AiMlAnimatorId }) {
  switch (id) {
    case "rag-pipeline":
      return <RAGPipelineAnimator />;
    case "vector-db-hnsw":
      return <VectorDBAnimator />;
    case "chunking-compare":
      return <ChunkingAnimator />;
    case "doc-parsing":
      return <DocParsingAnimator />;
    case "hybrid-rerank":
      return <HybridRerankAnimator />;
    case "rag-eval":
      return <RAGEvalAnimator />;
    case "agent-loop":
      return <AgentLoopAnimator />;
    case "mcp-discovery":
      return <MCPDiscoveryAnimator />;
    case "langgraph-state":
      return <LangGraphStateAnimator />;
    case "lora-vs-rag":
      return <LoraVsRagAnimator />;
    case "attention-tokens":
      return <AttentionAndTokenAnimator />;
    default:
      return null;
  }
}
