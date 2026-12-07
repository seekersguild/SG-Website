"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { Partner } from "../content/site";
import { Ornate } from "./Ornament";

/* Marks of very different shapes get comparable presence: a wide wordmark is
   drawn shorter than a square badge (height falls with aspect ratio^0.4). */
const logoHeight = (p: Partner, base: number) => `${Math.round(Math.min(base, base / Math.pow(p.width / p.height, 0.4)))}%`;

/* Long-term partners: a fixed row, always first. Each tile folds over, like
   a sheet of origami, to show who the partner is: on hover with a mouse, or
   by pressing the tile with touch or keyboard. */
export function PartnerCards({ partners }: { partners: Partner[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="pe-anchors" aria-label="Long-term partners">
      {partners.map((partner, i) => {
        const expanded = open === partner.slug;
        return (
          <Ornate as="li" key={partner.slug} className="pe-anchor" style={{ "--i": i } as CSSProperties}>
            <button
              type="button"
              className="pe-card"
              aria-expanded={expanded}
              aria-controls={`pe-back-${partner.slug}`}
              onClick={() => setOpen(expanded ? null : partner.slug)}
            >
              <span className="pe-card__face pe-card__face--front">
                <Image src={`/images/partners/${partner.slug}.webp`} alt={partner.name} width={partner.width} height={partner.height} sizes="200px" style={{ height: logoHeight(partner, 62) }} />
              </span>
              <span className="pe-card__face pe-card__face--back" id={`pe-back-${partner.slug}`} aria-hidden={!expanded}>
                <span className="pe-card__name">{partner.name}</span>
                {partner.description ? <span className="pe-card__body">{partner.description}</span> : null}
              </span>
            </button>
          </Ornate>
        );
      })}
    </ul>
  );
}

/* The compass between the two ranks, low-poly like the guild's emblem,
   in a 300 x 300 box centred on 150,150 (screen degrees, 0 = east). */
const P = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [+(150 + r * Math.cos(a)).toFixed(2), +(150 + r * Math.sin(a)).toFixed(2)] as const;
};
const pt = (r: number, deg: number) => P(r, deg).join(" ");
const ticks = Array.from({ length: 72 }, (_, i) => {
  const deg = i * 5;
  const major = deg % 45 === 0;
  const [x1, y1] = P(major ? 128 : 133, deg);
  const [x2, y2] = P(141, deg);
  return { x1, y1, x2, y2, major };
});
const cardinals = (
  [
    ["N", -90],
    ["E", 0],
    ["S", 90],
    ["W", 180],
  ] as const
).map(([letter, deg]) => {
  const [x, y] = P(116, deg);
  return { letter, x, y };
});
const band = Array.from({ length: 24 }, (_, i) => {
  const a = i * 15;
  const b = a + 15;
  return i % 2
    ? [{ p: `${pt(102, a)} ${pt(102, b)} ${pt(92, a)}`, t: i % 4 }, { p: `${pt(102, b)} ${pt(92, b)} ${pt(92, a)}`, t: (i + 2) % 4 }]
    : [{ p: `${pt(102, a)} ${pt(92, b)} ${pt(92, a)}`, t: i % 4 }, { p: `${pt(102, a)} ${pt(102, b)} ${pt(92, b)}`, t: (i + 2) % 4 }];
}).flat();
const rose = [
  ...[45, 135, 225, 315].map((d) => [58, d, 9] as const),
  ...[-90, 0, 90, 180].map((d) => [86, d, 14] as const),
].flatMap(([r, deg, half]) => {
  const tip = pt(r, deg);
  const mid = pt(r * 0.42, deg);
  const left = pt(half, deg - 90);
  const right = pt(half, deg + 90);
  return [`${tip} ${right} ${mid}`, `${mid} ${right} 150 150`, `${tip} ${mid} ${left}`, `${mid} 150 150 ${left}`];
});
const hub = Array.from({ length: 8 }, (_, i) => pt(9, 22.5 + i * 45)).join(" ");

