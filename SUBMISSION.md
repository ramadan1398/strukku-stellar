# DoraHacks submission draft — Stellar Hacks: Full Orbit

**Project name:** StrukKu Stellar

**Tagline:** Split the receipt, anchor the proof — Indonesian receipt
splitting settled atomically on Stellar.

**Description:**
StrukKu Stellar is an agent tool for the way Indonesia actually splits
bills. Paste a receipt: it parses the items, checks the printed total
against the item sum (flagging the discrepancies that really happen),
splits the bill exactly between friends, and settles every share on
Stellar in one atomic transaction. The receipt's SHA-256 ledger hash
rides as the transaction memo hash, so anyone can verify the split
forever without private receipt data ever touching the chain.

This fits the Full Orbit agent-payments track: an AI agent that reads a
real-world document, validates it, and moves money with proof attached.

**Working on Stellar testnet:**
Tx 86e0f86d46915dedb7a4b993c5d09a146cc55f7cafac0750476af123b7d6f246
(ledger 6463989) — two split payments plus memo-hash anchor, verified
against the ledger entry. https://stellar.expert/explorer/testnet/tx/86e0f86d46915dedb7a4b993c5d09a146cc55f7cafac0750476af123b7d6f246

**Repo:** (pending Ramadhan push approval) github.com/ramadan1398/strukku-stellar
**Demo:** public/index.html in repo (GitHub Pages after push)
**Run:** npm install && npm test && npm run demo

**Honest status:** text-input parsing today (OCR next), testnet
settlement at a demo rate, mainnet USDC flow is the same code path.
