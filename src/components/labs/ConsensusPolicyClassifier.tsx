import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { CLASSIFIER_EDGE_CASES } from '@/src/data/lessons/classifierDrill';
import type { RuleClassification } from '@/src/types/lesson';

interface ConsensusPolicyClassifierProps {
  onContextChange?: (summary: string) => void;
}

export function ConsensusPolicyClassifier({
  onContextChange,
}: ConsensusPolicyClassifierProps = {}) {
  const [selections, setSelections] = useState<Record<string, RuleClassification>>({});

  const summary = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const item of CLASSIFIER_EDGE_CASES) {
      const pick = selections[item.id];
      if (pick) {
        answered += 1;
        if (pick === item.classification) {
          correct += 1;
        }
      }
    }
    return { answered, correct, total: CLASSIFIER_EDGE_CASES.length };
  }, [selections]);

  useEffect(() => {
    onContextChange?.(
      `Protocol Lab: Consensus vs. Mempool Policy Classifier | answered=${summary.answered}/${summary.total}, correct=${summary.correct}/${summary.total}`,
    );
  }, [onContextChange, summary]);

  function handlePick(id: string, choice: RuleClassification) {
    setSelections((prev) => ({
      ...prev,
      [id]: choice,
    }));
  }

  return (
    <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#D4A017]">
            Interactive Protocol Drill
          </p>
          <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[#F4F6FA]">
            Consensus vs. Mempool Policy Classifier
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#B8C4D9]">
            Classify 10 real Bitcoin edge cases: does a full node reject the whole block globally, or merely filter the unconfirmed transaction from its local mempool?
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="rounded-lg border border-white/10 bg-[#081326] px-3 py-2 font-mono-tabular text-xs font-semibold text-[#F4F6FA]">
            Score: <span className="text-[#D4A017]">{summary.correct}</span> / {summary.total}
          </div>
          <button
            type="button"
            onClick={() => setSelections({})}
            disabled={summary.answered === 0}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#081326] px-3 py-1.5 text-xs font-medium text-[#F4F6FA] hover:border-[#D4A017]/60 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D4A017]" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3.5">
        {CLASSIFIER_EDGE_CASES.map((item, idx) => {
          const picked = selections[item.id];
          const isCorrect = picked === item.classification;

          return (
            <article
              key={item.id}
              className="rounded-lg border border-white/10 bg-[#081326] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7E91B0]">
                <span className="font-mono-tabular text-[#D4A017]">
                  Case {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-[11px]">{item.reference}</span>
              </div>

              <h3 className="mt-1.5 text-sm sm:text-base font-semibold text-[#F4F6FA]">
                {item.scenario}
              </h3>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#B8C4D9]">
                {item.detail}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePick(item.id, 'consensus')}
                  className={`min-h-[44px] flex-1 sm:flex-none rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    picked === 'consensus'
                      ? item.classification === 'consensus'
                        ? 'border-[#D4A017] bg-[#D4A017] text-[#081326]'
                        : 'border-red-400 bg-red-950/50 text-red-200'
                      : 'border-white/15 bg-[#0B1F3A] text-[#F4F6FA] hover:border-[#D4A017]/60'
                  }`}
                >
                  Consensus Rejection
                </button>

                <button
                  type="button"
                  onClick={() => handlePick(item.id, 'policy')}
                  className={`min-h-[44px] flex-1 sm:flex-none rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    picked === 'policy'
                      ? item.classification === 'policy'
                        ? 'border-[#D4A017] bg-[#D4A017] text-[#081326]'
                        : 'border-red-400 bg-red-950/50 text-red-200'
                      : 'border-white/15 bg-[#0B1F3A] text-[#F4F6FA] hover:border-[#D4A017]/60'
                  }`}
                >
                  Mempool Policy Only
                </button>
              </div>

              {picked && (
                <div className="mt-3 rounded-md border border-white/10 bg-[#0B1F3A] p-3">
                  <p className="flex items-center gap-2 text-xs font-semibold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
                        <span className="text-[#D4A017]">
                          Correct — {item.classification === 'consensus' ? 'Consensus Rejection' : 'Mempool Policy Only'}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-400" aria-hidden="true" />
                        <span className="text-red-300">
                          Incorrect — Actually {item.classification === 'consensus' ? 'Consensus Rejection' : 'Mempool Policy Only'}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#B8C4D9]">
                    {item.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
