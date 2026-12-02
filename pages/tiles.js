import { useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import TileEstimator, { Segmented } from "../components/TileEstimator";
import { TileSwatch } from "../components/Media";
import { TILES, TILE_SIZES, TILE_MOQ_SQFT, num } from "../lib/site";

const RoomViewer = dynamic(() => import("../components/three/RoomViewer"), {
  ssr: false,
  loading: () => <div className="room-viewer room-viewer--loading" />,
});

const WALLS = ["#f6f8fa", "#eaf3fa", "#f3ece1", "#e4ebe6", "#dfe3e8"];

export default function Tiles() {
  const [floorId, setFloorId] = useState("carrara");
  const [wallId, setWallId] = useState(null);
  const [wallColor, setWallColor] = useState(WALLS[0]);
  const [surface, setSurface] = useState("floor");
  const [room, setRoom] = useState("living");
  const [size, setSize] = useState("2x2");

  const floorTile = TILES.find((t) => t.id === floorId);
  const wallTile = TILES.find((t) => t.id === wallId) || null;
  const activeId = surface === "floor" ? floorId : wallId;

  const pick = (id) => (surface === "floor" ? setFloorId(id) : setWallId(id));

  return (
    <>
      <Head>
        <title>Tiles | Sequoia Enterprises</title>
        <meta name="description" content="Wholesale project tile supplier for hi-rise and standalone buildings. 2×2 and 4×4 sizes. Visualise and estimate your project." />
      </Head>

      <section className="page-hero page-hero--light">
        <div className="page-hero__tiles" aria-hidden="true">
          {[...TILES, ...TILES, ...TILES].slice(0, 18).map((t, i) => (
            <TileSwatch key={i} tile={t} size={160} />
          ))}
        </div>
        <div className="container page-hero__content">
          <p className="eyebrow reveal">Sequoia Tiles · Wholesale only</p>
          <h1 className="reveal">
            Tiles for projects
            <br />
            <em>that rise.</em>
          </h1>
          <p className="lead reveal">
            Project supplier for hi-rise and standalone buildings. Straight from 15 manufacturing units, at below-market
            wholesale rates, delivered on schedule.
          </p>
          <div className="hero__actions reveal">
            <a href="#visualiser" className="btn btn--primary">
              Try the visualiser
            </a>
            <a href="#estimate" className="btn btn--ghost">
              Estimate cost
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container supply">
          <article className="supply-card reveal">
            <span className="supply-card__tag">Hi-rise</span>
            <h3>Apartment towers &amp; gated communities</h3>
            <p>Phased, floor-by-floor deliveries matched to your construction schedule, with consistent shade batches across every tower.</p>
          </article>
          <article className="supply-card reveal">
            <span className="supply-card__tag">Standalone</span>
            <h3>Villas, independent houses &amp; commercial blocks</h3>
            <p>Full-project supply in one shipment: flooring, walls and outdoor, all sourced from a single manufacturer for a uniform finish.</p>
          </article>
          <article className="supply-card supply-card--accent reveal">
            <span className="supply-card__tag">Wholesale only</span>
            <h3>Builders, developers &amp; contractors</h3>
            <p>We don&rsquo;t sell retail. Orders start at {num(TILE_MOQ_SQFT)} sq ft, priced directly from the factory.</p>
          </article>
        </div>
      </section>

      <section className="section section--mist">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Sizes</p>
            <h2>Two formats, made for large spaces.</h2>
          </div>
          <div className="sizes">
            {Object.entries(TILE_SIZES).map(([k, s]) => (
              <div className="size-card reveal" key={k}>
                <div className={`size-card__demo size-card__demo--${k}`} aria-hidden="true">
                  {Array.from({ length: k === "2x2" ? 16 : 4 }).map((_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <div>
                  <h3>{s.label}</h3>
                  <p className="muted">{s.mm}</p>
                  <p>
                    {s.sqft} sq ft per tile · {s.perBox} tiles per box
                  </p>
                  <p className="muted">{k === "2x2" ? "Versatile: rooms, corridors, kitchens." : "Seamless slab look with fewer grout lines for lobbies and living areas."}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="visualiser">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Visualiser</p>
            <h2>See it on your floor before you order.</h2>
            <p className="muted">Pick a room, choose a tile and size, then drag to look around.</p>
          </div>

          <div className="studio reveal">
            <div className="studio__stage">
              <RoomViewer floorTile={floorTile} wallTile={wallTile} wallColor={wallColor} tileFt={TILE_SIZES[size].ft} room={room} style="modern" ceilingFt={10} />
              <div className="studio__caption">
                <strong>{floorTile.name}</strong> floor{wallTile ? ` · ${wallTile.name} walls` : ""} · {TILE_SIZES[size].label}
              </div>
            </div>

            <div className="studio__panel">
              <div className="panel-group">
                <span className="field__label">Room</span>
                <Segmented
                  name="Room"
                  value={room}
                  onChange={setRoom}
                  options={[
                    ["living", "Living"],
                    ["bedroom", "Bedroom"],
                    ["kitchen", "Kitchen"],
                  ]}
                />
              </div>
              <div className="panel-group">
                <span className="field__label">Apply to</span>
                <Segmented
                  name="Surface"
                  value={surface}
                  onChange={setSurface}
                  options={[
                    ["floor", "Floor"],
                    ["walls", "Walls"],
                  ]}
                />
              </div>
              <div className="panel-group">
                <span className="field__label">Tile</span>
                <div className="swatches">
                  {surface === "walls" && (
                    <button type="button" className={`swatch ${!wallId ? "is-on" : ""}`} onClick={() => setWallId(null)}>
                      <span className="swatch__paint" style={{ background: wallColor }} />
                      <span className="swatch__name">Paint only</span>
                    </button>
                  )}
                  {TILES.map((t) => (
                    <button type="button" key={t.id} className={`swatch ${activeId === t.id ? "is-on" : ""}`} onClick={() => pick(t.id)}>
                      <TileSwatch tile={t} size={64} />
                      <span className="swatch__name">{t.name}</span>
                      <span className="swatch__price">₹{t.price}/sq ft</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="panel-group panel-group--row">
                <div>
                  <span className="field__label">Size</span>
                  <Segmented name="Size" value={size} onChange={setSize} options={Object.entries(TILE_SIZES).map(([k, v]) => [k, v.label])} />
                </div>
                {!wallId && (
                  <div>
                    <span className="field__label">Wall paint</span>
                    <div className="paints">
                      {WALLS.map((c) => (
                        <button type="button" key={c} aria-label={`Wall colour ${c}`} className={wallColor === c ? "is-on" : ""} style={{ background: c }} onClick={() => setWallColor(c)} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <a href="#estimate" className="btn btn--primary btn--block">
                Estimate with {floorTile.name}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--mist" id="estimate">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Estimate</p>
            <h2>What will your project cost?</h2>
            <p className="muted">Tiles, boxes and budget for a whole building in seconds.</p>
          </div>
          <TileEstimator tileId={floorId} setTileId={setFloorId} size={size} setSize={setSize} />
        </div>
      </section>
    </>
  );
}
