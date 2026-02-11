"use client";

import { useCallback, useRef, useState, useMemo } from "react";
import { useDrag } from "@/hooks/useDrag";
import {
  getAmountOut,
  spotPrice,
  priceImpact,
  newKAfterTrade,
  generateCurvePoints,
} from "@/lib/amm-math";
import {
  DEFAULT_CONFIG,
  scaleX,
  scaleY,
  inverseScaleX,
  pointsToPath,
} from "@/lib/chart-utils";
import { ChartAxes } from "./ChartAxes";
import { ConstantProductCurve } from "./ConstantProductCurve";
import { DraggablePoint } from "./DraggablePoint";
import { ProjectionLines } from "./ProjectionLines";
import { FeeVisualization } from "./FeeVisualization";
import { VersionSelector } from "@/components/VersionSelector";
import { useVersion } from "@/hooks/useVersion";
import { V3ConcentratedLiquidityChart } from "./V3ConcentratedLiquidityChart";
import { V4HooksChart } from "./V4HooksChart";

const INITIAL_K = 10000;
const INITIAL_X = 100;

export function AmmChart() {
  const [version, setVersion] = useVersion();

  if (version === "v3") {
    return (
      <div className="w-full">
        <VersionSelector value={version} onChange={setVersion} />
        <V3ConcentratedLiquidityChart />
      </div>
    );
  }

  if (version === "v4") {
    return (
      <div className="w-full">
        <VersionSelector value={version} onChange={setVersion} />
        <V4HooksChart />
      </div>
    );
  }

  return <V2AmmChart version={version} setVersion={setVersion} />;
}

