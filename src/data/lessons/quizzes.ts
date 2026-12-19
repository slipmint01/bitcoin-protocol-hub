import type { QuizQuestion } from '@/src/types/lesson';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Chapter 0: Genesis Block (Block 0) & Core Origins
  {
    id: 'q0-1',
    chapterId: 'genesis-block',
    question: 'Why did Satoshi embed The Times Jan 3, 2009 headline inside the Genesis Block coinbase transaction?',
    options: [
      'To reduce the SHA-256d block header below 80 bytes.',
      'To provide chronological proof that Block 0 could not have been pre-mined before Jan 3, 2009.',
      'To bypass the 10-minute difficulty retargeting window for the first epoch.',
      'To make the 50 BTC reward redeemable via an OP_RETURN proof.',
    ],
    correctIndex: 1,
    explanation:
      'Because the headline appeared in the January 3, 2009 edition of The Times, hashing it into Block 0’s Merkle root anchors the launch time and rules out an earlier secret start.',
  },
  {
    id: 'q0-2',
    chapterId: 'genesis-block',
    question: 'What happens if a transaction attempts to spend the 50 BTC coinbase output from Block 0?',
    options: [
      'It is rejected because Block 0’s coinbase is omitted from Bitcoin Core’s UTXO database.',
      'It succeeds only if mined with SegWit marker bytes.',
      'It triggers an automatic 50% difficulty drop.',
      'It splits into 10 equal outputs under BIP 30.',
    ],
    correctIndex: 0,
    explanation:
      'Bitcoin Core explicitly skips adding the genesis coinbase transaction to the chainstate UTXO database, leaving its 50 BTC permanently unspendable.',
  },
  {
    id: 'q0-3',
    chapterId: 'genesis-block',
    question: 'What is the approximate timestamp gap between Block 0 (Jan 3, 2009) and Block 1 (Jan 9, 2009)?',
    options: [
      '10 minutes (600 seconds)',
      '24 hours (86,400 seconds)',
      '~5 days 8 hours 39 minutes (~6 days / 463,160 seconds)',
      '14 days (1,209,600 seconds)',
    ],
    correctIndex: 2,
    explanation:
      'Block 0 was mined 2009-01-03 18:15:05 UTC and Block 1 on 2009-01-09 02:54:25 UTC—an elapsed interval of 463,160 seconds.',
  },

  // Chapter 1: Manipulation History
  {
    id: 'q1-1',
    chapterId: 'manipulation-history',
    question: 'Why does transparent on-chain UTXO verification fail to stop wash trading on centralized exchanges?',
    options: [
      'Centralized order matching happens inside private off-chain databases without broadcasting to the blockchain.',
      'Bitcoin nodes encrypt exchange addresses automatically after six confirmations.',
      'Wash trades use SegWit witness data that full nodes are unable to inspect.',
      'Miners prioritize wash trades by stripping their transaction outputs from public blocks.',
    ],
    correctIndex: 0,
    explanation:
      'Spot and derivatives trades inside a centralized exchange update internal accounting ledgers off-chain; only net deposits and withdrawals settle on the Bitcoin blockchain.',
  },
  {
    id: 'q1-2',
    chapterId: 'manipulation-history',
    question: 'Which practice involves placing large non-bona-fide limit orders to move market sentiment and canceling them before execution?',
    options: [
      'Atomic swapping',
      'Order-book spoofing',
      'Difficulty retargeting',
      'Fee bumping (RBF)',
    ],
    correctIndex: 1,
    explanation:
      'Spoofing projects artificial buy or sell walls onto the visible order book to trick traders and algorithms, then cancels the orders right before they would fill.',
  },
  {
    id: 'q1-3',
    chapterId: 'manipulation-history',
    question: 'How can an exchange API outage during a steep price drop intensify a liquidity shock?',
    options: [
      'It pauses Bitcoin’s 10-minute block interval across all full nodes globally.',
      'Traders cannot post margin or unwind positions, forcing automated liquidations into thin books.',
      'It doubles the mempool minimum relay fee across mining pools.',
      'It forces Proof-of-Reserves snapshots to revert to the previous difficulty epoch.',
    ],
    correctIndex: 1,
    explanation:
      'When outages block users from adding collateral or closing risk manually, automated liquidation engines sell into depleted order books, driving rapid cascading slippage.',
  },

  // Chapter 2: Open-Source Code & Forks
  {
    id: 'q2-1',
    chapterId: 'open-source-forks',
    question: 'What defines a soft fork in Bitcoin consensus rules?',
    options: [
      'A non-backward-compatible rule relaxation requiring 100% of nodes to upgrade simultaneously.',
      'A backward-compatible tightening of rules so new blocks remain valid to un-upgraded nodes.',
      'An emergency patch applied solely by mining pool operators without changing node code.',
      'A temporary mempool relay filter that resets every 2,016 blocks.',
    ],
    correctIndex: 1,
    explanation:
      'Because a soft fork restricts the valid block set, every block valid under the new rules still obeys the old rules, allowing un-upgraded nodes to stay on the same chain.',
  },
  {
    id: 'q2-2',
    chapterId: 'open-source-forks',
    question: 'In Bitcoin Core’s Git review culture, what does a "Tested ACK" signify?',
    options: [
      'The reviewer agrees with the high-level concept without compiling the branch.',
      'The reviewer compiled, ran, and verified the pull request’s behavior locally.',
      'Mining pools have signaled 95% support for the pull request via BIP 9.',
      'The pull request has been frozen into a reproducible Guix release binary.',
    ],
    correctIndex: 1,
    explanation:
      'A Tested ACK means the reviewer checked out the commit, compiled it, and ran tests or manual verification against the proposed changes.',
  },
  {
    id: 'q2-3',
    chapterId: 'open-source-forks',
    question: 'Why do protocol engineers caution against naive consensus-layer client diversity?',
    options: [
      'Running multiple clients slows down SHA-256 mining hardware efficiency.',
      'A subtle validation discrepancy on a rare edge case between two clients can split the chain.',
      'Open-source licenses prohibit compiling Bitcoin node software in more than one language.',
      'Multiple clients prevent wallets from generating standard BIP 39 seed phrases.',
    ],
    correctIndex: 1,
    explanation:
      'Consensus software must evaluate every edge-case script and block identically; if Client A accepts a block Client B rejects, the network can fracture unintentionally.',
  },

  // Chapter 3: 2017 Blocksize War
  {
    id: 'q3-1',
    chapterId: 'blocksize-war-2017',
    question: 'Which technical bottleneck did SegWit solve to unlock safe Layer-2 payment channels like Lightning?',
    options: [
      'Third-party transaction malleability affecting unconfirmed txids',
      'The 21-million coin supply cap arithmetic overflow',
      'Cross-chain atomic swap replay protection',
      'The 2,016-block difficulty adjustment delay',
    ],
    correctIndex: 0,
    explanation:
      'By moving witness signatures outside the transaction ID hash calculation, SegWit prevented third parties from altering txids before confirmation, making chained off-chain refund transactions reliable.',
  },
  {
    id: 'q3-2',
    chapterId: 'blocksize-war-2017',
    question: 'How did BIP 148 (UASF) exert leverage over miners without controlling majority hashrate?',
    options: [
      'It lowered the Proof-of-Work difficulty target to zero for home CPUs.',
      'Economic nodes threatened to reject blocks that did not signal readiness for SegWit.',
      'It confiscated unspent coinbase rewards from non-signaling pools.',
      'It replaced SHA-256 with an ASIC-resistant memory-hard hashing function.',
    ],
    correctIndex: 1,
    explanation:
      'Because miners must sell block rewards to exchanges and economic users, a credible commitment by economic nodes to reject non-signaling blocks made ignoring SegWit financially irrational.',
  },
  {
    id: 'q3-3',
    chapterId: 'blocksize-war-2017',
    question: 'What occurred on August 1, 2017, when big-block advocates rejected SegWit-only scaling?',
    options: [
      'SegWit2x permanently replaced Bitcoin Core as the reference client.',
      'Bitcoin Cash (BCH) split off via a hard fork increasing the block size limit to 8 MB.',
      'All major exchanges halted Bitcoin withdrawals for 2,016 blocks.',
      'BIP 9 lowered its miner activation threshold from 95% to 51%.',
    ],
    correctIndex: 1,
    explanation:
      'On August 1, 2017, Bitcoin Cash launched via a hard fork with an 8 MB block ceiling and replay protection while the main Bitcoin chain locked in SegWit.',
  },

  // Chapter 4: 51% Attacks
  {
    id: 'q4-1',
    chapterId: 'fifty-one-attacks',
    question: 'Which action CAN a 51% hashrate coalition perform, versus what can it NEVER force on full nodes?',
    options: [
      'It can steal coins from any cold wallet, but cannot reorder mempool transactions.',
      'It can double-spend its own recent transactions or censor blocks, but cannot mint extra BTC.',
      'It can raise the 21-million cap temporarily, but cannot reverse a 1-confirmation deposit.',
      'It can forge ECDSA signatures, but cannot mine empty blocks.',
    ],
    correctIndex: 1,
    explanation:
      'Majority hashpower controls transaction inclusion and chain tip ordering within valid rules, so it can censor or double-spend its own coins, but full nodes reject invalid coinbase minting or forged signatures.',
  },
  {
    id: 'q4-2',
    chapterId: 'fifty-one-attacks',
    question: 'In a private 51% double-spend attack against an exchange, what does the attacker broadcast after withdrawing funds?',
    options: [
      'A lighter sidechain block containing a fake coinbase reward',
      'A heavier private branch starting before the deposit that omits or replaces it',
      'A malformed witness script that crashes all un-upgraded full nodes',
      'An RBF replacement with a lower transaction fee',
    ],
    correctIndex: 1,
    explanation:
      'The attacker mines in secret from before their deposit block, lets the public deposit confirm and withdraw, then releases a branch with greater cumulative Proof-of-Work that replaces the deposit.',
  },
  {
    id: 'q4-3',
    chapterId: 'fifty-one-attacks',
    question: 'Why are smaller networks sharing a hash algorithm with rented cloud hashpower far more vulnerable than Bitcoin?',
    options: [
      'Small networks do not use cryptographic hashes in block headers.',
      'Attackers can rent >51% hashpower briefly without suffering long-term ASIC hardware depreciation.',
      'Bitcoin nodes automatically ban any mining pool exceeding 10% of global hashrate.',
      'Small networks require zero confirmations by protocol rule.',
    ],
    correctIndex: 1,
    explanation:
      'Renting GPUs or small-slice hashpower lets an attacker strike and walk away, whereas attacking Bitcoin requires billions in dedicated SHA-256 ASICs whose value collapses if the network breaks.',
  },

  // Chapter 5: Security Patching
  {
    id: 'q5-1',
    chapterId: 'security-patching',
    question: 'What critical vulnerability did CVE-2018-17144 expose in Bitcoin Core v0.14.0–v0.16.2?',
    options: [
      'A memory leak in the JSON-RPC wallet interface',
      'A missing duplicate-input check enabling node crashes and silent block inflation',
      'Weak entropy in BIP 32 hierarchical deterministic key derivation',
      'An off-by-one bug in the 210,000-block halving interval',
    ],
    correctIndex: 1,
    explanation:
      'A 2016 optimization removed duplicate-input validation within a single transaction, letting a rogue miner spend the same UTXO twice inside a block to crash older nodes or mint unbacked BTC on newer ones.',
  },
  {
    id: 'q5-2',
    chapterId: 'security-patching',
    question: 'Why do maintainers backport security fixes to older release branches rather than only shipping the newest major version?',
    options: [
      'Backported patches bypass cryptographic signature verification for faster syncing.',
      'Conservative operators upgrade faster when given minimal, low-risk patches on existing branches.',
      'Old branches cannot be compiled with reproducible Guix toolchains.',
      'Bitcoin’s consensus rules forbid changing major version numbers during a difficulty epoch.',
    ],
    correctIndex: 1,
    explanation:
      'Exchanges and infrastructure operators avoid rushed major upgrades that alter APIs or wallet formats; minimal backports let them patch critical flaws rapidly.',
  },
  {
    id: 'q5-3',
    chapterId: 'security-patching',
    question: 'Why did Core maintainers initially describe CVE-2018-17144 primarily as a DoS risk in the v0.16.3 release notes?',
    options: [
      'They were unaware of the inflation vector until three years later.',
      'To prompt rapid upgrades while avoiding handing unpatched exploit blueprints to attackers.',
      'Because Bitcoin nodes are legally barred from disclosing inflation bugs.',
      'To prevent mining pools from signaling SegWit prematurely.',
    ],
    correctIndex: 1,
    explanation:
      'Because decentralized nodes exhibit upgrade lag, publishing full inflation exploit instructions immediately would put un-upgraded miners and exchanges at acute risk before patches rolled out.',
  },

  // Chapter 6: Taproot, Schnorr & Key-Path Privacy
  {
    id: 'q6-1',
    chapterId: 'taproot-schnorr',
    question: 'What appears on-chain when a MuSig2 multisig group spends cooperatively via a Taproot key path?',
    options: [
      'Every individual cosigner public key and DER-encoded ECDSA signature.',
      'A single 32-byte x-only output key and one 64-byte Schnorr signature.',
      'The complete MAST script tree including every unused recovery branch.',
      'An OP_CHECKMULTISIG script followed by an OP_RETURN commitment.',
    ],
    correctIndex: 1,
    explanation:
      'Because BIP 340 Schnorr signatures are linear, MuSig2 aggregates multiple keys and signatures into one key and one 64-byte signature, matching single-sig privacy and fee weight.',
  },
  {
    id: 'q6-2',
    chapterId: 'taproot-schnorr',
    question: 'In BIP 341 Taproot, how are unexecuted fallback spending conditions kept hidden on a script-path spend?',
    options: [
      'They are encrypted with the miner’s coinbase private key.',
      'They remain folded into sibling hashes inside the MAST Merkle root rather than revealed in full.',
      'Full nodes strip unused scripts out of the mempool after 6 confirmations.',
      'They are moved into legacy nSequence bits outside the witness.',
    ],
    correctIndex: 1,
    explanation:
      'A script-path spend only discloses the executed leaf script and the compact Merkle proof hashes connecting it to the tweaked output key; unexecuted branches stay private.',
  },
  {
    id: 'q6-3',
    chapterId: 'taproot-schnorr',
    question: 'Which BIP 342 Tapscript opcode replaced OP_CHECKMULTISIG to support Schnorr batch verification?',
    options: [
      'OP_HASH256',
      'OP_CHECKLOCKTIMEVERIFY',
      'OP_CHECKSIGADD',
      'OP_VERIFY_BATCH',
    ],
    correctIndex: 2,
    explanation:
      'BIP 342 introduced OP_CHECKSIGADD so multi-signature policies accumulate verified signatures linearly while remaining compatible with Schnorr batch verification.',
  },
];
