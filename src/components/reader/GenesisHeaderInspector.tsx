import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface HeaderField {
  key: string;
  label: string;
  bytes: string;
  value: string;
  note: string;
  isHash?: boolean;
  copyable?: boolean;
}

const GENESIS_HASH = '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f';
const GENESIS_PREV = '0000000000000000000000000000000000000000000000000000000000000000';
const GENESIS_MERKLE = '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b';
const GENESIS_COINBASE =
  'The Times 03/Jan/2009 Chancellor on brink of second bailout for banks';

const HASH_FIELDS: HeaderField[] = [
  {
    key: 'prevHash',
    label: 'hashPrevBlock',
    bytes: '32 B',
    value: GENESIS_PREV,
    note: 'All zeros — Block 0 has no parent block.',
    isHash: true,
    copyable: true,
  },
  {
    key: 'merkleRoot',
    label: 'hashMerkleRoot',
    bytes: '32 B',
    value: GENESIS_MERKLE,
    note: 'Commits solely to the genesis coinbase transaction.',
    isHash: true,
    copyable: true,
  },
];

const SCALAR_FIELDS: HeaderField[] = [
  {
    key: 'version',
    label: 'nVersion',
    bytes: '4 B',
    value: '0x00000001 (1)',
    note: 'Original block header format version.',
  },
  {
    key: 'time',
    label: 'nTime',
    bytes: '4 B',
    value: '1231006505 (2009-01-03 18:15:05 UTC)',
    note: 'Unix epoch timestamp inside the 80-byte header.',
  },
  {
    key: 'bits',
    label: 'nBits',
    bytes: '4 B',
    value: '0x1d00ffff (Difficulty 1.0)',
    note: 'Compact target threshold establishing initial PoW floor.',
  },
  {
    key: 'nonce',
    label: 'nNonce',
    bytes: '4 B',
    value: '2083236893 (0x7c2bac1d)',
    note: 'Winning SHA-256d counter with 10 leading hex zeros.',
  },
];

function formatCompactHash(hash: string): string {
  if (hash.length <= 24) {
    return hash;
  }
  return `${hash.slice(0, 14)}…${hash.slice(-12)}`;
}

export function GenesisHeaderInspector() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedHashes, setExpandedHashes] = useState(false);

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'absolute';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    }
  }

  return (
    <section
      data-inspector-section="true"
      aria-label="Genesis Block Header Inspector"
      className="rounded-2xl border border-[#D4A017]/40 bg-[#0B1F3A] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#D4A017]">
            Interactive 80-Byte Block Inspector
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Block 0 Header &amp; Coinbase Record
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy('blockHash', GENESIS_HASH)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0 ${
            copiedKey === 'blockHash'
              ? 'border border-[#D4A017] bg-[#D4A017]/20 text-[#D4A017]'
              : 'bg-[#D4A017] text-[#081326] hover:bg-[#E5BA47]'
          }`}
        >
          {copiedKey === 'blockHash' ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Copied Hash</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy Hash</span>
            </>
          )}
        </button>
      </div>

      {/* Block Hash Highlight */}
      <div className="mt-5 rounded-xl border border-[#D4A017]/30 bg-[#081326] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#C6D1E2]">
            SHA-256d Block Hash · Height 0
          </span>
          <button
            type="button"
            onClick={() => setExpandedHashes((prev) => !prev)}
            className="font-semibold text-[#D4A017] hover:text-[#E5BA47] transition-colors cursor-pointer sm:hidden"
          >
            {expandedHashes ? 'Compact hex' : 'Show full hex'}
          </button>
          <span className="hidden sm:inline font-mono-tabular text-[#D4A017]">
            80-byte header digest
          </span>
        </div>

        <p className="mt-2 font-mono-tabular text-[13px] sm:text-sm font-medium leading-relaxed text-[#F4F6FA] break-all">
          <span className="sm:hidden">
            {expandedHashes ? GENESIS_HASH : formatCompactHash(GENESIS_HASH)}
          </span>
          <span className="hidden sm:inline">{GENESIS_HASH}</span>
        </p>
      </div>

      {/* Group 1: 32-Byte Hash Fields */}
      <div className="mt-5">
        <p className="text-xs font-bold tracking-wide text-[#9AB0CE]">
          32-Byte Hash References (64 B)
        </p>
        <div className="mt-2.5 flex flex-col gap-3">
          {HASH_FIELDS.map((field) => (
            <div
              key={field.key}
              className="flex flex-col gap-3 rounded-xl border border-white/12 bg-[#081326] p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#D4A017]">
                    {field.label}
                  </span>
                  <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                  <span className="font-mono-tabular text-[#9AB0CE]">
                    {field.bytes}
                  </span>
                </div>
                <p className="mt-1.5 font-mono-tabular text-[12.5px] sm:text-[13px] leading-relaxed text-[#F4F6FA] break-all">
                  <span className="sm:hidden">
                    {expandedHashes ? field.value : formatCompactHash(field.value)}
                  </span>
                  <span className="hidden sm:inline">{field.value}</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9AB0CE]">
                  {field.note}
                </p>
              </div>

              {field.copyable && (
                <button
                  type="button"
                  onClick={() => void handleCopy(field.key, field.value)}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer self-start shrink-0 whitespace-nowrap ${
                    copiedKey === field.key
                      ? 'border-[#D4A017] bg-[#D4A017]/20 text-[#D4A017]'
                      : 'border-white/15 bg-[#0B1F3A] text-[#C6D1E2] hover:border-[#D4A017]/70 hover:text-[#F4F6FA]'
                  }`}
                >
                  {copiedKey === field.key ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Group 2: 4-Byte Scalar Header Fields */}
      <div className="mt-5">
        <p className="text-xs font-bold tracking-wide text-[#9AB0CE]">
          4-Byte Consensus Parameters (16 B)
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SCALAR_FIELDS.map((field) => (
            <div
              key={field.key}
              className="rounded-xl border border-white/12 bg-[#081326] p-4"
            >
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-[#D4A017]">
                  {field.label}
                </span>
                <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                <span className="font-mono-tabular text-[#9AB0CE]">
                  {field.bytes}
                </span>
              </div>
              <p className="mt-1.5 font-mono-tabular text-[13px] font-medium leading-snug text-[#F4F6FA] break-words">
                {field.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#9AB0CE]">
                {field.note}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Coinbase Headline + Gap Summary */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/12 bg-[#081326] p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#D4A017]">
              Coinbase Headline Message
            </p>
            <button
              type="button"
              onClick={() => void handleCopy('coinbase', GENESIS_COINBASE)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-semibold text-[#C6D1E2] hover:text-[#D4A017] transition-colors cursor-pointer"
            >
              {copiedKey === 'coinbase' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#D4A017]" aria-hidden="true" />
                  <span className="text-[#D4A017]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-1.5 font-mono text-[12.5px] leading-relaxed text-[#F4F6FA]">
            &ldquo;{GENESIS_COINBASE}&rdquo;
          </p>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#081326] p-4">
          <p className="text-xs font-bold text-[#D4A017]">
            Reward Status &amp; Block 1 Gap
          </p>
          <p className="mt-2 text-[13.5px] leading-[1.6] text-[#C6D1E2]">
            <strong className="text-[#F4F6FA]">50 BTC (Unspendable):</strong> Omitted from the UTXO database in Core&apos;s chainstate.
          </p>
          <p className="mt-1.5 font-mono-tabular text-xs text-[#9AB0CE]">
            Block 1 mined 2009-01-09 02:54:25 UTC (~5d 8h 39m gap; 463,160 s).
          </p>
        </div>
      </div>
    </section>
  );
}
