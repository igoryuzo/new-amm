import type { Point } from "./amm-math";

export interface ViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ScaleConfig {
  viewBox: ViewBox;
  padding: Padding;
  domainX: [number, number];
  domainY: [number, number];
}

const DEFAULT_CONFIG: ScaleConfig = {
  viewBox: { x: 0, y: 0, width: 600, height: 500 },
  padding: { top: 30, right: 30, bottom: 50, left: 60 },
  domainX: [0, 200],
  domainY: [0, 200],
};

/** Map data x to SVG x */
export function scaleX(value: number, config = DEFAULT_CONFIG): number {
  const { viewBox, padding, domainX } = config;
  const plotWidth = viewBox.width - padding.left - padding.right;
  return (
    padding.left +
    ((value - domainX[0]) / (domainX[1] - domainX[0])) * plotWidth
  );
}

/** Map data y to SVG y (inverted) */
export function scaleY(value: number, config = DEFAULT_CONFIG): number {
  const { viewBox, padding, domainY } = config;
  const plotHeight = viewBox.height - padding.top - padding.bottom;
  return (
    viewBox.height -
    padding.bottom -
    ((value - domainY[0]) / (domainY[1] - domainY[0])) * plotHeight
  );
}

/** Map SVG x back to data x */
export function inverseScaleX(svgX: number, config = DEFAULT_CONFIG): number {
  const { viewBox, padding, domainX } = config;
  const plotWidth = viewBox.width - padding.left - padding.right;
  return domainX[0] + ((svgX - padding.left) / plotWidth) * (domainX[1] - domainX[0]);
}

/** Map SVG y back to data y */
export function inverseScaleY(svgY: number, config = DEFAULT_CONFIG): number {
  const { viewBox, padding, domainY } = config;
  const plotHeight = viewBox.height - padding.top - padding.bottom;
  return (
    domainY[0] +
    ((viewBox.height - padding.bottom - svgY) / plotHeight) *
      (domainY[1] - domainY[0])
  );
}

/** Convert data points to SVG path d string */
export function pointsToPath(points: Point[], config = DEFAULT_CONFIG): string {
  if (points.length === 0) return "";

  const filtered = points.filter(
    (p) =>
      p.x >= config.domainX[0] &&
      p.x <= config.domainX[1] &&
      p.y >= config.domainY[0] &&
      p.y <= config.domainY[1]
  );

  if (filtered.length === 0) return "";

  return filtered
    .map((p, i) => {
      const sx = scaleX(p.x, config);
      const sy = scaleY(p.y, config);
      return `${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
    })
    .join(" ");
}

/** Generate axis tick values */
export function generateTicks(min: number, max: number, count: number = 5): number[] {
  const step = (max - min) / count;
  return Array.from({ length: count + 1 }, (_, i) => min + i * step);
}

export { DEFAULT_CONFIG };
