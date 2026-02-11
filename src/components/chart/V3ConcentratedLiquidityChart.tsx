"use client";

import { useState } from "react";

const FEE_TIERS = [
  { label: "0.05%", bps: 500, tickSpacing: 10, range: 15 },
  { label: "0.30%", bps: 3000, tickSpacing: 60, range: 30 },
  { label: "1.00%", bps: 10000, tickSpacing: 200, range: 50 },
];

export function V3ConcentratedLiquidityChart() {
  const [feeTier, setFeeTier] = useState(1);
  const tier = FEE_TIERS[feeTier];

  // Chart dimensions
  const W = 600, H = 400;
  const pad = { top: 30, right: 30, bottom: 50, left: 60 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  // Generate x·y=k reference curve (dimmed)
  const k = 10000;
  const curvePoints: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const x = 5 + (i / 200) * 195;
    const y = k / x;
    if (y > 200) continue;
    const sx = pad.left + ((x / 200) * plotW);
    const sy = pad.top + plotH - ((y / 200) * plotH);
    curvePoints.push(`${curvePoints.length === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }

  // Active range
  const currentTick = 100;
  const rangeLow = currentTick - tier.range;
  const rangeHigh = currentTick + tier.range;

  // Concentrated curve within range
  const concPoints: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = rangeLow + (i / 100) * (rangeHigh - rangeLow);
    const y = k / x;
    if (y > 200 || y < 0) continue;
    const sx = pad.left + ((x / 200) * plotW);
    const sy = pad.top + plotH - ((y / 200) * plotH);
    concPoints.push(`${concPoints.length === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }

  // Tick lines
  const tickLowX = pad.left + (rangeLow / 200) * plotW;
  const tickHighX = pad.left + (rangeHigh / 200) * plotW;
  const currentX = pad.left + (currentTick / 200) * plotW;
  const currentY = pad.top + plotH - ((k / currentTick) / 200) * plotH;

  // Liquidity bar chart (simplified)
  const barCount = 12;
  const barWidth = (tickHighX - tickLowX) / barCount;

  return (
    <div>
      {/* Fee tier selector */}
      <div className="flex gap-2 mb-4">
        <span className="text-xs font-semibold text-brown-500 self-center">Fee Tier:</span>
        {FEE_TIERS.map((t, i) => (
          <button
            key={t.bps}
            onClick={() => setFeeTier(i)}
            className={`px-3 py-1 text-xs font-mono rounded-lg transition-colors ${
              i === feeTier
                ? "bg-accent-blue text-cream-50"
                : "bg-cream-200 text-brown-400 hover:bg-cream-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-cream-100 rounded-xl border border-cream-300 p-4 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
          {/* Grid */}
          {[0, 50, 100, 150, 200].map((v) => {
            const x = pad.left + (v / 200) * plotW;
            const y = pad.top + plotH - (v / 200) * plotH;
            return (
              <g key={v}>
                <line x1={x} y1={pad.top} x2={x} y2={pad.top + plotH} stroke="#e8d5b4" strokeWidth={0.5} />
                <line x1={pad.left} y1={y} x2={pad.left + plotW} y2={y} stroke="#e8d5b4" strokeWidth={0.5} />
                <text x={x} y={pad.top + plotH + 16} textAnchor="middle" fill="#a68b6b" fontSize={9} fontFamily="var(--font-mono)">{v}</text>
                <text x={pad.left - 8} y={y + 3} textAnchor="end" fill="#a68b6b" fontSize={9} fontFamily="var(--font-mono)">{v}</text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#a68b6b" strokeWidth={1.5} />
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#a68b6b" strokeWidth={1.5} />
          <text x={pad.left + plotW / 2} y={H - 5} textAnchor="middle" fill="#6b4f2e" fontSize={11} fontWeight={600}>Token X Reserve</text>
          <text x={14} y={pad.top + plotH / 2} textAnchor="middle" fill="#6b4f2e" fontSize={11} fontWeight={600} transform={`rotate(-90, 14, ${pad.top + plotH / 2})`}>Token Y Reserve</text>

          {/* Full x·y=k curve (dimmed) */}
          <path d={curvePoints.join(" ")} fill="none" stroke="#a68b6b" strokeWidth={1.5} opacity={0.25} strokeDasharray="4 3" />
          <text x={pad.left + (30 / 200) * plotW - 5} y={pad.top + plotH - ((k / 30) / 200) * plotH - 8} fill="#a68b6b" fontSize={9} opacity={0.5} fontStyle="italic">x·y=k (V2 full range)</text>

          {/* Active range highlight */}
          <rect
            x={tickLowX}
            y={pad.top}
            width={tickHighX - tickLowX}
            height={plotH}
            fill="#5b8fa8"
            opacity={0.08}
          />

          {/* Liquidity bars */}
          {Array.from({ length: barCount }).map((_, i) => {
            const center = i - barCount / 2;
            const height = Math.max(10, plotH * 0.5 * Math.exp(-((center * center) / (barCount * 1.5))));
            return (
              <rect
                key={i}
                x={tickLowX + i * barWidth + 1}
                y={pad.top + plotH - height}
                width={barWidth - 2}
                height={height}
                fill="#5b8fa8"
                opacity={0.3}
                rx={2}
              />
            );
          })}

          {/* Concentrated curve (bright) */}
          <path d={concPoints.join(" ")} fill="none" stroke="#5b8fa8" strokeWidth={3} />

          {/* Tick boundary lines */}
          <line x1={tickLowX} y1={pad.top} x2={tickLowX} y2={pad.top + plotH} stroke="#5b8fa8" strokeWidth={1.5} strokeDasharray="4 2" />
          <line x1={tickHighX} y1={pad.top} x2={tickHighX} y2={pad.top + plotH} stroke="#5b8fa8" strokeWidth={1.5} strokeDasharray="4 2" />

          {/* Labels */}
          <text x={tickLowX} y={pad.top - 5} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)" fontWeight={600}>tickLower</text>
          <text x={tickHighX} y={pad.top - 5} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)" fontWeight={600}>tickUpper</text>

          {/* Current price point */}
          <circle cx={currentX} cy={currentY} r={6} fill="#5b8fa8" stroke="#3a6b80" strokeWidth={2} />
          <text x={currentX + 12} y={currentY - 8} fill="#5b8fa8" fontSize={10} fontWeight={600} fontFamily="var(--font-mono)">Current Price</text>

          {/* Range label */}
          <g transform={`translate(${tickLowX + (tickHighX - tickLowX) / 2}, ${pad.top + plotH + 35})`}>
            <text textAnchor="middle" fill="#5b8fa8" fontSize={10} fontWeight={600}>
              Active Tick Range ({tier.label} fee tier, tickSpacing={tier.tickSpacing})
            </text>
          </g>
        </svg>

        <div className="mt-3 px-2 flex gap-4 text-xs text-brown-400">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-0.5 bg-brown-300 opacity-50" style={{ borderTop: "1px dashed" }} />
            <span>V2 full-range curve (x·y=k)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-1 bg-accent-blue rounded" />
            <span>V3 concentrated liquidity</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 bg-accent-blue/20 rounded-sm" />
            <span>Active liquidity</span>
          </div>
        </div>
      </div>
    </div>
  );
}
