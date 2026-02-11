"use client";

import { ContractCard } from "./ContractCard";
import { CorePeripheryDiagram } from "./CorePeripheryDiagram";

const contracts = [
  {
    title: "Factory",
    layer: "Core" as const,
    responsibilities: [
      "Deploys new Pair contracts via CREATE2 (deterministic addresses)",
      "Maintains registry of all token pairs",
      "Sets protocol fee recipient (feeTo)",
    ],
    keyFunctions: ["createPair()", "getPair()", "setFeeTo()"],
    insight:
      "Factory uses CREATE2 so pair addresses are computable off-chain from token addresses alone — no registry lookup needed. This is why tokens can be sorted to create canonical pairs.",
  },
  {
    title: "Pair / Pool",
    layer: "Core" as const,
    responsibilities: [
      "Holds token reserves and implements x·y=k invariant",
      "Executes swaps with optimistic transfer pattern",
      "Mints/burns LP tokens proportional to liquidity share",
      "Maintains cumulative price oracles (TWAP)",
    ],
    keyFunctions: ["swap()", "mint()", "burn()", "sync()", "skim()"],
    insight:
      "The optimistic transfer pattern: Pair receives tokens first, then checks invariant. This saves gas by avoiding approve+transferFrom. The caller sends tokens, then calls swap() — if k doesn't hold, the entire transaction reverts.",
  },
  {
    title: "Router",
    layer: "Periphery" as const,
    responsibilities: [
      "User-facing entry point with safety checks (deadlines, slippage)",
      "Handles multi-hop swaps through intermediate pairs",
      "Wraps/unwraps ETH via WETH",
      "Calculates optimal amounts for adding liquidity",
    ],
    keyFunctions: [
      "swapExactTokensForTokens()",
      "addLiquidity()",
      "removeLiquidity()",
      "getAmountsOut()",
    ],
    insight:
      "Router is stateless and replaceable — it never holds funds. This is the Core/Periphery pattern: immutable Core contracts hold state, while Periphery can be upgraded without migrating liquidity.",
  },
];

const tradeoffs = [
  {
    dimension: "Gas Efficiency",
    core: "Optimistic transfers save ~30% gas vs approve pattern",
    periphery: "Extra hop adds overhead but enables safety checks",
  },
  {
    dimension: "Immutability",
    core: "Factory + Pair contracts cannot be upgraded after deploy",
    periphery: "Router can be replaced; old versions still work",
  },
  {
    dimension: "Security Surface",
    core: "Minimal attack surface — only holds reserves",
    periphery: "More complex but cannot steal funds (stateless)",
  },
  {
    dimension: "Composability",
    core: "Any contract can call Pair.swap() directly",
    periphery: "Router handles common patterns; power users bypass it",
  },
];

export function ArchitectureSection() {
  return (
    <section>
      <h2 className="text-2xl font-bold text-brown-700 mb-2">
        Uniswap V2 Architecture
      </h2>
      <p className="text-brown-400 mb-8 max-w-2xl">
        The Core/Periphery split is the key architectural insight: immutable
        Core contracts own state, while replaceable Periphery contracts provide
        UX.
      </p>

      {/* Contract Cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {contracts.map((c) => (
          <ContractCard key={c.title} {...c} />
        ))}
      </div>

      {/* Core vs Periphery Diagram */}
      <CorePeripheryDiagram />

      {/* Tradeoffs Grid */}
      <div className="mt-10">
        <h3 className="text-lg font-bold text-brown-700 mb-4">
          Design Tradeoffs
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-cream-300">
                <th className="text-left py-2 px-3 text-brown-500 font-semibold">
                  Dimension
                </th>
                <th className="text-left py-2 px-3 text-brown-500 font-semibold">
                  <span className="inline-block bg-brown-500 text-cream-50 text-[10px] px-1.5 py-0.5 rounded-full mr-1">
                    Core
                  </span>
                </th>
                <th className="text-left py-2 px-3 text-brown-500 font-semibold">
                  <span className="inline-block bg-gold-500 text-cream-50 text-[10px] px-1.5 py-0.5 rounded-full mr-1">
                    Periphery
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tradeoffs.map((t) => (
                <tr
                  key={t.dimension}
                  className="border-b border-cream-200"
                >
                  <td className="py-3 px-3 font-medium text-brown-600">
                    {t.dimension}
                  </td>
                  <td className="py-3 px-3 text-brown-500">{t.core}</td>
                  <td className="py-3 px-3 text-brown-500">
                    {t.periphery}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
