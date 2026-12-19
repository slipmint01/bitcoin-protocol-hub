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
    <article className="flex flex-col space-y-8 sm:space-y-10">
      {/* Chapter Header */}
      <header className="border-b border-white/15 pb-7 sm:pb-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-[#C6D1E2]">
          <span className="font-mono-tabular font-bold tracking-wide text-[#D4A017]">
            Chapter {chapter.number}
          </span>
          <span aria-hidden="true" className="text-[#7E91B0]">·</span>
          <span className="text-[#9AB0CE]">{totalChapters} chapters</span>
          <span aria-hidden="true" className="text-[#7E91B0]">·</span>
          <span>{chapter.readTimeMinutes} min read</span>
          <span aria-hidden="true" className="text-[#7E91B0]">·</span>
          <span className={isCompleted ? 'text-[#D4A017] font-semibold' : 'text-[#9AB0CE]'}>
            {isCompleted ? 'Completed' : 'In Progress'}
          </span>
        </div>

        <h1 className="mt-3.5 font-display text-3xl sm:text-[2.6rem] font-bold tracking-tight leading-[1.14] text-[#F4F6FA] text-balance">
          {chapter.title}
        </h1>
        <p className="mt-3.5 max-w-[65ch] text-[16px] sm:text-[18px] leading-[1.6] text-[#C6D1E2]">
          {chapter.subtitle}
        </p>
      </header>

      {/* Summary + Key Takeaways */}
      <section className="rounded-2xl border border-white/15 bg-[#0B1F3A] p-5 sm:p-7">
        <h2 className="text-xs sm:text-[13px] font-bold tracking-wide text-[#D4A017]">
          Chapter Summary
        </h2>
        <p className="mt-3 max-w-[68ch] text-[16px] sm:text-[17px] leading-[1.72] text-[#F4F6FA]">
          {chapter.summary}
        </p>

        <div className="mt-7 border-t border-white/15 pt-6">
          <h3 className="text-sm sm:text-[15px] font-bold text-[#F4F6FA]">
            Key Takeaways
          </h3>
          <ul className="mt-3.5 grid gap-3 sm:grid-cols-2">
            {chapter.keyTakeaways.map((takeaway, index) => (
              <li
                key={takeaway}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#081326] p-4 text-[15px] leading-[1.6] text-[#D8E1EE]"
              >
                <span className="font-mono-tabular text-xs sm:text-[13px] font-bold text-[#D4A017] pt-0.5 shrink-0">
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
        <section
          data-inspector-section="true"
          className="rounded-2xl border border-white/15 bg-[#0B1F3A] p-5 sm:p-7"
        >
          <p className="text-xs sm:text-[13px] font-bold tracking-wide text-[#D4A017]">
            Protocol Architecture Matrix
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F4F6FA]">
            {chapter.comparisonTable.title}
          </h2>
          <p className="mt-1.5 text-xs text-[#9AB0CE] sm:hidden">
            Swipe horizontally to compare columns.
          </p>

          <div className="mt-4 -mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-[14px]">
              <thead>
                <tr className="border-b border-white/20 text-[#F4F6FA]">
                  <th className="py-3 pr-4 font-bold text-[#9AB0CE]">Dimension</th>
                  <th className="py-3 px-4 font-bold text-[#D8E1EE]">
                    {chapter.comparisonTable.leftHeader}
                  </th>
                  <th className="py-3 pl-4 font-bold text-[#D4A017]">
                    {chapter.comparisonTable.rightHeader}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {chapter.comparisonTable.rows.map((row) => (
                  <tr key={row.dimension} className="align-top">
                    <td className="py-3.5 pr-4 font-bold text-[#F4F6FA] whitespace-nowrap">
                      {row.dimension}
                    </td>
                    <td className="py-3.5 px-4 leading-[1.65] text-[#C6D1E2]">
                      {row.leftValue}
                    </td>
                    <td className="py-3.5 pl-4 leading-[1.65] text-[#F4F6FA]">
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
      <div className="flex flex-col space-y-9 sm:space-y-11 pt-2">
        {chapter.sections.map((section, sectionIdx) => (
          <section
            key={section.id}
            className={`flex flex-col gap-5 ${
              sectionIdx > 0 ? 'border-t border-white/10 pt-8 sm:pt-10' : ''
            }`}
          >
            <div>
              <p className="font-mono-tabular text-xs font-bold tracking-wide text-[#D4A017]">
                Section 0{sectionIdx + 1}
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-[1.8rem] font-bold tracking-tight leading-[1.22] text-[#F4F6FA] text-balance">
                {section.heading}
              </h2>
            </div>

            <div className="flex max-w-[68ch] flex-col space-y-5 text-[16px] sm:text-[17px] leading-[1.72] text-[#D2DCEB]">
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={`${section.id}-${pIdx}`}>{paragraph}</p>
              ))}
            </div>

            {section.codeSnippet && (
              <div className="pt-1">
                <PseudocodeBlock snippet={section.codeSnippet} />
              </div>
            )}

            {section.highlightLabel && section.highlightText && (
              <aside className="mt-1 max-w-[68ch] rounded-xl border border-[#D4A017]/40 bg-[#0B1F3A] p-5 sm:p-6">
                <p className="text-xs sm:text-[13px] font-bold tracking-wide text-[#D4A017]">
                  {section.highlightLabel}
                </p>
                <p className="mt-2 text-[15px] sm:text-[16px] leading-[1.68] text-[#F4F6FA]">
                  {section.highlightText}
                </p>
              </aside>
            )}
          </section>
        ))}
      </div>

      {/* Embedded Interactive Reorg Calculator in Chapter 4 */}
      {chapter.hasInteractiveReorgCalc && (
        <div data-inspector-section="true">
          <NakamotoReorgSimulator />
        </div>
      )}

      {/* Chapter 3 quick link to Block Weight Lab */}
      {chapter.id === 'blocksize-war-2017' && (
        <aside className="flex flex-col gap-4 rounded-2xl border border-[#D4A017]/45 bg-[#0B1F3A] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#D4A017]">
              Hands-On Protocol Tool
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-[#F4F6FA]">
              Experiment with base bytes vs. witness bytes in the Block Weight &amp; SegWit Calculator.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToLabs}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D4A017] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#081326] hover:bg-[#E5BA47] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Protocol Labs
          </button>
        </aside>
      )}

      {/* Check-for-Understanding Callouts */}
      <section className="rounded-2xl border border-white/15 bg-[#0B1F3A] p-5 sm:p-7">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-[#D4A017] shrink-0" aria-hidden="true" />
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Check Your Understanding
          </h2>
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-[#C6D1E2]">
          Pause and reason through each prompt before revealing the protocol explanation.
        </p>

        <div className="mt-5 flex flex-col gap-3.5">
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
      <section className="rounded-2xl border border-white/15 bg-[#0B1F3A] p-5 sm:p-7">
        <div className="flex items-center gap-2.5">
          <BookMarked className="h-5 w-5 text-[#D4A017] shrink-0" aria-hidden="true" />
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Primary Sources &amp; Specs
          </h2>
        </div>
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          {chapter.primarySources.map((source) => (
            <div
              key={source.identifier}
              className="rounded-xl border border-white/12 bg-[#081326] p-4 sm:p-5"
            >
              <p className="font-mono-tabular text-xs font-bold text-[#D4A017]">
                {source.identifier}
              </p>
              <p className="mt-1.5 text-[15px] font-bold leading-snug text-[#F4F6FA]">
                {source.title}
              </p>
              <p className="mt-1.5 text-sm leading-[1.6] text-[#C6D1E2]">
                {source.scope}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Completion + Prev / Next Navigation Footer */}
      <nav
        aria-label="Chapter navigation"
        className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-[#0B1F3A] p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            isCompleted
              ? 'bg-[#D4A017]/20 text-[#D4A017] border border-[#D4A017]/60 hover:bg-[#D4A017]/30'
              : 'bg-[#D4A017] text-[#081326] hover:bg-[#E5BA47]'
          }`}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>{isCompleted ? 'Chapter Completed' : 'Mark Chapter Complete'}</span>
        </button>

        <div className="flex items-center justify-between gap-2.5 sm:gap-3 sm:justify-end">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            className="inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 sm:gap-2 rounded-lg border border-white/15 bg-[#081326] px-3 sm:px-4 py-2 text-sm font-semibold text-[#F4F6FA] transition-colors hover:border-[#D4A017]/70 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Previous</span>
          </button>

          {hasNext ? (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 sm:gap-2 rounded-lg border border-[#D4A017]/60 bg-[#081326] px-3 sm:px-4 py-2 text-sm font-semibold text-[#F4F6FA] transition-colors hover:bg-[#D4A017] hover:text-[#081326] cursor-pointer whitespace-nowrap"
            >
              <span>Next Chapter</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToQuiz}
              className="inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-[#D4A017] px-3 sm:px-4 py-2 text-sm font-bold text-[#081326] transition-colors hover:bg-[#E5BA47] cursor-pointer whitespace-nowrap"
            >
              <span>Finish &amp; Quiz</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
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
    <div className="rounded-xl border border-white/12 bg-[#081326] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="font-mono-tabular text-xs sm:text-[13px] font-bold text-[#D4A017] pt-0.5 shrink-0">
          Q{index}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-[1.6] text-[#F4F6FA]">
            {callout.prompt}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-[#C6D1E2] hover:border-white/30 hover:text-[#F4F6FA] transition-colors cursor-pointer"
            >
              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAnswer((prev) => !prev)}
              aria-expanded={showAnswer}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D4A017]/50 bg-[#0B1F3A] px-3.5 py-2 text-xs font-bold text-[#D4A017] hover:bg-[#D4A017]/15 transition-colors cursor-pointer"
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
            <p className="mt-3 rounded-lg border border-white/10 bg-[#0B1F3A] px-3.5 py-2.5 text-[13.5px] leading-[1.6] text-[#C6D1E2]">
              <strong className="text-[#F4F6FA]">Hint: </strong>
              {callout.hint}
            </p>
          )}

          {showAnswer && (
            <p className="mt-3 rounded-lg border border-[#D4A017]/35 bg-[#0B1F3A] px-3.5 py-3 text-[14.5px] leading-[1.65] text-[#F4F6FA]">
              {callout.answer}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
