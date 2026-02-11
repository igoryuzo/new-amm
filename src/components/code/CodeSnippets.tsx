"use client";

import { useState } from "react";
import { Highlight, themes } from "prism-react-renderer";

interface Snippet {
  label: string;
  language: string;
  code: string;
  insight: string;
}

const snippets: Snippet[] = [
  {
    label: "getAmountOut()",
    language: "solidity",
    code: `// UniswapV2Library.sol
function getAmountOut(
    uint amountIn,
    uint reserveIn,
    uint reserveOut
) internal pure returns (uint amountOut) {
    require(amountIn > 0, 'INSUFFICIENT_INPUT_AMOUNT');
    require(reserveIn > 0 && reserveOut > 0, 'INSUFFICIENT_LIQUIDITY');

    // Apply 0.3% fee: multiply by 997/1000
    uint amountInWithFee = amountIn * 997;
    uint numerator = amountInWithFee * reserveOut;
    uint denominator = (reserveIn * 1000) + amountInWithFee;

    amountOut = numerator / denominator;
}`,
    insight:
      "This is the constant product formula solved for amountOut, with the 0.3% fee baked in via integer math (997/1000). No floating point needed — the fee is collected by simply giving the user slightly less output than the pure x·y=k curve would suggest.",
  },
  {
    label: "swap()",
    language: "solidity",
    code: `// UniswapV2Pair.sol
function swap(
    uint amount0Out,
    uint amount1Out,
    address to,
    bytes calldata data
) external lock {
    require(amount0Out > 0 || amount1Out > 0, 'INSUFFICIENT_OUTPUT');

    (uint112 _reserve0, uint112 _reserve1,) = getReserves();
    require(amount0Out < _reserve0 && amount1Out < _reserve1, 'INSUFFICIENT_LIQ');

    // Optimistic transfer: send tokens FIRST
    if (amount0Out > 0) _safeTransfer(token0, to, amount0Out);
    if (amount1Out > 0) _safeTransfer(token1, to, amount1Out);

    // Flash swap callback (if data.length > 0)
    if (data.length > 0)
        IUniswapV2Callee(to).uniswapV2Call(msg.sender, amount0Out, amount1Out, data);

    // Check invariant: new_k >= old_k (accounting for fee)
    uint balance0 = IERC20(token0).balanceOf(address(this));
    uint balance1 = IERC20(token1).balanceOf(address(this));

    // Fee check: balance0 * balance1 >= reserve0 * reserve1
    // adjusted for the 0.3% fee on input amounts
    uint balance0Adjusted = (balance0 * 1000) - (amount0In * 3);
    uint balance1Adjusted = (balance1 * 1000) - (amount1In * 3);
    require(
        balance0Adjusted * balance1Adjusted >=
        uint(_reserve0) * uint(_reserve1) * (1000**2),
        'K'
    );

    _update(balance0, balance1, _reserve0, _reserve1);
    emit Swap(msg.sender, amount0In, amount1In, amount0Out, amount1Out, to);
}`,
    insight:
      'The "optimistic transfer" pattern is the most elegant part of Uniswap V2. Tokens are sent BEFORE validation — if the invariant check fails, the entire transaction reverts (including the transfers). This enables flash swaps: borrow tokens, use them in the callback, and repay in the same transaction.',
  },
  {
    label: "mint()",
    language: "solidity",
    code: `// UniswapV2Pair.sol — Adding Liquidity
function mint(address to) external lock returns (uint liquidity) {
    (uint112 _reserve0, uint112 _reserve1,) = getReserves();
    uint balance0 = IERC20(token0).balanceOf(address(this));
    uint balance1 = IERC20(token1).balanceOf(address(this));

    // How much was deposited? (tokens sent before calling mint)
    uint amount0 = balance0 - _reserve0;
    uint amount1 = balance1 - _reserve1;

    uint _totalSupply = totalSupply;
    if (_totalSupply == 0) {
        // First deposit: liquidity = sqrt(amount0 * amount1) - MINIMUM_LIQUIDITY
        liquidity = Math.sqrt(amount0 * amount1) - MINIMUM_LIQUIDITY;
        _mint(address(0), MINIMUM_LIQUIDITY); // permanently lock
    } else {
        // Proportional: min of both ratios to prevent manipulation
        liquidity = Math.min(
            (amount0 * _totalSupply) / _reserve0,
            (amount1 * _totalSupply) / _reserve1
        );
    }

    require(liquidity > 0, 'INSUFFICIENT_LIQUIDITY_MINTED');
    _mint(to, liquidity);
    _update(balance0, balance1, _reserve0, _reserve1);
}`,
    insight:
      "MINIMUM_LIQUIDITY (1000 wei) is permanently locked on first deposit to prevent the pool from ever being fully drained. The min() on subsequent deposits means if you provide tokens in the wrong ratio, you get LP tokens based on the lesser amount — the excess is a donation to existing LPs.",
  },
  {
    label: "burn()",
    language: "solidity",
    code: `// UniswapV2Pair.sol — Removing Liquidity
function burn(address to) external lock returns (uint amount0, uint amount1) {
    (uint112 _reserve0, uint112 _reserve1,) = getReserves();
    address _token0 = token0;
    address _token1 = token1;
    uint balance0 = IERC20(_token0).balanceOf(address(this));
    uint balance1 = IERC20(_token1).balanceOf(address(this));

    // LP tokens were sent to the pair before calling burn
    uint liquidity = balanceOf[address(this)];
    uint _totalSupply = totalSupply;

    // Pro-rata share of ACTUAL balances (includes accumulated fees)
    amount0 = (liquidity * balance0) / _totalSupply;
    amount1 = (liquidity * balance1) / _totalSupply;

    require(amount0 > 0 && amount1 > 0, 'INSUFFICIENT_LIQUIDITY_BURNED');

    _burn(address(this), liquidity);
    _safeTransfer(_token0, to, amount0);
    _safeTransfer(_token1, to, amount1);

    _update(
        IERC20(_token0).balanceOf(address(this)),
        IERC20(_token1).balanceOf(address(this)),
        _reserve0, _reserve1
    );
}`,
    insight:
      "LPs earn fees implicitly: since fees increase k (reserves grow), the pro-rata share of actual balances is always >= what was deposited. No separate fee claiming needed. The burn uses balanceOf(address(this)) — actual balances — not stored reserves, capturing all accumulated fees.",
  },
  {
    label: "createPair()",
    language: "solidity",
    code: `// UniswapV2Factory.sol
function createPair(
    address tokenA,
    address tokenB
) external returns (address pair) {
    require(tokenA != tokenB, 'IDENTICAL_ADDRESSES');

    // Sort tokens to create canonical pair
    (address token0, address token1) = tokenA < tokenB
        ? (tokenA, tokenB)
        : (tokenB, tokenA);

    require(token0 != address(0), 'ZERO_ADDRESS');
    require(getPair[token0][token1] == address(0), 'PAIR_EXISTS');

    // Deploy with CREATE2 for deterministic addresses
    bytes memory bytecode = type(UniswapV2Pair).creationCode;
    bytes32 salt = keccak256(abi.encodePacked(token0, token1));
    assembly {
        pair := create2(0, add(bytecode, 32), mload(bytecode), salt)
    }

    // Initialize and register
    IUniswapV2Pair(pair).initialize(token0, token1);
    getPair[token0][token1] = pair;
    getPair[token1][token0] = pair; // populate reverse mapping
    allPairs.push(pair);
}`,
    insight:
      "CREATE2 makes pair addresses deterministic: address = hash(factory, salt, bytecode). Since salt = hash(token0, token1), anyone can compute a pair's address off-chain without querying the factory. Token sorting ensures (DAI, ETH) and (ETH, DAI) resolve to the same pair.",
  },
];

