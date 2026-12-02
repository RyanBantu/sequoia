// Procedural tile artwork drawn on a canvas (browser only).
// Used for the swatches in the UI and as Three.js textures.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function speckle(ctx, s, color, count, r, max, alpha = 0.5) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = r() * alpha;
    const d = r() * max + 0.5;
    ctx.beginPath();
    ctx.arc(r() * s, r() * s, d, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function veins(ctx, s, color, r, n, width) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.25 + r() * 0.45;
    ctx.lineWidth = width * (0.3 + r());
    ctx.beginPath();
    let x = -20, y = r() * s;
    ctx.moveTo(x, y);
    while (x < s + 20) {
      const nx = x + 30 + r() * 60;
      const ny = y + (r() - 0.45) * 70;
      ctx.quadraticCurveTo(x + (nx - x) / 2, y + (r() - 0.5) * 60, nx, ny);
      x = nx;
      y = ny;
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawTile(ctx, tile, s, seed = 7, grout = true) {
  const r = rng(seed + tile.id.length * 101);
  ctx.fillStyle = tile.base;
  ctx.fillRect(0, 0, s, s);

  switch (tile.id) {
    case "carrara":
    case "calacatta":
      speckle(ctx, s, tile.vein, 300, r, 2, 0.12);
      veins(ctx, s, tile.vein, r, tile.id === "calacatta" ? 4 : 7, s / 160);
      break;
    case "sky":
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = tile.chips[Math.floor(r() * tile.chips.length)];
        ctx.globalAlpha = 0.55 + r() * 0.45;
        const w = 2 + r() * (s / 50);
        ctx.save();
        ctx.translate(r() * s, r() * s);
        ctx.rotate(r() * Math.PI);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w, w * 0.3);
        ctx.lineTo(w * 0.7, w);
        ctx.lineTo(-w * 0.2, w * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      break;
    case "ash":
    case "ivory":
    case "nero":
      speckle(ctx, s, tile.noise, 2200, r, tile.id === "nero" ? 1.6 : 2.2, tile.id === "ivory" ? 0.25 : 0.55);
      if (tile.id === "nero") speckle(ctx, s, "#c9d3dc", 260, r, 1.2, 0.6);
      break;
    case "oak": {
      const planks = 3;
      const ph = s / planks;
      for (let p = 0; p < planks; p++) {
        ctx.fillStyle = p % 2 ? "#d2b48b" : tile.base;
        ctx.fillRect(0, p * ph, s, ph);
        ctx.strokeStyle = tile.grain;
        for (let g = 0; g < 14; g++) {
          ctx.globalAlpha = 0.15 + r() * 0.3;
          ctx.lineWidth = 0.6 + r() * 1.4;
          ctx.beginPath();
          const y0 = p * ph + r() * ph;
          ctx.moveTo(0, y0);
          ctx.bezierCurveTo(s * 0.3, y0 + (r() - 0.5) * 10, s * 0.6, y0 + (r() - 0.5) * 10, s, y0 + (r() - 0.5) * 6);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = "#8a6a44";
        ctx.fillRect(0, p * ph, s, 1.5);
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "moroccan": {
      ctx.strokeStyle = tile.ink;
      ctx.fillStyle = tile.ink;
      const c = s / 2;
      ctx.lineWidth = s / 70;
      for (const [cx, cy] of [[0, 0], [s, 0], [0, s], [s, s]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.32, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rad = i % 2 ? s * 0.16 : s * 0.3;
        ctx.lineTo(c + Math.cos(a) * rad, c + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.9;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = tile.base;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9cc9e6";
      ctx.lineWidth = s / 140;
      ctx.strokeRect(s * 0.08, s * 0.08, s * 0.84, s * 0.84);
      break;
    }
    default:
      break;
  }

  if (grout) {
    const g = Math.max(1.5, s / 220);
    ctx.fillStyle = tile.id === "nero" ? "#3b4249" : "#d9dee3";
    ctx.fillRect(0, 0, s, g);
    ctx.fillRect(0, 0, g, s);
  }
}

const cache = new Map();
export function tileCanvas(tile, size = 512) {
  const key = tile.id + size;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  drawTile(c.getContext("2d"), tile, size);
  cache.set(key, c);
  return c;
}
