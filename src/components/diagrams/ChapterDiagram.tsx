import { useState } from 'react';
import type { DiagramKind } from '@/src/types/lesson';

interface ChapterDiagramProps {
  kind: DiagramKind;
  title: string;
  caption: string;
}

export function ChapterDiagram({ kind, title, caption }: ChapterDiagramProps) {
  const [mode, setMode] = useState<'primary' | 'secondary'>('primary');

  const toggleLabels: Record<DiagramKind, [string, string]> = {
    genesis: ['80-Byte Header', 'Gap to Block 1'],
    manipulation: ['Audit Boundary', 'Wash & Outage Shock'],
    forks: ['Soft Fork Venn', 'Hard Fork Split'],
    blocksize: ['UTXO vs Witness Strip', 'TXID Non-Malleability'],
    'fifty-one': ['Private Reorg Race', 'Invalid Rule Rejected'],
    patching: ['CVE-2018-17144 Flow', 'Upgrade Lag Curve'],
    taproot: ['Key-Path Spend', 'MAST Script-Path'],
  };

  const [primaryLabel, secondaryLabel] = toggleLabels[kind];

  return (
    <figure className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#D4A017]">
            Technical Architecture Diagram
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#F4F6FA]">
            {title}
          </h3>
        </div>

        <div
          className="inline-flex rounded-lg border border-white/10 bg-[#081326] p-1 self-start sm:self-auto"
          role="group"
          aria-label="Diagram view selector"
        >
          <button
            type="button"
            onClick={() => setMode('primary')}
            className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'primary'
                ? 'bg-[#D4A017] text-[#081326]'
                : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
            }`}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            onClick={() => setMode('secondary')}
            className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'secondary'
                ? 'bg-[#D4A017] text-[#081326]'
                : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
            }`}
          >
            {secondaryLabel}
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-white/10 bg-[#081326] p-2 sm:p-4">
        {kind === 'genesis' && <GenesisBlockSvg mode={mode} />}
        {kind === 'manipulation' && <ManipulationSvg mode={mode} />}
        {kind === 'forks' && <ForksVennSvg mode={mode} />}
        {kind === 'blocksize' && <SegWitSerializationSvg mode={mode} />}
        {kind === 'fifty-one' && <ReorgTimelineSvg mode={mode} />}
        {kind === 'patching' && <PatchingTimelineSvg mode={mode} />}
        {kind === 'taproot' && <TaprootSvg mode={mode} />}
      </div>

      <figcaption className="mt-3 text-xs leading-relaxed text-[#B8C4D9]">
        {caption}
      </figcaption>
    </figure>
  );
}

function GenesisBlockSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const showGap = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 260"
      className="h-auto w-full"
      role="img"
      aria-label="Genesis Block 0 80-byte header anatomy and 6-day timeline gap to Block 1"
    >
      <rect x="24" y="20" width="632" height="220" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="44" y="48" fill="#F4F6FA" fontSize="14" fontWeight="600">
        {showGap
          ? 'Timeline: Block 0 (Jan 3, 2009) to Block 1 (Jan 9, 2009)'
          : 'Block 0 80-Byte Header Anatomy (SHA-256d Preimage)'}
      </text>

      {!showGap ? (
        <>
          {[
            { x: 44, w: 66, label: 'Version', size: '4 B' },
            { x: 116, w: 152, label: 'PrevHash (All 0s)', size: '32 B' },
            { x: 274, w: 152, label: 'Merkle Root', size: '32 B' },
            { x: 432, w: 66, label: 'nTime', size: '4 B' },
            { x: 504, w: 64, label: 'nBits', size: '4 B' },
            { x: 574, w: 62, label: 'nNonce', size: '4 B' },
          ].map((part) => (
            <g key={part.label}>
              <rect
                x={part.x}
                y="74"
                width={part.w}
                height="58"
                rx="6"
                fill="#081326"
                stroke="#D4A017"
                strokeWidth="1.5"
              />
              <text
                x={part.x + part.w / 2}
                y="99"
                textAnchor="middle"
                fill="#F4F6FA"
                fontSize="10.5"
                fontWeight="600"
              >
                {part.label}
              </text>
              <text
                x={part.x + part.w / 2}
                y="117"
                textAnchor="middle"
                fill="#D4A017"
                fontSize="10"
                fontFamily="monospace"
              >
                {part.size}
              </text>
            </g>
          ))}

          <line x1="340" y1="132" x2="340" y2="156" stroke="#D4A017" strokeWidth="1.5" />
          <rect x="92" y="156" width="496" height="58" rx="8" fill="#081326" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="340" y="178" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="600">
            SHA-256d(80 Bytes) · Unspendable 50 BTC Coinbase Omitted from UTXO Set
          </text>
          <text x="340" y="199" textAnchor="middle" fill="#F4F6FA" fontSize="10.5" fontFamily="monospace">
            000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f
          </text>
        </>
      ) : (
        <>
          <rect x="44" y="88" width="166" height="82" rx="8" fill="#081326" stroke="#D4A017" strokeWidth="2" />
          <text x="127" y="114" textAnchor="middle" fill="#D4A017" fontSize="11.5" fontFamily="monospace">
            Block 0 (Genesis)
          </text>
          <text x="127" y="136" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
            2009-01-03 18:15:05
          </text>
          <text x="127" y="155" textAnchor="middle" fill="#7E91B0" fontSize="10">
            50 BTC unspendable
          </text>

          <line x1="210" y1="129" x2="470" y2="129" stroke="#D4A017" strokeWidth="2" strokeDasharray="6 5" />
          <rect x="252" y="100" width="176" height="56" rx="6" fill="#102849" stroke="#D4A017" strokeWidth="1" />
          <text x="340" y="124" textAnchor="middle" fill="#D4A017" fontSize="11.5" fontWeight="600">
            ~6-Day Gap (5d 8h 39m)
          </text>
          <text x="340" y="143" textAnchor="middle" fill="#B8C4D9" fontSize="10" fontFamily="monospace">
            463,160 seconds elapsed
          </text>

          <rect x="470" y="88" width="166" height="82" rx="8" fill="#081326" stroke="#38BDF8" strokeWidth="1.75" />
          <text x="553" y="114" textAnchor="middle" fill="#7DD3FC" fontSize="11.5" fontFamily="monospace">
            Block 1 (First Spendable)
          </text>
          <text x="553" y="136" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
            2009-01-09 02:54:25
          </text>
          <text x="553" y="155" textAnchor="middle" fill="#7E91B0" fontSize="10">
            50 BTC spendable UTXO
          </text>

          <text x="340" y="210" textAnchor="middle" fill="#B8C4D9" fontSize="11">
            Many historians view the gap as Satoshi testing the release &amp; proving no pre-mine sprint
          </text>
        </>
      )}
    </svg>
  );
}

function ManipulationSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const isShock = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 280"
      className="h-auto w-full"
      role="img"
      aria-label="Diagram comparing off-chain exchange matching with on-chain Bitcoin settlement"
    >
      <defs>
        <marker
          id="arrow-gold"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#D4A017" />
        </marker>
        <marker
          id="arrow-slate"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#7E91B0" />
        </marker>
      </defs>

      <rect
        x="24"
        y="24"
        width="300"
        height="232"
        rx="10"
        fill="#0B1F3A"
        stroke={isShock ? '#EF4444' : '#334E73'}
        strokeWidth="1.5"
      />
      <text x="44" y="52" fill="#F4F6FA" fontSize="14" fontWeight="600">
        Off-Chain Exchange Venue
      </text>
      <text x="44" y="72" fill="#7E91B0" fontSize="11">
        Private SQL ledger · Invisible to full nodes
      </text>

      <rect
        x="44"
        y="90"
        width="260"
        height="88"
        rx="6"
        fill="#081326"
        stroke="#223B5E"
        strokeWidth="1"
      />
      <text x="58" y="112" fill="#B8C4D9" fontSize="12" fontWeight="500">
        {isShock ? 'Wash Loops & Spoof Walls' : 'Internal Order Matching'}
      </text>

      {isShock ? (
        <>
          <path
            d="M 96 146 C 120 120, 190 120, 214 146"
            fill="none"
            stroke="#D4A017"
            strokeWidth="1.75"
            markerEnd="url(#arrow-gold)"
          />
          <path
            d="M 214 152 C 190 174, 120 174, 96 152"
            fill="none"
            stroke="#D4A017"
            strokeWidth="1.75"
            markerEnd="url(#arrow-gold)"
          />
          <text x="116" y="148" fill="#D4A017" fontSize="11" fontWeight="600">
            Self-Trade Loop
          </text>
        </>
      ) : (
        <>
          <rect x="58" y="128" width="108" height="14" rx="2" fill="#102849" />
          <rect x="58" y="128" width="76" height="14" rx="2" fill="#38BDF8" opacity="0.5" />
          <rect x="182" y="128" width="108" height="14" rx="2" fill="#102849" />
          <rect x="182" y="128" width="84" height="14" rx="2" fill="#D4A017" opacity="0.55" />
          <text x="58" y="162" fill="#7E91B0" fontSize="11">
            Bids &amp; Asks matched in RAM
          </text>
        </>
      )}

      <rect
        x="44"
        y="194"
        width="260"
        height="44"
        rx="6"
        fill="#081326"
        stroke={isShock ? '#EF4444' : '#223B5E'}
        strokeWidth="1"
      />
      <text
        x="174"
        y="221"
        textAnchor="middle"
        fill={isShock ? '#FCA5A5' : '#B8C4D9'}
        fontSize="12"
        fontWeight="500"
      >
        {isShock ? 'API Throttled / Margin Liquidation Cascade' : 'Custody & Margin Accounting'}
      </text>

      <line
        x1="324"
        y1="140"
        x2="386"
        y2="140"
        stroke={isShock ? '#7E91B0' : '#D4A017'}
        strokeWidth="2"
        strokeDasharray={isShock ? '5 4' : undefined}
        markerEnd={isShock ? 'url(#arrow-slate)' : 'url(#arrow-gold)'}
      />
      <text x="355" y="124" textAnchor="middle" fill="#B8C4D9" fontSize="10">
        Net Batch
      </text>
      <text x="355" y="158" textAnchor="middle" fill="#7E91B0" fontSize="10">
        {isShock ? 'Halted' : 'Settlement'}
      </text>

      <rect
        x="394"
        y="24"
        width="262"
        height="232"
        rx="10"
        fill="#0B1F3A"
        stroke="#D4A017"
        strokeWidth="1.5"
      />
      <text x="414" y="52" fill="#F4F6FA" fontSize="14" fontWeight="600">
        On-Chain UTXO Ledger
      </text>
      <text x="414" y="72" fill="#D4A017" fontSize="11">
        Publicly auditable · Consensus verified
      </text>

      {[0, 1, 2].map((idx) => {
        const y = 96 + idx * 52;
        return (
          <g key={idx}>
            <rect
              x="414"
              y={y}
              width="222"
              height="38"
              rx="6"
              fill="#081326"
              stroke="#334E73"
              strokeWidth="1"
            />
            <text x="428" y={y + 23} fill="#F4F6FA" fontSize="12" fontFamily="monospace">
              Block #{840000 + idx}
            </text>
            <text x="622" y={y + 23} textAnchor="end" fill="#D4A017" fontSize="11">
              Valid UTXOs
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ForksVennSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const isHard = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 280"
      className="h-auto w-full"
      role="img"
      aria-label="Soft fork versus hard fork rule-set Venn diagram"
    >
      {/* Left: Venn diagram */}
      <rect x="24" y="24" width="292" height="232" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="44" y="50" fill="#F4F6FA" fontSize="13.5" fontWeight="600">
        {isHard ? 'Hard Fork: Disjoint Rule Sets' : 'Soft Fork: Nested Rule Set'}
      </text>

      {!isHard ? (
        <>
          <circle cx="170" cy="148" r="78" fill="#081326" stroke="#7E91B0" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="170" y="88" textAnchor="middle" fill="#B8C4D9" fontSize="11">
            Valid Legacy Blocks (Old Rules)
          </text>
          <circle cx="170" cy="158" r="46" fill="#D4A017" fillOpacity="0.18" stroke="#D4A017" strokeWidth="2" />
          <text x="170" y="154" textAnchor="middle" fill="#F4F6FA" fontSize="12" fontWeight="600">
            Valid Soft-Fork
          </text>
          <text x="170" y="170" textAnchor="middle" fill="#D4A017" fontSize="10.5">
            Blocks (Strict Subset)
          </text>
        </>
      ) : (
        <>
          <circle cx="142" cy="148" r="56" fill="#081326" stroke="#7E91B0" strokeWidth="1.5" />
          <circle cx="198" cy="148" r="56" fill="#D4A017" fillOpacity="0.15" stroke="#D4A017" strokeWidth="2" />
          <text x="112" y="146" textAnchor="middle" fill="#B8C4D9" fontSize="11">
            Old Only
          </text>
          <text x="170" y="146" textAnchor="middle" fill="#F4F6FA" fontSize="10.5">
            Overlap
          </text>
          <text x="228" y="146" textAnchor="middle" fill="#D4A017" fontSize="11" fontWeight="600">
            New Only
          </text>
          <text x="170" y="232" textAnchor="middle" fill="#FCA5A5" fontSize="11">
            Old nodes reject &quot;New Only&quot; blocks
          </text>
        </>
      )}

      {/* Right: Chain convergence vs split */}
      <rect x="336" y="24" width="320" height="232" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="356" y="50" fill="#F4F6FA" fontSize="13.5" fontWeight="600">
        {isHard ? 'Chain History Split' : 'Single Longest Chain Preserved'}
      </text>

      <rect x="356" y="122" width="52" height="36" rx="6" fill="#081326" stroke="#7E91B0" strokeWidth="1.5" />
      <text x="382" y="144" textAnchor="middle" fill="#B8C4D9" fontSize="11" fontFamily="monospace">
        B_n
      </text>
      <line x1="408" y1="140" x2="434" y2="140" stroke="#7E91B0" strokeWidth="1.5" />

      <rect x="434" y="122" width="56" height="36" rx="6" fill="#081326" stroke="#7E91B0" strokeWidth="1.5" />
      <text x="462" y="144" textAnchor="middle" fill="#B8C4D9" fontSize="11" fontFamily="monospace">
        B_n+1
      </text>

      {!isHard ? (
        <>
          <line x1="490" y1="140" x2="518" y2="140" stroke="#D4A017" strokeWidth="2" />
          <rect x="518" y="122" width="116" height="36" rx="6" fill="#D4A017" fillOpacity="0.18" stroke="#D4A017" strokeWidth="2" />
          <text x="576" y="144" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
            B_n+2 (SegWit)
          </text>
          <text x="496" y="198" textAnchor="middle" fill="#B8C4D9" fontSize="11">
            Old nodes see valid anyone-can-spend
          </text>
          <text x="496" y="214" textAnchor="middle" fill="#D4A017" fontSize="11">
            Upgraded nodes enforce witness script
          </text>
        </>
      ) : (
        <>
          <line x1="490" y1="132" x2="524" y2="96" stroke="#D4A017" strokeWidth="2" />
          <rect x="524" y="78" width="112" height="36" rx="6" fill="#D4A017" fillOpacity="0.18" stroke="#D4A017" strokeWidth="2" />
          <text x="580" y="100" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
            Fork Chain A
          </text>

          <line x1="490" y1="148" x2="524" y2="184" stroke="#7E91B0" strokeWidth="1.5" />
          <rect x="524" y="166" width="112" height="36" rx="6" fill="#081326" stroke="#7E91B0" strokeWidth="1.5" />
          <text x="580" y="188" textAnchor="middle" fill="#B8C4D9" fontSize="11" fontFamily="monospace">
            Legacy Chain B
          </text>
          <text x="496" y="232" textAnchor="middle" fill="#FCA5A5" fontSize="11">
            Permanent ticker &amp; UTXO divergence
          </text>
        </>
      )}
    </svg>
  );
}

function SegWitSerializationSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const showHashFlow = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 280"
      className="h-auto w-full"
      role="img"
      aria-label="UTXO base serialization versus SegWit witness strip and TXID non-malleability"
    >
      <rect x="24" y="20" width="632" height="240" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="44" y="46" fill="#F4F6FA" fontSize="14" fontWeight="600">
        {showHashFlow
          ? 'BIP 141 / 144: Why Witness Malleability Cannot Mutate TXID'
          : 'Legacy UTXO Serialization vs. SegWit Witness Strip (4 WU vs 1 WU)'}
      </text>

      {/* Legacy Base Fields (4 WU / byte) */}
      <text x="44" y="76" fill="#D4A017" fontSize="11.5" fontWeight="600">
        Base Transaction Fields (4 WU per byte · Hashed into TXID)
      </text>

      {[
        { x: 44, w: 92, label: 'nVersion', sub: '4 B' },
        { x: 142, w: 152, label: 'vin (OutPoints)', sub: 'UTXO Refs' },
        { x: 300, w: 152, label: 'vout (Outputs)', sub: 'New UTXOs' },
        { x: 458, w: 92, label: 'nLockTime', sub: '4 B' },
      ].map((f) => (
        <g key={f.label}>
          <rect x={f.x} y="88" width={f.w} height="48" rx="6" fill="#081326" stroke="#D4A017" strokeWidth="1.5" />
          <text x={f.x + f.w / 2} y="109" textAnchor="middle" fill="#F4F6FA" fontSize="11.5" fontFamily="monospace">
            {f.label}
          </text>
          <text x={f.x + f.w / 2} y="126" textAnchor="middle" fill="#D4A017" fontSize="10">
            {f.sub}
          </text>
        </g>
      ))}

      {/* SegWit Witness Strip (1 WU / byte) */}
      <text x="44" y="164" fill="#38BDF8" fontSize="11.5" fontWeight="600">
        SegWit Witness Strip (1 WU per byte · Excluded from TXID, Included in WTXID)
      </text>

      <rect x="44" y="176" width="110" height="48" rx="6" fill="#081326" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="99" y="197" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
        Marker+Flag
      </text>
      <text x="99" y="213" textAnchor="middle" fill="#7DD3FC" fontSize="10">
        0x00 0x01
      </text>

      <rect x="162" y="176" width="290" height="48" rx="6" fill="#081326" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="307" y="197" textAnchor="middle" fill="#F4F6FA" fontSize="11.5" fontFamily="monospace">
        Witness Stack [Signatures, Pubkeys]
      </text>
      <text x="307" y="213" textAnchor="middle" fill="#7DD3FC" fontSize="10">
        {showHashFlow ? 'Third-party signature tweak changes WTXID only' : '75% discount · 1 WU/byte'}
      </text>

      {/* Right Summary Box */}
      <rect x="468" y="176" width="168" height="48" rx="6" fill="#102849" stroke="#D4A017" strokeWidth="1.5" />
      <text x="552" y="196" textAnchor="middle" fill="#D4A017" fontSize="11" fontWeight="600">
        {showHashFlow ? 'TXID = SHA256d(Base)' : 'Weight Formula'}
      </text>
      <text x="552" y="213" textAnchor="middle" fill="#F4F6FA" fontSize="10.5" fontFamily="monospace">
        {showHashFlow ? 'Immune to sig malleability' : 'base*3 + total <= 4M'}
      </text>

      <text x="340" y="246" textAnchor="middle" fill="#B8C4D9" fontSize="11">
        {showHashFlow
          ? 'Lightning commitment & refund TXIDs remain stable before confirmation'
          : 'Coinbase commits to Merkle root of WTXIDs in witness commitment output'}
      </text>
    </svg>
  );
}

function ReorgTimelineSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const isInvalid = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 280"
      className="h-auto w-full"
      role="img"
      aria-label="Reorg branch competition timeline showing honest tip versus private fork race"
    >
      <rect x="24" y="20" width="632" height="240" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="44" y="48" fill="#F4F6FA" fontSize="14" fontWeight="600">
        {isInvalid
          ? 'Consensus Invariant: Invalid-Rule Private Branch Always Rejected'
          : 'Reorg Branch Competition: Honest Tip vs. Private Fork Race'}
      </text>

      {/* Shared block N-1 */}
      <rect x="44" y="114" width="84" height="50" rx="6" fill="#081326" stroke="#7E91B0" strokeWidth="1.5" />
      <text x="86" y="136" textAnchor="middle" fill="#F4F6FA" fontSize="11.5" fontFamily="monospace">
        Block N-1
      </text>
      <text x="86" y="152" textAnchor="middle" fill="#7E91B0" fontSize="10">
        Common Ancestor
      </text>

      {/* Honest Chain */}
      <line x1="128" y1="126" x2="170" y2="94" stroke="#38BDF8" strokeWidth="1.75" />
      <rect x="170" y="70" width="122" height="46" rx="6" fill="#081326" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="231" y="90" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
        Honest N
      </text>
      <text x="231" y="106" textAnchor="middle" fill="#7DD3FC" fontSize="10">
        Includes Deposit TX
      </text>

      <line x1="292" y1="93" x2="322" y2="93" stroke="#38BDF8" strokeWidth="1.75" />
      <rect x="322" y="70" width="122" height="46" rx="6" fill="#081326" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="383" y="90" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
        Honest N+1..N+z
      </text>
      <text x="383" y="106" textAnchor="middle" fill="#7DD3FC" fontSize="10">
        Exchange Credits Deposit
      </text>

      {/* Attacker Private Branch */}
      <line
        x1="128"
        y1="152"
        x2="170"
        y2="188"
        stroke={isInvalid ? '#EF4444' : '#D4A017'}
        strokeWidth="2"
      />
      <rect
        x="170"
        y="166"
        width="122"
        height="48"
        rx="6"
        fill="#081326"
        stroke={isInvalid ? '#EF4444' : '#D4A017'}
        strokeWidth="2"
      />
      <text x="231" y="187" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
        {isInvalid ? 'Bad Subsidy N' : 'Secret N (Valid)'}
      </text>
      <text x="231" y="203" textAnchor="middle" fill={isInvalid ? '#FCA5A5' : '#D4A017'} fontSize="10">
        {isInvalid ? '> GetBlockSubsidy()' : 'Redirects Own UTXO'}
      </text>

      <line
        x1="292"
        y1="190"
        x2="322"
        y2="190"
        stroke={isInvalid ? '#EF4444' : '#D4A017'}
        strokeWidth="2"
      />
      <rect
        x="322"
        y="166"
        width="134"
        height="48"
        rx="6"
        fill="#081326"
        stroke={isInvalid ? '#EF4444' : '#D4A017'}
        strokeWidth="2"
      />
      <text x="389" y="187" textAnchor="middle" fill="#F4F6FA" fontSize="11" fontFamily="monospace">
        Secret N+1..N+z+1
      </text>
      <text x="389" y="203" textAnchor="middle" fill={isInvalid ? '#FCA5A5' : '#D4A017'} fontSize="10">
        Higher nChainWork
      </text>

      {/* Node Consensus Verdict */}
      <rect
        x="480"
        y="84"
        width="156"
        height="118"
        rx="8"
        fill="#081326"
        stroke={isInvalid ? '#EF4444' : '#D4A017'}
        strokeWidth="1.5"
      />
      <text x="558" y="110" textAnchor="middle" fill="#F4F6FA" fontSize="12" fontWeight="600">
        Full Node Verdict
      </text>
      <text
        x="558"
        y="138"
        textAnchor="middle"
        fill={isInvalid ? '#FCA5A5' : '#D4A017'}
        fontSize="12"
        fontWeight="600"
      >
        {isInvalid ? 'FORK IGNORED' : 'REORG TO SECRET'}
      </text>
      <text x="558" y="162" textAnchor="middle" fill="#B8C4D9" fontSize="10">
        {isInvalid ? 'ConnectBlock() fails' : 'Valid rules + higher work'}
      </text>
      <text x="558" y="178" textAnchor="middle" fill="#B8C4D9" fontSize="10">
        {isInvalid ? 'Honest tip stays active' : 'Deposit TX becomes orphan'}
      </text>

      <text x="340" y="244" textAnchor="middle" fill="#B8C4D9" fontSize="11">
        {isInvalid
          ? 'Proof-of-Work never overrides local consensus checks on supply or signatures'
          : 'Catch-up probability drops exponentially with depth z as long as attacker q < 50%'}
      </text>
    </svg>
  );
}

function PatchingTimelineSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const isCurve = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 280"
      className="h-auto w-full"
      role="img"
      aria-label="Coordinated CVE disclosure timeline and node upgrade lag"
    >
      <rect x="24" y="20" width="632" height="240" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="44" y="48" fill="#F4F6FA" fontSize="14" fontWeight="600">
        {isCurve
          ? 'Manual Node Upgrade Lag vs. Disclosure Risk Window'
          : 'CVE-2018-17144 Coordinated Disclosure & Backport Pipeline'}
      </text>

      {!isCurve ? (
        <>
          {[
            { x: 44, step: 'Sep 17', title: 'Private Alert', sub: 'fCheckDuplicateInputs bug' },
            { x: 200, step: 'Sep 18', title: 'v0.16.3 Patch', sub: 'Backports to 0.14 / 0.15' },
            { x: 356, step: 'Sep 18', title: 'DoS Framing', sub: 'Safe upgrade advisory' },
            { x: 512, step: 'Sep 20+', title: 'Full Postmortem', sub: 'Inflation vector disclosed' },
          ].map((item, i) => (
            <g key={item.title}>
              <rect
                x={item.x}
                y="84"
                width="132"
                height="112"
                rx="8"
                fill="#081326"
                stroke={i === 1 || i === 2 ? '#D4A017' : '#334E73'}
                strokeWidth="1.5"
              />
              <text x={item.x + 14} y="110" fill="#D4A017" fontSize="11" fontFamily="monospace">
                {item.step}
              </text>
              <text x={item.x + 14} y="136" fill="#F4F6FA" fontSize="13" fontWeight="600">
                {item.title}
              </text>
              <text x={item.x + 14} y="160" fill="#B8C4D9" fontSize="10.5">
                {item.sub}
              </text>
              {i < 3 && (
                <line
                  x1={item.x + 132}
                  y1="140"
                  x2={item.x + 156}
                  y2="140"
                  stroke="#D4A017"
                  strokeWidth="1.5"
                />
              )}
            </g>
          ))}
          <text x="340" y="232" textAnchor="middle" fill="#B8C4D9" fontSize="11">
            Contrast with CVE-2010-5139 (block 74,638): public on-chain exploit forced 5-hour emergency v0.3.10 reorg
          </text>
        </>
      ) : (
        <>
          <line x1="80" y1="214" x2="610" y2="214" stroke="#334E73" strokeWidth="1.5" />
          <line x1="80" y1="82" x2="80" y2="214" stroke="#334E73" strokeWidth="1.5" />

          <line x1="80" y1="118" x2="610" y2="118" stroke="#D4A017" strokeWidth="1" strokeDasharray="4 4" />
          <text x="606" y="112" textAnchor="end" fill="#D4A017" fontSize="10">
            Economic &amp; Hashrate Safety Threshold
          </text>

          <path
            d="M 80 210 C 160 204, 220 154, 330 122 C 440 94, 530 90, 600 88"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
          />

          <circle cx="170" cy="190" r="4.5" fill="#D4A017" />
          <text x="178" y="196" fill="#B8C4D9" fontSize="10">
            v0.16.3 Release
          </text>

          <circle cx="344" cy="118" r="4.5" fill="#D4A017" />
          <text x="352" y="136" fill="#F4F6FA" fontSize="10">
            Full Disclosure Safe
          </text>

          <text x="68" y="90" textAnchor="end" fill="#7E91B0" fontSize="10" fontFamily="monospace">
            100%
          </text>
          <text x="68" y="214" textAnchor="end" fill="#7E91B0" fontSize="10" fontFamily="monospace">
            0%
          </text>
          <text x="345" y="238" textAnchor="middle" fill="#B8C4D9" fontSize="11">
            Days Since Backport Release (Manual Operator Upgrade Lag)
          </text>
        </>
      )}
    </svg>
  );
}

