"use client";

export function CorePeripheryDiagram() {
  return (
    <div className="bg-cream-100 rounded-xl border border-cream-300 p-6">
      <h3 className="text-sm font-semibold text-brown-600 uppercase tracking-wide mb-4">
        Core / Periphery Architecture
      </h3>
      <svg
        viewBox="0 0 680 260"
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Periphery zone */}
        <rect
          x={10}
          y={10}
          width={660}
          height={100}
          rx={12}
          fill="#fdf8f0"
          stroke="#c49a38"
          strokeWidth={2}
          strokeDasharray="6 3"
        />
        <text x={30} y={35} fill="#c49a38" fontSize={11} fontWeight={700}>
          PERIPHERY (Upgradeable)
        </text>

        {/* Router box */}
        <rect
          x={240}
          y={45}
          width={200}
          height={50}
          rx={8}
          fill="#c49a38"
          opacity={0.15}
          stroke="#c49a38"
          strokeWidth={1.5}
        />
        <text
          x={340}
          y={75}
          textAnchor="middle"
          fill="#a6822e"
          fontSize={14}
          fontWeight={700}
          fontFamily="var(--font-mono)"
        >
          Router02
        </text>

        {/* User */}
        <rect
          x={40}
          y={50}
          width={100}
          height={40}
          rx={8}
          fill="#5b8fa8"
          opacity={0.15}
          stroke="#5b8fa8"
          strokeWidth={1.5}
        />
        <text
          x={90}
          y={75}
          textAnchor="middle"
          fill="#5b8fa8"
          fontSize={13}
          fontWeight={600}
        >
          User / DApp
        </text>

        {/* Arrow: User → Router */}
        <line
          x1={140}
          y1={70}
          x2={235}
          y2={70}
          stroke="#a68b6b"
          strokeWidth={2}
          markerEnd="url(#diagramArrow)"
        />

        {/* Core zone */}
        <rect
          x={10}
          y={140}
          width={660}
          height={110}
          rx={12}
          fill="#fefdfb"
          stroke="#6b4f2e"
          strokeWidth={2}
        />
        <text x={30} y={165} fill="#6b4f2e" fontSize={11} fontWeight={700}>
          CORE (Immutable)
        </text>

        {/* Factory box */}
        <rect
          x={80}
          y={180}
          width={150}
          height={50}
          rx={8}
          fill="#6b4f2e"
          opacity={0.1}
          stroke="#6b4f2e"
          strokeWidth={1.5}
        />
        <text
          x={155}
          y={210}
          textAnchor="middle"
          fill="#6b4f2e"
          fontSize={14}
          fontWeight={700}
          fontFamily="var(--font-mono)"
        >
          Factory
        </text>

        {/* Pair box 1 */}
        <rect
          x={290}
          y={180}
          width={150}
          height={50}
          rx={8}
          fill="#6b4f2e"
          opacity={0.1}
          stroke="#6b4f2e"
          strokeWidth={1.5}
        />
        <text
          x={365}
          y={210}
          textAnchor="middle"
          fill="#6b4f2e"
          fontSize={14}
          fontWeight={700}
          fontFamily="var(--font-mono)"
        >
          Pair (ETH/DAI)
        </text>

        {/* Pair box 2 */}
        <rect
          x={500}
          y={180}
          width={150}
          height={50}
          rx={8}
          fill="#6b4f2e"
          opacity={0.1}
          stroke="#6b4f2e"
          strokeWidth={1.5}
        />
        <text
          x={575}
          y={210}
          textAnchor="middle"
          fill="#6b4f2e"
          fontSize={14}
          fontWeight={700}
          fontFamily="var(--font-mono)"
        >
          Pair (ETH/USDC)
        </text>

        {/* Arrow: Router → Factory */}
        <line
          x1={280}
          y1={95}
          x2={175}
          y2={175}
          stroke="#a68b6b"
          strokeWidth={1.5}
          markerEnd="url(#diagramArrow)"
          strokeDasharray="4 3"
        />
        <text
          x={210}
          y={130}
          fill="#a68b6b"
          fontSize={9}
          fontFamily="var(--font-mono)"
        >
          getPair()
        </text>

        {/* Arrow: Router → Pair 1 */}
        <line
          x1={340}
          y1={95}
          x2={360}
          y2={175}
          stroke="#a68b6b"
          strokeWidth={2}
          markerEnd="url(#diagramArrow)"
        />
        <text
          x={365}
          y={140}
          fill="#a68b6b"
          fontSize={9}
          fontFamily="var(--font-mono)"
        >
          swap()
        </text>

        {/* Arrow: Factory → Pair (creates) */}
        <line
          x1={230}
          y1={205}
          x2={285}
          y2={205}
          stroke="#6b4f2e"
          strokeWidth={1.5}
          markerEnd="url(#diagramArrow)"
          strokeDasharray="4 3"
        />
        <text
          x={258}
          y={198}
          fill="#6b4f2e"
          fontSize={8}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
        >
          CREATE2
        </text>

        {/* Arrow: Pair 1 → Pair 2 (multi-hop) */}
        <line
          x1={440}
          y1={205}
          x2={495}
          y2={205}
          stroke="#c49a38"
          strokeWidth={1.5}
          markerEnd="url(#diagramArrowGold)"
          strokeDasharray="4 3"
        />
        <text
          x={467}
          y={198}
          fill="#c49a38"
          fontSize={8}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
        >
          multi-hop
        </text>

        <defs>
          <marker
            id="diagramArrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth={5}
            markerHeight={5}
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#a68b6b" />
          </marker>
          <marker
            id="diagramArrowGold"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth={5}
            markerHeight={5}
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#c49a38" />
          </marker>
        </defs>
      </svg>
    </div>
  );
}
