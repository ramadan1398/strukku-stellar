// Parse Indonesian receipt text into items, validate arithmetic, split bill.
import { createHash } from "node:crypto";

const money = (s) => parseInt(String(s).replace(/[^\d]/g, ""), 10) || 0;

export function parseReceipt(text) {
  const items = [];
  let printedTotal = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const total = line.match(/^(?:total|grand total|jumlah)\D*([\d.,]+)$/i);
    if (total) { printedTotal = money(total[1]); continue; }
    const m = line.match(/^(.+?)\s+(?:x\s*)?(\d+)?\s*[x@]?\s*([\d.,]{4,})$/i);
    if (m && !/^(kasir|tanggal|no\.|terima)/i.test(line)) {
      const qty = m[2] ? parseInt(m[2], 10) : 1;
      const amount = money(m[3]);
      if (amount > 0) items.push({ name: m[1].trim(), qty, amount });
    }
  }
  const computedTotal = items.reduce((a, i) => a + i.amount, 0);
  return {
    items, computedTotal, printedTotal,
    arithmeticOk: printedTotal === null || printedTotal === computedTotal,
    discrepancy: printedTotal === null ? 0 : printedTotal - computedTotal,
  };
}

export function splitBill(totalIdr, people) {
  const base = Math.floor(totalIdr / people.length);
  let rest = totalIdr - base * people.length;
  return people.map((name) => ({ name, shareIdr: base + (rest-- > 0 ? 1 : 0) }));
}

// Canonical ledger entry -> sha256 hex, anchored on Stellar as memo hash.
export function ledgerEntry(receipt, splits, merchant = "unknown") {
  const entry = {
    app: "strukku-stellar", version: 1, merchant,
    items: receipt.items, totalIdr: receipt.computedTotal,
    printedTotal: receipt.printedTotal, arithmeticOk: receipt.arithmeticOk,
    splits, ts: new Date().toISOString(),
  };
  entry.hash = createHash("sha256").update(JSON.stringify(entry)).digest("hex");
  return entry;
}
