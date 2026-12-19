import type { LessonChapter } from '@/src/types/lesson';

export const LESSON_CHAPTERS: LessonChapter[] = [
  {
    id: 'genesis-block',
    number: 0,
    title: 'Genesis Block (Block 0) & Core Origins',
    shortTitle: 'Genesis Block',
    subtitle: '2009-01-03 18:15:05 UTC, The Times coinbase headline, unspendable 50 BTC, and the 6-day gap to Block 1.',
    readTimeMinutes: 6,
    summary:
      'On January 3, 2009 at 18:15:05 UTC, Bitcoin’s ledger began with Block 0—the Genesis Block—hard-coded directly into every validating client. Embedded inside its coinbase script sits the front-page headline of The Times, anchoring Bitcoin’s launch chronologically without a pre-mine while leaving its 50 BTC reward permanently unspendable inside Bitcoin Core’s UTXO database.',
    keyTakeaways: [
      'Block 0 was mined at 2009-01-03 18:15:05 UTC (Unix 1231006505) with an all-zero previous block hash and nonce 2083236893.',
      'Its coinbase message quotes The Times headline ("Chancellor on brink of second bailout for banks") as a proof-of-no-premine timestamp.',
      'The initial 50 BTC coinbase output is permanently unspendable because Bitcoin Core does not add the genesis coinbase transaction to the UTXO set.',
      'Block 1 arrived ~6 days later (2009-01-09 02:54:25 UTC, 463,160 seconds elapsed), followed by Bitcoin v0.1’s public release.',
    ],
    diagram: {
      kind: 'genesis',
      title: 'Block 0 Header Anatomy & Timeline Gap to Block 1',
      caption:
        'Toggle between the 80-byte SHA-256d block header fields and the 5d 8h 39m timestamp gap separating Genesis from Block 1.',
    },
    hasGenesisInspector: true,
    sections: [
      {
        id: 'coinbase-headline-and-timestamp',
        heading: 'Proof-of-Launch Timestamp and The Times Headline',
        paragraphs: [
          'Every Proof-of-Work chain faces a launch-fairness question: how can observers verify the creator did not secretly mine thousands of blocks before publishing the software? By embedding the January 3, 2009 print headline of The Times ("The Times 03/Jan/2009 Chancellor on brink of second bailout for banks") directly inside Block 0’s coinbase input scriptSig, Satoshi proved the genesis block could not have been generated before that newspaper went to press.',
          'The headline also frames Bitcoin’s historical context. Mined at the height of the 2008–2009 sovereign bank bailouts, the genesis message served simultaneously as an objective cryptographic anchor and a terse commentary on trust-based monetary policy.',
        ],
        highlightLabel: 'Why Block 0’s 50 BTC Cannot Be Spent',
        highlightText:
          'Unlike every block from height 1 onward, Bitcoin Core explicitly excludes the genesis coinbase transaction when initializing the chainstate UTXO database (`if (block.GetHash() != consensusParams.hashGenesisBlock)`). Attempting to spend Block 0’s 50 BTC fails validation on every node.',
      },
      {
        id: 'unspendable-reward-and-code',
        heading: 'Hard-Coded Genesis Initialization in Bitcoin Core',
        paragraphs: [
          'In Satoshi’s original C++ codebase, `ConnectBlock()` did not insert the genesis block’s coinbase transaction into the global transaction index. Whether intentional or an artifact of how genesis initialization was structured, later Bitcoin Core versions preserved this invariant explicitly so nodes agree deterministically on the spendable supply cap (slightly under 21,000,000 BTC).',
        ],
        codeSnippet: {
          title: 'Genesis Coinbase Exclusion from UTXO Set',
          languageLabel: 'Simplified Educational Pseudocode',
          code: `bool ConnectBlock(const CBlock& block, CCoinsViewCache& view) {
  // Block 0 coinbase is hard-coded and intentionally omitted from the UTXO set.
  if (block.GetHash() == consensusParams.hashGenesisBlock) {
    return true; // Skip AddCoins(): 50 BTC genesis reward remains unspendable
  }
  for (const auto& tx : block.vtx) {
    AddCoins(view, *tx, height);
  }
  return true;
}`,
          caption:
            'Simplified Educational Pseudocode matching Bitcoin Core’s genesis block UTXO handling invariant.',
        },
      },
      {
        id: 'six-day-gap-to-block-1',
        heading: 'The 6-Day Gap Between Block 0 and Block 1',
        paragraphs: [
          'Although Bitcoin’s difficulty algorithm targets a 10-minute average block interval, Block 1 was not mined until `2009-01-09 02:54:25 UTC`—5 days, 8 hours, 39 minutes, and 20 seconds (`463,160` seconds) after Block 0. Bitcoin v0.1 had been published to the Cryptography Mailing List on January 8, 2009, and Block 1 marked the start of live continuous mining.',
          'Early contributors such as Hal Finney began running nodes shortly afterward, receiving Bitcoin’s first peer-to-peer transaction (10 BTC in Block 170). The open gap before Block 1 reinforces that the creator waited to open public software participation rather than racing ahead silently.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'Bitcoin Block 0',
        title: 'Mainnet Genesis Block (Height 0 · Hash 000000000019d668...)',
        scope: 'Exact 80-byte header: version 1, nTime 1231006505, nBits 0x1d00ffff, nonce 2083236893.',
      },
      {
        identifier: 'src/chainparams.cpp',
        title: 'CreateGenesisBlock() — Bitcoin Core Mainnet Parameters',
        scope: 'Defines coinbase message, P2PK output script, and consensus hashGenesisBlock assertion.',
      },
      {
        identifier: 'src/validation.cpp',
        title: 'ConnectBlock() Genesis UTXO Omission Check',
        scope: 'Prevents Block 0’s 50 BTC coinbase transaction from entering the spendable UTXO set.',
      },
      {
        identifier: 'Bitcoin Whitepaper (Oct 31, 2008)',
        title: 'Bitcoin: A Peer-to-Peer Electronic Cash System — Satoshi Nakamoto',
        scope: 'Published to the Cryptography Mailing List ~9 weeks before Block 0 launched mainnet.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch0-check-1',
        prompt: 'What cryptographic purpose did embedding The Times Jan 3, 2009 headline inside Block 0 serve?',
        hint: 'Think about proving when mining could NOT have started.',
        answer:
          'It anchored Block 0 chronologically to January 3, 2009 or later, demonstrating that Satoshi could not have secretly pre-mined the genesis block weeks earlier.',
      },
      {
        id: 'ch0-check-2',
        prompt: 'Why is the 50 BTC reward from Block 0 permanently unspendable even if someone held its private key?',
        hint: 'Consider how Bitcoin Core initializes the chainstate UTXO database.',
        answer:
          'Bitcoin Core explicitly skips adding the genesis block coinbase transaction to the spendable UTXO database, so any transaction referencing it fails input lookup.',
      },
      {
        id: 'ch0-check-3',
        prompt: 'How long elapsed between Block 0 and Block 1 on Bitcoin mainnet?',
        hint: 'Compare 2009-01-03 18:15:05 UTC with 2009-01-09 02:54:25 UTC.',
        answer:
          '5 days, 8 hours, 39 minutes, and 20 seconds (463,160 seconds)—commonly referred to as the ~6-day gap before continuous mining began.',
      },
    ],
  },
  {
    id: 'manipulation-history',
    number: 1,
    title: 'Manipulation History',
    shortTitle: 'Manipulation',
    subtitle: 'Off-chain exchange microstructure, fractional-reserve failures, and why UTXO auditability differs from market integrity.',
    readTimeMinutes: 7,
    summary:
      'Bitcoin’s consensus layer enforces strict cryptographic settlement across unspent transaction outputs (UTXOs), yet price discovery largely occurs inside private, off-chain order books. Separating off-chain exchange microstructure—wash trading, spoofing, latency throttling, and unbacked IOUs—from on-chain settlement finality explains why transparent blocks alone never guarantee honest trading venues.',
    keyTakeaways: [
      'On-chain auditability verifies UTXO ownership and supply conservation, not off-chain exchange order books or internal SQL liabilities.',
      'Wash trading self-executes matched orders inside private matching engines to fabricate reported volume without touching the mempool.',
      'Spoofing layers non-bona-fide bid/ask walls to trigger momentum algorithms and stop cascades, canceling milliseconds before execution.',
      'Fractional-reserve failures (e.g., Mt. Gox 2013–2014) hide insolvency off-chain long before withdrawal queues freeze on-chain.',
    ],
    diagram: {
      kind: 'manipulation',
      title: 'Off-Chain Matching Engine vs. On-Chain UTXO Settlement',
      caption:
        'Public full nodes audit every UTXO block on-chain, while internal exchange matching engines remain opaque until deposits or withdrawals settle.',
    },
    comparisonTable: {
      title: 'Off-Chain Orderbook vs. On-Chain UTXO Settlement',
      leftHeader: 'Off-Chain Orderbook (CEX)',
      rightHeader: 'On-Chain UTXO Settlement',
      rows: [
        {
          dimension: 'Verification Cost',
          leftValue: 'Zero protocol verification; relies on venue API & private database trust.',
          rightValue: 'Deterministic O(1) UTXO lookup + script signature verification per full node.',
        },
        {
          dimension: 'Auditability',
          leftValue: 'Opaque internal SQL balances; self-trades and liabilities invisible externally.',
          rightValue: 'Every coinbase emission, input UTXO, and output value publicly verifiable.',
        },
        {
          dimension: 'Custody Risk',
          leftValue: 'Counterparty IOU claim; vulnerable to insolvency, rehypothecation, or freezes.',
          rightValue: 'Bearer cryptographic control via private keys (ECDSA / Schnorr Taproot).',
        },
        {
          dimension: 'Reversibility',
          leftValue: 'Venue operators can roll back trades, halt withdrawals, or claw back margin.',
          rightValue: 'Irreversible once buried under sufficient Proof-of-Work confirmations.',
        },
      ],
    },
    sections: [
      {
        id: 'off-chain-microstructure',
        heading: 'Off-Chain Exchange Microstructure: Wash Trading and Spoofing',
        paragraphs: [
          'In regulated equities and futures markets, trade surveillance monitors order-to-trade ratios and beneficial ownership across clearing members. Throughout Bitcoin’s early market expansion, unregulated offshore venues integrated custody, margin lending, and matching into a single private SQL engine. Zero-fee volume tiers and maker rebates incentivized automated wash trading—matching buy and sell orders controlled by the same entity to inflate 24-hour volume rankings without paying on-chain miner fees.',
          'Order-book spoofing exploits the latency between order placement and human or algorithmic reaction. By posting oversized limit walls several basis points from the best bid or offer, spoofers induce competing market makers to re-quote into artificial imbalance, then cancel the resting wall before fill. Bitwise Asset Management’s March 2019 SEC market-structure study analyzed trade-size histograms and spread behavior across 81 venues, concluding that roughly 95% of reported spot volume on unregulated exchanges exhibited non-economic wash signatures.',
        ],
        highlightLabel: 'Forensic Case: Mt. Gox (2013–2014)',
        highlightText:
          'WizSec and Tokyo bankruptcy audits established that automated bots ("Willy" and "Markus") bought spot BTC inside Mt. Gox’s internal SQL ledger using phantom fiat/credit balances after ~650,000+ customer BTC had already been lost or stolen off-ledger.',
      },
      {
        id: 'outages-and-liquidity-shocks',
        heading: 'Selective Outages, Leverage Cascades, and Liquidity Shocks',
        paragraphs: [
          'Centralized crypto derivatives exchanges historically cleared leveraged perpetuals against internal insurance funds with millisecond liquidation engines. During violent spot drawdowns—such as the March 12, 2020 liquidity crunch—exchange APIs and web gateways throttled or dropped retail sessions right as maintenance margins breached.',
          'Because trapped traders could not post additional on-chain collateral or reduce open interest manually, liquidation engines dumped forced market orders into hollowed-out order books. That thin-book slippage fed directly into external composite index prices, triggering secondary liquidations across neighboring venues.',
        ],
      },
      {
        id: 'auditability-vs-integrity',
        heading: 'Why On-Chain Auditability Is Not Off-Chain Market Integrity',
        paragraphs: [
          'A full node validating the Bitcoin blockchain proves one narrow, invaluable invariant: total circulating UTXOs never exceed the deterministic issuance schedule, and every spend carries a valid script witness. It reveals nothing about whether an exchange’s internal ledger matches its on-chain cold storage.',
          'Even cryptographic Proof-of-Reserves (such as Merkle-tree liability snapshots) only demonstrates assets >= claimed liabilities at a single block height if accompanied by clean signature proofs—and still cannot reveal off-book debt covenants, omnibus rehypothecation, or wash-traded internal volume.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'Bitcoin Whitepaper §2–§3',
        title: 'Transactions & Timestamp Server — Satoshi Nakamoto (2008)',
        scope: 'Defines public UTXO/chain-of-signatures verification and double-spend prevention on-chain.',
      },
      {
        identifier: 'Bitwise SEC Filing (Mar 2019)',
        title: 'Presentation to the U.S. SEC on Fake Bitcoin Spot Volume',
        scope: 'Empirical microstructure analysis separating ~95% wash-traded volume from genuine price discovery.',
      },
      {
        identifier: 'WizSec Mt. Gox Forensic Report',
        title: 'The Missing MtGox Bitcoins & Willy Report Analysis (2014–2015)',
        scope: 'Documents off-chain SQL ledger manipulation vs. actual on-chain UTXO depletion.',
      },
      {
        identifier: 'BIP 174 & PoR Limits',
        title: 'Partially Signed Bitcoin Transactions / Maxwell Merkle Liability Trees',
        scope: 'Cryptographic custody attestation scope and why asset proofs require matching liability audits.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch1-check-1',
        prompt: 'Why couldn’t independent full nodes detect Mt. Gox’s internal "Willy" bot trades in real time?',
        hint: 'Consider which database records centralized order matching versus UTXO settlement.',
        answer:
          'Full nodes only verify on-chain UTXO transitions. Internal exchange trades update a private centralized database without broadcasting transactions to the Bitcoin P2P network.',
      },
      {
        id: 'ch1-check-2',
        prompt: 'Why does a Merkle-tree Proof-of-Reserves snapshot not fully prove an exchange is solvent?',
        hint: 'Compare proving ownership of UTXOs against proving total off-book obligations.',
        answer:
          'Signed UTXO messages prove control of assets at a snapshot height, but an exchange can omit off-book liabilities, short-term borrowed reserves, or encumbered institutional claims.',
      },
      {
        id: 'ch1-check-3',
        prompt: 'How do exchange API outages during sharp drawdowns amplify price slippage?',
        hint: 'Think about manual collateral top-ups versus automated forced liquidations.',
        answer:
          'When traders are locked out of adding margin or closing positions, automated liquidation engines market-sell into depleted order books, driving reflexive price gaps.',
      },
    ],
  },
  {
    id: 'open-source-forks',
    number: 2,
    title: 'Open-Source Code & Forks',
    shortTitle: 'Code & Forks',
    subtitle: 'Consensus vs. mempool policy, BIP lifecycle stages, BIP 9 vs. BIP 8/148 activation, and full-node sovereignty.',
    readTimeMinutes: 8,
    summary:
      'Bitcoin protocol development separates local mempool relay policy from strict network-wide consensus validity. Changes advance through public BIP drafting, adversarial Git review, deterministic Guix builds, and coordinated soft-fork activation—where independent economic full nodes, never miner hashpower alone, enforce the governing rule set.',
    keyTakeaways: [
      'Consensus rules (CheckBlock / ConnectBlock) reject invalid blocks globally; mempool policy (IsStandardTx / minRelayTxFee) only governs local relay.',
      'BIP 2 tracks proposals through Draft -> Proposed -> Final / Active (or Rejected / Replaced) before consensus activation.',
      'Soft forks tighten valid block rules backward-compatibly; hard forks relax or break old rules and split un-upgraded nodes.',
      'BIP 9 relies on 95% miner signaling with timeout expiry; BIP 8 adds optional Lock-in-on-Timeout (LOT=true/false); BIP 148 enforced UASF.',
    ],
    diagram: {
      kind: 'forks',
      title: 'Soft Fork vs. Hard Fork Consensus Rule-Set Venn Diagram',
      caption:
        'A soft fork narrows valid blocks into a strict subset inside the legacy boundary; a hard fork accepts blocks outside the legacy boundary, forcing a permanent chain split.',
    },
    comparisonTable: {
      title: 'Consensus Rules vs. Mempool Relay Policy',
      leftHeader: 'Consensus Validity (Global)',
      rightHeader: 'Mempool Policy (Local Node)',
      rows: [
        {
          dimension: 'Scope of Enforcement',
          leftValue: 'Identical across every validating full node; mismatch causes chain split.',
          rightValue: 'Node-local heuristics; nodes may configure custom fee or size filters.',
        },
        {
          dimension: 'Example Checks',
          leftValue: 'Subsidy schedule, ECDSA/Schnorr CheckSig, 4M WU cap, BIP 30 duplicate TXID.',
          rightValue: 'minRelayTxFee, dust threshold, IsStandardTx(), BIP 125 RBF, 25-descendant limit.',
        },
        {
          dimension: 'Failure Consequence',
          leftValue: 'Entire block containing violation is permanently rejected by honest nodes.',
          rightValue: 'Transaction dropped from local mempool, yet valid if a miner confirms it in a block.',
        },
        {
          dimension: 'Change Mechanism',
          leftValue: 'Requires backward-compatible soft fork or splitting hard fork.',
          rightValue: 'Adjustable immediately per release or startup flag (e.g., -datacarriersize).',
        },
      ],
    },
    sections: [
      {
        id: 'consensus-vs-policy',
        heading: 'Consensus Validity vs. Local Mempool Policy',
        paragraphs: [
          'A foundational distinction in Bitcoin Core separates consensus validation (`src/consensus/`, `src/validation.cpp`) from mempool acceptance policy (`src/policy/policy.cpp`). Consensus rules define objectively which blocks and transactions are valid on the ledger. Every full node must compute the exact same boolean result for `CheckBlock()` and `ConnectBlock()`, or the network splits into incompatible forks.',
          'Mempool policy, by contrast, protects each individual node’s RAM and bandwidth against DoS spam before transactions are mined. Checks like `IsStandardTx()`, minimum relay fee (`minRelayTxFee`), dust thresholds, and ancestor/descendant package limits prevent memory exhaustion. If a miner mines a non-standard transaction (for instance, an oversized `OP_RETURN` or sub-1-sat/vB transaction) that still satisfies consensus rules, every full node accepts the block cleanly.',
        ],
        codeSnippet: {
          title: 'Consensus vs. Policy Gateways',
          languageLabel: 'Simplified Educational Pseudocode',
          code: `bool AcceptToMemoryPool(const CTransaction& tx) {
  if (!CheckTransaction(tx)) return false;          // Consensus check (required everywhere)
  if (!IsStandardTx(tx, reason)) return false;      // Policy check (local node filter only)
  if (tx.fee < minRelayTxFee(tx.vsize)) return false; // Policy anti-DoS fee rate
  return true;
}

bool ConnectBlock(const CBlock& block) {
  // Policy checks are NEVER enforced on mined blocks—only Consensus invariants.
  return CheckBlock(block) && VerifyAllInputScripts(block);
}`,
          caption:
            'Simplified Educational Pseudocode illustrating why non-standard policy transactions are still valid inside confirmed blocks.',
        },
      },
      {
        id: 'bip-stages-and-review',
        heading: 'BIP Lifecycle Stages, Git Peer Review, and Reproducible Builds',
        paragraphs: [
          'Per BIP 2, protocol specifications advance through formal stages: Draft (open technical proposal), Proposed (complete specification and reference implementation ready for broad review), and Final / Active (consensus rules deployed and locked in on mainnet), alongside terminal states such as Deferred, Rejected, Withdrawn, or Replaced.',
          'At the code layer, pull requests to Bitcoin Core undergo multi-month public review (`Concept ACK`, `Approach ACK`, `Tested ACK`, `NACK`). Release binaries are compiled deterministically via GNU Guix so independent verifiers worldwide produce identical SHA-256 checksums from tagged source commits—preventing supply-chain tampering.',
        ],
      },
      {
        id: 'activation-mechanisms',
        heading: 'Soft-Fork Deployment: BIP 9, BIP 8 (LOT), and BIP 148 UASF',
        paragraphs: [
          'Because no authority can force upgrades, soft forks rely on explicit activation state machines. BIP 9 (Version Bits) allowed up to 29 concurrent deployments using block header `nVersion` bits, requiring 95% (1,916 of 2,016 blocks) miner signaling within a difficulty period; if the timeout passed without 95%, the proposal failed (`FAILED`).',
          'BIP 8 refined BIP 9 by tracking block heights instead of median-time-past and adding a `lockinontimeout` (`LOT`) parameter: with `LOT=false`, miners retain veto power until timeout; with `LOT=true`, nodes enforce activation automatically on the final retarget window regardless of miner signaling. BIP 148 (2017) pioneered the User-Activated Soft Fork (UASF), proving that independent economic full nodes—exchanges, custodians, merchants, and self-custody users—define Bitcoin’s consensus rules because miners cannot pay electricity with blocks that economic nodes reject.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'BIP 2',
        title: 'BIP Process, Revised — Luke Dashjr (2016)',
        scope: 'Defines Draft, Proposed, Final/Active, Replaced, and Rejected specification statuses.',
      },
      {
        identifier: 'BIP 9 & BIP 8',
        title: 'Version Bits with Timeout and Delay / Lock-In-On-Timeout (LOT)',
        scope: 'Miner-signaled soft-fork state machines vs. height-based LOT=true/false activation.',
      },
      {
        identifier: 'BIP 148',
        title: 'Mandatory Activation of SegWit Deployment — Shaolinfry (2017)',
        scope: 'User-Activated Soft Fork (UASF) enforcing SegWit bit-1 signaling starting Aug 1, 2017.',
      },
      {
        identifier: 'Bitcoin Core src/policy/policy.cpp',
        title: 'Standardness & Relay Policy vs. src/validation.cpp',
        scope: 'Separates node-local mempool anti-DoS heuristics from global consensus invariants.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch2-check-1',
        prompt: 'If a miner includes a transaction paying 0.2 sat/vB (below your node’s 1 sat/vB minRelayTxFee) in a mined block, what does your full node do?',
        hint: 'Distinguish mempool admission from ConnectBlock validation.',
        answer:
          'Your node accepts the block cleanly. minRelayTxFee is a local mempool policy rule for unconfirmed relay, not a consensus validity rule.',
      },
      {
        id: 'ch2-check-2',
        prompt: 'What is the operational difference between BIP 8 with LOT=false versus LOT=true?',
        hint: 'Consider what happens when the activation timeout block height arrives without 90%+ miner signaling.',
        answer:
          'With LOT=false, the deployment expires unactivated if miners do not signal. With LOT=true, upgraded nodes automatically lock in and enforce the soft fork at timeout by rejecting non-signaling blocks.',
      },
      {
        id: 'ch2-check-3',
        prompt: 'Why does independent full-node validation—rather than miner hashpower—ultimately define Bitcoin’s consensus rules?',
        hint: 'Who assigns purchasing power to newly minted coinbase outputs?',
        answer:
          'Miners only order valid transactions; if they produce blocks violating rules enforced by exchanges, merchants, and users, those economic nodes reject the blocks and render the mining rewards worthless.',
      },
    ],
  },
  {
    id: 'blocksize-war-2017',
    number: 3,
    title: '2017 Blocksize War',
    shortTitle: '2017 Fork War',
    subtitle: 'SegWit (BIP 141/143/144), block weight math, quadratic sighash fix, witness discount, and the BCH split.',
    readTimeMinutes: 8,
    summary:
      'The 2015–2017 scaling conflict pitted larger raw base blocks against Segregated Witness (SegWit) and layered scaling. Beyond raising effective capacity to 4,000,000 weight units, SegWit (BIP 141/143/144) eliminated transaction malleability, cured O(n²) sighash verification scaling, priced witness bytes via a 4:1 discount, and culminated in BIP 148 UASF prevailing over SegWit2x while Bitcoin Cash split via hard fork.',
    keyTakeaways: [
      'Block weight formula: base_size * 3 + total_size ≤ 4,000,000 WU (equivalently 4 * base_size + witness_size ≤ 4,000,000 WU).',
      'BIP 143 eliminated quadratic O(n²) sighash hashing by pre-committing once to hashPrevouts, hashSequence, and hashOutputs.',
      'The 75% witness discount prices UTXO-shrinking signatures at 1 WU/byte vs. UTXO-creating base bytes at 4 WU/byte.',
      'BIP 148 UASF triggered SegWit lock-in via BIP 91; big-block proponents hard-forked to Bitcoin Cash (BCH) on Aug 1, 2017.',
    ],
    diagram: {
      kind: 'blocksize',
      title: 'UTXO Base Serialization vs. Witness Strip (TXID Non-Malleability)',
      caption:
        'SegWit moves signature stacks out of the TXID hash preimage into a separate witness strip, preventing third-party malleability and pricing witness bytes at 1 WU.',
    },
    sections: [
      {
        id: 'segwit-specs-and-weight',
        heading: 'SegWit Architecture (BIP 141 / 143 / 144) and Block Weight Math',
        paragraphs: [
          'Legacy Bitcoin blocks enforced a strict 1,000,000-byte limit across all serialized transaction fields. Segregated Witness (BIP 141 for consensus, BIP 143 for v0 witness sighash, and BIP 144 for P2P network serialization) relocated script signatures (`scriptSig`) into an isolated `witness` structure appended after transaction outputs.',
          'Rather than counting raw bytes, BIP 141 introduced **Block Weight** capped at `4,000,000` weight units (WU): `base_size * 3 + total_size ≤ 4,000,000`, where `base_size` is the legacy transaction serialization without witness data and `total_size` includes the SegWit marker, flag, and witness bytes. Dividing weight by 4 yields **virtual size (`vBytes`)**. Because witness bytes only count once in `total_size` whereas base bytes count four times (`3 + 1`), witness data receives a 75% discount (`1 WU` vs. `4 WU`), aligning fees with UTXO-set memory footprint since inputs shrink RAM state while outputs expand it.',
        ],
        codeSnippet: {
          title: 'BIP 141 Block Weight & Virtual Size',
          languageLabel: 'Simplified Educational Pseudocode',
          code: `const int MAX_BLOCK_WEIGHT = 4_000_000;
const int WITNESS_SCALE_FACTOR = 4;

int64_t GetBlockWeight(size_t base_size, size_t total_size) {
  // Base bytes carry 4 WU total (3 + 1); witness bytes carry 1 WU.
  return (base_size * 3) + total_size;
}

int64_t GetVirtualTransactionSize(int64_t weight) {
  return (weight + WITNESS_SCALE_FACTOR - 1) / WITNESS_SCALE_FACTOR;
}`,
          caption:
            'Simplified Educational Pseudocode matching Bitcoin Core’s GetBlockWeight and virtual size rounding.',
        },
      },
      {
        id: 'quadratic-sighash-fix',
        heading: 'Curing Quadratic O(n²) Sighash Scaling (BIP 143)',
        paragraphs: [
          'In legacy transactions, verifying `OP_CHECKSIG` for an input required serializing and double-SHA256 hashing almost the entire transaction once per input. Doubling the number of inputs doubled both the size of the transaction and the number of hash passes, creating quadratic O(n²) verification work—an adversarial 1 MB transaction could force nodes to hash over 1.3 GB of data and stall block validation for tens of seconds.',
          'BIP 143 redesigned the witness v0 signature digest algorithm so nodes compute three reusable 32-byte hashes once per transaction: `hashPrevouts`, `hashSequence`, and `hashOutputs`. Each input signature only hashes those constant-size commitments plus its own outpoint and amount, reducing signature verification complexity strictly to linear O(n) time and safely supporting offline hardware-wallet signing of input values.',
        ],
      },
      {
        id: 'uasf-segwit2x-bch',
        heading: 'BIP 148 UASF, SegWit2x (NYA), and the Bitcoin Cash Split',
        paragraphs: [
          'With BIP 9 SegWit signaling stalled below 40% into early 2017, mining pools and industry CEOs signed the closed-door New York Agreement (SegWit2x), proposing SegWit followed by a mandatory 2 MB base-block hard fork. Grassroots developers and node operators rejected corporate hard-fork authority and launched **BIP 148 (UASF)**, setting a deadline of August 1, 2017 for economic nodes to orphan any block lacking bit-1 SegWit signaling.',
          'Rather than face an economic split against BIP 148 nodes, miners rapidly adopted **BIP 91** in late July 2017 to lock in SegWit on the main chain, and the later SegWit2x hard fork collapsed in November 2017 for lack of node and exchange consensus. Meanwhile, committed big-block proponents executed a hard fork on August 1, 2017 to create **Bitcoin Cash (BCH)**—raising the block ceiling to 8 MB, introducing mandatory two-way replay protection (`SIGHASH_FORKID` `0x40`), and adding an Emergency Difficulty Adjustment (EDA, later replaced by a rolling DAA) to survive low initial hashrate.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'BIP 141',
        title: 'Segregated Witness (Consensus Layer) — Lombrozo, Lau, Wuille (2015)',
        scope: 'Defines witness programs, 4,000,000 WU block limit, and weight formula base*3 + total.',
      },
      {
        identifier: 'BIP 143',
        title: 'Transaction Signature Verification for Version 0 Witness Program',
        scope: 'Solves O(n²) legacy sighash bottleneck via reusable hashPrevouts/hashSequence/hashOutputs.',
      },
      {
        identifier: 'BIP 144 & BIP 91',
        title: 'Peer Services Serialization & Reduced-Threshold SegWit Activation',
        scope: 'New witness network encoding (BIP 144) and miner alignment ahead of BIP 148 deadline.',
      },
      {
        identifier: 'Bitcoin Cash Spec (Aug 2017)',
        title: 'UAHF — 8 MB Max Block, SIGHASH_FORKID Replay Protection & DAA',
        scope: 'Hard-fork divergence parameters isolating BCH transactions from the BTC chain.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch3-check-1',
        prompt: 'A SegWit block has base_size = 800,000 bytes and witness_size = 1,000,000 bytes. What is its weight, and does it pass consensus?',
        hint: 'total_size = base + witness = 1,800,000; apply base*3 + total ≤ 4,000,000.',
        answer:
          'Weight = (800,000 × 3) + 1,800,000 = 4,200,000 WU. Because 4,200,000 exceeds the 4,000,000 WU ceiling, full nodes reject the block.',
      },
      {
        id: 'ch3-check-2',
        prompt: 'Why did simply doubling legacy block size without BIP 143 create a CPU DoS hazard?',
        hint: 'Think about how many bytes legacy OP_CHECKSIG hashes as input count rises.',
        answer:
          'Legacy sighash scaled quadratically O(n²) with input count. Larger raw blocks without BIP 143’s linear O(n) digest allowed crafted transactions requiring gigabytes of SHA-256 hashing to validate.',
      },
      {
        id: 'ch3-check-3',
        prompt: 'What prevented coins spent on Bitcoin Cash (BCH) after August 1, 2017 from being replayed on Bitcoin (BTC)?',
        hint: 'Look at the sighash flag introduced by the UAHF specification.',
        answer:
          'BCH enforced strong two-way replay protection using the SIGHASH_FORKID (0x40) signature digest bit, making BCH transactions invalid on BTC and vice versa.',
      },
    ],
  },
  {
    id: 'fifty-one-attacks',
    number: 4,
    title: '51% Attacks',
    shortTitle: '51% Attacks',
    subtitle: 'Hashrate capabilities vs. full-node invariants, chainwork reorg economics, and Nakamoto Poisson confirmation bounds.',
    readTimeMinutes: 7,
    summary:
      'Controlling >50% of network hashrate gives a coalition statistical certainty to outpace the honest chain tip over time—enabling temporary censorship, empty-block mining, and double-spending of the attacker’s own recent transactions. Yet 51% hashpower can never mint unbacked BTC, forge signatures, or override consensus invariants enforced locally by full nodes.',
    keyTakeaways: [
      'Chain selection maximizes cumulative difficulty-adjusted Proof-of-Work (nChainWork), not raw block count.',
      'CAN do with 51%+: double-spend own recent deposits, censor specific TXIDs, mine empty blocks, reorg recent tips.',
      'CANNOT do with 51%+: steal others’ UTXOs, forge ECDSA/Schnorr signatures, exceed 21M subsidy schedule, or change consensus rules.',
      '6 confirmations is not a magic constant—double-spend risk is a Poisson function of attacker hashrate q and depth z.',
    ],
    diagram: {
      kind: 'fifty-one',
      title: 'Reorg Branch Competition Timeline: Honest Tip vs. Private Fork',
      caption:
        'A majority miner races a private branch from block N-1; honest nodes reorg onto it only if it accumulates greater valid nChainWork, while invalid-rule branches are ignored immediately.',
    },
    comparisonTable: {
      title: 'Capabilities of >51% Hashrate vs. Full-Node Consensus Bounds',
      leftHeader: 'What 51%+ Hashrate CAN Do',
      rightHeader: 'What 51%+ Hashrate CANNOT Do',
      rows: [
        {
          dimension: 'Transactions',
          leftValue: 'Censor specific transactions or mine empty blocks while holding majority.',
          rightValue: 'Steal another user’s UTXOs or forge valid ECDSA / Schnorr signatures.',
        },
        {
          dimension: 'History & Finality',
          leftValue: 'Reorganize recent blocks to double-spend the attacker’s own prior spend.',
          rightValue: 'Spend a UTXO twice inside the same valid branch or rewrite arbitrary rules.',
        },
        {
          dimension: 'Monetary Supply',
          leftValue: 'Temporarily delay difficulty adjustments by manipulating block timestamps within bounds.',
          rightValue: 'Mint coinbase rewards exceeding GetBlockSubsidy(height) + fees (21M cap intact).',
        },
        {
          dimension: 'Consensus Rules',
          leftValue: 'Enforce a tighter soft-fork subset only if economic nodes remain compatible.',
          rightValue: 'Force economic full nodes to accept larger blocks or invalid script opcodes.',
        },
      ],
    },
    hasInteractiveReorgCalc: true,
    sections: [
      {
        id: 'nakamoto-reorg-math',
        heading: 'Poisson Catch-Up Math and Why Six Confirmations Is Not Magic',
        paragraphs: [
          'In Section 11 of the Bitcoin whitepaper, Satoshi Nakamoto modeled a double-spend race between honest miners (hashrate p = 1 - q) and an attacker (hashrate q) as a Gambler’s Ruin / Poisson process. Once the honest chain mines z confirmations ahead, the attacker’s expected block progress follows a Poisson distribution with mean λ = z(q/p), and the probability of ever catching up decays exponentially as z grows—provided q < 0.5.',
          'The popular "wait 6 confirmations" rule of thumb simply assumed an attacker with q = 10% hashrate, yielding roughly a 0.024% catch-up probability (< 0.1%). If a well-resourced coalition controls q = 30%, 6 confirmations still carries a ~13.21% catch-up risk—meaning exchanges securing large deposits against high-q threats must scale z dynamically based on settlement value and hardware concentration.',
        ],
        codeSnippet: {
          title: 'Subsidy & Chainwork Invariants',
          languageLabel: 'Simplified Educational Pseudocode',
          code: `CAmount GetBlockSubsidy(int height) {
  int halvings = height / 210_000;
  if (halvings >= 64) return 0;
  return (50 * COIN) >> halvings; // Strictly enforced by every full node
}

bool ShouldSwitchTip(const CBlockIndex* candidate, const CBlockIndex* active) {
  if (!CheckBlockAndInputs(candidate)) return false; // Invalid PoW or inflation rejected
  return candidate->nChainWork > active->nChainWork;
}`,
          caption:
            'Simplified Educational Pseudocode: full nodes compare cumulative nChainWork only after full consensus validity passes.',
        },
      },
      {
        id: 'hashrate-incentive-asymmetry',
        heading: 'Dedicated SHA-256 ASICs vs. Rentable Hashpower',
        paragraphs: [
          'Economic security differs dramatically between dominant dedicated-ASIC networks and minority chains sharing a commodity mining algorithm. On a small Proof-of-Work chain using GPUs or a minority SHA-256 fork, an adversary can rent >51% hashpower on spot marketplaces for an hour, execute an exchange double-spend, and redirect hardware elsewhere with minimal capital loss.',
          'Attacking Bitcoin requires billions of dollars in specialized SHA-256 ASICs plus gigawatts of contracted power. Because those ASICs have negligible secondary utility outside SHA-256 coins, visibly breaking Bitcoin’s settlement guarantees collapses the spot price of BTC and strands the attacker’s own hardware investment.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'Bitcoin Whitepaper §11',
        title: 'Calculations — Satoshi Nakamoto (2008)',
        scope: 'Derives exact Poisson + Gambler’s Ruin catch-up probability P(z, q).',
      },
      {
        identifier: 'Rosenfeld (2014)',
        title: 'Analysis of Hashrate-Based Double Spending (arXiv:1402.2009)',
        scope: 'Refines exact negative-binomial catch-up bounds including pre-mining lead.',
      },
      {
        identifier: 'src/validation.cpp',
        title: 'GetBlockSubsidy() & nChainWork Tip Selection',
        scope: 'Enforces 21M supply schedule independently of miner hashpower.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch4-check-1',
        prompt: 'At 25% attacker hashrate (q = 0.25), is 6 confirmations still safe below 1% reorg probability?',
        hint: 'Use the interactive Nakamoto Reorg Simulator below to test q = 25% and z = 6.',
        answer:
          'No. At q = 25%, 6 confirmations still yields ~4.99% catch-up probability. Reaching < 1% risk at q = 25% requires 10 confirmations.',
      },
      {
        id: 'ch4-check-2',
        prompt: 'Why does Bitcoin select the heaviest chain by nChainWork rather than the highest block count?',
        hint: 'Think about an attacker forging many low-difficulty blocks by lowering target bits.',
        answer:
          'A chain with more blocks mined at lower difficulty represents less cumulative energy expenditure; weighting by inverse target ensures the most Proof-of-Work wins.',
      },
      {
        id: 'ch4-check-3',
        prompt: 'If a miner coalition with 60% hashrate sets its coinbase reward to 100 BTC in 2026, what happens?',
        hint: 'Who executes GetBlockSubsidy() before accepting a new tip?',
        answer:
          'Every independent full node rejects the block immediately during ConnectBlock validation, ignoring the 60% branch regardless of its Proof-of-Work.',
      },
    ],
  },
  {
    id: 'security-patching',
    number: 5,
    title: 'Security Patching',
    shortTitle: 'Patching & CVEs',
    subtitle: 'Responsible disclosure lifecycle, CVE-2018-17144 (fCheckDuplicateInputs), CVE-2010-5139 (block 74,638), and node upgrade lag.',
    readTimeMinutes: 8,
    summary:
      'Decentralized full nodes deliberately disable silent auto-updates, forcing security maintainers to balance rapid patching against exposing un-upgraded economic nodes to live exploits. From the 2010 value-overflow bug at block 74,638 (CVE-2010-5139) to the 2018 duplicate-input inflation flaw (CVE-2018-17144), Bitcoin’s history demonstrates why defense-in-depth and staged disclosure protect uncoordinated networks.',
    keyTakeaways: [
      'CVE-2018-17144 arose in Core 0.14.0 when an optimization added fCheckDuplicateInputs=false during block validation, permitting double-spent inputs inside one transaction.',
      'In Core 0.14.x, duplicate inputs triggered an assertion crash (DoS); in 0.15.0–0.16.2, they permitted silent BTC inflation.',
      'CVE-2010-5139 (Aug 15, 2010, block 74,638) exploited a 64-bit integer overflow creating 184.467 billion BTC before v0.3.10 patched and reorged the chain.',
      'Staged disclosure ships minimal multi-branch backports under a DoS framing first, withholding full exploit details until economic upgrade adoption stabilizes.',
    ],
    diagram: {
      kind: 'patching',
      title: 'Responsible Disclosure Lifecycle & Upgrade Adoption Lag',
      caption:
        'Because nodes upgrade manually over days or weeks, maintainers ship minimal backports and withhold inflation exploit mechanics until economic nodes cross a safe threshold.',
    },
    sections: [
      {
        id: 'cve-2018-17144-root-cause',
        heading: 'CVE-2018-17144: The fCheckDuplicateInputs Inflation Lesson',
        paragraphs: [
          'In Bitcoin Core `0.14.0`, a performance refactor introduced a boolean parameter `fCheckDuplicateInputs` to `CheckTransaction()`. The optimization reasoned that checking for duplicate `prevout` entries inside a single transaction was redundant during `ConnectBlock()`, assuming the UTXO cache (`UpdateCoins`) would automatically fail if a transaction tried to spend the same UTXO twice.',
          'That assumption broke catastrophically. In `0.14.x`, spending an already-erased input triggered an internal assertion crash (remote Denial of Service). Worse, subsequent UTXO database refactoring in `0.15.0` through `0.16.2` silently returned an error or allowed `CoinsViewCache` state manipulation under specific conditions—turning a crash bug into a **critical silent inflation vector** where a miner could reference the same valid UTXO twice inside a single transaction to conjure unbacked coins. Discovered independently by Bitcoin Cash developer Awemany in September 2018, the flaw was reported privately, patched within days via `0.16.3` and backports to `0.14`/`0.15`, initially framed publicly around DoS risk to urge upgrades without handing unpatched nodes an inflation exploit, and fully disclosed only after sufficient hashrate and economic nodes had upgraded.',
        ],
        codeSnippet: {
          title: 'CVE-2018-17144 Fix: Unconditional Duplicate-Input Guard',
          languageLabel: 'Simplified Educational Pseudocode',
          code: `bool CheckTransaction(const CTransaction& tx, TxValidationState& state) {
  // Vulnerable 0.14.0–0.16.2 pattern skipped this check when fCheckDuplicateInputs == false
  std::set<COutPoint> vInOutPoints;
  for (const auto& txin : tx.vin) {
    // Unconditionally verify every input prevout inside a tx is unique (Core 0.16.3+)
    if (!vInOutPoints.insert(txin.prevout).second) {
      return state.Invalid(ValidationResult::CONSENSUS, "bad-txns-inputs-duplicate");
    }
  }
  return true;
}`,
          caption:
            'Simplified Educational Pseudocode showing restoration of unconditional duplicate-input checking in CheckTransaction().',
        },
      },
      {
        id: 'cve-2010-5139-overflow',
        heading: 'CVE-2010-5139: The Block 74,638 Value Overflow Incident',
        paragraphs: [
          'Long before Bitcoin had institutional exchanges, an attacker exploited an integer overflow bug in early Bitcoin code on August 15, 2010 at **block 74,638**. By crafting a transaction with two massive outputs whose sum wrapped around a signed 64-bit integer (`2^64` satoshis), the transaction appeared to sum below the available input value while creating `184,467,440,737.09551616` BTC out of thin air.',
          'Within roughly five hours of public discovery, Satoshi Nakamoto and Gavin Andresen shipped Bitcoin `v0.3.10` adding explicit per-output range checks (`0 <= nValue <= MAX_MONEY`) and overflow guards on output summation. Miners and node operators coordinated to mine a clean soft-forked branch from block `74,637`, overtaking and erasing the overflow chain after ~53 blocks.',
        ],
      },
      {
        id: 'silent-patches-vs-coordination',
        heading: 'Silent Patches vs. Urgent Coordination Across Economic Nodes',
        paragraphs: [
          'Bitcoin Core’s responsible disclosure norms confront an inherent tension: pushing a mysterious emergency release ("upgrade immediately, no explanation") breeds suspicion or slow adoption among conservative operators, whereas publishing full CVE proof-of-concept details on day zero hands malicious miners an immediate exploit against slow-updating nodes.',
          'Modern Core security practice resolves this through staged disclosure: confidential notification to affected downstream clients and major infrastructure defenders, minimal low-risk backports onto supported maintenance branches, transparent advisory timelines once patched adoption exceeds critical economic thresholds, and strict post-mortems ensuring consensus invariants never get sacrificed for micro-optimizations.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'CVE-2018-17144',
        title: 'Bitcoin Core Full Disclosure — Duplicate Inputs Inflation Bug (Sep 2018)',
        scope: 'Documents fCheckDuplicateInputs omission in 0.14.0–0.16.2 and patch in v0.16.3 / v0.15.2 / v0.14.3.',
      },
      {
        identifier: 'CVE-2010-5139',
        title: 'Value Overflow Incident — Block 74,638 / Bitcoin v0.3.10 (Aug 15, 2010)',
        scope: '64-bit signed output sum wraparound minting 184.46B BTC; fixed with MoneyRange() checks.',
      },
      {
        identifier: 'Bitcoin Core SECURITY.md',
        title: 'Responsible Disclosure & Coordinated Vulnerability Handling Policy',
        scope: 'Defines PGP-encrypted reporting, staged advisory publication, and multi-branch backports.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch5-check-1',
        prompt: 'Why did CVE-2018-17144 behave as a crash bug in Bitcoin Core 0.14.x yet become an inflation bug in 0.15.0–0.16.2?',
        hint: 'Consider how the refactored UTXO cache handled double-erased coins.',
        answer:
          'In 0.14.x, attempting to spend an already-spent input inside ConnectBlock triggered an assertion crash. UTXO storage changes in 0.15.0 allowed the duplicate spend path to proceed without crashing, minting unbacked coins.',
      },
      {
        id: 'ch5-check-2',
        prompt: 'How did the block 74,638 transaction bypass early supply checks in CVE-2010-5139?',
        hint: 'Think about 64-bit integer arithmetic wraparound.',
        answer:
          'Two huge output amounts summed past 2^64 satoshis and overflowed to a small negative/valid number, bypassing naive sum <= input validation while creating 184.467 billion BTC.',
      },
      {
        id: 'ch5-check-3',
        prompt: 'Why do Bitcoin Core maintainers avoid bundling new features or refactoring inside an emergency CVE backport?',
        hint: 'Think about node operator risk tolerance during an active disclosure clock.',
        answer:
          'Minimal, single-purpose backports onto older release branches maximize upgrade velocity by minimizing the chance of breaking exchange wallets or node infrastructure.',
      },
    ],
  },
  {
    id: 'taproot-schnorr',
    number: 6,
    title: 'Taproot, Schnorr & Key-Path Privacy',
    shortTitle: 'Taproot & Schnorr',
    subtitle: 'BIP 340 Schnorr signatures, BIP 341 MAST script commitments, BIP 342 Tapscript, and cooperative key-path privacy.',
    readTimeMinutes: 7,
    summary:
      'Activated at block 709,632 (November 2021) as SegWit v1, Taproot combines Schnorr signatures (BIP 340), Merklized Alternative Script Trees (BIP 341), and Tapscript (BIP 342) so cooperative multisig wallets, Lightning channels, and complex timelocks spend identically on-chain to single-signature keys.',
    keyTakeaways: [
      'BIP 340 Schnorr signatures are linear, 64-byte fixed-length signatures enabling native key aggregation (e.g., MuSig2) and batch verification.',
      'BIP 341 commits an optional Merkle root of fallback scripts into the public key itself (Q = P + H_taptweak(P || m)·G).',
      'Cooperative spends use the key path—revealing only one 64-byte signature while keeping unexecuted scripts completely private off-chain.',
      'BIP 342 (Tapscript) replaces OP_CHECKMULTISIG with OP_CHECKSIGADD and adds clean upgrade hooks (OP_SUCCESSx) for future soft forks.',
    ],
    diagram: {
      kind: 'taproot',
      title: 'Taproot (P2TR): Key-Path Spend vs. MAST Script-Path Spend',
      caption:
        'Toggle between the cooperative key-path spend (single 64 B Schnorr signature, unused scripts hidden) and fallback script-path reveal (one leaf + Merkle proof).',
    },
    comparisonTable: {
      title: 'Legacy ECDSA / P2WSH vs. Schnorr / Taproot (P2TR)',
      leftHeader: 'ECDSA / P2WSH (SegWit v0)',
      rightHeader: 'Schnorr / Taproot (SegWit v1)',
      rows: [
        {
          dimension: 'Signature Size & Format',
          leftValue: '70–72 bytes DER-encoded; non-linear, no native key aggregation.',
          rightValue: 'Fixed 64 bytes (BIP 340); linear, supports MuSig2 & batch verification.',
        },
        {
          dimension: 'Multisig On-Chain Footprint',
          leftValue: 'Exposes m-of-n threshold, all pubkeys, and all signatures upon spend.',
          rightValue: 'Cooperative spend shows 1 pubkey + 1 signature—indistinguishable from single-sig.',
        },
        {
          dimension: 'Unused Script Branches',
          leftValue: 'Full redeemScript/witnessScript revealed on-chain even for untaken paths.',
          rightValue: 'Hidden behind Merkle root; only the executed leaf and proof path are revealed.',
        },
        {
          dimension: 'Sighash Upgrade Path',
          leftValue: 'BIP 143 v0 digest; OP_CHECKMULTISIG dummy-element quirk remains.',
          rightValue: 'BIP 341/342 commits all spent amounts/scripts; OP_CHECKSIGADD & OP_SUCCESSx.',
        },
      ],
    },
    sections: [
      {
        id: 'bip340-schnorr-linearity',
        heading: 'BIP 340 Schnorr Signatures and Key Aggregation',
        paragraphs: [
          'ECDSA was standardized in the 1990s because Schnorr signatures were encumbered by patent until 2008. BIP 340 introduces 64-byte Schnorr signatures over secp256k1 using x-only 32-byte public keys and domain-separated tagged hashes (`SHA256(SHA256(tag) || SHA256(tag) || msg)`) to prevent cross-protocol collisions.',
          'Because Schnorr signature verification is linear, multiple signers can aggregate their public keys and partial signatures interactively (via MuSig2, BIP 327) into a single 32-byte key and a single 64-byte signature. To full nodes verifying the block, a 3-of-3 institutional vault or 2-of-2 Lightning channel looks and costs the exact same weight as a solo single-key spend.',
        ],
      },
      {
        id: 'bip341-taproot-mast',
        heading: 'BIP 341 Taproot: Key-Tweaking and MAST Commitments',
        paragraphs: [
          'In SegWit v0 (`P2WSH`), spending any complex policy requires revealing the entire witness script—including backup recovery branches that were never executed. Taproot (`P2TR`, SegWit v1, Bech32m prefix `bc1p`) instead hides a Merkle tree of alternative scripts (MAST) inside the output’s public key via a cryptographic tweak: `Q = P + t·G`, where `t = H_TapTweak(P || merkle_root)`.',
          'If participants cooperate, they sign with the tweaked private key and reveal zero scripts on-chain (the **key path**). Only in a dispute or recovery scenario does a spender reveal one specific leaf script plus its compact sibling Merkle proof and control block (the **script path**)—never exposing unused branches.',
        ],
        codeSnippet: {
          title: 'Taproot Output Key Tweak & Spend Paths',
          languageLabel: 'Simplified Educational Pseudocode',
          code: `PubKey ComputeTaprootOutputKey(PubKey internal_P, Hash256 merkle_root) {
  // Tagged hash prevents cross-protocol tweak reuse (BIP 341)
  Scalar t = HashTapTweak(internal_P.x_only || merkle_root);
  return internal_P + (t * G); // Output key Q encoded in bc1p... scriptPubKey
}

bool SpendP2TR(Witness w, PubKey Q) {
  if (w.size() == 1) return VerifySchnorr(Q, sighash, w[0]); // Key path: 1 sig, full privacy
  return VerifyMerkleProof(Q, w.leaf_script, w.control_block) && EvalTapscript(w);
}`,
          caption:
            'Simplified Educational Pseudocode illustrating BIP 341 key-path privacy versus script-path Merkle reveal.',
        },
      },
      {
        id: 'bip342-tapscript-and-activation',
        heading: 'BIP 342 Tapscript and Speedy Trial Activation',
        paragraphs: [
          'When a Taproot output falls back to its script path, execution runs under BIP 342 Tapscript rules. Tapscript deprecates `OP_CHECKMULTISIG` in favor of batch-verifiable `OP_CHECKSIGADD`, removes the legacy 10,000-byte script ceiling, and repurposes unused opcodes into `OP_SUCCESSx` hooks so future soft forks can introduce new opcodes cleanly without awkward `OP_NOP` semantics.',
          'Taproot activated cleanly at block `709,632` (November 14, 2021) via Speedy Trial—a shortened BIP 9 variant using a 90% miner signaling threshold (1,815 of 2,016 blocks) with a built-in delay window, ending months before the lock-in deadline.',
        ],
      },
    ],
    primarySources: [
      {
        identifier: 'BIP 340',
        title: 'Schnorr Signatures for secp256k1 — Wuille, Nick, Ruffing (2020)',
        scope: 'Defines 64-byte Schnorr signatures, x-only 32-byte pubkeys, tagged hashes, and batch verification.',
      },
      {
        identifier: 'BIP 341',
        title: 'Taproot: SegWit Version 1 Spending Rules — Wuille, Nick, Towns (2020)',
        scope: 'Specifies P2TR key tweaking Q = P + t·G, MAST script-path commitments, and v1 sighash.',
      },
      {
        identifier: 'BIP 342',
        title: 'Validation of Taproot Scripts (Tapscript) — Wuille, Nick, Towns (2020)',
        scope: 'Replaces OP_CHECKMULTISIG with OP_CHECKSIGADD and adds OP_SUCCESSx soft-fork hooks.',
      },
      {
        identifier: 'BIP 327 & BIP 350',
        title: 'MuSig2 Multi-Signatures & Bech32m Addresses (2021–2022)',
        scope: 'Two-round key aggregation protocol and updated error-detecting bc1p address encoding.',
      },
    ],
    checkCallouts: [
      {
        id: 'ch6-check-1',
        prompt: 'What appears on-chain when a 3-of-3 multisig vault using MuSig2 spends cooperatively through a Taproot key path?',
        hint: 'Consider how linear Schnorr key aggregation encodes multiple cosigners.',
        answer:
          'Only a single 32-byte x-only output key and a single 64-byte Schnorr signature—indistinguishable on-chain from a standard single-signature wallet.',
      },
      {
        id: 'ch6-check-2',
        prompt: 'If a Taproot output commits to 4 fallback spending scripts and one is executed via script path, how many scripts are revealed?',
        hint: 'Think about how a Merkle tree proves leaf membership.',
        answer:
          'Only the 1 executed leaf script is revealed, along with the compact sibling hashes (Merkle proof) needed to reconstruct the root; the other 3 scripts remain private.',
      },
      {
        id: 'ch6-check-3',
        prompt: 'Why did BIP 342 replace OP_CHECKMULTISIG with OP_CHECKSIGADD inside Tapscript?',
        hint: 'Think about batch signature verification across a block.',
        answer:
          'OP_CHECKMULTISIG checked signatures iteratively in a way incompatible with linear Schnorr batch verification; OP_CHECKSIGADD evaluates signatures cleanly for batching and removes the legacy dummy-element quirk.',
      },
    ],
  },
];
