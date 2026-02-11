"use client";

export function FlowDiagram() {
  return (
    <section>
      <h2 className="text-2xl font-bold text-brown-700 mb-2">
        Swap Execution Flow
      </h2>
      <p className="text-brown-400 mb-6 max-w-2xl">
        Step-by-step: what happens when a user calls{" "}
        <code className="font-mono text-brown-600 bg-cream-200 px-1 rounded">
          swapExactTokensForTokens()
        </code>{" "}
        on the Router.
      </p>

      <div className="bg-cream-100 rounded-xl border border-cream-300 p-4 sm:p-6 overflow-x-auto">
        <svg
          viewBox="0 0 800 480"
          className="w-full h-auto min-w-[600px]"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <marker
              id="flowArrow"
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
              id="flowArrowGold"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth={5}
              markerHeight={5}
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#c49a38" />
            </marker>
            <marker
              id="flowArrowGreen"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth={5}
              markerHeight={5}
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b9e6b" />
            </marker>
          </defs>

          {/* Step 1: User */}
          <rect
            x={20}
            y={60}
            width={120}
            height={60}
            rx={10}
            fill="#5b8fa8"
            opacity={0.15}
            stroke="#5b8fa8"
            strokeWidth={2}
          />
          <text
            x={80}
            y={85}
            textAnchor="middle"
            fill="#5b8fa8"
            fontSize={13}
            fontWeight={700}
          >
            User
          </text>
          <text
            x={80}
            y={105}
            textAnchor="middle"
            fill="#5b8fa8"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            approve + call
          </text>

          {/* Arrow 1 → Router */}
          <line
            x1={140}
            y1={90}
            x2={195}
            y2={90}
            stroke="#a68b6b"
            strokeWidth={2}
            markerEnd="url(#flowArrow)"
            className="animate-dash"
            strokeDasharray="6 4"
          />
          <text
            x={167}
            y={82}
            textAnchor="middle"
            fill="#a68b6b"
            fontSize={8}
            fontFamily="var(--font-mono)"
          >
            1
          </text>

          {/* Step 2: Router */}
          <rect
            x={200}
            y={40}
            width={160}
            height={100}
            rx={10}
            fill="#c49a38"
            opacity={0.12}
            stroke="#c49a38"
            strokeWidth={2}
          />
          <text x={210} y={32} fill="#c49a38" fontSize={9} fontWeight={700}>
            PERIPHERY
          </text>
          <text
            x={280}
            y={75}
            textAnchor="middle"
            fill="#a6822e"
            fontSize={14}
            fontWeight={700}
            fontFamily="var(--font-mono)"
          >
            Router
          </text>
          <text
            x={280}
            y={93}
            textAnchor="middle"
            fill="#a6822e"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            check deadline
          </text>
          <text
            x={280}
            y={106}
            textAnchor="middle"
            fill="#a6822e"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            check slippage
          </text>
          <text
            x={280}
            y={119}
            textAnchor="middle"
            fill="#a6822e"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            compute path
          </text>

          {/* Arrow 2 → transferFrom */}
          <path
            d="M 360 70 Q 440 30 520 70"
            fill="none"
            stroke="#6b9e6b"
            strokeWidth={2}
            markerEnd="url(#flowArrowGreen)"
            className="animate-dash"
            strokeDasharray="6 4"
          />
          <text
            x={440}
            y={30}
            textAnchor="middle"
            fill="#6b9e6b"
            fontSize={8}
            fontFamily="var(--font-mono)"
          >
            2. transferFrom(user, pair, amountIn)
          </text>

          {/* Step 3: Token A (ERC20) */}
          <rect
            x={520}
            y={40}
            width={110}
            height={60}
            rx={10}
            fill="#6b9e6b"
            opacity={0.12}
            stroke="#6b9e6b"
            strokeWidth={1.5}
          />
          <text
            x={575}
            y={68}
            textAnchor="middle"
            fill="#6b9e6b"
            fontSize={12}
            fontWeight={600}
          >
            Token A
          </text>
          <text
            x={575}
            y={84}
            textAnchor="middle"
            fill="#6b9e6b"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            ERC-20
          </text>

          {/* Arrow 3 → Pair.swap() */}
          <line
            x1={280}
            y1={140}
            x2={280}
            y2={205}
            stroke="#a68b6b"
            strokeWidth={2}
            markerEnd="url(#flowArrow)"
            className="animate-dash"
            strokeDasharray="6 4"
          />
          <text
            x={290}
            y={175}
            fill="#a68b6b"
            fontSize={8}
            fontFamily="var(--font-mono)"
          >
            3. swap()
          </text>

          {/* Step 4: Pair */}
          <rect
            x={180}
            y={210}
            width={200}
            height={120}
            rx={10}
            fill="#6b4f2e"
            opacity={0.08}
            stroke="#6b4f2e"
            strokeWidth={2}
          />
          <text x={190} y={202} fill="#6b4f2e" fontSize={9} fontWeight={700}>
            CORE
          </text>
          <text
            x={280}
            y={245}
            textAnchor="middle"
            fill="#6b4f2e"
            fontSize={14}
            fontWeight={700}
            fontFamily="var(--font-mono)"
          >
            Pair
          </text>
          <text
            x={280}
            y={265}
            textAnchor="middle"
            fill="#6b4f2e"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            optimistic transfer out
          </text>
          <text
            x={280}
            y={280}
            textAnchor="middle"
            fill="#6b4f2e"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            check k invariant
          </text>
          <text
            x={280}
            y={295}
            textAnchor="middle"
            fill="#6b4f2e"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            update reserves + TWAP
          </text>

          {/* Arrow 4 → Token B transfer */}
          <path
            d="M 380 260 Q 460 220 520 260"
            fill="none"
            stroke="#6b9e6b"
            strokeWidth={2}
            markerEnd="url(#flowArrowGreen)"
            className="animate-dash"
            strokeDasharray="6 4"
          />
          <text
            x={460}
            y={230}
            textAnchor="middle"
            fill="#6b9e6b"
            fontSize={8}
            fontFamily="var(--font-mono)"
          >
            4. transfer(to, amountOut)
          </text>

          {/* Token B */}
          <rect
            x={520}
            y={235}
            width={110}
            height={60}
            rx={10}
            fill="#6b9e6b"
            opacity={0.12}
            stroke="#6b9e6b"
            strokeWidth={1.5}
          />
          <text
            x={575}
            y={263}
            textAnchor="middle"
            fill="#6b9e6b"
            fontSize={12}
            fontWeight={600}
          >
            Token B
          </text>
          <text
            x={575}
            y={279}
            textAnchor="middle"
            fill="#6b9e6b"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            ERC-20
          </text>

          {/* Arrow 5 → Event */}
          <line
            x1={280}
            y1={330}
            x2={280}
            y2={385}
            stroke="#a68b6b"
            strokeWidth={2}
            markerEnd="url(#flowArrow)"
            className="animate-dash"
            strokeDasharray="6 4"
          />
          <text
            x={290}
            y={360}
            fill="#a68b6b"
            fontSize={8}
            fontFamily="var(--font-mono)"
          >
            5. emit
          </text>

          {/* Events */}
          <rect
            x={200}
            y={390}
            width={160}
            height={70}
            rx={10}
            fill="#c46b5b"
            opacity={0.1}
            stroke="#c46b5b"
            strokeWidth={1.5}
          />
          <text
            x={280}
            y={415}
            textAnchor="middle"
            fill="#c46b5b"
            fontSize={11}
            fontWeight={600}
          >
            Events
          </text>
          <text
            x={280}
            y={433}
            textAnchor="middle"
            fill="#c46b5b"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            Swap(sender, in0, in1,
          </text>
          <text
            x={280}
            y={447}
            textAnchor="middle"
            fill="#c46b5b"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            out0, out1, to)
          </text>

          {/* Return arrow: Pair → User */}
          <path
            d="M 180 310 Q 40 310 40 160 Q 40 130 60 120"
            fill="none"
            stroke="#5b8fa8"
            strokeWidth={1.5}
            markerEnd="url(#flowArrow)"
            strokeDasharray="4 3"
            opacity={0.6}
          />
          <text
            x={30}
            y={220}
            fill="#5b8fa8"
            fontSize={8}
            fontFamily="var(--font-mono)"
            writingMode="vertical-rl"
          >
            tokens received
          </text>

          {/* Legend */}
          <g transform="translate(620, 350)">
            <text fill="#4a3520" fontSize={10} fontWeight={600} y={0}>
              Legend
            </text>
            <rect
              x={0}
              y={10}
              width={12}
              height={12}
              rx={2}
              fill="#6b4f2e"
              opacity={0.15}
              stroke="#6b4f2e"
              strokeWidth={1}
            />
            <text fill="#6b4f2e" fontSize={9} x={18} y={20}>
              Core
            </text>
            <rect
              x={0}
              y={30}
              width={12}
              height={12}
              rx={2}
              fill="#c49a38"
              opacity={0.15}
              stroke="#c49a38"
              strokeWidth={1}
            />
            <text fill="#c49a38" fontSize={9} x={18} y={40}>
              Periphery
            </text>
            <rect
              x={0}
              y={50}
              width={12}
              height={12}
              rx={2}
              fill="#6b9e6b"
              opacity={0.15}
              stroke="#6b9e6b"
              strokeWidth={1}
            />
            <text fill="#6b9e6b" fontSize={9} x={18} y={60}>
              Token Transfer
            </text>
            <rect
              x={0}
              y={70}
              width={12}
              height={12}
              rx={2}
              fill="#c46b5b"
              opacity={0.15}
              stroke="#c46b5b"
              strokeWidth={1}
            />
            <text fill="#c46b5b" fontSize={9} x={18} y={80}>
              Events
            </text>
          </g>
        </svg>
      </div>
    </section>
  );
}
