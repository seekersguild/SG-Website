import type { ReactNode } from "react";

import styles from "./LegalPage.module.css";

export function LegalPage({ title, updated, children }: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <article aria-labelledby="legal-title">
      <header className={`band band--deep ${styles.header}`}>
        <div className={`wrap ${styles.measure}`}>
          <h1 id="legal-title" className={styles.title}>{title}</h1>
          {updated ? <p className={styles.updated}>Last updated: <time dateTime="2026-12-03">{updated}</time></p> : null}
        </div>
      </header>
      <div className={`band band--sky ${styles.body}`}>
        <div className={`wrap ${styles.measure} ${styles.content}`}>{children}</div>
      </div>
    </article>
  );
}
