import Head from "next/head";
import { ExportVideo } from "../components/Media";
import { EXPORTS, CONTACT } from "../lib/site";

const ICONS = {
  agro: <path d="M12 21V9m0 0c0-3 2-6 6-6 0 4-2 6-6 6Zm0 4c0-3-2-6-6-6 0 4 2 6 6 6Zm0 4c0-2.5 1.8-4.5 5-4.5 0 3-1.8 4.5-5 4.5Z" />,
  spices: <path d="M7 10c0-3.5 2.2-6 5-6s5 2.5 5 6M5 10h14l-1.5 9a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7L5 10Zm4 4h6" />,
  dryfruits: <path d="M12 4c4.5 0 7 3.5 7 8s-3 8-7 8-7-3.5-7-8 2.5-8 7-8Zm0 0c-1.5 2.5-2 5.5-1 8.5s1 5.5 1 7.5" />,
  pharma: <path d="M9.5 4.5a3.5 3.5 0 0 1 5 0l5 5a3.5 3.5 0 0 1-5 5l-5-5a3.5 3.5 0 0 1 0-5ZM12 7l5 5M5 14h6m-3-3v6" />,
};

const STEPS = [
  ["Source", "Direct from farms and certified manufacturers."],
  ["Test", "Lab-tested for quality, moisture and residue limits."],
  ["Pack", "Export-grade, vacuum or bulk packing to your spec."],
  ["Document", "Phyto, COO, FSSAI, APEDA and regulatory paperwork."],
  ["Ship", "FCL / LCL by sea, or by air, to your port."],
];

export default function Exports() {
  return (
    <>
      <Head>
        <title>Exports | Sequoia Enterprises</title>
        <meta name="description" content="Exporters of agro products, spices, dry fruits and pharmaceutical products from India." />
      </Head>

      <section className="page-hero page-hero--video">
        <ExportVideo className="page-hero__media" />
        <div className="page-hero__shade" />
        <div className="container page-hero__content">
          <p className="eyebrow eyebrow--light reveal">Sequoia Exports</p>
          <h1 className="reveal">
            From Indian soil
            <br />
            <em>to ports worldwide.</em>
          </h1>
          <p className="lead reveal">
            Agro products, spices, dry fruits and pharmaceutical products: sourced at origin, tested and shipped with complete
            documentation.
          </p>
          <div className="hero__actions reveal">
            <a href="#products" className="btn btn--light">
              View products
            </a>
            <a href={`mailto:${CONTACT.email}?subject=Export enquiry`} className="btn btn--outline-light">
              Request a quote
            </a>
          </div>
        </div>
      </section>

      <section className="section" id="products">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">What we export</p>
            <h2>Four product lines, one supply chain.</h2>
          </div>
          <div className="export-grid">
            {EXPORTS.map((e, i) => (
              <article className="export-card reveal" key={e.id} style={{ transitionDelay: `${i * 70}ms` }}>
                <span className="export-card__icon">
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    {ICONS[e.id]}
                  </svg>
                </span>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
                <ul>
                  {e.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--mist">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">How it ships</p>
            <h2>Five steps from origin to your port.</h2>
          </div>
          <ol className="steps">
            {STEPS.map(([h, p], i) => (
              <li className="step reveal" key={h} style={{ transitionDelay: `${i * 70}ms` }}>
                <span className="step__n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{h}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
