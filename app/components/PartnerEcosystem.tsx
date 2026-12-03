import { eventPartners, longTermPartners } from "../content/site";
import { Facets } from "./Ornament";
import { PartnerCards, PartnerDrift } from "./PartnerMotion";
import { SectionHead } from "./Sections";

/* Home (after Who we are) and Partner with us (after the opening): the
   partner ecosystem in two ranks, told by place, size and stillness rather
   than labels. Long-term partners hold a fixed row of gold-framed tiles,
   always first and in order; event partners drift in a row beneath. The
   compass sits between them, its needle pointing down a gold line, and each
   event tile lights as it crosses that line. */
export function PartnerEcosystemSection() {
  return (
    <section className="band band--royal band--cut band--cut-left partner-eco" id="partners" aria-labelledby="partners-title">
      <Facets className="partner-eco__facets" />
      <span className="partner-eco__ring" aria-hidden="true">
        <img src="/images/compass-bezel-1200.webp" width={1200} height={1200} alt="" loading="lazy" decoding="async" draggable={false} />
      </span>
      <div className="wrap partner-eco__head">
        <SectionHead id="partners-title" title="Our partner ecosystem" tone="dark" />
      </div>
      <PartnerCards partners={longTermPartners} />
      <PartnerDrift partners={eventPartners} />
    </section>
  );
}
