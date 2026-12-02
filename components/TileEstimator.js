import { useMemo, useState } from "react";
import { TILES, TILE_SIZES, TILE_MOQ_SQFT, LAYING_RATE, GST_RATE, CONTACT, inr, num } from "../lib/site";
import { TileSwatch } from "./Media";

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

function NumberInput({ value, onChange, min = 0, step = 1, suffix }) {
  return (
    <span className="num-input">
      <input
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Math.max(min, Number(e.target.value)))}
      />
      {suffix && <em>{suffix}</em>}
    </span>
  );
}

export function Segmented({ options, value, onChange, name }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={name}>
      {options.map(([v, l]) => (
        <button type="button" role="radio" aria-checked={value === v} key={v} className={value === v ? "is-on" : ""} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}

export default function TileEstimator({ tileId, setTileId, size, setSize }) {
  const [project, setProject] = useState("hirise");
  const [floors, setFloors] = useState(12);
  const [flatsPerFloor, setFlatsPerFloor] = useState(4);
  const [areaPerFlat, setAreaPerFlat] = useState(1100);
  const [standaloneArea, setStandaloneArea] = useState(4500);
  const [wastage, setWastage] = useState(null);
  const [laying, setLaying] = useState(false);

  const tile = TILES.find((t) => t.id === tileId) || TILES[0];
  const spec = TILE_SIZES[size];
  const waste = wastage ?? spec.wastage;

  const r = useMemo(() => {
    const units = project === "hirise" ? (Number(floors) || 0) * (Number(flatsPerFloor) || 0) : 1;
    const area = project === "hirise" ? units * (Number(areaPerFlat) || 0) : Number(standaloneArea) || 0;
    const tiles = Math.ceil((area * (100 + waste)) / 100 / spec.sqft - 1e-9);
    const boxes = Math.ceil(tiles / spec.perBox);
    const supplied = boxes * spec.perBox * spec.sqft;
    const material = supplied * tile.price;
    const labour = laying ? area * LAYING_RATE : 0;
    const gst = (material + labour) * GST_RATE;
    const total = material + labour + gst;
    return { units, area, tiles, boxes, supplied, material, labour, gst, total, perUnit: units > 1 ? total / units : null };
  }, [project, floors, flatsPerFloor, areaPerFlat, standaloneArea, waste, spec, tile, laying]);

  const belowMoq = r.area > 0 && r.area < TILE_MOQ_SQFT;
  const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Tile quote request")}&body=${encodeURIComponent(
    `Project: ${project === "hirise" ? `Hi-rise, ${floors} floors x ${flatsPerFloor} flats, ${areaPerFlat} sq ft each` : `Standalone, ${standaloneArea} sq ft`}\n` +
      `Tile: ${tile.name} (${spec.label})\nArea: ${num(r.area)} sq ft, ${num(r.boxes)} boxes\nEstimate: ${inr(r.total)}\n\nName:\nCompany:\nPhone:`
  )}`;

  return (
    <div className="estimator">
      <div className="estimator__form">
        <Field label="Project type">
          <Segmented
            name="Project type"
            value={project}
            onChange={setProject}
            options={[
              ["hirise", "Hi-rise building"],
              ["standalone", "Standalone building"],
            ]}
          />
        </Field>

        {project === "hirise" ? (
          <div className="field-row">
            <Field label="Floors">
              <NumberInput value={floors} onChange={setFloors} min={1} />
            </Field>
            <Field label="Flats per floor">
              <NumberInput value={flatsPerFloor} onChange={setFlatsPerFloor} min={1} />
            </Field>
            <Field label="Tiled area per flat">
              <NumberInput value={areaPerFlat} onChange={setAreaPerFlat} step={50} suffix="sq ft" />
            </Field>
          </div>
        ) : (
          <Field label="Total tiled area" hint="All floors, plus walls if they're being tiled.">
            <NumberInput value={standaloneArea} onChange={setStandaloneArea} step={100} suffix="sq ft" />
          </Field>
        )}

        <Field label="Tile">
          <div className="tile-pick">
            {TILES.map((t) => (
              <button type="button" key={t.id} className={`tile-pick__item ${t.id === tile.id ? "is-on" : ""}`} onClick={() => setTileId(t.id)} title={`${t.name}: ₹${t.price}/sq ft`}>
                <TileSwatch tile={t} size={44} />
              </button>
            ))}
          </div>
          <span className="field__hint">
            <strong>{tile.name}</strong> · {tile.finish} · ₹{tile.price}/sq ft
          </span>
        </Field>

        <div className="field-row">
          <Field label="Tile size">
            <Segmented
              name="Tile size"
              value={size}
              onChange={(s) => {
                setSize(s);
                setWastage(null);
              }}
              options={Object.entries(TILE_SIZES).map(([k, v]) => [k, v.label])}
            />
          </Field>
          <Field label={`Wastage: ${waste}%`}>
            <input type="range" min="3" max="20" value={waste} onChange={(e) => setWastage(Number(e.target.value))} />
          </Field>
        </div>

        <label className="check">
          <input type="checkbox" checked={laying} onChange={(e) => setLaying(e.target.checked)} />
          <span>Include laying &amp; adhesive (₹{LAYING_RATE}/sq ft)</span>
        </label>
      </div>

      <aside className="estimator__result" aria-live="polite">
        <p className="eyebrow eyebrow--light">Estimated project cost</p>
        <p className="result__total">{inr(r.total)}</p>
        {r.perUnit && <p className="result__sub">≈ {inr(r.perUnit)} per flat across {num(r.units)} flats</p>}

        <dl className="result__list">
          <div>
            <dt>Tiled area</dt>
            <dd>{num(r.area)} sq ft</dd>
          </div>
          <div>
            <dt>Tiles needed (+{waste}%)</dt>
            <dd>{num(r.tiles)} pcs</dd>
          </div>
          <div>
            <dt>Boxes ({spec.perBox}/box)</dt>
            <dd>{num(r.boxes)}</dd>
          </div>
          <div>
            <dt>Material</dt>
            <dd>{inr(r.material)}</dd>
          </div>
          {laying && (
            <div>
              <dt>Laying &amp; adhesive</dt>
              <dd>{inr(r.labour)}</dd>
            </div>
          )}
          <div>
            <dt>GST (18%)</dt>
            <dd>{inr(r.gst)}</dd>
          </div>
        </dl>

        {belowMoq && (
          <p className="result__warn">
            We supply wholesale only. Orders start at {num(TILE_MOQ_SQFT)} sq ft.
          </p>
        )}
        <a className="btn btn--light btn--block" href={mail}>
          Request a formal quote
        </a>
        <p className="result__note">Indicative wholesale pricing. Final rates depend on volume, freight and the current price list.</p>
      </aside>
    </div>
  );
}
