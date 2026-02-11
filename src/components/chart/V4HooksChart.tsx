"use client";

import { useState } from "react";

const HOOK_BITS = [
  { bit: 13, label: "beforeInitialize", category: "Initialize" },
  { bit: 12, label: "afterInitialize", category: "Initialize" },
  { bit: 11, label: "beforeAddLiquidity", category: "Liquidity" },
  { bit: 10, label: "afterAddLiquidity", category: "Liquidity" },
  { bit: 9, label: "beforeRemoveLiquidity", category: "Liquidity" },
  { bit: 8, label: "afterRemoveLiquidity", category: "Liquidity" },
  { bit: 7, label: "beforeSwap", category: "Swap" },
  { bit: 6, label: "afterSwap", category: "Swap" },
  { bit: 5, label: "beforeDonate", category: "Donate" },
  { bit: 4, label: "afterDonate", category: "Donate" },
  { bit: 3, label: "beforeSwapReturnDelta", category: "Delta" },
  { bit: 2, label: "afterSwapReturnDelta", category: "Delta" },
  { bit: 1, label: "afterAddLiqReturnDelta", category: "Delta" },
  { bit: 0, label: "afterRemoveLiqReturnDelta", category: "Delta" },
];

const LIFECYCLE_STEPS = [
  { id: "unlock", label: "unlock()", color: "#8b5cf6", desc: "Acquire lock, begin flash accounting" },
  { id: "before", label: "beforeSwap", color: "#a78bfa", desc: "Hook can modify amounts, override LP fee" },
  { id: "swap", label: "Pool.swap()", color: "#6b4f2e", desc: "Tick-crossing loop, compute deltas" },
  { id: "after", label: "afterSwap", color: "#a78bfa", desc: "Hook can return delta, take surplus" },
  { id: "settle", label: "settle() / take()", color: "#6b9e6b", desc: "Balance debts, transfer tokens" },
  { id: "check", label: "NonzeroDeltaCount == 0", color: "#c46b5b", desc: "All debts settled or revert" },
];

export function V4HooksChart() {
  const [enabledBits, setEnabledBits] = useState<Set<number>>(
    new Set([7, 6, 3]) // beforeSwap + afterSwap + beforeSwapReturnDelta
  );

  const toggleBit = (bit: number) => {
    setEnabledBits((prev) => {
      const next = new Set(prev);
      if (next.has(bit)) next.delete(bit);
      else next.add(bit);
      return next;
    });
  };

  // Compute address from enabled bits
  const addressValue = Array.from(enabledBits).reduce((acc, bit) => acc | (1 << bit), 0);
  const addressHex = `0x${addressValue.toString(16).padStart(4, "0")}`;

  const W = 750, H = 220;
  const stepW = 100;
  const startX = 20;
  const centerY = 80;

  // Category colors
  const catColor: Record<string, string> = {
    Initialize: "#c49a38",
    Liquidity: "#5b8fa8",
    Swap: "#8b5cf6",
    Donate: "#6b9e6b",
    Delta: "#c46b5b",
  };

  return (
    <div>
      <div className="bg-cream-100 rounded-xl border border-cream-300 p-4 overflow-x-auto">
        {/* Lifecycle diagram */}
        <h4 className="text-xs font-semibold text-brown-500 uppercase tracking-wide mb-3">
          Hooks Lifecycle: Swap Execution
        </h4>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto mb-4" preserveAspectRatio="xMidYMid meet">
          <defs>
            <marker id="hookArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#a68b6b" />
            </marker>
          </defs>

          {LIFECYCLE_STEPS.map((step, i) => {
            const x = startX + i * (stepW + 18);
            const isHook = step.id === "before" || step.id === "after";
            return (
              <g key={step.id}>
                {/* Box */}
                <rect
                  x={x}
                  y={centerY - 25}
                  width={stepW}
                  height={50}
                  rx={8}
                  fill={step.color}
                  opacity={isHook ? 0.15 : 0.1}
                  stroke={step.color}
                  strokeWidth={isHook ? 2.5 : 1.5}
                />
                <text x={x + stepW / 2} y={centerY - 2} textAnchor="middle" fill={step.color} fontSize={9} fontWeight={700} fontFamily="var(--font-mono)">
                  {step.label}
                </text>
                <text x={x + stepW / 2} y={centerY + 14} textAnchor="middle" fill={step.color} fontSize={7} opacity={0.8}>
                  {step.desc}
                </text>

                {/* Arrow to next */}
                {i < LIFECYCLE_STEPS.length - 1 && (
                  <line
                    x1={x + stepW}
                    y1={centerY}
                    x2={x + stepW + 15}
                    y2={centerY}
                    stroke="#a68b6b"
                    strokeWidth={1.5}
                    markerEnd="url(#hookArrow)"
                    className="animate-dash"
                    strokeDasharray="4 3"
                  />
                )}

                {/* Hook permission indicator */}
                {isHook && (
                  <g>
                    <circle cx={x + stepW / 2} cy={centerY - 35} r={4} fill={enabledBits.has(step.id === "before" ? 7 : 6) ? "#8b5cf6" : "#e8d5b4"} />
                    <text x={x + stepW / 2 + 8} y={centerY - 32} fill="#8b5cf6" fontSize={7} fontFamily="var(--font-mono)">
                      {enabledBits.has(step.id === "before" ? 7 : 6) ? "ON" : "OFF"}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Flash accounting label */}
          <rect x={startX - 5} y={centerY + 40} width={LIFECYCLE_STEPS.length * (stepW + 18) - 14} height={25} rx={6} fill="#8b5cf6" opacity={0.06} stroke="#8b5cf6" strokeWidth={1} strokeDasharray="4 2" />
          <text x={startX + (LIFECYCLE_STEPS.length * (stepW + 18)) / 2 - 10} y={centerY + 57} textAnchor="middle" fill="#8b5cf6" fontSize={9} fontWeight={600}>
            Flash Accounting — all deltas tracked in EIP-1153 transient storage
          </text>
        </svg>

        {/* Hook permission bits toggle */}
        <h4 className="text-xs font-semibold text-brown-500 uppercase tracking-wide mb-2">
          Hook Permission Bits (toggle to explore)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-3">
          {HOOK_BITS.map((h) => (
            <button
              key={h.bit}
              onClick={() => toggleBit(h.bit)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                enabledBits.has(h.bit)
                  ? "bg-purple-500/15 text-purple-600 border border-purple-400/40"
                  : "bg-cream-200 text-brown-400 border border-cream-300"
              }`}
            >
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  enabledBits.has(h.bit) ? "bg-purple-500" : "bg-cream-300"
                }`}
              />
              <span className="truncate">{h.label}</span>
              <span className="ml-auto text-[8px] opacity-60" style={{ color: catColor[h.category] }}>
                {h.category}
              </span>
            </button>
          ))}
        </div>

        {/* Address display */}
        <div className="bg-cream-200 rounded-lg px-3 py-2 font-mono text-xs text-brown-600 overflow-x-auto">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-brown-400">Hook address suffix:</span>
            <span className="text-purple-600 font-bold">{addressHex}</span>
            <span className="text-brown-300">
              ({enabledBits.size} permission{enabledBits.size !== 1 ? "s" : ""})
            </span>
          </div>
          <div className="text-brown-300 mt-1 break-all">
            {addressValue.toString(2).padStart(14, "0")}
          </div>
        </div>
      </div>
    </div>
  );
}
