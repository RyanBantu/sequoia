import { useEffect, useRef } from "react";
import * as THREE from "three";

// Home hero: a field of floating tiles rippling like water, tilting toward the cursor.
export default function HeroScene() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#f3f8fc", 18, 46);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 13, 18);
    camera.lookAt(0, 0, -2);

    scene.add(new THREE.HemisphereLight("#ffffff", "#bcd9ee", 1.6));
    const key = new THREE.DirectionalLight("#ffffff", 1.8);
    key.position.set(-6, 14, 8);
    scene.add(key);

    const COLS = 26;
    const ROWS = 16;
    const gap = 1.14;
    const geo = new THREE.BoxGeometry(1, 0.12, 1);
    const material = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.05 });
    const mesh = new THREE.InstancedMesh(geo, material, COLS * ROWS);
    const palette = ["#ffffff", "#ffffff", "#eef6fc", "#d8ebf8", "#b9dbf2", "#8cc4e8", "#ffffff"].map((c) => new THREE.Color(c));
    const base = [];
    let i = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = (c - COLS / 2) * gap;
        const z = (r - ROWS / 2) * gap - 2;
        base.push([x, z, Math.random() * Math.PI * 2]);
        mesh.setColorAt(i, palette[Math.floor(Math.random() * palette.length)]);
        i++;
      }
    }
    scene.add(mesh);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      mouse.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 700 ? 24 : 18;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    let raf;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = reduce ? 0 : clock.getElapsedTime();
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      for (let k = 0; k < base.length; k++) {
        const [x, z, ph] = base[k];
        const d = Math.hypot(x - mouse.x * 8, z + 2 - mouse.y * 5);
        const y = Math.sin(d * 0.55 - t * 1.4) * 0.45 + Math.sin(x * 0.3 + t * 0.6 + ph) * 0.12;
        dummy.position.set(x, y, z);
        dummy.rotation.set(Math.cos(d * 0.55 - t * 1.4) * 0.18, 0, Math.sin(x * 0.2 + t) * 0.08);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      scene.rotation.y = mouse.x * 0.08;
      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      geo.dispose();
      material.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className="hero-canvas" aria-hidden="true" />;
}
