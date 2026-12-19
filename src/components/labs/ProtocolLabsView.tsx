import { useState } from 'react';
import { BlockWeightCalculator } from './BlockWeightCalculator';
import { ConsensusPolicyClassifier } from './ConsensusPolicyClassifier';
import { NakamotoReorgSimulator } from './NakamotoReorgSimulator';

type LabTab = 'weight' | 'reorg' | 'classifier';

interface ProtocolLabsViewProps {
  onLabContextChange?: (summary: string) => void;
}

export function ProtocolLabsView({ onLabContextChange }: ProtocolLabsViewProps = {}) {
  const [activeLab, setActiveLab] = useState<LabTab>('weight');

  const tabs: Array<{ id: LabTab; label: string }> = [
    { id: 'weight', label: 'Block Weight & SegWit' },
    { id: 'reorg', label: 'Nakamoto Reorg Math' },
    { id: 'classifier', label: 'Consensus vs. Policy' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="border-b border-white/10 pb-6">
        <p className="text-xs font-medium tracking-wide text-[#D4A017]">
          Zero-Cost Client-Side Simulations
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FA] text-balance">
          Protocol Labs
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#B8C4D9]">
          Deterministic Bitcoin Core calculators and edge-case drills running entirely in your browser with zero external API calls.
        </p>

        <div
          className="mt-5 inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0B1F3A] p-1.5"
          role="tablist"
          aria-label="Protocol Lab modules"
        >
          {tabs.map((tab) => {
            const isSelected = activeLab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveLab(tab.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#D4A017] text-[#081326]'
                    : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {activeLab === 'weight' && (
        <BlockWeightCalculator onContextChange={onLabContextChange} />
      )}
      {activeLab === 'reorg' && (
        <NakamotoReorgSimulator onContextChange={onLabContextChange} />
      )}
      {activeLab === 'classifier' && (
        <ConsensusPolicyClassifier onContextChange={onLabContextChange} />
      )}
    </div>
  );
}
