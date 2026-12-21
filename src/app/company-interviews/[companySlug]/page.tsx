import { notFound } from "next/navigation";
import {
  getAllCompanySlugs,
  getCompanyExperienceBySlug,
} from "@/data/company-interviews";
import CompanyInterviewView from "@/components/CompanyInterviewView";

export function generateStaticParams() {
  return getAllCompanySlugs().map((companySlug) => ({ companySlug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const experience = getCompanyExperienceBySlug(companySlug);
  if (!experience) return {};
  return {
    title: `${experience.company} Interview Questions & Experience | Revizo`,
    description: experience.overview || `${experience.company} interview guide`,
  };
}

export default async function CompanyExperienceDetailPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const experience = getCompanyExperienceBySlug(companySlug);
  if (!experience) {
    notFound();
  }
  return <CompanyInterviewView experience={experience} />;
}
