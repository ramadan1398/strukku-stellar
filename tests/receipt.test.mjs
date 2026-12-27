import assert from "node:assert";
import { parseReceipt, splitBill, ledgerEntry } from "../src/receipt.js";

const ok = parseReceipt(`WARUNG BU TINI
Nasi Ayam 2 40.000
Es Teh 2 10.000
Kerupuk 1 5.000
TOTAL 55.000`);
assert.equal(ok.computedTotal, 55000);
assert.equal(ok.arithmeticOk, true);

const bad = parseReceipt(`TOKO BERKAH
Beras 5kg 1 65.000
Minyak 1 22.000
TOTAL 95.000`);
assert.equal(bad.computedTotal, 87000);
assert.equal(bad.arithmeticOk, false);
assert.equal(bad.discrepancy, 8000);

const splits = splitBill(55000, ["Ramadhan", "Sari", "Budi"]);
assert.equal(splits.reduce((a, s) => a + s.shareIdr, 0), 55000);

const entry = ledgerEntry(ok, splits, "Warung Bu Tini");
assert.match(entry.hash, /^[0-9a-f]{64}$/);
console.log("all tests pass");
