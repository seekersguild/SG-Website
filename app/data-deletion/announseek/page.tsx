import type { Metadata } from "next";

import { LegalPage } from "../../components/LegalPage";

const title = "AnnounSeek Data Deletion Instructions";
const description = "How to request deletion of applicable information associated with Seekers Guild's AnnounSeek automation tool.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/data-deletion/announseek" },
  openGraph: { title, description, url: "/data-deletion/announseek" },
  twitter: { title, description },
};

export default function AnnounSeekDataDeletionPage() {
  return (
    <LegalPage
      title={title}
      current="deletion"
      intro="Users may request deletion of applicable information associated with AnnounSeek."
    >
      <p>To submit a deletion request, contact:</p>
      <address>Seekers Guild<br />Email: <a href="mailto:seekersguild.community@gmail.com?subject=AnnounSeek%20Data%20Deletion%20Request">seekersguild.community@gmail.com</a></address>
      <p>Use the subject:</p>
      <p><strong>AnnounSeek Data Deletion Request</strong></p>
      <p>Please include enough information for Seekers Guild to identify the relevant interaction or data.</p>
      <p>After verifying the request, applicable information stored by AnnounSeek will be removed within a reasonable period, except where retention is required for security, legal, fraud-prevention, or operational purposes.</p>
      <p>For questions regarding this process, contact the same email address above.</p>
    </LegalPage>
  );
}
