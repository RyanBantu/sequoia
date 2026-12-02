import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { drawTile } from "../lib/tileTexture";

const PortScene = dynamic(() => import("./three/PortScene"), { ssr: false });

export const EXPORT_VIDEO = "/video/exports-hero.mp4";

// Looping container-port footage. If the video file is missing,
// falls back to the animated 3D port (or nothing, when fallback3d is false).
export function ExportVideo({ fallback3d = true, className = "" }) {
  const [state, setState] = useState("loading");
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // the video may load or fail before React hydrates and attaches handlers
    if (v.readyState >= 2) setState("ok");
    else if (v.error || v.networkState === 3) setState("failed");
  }, []);

  return (
    <div className={`export-video ${className}`}>
      {state !== "failed" && (
        <video
          ref={ref}
          src={EXPORT_VIDEO}
          poster="/video/exports-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setState("ok")}
          onError={() => setState("failed")}
          className={state === "ok" ? "is-ready" : ""}
        />
      )}
      {state === "failed" && fallback3d && <PortScene />}
    </div>
  );
}

export function TileSwatch({ tile, size = 120, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = c.height = size * dpr;
    drawTile(c.getContext("2d"), tile, size * dpr, 7, false);
  }, [tile, size]);
  return <canvas ref={ref} className={`swatch-canvas ${className}`} aria-hidden="true" />;
}
