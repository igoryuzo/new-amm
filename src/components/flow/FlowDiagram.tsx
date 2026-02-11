"use client";

import { useState } from "react";
import { VersionSelector } from "@/components/VersionSelector";
import type { UniswapVersion } from "@/lib/versions";

const versionDescriptions: Record<UniswapVersion, { entry: string; description: string }> = {
  v2: {
    entry: "swapExactTokensForTokens()",
    description: "Step-by-step: what happens when a user calls",
  },
  v3: {
    entry: "exactInputSingle()",
    description: "V3 swap flow: callback-based payment and tick-crossing through concentrated liquidity ranges. The user calls",
  },
  v4: {
    entry: "unlock()",
    description: "V4 swap flow: flash accounting via transient storage. The user calls",
  },
};

export function FlowDiagram() {
  const [version, setVersion] = useState<UniswapVersion>("v2");
  const desc = versionDescriptions[version];

  return (
    <section>
      <h2 className="text-2xl font-bold text-brown-700 mb-2">
        Swap Execution Flow
      </h2>
      <VersionSelector value={version} onChange={setVersion} />
      <p className="text-brown-400 mb-6 max-w-2xl">
        {desc.description}{" "}
        <code className="font-mono text-brown-600 bg-cream-200 px-1 rounded">
          {desc.entry}
        </code>{" "}
        on the {version === "v2" ? "Router" : version === "v3" ? "SwapRouter" : "PoolManager"}.
      </p>

      <div className="bg-cream-100 rounded-xl border border-cream-300 p-4 sm:p-6 overflow-x-auto">
        {version === "v2" && <V2Flow />}
        {version === "v3" && <V3Flow />}
        {version === "v4" && <V4Flow />}
      </div>
    </section>
  );
}

