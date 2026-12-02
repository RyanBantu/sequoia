import { useEffect, useRef } from "react";
import * as THREE from "three";

// Animated container port: stacked yard, a ship sailing past, a gantry crane loading the deck.
const CONTAINER = ["#b8474a", "#3a8dc4", "#e9edf1", "#245d86", "#d0855a", "#79b3d8", "#9aa5b1", "#8e3b46", "#4f8a6a", "#f1f5f8"];

function shipGeometry(len, beam, h) {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, -beam / 2);
  s.lineTo(len / 2 - 6, -beam / 2);
  s.quadraticCurveTo(len / 2 + 1, 0, len / 2 - 6, beam / 2);
  s.lineTo(-len / 2, beam / 2);
  s.lineTo(-len / 2, -beam / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
}

export default function PortScene({ className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#e7f2fa");
    scene.fog = new THREE.Fog("#e7f2fa", 70, 170);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 400);

    scene.add(new THREE.HemisphereLight("#ffffff", "#9fc6e0", 1.5));
    const sun = new THREE.DirectionalLight("#fff4e3", 2.4);
    sun.position.set(40, 60, 30);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, far: 200 });
    scene.add(sun);

    // ground (quay) and water
    const quay = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), new THREE.MeshStandardMaterial({ color: "#d9dee3", roughness: 1 }));
    quay.rotation.x = -Math.PI / 2;
    quay.position.z = -25;
    quay.receiveShadow = true;
    scene.add(quay);
    // lane markings
    const lane = new THREE.MeshBasicMaterial({ color: "#f6f8fa" });
    for (let z = -50; z < 20; z += 13) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(220, 0.4), lane);
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.02, z);
      scene.add(m);
    }
    const waterMat = new THREE.MeshStandardMaterial({ color: "#7fb7dc", roughness: 0.25, metalness: 0.2 });
    const waterGeo = new THREE.PlaneGeometry(260, 120, 80, 40);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -1.2, 80);
    water.receiveShadow = true;
    scene.add(water);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(220, 1.4, 1.2), new THREE.MeshStandardMaterial({ color: "#b9c2ca" }));
    edge.position.set(0, -0.6, 20);
    scene.add(edge);

    // container yard (instanced)
    const cGeo = new THREE.BoxGeometry(6, 2.6, 2.4);
    const cMat = new THREE.MeshStandardMaterial({ roughness: 0.75 });
    const slots = [];
    for (let bx = -8; bx <= 8; bx++) {
      for (let row = 0; row < 7; row++) {
        if (bx === 0 || row === 3) continue; // driving lanes
        const stack = 1 + Math.floor(Math.random() * 4);
        for (let h = 0; h < stack; h++) slots.push([bx * 6.6, h * 2.65 + 1.3, -12 - row * 2.7 - (row > 3 ? 3 : 0)]);
      }
    }
    const yard = new THREE.InstancedMesh(cGeo, cMat, slots.length);
    const dummy = new THREE.Object3D();
    slots.forEach((p, i) => {
      dummy.position.set(...p);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      yard.setMatrixAt(i, dummy.matrix);
      yard.setColorAt(i, new THREE.Color(CONTAINER[Math.floor(Math.random() * CONTAINER.length)]));
    });
    yard.castShadow = yard.receiveShadow = true;
    scene.add(yard);

    // ship with containers on deck
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(shipGeometry(70, 13, 5), new THREE.MeshStandardMaterial({ color: "#1f3c55", roughness: 0.6 }));
    hull.position.y = -3;
    hull.castShadow = true;
    ship.add(hull);
    const deckStripe = new THREE.Mesh(new THREE.BoxGeometry(64, 0.6, 13.1), new THREE.MeshStandardMaterial({ color: "#b8474a" }));
    deckStripe.position.set(-3, -2.6, 0);
    ship.add(deckStripe);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(6, 8, 11), new THREE.MeshStandardMaterial({ color: "#f4f7fa" }));
    bridge.position.set(-30, 6, 0);
    bridge.castShadow = true;
    ship.add(bridge);
    const deckSlots = [];
    for (let bx = 0; bx < 8; bx++)
      for (let bz = 0; bz < 5; bz++) {
        const h = 1 + Math.floor(Math.random() * 3);
        for (let k = 0; k < h; k++) deckSlots.push([-21 + bx * 6.3, 3.3 + k * 2.65, -4.9 + bz * 2.45]);
      }
    const deck = new THREE.InstancedMesh(cGeo, cMat, deckSlots.length);
    deckSlots.forEach((p, i) => {
      dummy.position.set(...p);
      dummy.updateMatrix();
      deck.setMatrixAt(i, dummy.matrix);
      deck.setColorAt(i, new THREE.Color(CONTAINER[Math.floor(Math.random() * CONTAINER.length)]));
    });
    deck.castShadow = true;
    ship.add(deck);
    ship.position.set(0, 0, 34);
    scene.add(ship);

    // gantry crane on the quay edge
    const crane = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: "#3a8dc4", roughness: 0.5, metalness: 0.3 });
    for (const x of [-5, 5])
      for (const z of [12, 22]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1, 26, 1), steel);
        leg.position.set(x, 13, z);
        leg.castShadow = true;
        crane.add(leg);
      }
    const boom = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 44), steel);
    boom.position.set(0, 26, 24);
    boom.castShadow = true;
    crane.add(boom);
    const trolley = new THREE.Group();
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(4, 1.4, 3), new THREE.MeshStandardMaterial({ color: "#f2f5f8" }));
    trolley.add(tBody);
    const cable = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1, 0.12), new THREE.MeshStandardMaterial({ color: "#333" }));
    trolley.add(cable);
    const load = new THREE.Mesh(cGeo, new THREE.MeshStandardMaterial({ color: "#d0855a", roughness: 0.7 }));
    load.rotation.y = Math.PI / 2;
    load.castShadow = true;
    trolley.add(load);
    trolley.position.set(0, 25, 10);
    crane.add(trolley);
    crane.position.set(14, 0, -2);
    scene.add(crane);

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

    const pos = waterGeo.attributes.position;
    const orig = Float32Array.from(pos.array);
    const clock = new THREE.Clock();
    let raf;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = reduce ? 4 : clock.getElapsedTime();

      // slow aerial orbit
      const a = t * 0.045 + 0.4;
      const dist = 85 * Math.max(1, 1.35 / camera.aspect);
      camera.position.set(Math.sin(a) * dist, dist * 0.62 + Math.sin(t * 0.1) * 4, Math.cos(a) * dist + 10);
      camera.lookAt(0, 0, 4);

      // ship sails along the quay and loops
      ship.position.x = ((t * 4 + 120) % 240) - 120;
      ship.position.y = Math.sin(t * 0.8) * 0.25;
      ship.rotation.z = Math.sin(t * 0.6) * 0.008;

      // crane: trolley travels quay -> ship, lowering and lifting the container
      const cyc = (t % 14) / 14;
      const travel = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
      const ease = travel * travel * (3 - 2 * travel);
      trolley.position.z = 8 + ease * 30;
      const drop = Math.max(0, Math.sin(cyc * Math.PI * 4)) * 10;
      const cableLen = 6 + drop;
      cable.scale.y = cableLen;
      cable.position.y = -cableLen / 2 - 0.7;
      load.position.y = -cableLen - 2;

      // gentle swell
      for (let i = 0; i < pos.count; i++) {
        const x = orig[i * 3];
        const y = orig[i * 3 + 1];
        pos.array[i * 3 + 2] = Math.sin(x * 0.08 + t) * 0.35 + Math.cos(y * 0.12 + t * 0.7) * 0.25;
      }
      pos.needsUpdate = true;

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className={`port-canvas ${className}`} aria-hidden="true" />;
}
