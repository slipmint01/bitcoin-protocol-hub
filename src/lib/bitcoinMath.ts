export const MAX_BLOCK_WEIGHT_WU = 4_000_000;
export const WITNESS_SCALE_FACTOR = 4;

export interface BlockWeightResult {
  baseSizeBytes: number;
  witnessSizeBytes: number;
  totalSizeBytes: number;
  weightUnits: number;
  virtualBytes: number;
  utilizationPercent: number;
  passesConsensus: boolean;
  effectiveLegacyEquivalentBytes: number;
}

/**
 * Computes Bitcoin SegWit (BIP 141) block weight and virtual size.
 * Canonical consensus formula:
 *   weight = base_size * 3 + total_size
 * where total_size = base_size + witness_size (equivalently 4 * base_size + witness_size).
 */
export function calculateBlockWeight(
  baseSizeBytes: number,
  witnessSizeBytes: number,
): BlockWeightResult {
  const safeBase = Math.max(0, Math.floor(baseSizeBytes));
  const safeWitness = Math.max(0, Math.floor(witnessSizeBytes));
  const totalSizeBytes = safeBase + safeWitness;
  const weightUnits = safeBase * 3 + totalSizeBytes;
  const virtualBytes = Math.ceil(weightUnits / WITNESS_SCALE_FACTOR);
  const utilizationPercent = Number(
    ((weightUnits / MAX_BLOCK_WEIGHT_WU) * 100).toFixed(2),
  );

  return {
    baseSizeBytes: safeBase,
    witnessSizeBytes: safeWitness,
    totalSizeBytes,
    weightUnits,
    virtualBytes,
    utilizationPercent,
    passesConsensus: weightUnits <= MAX_BLOCK_WEIGHT_WU,
    effectiveLegacyEquivalentBytes: totalSizeBytes,
  };
}

/**
 * Computes Satoshi Nakamoto's exact Poisson double-spend catch-up probability
 * from Bitcoin Whitepaper Section 11:
 *   P(z, q) = 1 - sum_{k=0..z} ( (lambda^k * e^-lambda / k!) * (1 - (q/p)^(z - k)) )
 * where p = 1 - q and lambda = z * (q / p).
 *
 * For q >= 0.5, the attacker catches up with probability 1.
 */
export function calculateNakamotoReorgProbability(
  attackerHashrateRatio: number,
  confirmations: number,
): number {
  const q = Math.min(0.99, Math.max(0, attackerHashrateRatio));
  const z = Math.max(0, Math.floor(confirmations));

  if (q <= 0) {
    return 0;
  }
  if (q >= 0.5 || z === 0) {
    return 1;
  }

  const p = 1 - q;
  const lambda = (z * q) / p;
  let sum = 1;

  for (let k = 0; k <= z; k += 1) {
    let poisson = Math.exp(-lambda);
    for (let i = 1; i <= k; i += 1) {
      poisson *= lambda / i;
    }
    sum -= poisson * (1 - Math.pow(q / p, z - k));
  }

  return Math.min(1, Math.max(0, sum));
}

export interface ReorgCurvePoint {
  confirmations: number;
  probability: number;
  percentLabel: string;
}

export function generateReorgCurve(
  attackerHashratePercent: number,
  maxConfirmations = 12,
): ReorgCurvePoint[] {
  const q = attackerHashratePercent / 100;
  const points: ReorgCurvePoint[] = [];

  for (let z = 1; z <= maxConfirmations; z += 1) {
    const prob = calculateNakamotoReorgProbability(q, z);
    const pct = prob * 100;
    const percentLabel =
      pct >= 1
        ? `${pct.toFixed(1)}%`
        : pct >= 0.01
          ? `${pct.toFixed(2)}%`
          : pct > 0
            ? '<0.01%'
            : '0.00%';

    points.push({
      confirmations: z,
      probability: prob,
      percentLabel,
    });
  }

  return points;
}

export function findConfirmationsThreshold(
  attackerHashratePercent: number,
  targetMaxProbability: number,
  searchLimit = 100,
): number | null {
  const q = attackerHashratePercent / 100;
  if (q >= 0.5) {
    return null;
  }
  for (let z = 1; z <= searchLimit; z += 1) {
    if (calculateNakamotoReorgProbability(q, z) <= targetMaxProbability) {
      return z;
    }
  }
  return null;
}