/* ====== V2 Flow ====== */
function V2Flow() {
  return (
    <svg viewBox="0 0 800 480" className="w-full h-auto min-w-[600px]" preserveAspectRatio="xMidYMid meet">
      <defs>
        <marker id="flowArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#a68b6b" />
        </marker>
        <marker id="flowArrowGold" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#c49a38" />
        </marker>
        <marker id="flowArrowGreen" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b9e6b" />
        </marker>
      </defs>

      {/* Step 1: User */}
      <rect x={20} y={60} width={120} height={60} rx={10} fill="#5b8fa8" opacity={0.15} stroke="#5b8fa8" strokeWidth={2} />
      <text x={80} y={85} textAnchor="middle" fill="#5b8fa8" fontSize={13} fontWeight={700}>User</text>
      <text x={80} y={105} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">approve + call</text>

      {/* Arrow 1 to Router */}
      <line x1={140} y1={90} x2={195} y2={90} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#flowArrow)" className="animate-dash" strokeDasharray="6 4" />
      <text x={167} y={82} textAnchor="middle" fill="#a68b6b" fontSize={8} fontFamily="var(--font-mono)">1</text>

      {/* Step 2: Router */}
      <rect x={200} y={40} width={160} height={100} rx={10} fill="#c49a38" opacity={0.12} stroke="#c49a38" strokeWidth={2} />
      <text x={210} y={32} fill="#c49a38" fontSize={9} fontWeight={700}>PERIPHERY</text>
      <text x={280} y={75} textAnchor="middle" fill="#a6822e" fontSize={14} fontWeight={700} fontFamily="var(--font-mono)">Router</text>
      <text x={280} y={93} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">check deadline</text>
      <text x={280} y={106} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">check slippage</text>
      <text x={280} y={119} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">compute path</text>

      {/* Arrow 2 to transferFrom */}
      <path d="M 360 70 Q 440 30 520 70" fill="none" stroke="#6b9e6b" strokeWidth={2} markerEnd="url(#flowArrowGreen)" className="animate-dash" strokeDasharray="6 4" />
      <text x={440} y={30} textAnchor="middle" fill="#6b9e6b" fontSize={8} fontFamily="var(--font-mono)">2. transferFrom(user, pair, amountIn)</text>

      {/* Token A */}
      <rect x={520} y={40} width={110} height={60} rx={10} fill="#6b9e6b" opacity={0.12} stroke="#6b9e6b" strokeWidth={1.5} />
      <text x={575} y={68} textAnchor="middle" fill="#6b9e6b" fontSize={12} fontWeight={600}>Token A</text>
      <text x={575} y={84} textAnchor="middle" fill="#6b9e6b" fontSize={9} fontFamily="var(--font-mono)">ERC-20</text>

      {/* Arrow 3 to Pair.swap() */}
      <line x1={280} y1={140} x2={280} y2={205} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#flowArrow)" className="animate-dash" strokeDasharray="6 4" />
      <text x={290} y={175} fill="#a68b6b" fontSize={8} fontFamily="var(--font-mono)">3. swap()</text>

      {/* Pair */}
      <rect x={180} y={210} width={200} height={120} rx={10} fill="#6b4f2e" opacity={0.08} stroke="#6b4f2e" strokeWidth={2} />
      <text x={190} y={202} fill="#6b4f2e" fontSize={9} fontWeight={700}>CORE</text>
      <text x={280} y={245} textAnchor="middle" fill="#6b4f2e" fontSize={14} fontWeight={700} fontFamily="var(--font-mono)">Pair</text>
      <text x={280} y={265} textAnchor="middle" fill="#6b4f2e" fontSize={9} fontFamily="var(--font-mono)">optimistic transfer out</text>
      <text x={280} y={280} textAnchor="middle" fill="#6b4f2e" fontSize={9} fontFamily="var(--font-mono)">check k invariant</text>
      <text x={280} y={295} textAnchor="middle" fill="#6b4f2e" fontSize={9} fontFamily="var(--font-mono)">update reserves + TWAP</text>

      {/* Arrow 4 to Token B */}
      <path d="M 380 260 Q 460 220 520 260" fill="none" stroke="#6b9e6b" strokeWidth={2} markerEnd="url(#flowArrowGreen)" className="animate-dash" strokeDasharray="6 4" />
      <text x={460} y={230} textAnchor="middle" fill="#6b9e6b" fontSize={8} fontFamily="var(--font-mono)">4. transfer(to, amountOut)</text>

      {/* Token B */}
      <rect x={520} y={235} width={110} height={60} rx={10} fill="#6b9e6b" opacity={0.12} stroke="#6b9e6b" strokeWidth={1.5} />
      <text x={575} y={263} textAnchor="middle" fill="#6b9e6b" fontSize={12} fontWeight={600}>Token B</text>
      <text x={575} y={279} textAnchor="middle" fill="#6b9e6b" fontSize={9} fontFamily="var(--font-mono)">ERC-20</text>

      {/* Arrow 5 to Event */}
      <line x1={280} y1={330} x2={280} y2={385} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#flowArrow)" className="animate-dash" strokeDasharray="6 4" />
      <text x={290} y={360} fill="#a68b6b" fontSize={8} fontFamily="var(--font-mono)">5. emit</text>

      {/* Events */}
      <rect x={200} y={390} width={160} height={70} rx={10} fill="#c46b5b" opacity={0.1} stroke="#c46b5b" strokeWidth={1.5} />
      <text x={280} y={415} textAnchor="middle" fill="#c46b5b" fontSize={11} fontWeight={600}>Events</text>
      <text x={280} y={433} textAnchor="middle" fill="#c46b5b" fontSize={9} fontFamily="var(--font-mono)">Swap(sender, in0, in1,</text>
      <text x={280} y={447} textAnchor="middle" fill="#c46b5b" fontSize={9} fontFamily="var(--font-mono)">out0, out1, to)</text>

      {/* Return arrow */}
      <path d="M 180 310 Q 40 310 40 160 Q 40 130 60 120" fill="none" stroke="#5b8fa8" strokeWidth={1.5} markerEnd="url(#flowArrow)" strokeDasharray="4 3" opacity={0.6} />
      <text x={30} y={220} fill="#5b8fa8" fontSize={8} fontFamily="var(--font-mono)" writingMode="vertical-rl">tokens received</text>

      {/* Legend */}
      <g transform="translate(620, 350)">
        <text fill="#4a3520" fontSize={10} fontWeight={600} y={0}>Legend</text>
        <rect x={0} y={10} width={12} height={12} rx={2} fill="#6b4f2e" opacity={0.15} stroke="#6b4f2e" strokeWidth={1} />
        <text fill="#6b4f2e" fontSize={9} x={18} y={20}>Core</text>
        <rect x={0} y={30} width={12} height={12} rx={2} fill="#c49a38" opacity={0.15} stroke="#c49a38" strokeWidth={1} />
        <text fill="#c49a38" fontSize={9} x={18} y={40}>Periphery</text>
        <rect x={0} y={50} width={12} height={12} rx={2} fill="#6b9e6b" opacity={0.15} stroke="#6b9e6b" strokeWidth={1} />
        <text fill="#6b9e6b" fontSize={9} x={18} y={60}>Token Transfer</text>
        <rect x={0} y={70} width={12} height={12} rx={2} fill="#c46b5b" opacity={0.15} stroke="#c46b5b" strokeWidth={1} />
        <text fill="#c46b5b" fontSize={9} x={18} y={80}>Events</text>
      </g>
    </svg>
  );
}

