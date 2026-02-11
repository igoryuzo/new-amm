import type { UniswapVersion } from "@/lib/versions";

export interface Snippet {
  label: string;
  language: string;
  code: string;
  insight: string;
}

export const snippetsByVersion: Record<UniswapVersion, Snippet[]> = {
  v2: [
    {
      label: "getAmountOut()",
      language: "solidity",
      code: `// UniswapV2Library.sol
// given an input amount of an asset and pair reserves, returns the maximum output amount of the other asset
function getAmountOut(uint amountIn, uint reserveIn, uint reserveOut) internal pure returns (uint amountOut) {
    require(amountIn > 0, 'UniswapV2Library: INSUFFICIENT_INPUT_AMOUNT');
    require(reserveIn > 0 && reserveOut > 0, 'UniswapV2Library: INSUFFICIENT_LIQUIDITY');
    uint amountInWithFee = amountIn.mul(997);
    uint numerator = amountInWithFee.mul(reserveOut);
    uint denominator = reserveIn.mul(1000).add(amountInWithFee);
    amountOut = numerator / denominator;
}`,
      insight:
        "This is the constant product formula solved for amountOut, with the 0.3% fee baked in via integer math (997/1000). Uses SafeMath's .mul() and .add() — no floating point needed. The fee is collected by giving the user slightly less output than the pure x\u00b7y=k curve would suggest.",
    },
    {
      label: "swap()",
      language: "solidity",
      code: `// UniswapV2Pair.sol
// this low-level function should be called from a contract which performs important safety checks
function swap(uint amount0Out, uint amount1Out, address to, bytes calldata data) external lock {
    require(amount0Out > 0 || amount1Out > 0, 'UniswapV2: INSUFFICIENT_OUTPUT_AMOUNT');
    (uint112 _reserve0, uint112 _reserve1,) = getReserves(); // gas savings
    require(amount0Out < _reserve0 && amount1Out < _reserve1, 'UniswapV2: INSUFFICIENT_LIQUIDITY');

    uint balance0;
    uint balance1;
    { // scope for _token{0,1}, avoids stack too deep errors
    address _token0 = token0;
    address _token1 = token1;
    require(to != _token0 && to != _token1, 'UniswapV2: INVALID_TO');
    if (amount0Out > 0) _safeTransfer(_token0, to, amount0Out); // optimistically transfer tokens
    if (amount1Out > 0) _safeTransfer(_token1, to, amount1Out); // optimistically transfer tokens
    if (data.length > 0) IUniswapV2Callee(to).uniswapV2Call(msg.sender, amount0Out, amount1Out, data);
    balance0 = IERC20(_token0).balanceOf(address(this));
    balance1 = IERC20(_token1).balanceOf(address(this));
    }
    uint amount0In = balance0 > _reserve0 - amount0Out ? balance0 - (_reserve0 - amount0Out) : 0;
    uint amount1In = balance1 > _reserve1 - amount1Out ? balance1 - (_reserve1 - amount1Out) : 0;
    require(amount0In > 0 || amount1In > 0, 'UniswapV2: INSUFFICIENT_INPUT_AMOUNT');
    { // scope for reserve{0,1}Adjusted, avoids stack too deep errors
    uint balance0Adjusted = balance0.mul(1000).sub(amount0In.mul(3));
    uint balance1Adjusted = balance1.mul(1000).sub(amount1In.mul(3));
    require(balance0Adjusted.mul(balance1Adjusted) >= uint(_reserve0).mul(_reserve1).mul(1000**2), 'UniswapV2: K');
    }

    _update(balance0, balance1, _reserve0, _reserve1);
    emit Swap(msg.sender, amount0In, amount1In, amount0Out, amount1Out, to);
}`,
      insight:
        'The "optimistic transfer" pattern: tokens are sent BEFORE validation via scoped blocks to avoid stack-too-deep errors. If the invariant check fails, the entire transaction reverts. The amountIn is inferred from balance changes, enabling flash swaps via the uniswapV2Call callback.',
    },
    {
      label: "mint()",
      language: "solidity",
      code: `// UniswapV2Pair.sol
// this low-level function should be called from a contract which performs important safety checks
function mint(address to) external lock returns (uint liquidity) {
    (uint112 _reserve0, uint112 _reserve1,) = getReserves(); // gas savings
    uint balance0 = IERC20(token0).balanceOf(address(this));
    uint balance1 = IERC20(token1).balanceOf(address(this));
    uint amount0 = balance0.sub(_reserve0);
    uint amount1 = balance1.sub(_reserve1);

    bool feeOn = _mintFee(_reserve0, _reserve1);
    uint _totalSupply = totalSupply; // gas savings, must be defined here since totalSupply can update in _mintFee
    if (_totalSupply == 0) {
        liquidity = Math.sqrt(amount0.mul(amount1)).sub(MINIMUM_LIQUIDITY);
       _mint(address(0), MINIMUM_LIQUIDITY); // permanently lock the first MINIMUM_LIQUIDITY tokens
    } else {
        liquidity = Math.min(amount0.mul(_totalSupply) / _reserve0, amount1.mul(_totalSupply) / _reserve1);
    }
    require(liquidity > 0, 'UniswapV2: INSUFFICIENT_LIQUIDITY_MINTED');
    _mint(to, liquidity);

    _update(balance0, balance1, _reserve0, _reserve1);
    if (feeOn) kLast = uint(reserve0).mul(reserve1); // reserve0 and reserve1 are up-to-date
    emit Mint(msg.sender, amount0, amount1);
}`,
      insight:
        "MINIMUM_LIQUIDITY (10**3 = 1000 wei) is permanently locked on first deposit to prevent the pool from being fully drained. The _mintFee call handles protocol fee accrual by minting LP tokens to feeTo. On subsequent deposits, Math.min() means excess tokens in the wrong ratio are donated to existing LPs.",
    },
    {
      label: "burn()",
      language: "solidity",
      code: `// UniswapV2Pair.sol
// this low-level function should be called from a contract which performs important safety checks
function burn(address to) external lock returns (uint amount0, uint amount1) {
    (uint112 _reserve0, uint112 _reserve1,) = getReserves(); // gas savings
    address _token0 = token0;                                // gas savings
    address _token1 = token1;                                // gas savings
    uint balance0 = IERC20(_token0).balanceOf(address(this));
    uint balance1 = IERC20(_token1).balanceOf(address(this));
    uint liquidity = balanceOf[address(this)];

    bool feeOn = _mintFee(_reserve0, _reserve1);
    uint _totalSupply = totalSupply; // gas savings, must be defined here since totalSupply can update in _mintFee
    amount0 = liquidity.mul(balance0) / _totalSupply; // using balances ensures pro-rata distribution
    amount1 = liquidity.mul(balance1) / _totalSupply; // using balances ensures pro-rata distribution
    require(amount0 > 0 && amount1 > 0, 'UniswapV2: INSUFFICIENT_LIQUIDITY_BURNED');
    _burn(address(this), liquidity);
    _safeTransfer(_token0, to, amount0);
    _safeTransfer(_token1, to, amount1);
    balance0 = IERC20(_token0).balanceOf(address(this));
    balance1 = IERC20(_token1).balanceOf(address(this));

    _update(balance0, balance1, _reserve0, _reserve1);
    if (feeOn) kLast = uint(reserve0).mul(reserve1); // reserve0 and reserve1 are up-to-date
    emit Burn(msg.sender, amount0, amount1, to);
}`,
      insight:
        "LPs earn fees implicitly: since swap fees increase actual balances beyond stored reserves, the pro-rata share uses balanceOf(address(this)) — actual balances — not stored reserves. The _mintFee + kLast pattern handles protocol fee accrual, and balance is re-read after transfer for the _update call.",
    },
    {
      label: "createPair()",
      language: "solidity",
      code: `// UniswapV2Factory.sol
function createPair(address tokenA, address tokenB) external returns (address pair) {
    require(tokenA != tokenB, 'UniswapV2: IDENTICAL_ADDRESSES');
    (address token0, address token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
    require(token0 != address(0), 'UniswapV2: ZERO_ADDRESS');
    require(getPair[token0][token1] == address(0), 'UniswapV2: PAIR_EXISTS'); // single check is sufficient
    bytes memory bytecode = type(UniswapV2Pair).creationCode;
    bytes32 salt = keccak256(abi.encodePacked(token0, token1));
    assembly {
        pair := create2(0, add(bytecode, 32), mload(bytecode), salt)
    }
    IUniswapV2Pair(pair).initialize(token0, token1);
    getPair[token0][token1] = pair;
    getPair[token1][token0] = pair; // populate mapping in the reverse direction
    allPairs.push(pair);
    emit PairCreated(token0, token1, pair, allPairs.length);
}`,
      insight:
        "CREATE2 makes pair addresses deterministic: address = hash(0xff, factory, salt, initCodeHash). Since salt = keccak256(token0, token1), anyone can compute a pair's address off-chain without querying the factory. Token sorting ensures (DAI, ETH) and (ETH, DAI) resolve to the same pair.",
    },
  ],
  v3: [
    {
      label: "swap()",
      language: "solidity",
      code: `// UniswapV3Pool.sol — tick-crossing swap loop (core excerpt)
function swap(
    address recipient,
    bool zeroForOne,
    int256 amountSpecified,
    uint160 sqrtPriceLimitX96,
    bytes calldata data
) external override noDelegateCall returns (int256 amount0, int256 amount1) {
    require(amountSpecified != 0, 'AS');
    Slot0 memory slot0Start = slot0;
    require(slot0Start.unlocked, 'LOK');

    slot0.unlocked = false;
    bool exactInput = amountSpecified > 0;
    SwapState memory state = SwapState({
        amountSpecifiedRemaining: amountSpecified,
        amountCalculated: 0,
        sqrtPriceX96: slot0Start.sqrtPriceX96,
        tick: slot0Start.tick,
        feeGrowthGlobalX128: zeroForOne ? feeGrowthGlobal0X128 : feeGrowthGlobal1X128,
        protocolFee: 0,
        liquidity: liquidity
    });

    // continue swapping as long as we haven't used the entire input/output and haven't reached the price limit
    while (state.amountSpecifiedRemaining != 0 && state.sqrtPriceX96 != sqrtPriceLimitX96) {
        StepComputations memory step;
        step.sqrtPriceStartX96 = state.sqrtPriceX96;

        (step.tickNext, step.initialized) = tickBitmap.nextInitializedTickWithinOneWord(
            state.tick, tickSpacing, zeroForOne
        );
        step.sqrtPriceNextX96 = TickMath.getSqrtRatioAtTick(step.tickNext);

        (state.sqrtPriceX96, step.amountIn, step.amountOut, step.feeAmount) = SwapMath.computeSwapStep(
            state.sqrtPriceX96,
            (zeroForOne ? step.sqrtPriceNextX96 < sqrtPriceLimitX96 : step.sqrtPriceNextX96 > sqrtPriceLimitX96)
                ? sqrtPriceLimitX96 : step.sqrtPriceNextX96,
            state.liquidity,
            state.amountSpecifiedRemaining,
            fee
        );

        // shift tick if we reached the next price
        if (state.sqrtPriceX96 == step.sqrtPriceNextX96) {
            if (step.initialized) {
                int128 liquidityNet = ticks.cross(step.tickNext, ...);
                if (zeroForOne) liquidityNet = -liquidityNet;
                state.liquidity = LiquidityMath.addDelta(state.liquidity, liquidityNet);
            }
            state.tick = zeroForOne ? step.tickNext - 1 : step.tickNext;
        } else if (state.sqrtPriceX96 != step.sqrtPriceStartX96) {
            state.tick = TickMath.getTickAtSqrtRatio(state.sqrtPriceX96);
        }
    }
    // ... update storage, do transfers via callback, emit Swap
    slot0.unlocked = true;
}`,
      insight:
        "The swap loop steps through initialized ticks one at a time via the tick bitmap. At each step, SwapMath.computeSwapStep fills as much of the remaining amount as possible within the current tick range. When a tick boundary is crossed, the liquidity is updated by adding/subtracting the tick's liquidityNet.",
    },
    {
      label: "mint()",
      language: "solidity",
      code: `// UniswapV3Pool.sol — concentrated liquidity position
function mint(
    address recipient,
    int24 tickLower,
    int24 tickUpper,
    uint128 amount,
    bytes calldata data
) external override lock returns (uint256 amount0, uint256 amount1) {
    require(amount > 0);
    (, int256 amount0Int, int256 amount1Int) =
        _modifyPosition(
            ModifyPositionParams({
                owner: recipient,
                tickLower: tickLower,
                tickUpper: tickUpper,
                liquidityDelta: int256(amount).toInt128()
            })
        );

    amount0 = uint256(amount0Int);
    amount1 = uint256(amount1Int);

    uint256 balance0Before;
    uint256 balance1Before;
    if (amount0 > 0) balance0Before = balance0();
    if (amount1 > 0) balance1Before = balance1();
    IUniswapV3MintCallback(msg.sender).uniswapV3MintCallback(amount0, amount1, data);
    if (amount0 > 0) require(balance0Before.add(amount0) <= balance0(), 'M0');
    if (amount1 > 0) require(balance1Before.add(amount1) <= balance1(), 'M1');

    emit Mint(msg.sender, recipient, tickLower, tickUpper, amount, amount0, amount1);
}`,
      insight:
        "Unlike V2's full-range liquidity, V3 LPs specify a [tickLower, tickUpper] range. The amounts owed depend on where the current price is relative to the range. A callback pattern (uniswapV3MintCallback) replaces V2's \"send tokens first\" — the pool tells you how much to pay, and verifies balances after.",
    },
    {
      label: "createPool()",
      language: "solidity",
      code: `// UniswapV3Factory.sol
function createPool(
    address tokenA,
    address tokenB,
    uint24 fee
) external override noDelegateCall returns (address pool) {
    require(tokenA != tokenB);
    (address token0, address token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
    require(token0 != address(0));
    int24 tickSpacing = feeAmountTickSpacing[fee];
    require(tickSpacing != 0);
    require(getPool[token0][token1][fee] == address(0));
    pool = deploy(address(this), token0, token1, fee, tickSpacing);
    getPool[token0][token1][fee] = pool;
    // populate mapping in the reverse direction, deliberate choice to avoid the cost of comparing addresses
    getPool[token1][token0][fee] = pool;
    emit PoolCreated(token0, token1, fee, tickSpacing, pool);
}`,
      insight:
        "V3 adds a fee tier dimension: the same token pair can have multiple pools at different fee levels (500, 3000, 10000 bps). Each fee tier maps to a tickSpacing that controls the granularity of liquidity positions — lower fees = smaller ticks = more precise but more gas-expensive positions.",
    },
    {
      label: "exactInputSingle()",
      language: "solidity",
      code: `// SwapRouter.sol — V3 periphery
function exactInputSingle(ExactInputSingleParams calldata params)
    external
    payable
    override
    checkDeadline(params.deadline)
    returns (uint256 amountOut)
{
    amountOut = exactInputInternal(
        params.amountIn,
        params.recipient == address(0) ? address(this) : params.recipient,
        params.sqrtPriceLimitX96,
        SwapCallbackData({path: abi.encodePacked(params.tokenIn, params.fee, params.tokenOut), payer: msg.sender})
    );
    require(amountOut >= params.amountOutMinimum, 'Too little received');
}

// In the callback:
function uniswapV3SwapCallback(int256 amount0Delta, int256 amount1Delta, bytes calldata _data) external override {
    // ... decode path, verify pool address
    // pay the pool for the swap
    pay(tokenIn, data.payer, msg.sender, amountToPay);
}`,
      insight:
        "The V3 periphery uses an encoded path (tokenIn + fee + tokenOut) for multi-hop swaps. The callback pattern means the router never holds user funds — it tells the pool who to charge (data.payer), and the pool verifies the tokens arrived. This is the opposite of V2's transfer-then-swap flow.",
    },
    {
      label: "cross()",
      language: "solidity",
      code: `// Tick.sol — tick crossing during swap
function cross(
    mapping(int24 => Tick.Info) storage self,
    int24 tick,
    uint256 feeGrowthGlobal0X128,
    uint256 feeGrowthGlobal1X128,
    uint160 secondsPerLiquidityCumulativeX128,
    int56 tickCumulative,
    uint32 time
) internal returns (int128 liquidityNet) {
    Tick.Info storage info = self[tick];
    info.feeGrowthOutside0X128 = feeGrowthGlobal0X128 - info.feeGrowthOutside0X128;
    info.feeGrowthOutside1X128 = feeGrowthGlobal1X128 - info.feeGrowthOutside1X128;
    info.secondsPerLiquidityOutsideX128 = secondsPerLiquidityCumulativeX128 - info.secondsPerLiquidityOutsideX128;
    info.tickCumulativeOutside = tickCumulative - info.tickCumulativeOutside;
    info.secondsOutside = time - info.secondsOutside;
    liquidityNet = info.liquidityNet;
}`,
      insight:
        'The "outside" accumulators use a subtraction trick: by flipping fee growth relative to the global total when a tick is crossed, V3 can compute fee growth inside any tick range without iterating. The liquidityNet returned tells the swap loop how much liquidity to add or remove at this boundary.',
    },
  ],
  v4: [
    {
      label: "swap()",
      language: "solidity",
      code: `// Pool.sol (library) — V4 swap loop
function swap(State storage self, SwapParams memory params)
    internal
    returns (BalanceDelta swapDelta, uint256 amountToProtocol, uint24 swapFee, SwapResult memory result)
{
    Slot0 slot0Start = self.slot0;
    bool zeroForOne = params.zeroForOne;
    int256 amountSpecifiedRemaining = params.amountSpecified;
    int256 amountCalculated = 0;
    result.sqrtPriceX96 = slot0Start.sqrtPriceX96();
    result.tick = slot0Start.tick();
    result.liquidity = self.liquidity;

    StepComputations memory step;
    step.feeGrowthGlobalX128 = zeroForOne ? self.feeGrowthGlobal0X128 : self.feeGrowthGlobal1X128;

    // continue swapping as long as we haven't used the entire input/output and haven't reached the price limit
    while (!(amountSpecifiedRemaining == 0 || result.sqrtPriceX96 == params.sqrtPriceLimitX96)) {
        step.sqrtPriceStartX96 = result.sqrtPriceX96;
        (step.tickNext, step.initialized) =
            self.tickBitmap.nextInitializedTickWithinOneWord(result.tick, params.tickSpacing, zeroForOne);

        step.sqrtPriceNextX96 = TickMath.getSqrtPriceAtTick(step.tickNext);
        (result.sqrtPriceX96, step.amountIn, step.amountOut, step.feeAmount) = SwapMath.computeSwapStep(
            result.sqrtPriceX96,
            SwapMath.getSqrtPriceTarget(zeroForOne, step.sqrtPriceNextX96, params.sqrtPriceLimitX96),
            result.liquidity, amountSpecifiedRemaining, swapFee
        );

        if (result.sqrtPriceX96 == step.sqrtPriceNextX96) {
            if (step.initialized) {
                int128 liquidityNet = Pool.crossTick(self, step.tickNext, ...);
                if (zeroForOne) liquidityNet = -liquidityNet;
                result.liquidity = LiquidityMath.addDelta(result.liquidity, liquidityNet);
            }
            result.tick = zeroForOne ? step.tickNext - 1 : step.tickNext;
        }
    }
    self.slot0 = slot0Start.setTick(result.tick).setSqrtPriceX96(result.sqrtPriceX96);
}`,
      insight:
        "V4's swap loop is similar to V3 but lives in a library (not a standalone contract). The key difference: it's called from PoolManager.swap() which wraps it with hook calls (beforeSwap/afterSwap) and flash accounting. The Pool library itself has no token transfer logic — that's handled by the singleton.",
    },
    {
      label: "modifyLiquidity()",
      language: "solidity",
      code: `// PoolManager.sol — the unlock/settle/take pattern
function modifyLiquidity(PoolKey memory key, ModifyLiquidityParams memory params, bytes calldata hookData)
    external
    onlyWhenUnlocked
    noDelegateCall
    returns (BalanceDelta callerDelta, BalanceDelta feesAccrued)
{
    PoolId id = key.toId();
    {
        Pool.State storage pool = _getPool(id);
        pool.checkPoolInitialized();

        key.hooks.beforeModifyLiquidity(key, params, hookData);

        BalanceDelta principalDelta;
        (principalDelta, feesAccrued) = pool.modifyLiquidity(
            Pool.ModifyLiquidityParams({
                owner: msg.sender,
                tickLower: params.tickLower,
                tickUpper: params.tickUpper,
                liquidityDelta: params.liquidityDelta.toInt128(),
                tickSpacing: key.tickSpacing,
                salt: params.salt
            })
        );
        callerDelta = principalDelta + feesAccrued;
    }

    emit ModifyLiquidity(id, msg.sender, params.tickLower, params.tickUpper, params.liquidityDelta, params.salt);

    BalanceDelta hookDelta;
    (callerDelta, hookDelta) = key.hooks.afterModifyLiquidity(key, params, callerDelta, feesAccrued, hookData);

    if (hookDelta != BalanceDeltaLibrary.ZERO_DELTA) _accountPoolBalanceDelta(key, hookDelta, address(key.hooks));
    _accountPoolBalanceDelta(key, callerDelta, msg.sender);
}`,
      insight:
        "V4 uses flash accounting: no tokens move during modifyLiquidity. Instead, deltas are tracked per-currency and must be settled before unlock() returns. Hooks wrap every action — beforeModifyLiquidity and afterModifyLiquidity can modify or react to the operation, and hooks with return-delta flags can even take a cut.",
    },
    {
      label: "initialize()",
      language: "solidity",
      code: `// PoolManager.sol — pool creation with hook address validation
function initialize(PoolKey memory key, uint160 sqrtPriceX96)
    external
    noDelegateCall
    returns (int24 tick)
{
    // see TickBitmap.compress for valid range
    if (key.tickSpacing > MAX_TICK_SPACING) MaxTickSpacingTooLarge.selector.revertWith(key.tickSpacing);
    if (key.tickSpacing < MIN_TICK_SPACING) MinTickSpacingTooSmall.selector.revertWith(key.tickSpacing);
    if (key.currency0 >= key.currency1) {
        CurrenciesOutOfOrderOrEqual.selector.revertWith(
            Currency.unwrap(key.currency0), Currency.unwrap(key.currency1)
        );
    }
    if (!key.hooks.isValidHookAddress(key.fee)) Hooks.HookAddressNotValid.selector.revertWith(address(key.hooks));

    PoolId id = key.toId();
    key.hooks.beforeInitialize(key, sqrtPriceX96);

    tick = _pools[id].initialize(sqrtPriceX96, _fetchProtocolFee(key), key.fee);

    key.hooks.afterInitialize(key, sqrtPriceX96, tick);

    // event is emitted before the afterInitialize call to ensure events are always emitted in order
    // emit is actually above afterInitialize in the real code
    emit Initialize(id, key.currency0, key.currency1, key.fee, key.tickSpacing, key.hooks, sqrtPriceX96, tick);
}`,
      insight:
        "V4 pools aren't separate contracts — they're entries in the PoolManager's mapping. The PoolKey identifies a pool by its currency pair, fee, tickSpacing, and hooks address. Hook permissions are validated by checking the hook contract's address bits — the address itself encodes which lifecycle callbacks it implements.",
    },
    {
      label: "Hooks dispatch",
      language: "solidity",
      code: `// Hooks.sol — 14 permission bits encoded in the hook contract address
uint160 internal constant BEFORE_INITIALIZE_FLAG = 1 << 13;
uint160 internal constant AFTER_INITIALIZE_FLAG = 1 << 12;
uint160 internal constant BEFORE_ADD_LIQUIDITY_FLAG = 1 << 11;
uint160 internal constant AFTER_ADD_LIQUIDITY_FLAG = 1 << 10;
uint160 internal constant BEFORE_REMOVE_LIQUIDITY_FLAG = 1 << 9;
uint160 internal constant AFTER_REMOVE_LIQUIDITY_FLAG = 1 << 8;
uint160 internal constant BEFORE_SWAP_FLAG = 1 << 7;
uint160 internal constant AFTER_SWAP_FLAG = 1 << 6;
uint160 internal constant BEFORE_DONATE_FLAG = 1 << 5;
uint160 internal constant AFTER_DONATE_FLAG = 1 << 4;
uint160 internal constant BEFORE_SWAP_RETURNS_DELTA_FLAG = 1 << 3;
uint160 internal constant AFTER_SWAP_RETURNS_DELTA_FLAG = 1 << 2;
uint160 internal constant AFTER_ADD_LIQUIDITY_RETURNS_DELTA_FLAG = 1 << 1;
uint160 internal constant AFTER_REMOVE_LIQUIDITY_RETURNS_DELTA_FLAG = 1 << 0;

function callHook(IHooks self, bytes memory data) internal returns (bytes memory result) {
    bool success;
    assembly ("memory-safe") {
        success := call(gas(), self, 0, add(data, 0x20), mload(data), 0, 0)
    }
    if (!success) CustomRevert.bubbleUpAndRevertWith(address(self), bytes4(data), HookCallFailed.selector);
    // ... copy returndata, verify selector match
}

function hasPermission(IHooks self, uint160 flag) internal pure returns (bool) {
    return uint160(address(self)) & flag != 0;
}`,
      insight:
        "V4's most novel design: hook permissions are encoded in the contract address itself. A hooks contract deployed to 0x...2400 has bits '10 0100 0000 0000' = beforeInitialize + afterAddLiquidity. This is validated at pool creation via CREATE2 mining — no storage lookups needed to check permissions, just a bitmask.",
    },
    {
      label: "unlock()",
      language: "solidity",
      code: `// PoolManager.sol — flash accounting with transient storage
function unlock(bytes calldata data) external override returns (bytes memory result) {
    if (Lock.isUnlocked()) AlreadyUnlocked.selector.revertWith();

    Lock.unlock();

    // the caller does everything in this callback, including paying what they owe via calls to settle
    result = IUnlockCallback(msg.sender).unlockCallback(data);

    if (NonzeroDeltaCount.read() != 0) CurrencyNotSettled.selector.revertWith();
    Lock.lock();
}

function settle() external payable onlyWhenUnlocked returns (uint256) {
    return _settle(msg.sender);
}

function take(Currency currency, address to, uint256 amount) external onlyWhenUnlocked {
    unchecked {
        _accountDelta(currency, -(amount.toInt128()), msg.sender);
        currency.transfer(to, amount);
    }
}`,
      insight:
        "The unlock() pattern is V4's key innovation: all pool operations happen inside a single callback. Deltas accumulate using EIP-1153 transient storage, and when the callback returns, NonzeroDeltaCount must be zero — every debt must be settled. This enables multi-hop swaps, flash loans, and complex strategies in one transaction without intermediate token transfers.",
    },
  ],
};
