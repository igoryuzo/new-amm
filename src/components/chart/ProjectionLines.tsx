"use client";

import { DEFAULT_CONFIG, scaleX, scaleY } from "@/lib/chart-utils";

interface Props {
  startX: number;
  startY: number;
  tradeX: number;
  tradeY: number;
  showTrade: boolean;
}

export function ProjectionLines({
  startX,
  startY,
  tradeX,
  tradeY,
  showTrade,
}: Props) {
  const c = DEFAULT_CONFIG;
  const plotBottom = c.viewBox.height - c.padding.bottom;
  const plotLeft = c.padding.left;

  const sx1 = scaleX(startX);
  const sy1 = scaleY(startY);

  return (
    <g>
      {/* Current point projections */}
      <line
        x1={sx1}
        y1={sy1}
        x2={sx1}
        y2={plotBottom}
        stroke="#a68b6b"
        strokeWidth={1}
        strokeDasharray="3 3"
        opacity={0.6}
      />
      <line
        x1={sx1}
        y1={sy1}
        x2={plotLeft}
        y2={sy1}
        stroke="#a68b6b"
        strokeWidth={1}
        strokeDasharray="3 3"
        opacity={0.6}
      />

      {/* Trade point projections */}
      {showTrade && (
        <>
          <line
            x1={scaleX(tradeX)}
            y1={scaleY(tradeY)}
            x2={scaleX(tradeX)}
            y2={plotBottom}
            stroke="#c49a38"
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.7}
          />
          <line
            x1={scaleX(tradeX)}
            y1={scaleY(tradeY)}
            x2={plotLeft}
            y2={scaleY(tradeY)}
            stroke="#c49a38"
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.7}
          />

          {/* dx arrow */}
          <line
            x1={sx1}
            y1={plotBottom - 5}
            x2={scaleX(tradeX)}
            y2={plotBottom - 5}
            stroke="#c49a38"
            strokeWidth={2}
            markerEnd="url(#arrowGold)"
          />
          <text
            x={(sx1 + scaleX(tradeX)) / 2}
            y={plotBottom - 12}
            textAnchor="middle"
            fill="#c49a38"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fontWeight={600}
          >
            Δx = {(tradeX - startX).toFixed(1)}
          </text>

          {/* dy arrow */}
          <line
            x1={plotLeft + 5}
            y1={sy1}
            x2={plotLeft + 5}
            y2={scaleY(tradeY)}
            stroke="#c46b5b"
            strokeWidth={2}
            markerEnd="url(#arrowRed)"
          />
          <text
            x={plotLeft + 14}
            y={(sy1 + scaleY(tradeY)) / 2 + 3}
            textAnchor="start"
            fill="#c46b5b"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fontWeight={600}
          >
            Δy = {(startY - tradeY).toFixed(1)}
          </text>

          {/* Trade result point */}
          <circle
            cx={scaleX(tradeX)}
            cy={scaleY(tradeY)}
            r={5}
            fill="#c46b5b"
            stroke="#4a3520"
            strokeWidth={1.5}
          />
        </>
      )}
    </g>
  );
}