/* ====== V3 Flow ====== */
function V3Flow() {
  return (
    <svg viewBox="0 0 800 500" className="w-full h-auto min-w-[600px]" preserveAspectRatio="xMidYMid meet">
      <defs>
        <marker id="v3fArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#5b8fa8" />
        </marker>
        <marker id="v3fArrowBrown" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#a68b6b" />
        </marker>
        <marker id="v3fArrowGreen" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b9e6b" />
        </marker>
      </defs>

      {/* User */}
      <rect x={20} y={60} width={120} height={60} rx={10} fill="#5b8fa8" opacity={0.15} stroke="#5b8fa8" strokeWidth={2} />
      <text x={80} y={85} textAnchor="middle" fill="#5b8fa8" fontSize={13} fontWeight={700}>User</text>
      <text x={80} y={105} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">approve + call</text>

      {/* Arrow 1 */}
      <line x1={140} y1={90} x2={195} y2={90} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#v3fArrowBrown)" className="animate-dash" strokeDasharray="6 4" />
      <text x={167} y={82} textAnchor="middle" fill="#a68b6b" fontSize={8} fontFamily="var(--font-mono)">1</text>

      {/* SwapRouter */}
      <rect x={200} y={40} width={180} height={100} rx={10} fill="#c49a38" opacity={0.12} stroke="#c49a38" strokeWidth={2} />
      <text x={210} y={32} fill="#c49a38" fontSize={9} fontWeight={700}>PERIPHERY</text>
      <text x={290} y={75} textAnchor="middle" fill="#a6822e" fontSize={14} fontWeight={700} fontFamily="var(--font-mono)">SwapRouter</text>
      <text x={290} y={93} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">exactInputSingle()</text>
      <text x={290} y={106} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">encode path + payer</text>
      <text x={290} y={119} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">check amountOutMinimum</text>

      {/* Arrow 2 to Pool */}
      <line x1={290} y1={140} x2={290} y2={195} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#v3fArrowBrown)" className="animate-dash" strokeDasharray="6 4" />
      <text x={300} y={170} fill="#a68b6b" fontSize={8} fontFamily="var(--font-mono)">2. pool.swap()</text>

      {/* Pool */}
      <rect x={170} y={200} width={240} height={150} rx={10} fill="#5b8fa8" opacity={0.08} stroke="#5b8fa8" strokeWidth={2} />
      <text x={180} y={192} fill="#5b8fa8" fontSize={9} fontWeight={700}>CORE</text>
      <text x={290} y={230} textAnchor="middle" fill="#5b8fa8" fontSize={14} fontWeight={700} fontFamily="var(--font-mono)">Pool</text>
      <text x={290} y={250} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">while (amountRemaining != 0)</text>
      <text x={290} y={265} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">  nextInitializedTick()</text>
      <text x={290} y={280} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">  computeSwapStep()</text>
      <text x={290} y={295} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">  cross tick: update liquidity</text>
      <text x={290} y={315} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">transfer tokenOut to recipient</text>

      {/* Arrow 3: Callback */}
      <path d="M 410 280 Q 500 280 560 250" fill="none" stroke="#c49a38" strokeWidth={2} markerEnd="url(#v3fArrowBrown)" className="animate-dash" strokeDasharray="6 4" />
      <text x={490} y={260} textAnchor="middle" fill="#c49a38" fontSize={8} fontFamily="var(--font-mono)">3. swapCallback(amount0, amount1)</text>

      {/* Callback box */}
      <rect x={500} y={200} width={180} height={80} rx={10} fill="#c49a38" opacity={0.1} stroke="#c49a38" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={590} y={225} textAnchor="middle" fill="#a6822e" fontSize={11} fontWeight={600} fontFamily="var(--font-mono)">Callback</text>
      <text x={590} y={245} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">decode path + payer</text>
      <text x={590} y={260} textAnchor="middle" fill="#a6822e" fontSize={9} fontFamily="var(--font-mono)">pay(tokenIn, payer, pool)</text>

      {/* Arrow 4: transferFrom in callback */}
      <path d="M 590 280 Q 590 320 520 360" fill="none" stroke="#6b9e6b" strokeWidth={2} markerEnd="url(#v3fArrowGreen)" className="animate-dash" strokeDasharray="6 4" />
      <text x={580} y={320} fill="#6b9e6b" fontSize={8} fontFamily="var(--font-mono)">4. transferFrom(user, pool)</text>

      {/* Token boxes */}
      <rect x={440} y={350} width={100} height={50} rx={8} fill="#6b9e6b" opacity={0.12} stroke="#6b9e6b" strokeWidth={1.5} />
      <text x={490} y={373} textAnchor="middle" fill="#6b9e6b" fontSize={10} fontWeight={600}>Token In</text>
      <text x={490} y={389} textAnchor="middle" fill="#6b9e6b" fontSize={8} fontFamily="var(--font-mono)">ERC-20</text>

      {/* Arrow from Pool: direct transfer out */}
      <path d="M 290 350 Q 290 395 350 420" fill="none" stroke="#6b9e6b" strokeWidth={2} markerEnd="url(#v3fArrowGreen)" className="animate-dash" strokeDasharray="6 4" />
      <text x={290} y={400} fill="#6b9e6b" fontSize={8} fontFamily="var(--font-mono)">5. transfer(recipient)</text>

      <rect x={330} y={410} width={100} height={50} rx={8} fill="#6b9e6b" opacity={0.12} stroke="#6b9e6b" strokeWidth={1.5} />
      <text x={380} y={433} textAnchor="middle" fill="#6b9e6b" fontSize={10} fontWeight={600}>Token Out</text>
      <text x={380} y={449} textAnchor="middle" fill="#6b9e6b" fontSize={8} fontFamily="var(--font-mono)">ERC-20</text>

      {/* Key difference callout */}
      <rect x={20} y={410} width={250} height={70} rx={10} fill="#c46b5b" opacity={0.08} stroke="#c46b5b" strokeWidth={1.5} />
      <text x={30} y={430} fill="#c46b5b" fontSize={10} fontWeight={700}>V3 Key Difference</text>
      <text x={30} y={448} fill="#c46b5b" fontSize={9} fontFamily="var(--font-mono)">Callback-based payment: pool tells</text>
      <text x={30} y={462} fill="#c46b5b" fontSize={9} fontFamily="var(--font-mono)">router how much to pay AFTER swap</text>
    </svg>
  );
}

