import type { ReactNode } from 'react';
import type { PseudocodeSnippet } from '@/src/types/lesson';

const KEYWORDS = new Set([
  'bool',
  'const',
  'int',
  'int64_t',
  'size_t',
  'if',
  'return',
  'for',
  'auto',
  'true',
  'false',
]);

function highlightLine(line: string): ReactNode[] {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = codePart.split(/(\b[A-Za-z_][A-Za-z0-9_]*\b|"[^"]*"|\b\d[\d_]*\b)/g);

  const nodes: ReactNode[] = tokens.map((token, idx) => {
    if (!token) {
      return null;
    }
    if (KEYWORDS.has(token)) {
      return (
        <span key={idx} className="text-[#D4A017] font-medium">
          {token}
        </span>
      );
    }
    if (token.startsWith('"') && token.endsWith('"')) {
      return (
        <span key={idx} className="text-emerald-300">
          {token}
        </span>
      );
    }
    if (/^\d[\d_]*$/.test(token)) {
      return (
        <span key={idx} className="text-sky-300">
          {token}
        </span>
      );
    }
    if (/^[A-Z][A-Za-z0-9_]*$/.test(token)) {
      return (
        <span key={idx} className="text-[#F4F6FA]">
          {token}
        </span>
      );
    }
    return (
      <span key={idx} className="text-[#B8C4D9]">
        {token}
      </span>
    );
  });

  if (commentPart) {
    nodes.push(
      <span key="comment" className="text-[#7E91B0] italic">
        {commentPart}
      </span>,
    );
  }

  return nodes;
}

export function PseudocodeBlock({ snippet }: { snippet: PseudocodeSnippet }) {
  const lines = snippet.code.split('\n');

  return (
    <div className="my-2 max-w-[68ch] overflow-hidden rounded-xl border border-white/15 bg-[#081326]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#0B1F3A] px-4 py-3 sm:px-5">
        <span className="text-xs sm:text-[13px] font-bold text-[#F4F6FA]">{snippet.title}</span>
        <span className="text-[11px] font-semibold text-[#D4A017]">
          {snippet.languageLabel}
        </span>
      </div>

      <pre className="overflow-x-auto p-4 sm:p-5 font-mono-tabular text-[12.5px] sm:text-[13px] leading-[1.68]">
        <code>
          {lines.map((line, idx) => (
            <div key={idx} className="flex gap-4">
              <span className="w-5 shrink-0 select-none text-right text-[#7E91B0]/60">
                {idx + 1}
              </span>
              <span className="flex-1 whitespace-pre">{highlightLine(line)}</span>
            </div>
          ))}
        </code>
      </pre>

      <div className="border-t border-white/10 bg-[#0B1F3A]/60 px-4 py-2.5 sm:px-5 text-xs text-[#9AB0CE]">
        {snippet.caption}
      </div>
    </div>
  );
}
