"use client";

import { useEffect, useRef } from "react";
import { windowOf } from "@/lib/replay";
import type { ReplayState } from "@/lib/replay";
import { cssColor, paintCandles } from "@/lib/replay-draw";

/**
 * The replay, large, in the full-screen workstation: the same made-up candles as
 * the desk's screens, painted on a canvas the size of its box. Hollow candles
 * closed up, filled ones closed down, all in his teal. A picture only: the
 * controls under it (ReplayBar.tsx) say where it stands.
 */
export default function ReplayChart({ state, madeUp }: { state: ReplayState; madeUp: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });

  const paint = () => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const { w, h, dpr } = size.current;
    if (!w || !h) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    paintCandles(
      g,
      { x: 8, y: 8, w: w - 16, h: h - 16 },
      windowOf(state),
      {
        grid: cssColor(canvas, "--replay-grid"),
        up: cssColor(canvas, "--replay-up"),
        down: cssColor(canvas, "--replay-down"),
        line: cssColor(canvas, "--replay-line"),
        last: cssColor(canvas, "--replay-up"),
      },
      Math.max(0.8, w / 900),
      60,
    );
  };
  const paintRef = useRef(paint);
  useEffect(() => {
    paintRef.current = paint;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      size.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      paintRef.current();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    paintRef.current();
  }, [state]);

  return (
    <div className="replay-chart">
      <canvas ref={canvasRef} className="replay-canvas" aria-hidden="true" />
      <span className="replay-tag">{madeUp}</span>
    </div>
  );
}
