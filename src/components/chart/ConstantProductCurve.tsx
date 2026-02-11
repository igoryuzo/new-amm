"use client";

import { generateCurvePoints } from "@/lib/amm-math";
import { DEFAULT_CONFIG, pointsToPath } from "@/lib/chart-utils";

interface Props {
  k: number;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  dashed?: boolean;
}

export function ConstantProductCurve({
  k,
  stroke = "#6b4f2e",
  strokeWidth = 2.5,
  opacity = 1,
  dashed = false,
}: Props) {
  const c = DEFAULT_CONFIG;
  const points = generateCurvePoints(k, 0.5, c.domainX[1], 300);
  const d = pointsToPath(points);

  if (!d) return null;

  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      opacity={opacity}
      strokeDasharray={dashed ? "6 4" : undefined}
      strokeLinecap="round"
    />
  );
}
