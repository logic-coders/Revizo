import type { Metadata } from "next";
import Link from "next/link";
import {
  getAllCoreCSConceptPaths,
  getCoreCSConceptPageProps,
  getCoreCSSubjectBySlug,
} from "@/data/core-cs";
import CoreCSWorkspaceClient from "@/components/core-cs/CoreCSWorkspaceClient";

export function generateStaticParams() {
  return getAllCoreCSConceptPaths();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subjectSlug: string; topicSlug: string; conceptId: string }>;
}): Promise<Metadata> {
  const { subjectSlug, topicSlug, conceptId } = await params;
  const subject = getCoreCSSubjectBySlug(subjectSlug);
  const topic = subject?.topics.find((t) => t.id === topicSlug);
  const concept = topic?.concepts.find((c) => c.id === conceptId);

  if (!subject || !concept) {
    return { title: "Concept Not Found — Core CS — Revizo" };
  }

  return {
    title: `${concept.title} · ${subject.shortTitle} — Core CS — Revizo`,
    description: concept.whyItExists,
  };
}

export default async function CoreCSConceptPage({
  params,
}: {
  params: Promise<{ subjectSlug: string; topicSlug: string; conceptId: string }>;
}) {
  const { subjectSlug, topicSlug, conceptId } = await params;
  const workspaceProps = getCoreCSConceptPageProps(subjectSlug, topicSlug, conceptId);

  if (!workspaceProps) {
    return (
      <div className="corecs-landing-container">
        <h1>Concept Not Found</h1>
        <Link
          href="/core-cs/"
          className="corecs-btn-primary"
          style={{ marginTop: "16px", display: "inline-flex" }}
        >
          Back to Core CS Hub
        </Link>
      </div>
    );
  }

  return <CoreCSWorkspaceClient {...workspaceProps} />;
}
