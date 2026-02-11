export interface Point {
  x: number;
  y: number;
}

export interface TradeResult {
  amountOut: number;
  newX: number;
  newY: number;
  priceImpact: number;
  effectivePrice: number;
  fee: number;
}

const FEE_BPS = 30; // 0.3% Uniswap V2 fee

/**
 * Uniswap V2 getAmountOut with 0.3% fee
 * amountOut = (reserveOut * amountIn * 997) / (reserveIn * 1000 + amountIn * 997)
 */
export function getAmountOut(
  amountIn: number,
  reserveIn: number,
  reserveOut: number
): number {
  const amountInWithFee = amountIn * (10000 - FEE_BPS) / 10000;
  return (reserveOut * amountInWithFee) / (reserveIn + amountInWithFee);
}

/**
 * Spot price = reserveOut / reserveIn (marginal price at current reserves)
 */
export function spotPrice(reserveIn: number, reserveOut: number): number {
  return reserveOut / reserveIn;
}

/**
 * Price impact: how much worse than spot price the trade executes
 */
export function priceImpact(
  amountIn: number,
  reserveIn: number,
  reserveOut: number
): number {
  const spot = spotPrice(reserveIn, reserveOut);
  const amountOut = getAmountOut(amountIn, reserveIn, reserveOut);
  const executionPrice = amountOut / amountIn;
  return ((spot - executionPrice) / spot) * 100;
}

/**
 * Full trade simulation from a point on the curve
 */
export function simulateTrade(
  fromX: number,
  fromY: number,
  toX: number,
  k: number
): TradeResult {
  const dx = toX - fromX;
  const idealNewY = k / toX;
  const amountOut = getAmountOut(Math.abs(dx), fromX, fromY);
  const fee = Math.abs(dx) * (FEE_BPS / 10000);
  const newY = dx > 0 ? fromY - amountOut : fromY + amountOut;
  const effectivePrice = amountOut / Math.abs(dx);
  const impact = priceImpact(Math.abs(dx), fromX, fromY);

  return {
    amountOut,
    newX: toX,
    newY,
    priceImpact: impact,
    effectivePrice,
    fee,
  };
}

/**
 * Generate points along the x·y=k hyperbola
 */
export function generateCurvePoints(
  k: number,
  xMin: number,
  xMax: number,
  numPoints: number = 200
): Point[] {
  const points: Point[] = [];
  const step = (xMax - xMin) / numPoints;

  for (let i = 0; i <= numPoints; i++) {
    const x = xMin + i * step;
    if (x <= 0) continue;
    const y = k / x;
    points.push({ x, y });
  }

  return points;
}

/**
 * New k after fee is collected (k only increases in Uniswap V2)
 */
export function newKAfterTrade(
  reserveIn: number,
  reserveOut: number,
  amountIn: number
): number {
  const amountOut = getAmountOut(amountIn, reserveIn, reserveOut);
  const newReserveIn = reserveIn + amountIn;
  const newReserveOut = reserveOut - amountOut;
  return newReserveIn * newReserveOut;
}
