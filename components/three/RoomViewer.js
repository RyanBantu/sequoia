import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { tileCanvas } from "../../lib/tileTexture";

// 3D room preview. 1 unit = 1 ft.
const W = 16;
const D = 14;

const PALETTES = {
  modern: { wall: "#f3f6f9", soft: "#3b4a59", wood: "#2d3136", accent: "#3a8dc4", rug: "#d6e7f4", metal: "#c8ced4" },
  normal: { wall: "#f4efe7", soft: "#a9bccb", wood: "#a98258", accent: "#6aa6cf", rug: "#ece3d3", metal: "#b8a58a" },
  rental: { wall: "#fafafa", soft: "#c9c9c4", wood: "#d8c6a6", accent: "#9fb7c8", rug: null, metal: "#cfcfcf" },
};

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...opts });
}

function box(w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function tileTexture(tile, rx, ry) {
  const t = new THREE.CanvasTexture(tileCanvas(tile, 512));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function label(text) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.roundRect(8, 16, 240, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#1d5f8f";
  ctx.font = "600 38px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  s.scale.set(3.2, 1.2, 1);
  s.renderOrder = 10;
  return s;
}

function buildFurniture(g, room, p, H) {
  const soft = mat(p.soft, { roughness: 0.95 });
  const wood = mat(p.wood, { roughness: 0.55 });
  const accent = mat(p.accent, { roughness: 0.6 });
  const metal = mat(p.metal, { metalness: 0.6, roughness: 0.3 });
  const white = mat("#ffffff", { roughness: 0.4 });
  const leaf = mat("#6f9f7a", { roughness: 0.9 });
  const bz = -D / 2;
  const lx = -W / 2;

  if (p.rug) {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(8, 0.05, 6), mat(p.rug, { roughness: 1 }));
    rug.position.set(0.5, 0.03, room === "kitchen" ? 1.5 : 0);
    rug.receiveShadow = true;
    g.add(rug);
  }

  if (room === "living") {
    // sofa
    g.add(box(8, 1.4, 3, soft, 0.5, 0, bz + 2.2));
    g.add(box(8, 1.6, 0.8, soft, 0.5, 1.4, bz + 1.1));
    g.add(box(0.7, 2.2, 3, soft, -3.15, 0, bz + 2.2));
    g.add(box(0.7, 2.2, 3, soft, 4.15, 0, bz + 2.2));
    g.add(box(1.3, 1.1, 0.35, accent, -1.5, 1.4, bz + 1.7));
    g.add(box(1.3, 1.1, 0.35, accent, 2.6, 1.4, bz + 1.7));
    // coffee table
    g.add(box(4, 0.15, 2.2, wood, 0.5, 1.2, 0.3));
    for (const [x, z] of [[-1.3, -0.6], [2.3, -0.6], [-1.3, 1.2], [2.3, 1.2]]) g.add(box(0.15, 1.2, 0.15, metal, x, 0, z));
    // tv unit on left wall
    g.add(box(1.6, 1.6, 7, wood, lx + 0.9, 0, 0.5));
    g.add(box(0.15, 3, 5.2, mat("#14181c", { roughness: 0.2 }), lx + 0.25, 3.4, 0.5));
    // floor lamp
    g.add(box(0.1, 5, 0.1, metal, 5.6, 0, bz + 1.2));
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 1, 24), mat("#fffaf0", { emissive: "#ffe9c4", emissiveIntensity: 0.6 }));
    shade.position.set(5.6, 5.3, bz + 1.2);
    g.add(shade);
  }

  if (room === "bedroom") {
    g.add(box(6.5, 1.3, 7.2, wood, 0, 0, bz + 3.8));
    g.add(box(6.2, 0.9, 6.8, white, 0, 1.3, bz + 3.9));
    g.add(box(6.5, 0.4, 3.6, accent, 0, 2.15, bz + 5.4));
    g.add(box(6.8, 3.8, 0.4, soft, 0, 0, bz + 0.25));
    g.add(box(2, 0.6, 1.3, white, -1.4, 2.2, bz + 1.3));
    g.add(box(2, 0.6, 1.3, white, 1.4, 2.2, bz + 1.3));
    for (const x of [-4.6, 4.6]) {
      g.add(box(1.8, 1.8, 1.6, wood, x, 0, bz + 1.2));
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), mat("#fff", { emissive: "#ffe6bd", emissiveIntensity: 0.7 }));
      lamp.position.set(x, 2.35, bz + 1.2);
      g.add(lamp);
    }
    // wardrobe on left wall
    g.add(box(2, Math.min(H - 0.6, 8), 7, wood, lx + 1.05, 0, 1.8));
    for (const z of [-0.2, 1.8, 3.8]) g.add(box(0.05, 0.9, 0.08, metal, lx + 2.08, 3.4, z + 0.6));
  }

  if (room === "kitchen") {
    const top = mat("#eef3f7", { roughness: 0.25 });
    // base cabinets along back and left
    g.add(box(12, 2.9, 2, wood, 1, 0, bz + 1.05));
    g.add(box(12.2, 0.15, 2.2, top, 1, 2.9, bz + 1.1));
    g.add(box(2, 2.9, 8, wood, lx + 1.05, 0, -1));
    g.add(box(2.2, 0.15, 8.2, top, lx + 1.1, 2.9, -1));
    // upper cabinets
    g.add(box(10, 2.4, 1.2, white, 2, 5.2, bz + 0.65));
    // hob + sink hints
    g.add(box(2, 0.05, 1.4, mat("#1a1d21", { roughness: 0.2 }), 3, 3.05, bz + 1.1));
    g.add(box(1.8, 0.05, 1.2, metal, -2, 3.05, bz + 1.1));
    // dining
    g.add(box(4.5, 0.15, 3, wood, 2, 2.4, 3));
    for (const [x, z] of [[0.1, 1.8], [3.9, 1.8], [0.1, 4.2], [3.9, 4.2]]) g.add(box(0.15, 2.4, 0.15, metal, x, 0, z));
    for (const [x, z] of [[0.8, 1], [3.2, 1], [0.8, 5], [3.2, 5]]) {
      g.add(box(1.4, 1.5, 1.4, soft, x, 0, z));
      g.add(box(1.4, 1.5, 0.2, soft, x, 1.5, z + (z > 3 ? 0.6 : -0.6)));
    }
    for (const x of [1, 3]) {
      const pend = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.8, 24, 1, true), mat(p.accent, { side: THREE.DoubleSide, emissive: "#fff2d6", emissiveIntensity: 0.25 }));
      pend.position.set(x, H - 2.6, 3);
      g.add(pend);
      g.add(box(0.03, 2.2, 0.03, metal, x, H - 2.2, 3));
    }
  }

  // plant
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 1.3, 20), white);
  pot.position.set(lx + 1, 0.65, D / 2 - 1.5);
  pot.castShadow = true;
  g.add(pot);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.55 + (i % 2) * 0.15, 16, 12), leaf);
    b.position.set(lx + 1 + Math.sin(i * 1.3) * 0.4, 1.9 + i * 0.35, D / 2 - 1.5 + Math.cos(i * 1.7) * 0.4);
    b.castShadow = true;
    g.add(b);
  }
}

