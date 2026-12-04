"use client";

import { useEffect, useRef } from "react";
import { storyEvents } from "../content/eventPhotos";
import placeholders from "../content/eventPhotoPlaceholders.json";
import { ArtworkImage } from "./Paint";

// Files come from scripts/prepare-event-photos.mjs. Before layout knows each
// card's width, assume a phone card or a desktop card at a typical height.
const SIZES = "(max-width: 760px) 50vw, 600px";
const sources = (file: string, type: "avif" | "webp") => [480, 800, 1200].map((w) => `/images/events/${file}-${w}.${type} ${w}w`).join(", ");

const STAR = "M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z";
// The story shows the newest events only; older ones live on in Gatherings.
// Past about six, the pinned scroll grows too long to hold attention.
const MAX_EVENTS = 6;
const EVENTS = storyEvents.slice(0, MAX_EVENTS);
const PHOTOS = EVENTS.flatMap((event, ev) => event.photos.map((photo) => ({ ...photo, ev })));
const COUNT = EVENTS.length;
// Constellation heights (px in a 110px-high sky), repeated for every five
// events, between a lead-in low on the left and a tail to the "Next" star.
const STAR_Y = [72, 34, 64, 26, 58];
// Three card shapes, repeated per event: tall, low, middle (share of strip height).
const PATTERN = [{ h: 0.74, y: 0.03 }, { h: 0.5, y: 0.48 }, { h: 0.62, y: 0.16 }];
// Scroll progress at which the track rests on the lead-in, each event, then the end card.
// Each event rests at the middle of its share of the scroll.

let seed = 7;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const DUST = Array.from({ length: 46 }, () => ({
  x: (rnd() * 100).toFixed(2), y: (rnd() * 100).toFixed(2), s: Math.round(4 + rnd() * 9),
  o: (0.25 + rnd() * 0.55).toFixed(2), r: Math.round(rnd() * 45), gold: rnd() > 0.55,
}));

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">{words.map((word, k) => <span key={k}><span data-w>{word}</span>{k < words.length - 1 ? " " : ""}</span>)}</span>
    </>
  );
}

/* Event photos told as one pinned story: scrolling slides the photo strip,
   reveals each event's words and draws the constellation. Without JavaScript
   it is a plain list with a swipeable strip. Styles are written straight to
   the DOM in one animation frame per scroll; React never re-renders. */
