"use client";

import { useState } from "react";
import { ContractCard } from "./ContractCard";
import { CorePeripheryDiagram } from "./CorePeripheryDiagram";
import { contractsByVersion, tradeoffsByVersion } from "@/data/architecture-data";
import { VersionSelector } from "@/components/VersionSelector";
import type { UniswapVersion } from "@/lib/versions";

const versionTitles: Record<UniswapVersion, string> = {
  v2: "Uniswap V2 Architecture",
  v3: "Uniswap V3 Architecture",
  v4: "Uniswap V4 Architecture",
};

const versionDescriptions: Record<UniswapVersion, string> = {
  v2: "The Core/Periphery split is the key architectural insight: immutable Core contracts own state, while replaceable Periphery contracts provide UX.",
  v3: "Concentrated liquidity adds complexity: positions are NFTs with tick ranges, multiple pools per pair (fee tiers), and a callback-based payment model.",
  v4: "The singleton pattern consolidates all pools into one PoolManager contract, with hooks providing extensibility and flash accounting eliminating intermediate transfers.",
};

export function ArchitectureSection() {
  const [version, setVersion] = useState<UniswapVersion>("v2");
  const contracts = contractsByVersion[version];
  const tradeoffs = tradeoffsByVersion[version];

  return (
    <section>
      <h2 className="text-2xl font-bold text-brown-700 mb-2">
        {versionTitles[version]}
      </h2>
      <VersionSelector value={version} onChange={setVersion} />
      <p className="text-brown-400 mb-8 max-w-2xl">
        {versionDescriptions[version]}
      </p>

      {/* Contract Cards */}
      <div className={`grid gap-4 ${contracts.length === 4 ? "md:grid-cols-2 lg:grid-cols-4" : contracts.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {contracts.map((c) => (
          <ContractCard key={c.title} {...c} />
        ))}
      </div>

      {/* Core vs Periphery Diagram - only for V2 */}
      {version === "v2" && <CorePeripheryDiagram />}

      {/* V3 Architecture Diagram */}
      {version === "v3" && <V3ArchitectureDiagram />}

      {/* V4 Architecture Diagram */}
      {version === "v4" && <V4ArchitectureDiagram />}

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
                    {tradeoffs.leftLabel}
                  </span>
                </th>
                <th className="text-left py-2 px-3 text-brown-500 font-semibold">
                  <span className="inline-block bg-gold-500 text-cream-50 text-[10px] px-1.5 py-0.5 rounded-full mr-1">
                    {tradeoffs.rightLabel}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tradeoffs.rows.map((t) => (
                <tr
                  key={t.dimension}
                  className="border-b border-cream-200"
                >
                  <td className="py-3 px-3 font-medium text-brown-600">
                    {t.dimension}
                  </td>
                  <td className="py-3 px-3 text-brown-500">{t.left}</td>
                  <td className="py-3 px-3 text-brown-500">{t.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* V3 Architecture Diagram */
function V3ArchitectureDiagram() {
  return (
    <div className="bg-cream-100 rounded-xl border border-cream-300 p-6 mt-6 overflow-x-auto">
      <h3 className="text-sm font-semibold text-brown-600 uppercase tracking-wide mb-4">
        V3 Architecture: Fee Tiers + NFT Positions
      </h3>
      <svg
        viewBox="0 0 720 320"
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <marker id="v3Arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#5b8fa8" />
          </marker>
          <marker id="v3ArrowGold" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#c49a38" />
          </marker>
        </defs>

        {/* Periphery zone */}
        <rect x={10} y={10} width={700} height={100} rx={12} fill="#fdf8f0" stroke="#c49a38" strokeWidth={2} strokeDasharray="6 3" />
        <text x={30} y={35} fill="#c49a38" fontSize={11} fontWeight={700}>PERIPHERY</text>

        {/* SwapRouter */}
        <rect x={40} y={45} width={140} height={50} rx={8} fill="#c49a38" opacity={0.15} stroke="#c49a38" strokeWidth={1.5} />
        <text x={110} y={75} textAnchor="middle" fill="#a6822e" fontSize={12} fontWeight={700} fontFamily="var(--font-mono)">SwapRouter</text>

        {/* NonfungiblePositionManager */}
        <rect x={210} y={45} width={230} height={50} rx={8} fill="#c49a38" opacity={0.15} stroke="#c49a38" strokeWidth={1.5} />
        <text x={325} y={75} textAnchor="middle" fill="#a6822e" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)">NonfungiblePositionManager</text>

        {/* NFT badge */}
        <rect x={470} y={50} width={60} height={36} rx={6} fill="#5b8fa8" opacity={0.15} stroke="#5b8fa8" strokeWidth={1.5} />
        <text x={500} y={65} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontWeight={700}>ERC-721</text>
        <text x={500} y={78} textAnchor="middle" fill="#5b8fa8" fontSize={8} fontFamily="var(--font-mono)">NFT LP</text>

        {/* Core zone */}
        <rect x={10} y={140} width={700} height={170} rx={12} fill="#fefdfb" stroke="#6b4f2e" strokeWidth={2} />
        <text x={30} y={165} fill="#6b4f2e" fontSize={11} fontWeight={700}>CORE</text>

        {/* Factory */}
        <rect x={40} y={180} width={120} height={50} rx={8} fill="#6b4f2e" opacity={0.1} stroke="#6b4f2e" strokeWidth={1.5} />
        <text x={100} y={210} textAnchor="middle" fill="#6b4f2e" fontSize={13} fontWeight={700} fontFamily="var(--font-mono)">Factory</text>

        {/* Pool 0.05% */}
        <rect x={210} y={175} width={140} height={60} rx={8} fill="#5b8fa8" opacity={0.1} stroke="#5b8fa8" strokeWidth={1.5} />
        <text x={280} y={200} textAnchor="middle" fill="#5b8fa8" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)">Pool</text>
        <text x={280} y={216} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">fee: 500 (0.05%)</text>
        <text x={280} y={228} textAnchor="middle" fill="#5b8fa8" fontSize={8} fontFamily="var(--font-mono)">tickSpacing: 10</text>

        {/* Pool 0.3% */}
        <rect x={370} y={175} width={140} height={60} rx={8} fill="#5b8fa8" opacity={0.1} stroke="#5b8fa8" strokeWidth={1.5} />
        <text x={440} y={200} textAnchor="middle" fill="#5b8fa8" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)">Pool</text>
        <text x={440} y={216} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">fee: 3000 (0.3%)</text>
        <text x={440} y={228} textAnchor="middle" fill="#5b8fa8" fontSize={8} fontFamily="var(--font-mono)">tickSpacing: 60</text>

        {/* Pool 1% */}
        <rect x={530} y={175} width={140} height={60} rx={8} fill="#5b8fa8" opacity={0.1} stroke="#5b8fa8" strokeWidth={1.5} />
        <text x={600} y={200} textAnchor="middle" fill="#5b8fa8" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)">Pool</text>
        <text x={600} y={216} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">fee: 10000 (1%)</text>
        <text x={600} y={228} textAnchor="middle" fill="#5b8fa8" fontSize={8} fontFamily="var(--font-mono)">tickSpacing: 200</text>

        {/* Tick range indicator */}
        <rect x={210} y={260} width={460} height={35} rx={6} fill="#6b9e6b" opacity={0.08} stroke="#6b9e6b" strokeWidth={1} />
        <text x={440} y={282} textAnchor="middle" fill="#6b9e6b" fontSize={10} fontWeight={600}>
          Each pool: Slot0 (sqrtPriceX96, tick) + ticks mapping + tickBitmap + positions
        </text>

        {/* Arrows */}
        <line x1={160} y1={205} x2={205} y2={205} stroke="#6b4f2e" strokeWidth={1.5} markerEnd="url(#v3Arrow)" strokeDasharray="4 3" />
        <text x={182} y={198} fill="#6b4f2e" fontSize={8} textAnchor="middle" fontFamily="var(--font-mono)">deploy</text>

        {/* Router → Pool */}
        <line x1={110} y1={95} x2={280} y2={175} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#v3Arrow)" />
        <text x={180} y={135} fill="#a68b6b" fontSize={9} fontFamily="var(--font-mono)">swap()</text>

        {/* NFT Mgr → Pool */}
        <line x1={325} y1={95} x2={440} y2={175} stroke="#a68b6b" strokeWidth={1.5} markerEnd="url(#v3ArrowGold)" strokeDasharray="4 3" />
        <text x={400} y={130} fill="#a68b6b" fontSize={9} fontFamily="var(--font-mono)">mint() / burn()</text>
      </svg>
    </div>
  );
}

/* V4 Architecture Diagram */
function V4ArchitectureDiagram() {
  return (
    <div className="bg-cream-100 rounded-xl border border-cream-300 p-6 mt-6 overflow-x-auto">
      <h3 className="text-sm font-semibold text-brown-600 uppercase tracking-wide mb-4">
        V4 Architecture: Singleton + Hooks
      </h3>
      <svg
        viewBox="0 0 720 380"
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <marker id="v4Arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#8b5cf6" />
          </marker>
          <marker id="v4ArrowBrown" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#a68b6b" />
          </marker>
        </defs>

        {/* Caller */}
        <rect x={20} y={20} width={120} height={50} rx={10} fill="#5b8fa8" opacity={0.15} stroke="#5b8fa8" strokeWidth={2} />
        <text x={80} y={42} textAnchor="middle" fill="#5b8fa8" fontSize={13} fontWeight={700}>Caller</text>
        <text x={80} y={58} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">unlock(data)</text>

        {/* Arrow to PoolManager */}
        <line x1={140} y1={45} x2={195} y2={45} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#v4ArrowBrown)" />

        {/* PoolManager Singleton */}
        <rect x={200} y={10} width={320} height={130} rx={12} fill="#8b5cf6" opacity={0.06} stroke="#8b5cf6" strokeWidth={2} />
        <text x={210} y={30} fill="#8b5cf6" fontSize={10} fontWeight={700}>SINGLETON: PoolManager</text>

        {/* Pool slots inside */}
        <rect x={220} y={40} width={85} height={40} rx={6} fill="#8b5cf6" opacity={0.12} stroke="#8b5cf6" strokeWidth={1} />
        <text x={262} y={57} textAnchor="middle" fill="#7c3aed" fontSize={9} fontWeight={600} fontFamily="var(--font-mono)">Pool A</text>
        <text x={262} y={72} textAnchor="middle" fill="#7c3aed" fontSize={7} fontFamily="var(--font-mono)">ETH/USDC</text>

        <rect x={318} y={40} width={85} height={40} rx={6} fill="#8b5cf6" opacity={0.12} stroke="#8b5cf6" strokeWidth={1} />
        <text x={360} y={57} textAnchor="middle" fill="#7c3aed" fontSize={9} fontWeight={600} fontFamily="var(--font-mono)">Pool B</text>
        <text x={360} y={72} textAnchor="middle" fill="#7c3aed" fontSize={7} fontFamily="var(--font-mono)">DAI/USDC</text>

        <rect x={416} y={40} width={85} height={40} rx={6} fill="#8b5cf6" opacity={0.12} stroke="#8b5cf6" strokeWidth={1} />
        <text x={458} y={57} textAnchor="middle" fill="#7c3aed" fontSize={9} fontWeight={600} fontFamily="var(--font-mono)">Pool C</text>
        <text x={458} y={72} textAnchor="middle" fill="#7c3aed" fontSize={7} fontFamily="var(--font-mono)">WBTC/ETH</text>

        {/* Functions */}
        <text x={220} y={105} fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">swap() | modifyLiquidity() | donate()</text>
        <text x={220} y={120} fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">settle() | take() | mint() | burn()</text>

        {/* Hooks */}
        <rect x={560} y={10} width={150} height={130} rx={12} fill="#c49a38" opacity={0.1} stroke="#c49a38" strokeWidth={2} strokeDasharray="6 3" />
        <text x={570} y={30} fill="#c49a38" fontSize={10} fontWeight={700}>HOOKS</text>
        <text x={635} y={52} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">beforeSwap()</text>
        <text x={635} y={67} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">afterSwap()</text>
        <text x={635} y={82} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">beforeModifyLiq()</text>
        <text x={635} y={97} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">afterModifyLiq()</text>
        <text x={635} y={112} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">beforeDonate()</text>
        <text x={635} y={127} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">afterDonate()</text>

        {/* Arrow: PoolManager ↔ Hooks */}
        <line x1={520} y1={75} x2={555} y2={75} stroke="#c49a38" strokeWidth={2} markerEnd="url(#v4ArrowBrown)" />

        {/* Flash Accounting section */}
        <rect x={200} y={170} width={510} height={90} rx={12} fill="#6b9e6b" opacity={0.08} stroke="#6b9e6b" strokeWidth={1.5} />
        <text x={210} y={190} fill="#6b9e6b" fontSize={10} fontWeight={700}>FLASH ACCOUNTING (EIP-1153 Transient Storage)</text>

        <text x={220} y={212} fill="#6b9e6b" fontSize={8.5} fontFamily="var(--font-mono)">1. unlock() sets Lock = true</text>
        <text x={220} y={227} fill="#6b9e6b" fontSize={8.5} fontFamily="var(--font-mono)">2. Caller does swap/modifyLiquidity in callback — deltas accumulate</text>
        <text x={220} y={242} fill="#6b9e6b" fontSize={8.5} fontFamily="var(--font-mono)">3. settle()/take() resolve deltas, NonzeroDeltaCount must == 0</text>

        {/* Hook Permission Bits */}
        <rect x={200} y={280} width={510} height={80} rx={12} fill="#8b5cf6" opacity={0.05} stroke="#8b5cf6" strokeWidth={1} strokeDasharray="4 3" />
        <text x={210} y={300} fill="#7c3aed" fontSize={10} fontWeight={700}>HOOK PERMISSION BITS (encoded in contract address)</text>

        {/* Bit labels */}
        {[
          "13: beforeInit", "12: afterInit", "11: beforeAddLiq", "10: afterAddLiq",
          "9: beforeRemLiq", "8: afterRemLiq", "7: beforeSwap", "6: afterSwap",
          "5: beforeDonate", "4: afterDonate", "3: swapRetDelta", "2: afterSwpDelta",
          "1: addLiqDelta", "0: remLiqDelta"
        ].map((label, i) => (
          <g key={i}>
            <rect
              x={215 + (i % 7) * 68}
              y={310 + Math.floor(i / 7) * 20}
              width={63}
              height={16}
              rx={3}
              fill="#8b5cf6"
              opacity={0.12}
            />
            <text
              x={246 + (i % 7) * 68}
              y={321 + Math.floor(i / 7) * 20}
              textAnchor="middle"
              fill="#7c3aed"
              fontSize={6.5}
              fontFamily="var(--font-mono)"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