function V2AmmChart({ version, setVersion }: { version: "v2" | "v3" | "v4"; setVersion: (v: "v2" | "v3" | "v4") => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [k, setK] = useState(INITIAL_K);
  const [startX, setStartX] = useState(INITIAL_X);
  const [tradeX, setTradeX] = useState<number | null>(null);

  const startY = k / startX;

  const c = DEFAULT_CONFIG;
  const xMin = 5;
  const xMax = c.domainX[1] - 5;

  const handleDrag = useCallback(
    (svgPtX: number) => {
      const dataX = inverseScaleX(svgPtX);
      const clamped = Math.max(xMin, Math.min(xMax, dataX));
      // Snap to curve
      const onCurveY = k / clamped;
      if (onCurveY > 0 && onCurveY <= c.domainY[1]) {
        setTradeX(clamped);
      }
    },
    [k, xMin, xMax, c.domainY]
  );

  const { isDragging, handlers } = useDrag({
    onDrag: (svgX) => handleDrag(svgX),
    svgRef,
  });

  // Trade calculations
  const trade = useMemo(() => {
    if (tradeX === null || Math.abs(tradeX - startX) < 0.5)
      return null;

    const dx = Math.abs(tradeX - startX);
    const tradeY = k / tradeX;
    const amountOut = getAmountOut(dx, startX, startY);
    const impact = priceImpact(dx, startX, startY);
    const newK = newKAfterTrade(startX, startY, dx);
    const newY = (startY * startX + dx * startY - amountOut * startX) / (startX + dx);

    return {
      tradeX,
      tradeY,
      amountOut,
      priceImpact: impact,
      newK,
      newY: startY - amountOut,
      dx,
    };
  }, [tradeX, startX, startY, k]);

  const spot = spotPrice(startX, startY);

  return (
    <div className="w-full">
      <VersionSelector value={version} onChange={setVersion} />
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Chart */}
        <div className="flex-1 min-w-0">
          <svg
            ref={svgRef}
            viewBox={`${c.viewBox.x} ${c.viewBox.y} ${c.viewBox.width} ${c.viewBox.height}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto bg-cream-100 rounded-xl border border-cream-300"
            style={{ touchAction: "none" }}
          >
            <defs>
              <marker
                id="arrowGold"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth={6}
                markerHeight={6}
                orient="auto"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#c49a38" />
              </marker>
              <marker
                id="arrowRed"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth={6}
                markerHeight={6}
                orient="auto"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#c46b5b" />
              </marker>
            </defs>

            <ChartAxes />

            {/* Main curve */}
            <ConstantProductCurve k={k} />

            {/* Fee shifted curve */}
            {trade && (
              <FeeVisualization
                originalK={k}
                newK={trade.newK}
                tradeX={trade.tradeX}
                tradeY={trade.tradeY}
                newY={trade.newY}
                visible={true}
              />
            )}

            {/* Projection lines */}
            <ProjectionLines
              startX={startX}
              startY={startY}
              tradeX={trade?.tradeX ?? startX}
              tradeY={trade?.tradeY ?? startY}
              showTrade={trade !== null}
            />

            {/* Trade point (draggable) */}
            {trade && (
              <DraggablePoint
                x={trade.tradeX}
                y={trade.tradeY}
                isDragging={isDragging}
                handlers={handlers}
              />
            )}

            {/* Starting point */}
            <circle
              cx={scaleX(startX)}
              cy={scaleY(startY)}
              r={6}
              fill="#6b4f2e"
              stroke="#4a3520"
              strokeWidth={2}
            />

            {/* Label for start */}
            <text
              x={scaleX(startX) + 12}
              y={scaleY(startY) - 10}
              fill="#6b4f2e"
              fontSize={11}
              fontFamily="var(--font-mono)"
              fontWeight={600}
            >
              ({startX.toFixed(0)}, {startY.toFixed(0)})
            </text>

            {/* x·y=k label on curve */}
            <text
              x={scaleX(30)}
              y={scaleY(k / 30) - 10}
              fill="#6b4f2e"
              fontSize={13}
              fontStyle="italic"
              fontWeight={600}
            >
              x · y = {k.toLocaleString()}
            </text>

            {/* Drag hint area (invisible, covers curve region) */}
            {!trade && (
              <rect
                x={c.padding.left}
                y={c.padding.top}
                width={c.viewBox.width - c.padding.left - c.padding.right}
                height={c.viewBox.height - c.padding.top - c.padding.bottom}
                fill="transparent"
                style={{ cursor: "crosshair" }}
                {...handlers}
              />
            )}

            {/* If trade active, full SVG captures drag events */}
            {trade && !isDragging && (
              <rect
                x={c.padding.left}
                y={c.padding.top}
                width={c.viewBox.width - c.padding.left - c.padding.right}
                height={c.viewBox.height - c.padding.top - c.padding.bottom}
                fill="transparent"
                style={{ cursor: "crosshair" }}
                {...handlers}
              />
            )}
          </svg>

          {/* Hint */}
          <p className="text-center text-brown-300 text-sm mt-2 font-mono">
            {isDragging
              ? "Drag to simulate a trade along the curve"
              : "Click or drag anywhere on the chart to simulate a swap"}
          </p>
        </div>

        {/* Side panel */}
        <div className="lg:w-64 space-y-4">
          {/* K slider */}
          <div className="bg-cream-100 rounded-xl border border-cream-300 p-4">
            <label className="block text-sm font-semibold text-brown-600 mb-2">
              Liquidity (k)
            </label>
            <input
              type="range"
              min={1000}
              max={40000}
              step={500}
              value={k}
              onChange={(e) => {
                const newK = Number(e.target.value);
                setK(newK);
                setTradeX(null);
              }}
              className="w-full accent-gold-500"
            />
            <div className="flex justify-between text-xs text-brown-400 font-mono mt-1">
              <span>1,000</span>
              <span className="font-semibold text-brown-600">
                {k.toLocaleString()}
              </span>
              <span>40,000</span>
            </div>
          </div>

          {/* Pool state */}
          <div className="bg-cream-100 rounded-xl border border-cream-300 p-4">
            <h3 className="text-sm font-semibold text-brown-600 mb-3">
              Pool State
            </h3>
            <div className="space-y-2 font-mono text-xs">
              <Row label="Reserve X" value={startX.toFixed(2)} />
              <Row label="Reserve Y" value={startY.toFixed(2)} />
              <Row label="Spot Price" value={`${spot.toFixed(4)} Y/X`} />
              <Row label="k" value={k.toLocaleString()} />
            </div>
          </div>

          {/* Trade result */}
          {trade && (
            <div className="bg-cream-100 rounded-xl border border-gold-400/40 p-4">
              <h3 className="text-sm font-semibold text-gold-600 mb-3">
                Trade Simulation
              </h3>
              <div className="space-y-2 font-mono text-xs">
                <Row
                  label="Input (Δx)"
                  value={`${trade.dx.toFixed(2)} X`}
                  color="text-gold-600"
                />
                <Row
                  label="Output (Δy)"
                  value={`${trade.amountOut.toFixed(2)} Y`}
                  color="text-accent-red"
                />
                <Row
                  label="Eff. Price"
                  value={`${(trade.amountOut / trade.dx).toFixed(4)} Y/X`}
                />
                <Row
                  label="Price Impact"
                  value={`${trade.priceImpact.toFixed(2)}%`}
                  color={
                    trade.priceImpact > 5
                      ? "text-accent-red"
                      : "text-accent-green"
                  }
                />
                <Row
                  label="New k"
                  value={trade.newK.toFixed(0)}
                  color="text-accent-green"
                />
              </div>
              <p className="text-[10px] text-brown-300 mt-3 leading-relaxed">
                Fee (0.3%) increases k from {k.toLocaleString()} to{" "}
                {trade.newK.toFixed(0)} — this is how LPs earn yield.
              </p>
            </div>
          )}

          {/* Reset */}
          <button
            onClick={() => {
              setK(INITIAL_K);
              setTradeX(null);
              setStartX(INITIAL_X);
            }}
            className="w-full py-2 px-4 bg-brown-500 text-cream-50 rounded-lg text-sm font-medium hover:bg-brown-600 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex justify-between">
      <span className="text-brown-400">{label}</span>
      <span className={color ?? "text-brown-700"}>{value}</span>
    </div>
  );
}
