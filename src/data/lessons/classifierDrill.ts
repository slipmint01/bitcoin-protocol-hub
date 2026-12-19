import type { ClassifierEdgeCase } from '@/src/types/lesson';

export const CLASSIFIER_EDGE_CASES: ClassifierEdgeCase[] = [
  {
    id: 'edge-1',
    scenario: 'Output value of 250 satoshis on a P2PKH script',
    detail: 'A transaction creates a 250-satoshi P2PKH output (below the ~546 satoshi dust threshold at 3 sat/vB).',
    classification: 'policy',
    reference: 'src/policy/policy.cpp · IsDust()',
    explanation:
      'Dust thresholds are local mempool relay policy to discourage uneconomical UTXO bloat. If a miner mines a 250-satoshi output, full nodes accept the block cleanly.',
  },
  {
    id: 'edge-2',
    scenario: 'Invalid ECDSA or Schnorr signature in input witness',
    detail: 'An input supplies a malformed signature failing secp256k1 verification against the spent scriptPubKey.',
    classification: 'consensus',
    reference: 'src/script/interpreter.cpp · CheckSig()',
    explanation:
      'Signature verification is a strict global consensus invariant. Any block containing an invalid signature is rejected by every validating node.',
  },
  {
    id: 'edge-3',
    scenario: 'RBF replacement paying only +0.1 sat/vB higher fee',
    detail: 'A spender broadcasts an opt-in BIP 125 replacement transaction that fails to cover the relay bandwidth increment.',
    classification: 'policy',
    reference: 'BIP 125 · src/policy/rbf.cpp',
    explanation:
      'Replace-by-Fee rules govern mempool eviction and anti-DoS relay bandwidth; miners can freely confirm the conflicting spend in a block at any valid fee.',
  },
  {
    id: 'edge-4',
    scenario: 'Coinbase transaction claiming 3.125 BTC + fees + 1 extra satoshi',
    detail: 'At block height 850,000, a miner’s coinbase output claims 1 satoshi above GetBlockSubsidy(850,000) + total transaction fees.',
    classification: 'consensus',
    reference: 'src/validation.cpp · GetBlockSubsidy()',
    explanation:
      'Supply conservation is enforced by consensus in ConnectBlock(). Even 1 extra satoshi invalidates the entire block across the network.',
  },
  {
    id: 'edge-5',
    scenario: 'OP_RETURN data payload of 120 bytes',
    detail: 'A transaction embeds 120 bytes inside an OP_RETURN output, exceeding Bitcoin Core’s default 80-byte datacarriersize.',
    classification: 'policy',
    reference: 'src/policy/policy.cpp · -datacarriersize',
    explanation:
      'The 80-byte OP_RETURN limit is a configurable node policy filter. OP_RETURN outputs remain consensus-valid at larger sizes if mined directly.',
  },
  {
    id: 'edge-6',
    scenario: 'Duplicate TXID overwriting an unspent coinbase UTXO',
    detail: 'A block attempts to introduce a transaction sharing the exact TXID of an earlier unspent transaction.',
    classification: 'consensus',
    reference: 'BIP 30 / BIP 34 · ConnectBlock()',
    explanation:
      'After historical blocks #91,842 and #91,880, BIP 30 and BIP 34 prohibited duplicate unspent TXIDs at the consensus layer to prevent unspendable UTXO overwrites.',
  },
  {
    id: 'edge-7',
    scenario: 'Transaction fee rate of 0.4 sat/vB during normal traffic',
    detail: 'A valid signed transaction pays 0.4 sat/vB, below default minRelayTxFee (1 sat/vB).',
    classification: 'policy',
    reference: 'src/policy/policy.h · DEFAULT_MIN_RELAY_TX_FEE',
    explanation:
      'Minimum relay fee rate is purely a local mempool anti-spam threshold. Zero-fee or sub-1-sat/vB transactions are consensus-valid inside blocks.',
  },
  {
    id: 'edge-8',
    scenario: 'Block weighing 4,000,004 weight units (WU)',
    detail: 'A SegWit block computes base_size * 3 + total_size = 4,000,004 WU—just 4 WU over the limit.',
    classification: 'consensus',
    reference: 'BIP 141 · MAX_BLOCK_WEIGHT = 4,000,000',
    explanation:
      'The 4,000,000 WU ceiling is a hard consensus boundary enforced in CheckBlock(). Exceeding it by even 1 WU invalidates the block.',
  },
  {
    id: 'edge-9',
    scenario: 'Unconfirmed child chain 28 transactions deep',
    detail: 'A wallet chains 28 unconfirmed descendant transactions inside the mempool before any confirm.',
    classification: 'policy',
    reference: 'src/policy/policy.h · DEFAULT_DESCENDANT_LIMIT (25)',
    explanation:
      'Ancestor/descendant chain limits prevent quadratic mempool eviction recalculations. All 28 chained transactions are valid if mined in topological order.',
  },
  {
    id: 'edge-10',
    scenario: 'Transaction spending the same UTXO twice inside vin[]',
    detail: 'Two inputs within a single transaction reference the exact same (txid, vout) outpoint.',
    classification: 'consensus',
    reference: 'CVE-2018-17144 · CheckTransaction()',
    explanation:
      'Duplicate inputs inside one transaction violate fundamental UTXO conservation and are unconditionally rejected by consensus in CheckTransaction().',
  },
];
