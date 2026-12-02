import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ExportVideo, TileSwatch } from "../components/Media";
import { TILES } from "../lib/site";

const HeroScene = dynamic(() => import("../components/three/HeroScene"), { ssr: false });

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Home() {
  return (
    <>
      <Head>
        <title>Sequoia Enterprises | Exports, Tiles & Interiors</title>
        <meta
          name="description"
          content="Sequoia Enterprises, Hyderabad: exports of agro products, spices, dry fruits and pharmaceuticals; wholesale project tiles; turnkey residential and commercial interiors."
        />
      </Head>

      <section className="hero">
        <HeroScene />
        <div className="hero__veil" />
        <div className="container hero__content">
          <p className="eyebrow reveal">Sequoia Enterprises · Hyderabad</p>
          <h1 className="reveal">
            Three divisions.
            <br />
            <em>One standard of care.</em>
          </h1>
          <p className="lead reveal">
            We export India&rsquo;s finest produce and pharmaceuticals, supply tiles to large building projects, and deliver
            turnkey interiors, all from one team.
          </p>
          <div className="hero__actions reveal">
            <a href="#divisions" className="btn btn--primary">
              Explore divisions <Arrow />
            </a>
            <a href="#contact" className="btn btn--ghost">
              Get in touch
            </a>
          </div>
        </div>
        <div className="hero__scroll" aria-hidden="true">
          <span />
        </div>
      </section>

      <section className="section" id="divisions">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Our divisions</p>
            <h2>Where would you like to begin?</h2>
          </div>

          <div className="divisions">
            <Link href="/exports" className="division division--exports reveal">
              <ExportVideo className="division__media" />
              <div className="division__shade" />
              <div className="division__body">
                <span className="division__index">01</span>
                <h3>Exports</h3>
                <p>Agro products · Spices · Dry fruits · Pharmaceutical products</p>
                <span className="division__go">
                  Open Exports <Arrow />
                </span>
              </div>
            </Link>

            <Link href="/tiles" className="division division--tiles reveal">
              <div className="division__media division__mosaic" aria-hidden="true">
                {Array.from({ length: 36 }, (_, i) => TILES[(i * 5 + Math.floor(i / 6)) % TILES.length]).map((t, i) => (
                  <TileSwatch key={i} tile={t} size={140} />
                ))}
              </div>
              <div className="division__shade" />
              <div className="division__body">
                <span className="division__index">02</span>
                <h3>Tiles</h3>
                <p>Project supply for hi-rise &amp; standalone buildings · Wholesale only</p>
                <span className="division__go">
                  Open Tiles <Arrow />
                </span>
              </div>
            </Link>

            <Link href="/interiors" className="division division--interiors reveal">
              <img className="division__media" src="/img/project-image-5.jpg" alt="" loading="lazy" />
              <div className="division__shade" />
              <div className="division__body">
                <span className="division__index">03</span>
                <h3>Interiors</h3>
                <p>Residential &amp; commercial · Turnkey projects only</p>
                <span className="division__go">
                  Open Interiors <Arrow />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--mist">
        <div className="container pillars">
          {[
            ["Direct sourcing", "No middlemen. We work straight with farms, manufacturers and our own site teams."],
            ["Project scale", "15 manufacturing partners producing up to 5 lakh sq ft of tiles a day."],
            ["Turnkey delivery", "One contract from design to handover, with no loose ends."],
            ["Quality first", "Graded, tested and documented before anything leaves our hands."],
          ].map(([h, p], i) => (
            <div className="pillar reveal" key={h} style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="pillar__dot" />
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
