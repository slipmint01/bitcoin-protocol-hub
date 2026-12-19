import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Check,
  ChevronDown,
  HelpCircle,
} from 'lucide-react';
import { ChapterDiagram } from '@/src/components/diagrams/ChapterDiagram';
import { NakamotoReorgSimulator } from '@/src/components/labs/NakamotoReorgSimulator';
import { GenesisHeaderInspector } from '@/src/components/reader/GenesisHeaderInspector';
import { PseudocodeBlock } from '@/src/components/reader/PseudocodeBlock';
import type { CheckCallout, LessonChapter } from '@/src/types/lesson';

interface ChapterViewProps {
  chapter: LessonChapter;
  totalChapters: number;
  isCompleted: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onToggleComplete: () => void;
  onPrev: () => void;
  onNext: () => void;
  onGoToQuiz: () => void;
  onGoToLabs: () => void;
}

export function ChapterView({
  chapter,
  totalChapters,
  isCompleted,
  hasPrev,
  hasNext,
  onToggleComplete,
  onPrev,
  onNext,
  onGoToQuiz,
  onGoToLabs,
}: ChapterViewProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter.id]);

  return (
    <article className="flex flex-col gap-8">
      {/* Chapter Header */}
      <header className="border-b border-white/10 pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8C4D9]">
          <span className="font-mono-tabular font-medium text-[#D4A017]">
            Chapter {chapter.number} ({totalChapters} chapters total)
          </span>
          <span aria-hidden="true">·</span>
          <span>{chapter.readTimeMinutes} min read</span>
          <span aria-hidden="true">·</span>
          <span className={isCompleted ? 'text-[#D4A017] font-medium' : 'text-[#7E91B0]'}>
            {isCompleted ? 'Completed' : 'In Progress'}
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FA] text-balance">
          {chapter.title}
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-lg leading-relaxed text-[#B8C4D9]">
          {chapter.subtitle}
        </p>
      </header>

      {/* Summary + Key Takeaways */}
      <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-7">
        <h2 className="text-sm font-semibold tracking-wide text-[#D4A017]">
          Chapter Summary
        </h2>
        <p className="mt-2.5 text-base leading-[1.7] text-[#F4F6FA]">
          {chapter.summary}
        </p>

        <div className="mt-6 border-t border-white/10 pt-5">
          <h3 className="text-sm font-semibold text-[#F4F6FA]">Key Takeaways</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {chapter.keyTakeaways.map((takeaway, index) => (
              <li
                key={takeaway}
                className="flex items-start gap-3 rounded-lg bg-[#081326] p-3.5 text-sm leading-relaxed text-[#B8C4D9]"
              >
                <span className="font-mono-tabular text-xs font-semibold text-[#D4A017] pt-0.5 shrink-0">
                  0{index + 1}
                </span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Flat Vector SVG Concept Card */}
      <ChapterDiagram
        kind={chapter.diagram.kind}
        title={chapter.diagram.title}
        caption={chapter.diagram.caption}
      />

      {/* Interactive Genesis Block Header Inspector (Ch 0) */}
      {chapter.hasGenesisInspector && <GenesisHeaderInspector />}

      {/* Structured Comparison Table when specified */}
      {chapter.comparisonTable && (
        <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-6">
          <p className="text-xs font-medium tracking-wide text-[#D4A017]">
            Protocol Architecture Matrix
          </p>
          <h2 className="mt-0.5 font-display text-xl font-semibold text-[#F4F6FA]">
            {chapter.comparisonTable.title}
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/15 text-[#F4F6FA]">
                  <th className="py-2.5 pr-4 font-semibold text-[#7E91B0]">Dimension</th>
                  <th className="py-2.5 px-4 font-semibold text-[#B8C4D9]">
                    {chapter.comparisonTable.leftHeader}
                  </th>
                  <th className="py-2.5 pl-4 font-semibold text-[#D4A017]">
                    {chapter.comparisonTable.rightHeader}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {chapter.comparisonTable.rows.map((row) => (
                  <tr key={row.dimension} className="align-top">
                    <td className="py-3 pr-4 font-semibold text-[#F4F6FA] whitespace-nowrap">
                      {row.dimension}
                    </td>
                    <td className="py-3 px-4 leading-relaxed text-[#B8C4D9]">
                      {row.leftValue}
                    </td>
                    <td className="py-3 pl-4 leading-relaxed text-[#F4F6FA]">
                      {row.rightValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Deep-Dive Reading Sections */}
      <div className="flex flex-col gap-8">
        {chapter.sections.map((section) => (
          <section key={section.id} className="flex flex-col gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#F4F6FA] text-balance">
              {section.heading}
            </h2>
            <div className="flex max-w-[68ch] flex-col gap-4 text-[15px] sm:text-base leading-[1.75] text-[#B8C4D9]">
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={`${section.id}-${pIdx}`}>{paragraph}</p>
              ))}
            </div>

            {section.codeSnippet && (
              <PseudocodeBlock snippet={section.codeSnippet} />
            )}

            {section.highlightLabel && section.highlightText && (
              <aside className="mt-1 max-w-[68ch] rounded-xl border border-[#D4A017]/30 bg-[#0B1F3A] p-4 sm:p-5">
                <p className="text-xs font-semibold tracking-wide text-[#D4A017]">
                  {section.highlightLabel}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F4F6FA]">
                  {section.highlightText}
                </p>
              </aside>
            )}
          </section>
        ))}
      </div>

      {/* Embedded Interactive Reorg Calculator in Chapter 4 */}
      {chapter.hasInteractiveReorgCalc && <NakamotoReorgSimulator />}

      {/* Chapter 3 quick link to Block Weight Lab */}
      {chapter.id === 'blocksize-war-2017' && (
        <aside className="flex flex-col gap-3 rounded-xl border border-[#D4A017]/35 bg-[#0B1F3A] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D4A017]">
              Hands-On Protocol Tool
            </p>
            <p className="mt-0.5 text-sm text-[#F4F6FA]">
              Experiment with base bytes vs. witness bytes in the Block Weight &amp; SegWit Calculator.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToLabs}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D4A017] px-4 py-2 text-xs font-semibold text-[#081326] hover:bg-[#E5BA47] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Protocol Labs
          </button>
        </aside>
      )}

      {/* Check-for-Understanding Callouts */}
      <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-7">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-[#D4A017]" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-[#F4F6FA]">
            Check Your Understanding
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-[#B8C4D9]">
          Pause and reason through each prompt before revealing the protocol explanation.
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {chapter.checkCallouts.map((callout, index) => (
            <CalloutItem
              key={callout.id}
              callout={callout}
              index={index + 1}
            />
          ))}
        </div>
      </section>

      {/* Primary Sources & Specs */}
      <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-7">
        <div className="flex items-center gap-2.5">
          <BookMarked className="h-5 w-5 text-[#D4A017]" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-[#F4F6FA]">
            Primary Sources &amp; Specs
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {chapter.primarySources.map((source) => (
            <div
              key={source.identifier}
              className="rounded-lg border border-white/10 bg-[#081326] p-4"
            >
              <p className="font-mono-tabular text-xs font-semibold text-[#D4A017]">
                {source.identifier}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#F4F6FA]">
                {source.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#B8C4D9]">
                {source.scope}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Completion + Prev / Next Navigation Footer */}
      <nav
        aria-label="Chapter navigation"
        className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isCompleted
              ? 'bg-[#D4A017]/20 text-[#D4A017] border border-[#D4A017]/50 hover:bg-[#D4A017]/30'
              : 'bg-[#D4A017] text-[#081326] hover:bg-[#E5BA47]'
          }`}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>{isCompleted ? 'Chapter Completed' : 'Mark Chapter Complete'}</span>
        </button>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#081326] px-4 py-2 text-sm font-medium text-[#F4F6FA] transition-colors hover:border-[#D4A017]/60 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          {hasNext ? (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4A017]/50 bg-[#081326] px-4 py-2 text-sm font-medium text-[#F4F6FA] transition-colors hover:bg-[#D4A017] hover:text-[#081326] cursor-pointer whitespace-nowrap"
            >
              <span>Next Chapter</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToQuiz}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4A017] px-4 py-2 text-sm font-semibold text-[#081326] transition-colors hover:bg-[#E5BA47] cursor-pointer whitespace-nowrap"
            >
              <span>Finish &amp; Open Quiz Hub</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>
    </article>
  );
}

function CalloutItem({
  callout,
  index,
}: {
  callout: CheckCallout;
  index: number;
}) {
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div className="rounded-lg border border-white/10 bg-[#081326] p-4">
      <div className="flex items-start gap-3">
        <span className="font-mono-tabular text-xs font-semibold text-[#D4A017] pt-0.5 shrink-0">
          Q{index}
        </span>
        <div className="flex-1">
          <p className="text-sm font-medium leading-relaxed text-[#F4F6FA]">
            {callout.prompt}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/10 bg-[#0B1F3A] px-3 py-1.5 text-xs font-medium text-[#B8C4D9] hover:text-[#F4F6FA] transition-colors cursor-pointer"
            >
              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAnswer((prev) => !prev)}
              aria-expanded={showAnswer}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D4A017]/40 bg-[#0B1F3A] px-3 py-1.5 text-xs font-medium text-[#D4A017] hover:bg-[#D4A017]/15 transition-colors cursor-pointer"
            >
              <span>{showAnswer ? 'Hide Explanation' : 'Reveal Explanation'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  showAnswer ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {showHint && (
            <p className="mt-3 rounded-md bg-[#0B1F3A] px-3 py-2 text-xs leading-relaxed text-[#B8C4D9]">
              <strong className="text-[#F4F6FA]">Hint: </strong>
              {callout.hint}
            </p>
          )}

          {showAnswer && (
            <p className="mt-3 rounded-md border border-[#D4A017]/25 bg-[#0B1F3A] px-3 py-2.5 text-sm leading-relaxed text-[#F4F6FA]">
              {callout.answer}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
