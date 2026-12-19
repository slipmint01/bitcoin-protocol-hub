import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface HeaderField {
  key: string;
  label: string;
  bytes: string;
  value: string;
  note: string;
  copyable?: boolean;
}

const GENESIS_HASH = '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f';
const GENESIS_MERKLE = '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b';
const GENESIS_COINBASE =
  'The Times 03/Jan/2009 Chancellor on brink of second bailout for banks';

const HEADER_FIELDS: HeaderField[] = [
  {
    key: 'version',
    label: 'nVersion',
    bytes: '4 B',
    value: '0x00000001 (1)',
    note: 'Original block header format version.',
  },
  {
    key: 'prevHash',
    label: 'hashPrevBlock',
    bytes: '32 B',
    value: '0000000000000000000000000000000000000000000000000000000000000000',
    note: 'All zeros — Block 0 has no parent block.',
  },
  {
    key: 'merkleRoot',
    label: 'hashMerkleRoot',
    bytes: '32 B',
    value: GENESIS_MERKLE,
    note: 'Commits solely to the genesis coinbase transaction.',
    copyable: true,
  },
  {
    key: 'time',
    label: 'nTime',
    bytes: '4 B',
    value: '1231006505 (2009-01-03 18:15:05 UTC)',
    note: 'Unix epoch timestamp embedded inside the 80-byte header.',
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
    note: 'Winning SHA-256d counter producing 10 leading hex zeros.',
  },
];

export function GenesisHeaderInspector() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Fallback for restricted clipboard contexts.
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
      aria-label="Genesis Block Header Inspector"
      className="rounded-xl border border-[#D4A017]/35 bg-[#0B1F3A] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#D4A017]">
            Interactive 80-Byte Block Inspector
          </p>
          <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[#F4F6FA]">
            Block 0 Header &amp; Coinbase Record
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy('blockHash', GENESIS_HASH)}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#D4A017] px-3.5 py-2 text-xs font-semibold text-[#081326] hover:bg-[#E5BA47] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          {copiedKey === 'blockHash' ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied Hash</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Hash</span>
            </>
          )}
        </button>
      </div>

      {/* Block Hash Highlight */}
      <div className="mt-4 rounded-lg border border-white/10 bg-[#081326] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7E91B0]">
          <span>SHA-256d Block Hash (Height 0 · Display Order)</span>
          <span className="font-mono-tabular text-[#D4A017]">80-byte header digest</span>
        </div>
        <p className="mt-1.5 break-all font-mono-tabular text-xs sm:text-sm font-medium text-[#F4F6FA]">
          {GENESIS_HASH}
        </p>
      </div>

      {/* 80-Byte Header Fields */}
      <div className="mt-4 divide-y divide-white/10 rounded-lg border border-white/10 bg-[#081326]">
        {HEADER_FIELDS.map((field) => (
          <div
            key={field.key}
            className="flex flex-col gap-1.5 p-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-[#D4A017]">
                  {field.label}
                </span>
                <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                <span className="font-mono-tabular text-[11px] text-[#7E91B0]">
                  {field.bytes}
                </span>
              </div>
              <p className="mt-1 break-all font-mono-tabular text-xs text-[#F4F6FA]">
                {field.value}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E91B0]">{field.note}</p>
            </div>

            {field.copyable && (
              <button
                type="button"
                onClick={() => void handleCopy(field.key, field.value)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-white/15 bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-medium text-[#B8C4D9] hover:border-[#D4A017]/60 hover:text-[#F4F6FA] transition-colors cursor-pointer self-start shrink-0"
              >
                {copiedKey === field.key ? (
                  <>
                    <Check className="h-3 w-3 text-[#D4A017]" aria-hidden="true" />
                    <span className="text-[#D4A017]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Coinbase Headline + Gap Summary */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-[#081326] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-[#D4A017]">
              Coinbase Headline Message
            </p>
            <button
              type="button"
              onClick={() => void handleCopy('coinbase', GENESIS_COINBASE)}
              className="text-[11px] text-[#B8C4D9] hover:text-[#D4A017] transition-colors cursor-pointer"
            >
              {copiedKey === 'coinbase' ? 'Copied' : 'Copy text'}
            </button>
          </div>
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#F4F6FA]">
            &ldquo;{GENESIS_COINBASE}&rdquo;
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#081326] p-3.5">
          <p className="text-[11px] font-medium text-[#D4A017]">
            Reward Status &amp; Block 1 Gap
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#B8C4D9]">
            <strong className="text-[#F4F6FA]">50 BTC (Unspendable):</strong> Omitted from the UTXO database in Core&apos;s chainstate.
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[#7E91B0]">
            Block 1 mined 2009-01-09 02:54:25 UTC (~5d 8h 39m gap; 463,160 s).
          </p>
        </div>
      </div>
    </section>
  );
}