export default function RoomViewer({
  floorTile,
  tileFt = 2,
  wallTile = null,
  wallColor = null,
  style = "modern",
  room = "living",
  ceilingFt = 9,
  className = "",
}) {
  const mountRef = useRef(null);
  const ctx = useRef(null);

  // one-time renderer setup
  useEffect(() => {
    const el = mountRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    camera.position.set(21, 17, 27);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-1, 3, -1);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 14;
    controls.maxDistance = 44;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.38;
    controls.minAzimuthAngle = 0.05;
    controls.maxAzimuthAngle = 1.5;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controls.addEventListener("start", () => (controls.autoRotate = false));

    scene.add(new THREE.HemisphereLight("#ffffff", "#cfe3f2", 1.4));
    const sun = new THREE.DirectionalLight("#fff6ea", 2.2);
    sun.position.set(10, 22, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 4;
    scene.add(sun);

    const group = new THREE.Group();
    scene.add(group);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    ctx.current = { group };
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  // rebuild room whenever the selection changes
  useEffect(() => {
    if (!ctx.current || !floorTile) return;
    const { group } = ctx.current;
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    group.clear();

    const H = ceilingFt;
    const p = PALETTES[style] || PALETTES.modern;

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(W, 0.3, D),
      mat("#ffffff", { map: tileTexture(floorTile, W / tileFt, D / tileFt), roughness: floorTile.id === "nero" || floorTile.id === "carrara" || floorTile.id === "calacatta" ? 0.18 : 0.6 })
    );
    floor.position.y = -0.15;
    floor.receiveShadow = true;
    group.add(floor);

    const wallMat = (w) =>
      wallTile
        ? mat("#ffffff", { map: tileTexture(wallTile, w / tileFt, H / tileFt), roughness: 0.35 })
        : mat(wallColor || p.wall, { roughness: 0.95 });

    const back = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, H, 0.5), wallMat(W));
    back.position.set(0.25 - 0.25, H / 2, -D / 2 - 0.25);
    back.receiveShadow = true;
    group.add(back);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.5, H, D), wallMat(D));
    left.material.map && left.material.map.repeat.set(D / tileFt, H / tileFt);
    left.position.set(-W / 2 - 0.25, H / 2, 0);
    left.receiveShadow = true;
    group.add(left);

    // skirting
    group.add(box(W, 0.35, 0.08, mat("#ffffff"), 0, 0, -D / 2 + 0.04));
    group.add(box(0.08, 0.35, D, mat("#ffffff"), -W / 2 + 0.04, 0, 0));

    // window on back wall
    const winH = Math.min(5, H - 3.5);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, winH),
      new THREE.MeshStandardMaterial({ color: "#cfe7f7", emissive: "#bfe0f5", emissiveIntensity: 0.9, roughness: 0.1 })
    );
    const wx = room === "kitchen" ? 2 : 4.5;
    const wy = room === "kitchen" ? H - winH / 2 - 0.9 : 2.6 + winH / 2;
    glass.position.set(wx, wy, -D / 2 + 0.02);
    group.add(glass);
    const frame = mat("#ffffff");
    group.add(box(4.8, 0.2, 0.25, frame, wx, wy - winH / 2 - 0.2, -D / 2 + 0.1));
    group.add(box(4.8, 0.2, 0.25, frame, wx, wy + winH / 2, -D / 2 + 0.1));
    group.add(box(0.12, winH, 0.2, frame, wx, wy - winH / 2, -D / 2 + 0.1));

    // modern: cove light strip at ceiling line
    if (style === "modern") {
      const cove = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#d9ecfa", emissiveIntensity: 1.4 });
      group.add(box(W, 0.12, 0.12, cove, 0, H - 0.6, -D / 2 + 0.1));
      group.add(box(0.12, 0.12, D, cove, -W / 2 + 0.1, H - 0.6, 0));
    }

    buildFurniture(group, room, p, H);

    // ceiling height marker on the front edge of the left wall
    const lineMat = new THREE.LineBasicMaterial({ color: "#1d5f8f" });
    const pts = [new THREE.Vector3(-W / 2 - 0.6, 0, D / 2 + 0.3), new THREE.Vector3(-W / 2 - 0.6, H, D / 2 + 0.3)];
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    for (const y of [0, H]) {
      const tick = [new THREE.Vector3(-W / 2 - 1, y, D / 2 + 0.3), new THREE.Vector3(-W / 2 - 0.2, y, D / 2 + 0.3)];
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tick), lineMat));
    }
    const tag = label(`${H} ft`);
    tag.position.set(-W / 2 - 0.6, H / 2, D / 2 + 1);
    group.add(tag);
  }, [floorTile, tileFt, wallTile, wallColor, style, room, ceilingFt]);

  return <div ref={mountRef} className={`room-viewer ${className}`} aria-label="3D room preview, drag to rotate" />;
}