function TaprootSvg({ mode }: { mode: 'primary' | 'secondary' }) {
  const isScriptPath = mode === 'secondary';
  return (
    <svg
      viewBox="0 0 680 270"
      className="h-auto w-full"
      role="img"
      aria-label="Taproot P2TR output showing key-path spend versus MAST script-path Merkle reveal"
    >
      <rect x="24" y="20" width="632" height="230" rx="10" fill="#0B1F3A" stroke="#334E73" strokeWidth="1.5" />
      <text x="44" y="48" fill="#F4F6FA" fontSize="14" fontWeight="600">
        {isScriptPath
          ? 'BIP 341 Script-Path Spend: Reveal Executed Leaf + Merkle Proof Only'
          : 'BIP 341 Key-Path Spend: Single 64 B Schnorr Signature (Full Script Privacy)'}
      </text>

      {/* Internal Key P + Merkle Root -> Output Key Q */}
      <rect x="44" y="84" width="144" height="58" rx="8" fill="#081326" stroke="#D4A017" strokeWidth="1.5" />
      <text x="116" y="109" textAnchor="middle" fill="#D4A017" fontSize="11.5" fontWeight="600">
        Internal Key P
      </text>
      <text x="116" y="128" textAnchor="middle" fill="#B8C4D9" fontSize="10" fontFamily="monospace">
        Single or MuSig2
      </text>

      <text x="206" y="118" textAnchor="middle" fill="#F4F6FA" fontSize="16" fontWeight="600">
        +
      </text>

      <rect
        x="224"
        y="74"
        width="176"
        height="78"
        rx="8"
        fill="#081326"
        stroke={isScriptPath ? '#38BDF8' : '#334E73'}
        strokeWidth="1.5"
      />
      <text x="312" y="96" textAnchor="middle" fill={isScriptPath ? '#7DD3FC' : '#B8C4D9'} fontSize="11" fontWeight="600">
        MAST Merkle Root (m)
      </text>

      {/* Two leaves inside MAST */}
      <rect
        x="236"
        y="108"
        width="70"
        height="32"
        rx="4"
        fill={isScriptPath ? '#D4A017' : '#102849'}
        fillOpacity={isScriptPath ? 0.25 : 1}
        stroke={isScriptPath ? '#D4A017' : '#223B5E'}
        strokeWidth="1"
      />
      <text
        x="271"
        y="128"
        textAnchor="middle"
        fill={isScriptPath ? '#D4A017' : '#7E91B0'}
        fontSize="9.5"
        fontFamily="monospace"
      >
        Leaf A
      </text>

      <rect
        x="318"
        y="108"
        width="70"
        height="32"
        rx="4"
        fill="#102849"
        stroke={isScriptPath ? '#38BDF8' : '#223B5E'}
        strokeWidth="1"
      />
      <text
        x="353"
        y="128"
        textAnchor="middle"
        fill={isScriptPath ? '#7DD3FC' : '#7E91B0'}
        fontSize="9.5"
        fontFamily="monospace"
      >
        {isScriptPath ? 'Hash B' : 'Hidden'}
      </text>

      <line x1="400" y1="113" x2="434" y2="113" stroke="#D4A017" strokeWidth="1.75" />

      {/* Tweaked Output Key Q */}
      <rect x="434" y="80" width="202" height="66" rx="8" fill="#081326" stroke="#D4A017" strokeWidth="2" />
      <text x="535" y="106" textAnchor="middle" fill="#D4A017" fontSize="11.5" fontWeight="600">
        Output Key Q (bc1p...)
      </text>
      <text x="535" y="127" textAnchor="middle" fill="#F4F6FA" fontSize="10.5" fontFamily="monospace">
        Q = P + H_taptweak(P || m)·G
      </text>

      {/* Bottom On-Chain Witness Result */}
      <rect
        x="44"
        y="174"
        width="592"
        height="54"
        rx="8"
        fill="#081326"
        stroke={isScriptPath ? '#38BDF8' : '#D4A017'}
        strokeWidth="1.5"
      />
      <text x="340" y="198" textAnchor="middle" fill="#F4F6FA" fontSize="12" fontWeight="600">
        {isScriptPath
          ? 'On-Chain Witness: [Args, Leaf A Script, Control Block + Hash B] — Leaf B stays private'
          : 'On-Chain Witness: [64-Byte Schnorr Signature] — Indistinguishable from single-sig'}
      </text>
      <text x="340" y="216" textAnchor="middle" fill="#B8C4D9" fontSize="10.5">
        {isScriptPath
          ? 'Executed under BIP 342 Tapscript rules (OP_CHECKSIGADD, batch verification, OP_SUCCESSx hooks)'
          : 'Lowest fee footprint: unused recovery timelocks & backup scripts never touch the blockchain'}
      </text>
    </svg>
  );
}
