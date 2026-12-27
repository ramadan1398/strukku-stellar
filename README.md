# StrukKu Stellar

**Split the receipt, anchor the proof.** An agent tool that parses
Indonesian receipts, validates the printed arithmetic, splits the bill
between friends, and settles every share on Stellar in one atomic
transaction — with the receipt's SHA-256 ledger hash anchored as the
transaction memo hash.

Built for **Stellar Hacks: Full Orbit** (agent payments theme).

## What it does

1. **Parse** — receipt text (warung, toko, minimarket formats) into items,
   quantities and amounts (`src/receipt.js`).
2. **Validate** — computed total vs printed total; discrepancies are
   flagged before anyone pays (a real pattern in Indonesian receipts).
3. **Split** — exact IDR shares per person, remainder distributed fairly.
4. **Anchor + pay** — one Stellar transaction carries every split payment
   plus the ledger-entry hash as memo hash (`src/stellar.js`), so the
   settlement and its proof are atomic and publicly verifiable without
   putting private receipt data on chain.
5. **Verify** — anyone can fetch the transaction and check the memo hash
   against the ledger entry.

## Testnet proof

- Tx: [`86e0f86d46915dedb7a4b993c5d09a146cc55f7cafac0750476af123b7d6f246`](https://stellar.expert/explorer/testnet/tx/86e0f86d46915dedb7a4b993c5d09a146cc55f7cafac0750476af123b7d6f246)
- Ledger 6463989, memo type `hash`, memo verified equal to the receipt
  ledger-entry hash. Full record in `TESTNET-PROOF.json`.

## How to run

```bash
npm install
npm test        # parser, arithmetic check, split, hashing
npm run demo    # end-to-end on Stellar testnet (friendbot-funded)
```

The demo generates throwaway testnet keypairs in-process, funds them via
friendbot, anchors a sample receipt and prints the transaction hash.
No mainnet funds, no secrets in the repo. Demo rate: 10,000 IDR = 1
testnet XLM; on mainnet the same flow settles in USDC/XLM at a live rate.

## Honest status

Working: parser, arithmetic validation, splitting, testnet anchoring and
split payments, verification, static demo page (`public/index.html`).
Not yet: OCR of receipt photos (text input today), mainnet settlement,
wallet connect UI. The receipt format and validation logic come from the
author's StrukKu/KotakStruk receipt-agent work; the Stellar settlement
layer is new for this hackathon.

## Layout

- `src/receipt.js` — parser, split, ledger entry + hash
- `src/stellar.js` — friendbot funding, anchor+pay, verification
- `scripts/demo-anchor.mjs` — end-to-end testnet demo
- `tests/receipt.test.mjs` — unit tests
- `public/index.html` — demo page
