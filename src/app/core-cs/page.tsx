import type { Metadata } from "next";
import CoreCSLandingClient from "@/components/core-cs/CoreCSLandingClient";
import { getCoreCSLandingProps } from "@/data/core-cs";

export const metadata: Metadata = {
  title: "Core Computer Science (Core CS) — Revizo",
  description:
    "Comprehensive self-learning and exam-focused Core CS modules across DSA, Operating Systems, COA, Computer Networks, DBMS & SQL, Cyber Security, and Algorithms.",
};

export default function CoreCSLandingPage() {
  const landingProps = getCoreCSLandingProps();
  return <CoreCSLandingClient {...landingProps} />;
}
