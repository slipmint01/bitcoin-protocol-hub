import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { calculateBlockWeight, MAX_BLOCK_WEIGHT_WU } from '@/src/lib/bitcoinMath';

interface Preset {
  label: string;
  base: number;
  witness: number;
}

const PRESETS: Preset[] = [
  { label: 'Legacy 1 MB', base: 998_000, witness: 0 },
  { label: 'Balanced SegWit', base: 680_000, witness: 1_120_000 },
  { label: 'Witness-Heavy', base: 340_000, witness: 2_560_000 },
  { label: 'Over-Weight', base: 850_000, witness: 1_650_000 },
];

interface BlockWeightCalculatorProps {
  onContextChange?: (summary: string) => void;
}

export function BlockWeightCalculator({ onContextChange }: BlockWeightCalculatorProps = {}) {
  const [baseBytes, setBaseBytes] = useState(680_000);
  const [witnessBytes, setWitnessBytes] = useState(1_120_000);

  const result = useMemo(
    () => calculateBlockWeight(baseBytes, witnessBytes),
    [baseBytes, witnessBytes],
  );

  useEffect(() => {
    onContextChange?.(
      `Protocol Lab: Block Weight & SegWit Calculator | base_size=${result.baseSizeBytes} B, witness_size=${result.witnessSizeBytes} B, total_size=${result.totalSizeBytes} B, weight=${result.weightUnits} WU, virtual_size=${result.virtualBytes} vB, passes_4M_WU=${result.passesConsensus}`,
    );
  }, [onContextChange, result]);

  const clampedBarPct = Math.min(100, result.utilizationPercent);

  return (
    <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#D4A017]">
            BIP 141 Interactive Lab
          </p>
          <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[#F4F6FA]">
            Block Weight &amp; SegWit Calculator
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#B8C4D9]">
            Adjust legacy base bytes (4 WU/byte) and witness bytes (1 WU/byte) against the 4,000,000 WU consensus cap.
          </p>
        </div>
      </div>

      {/* Presets */}
      <div className="mt-4 flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const active =
            baseBytes === preset.base && witnessBytes === preset.witness;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setBaseBytes(preset.base);
                setWitnessBytes(preset.witness);
              }}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[#D4A017] bg-[#D4A017] text-[#081326]'
                  : 'border-white/15 bg-[#081326] text-[#B8C4D9] hover:text-[#F4F6FA]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Sliders */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-[#081326] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="base-bytes-slider"
              className="text-xs font-semibold text-[#F4F6FA]"
            >
              Legacy Base Size (bytes)
            </label>
            <span className="font-mono-tabular text-xs font-semibold text-[#D4A017]">
              {result.baseSizeBytes.toLocaleString()} B
            </span>
          </div>
          <input
            id="base-bytes-slider"
            type="range"
            min={0}
            max={1_200_000}
            step={10_000}
            value={baseBytes}
            onChange={(e) => setBaseBytes(Number(e.target.value))}
            className="mt-3 w-full accent-[#D4A017] cursor-pointer"
          />
          <p className="mt-2 text-[11px] text-[#7E91B0]">
            Non-witness headers, inputs, outputs (`4 WU` per byte)
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#081326] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="witness-bytes-slider"
              className="text-xs font-semibold text-[#F4F6FA]"
            >
              SegWit Witness Strip (bytes)
            </label>
            <span className="font-mono-tabular text-xs font-semibold text-sky-300">
              {result.witnessSizeBytes.toLocaleString()} B
            </span>
          </div>
          <input
            id="witness-bytes-slider"
            type="range"
            min={0}
            max={3_600_000}
            step={20_000}
            value={witnessBytes}
            onChange={(e) => setWitnessBytes(Number(e.target.value))}
            className="mt-3 w-full accent-[#38BDF8] cursor-pointer"
          />
          <p className="mt-2 text-[11px] text-[#7E91B0]">
            Signatures &amp; witness scripts (`1 WU` per byte · 75% discount)
          </p>
        </div>
      </div>

      {/* Live Formula & Verdict */}
      <div className="mt-5 rounded-lg border border-white/10 bg-[#081326] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-mono-tabular text-xs text-[#B8C4D9]">
            <span className="text-[#7E91B0]">Formula: </span>
            ({result.baseSizeBytes.toLocaleString()} × 3) +{' '}
            {result.totalSizeBytes.toLocaleString()} ={' '}
            <strong className="text-[#F4F6FA]">
              {result.weightUnits.toLocaleString()} WU
            </strong>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold ${
              result.passesConsensus
                ? 'border-[#D4A017]/50 bg-[#D4A017]/15 text-[#D4A017]'
                : 'border-red-400/60 bg-red-950/40 text-red-300'
            }`}
          >
            {result.passesConsensus ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>VALID · Within 4,000,000 WU</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>REJECTED · Exceeds 4,000,000 WU</span>
              </>
            )}
          </div>
        </div>

        {/* Utilization Meter */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0B1F3A]">
          <div
            className={`h-full transition-all duration-150 ${
              result.passesConsensus ? 'bg-[#D4A017]' : 'bg-red-500'
            }`}
            style={{ width: `${clampedBarPct}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md bg-[#0B1F3A] p-3">
            <p className="text-[11px] text-[#7E91B0]">Block Weight</p>
            <p className="mt-1 font-mono-tabular text-sm font-semibold text-[#F4F6FA]">
              {result.weightUnits.toLocaleString()} WU
            </p>
          </div>
          <div className="rounded-md bg-[#0B1F3A] p-3">
            <p className="text-[11px] text-[#7E91B0]">Virtual Size</p>
            <p className="mt-1 font-mono-tabular text-sm font-semibold text-[#F4F6FA]">
              {result.virtualBytes.toLocaleString()} vB
            </p>
          </div>
          <div className="rounded-md bg-[#0B1F3A] p-3">
            <p className="text-[11px] text-[#7E91B0]">Wire Size</p>
            <p className="mt-1 font-mono-tabular text-sm font-semibold text-[#F4F6FA]">
              {(result.totalSizeBytes / 1_000_000).toFixed(2)} MB
            </p>
          </div>
          <div className="rounded-md bg-[#0B1F3A] p-3">
            <p className="text-[11px] text-[#7E91B0]">Capacity Used</p>
            <p
              className={`mt-1 font-mono-tabular text-sm font-semibold ${
                result.passesConsensus ? 'text-[#D4A017]' : 'text-red-300'
              }`}
            >
              {((result.weightUnits / MAX_BLOCK_WEIGHT_WU) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
