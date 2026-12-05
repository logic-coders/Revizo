import type { Metadata } from "next";
import Link from "next/link";
import { getAllDSAPaths, getDSAWorkspaceProps } from "@/data/dsa";
import DSAWorkspaceClient from "@/components/dsa/DSAWorkspaceClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllDSAPaths();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topicId: string; questionId: string }>;
}): Promise<Metadata> {
  const { topicId, questionId } = await params;
  const props = getDSAWorkspaceProps(topicId, questionId);

  if (!props) {
    return { title: "Problem Not Found — DSA — Revizo" };
  }

  return {
    title: `${props.problem.title} | DSA Striver A2Z — Revizo`,
    description: props.problem.statement.summary.slice(0, 160),
  };
}

export default async function DSAProblemPage({
  params,
}: {
  params: Promise<{ topicId: string; questionId: string }>;
}) {
  const { topicId, questionId } = await params;
  const props = getDSAWorkspaceProps(topicId, questionId);

  if (!props) {
    return (
      <div className="corecs-landing-container">
        <h1>Coding Problem Not Found</h1>
        <Link
          href="/subjects/dsa/"
          className="corecs-btn-primary"
          style={{ marginTop: "16px", display: "inline-flex" }}
        >
          Return to DSA Dashboard
        </Link>
      </div>
    );
  }

  return <DSAWorkspaceClient {...props} />;
}
