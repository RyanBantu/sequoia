import { useMemo, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import { Segmented } from "../components/TileEstimator";
import {
  BUILDING,
  CONFIGS,
  STYLES,
  TILES,
  INTERIOR_SPLIT,
  COMMERCIAL_FACTOR,
  TALL_CEILING_UPLIFT,
  CONTACT,
  inr,
  num,
} from "../lib/site";

const RoomViewer = dynamic(() => import("../components/three/RoomViewer"), {
  ssr: false,
  loading: () => <div className="room-viewer room-viewer--loading" />,
});

const STYLE_FLOOR = { modern: "calacatta", normal: "ivory", rental: "ash" };

const GALLERY = [
  ["/img/project-image-5.jpg", "Living room · TV feature wall", "Residential"],
  ["/img/project-image-4.jpg", "Reception & office", "Commercial"],
  ["/img/project-image-7.jpg", "Modular kitchen", "Residential"],
  ["/img/project-image-1.jpg", "Feature ceiling & foyer", "Residential"],
  ["/img/project-image-3.jpg", "Glass-partition workspace", "Commercial"],
  ["/img/project-image-6.jpg", "Open living & dining", "Residential"],
];

export default function Interiors() {
  const [segment, setSegment] = useState("residential");
  const [config, setConfig] = useState("2bhk");
  const [area, setArea] = useState(CONFIGS["2bhk"].area);
  const [building, setBuilding] = useState("hirise");
  const [style, setStyle] = useState("modern");
  const [room, setRoom] = useState("living");

  const ceilingFt = BUILDING[building].ceilingFt;

  const est = useMemo(() => {
    const a = Number(area) || 0;
    let rate = STYLES[style].rate;
    if (segment === "commercial") rate *= COMMERCIAL_FACTOR;
    if (ceilingFt === 10) rate *= 1 + TALL_CEILING_UPLIFT;
    const total = a * rate;
    return { rate, total, low: total * 0.92, high: total * 1.1 };
  }, [area, style, segment, ceilingFt]);

  const chooseConfig = (c) => {
    setConfig(c);
    setArea(CONFIGS[c].area);
  };
  const chooseSegment = (s) => {
    setSegment(s);
    setArea(s === "commercial" ? 2500 : CONFIGS[config].area);
  };

  const summary =
    segment === "residential"
      ? `${CONFIGS[config].label} · ${BUILDING[building].label} (${ceilingFt} ft) · ${STYLES[style].label}`
      : `Commercial · ${BUILDING[building].label} (${ceilingFt} ft) · ${STYLES[style].label}`;
  const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Turnkey interiors enquiry")}&body=${encodeURIComponent(
    `${summary}\nCarpet area: ${num(Number(area) || 0)} sq ft\nEstimate: ${inr(est.low)} – ${inr(est.high)}\n\nName:\nPhone:\nSite location:`
  )}`;

  return (
    <>
      <Head>
        <title>Interiors | Sequoia Enterprises</title>
        <meta name="description" content="Turnkey residential and commercial interiors in Hyderabad. 2BHK and 3BHK cost calculator for hi-rise and standalone homes." />
      </Head>

      <section className="page-hero page-hero--split">
        <div className="container split">
          <div className="page-hero__content">
            <p className="eyebrow reveal">Sequoia Interiors · Turnkey only</p>
            <h1 className="reveal">
              Interiors, handed over
              <br />
              <em>ready to live in.</em>
            </h1>
            <p className="lead reveal">
              Residential and commercial interiors delivered as complete turnkey projects: design, materials, execution and
              handover under one contract.
            </p>
            <div className="hero__actions reveal">
              <a href="#calculator" className="btn btn--primary">
                Calculate your cost
              </a>
              <a href="#projects" className="btn btn--ghost">
                See our work
              </a>
            </div>
          </div>
          <div className="collage reveal" aria-hidden="true">
            <img src="/img/project-image-10.jpg" alt="" />
            <img src="/img/project-image-8.jpg" alt="" />
            <img src="/img/project-image-2.jpg" alt="" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="turnkey reveal">
            <span className="turnkey__badge">Turnkey projects only</span>
            <p>
              We take on complete projects, not individual pieces of furniture or single rooms. One team, one timeline, one
              accountable partner from first drawing to final key.
            </p>
          </div>
          <div className="segments">
            <article className="segment reveal">
              <img src="/img/project-image-6.jpg" alt="Residential living room by Sequoia" loading="lazy" />
              <div>
                <h3>Residential</h3>
                <p>2 BHK and 3 BHK apartments in hi-rise towers, plus standalone homes and villas. Kitchens, wardrobes, ceilings, lighting and décor.</p>
              </div>
            </article>
            <article className="segment reveal">
              <img src="/img/project-image-4.jpg" alt="Commercial reception by Sequoia" loading="lazy" />
              <div>
                <h3>Commercial</h3>
                <p>Offices, clinics, showrooms and retail. Partitions, workstations, reception areas and services, delivered to deadline.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section section--mist" id="calculator">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Cost calculator</p>
            <h2>Design your space, see the budget.</h2>
            <p className="muted">Hi-rise apartments are planned at a 9 ft ceiling, standalone buildings at 10 ft.</p>
          </div>

          <div className="studio studio--calc reveal">
            <div className="studio__stage">
              <RoomViewer floorTile={TILES.find((t) => t.id === STYLE_FLOOR[style])} tileFt={2} style={style} room={room} ceilingFt={ceilingFt} />
              <div className="studio__caption">
                <strong>{STYLES[style].label}</strong> {room} · {ceilingFt} ft ceiling
              </div>
              <div className="studio__rooms">
                <Segmented
                  name="Preview room"
                  value={room}
                  onChange={setRoom}
                  options={[
                    ["living", "Living"],
                    ["bedroom", "Bedroom"],
                    ["kitchen", "Kitchen"],
                  ]}
                />
              </div>
            </div>

            <div className="studio__panel">
              <div className="panel-group">
                <span className="field__label">Project</span>
                <Segmented
                  name="Segment"
                  value={segment}
                  onChange={chooseSegment}
                  options={[
                    ["residential", "Residential"],
                    ["commercial", "Commercial"],
                  ]}
                />
              </div>
              {segment === "residential" && (
                <div className="panel-group">
                  <span className="field__label">Configuration</span>
                  <Segmented name="Configuration" value={config} onChange={chooseConfig} options={Object.entries(CONFIGS).map(([k, v]) => [k, v.label])} />
                </div>
              )}
              <div className="panel-group">
                <span className="field__label">Building</span>
                <Segmented
                  name="Building"
                  value={building}
                  onChange={setBuilding}
                  options={Object.entries(BUILDING).map(([k, v]) => [k, `${v.label} · ${v.ceilingFt} ft`])}
                />
              </div>
              <div className="panel-group">
                <span className="field__label">Style</span>
                <div className="style-cards">
                  {Object.entries(STYLES).map(([k, v]) => (
                    <button type="button" key={k} className={`style-card ${style === k ? "is-on" : ""}`} onClick={() => setStyle(k)}>
                      <strong>{v.label}</strong>
                      <span>{inr(v.rate)}/sq ft</span>
                    </button>
                  ))}
                </div>
                <p className="field__hint">{STYLES[style].blurb}</p>
              </div>
              <label className="field">
                <span className="field__label">Carpet area</span>
                <span className="num-input">
                  <input type="number" min="100" step="50" value={area} onChange={(e) => setArea(e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))} />
                  <em>sq ft</em>
                </span>
              </label>
            </div>
          </div>

          <div className="calc-result reveal" aria-live="polite">
            <div className="calc-result__main">
              <p className="eyebrow eyebrow--light">Estimated turnkey cost</p>
              <p className="result__total">
                {inr(est.low)} <span>–</span> {inr(est.high)}
              </p>
              <p className="result__sub">
                {summary} · {num(Number(area) || 0)} sq ft · ≈ {inr(est.rate)}/sq ft
              </p>
              <a className="btn btn--light" href={mail}>
                Book a site visit
              </a>
            </div>
            <div className="calc-result__split">
              <h3>Where the budget goes</h3>
              {INTERIOR_SPLIT.map(([label, share]) => (
                <div className="bar" key={label}>
                  <div className="bar__row">
                    <span>{label}</span>
                    <span>{inr(est.total * share)}</span>
                  </div>
                  <div className="bar__track">
                    <span style={{ width: `${share * 100 * 3}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="calc-result__incl">
              <h3>{STYLES[style].label} package includes</h3>
              <ul>
                {STYLES[style].includes.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              <p className="result__note">Indicative only. A fixed quote follows a free site measurement.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="projects">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Recent work</p>
            <h2>Spaces we&rsquo;ve handed over.</h2>
          </div>
          <div className="gallery">
            {GALLERY.map(([src, cap, tag], i) => (
              <figure className="gallery__item reveal" key={src} style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
                <img src={src} alt={cap} loading="lazy" />
                <figcaption>
                  <span>{tag}</span>
                  {cap}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
