"use client";

import { generateCurvePoints } from "@/lib/amm-math";
import { DEFAULT_CONFIG, scaleX, scaleY, pointsToPath } from "@/lib/chart-utils";

interface Props {
  originalK: number;
  newK: number;
  tradeX: number;
  tradeY: number;
  newY: number;
  visible: boolean;
}

export function FeeVisualization({
  originalK,
  newK,
  tradeX,
  tradeY,
  newY,
  visible,
}: Props) {
  if (!visible || Math.abs(newK - originalK) < 1) return null;

  const c = DEFAULT_CONFIG;

  // Fill area between old and new curve near trade point
  const feeAmount = Math.abs(newY - tradeY);
  const sx = scaleX(tradeX);
  const syOld = scaleY(tradeY);
  const syNew = scaleY(newY);

  return (
    <g>
      {/* Fee region indicator */}
      <rect
        x={sx - 12}
        y={Math.min(syOld, syNew)}
        width={24}
        height={Math.abs(syNew - syOld)}
        fill="#6b9e6b"
        opacity={0.25}
        rx={3}
      />
      <text
        x={sx + 18}
        y={(syOld + syNew) / 2 + 3}
        fill="#6b9e6b"
        fontSize={9}
        fontFamily="var(--font-mono)"
        fontWeight={600}
      >
        fee: {feeAmount.toFixed(2)}
      </text>

      {/* Shifted curve (new k) */}
      <ConstantProductCurveShifted k={newK} />
    </g>
  );
}

function ConstantProductCurveShifted({ k }: { k: number }) {
  const c = DEFAULT_CONFIG;
  const points = generateCurvePoints(k, 0.5, c.domainX[1], 300);
  const d = pointsToPath(points);

  if (!d) return null;

  return (
    <path
      d={d}
      fill="none"
      stroke="#6b9e6b"
      strokeWidth={1.5}
      opacity={0.5}
      strokeDasharray="4 3"
      strokeLinecap="round"
    />
  );
}
