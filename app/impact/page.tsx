import type { Metadata } from "next";

import { EcosystemSection, PartnersSection } from "../components/OrgSections";
import { EventStory } from "../components/EventStory";
import { EcosystemSection } from "../components/OrgSections";
import { GatheringsSection } from "../components/Sections";
import { StructuredData } from "../components/StructuredData";

const description = "The Seekers Guild record since April 2025: the events it has partnered on and every gathering it has hosted.";

export const metadata: Metadata = {
  title: "Our impact",
  description,
  alternates: { canonical: "/impact" },
  openGraph: { title: "Seekers Guild impact", description, url: "/impact" },
  twitter: { card: "summary_large_image", title: "Seekers Guild impact", description },
};

/* The evidence: the work, the moments, the gatherings, and who backs it. */
/* The evidence: the work and the gatherings. Partners live on Home and Partner with us. */
export default function Impact() {
  return (
    <>
      <StructuredData events />
      <EcosystemSection />
      <EventStory />
      <GatheringsSection />
    </>
  );
}
