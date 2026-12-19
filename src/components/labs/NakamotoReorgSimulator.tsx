import { useEffect, useMemo, useState } from 'react';
import {
  calculateNakamotoReorgProbability,
  findConfirmationsThreshold,
  generateReorgCurve,
} from '@/src/lib/bitcoinMath';

interface NakamotoReorgSimulatorProps {
  onContextChange?: (summary: string) => void;
}

export function NakamotoReorgSimulator({ onContextChange }: NakamotoReorgSimulatorProps = {}) {
  const [attackerPct, setAttackerPct] = useState(20);
  const [confirmations, setConfirmations] = useState(6);

  const exactProb = useMemo(
    () => calculateNakamotoReorgProbability(attackerPct / 100, confirmations),
    [attackerPct, confirmations],
  );

  const curve = useMemo(
    () => generateReorgCurve(attackerPct, 12),
    [attackerPct],
  );

  const conf1Pct = useMemo(
    () => findConfirmationsThreshold(attackerPct, 0.01),
    [attackerPct],
  );

  const conf01Pct = useMemo(
    () => findConfirmationsThreshold(attackerPct, 0.001),
    [attackerPct],
  );

  const probPercent = exactProb * 100;
  const formattedProb =
    probPercent >= 1
      ? `${probPercent.toFixed(2)}%`
      : probPercent >= 0.001
        ? `${probPercent.toFixed(3)}%`
        : `${probPercent.toExponential(2)}%`;

  useEffect(() => {
    onContextChange?.(
      `Protocol Lab: Nakamoto Reorg Probability Simulator | attacker_hashrate_q=${attackerPct}%, confirmations_z=${confirmations}, catch_up_probability=${formattedProb}, confs_for_lt_1pct=${conf1Pct ?? '>100'}, confs_for_lt_0_1pct=${conf01Pct ?? '>100'}`,
    );
  }, [onContextChange, attackerPct, confirmations, formattedProb, conf1Pct, conf01Pct]);

  return (
    <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-6">
      <div>
        <p className="text-xs font-medium tracking-wide text-[#D4A017]">
          Whitepaper §11 Poisson Simulator
        </p>
        <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[#F4F6FA]">
          Nakamoto Reorg Probability &amp; Confirmation Bounds
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#B8C4D9]">
          Test why 6 confirmations is not a fixed constant: catch-up double-spend odds depend directly on attacker hashrate <code className="font-mono text-[#F4F6FA]">q</code> and depth <code className="font-mono text-[#F4F6FA]">z</code>.
        </p>
      </div>

      {/* Interactive Sliders */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-[#081326] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="reorg-q-slider"
              className="text-xs font-semibold text-[#F4F6FA]"
            >
              Attacker Hashrate Share (q)
            </label>
            <span className="font-mono-tabular text-sm font-semibold text-[#D4A017]">
              {attackerPct}%
            </span>
          </div>
          <input
            id="reorg-q-slider"
            type="range"
            min={5}
            max={49}
            step={1}
            value={attackerPct}
            onChange={(e) => setAttackerPct(Number(e.target.value))}
            className="mt-3 w-full accent-[#D4A017] cursor-pointer"
          />
          <div className="mt-1.5 flex justify-between font-mono-tabular text-[11px] text-[#7E91B0]">
            <span>5%</span>
            <span>25%</span>
            <span>49%</span>
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#081326] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="reorg-z-slider"
              className="text-xs font-semibold text-[#F4F6FA]"
            >
              Confirmations Waited (z)
            </label>
            <span className="font-mono-tabular text-sm font-semibold text-sky-300">
              {confirmations} {confirmations === 1 ? 'block' : 'blocks'}
            </span>
          </div>
          <input
            id="reorg-z-slider"
            type="range"
            min={1}
            max={12}
            step={1}
            value={confirmations}
            onChange={(e) => setConfirmations(Number(e.target.value))}
            className="mt-3 w-full accent-[#38BDF8] cursor-pointer"
          />
          <div className="mt-1.5 flex justify-between font-mono-tabular text-[11px] text-[#7E91B0]">
            <span>1 conf</span>
            <span>6 confs</span>
            <span>12 confs</span>
          </div>
        </div>
      </div>

      {/* Live Output KPIs */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#D4A017]/35 bg-[#081326] p-3.5">
          <p className="text-[11px] text-[#7E91B0]">
            Catch-Up Probability P(q={attackerPct}%, z={confirmations})
          </p>
          <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#D4A017]">
            {formattedProb}
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#081326] p-3.5">
          <p className="text-[11px] text-[#7E91B0]">Confirmations for &lt; 1% Risk</p>
          <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#F4F6FA]">
            {conf1Pct !== null ? `${conf1Pct} confs` : '>100 confs'}
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#081326] p-3.5">
          <p className="text-[11px] text-[#7E91B0]">Confirmations for &lt; 0.1% Risk</p>
          <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#F4F6FA]">
            {conf01Pct !== null ? `${conf01Pct} confs` : '>100 confs'}
          </p>
        </div>
      </div>

      {/* SVG Decay Curve across z=1..12 */}
      <div className="mt-4 rounded-lg border border-white/10 bg-[#081326] p-3 sm:p-4">
        <p className="mb-2 text-xs font-medium text-[#B8C4D9]">
          Catch-Up Probability Across Confirmation Depths (z = 1 to 12 at q = {attackerPct}%)
        </p>
        <svg
          viewBox="0 0 640 190"
          className="h-auto w-full"
          role="img"
          aria-label="Bar chart of Nakamoto double-spend probability from 1 to 12 confirmations"
        >
          {/* Baseline */}
          <line x1="40" y1="150" x2="620" y2="150" stroke="#334E73" strokeWidth="1" />
          <line x1="40" y1="24" x2="620" y2="24" stroke="#1E3456" strokeWidth="1" strokeDasharray="3 3" />
          <text x="34" y="28" textAnchor="end" fill="#7E91B0" fontSize="9.5" fontFamily="monospace">
            100%
          </text>
          <text x="34" y="153" textAnchor="end" fill="#7E91B0" fontSize="9.5" fontFamily="monospace">
            0%
          </text>

          {curve.map((point, idx) => {
            const x = 52 + idx * 47;
            const barHeight = Math.max(3, Math.round(point.probability * 124));
            const y = 150 - barHeight;
            const isSelected = point.confirmations === confirmations;

            return (
              <g
                key={point.confirmations}
                onClick={() => setConfirmations(point.confirmations)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={y}
                  width="32"
                  height={barHeight}
                  rx="3"
                  fill={isSelected ? '#D4A017' : '#38BDF8'}
                  fillOpacity={isSelected ? 0.95 : 0.45}
                />
                <text
                  x={x + 16}
                  y={Math.max(14, y - 5)}
                  textAnchor="middle"
                  fill={isSelected ? '#D4A017' : '#B8C4D9'}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {point.percentLabel}
                </text>
                <text
                  x={x + 16}
                  y="168"
                  textAnchor="middle"
                  fill={isSelected ? '#F4F6FA' : '#7E91B0'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={isSelected ? '700' : '400'}
                >
                  z={point.confirmations}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
