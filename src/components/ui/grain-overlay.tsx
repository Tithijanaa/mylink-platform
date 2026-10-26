"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Procedural Risograph Paper Dust / Grain Overlay
 * Generates the identical tactile monochromatic speckle texture
 * seen in the Pushpin Tear Footer and riso art prints.
 */
export function GrainOverlay({
  opacity = 0.18,
  blendMode = "overlay",
  className = "",
}: {
  opacity?: number;
  blendMode?: "overlay" | "multiply" | "soft-light" | "screen";
  className?: string;
}) {
  const [grainUrl, setGrainUrl] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Generate 160x160 noise tile once
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(160, 160);
    // Mulberry32 deterministic PRNG
    let a = 911 >>> 0;
    const rng = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    for (let i = 0; i < img.data.length; i += 4) {
      const v = rng() < 0.5 ? 0 : 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      // High-density subtle paper dust
      img.data[i + 3] = Math.floor(rng() * 52);
    }

    ctx.putImageData(img, 0, 0);
    setGrainUrl(c.toDataURL());
  }, []);

  return (
    <div
      className={`absolute inset-0 pointer-events-none rounded-[inherit] z-0 ${className}`}
      style={{
        backgroundImage: grainUrl ? `url(${grainUrl})` : undefined,
        backgroundRepeat: "repeat",
        opacity,
        mixBlendMode: blendMode,
      }}
      aria-hidden="true"
    />
  );
}
