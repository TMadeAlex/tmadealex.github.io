/*
 * Paints the made-up replay chart on a 2D canvas: the modelled desk's screens
 * (DeskGL.ts) and the full-screen workstation (ReplayChart.tsx) both use it.
 * Candles in his teal only, never red and green: a candle that closed up is
 * hollow, one that closed down is filled.
 */
import type { Candle } from "@/lib/candles";
import { averageLine } from "@/lib/candles";

export interface ChartInk {
  grid: string;
  up: string;
  down: string;
  line: string;
  last: string;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The chart's candles in `box`, with a faint grid, the running average and the last candle's level. */
export function paintCandles(g: CanvasRenderingContext2D, box: Box, candles: Candle[], ink: ChartInk, scale = 1, slots = candles.length) {
  if (!candles.length) return;
  const lows = candles.map((c) => c.low);
  const highs = candles.map((c) => c.high);
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = max - min || 1;
  const pad = box.h * 0.08;
  const y = (v: number) => box.y + pad + (1 - (v - min) / span) * (box.h - pad * 2);
  const step = box.w / Math.max(slots, candles.length);
  const body = Math.max(step * 0.62, 1.5);

  g.save();
  g.strokeStyle = ink.grid;
  g.lineWidth = 1.5 * scale;
  for (let k = 0; k <= 4; k += 1) {
    const gy = box.y + (box.h * k) / 4;
    g.beginPath();
    g.moveTo(box.x, gy);
    g.lineTo(box.x + box.w, gy);
    g.stroke();
  }
  for (let k = 0; k <= 6; k += 1) {
    const gx = box.x + (box.w * k) / 6;
    g.beginPath();
    g.moveTo(gx, box.y);
    g.lineTo(gx, box.y + box.h);
    g.stroke();
  }

  /* The running average, under the candles. */
  const avg = averageLine(candles);
  g.strokeStyle = ink.line;
  g.lineWidth = 2.2 * scale;
  g.beginPath();
  avg.forEach((v, i) => {
    const x = box.x + step * i + step / 2;
    if (i === 0) g.moveTo(x, y(v));
    else g.lineTo(x, y(v));
  });
  g.stroke();

  candles.forEach((c, i) => {
    const x = box.x + step * i + step / 2;
    const up = c.close >= c.open;
    const top = y(Math.max(c.open, c.close));
    const bottom = y(Math.min(c.open, c.close));
    const h = Math.max(bottom - top, 1.5 * scale);
    g.lineWidth = 1.8 * scale;
    if (up) {
      /* Closed up: hollow. */
      g.strokeStyle = ink.up;
      g.beginPath();
      g.moveTo(x, y(c.high));
      g.lineTo(x, top);
      g.moveTo(x, top + h);
      g.lineTo(x, y(c.low));
      g.stroke();
      g.strokeRect(x - body / 2, top, body, h);
    } else {
      /* Closed down: filled. */
      g.strokeStyle = ink.down;
      g.fillStyle = ink.down;
      g.beginPath();
      g.moveTo(x, y(c.high));
      g.lineTo(x, y(c.low));
      g.stroke();
      g.fillRect(x - body / 2, top, body, h);
    }
  });

  /* The last candle's level, dashed to the right edge, with a plain marker (no figure: the price is made up). */
  const last = candles[candles.length - 1];
  const ly = y(last.close);
  const lx = box.x + step * (candles.length - 1) + step / 2 + body;
  g.setLineDash([6 * scale, 6 * scale]);
  g.strokeStyle = ink.last;
  g.lineWidth = 1.6 * scale;
  g.beginPath();
  g.moveTo(lx, ly);
  g.lineTo(box.x + box.w, ly);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = ink.last;
  g.beginPath();
  g.moveTo(box.x + box.w, ly);
  g.lineTo(box.x + box.w - 12 * scale, ly - 8 * scale);
  g.lineTo(box.x + box.w - 12 * scale, ly + 8 * scale);
  g.closePath();
  g.fill();
  g.restore();
}

/** The values the chart is laid out on, for a drawing (SVG) of the same candles. */
export function layoutCandles(candles: Candle[], w: number, h: number, slots = candles.length) {
  const lows = candles.map((c) => c.low);
  const highs = candles.map((c) => c.high);
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = max - min || 1;
  const pad = h * 0.08;
  const y = (v: number) => pad + (1 - (v - min) / span) * (h - pad * 2);
  const step = w / Math.max(slots, candles.length || 1);
  return {
    step,
    body: Math.max(step * 0.62, 1.5),
    candles: candles.map((c, i) => ({
      x: step * i + step / 2,
      high: y(c.high),
      low: y(c.low),
      top: y(Math.max(c.open, c.close)),
      bottom: y(Math.min(c.open, c.close)),
      up: c.close >= c.open,
    })),
    average: averageLine(candles)
      .map((v, i) => `${i === 0 ? "M" : "L"}${(step * i + step / 2).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(" "),
    last: candles.length ? y(candles[candles.length - 1].close) : h / 2,
  };
}

/** A colour the page has in CSS (a custom property, any form the browser knows), as a value a canvas can use. */
export function cssColor(host: Element, name: string): string {
  const probe = document.createElement("span");
  probe.style.display = "none";
  probe.style.color = `var(${name})`;
  host.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  const scratch = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!scratch) return value;
  scratch.fillStyle = "#000";
  scratch.fillStyle = value;
  scratch.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = scratch.getImageData(0, 0, 1, 1).data;
  return `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
}