/* ====== V4 Flow ====== */
function V4Flow() {
  return (
    <svg viewBox="0 0 800 520" className="w-full h-auto min-w-[600px]" preserveAspectRatio="xMidYMid meet">
      <defs>
        <marker id="v4fArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#8b5cf6" />
        </marker>
        <marker id="v4fArrowBrown" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#a68b6b" />
        </marker>
        <marker id="v4fArrowGreen" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b9e6b" />
        </marker>
        <marker id="v4fArrowGold" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={5} markerHeight={5} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#c49a38" />
        </marker>
      </defs>

      {/* Step 1: Caller */}
      <rect x={20} y={30} width={140} height={60} rx={10} fill="#5b8fa8" opacity={0.15} stroke="#5b8fa8" strokeWidth={2} />
      <text x={90} y={55} textAnchor="middle" fill="#5b8fa8" fontSize={13} fontWeight={700}>Caller</text>
      <text x={90} y={75} textAnchor="middle" fill="#5b8fa8" fontSize={9} fontFamily="var(--font-mono)">implements IUnlockCallback</text>

      {/* Arrow 1 */}
      <line x1={160} y1={60} x2={215} y2={60} stroke="#a68b6b" strokeWidth={2} markerEnd="url(#v4fArrowBrown)" className="animate-dash" strokeDasharray="6 4" />
      <text x={187} y={52} textAnchor="middle" fill="#a68b6b" fontSize={8} fontFamily="var(--font-mono)">1</text>

      {/* PoolManager */}
      <rect x={220} y={20} width={350} height={80} rx={12} fill="#8b5cf6" opacity={0.06} stroke="#8b5cf6" strokeWidth={2} />
      <text x={230} y={40} fill="#8b5cf6" fontSize={10} fontWeight={700}>POOLMANAGER (Singleton)</text>
      <text x={395} y={60} textAnchor="middle" fill="#7c3aed" fontSize={13} fontWeight={700} fontFamily="var(--font-mono)">unlock(data)</text>
      <text x={395} y={78} textAnchor="middle" fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">Lock.unlock() then IUnlockCallback(msg.sender).unlockCallback(data)</text>

      {/* Arrow 2: callback */}
      <line x1={395} y1={100} x2={395} y2={135} stroke="#8b5cf6" strokeWidth={2} markerEnd="url(#v4fArrow)" className="animate-dash" strokeDasharray="6 4" />
      <text x={405} y={120} fill="#8b5cf6" fontSize={8} fontFamily="var(--font-mono)">2. unlockCallback()</text>

      {/* Callback scope */}
      <rect x={120} y={140} width={560} height={200} rx={12} fill="#c49a38" opacity={0.06} stroke="#c49a38" strokeWidth={2} strokeDasharray="6 3" />
      <text x={130} y={160} fill="#c49a38" fontSize={10} fontWeight={700}>INSIDE CALLBACK (flash accounting active)</text>

      {/* Hooks - beforeSwap */}
      <rect x={580} y={170} width={120} height={50} rx={8} fill="#c49a38" opacity={0.12} stroke="#c49a38" strokeWidth={1.5} />
      <text x={640} y={192} textAnchor="middle" fill="#a6822e" fontSize={10} fontWeight={600} fontFamily="var(--font-mono)">Hooks</text>
      <text x={640} y={207} textAnchor="middle" fill="#a6822e" fontSize={8} fontFamily="var(--font-mono)">beforeSwap()</text>

      {/* swap() call */}
      <rect x={150} y={175} width={200} height={70} rx={8} fill="#8b5cf6" opacity={0.08} stroke="#8b5cf6" strokeWidth={1.5} />
      <text x={250} y={198} textAnchor="middle" fill="#7c3aed" fontSize={12} fontWeight={700} fontFamily="var(--font-mono)">swap(key, params)</text>
      <text x={250} y={215} textAnchor="middle" fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">Pool.swap() -- tick loop</text>
      <text x={250} y={230} textAnchor="middle" fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">deltas accumulated (no transfers)</text>

      {/* Arrow: swap to hooks */}
      <line x1={350} y1={195} x2={575} y2={195} stroke="#c49a38" strokeWidth={1.5} markerEnd="url(#v4fArrowGold)" strokeDasharray="4 3" />
      <text x={460} y={188} fill="#c49a38" fontSize={8} fontFamily="var(--font-mono)">3. hook calls</text>

      {/* afterSwap hooks */}
      <rect x={580} y={240} width={120} height={40} rx={8} fill="#c49a38" opacity={0.12} stroke="#c49a38" strokeWidth={1.5} />
      <text x={640} y={258} textAnchor="middle" fill="#a6822e" fontSize={10} fontWeight={600} fontFamily="var(--font-mono)">afterSwap()</text>
      <text x={640} y={272} textAnchor="middle" fill="#a6822e" fontSize={8} fontFamily="var(--font-mono)">can return delta</text>

      {/* settle/take */}
      <rect x={150} y={265} width={200} height={60} rx={8} fill="#6b9e6b" opacity={0.1} stroke="#6b9e6b" strokeWidth={1.5} />
      <text x={250} y={288} textAnchor="middle" fill="#6b9e6b" fontSize={11} fontWeight={600} fontFamily="var(--font-mono)">settle() + take()</text>
      <text x={250} y={305} textAnchor="middle" fill="#6b9e6b" fontSize={9} fontFamily="var(--font-mono)">4. resolve all currency deltas</text>

      {/* Arrow back to PoolManager */}
      <line x1={395} y1={340} x2={395} y2={375} stroke="#8b5cf6" strokeWidth={2} markerEnd="url(#v4fArrow)" className="animate-dash" strokeDasharray="6 4" />
      <text x={405} y={360} fill="#8b5cf6" fontSize={8} fontFamily="var(--font-mono)">5. callback returns</text>

      {/* Final check */}
      <rect x={220} y={380} width={350} height={60} rx={12} fill="#8b5cf6" opacity={0.06} stroke="#8b5cf6" strokeWidth={2} />
      <text x={395} y={405} textAnchor="middle" fill="#7c3aed" fontSize={12} fontWeight={700} fontFamily="var(--font-mono)">NonzeroDeltaCount == 0 ?</text>
      <text x={395} y={425} textAnchor="middle" fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">If no: revert CurrencyNotSettled(). If yes: Lock.lock() and return.</text>

      {/* Token transfer callout */}
      <rect x={20} y={450} width={300} height={55} rx={10} fill="#6b9e6b" opacity={0.08} stroke="#6b9e6b" strokeWidth={1.5} />
      <text x={30} y={468} fill="#6b9e6b" fontSize={10} fontWeight={700}>V4 Key Difference</text>
      <text x={30} y={485} fill="#6b9e6b" fontSize={9} fontFamily="var(--font-mono)">No intermediate token transfers. Only ERC20</text>
      <text x={30} y={498} fill="#6b9e6b" fontSize={9} fontFamily="var(--font-mono)">moves happen in settle()/take() at the end.</text>

      {/* EIP-1153 callout */}
      <rect x={380} y={450} width={300} height={55} rx={10} fill="#8b5cf6" opacity={0.05} stroke="#8b5cf6" strokeWidth={1.5} />
      <text x={390} y={468} fill="#7c3aed" fontSize={10} fontWeight={700}>EIP-1153 Transient Storage</text>
      <text x={390} y={485} fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">Currency deltas tracked in transient storage</text>
      <text x={390} y={498} fill="#7c3aed" fontSize={9} fontFamily="var(--font-mono)">Auto-cleared at end of transaction. Zero gas cleanup.</text>
    </svg>
  );
}
