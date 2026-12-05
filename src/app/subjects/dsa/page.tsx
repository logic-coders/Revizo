import type { Metadata } from "next";
import DSADashboardClient from "@/components/dsa/DSADashboardClient";
import { getDSADashboardProps } from "@/data/dsa";

export const metadata: Metadata = {
  title: "DSA Coding Repository (Striver's A2Z Sheet) — Revizo",
  description:
    "Structured coding interview preparation following Striver's A2Z DSA Sheet with topic-wise progress tracking, step-by-step brute-force to optimized derivations, diagrams, and verified C++17 & Java solutions.",
};

export default function DSADashboardPage() {
  const props = getDSADashboardProps();
  return <DSADashboardClient {...props} />;
}