function Compass() {
  return (
    <div className="pe-compass" aria-hidden="true">
      <svg viewBox="0 0 300 300" focusable="false">
        <circle className="pe-compass__face" cx="150" cy="150" r="144" />
        <g className="pe-compass__dial">
          {ticks.map((t, i) => (
            <line key={i} className={t.major ? "pe-tick pe-tick--major" : "pe-tick"} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />
          ))}
        </g>
        {cardinals.map((c) => (
          <text key={c.letter} className="pe-compass__letter" x={c.x} y={c.y} textAnchor="middle" dominantBaseline="central">
            {c.letter}
          </text>
        ))}
        {band.map((f, i) => (
          <polygon key={i} className={`pe-gold pe-gold--${f.t}`} points={f.p} />
        ))}
        {rose.map((p, i) => (
          <polygon key={i} className={`pe-rose pe-rose--${i % 4}`} points={p} />
        ))}
        {/* The needle points down, at the partners, not north. */}
        <g transform="rotate(180 150 150)">
          <g className="pe-needle">
            <polygon className="pe-needle__n1" points="150 30 150 150 139 150" />
            <polygon className="pe-needle__n2" points="150 30 161 150 150 150" />
            <polygon className="pe-needle__s1" points="150 270 150 150 139 150" />
            <polygon className="pe-needle__s2" points="150 270 161 150 150 150" />
            <polygon className="pe-needle__n1" points={hub} />
          </g>
        </g>
      </svg>
    </div>
  );
}

function EventTile({ partner, copy }: { partner: Partner; copy?: boolean }) {
  return (
    <li className={copy ? "pe-tile pe-tile--copy" : "pe-tile"} aria-hidden={copy || undefined}>
      <span className="pe-tile__lift">
        <span className="pe-tile__sheet">
          <Image src={`/images/partners/${partner.slug}.webp`} alt={copy ? "" : partner.name} width={partner.width} height={partner.height} sizes="168px" style={{ height: logoHeight(partner, 64) }} />
        </span>
        <svg className="pe-tile__edge" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <polygon points="10,0 190,0 200,10 200,90 190,100 10,100 0,90 0,10" pathLength={1} />
        </svg>
      </span>
    </li>
  );
}

/* Event partners drift beneath the compass. The list is repeated so the
   loop is seamless: enough copies to cover the row plus one more, so the
   end of the list never shows before the loop wraps, however wide the
   screen. The copies are hidden from assistive technology. The tile
   crossing the gold line lights up. Motion pauses on hover, off screen, with
   the button, and never starts under reduced motion. */
export function PartnerDrift({ partners }: { partners: Partner[] }) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [copies, setCopies] = useState(1);

  // One set's width is the distance from the first tile to its first copy.
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fit = () => {
      const tiles = el.querySelectorAll<HTMLElement>(".pe-tile");
      const row = el.querySelector<HTMLElement>(".pe-drift__row");
      const set = tiles[partners.length] && tiles[partners.length].offsetLeft - tiles[0].offsetLeft;
      if (set && row) setCopies(Math.max(1, Math.ceil(row.clientWidth / set)));
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [partners.length]);

  useEffect(() => {
    const el = root.current;
    const gold = line.current;
    const section = el?.closest<HTMLElement>(".partner-eco");
    if (!el || !gold || !section || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tiles = Array.from(el.querySelectorAll<HTMLElement>(".pe-tile"));
    let frame = 0;
    const scan = () => {
      const l = gold.getBoundingClientRect();
      const x = l.left + l.width / 2;
      for (const tile of tiles) {
        const r = tile.getBoundingClientRect();
        tile.toggleAttribute("data-lit", Math.abs(r.left + r.width / 2 - x) < r.width / 2);
      }
      frame = requestAnimationFrame(scan);
    };
    const view = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-offscreen", !entry.isIntersecting);
      // The entry animations play once, when the section first comes into view.
      if (entry.isIntersecting) section.setAttribute("data-seen", "");
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(scan);
    });
    view.observe(section);
    return () => {
      view.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [copies]);

  return (
    <div ref={root} className="pe-drift" data-paused={paused || undefined}>
      <Compass />
      <div className="pe-drift__lane">
        <div ref={line} className="pe-drift__line" aria-hidden="true" />
        <div className="pe-drift__row">
          <ul className="pe-track" aria-label="Event partners" style={{ "--n": partners.length, "--sets": copies + 1 } as CSSProperties}>
            {partners.map((p) => (
              <EventTile key={p.slug} partner={p} />
            ))}
            {Array.from({ length: copies }, (_, c) =>
              partners.map((p) => <EventTile key={`${p.slug}-copy${c}`} partner={p} copy />),
            )}
          </ul>
        </div>
      </div>
      <div className="pe-drift__foot wrap">
        <button type="button" className="pe-pause" onClick={() => setPaused(!paused)}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <path d={paused ? "M3 2 L12 7 L3 12 Z" : "M4 2 V12 M10 2 V12"} />
          </svg>
          <span>{paused ? "Resume motion" : "Pause motion"}</span>
        </button>
      </div>
    </div>
  );
}
