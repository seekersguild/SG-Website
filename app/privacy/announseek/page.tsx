import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "../../components/LegalPage";

const title = "AnnounSeek Privacy Policy";
const description = "How Seekers Guild's AnnounSeek processes Facebook Page updates, uses information, and handles data deletion requests.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy/announseek" },
  openGraph: { title, description, url: "/privacy/announseek" },
  twitter: { title, description },
};

export default function AnnounSeekPrivacyPage() {
  return (
    <LegalPage title={title} updated="December 3, 2026">
      <p>AnnounSeek is an automation tool operated by Seekers Guild to detect official Facebook Page updates and relay selected announcements to designated Telegram channels or groups.</p>

      <h2>Information We Process</h2>
      <p>AnnounSeek may process information made available through the Seekers Guild Facebook Page and Meta APIs, including:</p>
      <ul>
        <li>published Page post content</li>
        <li>post identifiers</li>
        <li>timestamps</li>
        <li>webhook event information required to detect updates</li>
      </ul>
      <p>AnnounSeek is not intended to collect unnecessary personal information from individual Facebook users.</p>

      <h2>How We Use Information</h2>
      <p>Information processed by AnnounSeek is used only to:</p>
      <ul>
        <li>detect official Seekers Guild announcements</li>
        <li>prevent duplicate announcements</li>
        <li>format announcement content</li>
        <li>deliver relevant announcements to authorized Seekers Guild Telegram channels or groups</li>
      </ul>

      <h2>Data Storage</h2>
      <p>AnnounSeek may temporarily retain technical information necessary for automation, duplicate prevention, troubleshooting, or system logs.</p>
      <p>Information processed by AnnounSeek is not sold or used for advertising purposes.</p>

      <h2>Third-Party Services</h2>
      <p>AnnounSeek may use third-party services necessary to operate the automation, including:</p>
      <ul>
        <li>Meta APIs</li>
        <li>Telegram Bot API</li>
        <li>hosting infrastructure</li>
        <li>workflow automation or server infrastructure</li>
      </ul>

      <h2>Data Deletion</h2>
      <p>Users may request deletion of applicable information processed or stored by AnnounSeek by following the instructions at:</p>
      <p><Link href="/data-deletion/announseek">/data-deletion/announseek</Link></p>

      <h2>Contact</h2>
      <address>Seekers Guild<br />Email: <a href="mailto:seekersguild.community@gmail.com">seekersguild.community@gmail.com</a></address>
    </LegalPage>
  );
}