export function EventStory() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const one = <T extends Element>(selector: string) => section.querySelector<T>(selector)!;
    const all = <T extends Element>(selector: string) => Array.from(section.querySelectorAll<T>(selector));
    const stage = one<HTMLElement>(".event-story__stage");
    const track = one<HTMLElement>(".event-story__track");
    const head = one<HTMLElement>(".event-story__head");
    const storiesList = one<HTMLElement>(".event-story__stories");
    const sky = one<HTMLElement>(".event-story__sky");
    const shards = one<HTMLElement>(".event-story__shards");
    const depths = all<HTMLElement>("[data-depth]");
    const cards = all<HTMLElement>(".event-story__card");
    const images = cards.map((card) => card.querySelector("img")!);
    const avifs = cards.map((card) => card.querySelector("source")!);
    // Native lazy loading never fires for photos clipped inside the strip
    // until they slide in, so they popped in late. Start them all (in story
    // order) once the section is within two screens.
    const preload = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      images.forEach((img) => { img.loading = "eager"; });
      preload.disconnect();
    }, { rootMargin: "200% 0px" });
    preload.observe(section);
    const stories = all<HTMLElement>(".event-story__story").map((li) => ({
      li,
      num: li.querySelector<HTMLElement>(".event-story__num")!,
      date: li.querySelector<HTMLElement>(".event-story__date")!,
      name: Array.from(li.querySelectorAll<HTMLElement>(".event-story__name [data-w]")),
      line: Array.from(li.querySelectorAll<HTMLElement>(".event-story__line [data-w]")),
    }));
    const skyTrack = one<HTMLElement>(".event-story__sky-track");
    const skyLines = one<SVGSVGElement>(".event-story__lines");
    const paths = all<SVGLineElement>(".event-story__path");
    const rails = all<SVGLineElement>(".event-story__rail");
    const traveler = one<HTMLElement>(".event-story__traveler");
    const stars = all<HTMLElement>(".event-story__star").map((li) => ({
      li, icon: li.querySelector<SVGElement>("svg")!, rings: Array.from(li.querySelectorAll<HTMLElement>(".event-story__ring")),
    }));
    const next = one<HTMLElement>(".event-story__next");
    const end = one<HTMLElement>(".event-story__end");
    const endStar = one<SVGElement>(".event-story__end svg");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let L = {
      W: 0, visW: 0, endX: 0, endW: 0, phone: false, P: [] as number[], A: [] as number[], laid: [] as { x: number; w: number; k: number }[],
      pts: [] as { x: number; y: number }[], skyMax: 0,
    };
    let lastP = -1;
    let active = -1;
    let frame = 0;

    const layout = () => {
      const W = stage.clientWidth;
      const H = Math.max(600, stage.clientHeight);
      const phone = W < 760;
      const pad = phone ? 20 : Math.max(40, Math.round((W - 1160) / 2));
      const stripLeft = phone ? 0 : pad + 390;
      const set = (vars: Record<string, number>) => {
        for (const [name, value] of Object.entries(vars)) stage.style.setProperty(`--${name}`, `${value}px`);
      };
      set({
        pad, "strip-left": stripLeft, "panel-w": stripLeft + 8,
        "head-top": phone ? 84 : Math.round(H * 0.09) + 32,
        "story-w": phone ? W - 40 : 330,
        "sky-bottom": phone ? 36 : Math.max(32, Math.round(H * 0.035)),
      });
      let stripTop = Math.round(H * 0.2);
      let stripH = Math.round(H * 0.5);
      let storyTop = stripTop + Math.round(stripH * 0.12);
      let phoneH = 0;
      if (phone) {
        // Phones stack title, story, strip and sky: measure the text (the
        // title wraps, story lengths vary) and give the strip the space left
        // between the longest story and the sky, centred if there is spare.
        storyTop = 84 + head.offsetHeight + 20;
        set({ "story-top": storyTop });
        const top = storyTop + storiesList.offsetHeight + 32;
        const room = sky.offsetTop - 44 - top;
        // One near-full-width photo at a time, so faces stay recognisable.
        phoneH = Math.round(clamp(room, 150, (W - 64) / 1.5));
        stripH = phoneH;
        stripTop = Math.round(top + Math.max(0, room - stripH) / 2);
      }
      set({ "story-top": storyTop, "strip-top": stripTop, "strip-h": stripH });
      const visW = W - stripLeft;
      const gapIn = phone ? 16 : 34;
      const gapEv = phone ? 80 : 160;
      let x = phone ? 20 : 64;
      const laid = PHOTOS.map((photo, i) => {
        if (i > 0 && PHOTOS[i - 1].ev !== photo.ev) x += gapEv - gapIn;
        const k = i % 3;
        const h = phone ? phoneH : Math.round(stripH * PATTERN[k].h);
        const card = { x, w: Math.round(h * 1.5), h, y: phone ? 0 : Math.round(stripH * PATTERN[k].y), k };
        x += card.w + gapIn;
        return card;
      });
      const centers = EVENTS.map((_, ev) => {
        const group = laid.filter((_, i) => PHOTOS[i].ev === ev);
        const last = group[group.length - 1];
        return (group[0].x + last.x + last.w) / 2;
      });
      const endW = phone ? W - 40 : 560;
      // The last photo fully leaves the window before the closing card settles.
      const endX = x - gapIn + Math.max(gapEv, Math.round(visW / 2 - endW / 2 + 48));
      laid.forEach((card, i) => Object.assign(cards[i].style, { left: `${card.x}px`, top: `${card.y}px`, width: `${card.w}px`, height: `${card.h}px` }));
      // Live images are 120% of their card (room for drift): request exactly that.
      laid.forEach((card, i) => { images[i].sizes = avifs[i].sizes = `${Math.round(card.w * 1.2)}px`; });
      Object.assign(end.style, { left: `${endX}px`, width: `${endW}px` });
      track.style.width = `${endX + endW + visW}px`;
      // Constellation: stars share the reading width while they keep a
      // label's room apart; beyond that the sky is wider than the screen and
      // pans with the story, running off both edges like a drifting sky.
      const gap = Math.max(phone ? 120 : 210, (W - 2 * pad) * 0.84 / Math.max(1, COUNT - 1));
      const lead = gap * 0.38;
      const xs = EVENTS.map((_, k) => pad + lead + k * gap);
      const pts = [{ x: pad, y: 92 }, ...xs.map((sx, k) => ({ x: sx, y: STAR_Y[k % STAR_Y.length] })), { x: xs[COUNT - 1] + lead, y: 84 }];
      const skyW = pts[pts.length - 1].x + pad;
      skyLines.setAttribute("viewBox", `0 0 ${skyW} 110`);
      skyLines.style.width = `${skyW}px`;
      paths.forEach((line, k) => {
        const a = pts[k], b = pts[k + 1];
        for (const [name, value] of [["x1", a.x], ["y1", a.y], ["x2", b.x], ["y2", b.y]] as const) line.setAttribute(name, String(value));
        rails[k].setAttribute("x1", String(a.x));
        rails[k].setAttribute("y1", String(a.y));
      });
      stars.forEach((star, k) => Object.assign(star.li.style, { left: `${pts[k + 1].x}px`, top: `${pts[k + 1].y}px` }));
      Object.assign(next.style, { left: `${pts[COUNT + 1].x}px`, top: `${pts[COUNT + 1].y}px` });
      // Scroll stops: desktop pauses on each event's group, phones on each photo.
      const stops = phone
        ? laid.map((card, i) => {
            const ev = PHOTOS[i].ev;
            const group = PHOTOS.filter((ph) => ph.ev === ev);
            const j = PHOTOS.slice(0, i).filter((ph) => ph.ev === ev).length;
            return { p: (ev + (j + 0.5) / group.length) / COUNT, a: card.x + card.w / 2 - visW / 2 };
          })
        : centers.map((c, k) => ({ p: (k + 0.5) / COUNT, a: c - visW / 2 }));
      L = {
        W, visW, endX, endW, laid, pts, phone, skyMax: Math.max(0, skyW - W),
        P: [0, ...stops.map((s) => s.p), 1],
        A: [stops[0].a - visW * (phone ? 0.35 : 0.85), ...stops.map((s) => s.a), endX + endW / 2 - visW / 2],
      };
      lastP = -1;
    };

    const render = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const range = rect.height - stage.clientHeight;
      const p = range > 0 ? clamp(-rect.top / range) : 0;
      if (Math.abs(p - lastP) < 0.0002) return;
      lastP = p;
      const still = reduce.matches;

      let j = 0;
      while (j < L.P.length - 2 && p > L.P[j + 1]) j++;
      const lt = clamp((p - L.P[j]) / (L.P[j + 1] - L.P[j]));
      const offset = L.A[j] + (L.A[j + 1] - L.A[j]) * lt * lt * (3 - 2 * lt);
      track.style.transform = `translate3d(${(-offset).toFixed(1)}px,0,0)`;
      for (const layer of depths) layer.style.transform = still ? "" : `translate3d(${(-p * Number(layer.dataset.depth)).toFixed(2)}%,0,0)`;

      const i = Math.min(COUNT - 1, Math.floor(p * COUNT));
      const t = clamp(p * COUNT - i);
      if (i !== active) {
        active = i;
        stories.forEach((story, k) => story.li.toggleAttribute("data-active", k === i));
        cards.forEach((card, k) => card.toggleAttribute("data-on", PHOTOS[k].ev === i));
        stars.forEach((star, k) => star.li.toggleAttribute("data-active", k === i));
      }

      // Words rise in one after another, then fade before the next event.
      const fade = i < COUNT - 1 ? 1 - clamp((t - 0.88) / 0.1) : 1;
      const reveal = (start: number, duration: number) => clamp((t - start) / duration) * fade;
      const show = (el: HTMLElement, o: number) => {
        el.style.opacity = o.toFixed(3);
        el.style.transform = still ? "" : `translate3d(0,${((1 - o) * 12).toFixed(1)}px,0)`;
      };
      const story = stories[i];
      story.num.style.opacity = reveal(0.02, 0.06).toFixed(3);
      story.date.style.opacity = reveal(0.05, 0.07).toFixed(3);
      story.name.forEach((w, k) => show(w, reveal(0.1 + k * 0.035, 0.07)));
      story.line.forEach((w, k) => show(w, reveal(0.3 + k * 0.03, 0.07)));

      L.laid.forEach((card, k) => {
        const rel = (card.x + card.w / 2 - offset - L.visW / 2) / L.visW;
        cards[k].style.transform = still || L.phone ? "" : `translate3d(0,${Math.round(rel * (card.k === 1 ? 26 : -18))}px,0)`;
        images[k].style.transform = still ? "" : `translate3d(${clamp(-rel * 7, -9, 9).toFixed(2)}%,0,0)`;
      });

      const v = p * COUNT;
      // Segment k runs from point k to k + 1. Each star lights just after its
      // event begins; the line then travels on toward the next one.
      const fills = rails.map((_, k) => k === 0 ? clamp(v / 0.15) : k === COUNT ? clamp((v - COUNT + 0.85) / 0.7) : clamp(v - k + 0.85));
      let tip = L.pts[0];
      fills.forEach((f, k) => {
        const a = L.pts[k], b = L.pts[k + 1];
        const x2 = a.x + (b.x - a.x) * f, y2 = a.y + (b.y - a.y) * f;
        rails[k].setAttribute("x2", x2.toFixed(2));
        rails[k].setAttribute("y2", y2.toFixed(2));
        if (f > 0) tip = { x: x2, y: y2 };
      });
      traveler.style.left = `${tip.x.toFixed(1)}px`;
      traveler.style.top = `${tip.y.toFixed(1)}px`;
      // Keep the head of the line near the middle of the screen.
      skyTrack.style.transform = `translate3d(${(-clamp(tip.x - L.W / 2, 0, L.skyMax)).toFixed(1)}px,0,0)`;

      stars.forEach((star, k) => {
        const on = k === i;
        const reached = v >= k + 0.14;
        const tt = on ? t : 0;
        star.li.toggleAttribute("data-reached", reached);
        const scale = on ? 1.15 + 0.6 * Math.sin(clamp(tt / 0.4) * Math.PI / 2) : reached ? 0.9 : 0.75;
        star.icon.style.transform = `translate(-50%,-50%) rotate(${Math.round(tt * 90)}deg) scale(${scale.toFixed(3)})`;
        const ringO = on ? (Math.sin(tt * Math.PI) * 0.9).toFixed(3) : "0";
        star.rings[0].style.cssText = `opacity:${ringO};transform:translate(-50%,-50%) rotate(45deg) scale(${(0.6 + tt * 1.6).toFixed(3)})`;
        star.rings[1].style.cssText = `opacity:${ringO};transform:translate(-50%,-50%) scale(${(0.4 + tt * 2.2).toFixed(3)})`;
      });

      const f = fills[COUNT];
      next.toggleAttribute("data-reached", f >= 1);
      next.style.setProperty("--grow", (0.8 + f * 0.9).toFixed(3));
      next.style.setProperty("--turn", `${Math.round(f * 135)}deg`);
      next.style.opacity = (0.5 + f * 0.5).toFixed(3);

      const e = clamp((p - 0.9) / 0.08);
      end.style.opacity = e.toFixed(3);
      shards.style.opacity = (1 - e).toFixed(3);
      end.style.transform = still ? "" : `translate3d(0,${((1 - e) * 24).toFixed(1)}px,0)`;
      endStar.style.transform = `rotate(${still ? 0 : Math.round(p * 360)}deg) scale(${(0.6 + e * 0.4).toFixed(3)})`;
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    const resize = () => { layout(); schedule(); };
    const motionChange = () => { lastP = -1; schedule(); };

    section.setAttribute("data-live", "");
    layout();
    render();
    // Web fonts change how the title and stories wrap; measure again once loaded.
    let alive = true;
    document.fonts?.ready.then(() => { if (alive) resize(); });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    reduce.addEventListener("change", motionChange);
    return () => {
      alive = false;
      preload.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      reduce.removeEventListener("change", motionChange);
      section.removeAttribute("data-live");
    };
  }, []);

  return (
    <section ref={root} className="band band--royal band--cut band--cut-left event-story" id="moments" aria-labelledby="moments-title" style={{ "--events": COUNT } as React.CSSProperties}>
      <div className="event-story__stage">
        <span className="event-story__paint" data-depth="18" aria-hidden="true"><ArtworkImage artwork="impact-events" tone="royal" className="event-story__paint-img" /></span>
        <span className="event-story__pastel" aria-hidden="true" />
        <span className="event-story__folds" data-depth="30" aria-hidden="true" />
        <span className="event-story__dust" data-depth="38" aria-hidden="true">
          {DUST.map((d, k) => (
            <svg key={k} width={d.s} height={d.s} viewBox="0 0 24 24" style={{ left: `${d.x}%`, top: `${d.y}%`, opacity: d.o, transform: `rotate(${d.r}deg)` }}><path d={STAR} fill={d.gold ? "#ffdd56" : "#eff8fb"} /></svg>
          ))}
        </span>
        <span className="event-story__wash" aria-hidden="true" />
        <span className="event-story__panel" aria-hidden="true" />
        <span className="event-story__shards" data-depth="52" aria-hidden="true">
          <svg width="100%" height="100%" viewBox="0 0 2200 1000" preserveAspectRatio="none">
            <polygon points="1180,700 1240,680 1220,740" fill="#ffcd03" fillOpacity="0.85" />
            <polygon points="1060,640 1120,600 1140,680" fill="#0672f8" fillOpacity="0.9" />
            <polygon points="2040,120 2140,60 2120,200" fill="none" stroke="#eff8fb" strokeOpacity="0.6" strokeWidth="1" />
          </svg>
        </span>

        <div className="event-story__head">
          <span className="event-story__rule" aria-hidden="true" />
          <span className="event-story__diamond" aria-hidden="true" />
          <h2 id="moments-title">Where the curious gathered</h2>
        </div>

        <ol className="event-story__stories">
          {EVENTS.map((event, k) => (
            <li className="event-story__story" key={event.dateTime}>
              <span className="event-story__num" aria-hidden="true">{String(k + 1).padStart(2, "0")}</span>
              <p className="event-story__date"><time dateTime={event.dateTime}>{event.date}</time></p>
              <h3 className="event-story__name"><Words text={event.name} /></h3>
              <p className="event-story__line"><Words text={event.line} /></p>
            </li>
          ))}
        </ol>

        <div className="event-story__strip" role="region" aria-label="Event photos, newest first">
          <div className="event-story__track">
            {PHOTOS.map((photo) => (
              <figure className="event-story__card" key={photo.file}>
                <div className="event-story__frame" style={{ backgroundImage: `url(${placeholders[photo.file as keyof typeof placeholders]})`, backgroundPosition: photo.position }}>
                  <picture>
                    <source type="image/avif" srcSet={sources(photo.file, "avif")} sizes={SIZES} />
                    <img
                      src={`/images/events/${photo.file}-800.webp`}
                      srcSet={sources(photo.file, "webp")}
                      sizes={SIZES}
                      alt={photo.alt}
                      width={1200}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: photo.position }}
                    />
                  </picture>
                </div>
                <span className="event-story__facet" aria-hidden="true" />
              </figure>
            ))}
            <div className="event-story__end">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d={STAR} fill="#ffcd03" /><path d="M12 6 L13 11 L18 12 L13 13 L12 18 L11 13 L6 12 L11 11 Z" fill="#053576" /></svg>
              <p>The compass keeps turning.</p>
              <a className="button event-story__cta" href="#events">
                Join the next gathering
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="event-story__sky" aria-hidden="true">
          <div className="event-story__sky-track">
          <svg className="event-story__lines" height="110">
            {Array.from({ length: COUNT + 1 }, (_, k) => (
              <g key={k}>
                <line className="event-story__path" />
                <line className="event-story__rail" />
              </g>
            ))}
          </svg>
          <span className="event-story__next">
            <svg width="22" height="22" viewBox="0 0 24 24"><path d={STAR} /></svg>
            <span>Next</span>
          </span>
          <span className="event-story__traveler" />
          <ol>
            {EVENTS.map((event) => (
              <li className="event-story__star" key={event.dateTime}>
                <span className="event-story__ring" />
                <span className="event-story__ring" />
                <svg width="22" height="22" viewBox="0 0 24 24"><path d={STAR} /></svg>
                <span className="event-story__label"><span>{event.short}</span><span>{event.label}</span></span>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