// Custom warm theme for prism
const warmTheme = {
  plain: {
    color: "#4a3520",
    backgroundColor: "#fdf8f0",
  },
  styles: [
    { types: ["comment", "prolog"], style: { color: "#a68b6b", fontStyle: "italic" as const } },
    { types: ["keyword", "builtin"], style: { color: "#8b6f47", fontWeight: "bold" as const } },
    { types: ["function"], style: { color: "#6b4f2e" } },
    { types: ["string", "char"], style: { color: "#6b9e6b" } },
    { types: ["number"], style: { color: "#c49a38" } },
    { types: ["operator", "punctuation"], style: { color: "#a68b6b" } },
    { types: ["class-name", "type"], style: { color: "#5b8fa8" } },
    { types: ["variable", "property"], style: { color: "#4a3520" } },
  ],
};

export function CodeSnippets() {
  const [activeTab, setActiveTab] = useState(0);
  const snippet = snippets[activeTab];

  return (
    <section>
      <h2 className="text-2xl font-bold text-brown-700 mb-2">
        Solidity Implementation
      </h2>
      <p className="text-brown-400 mb-6 max-w-2xl">
        How the constant product formula translates to production Solidity —
        with the design patterns that make it gas-efficient and secure.
      </p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-4">
        {snippets.map((s, i) => (
          <button
            key={s.label}
            onClick={() => setActiveTab(i)}
            className={`px-3 py-1.5 text-sm font-mono rounded-lg transition-colors ${
              i === activeTab
                ? "bg-brown-500 text-cream-50"
                : "bg-cream-200 text-brown-500 hover:bg-cream-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Code block */}
      <div className="rounded-xl border border-cream-300 overflow-hidden">
        <Highlight
          theme={warmTheme}
          code={snippet.code}
          language="solidity"
        >
          {({ style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className="overflow-x-auto p-5 text-sm leading-relaxed font-mono"
              style={style}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  <span className="inline-block w-8 text-right mr-4 text-brown-300/50 select-none text-xs">
                    {i + 1}
                  </span>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>

        {/* Key Insight callout */}
        <div className="bg-gold-400/10 border-t border-cream-300 px-5 py-4">
          <div className="flex gap-2">
            <span className="text-gold-500 font-bold text-sm shrink-0">
              Key Insight
            </span>
            <p className="text-sm text-brown-500 leading-relaxed">
              {snippet.insight}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
