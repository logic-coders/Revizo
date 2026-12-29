import type { Metadata } from "next";
import SebiUnifiedHubClient from "@/components/core-cs/SebiUnifiedHubClient";
import { getSebiUnifiedHubProps } from "@/data/core-cs";

export const metadata: Metadata = {
  title: "SEBI Grade A IT (Unified Phase I & II Path) — Core CS — Revizo",
  description:
    "Single-source-of-truth SEBI Grade A IT Phase I & Phase II study path referencing canonical Core CS concepts with independent phase weightages and shared progress.",
};

export default function SebiUnifiedITPage() {
  const props = getSebiUnifiedHubProps();
  return <SebiUnifiedHubClient {...props} />;
}
