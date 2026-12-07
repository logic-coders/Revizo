import type { Metadata } from "next";
import Link from "next/link";
import {
  getAllCoreCSSubjectSlugs,
  getCoreCSConceptPageProps,
  getCoreCSSubjectBySlug,
  getCoreCSSubjectPageProps,
} from "@/data/core-cs";
import CoreCSWorkspaceClient from "@/components/core-cs/CoreCSWorkspaceClient";

export function generateStaticParams() {
  return getAllCoreCSSubjectSlugs().map((subjectSlug) => ({ subjectSlug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subjectSlug: string }>;
}): Promise<Metadata> {
  const { subjectSlug } = await params;
  const subject = getCoreCSSubjectBySlug(subjectSlug);
  if (!subject) {
    return { title: "Subject Not Found — Core CS — Revizo" };
  }
  return {
    title: `${subject.title} — Core CS — Revizo`,
    description: subject.description,
  };
}

export default async function CoreCSSubjectPage({
  params,
}: {
  params: Promise<{ subjectSlug: string }>;
}) {
  const { subjectSlug } = await params;
  const pageProps = getCoreCSSubjectPageProps(subjectSlug);
  const firstTopic = pageProps?.modules[0]?.topics[0];
  const firstConcept = firstTopic?.concepts[0];
  const workspaceProps =
    pageProps && firstTopic && firstConcept
      ? getCoreCSConceptPageProps(subjectSlug, firstTopic.id, firstConcept.id)
      : null;

  if (!workspaceProps) {
    return (
      <div className="corecs-landing-container">
        <h1>Subject Not Found</h1>
        <Link
          href="/core-cs/"
          className="corecs-btn-primary"
          style={{ marginTop: "16px", display: "inline-flex" }}
        >
          Return to Core CS Hub
        </Link>
      </div>
    );
  }

  return <CoreCSWorkspaceClient {...workspaceProps} />;
}
