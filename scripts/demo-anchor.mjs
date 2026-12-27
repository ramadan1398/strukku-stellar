// End-to-end demo on Stellar testnet: parse receipt, split, anchor + pay.
// Generates throwaway testnet keypairs; secrets never leave this process.
import * as StellarSdk from "@stellar/stellar-sdk";
import { writeFileSync } from "node:fs";
import { parseReceipt, splitBill, ledgerEntry } from "../src/receipt.js";
import { fundTestnetAccount, anchorAndPay, verifyAnchor } from "../src/stellar.js";

const receipt = parseReceipt(`WARUNG BU TINI
Nasi Ayam 2 40.000
Es Teh 2 10.000
Kerupuk 1 5.000
TOTAL 55.000`);
console.log("receipt:", receipt.computedTotal, "arithmeticOk:", receipt.arithmeticOk);

const people = ["Ramadhan", "Sari", "Budi"];
const splits = splitBill(receipt.computedTotal, people);
const entry = ledgerEntry(receipt, splits, "Warung Bu Tini");
console.log("ledger hash:", entry.hash);

const payer = StellarSdk.Keypair.random();
const friends = people.slice(1).map(() => StellarSdk.Keypair.random());
console.log("funding payer + friends via friendbot...");
await fundTestnetAccount(payer);
for (const f of friends) await fundTestnetAccount(f);

// Demo rate: 10,000 IDR = 1 testnet XLM.
const payments = friends.map((f, i) => ({
  destination: f.publicKey(),
  amountXlm: splits[i + 1].shareIdr / 10000,
  name: splits[i + 1].name, shareIdr: splits[i + 1].shareIdr,
}));
const result = await anchorAndPay({ source: payer, splits: payments, hashHex: entry.hash });
console.log("anchored + paid:", result);

const check = await verifyAnchor(result.hash, entry.hash);
console.log("verify:", check);

writeFileSync(new URL("../TESTNET-PROOF.json", import.meta.url), JSON.stringify({
  network: "testnet", txHash: result.hash, ledger: result.ledger,
  explorer: result.explorer, payer: payer.publicKey(),
  recipients: payments, ledgerEntry: entry, verification: check,
  ranAt: new Date().toISOString(),
}, null, 2));
console.log("proof written to TESTNET-PROOF.json");
