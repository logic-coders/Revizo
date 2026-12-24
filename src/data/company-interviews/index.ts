import { CompanyInterviewExperience } from "@/types/company-interview";
import { deloitteExperience } from "./deloitte";
import { wiproExperience } from "./wipro";

export const companyExperiences: CompanyInterviewExperience[] = [
  deloitteExperience,
  wiproExperience,
];

export function getCompanyExperienceBySlug(
  slug: string
): CompanyInterviewExperience | undefined {
  return companyExperiences.find((c) => c.slug === slug);
}

export function getAllCompanySlugs(): string[] {
  return companyExperiences.map((c) => c.slug);
}
