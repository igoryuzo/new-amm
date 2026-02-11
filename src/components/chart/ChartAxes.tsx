"use client";

import {
  DEFAULT_CONFIG,
  scaleX,
  scaleY,
  generateTicks,
} from "@/lib/chart-utils";

export function ChartAxes() {
  const c = DEFAULT_CONFIG;
  const plotLeft = c.padding.left;
  const plotRight = c.viewBox.width - c.padding.right;
  const plotTop = c.padding.top;
  const plotBottom = c.viewBox.height - c.padding.bottom;

  const xTicks = generateTicks(c.domainX[0], c.domainX[1], 5).slice(1);
  const yTicks = generateTicks(c.domainY[0], c.domainY[1], 5).slice(1);

  return (
    <g className="chart-axes">
      {/* X axis */}
      <line
        x1={plotLeft}
        y1={plotBottom}
        x2={plotRight}
        y2={plotBottom}
        stroke="#a68b6b"
        strokeWidth={1.5}
      />
      {/* Y axis */}
      <line
        x1={plotLeft}
        y1={plotTop}
        x2={plotLeft}
        y2={plotBottom}
        stroke="#a68b6b"
        strokeWidth={1.5}
      />

      {/* X ticks */}
      {xTicks.map((v) => {
        const sx = scaleX(v);
        return (
          <g key={`xt-${v}`}>
            <line
              x1={sx}
              y1={plotBottom}
              x2={sx}
              y2={plotBottom + 6}
              stroke="#a68b6b"
              strokeWidth={1}
            />
            <text
              x={sx}
              y={plotBottom + 20}
              textAnchor="middle"
              fill="#8b6f47"
              fontSize={11}
              fontFamily="var(--font-mono)"
            >
              {v}
            </text>
          </g>
        );
      })}

      {/* Y ticks */}
      {yTicks.map((v) => {
        const sy = scaleY(v);
        return (
          <g key={`yt-${v}`}>
            <line
              x1={plotLeft - 6}
              y1={sy}
              x2={plotLeft}
              y2={sy}
              stroke="#a68b6b"
              strokeWidth={1}
            />
            <text
              x={plotLeft - 10}
              y={sy + 4}
              textAnchor="end"
              fill="#8b6f47"
              fontSize={11}
              fontFamily="var(--font-mono)"
            >
              {v}
            </text>
          </g>
        );
      })}

      {/* Grid lines */}
      {xTicks.map((v) => (
        <line
          key={`xg-${v}`}
          x1={scaleX(v)}
          y1={plotTop}
          x2={scaleX(v)}
          y2={plotBottom}
          stroke="#e8d5b4"
          strokeWidth={0.5}
          strokeDasharray="4 4"
        />
      ))}
      {yTicks.map((v) => (
        <line
          key={`yg-${v}`}
          x1={plotLeft}
          y1={scaleY(v)}
          x2={plotRight}
          y2={scaleY(v)}
          stroke="#e8d5b4"
          strokeWidth={0.5}
          strokeDasharray="4 4"
        />
      ))}

      {/* Axis labels */}
      <text
        x={(plotLeft + plotRight) / 2}
        y={plotBottom + 42}
        textAnchor="middle"
        fill="#6b4f2e"
        fontSize={13}
        fontWeight={600}
      >
        Token X Reserve
      </text>
      <text
        x={plotLeft - 44}
        y={(plotTop + plotBottom) / 2}
        textAnchor="middle"
        fill="#6b4f2e"
        fontSize={13}
        fontWeight={600}
        transform={`rotate(-90, ${plotLeft - 44}, ${(plotTop + plotBottom) / 2})`}
      >
        Token Y Reserve
      </text>
    </g>
  );
}
