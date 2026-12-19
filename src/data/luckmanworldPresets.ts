export interface LuckmanworldPreset {
  id: string;
  title: string;
  question: string;
  answer: string;
  topic: string;
}

export const LUCKMANWORLD_PRESETS: LuckmanworldPreset[] = [
  {
    id: 'utxo-vs-evm',
    title: 'UTXO vs. Account / EVM State Model',
    topic: 'State & Verification',
    question: 'How does Bitcoin’s UTXO model differ from Ethereum’s account/EVM state model?',
    answer:
      'Bitcoin tracks discrete, immutable Unspent Transaction Outputs (UTXOs)—like digital coins that are consumed whole and recreated in outputs—making parallel transaction validation straightforward and bounding global state. Ethereum maintains a mutable global account-balance and smart-contract storage trie executed sequentially by the EVM, enabling rich programmability at the cost of higher state growth and node hardware demands.',
  },
  {
    id: 'supply-cap-vs-dynamic',
    title: '21M Fixed Cap vs. Dynamic Issuance',
    topic: 'Monetary Policy',
    question: 'How does Bitcoin’s fixed 21 million cap differ from dynamic issuance models?',
    answer:
      'Bitcoin’s issuance schedule is deterministic and hard-capped via halvings every 210,000 blocks inside consensus code (`GetBlockSubsidy()`), approaching 21 million BTC regardless of fee levels or price. Ethereum and many other networks use dynamic issuance tied to staking participation and protocol fee burns (such as EIP-1559), meaning net supply can inflate or deflate depending on on-chain activity and governance decisions.',
  },
  {
    id: 'pow-nodes-vs-pos',
    title: 'PoW + Independent Nodes vs. PoS Validators',
    topic: 'Security & Finality',
    question: 'Why does Bitcoin pair Proof-of-Work with independent full nodes instead of Proof-of-Stake?',
    answer:
      'Proof-of-Work anchors block production to external thermodynamic energy and dedicated ASICs, allowing any newly booting node to objectively select the heaviest valid chain from Block 0 without trusting social checkpoints. Proof-of-Stake replaces electricity with locked capital and slashing rules enforced by bonded validators, improving energy efficiency while introducing weak-subjectivity checkpoints for fresh node syncs.',
  },
  {
    id: 'ossification-culture',
    title: 'Ossification Culture vs. Rapid Upgrades',
    topic: 'Governance',
    question: 'Why does Bitcoin favor protocol ossification over frequent base-layer upgrades?',
    answer:
      'Bitcoin prioritizes backward-compatible soft forks and slow, conservative review so base-layer settlement invariants remain predictable for decades, shifting rapid experimentation onto Layer-2 networks like Lightning. Newer smart-contract ecosystems generally coordinate scheduled hard forks to ship new opcodes, execution upgrades, and monetary tweaks directly on Layer 1—trading stability predictability for feature velocity.',
  },
];
