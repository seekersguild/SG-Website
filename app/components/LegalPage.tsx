import type { ReactNode } from "react";
import Link from "next/link";

import { Flourish } from "./Ornament";
import styles from "./LegalPage.module.css";

export function LegalPage({ title, intro, updated, current, sections = [], children }: {
  title: string;
  intro: string;
  updated?: string;
  current: "privacy" | "deletion";
  sections?: { id: string; label: string }[];
  children: ReactNode;
}) {
  return (
    <article aria-labelledby="legal-title">
      <header className={`band band--night ${styles.header}`}>
        <div className="paint paint--dark-water" data-paint-ready="" aria-hidden="true">
          <span className="paint__img" />
        </div>
        <div className="wrap">
          <h1 id="legal-title" className={styles.title}>{title}</h1>
          <Flourish className={styles.flourish} />
          <p className={styles.intro}>{intro}</p>
          {updated ? <p className={styles.updated}>Last updated: <time dateTime="2026-12-03">{updated}</time></p> : null}
        </div>
      </header>
      <div className={`band band--sky ${styles.body}`}>
        <div className={`wrap ${styles.layout}`}>
          <aside className={styles.sidebar}>
            <nav aria-label="AnnounSeek documents" className={styles.documents}>
              <Link href="/privacy/announseek" aria-current={current === "privacy" ? "page" : undefined}>Privacy policy</Link>
              <Link href="/data-deletion/announseek" aria-current={current === "deletion" ? "page" : undefined}>Data deletion instructions</Link>
            </nav>
            {sections.length ? (
              <nav aria-labelledby="legal-contents-title" className={styles.contents}>
                <h2 id="legal-contents-title">On this page</h2>
                <ul>{sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
              </nav>
            ) : null}
          </aside>
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </article>
  );
}
