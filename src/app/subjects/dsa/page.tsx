import type { Metadata } from "next";
import Link from "next/link";
import { getAllDSAPaths, getDSAWorkspaceProps } from "@/data/dsa";
import DSAWorkspaceClient from "@/components/dsa/DSAWorkspaceClient";

export const metadata: Metadata = {
  title: "DSA Coding Repository (Striver's A2Z Sheet) — Revizo",
  description:
    "Structured coding interview preparation following Striver's A2Z DSA Sheet with topic-wise progress tracking, step-by-step brute-force to optimized derivations, diagrams, and verified C++17 & Java solutions.",
};

export default function DSADashboardPage() {
  const first = getAllDSAPaths()[0];
  const props = first ? getDSAWorkspaceProps(first.topicId, first.questionId) : null;

  if (!props) {
    return (
      <div className="corecs-landing-container">
        <h1>DSA Repository</h1>
        <Link href="/" className="corecs-btn-primary" style={{ marginTop: "16px", display: "inline-flex" }}>
          All Subjects
        </Link>
      </div>
    );
  }

  return <DSAWorkspaceClient {...props} />;
}
