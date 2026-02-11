import type { UniswapVersion } from "@/lib/versions";

export interface ContractInfo {
  title: string;
  layer: "Core" | "Periphery" | "Singleton" | "Extension" | "Library";
  responsibilities: string[];
  keyFunctions: string[];
  insight: string;
}

export interface Tradeoff {
  dimension: string;
  left: string;
  right: string;
}

export const contractsByVersion: Record<UniswapVersion, ContractInfo[]> = {
  v2: [
    {
      title: "Factory",
      layer: "Core",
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
      layer: "Core",
      responsibilities: [
        "Holds token reserves and implements x\u00b7y=k invariant",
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
      layer: "Periphery",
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
  ],
  v3: [
    {
      title: "Factory",
      layer: "Core",
      responsibilities: [
        "Creates pools for 3 fee tiers (500/3000/10000 bps)",
        "Maps fee amounts to tick spacing via enableFeeAmount()",
        "Deploys pools via UniswapV3PoolDeployer",
      ],
      keyFunctions: ["createPool()", "enableFeeAmount()", "setOwner()"],
      insight:
        "V3 factory supports multiple pools per token pair — one for each fee tier. Lower fees mean tighter tick spacing for more granular positions, while higher fees use wider spacing for lower gas costs.",
    },
    {
      title: "Pool",
      layer: "Core",
      responsibilities: [
        "Concentrated liquidity in user-defined tick ranges",
        "Swap loop crosses ticks via bitmap, adjusting active liquidity",
        "Positions identified by (owner, tickLower, tickUpper)",
        "On-chain oracle via observations array",
      ],
      keyFunctions: ["swap()", "mint()", "burn()", "collect()", "flash()"],
      insight:
        "Each tick stores a liquidityNet value — the net change in active liquidity when the price crosses that tick. The tick bitmap allows efficient lookup of the next initialized tick, enabling O(1) per tick-crossing step.",
    },
    {
      title: "SwapRouter",
      layer: "Periphery",
      responsibilities: [
        "exactInputSingle/exactInput for exact input swaps",
        "exactOutputSingle/exactOutput for exact output swaps",
        "Multi-hop path encoding (token+fee+token+fee+...)",
        "Callback-based token payment (uniswapV3SwapCallback)",
      ],
      keyFunctions: [
        "exactInputSingle()",
        "exactInput()",
        "exactOutputSingle()",
        "exactOutput()",
      ],
      insight:
        "V3's router uses callbacks instead of pre-transfers. The path is encoded as packed bytes (token0, fee, token1, fee, token2...) enabling multi-hop without intermediate token approvals.",
    },
    {
      title: "NonfungiblePositionManager",
      layer: "Periphery",
      responsibilities: [
        "Wraps LP positions as ERC-721 NFTs with tickLower/tickUpper",
        "Manages position lifecycle: mint, increase, decrease, collect",
        "Each NFT represents a unique (pool, tickLower, tickUpper) position",
      ],
      keyFunctions: [
        "mint()",
        "increaseLiquidity()",
        "decreaseLiquidity()",
        "collect()",
      ],
      insight:
        "Unlike V2's fungible ERC-20 LP tokens, V3 positions are non-fungible because each LP chooses a unique price range. The NFT position manager wraps the core pool's raw position tracking into user-friendly ERC-721 tokens.",
    },
  ],
  v4: [
    {
      title: "PoolManager",
      layer: "Singleton",
      responsibilities: [
        "All pool state lives in one contract — no separate pool deploys",
        "Flash accounting via EIP-1153 transient storage",
        "unlock()/settle()/take() pattern for all token movements",
        "Delegates to Pool library for core math",
      ],
      keyFunctions: [
        "initialize()",
        "unlock()",
        "swap()",
        "modifyLiquidity()",
        "settle()",
        "take()",
      ],
      insight:
        "The singleton pattern eliminates inter-contract calls between pools, saving ~15k gas per hop in multi-hop swaps. Token transfers are batched at the end of the unlock callback — intermediate hops only update accounting, not balances.",
    },
    {
      title: "Hooks",
      layer: "Extension",
      responsibilities: [
        "14 permission bits encoded in the hook contract's address",
        "Lifecycle callbacks: before/after initialize, swap, modifyLiquidity, donate",
        "Return-delta hooks can modify swap/LP amounts",
        "Dynamic LP fee override via beforeSwap return value",
      ],
      keyFunctions: [
        "beforeSwap()",
        "afterSwap()",
        "beforeModifyLiquidity()",
        "afterModifyLiquidity()",
        "callHook()",
        "hasPermission()",
      ],
      insight:
        "Hook addresses are mined via CREATE2 so that the least significant 14 bits encode which callbacks are active. This means permission checking is a single bitmask — no storage reads. Hooks can implement custom logic like dynamic fees, TWAMM, limit orders, or MEV redistribution.",
    },
    {
      title: "Pool Library",
      layer: "Library",
      responsibilities: [
        "State struct: slot0, feeGrowthGlobal, liquidity, ticks, positions",
        "Core swap loop with tick-crossing logic",
        "modifyLiquidity for position management",
        "crossTick for fee accumulator flipping",
      ],
      keyFunctions: [
        "swap()",
        "modifyLiquidity()",
        "initialize()",
        "crossTick()",
        "donate()",
      ],
      insight:
        "By making Pool a library instead of a contract, V4 avoids DELEGATECALL overhead and enables the PoolManager to manipulate all pool state directly. The swap logic is nearly identical to V3 but integrates with the singleton's flash accounting system.",
    },
  ],
};

export const tradeoffsByVersion: Record<UniswapVersion, { leftLabel: string; rightLabel: string; rows: Tradeoff[] }> = {
  v2: {
    leftLabel: "Core",
    rightLabel: "Periphery",
    rows: [
      {
        dimension: "Gas Efficiency",
        left: "Optimistic transfers save ~30% gas vs approve pattern",
        right: "Extra hop adds overhead but enables safety checks",
      },
      {
        dimension: "Immutability",
        left: "Factory + Pair contracts cannot be upgraded after deploy",
        right: "Router can be replaced; old versions still work",
      },
      {
        dimension: "Security Surface",
        left: "Minimal attack surface — only holds reserves",
        right: "More complex but cannot steal funds (stateless)",
      },
      {
        dimension: "Composability",
        left: "Any contract can call Pair.swap() directly",
        right: "Router handles common patterns; power users bypass it",
      },
    ],
  },
  v3: {
    leftLabel: "Capital Efficiency",
    rightLabel: "Complexity Cost",
    rows: [
      {
        dimension: "Liquidity Utilization",
        left: "~4000x capital efficiency in tight ranges vs V2",
        right: "LPs must actively manage positions or risk going out-of-range",
      },
      {
        dimension: "Fee Tiers",
        left: "Multiple fee tiers (0.05%, 0.3%, 1%) match asset volatility",
        right: "Liquidity fragmented across tiers; routing is more complex",
      },
      {
        dimension: "LP Experience",
        left: "Can earn more fees per dollar of capital deployed",
        right: "Impermanent loss amplified; positions require active rebalancing",
      },
      {
        dimension: "Oracle",
        left: "Built-in geometric mean TWAP with configurable depth",
        right: "Observation array consumes storage; cardinality must be expanded",
      },
    ],
  },
  v4: {
    leftLabel: "Singleton Benefits",
    rightLabel: "New Paradigm Costs",
    rows: [
      {
        dimension: "Gas Savings",
        left: "~99% cheaper pool creation; ~15k saved per multi-hop",
        right: "Flash accounting adds cognitive complexity for integrators",
      },
      {
        dimension: "Extensibility",
        left: "Hooks enable arbitrary logic: dynamic fees, TWAMM, limit orders",
        right: "Hook code is external — bugs in hooks affect the pool",
      },
      {
        dimension: "Upgradeability",
        left: "No migration needed — singleton holds all state forever",
        right: "Single contract is a larger target; bug affects all pools",
      },
      {
        dimension: "Developer Experience",
        left: "Rich hook lifecycle with 14 callback points",
        right: "CREATE2 address mining required for hook permission bits",
      },
    ],
  },
};
