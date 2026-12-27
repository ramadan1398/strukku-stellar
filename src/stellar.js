// Stellar testnet: fund throwaway account, anchor ledger hash, pay splits.
// One transaction carries every split payment plus the receipt hash as
// memo hash, so the split and its proof settle atomically.
import * as StellarSdk from "@stellar/stellar-sdk";

export const HORIZON = "https://horizon-testnet.stellar.org";
const server = new StellarSdk.Horizon.Server(HORIZON);

export async function fundTestnetAccount(keypair) {
  const res = await fetch(
    `https://friendbot.stellar.org/?addr=${keypair.publicKey()}`);
  if (!res.ok) throw new Error(`friendbot ${res.status}`);
  return res.json();
}

// splits: [{destination, amountXlm}] — testnet XLM stands in for the IDR
// shares at a demo rate; the receipt hash rides as memo hash.
export async function anchorAndPay({ source, splits, hashHex }) {
  const account = await server.loadAccount(source.publicKey());
  const builder = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  });
  for (const s of splits) {
    builder.addOperation(StellarSdk.Operation.payment({
      destination: s.destination,
      asset: StellarSdk.Asset.native(),
      amount: s.amountXlm.toFixed(7),
    }));
  }
  const tx = builder
    .addMemo(StellarSdk.Memo.hash(Buffer.from(hashHex, "hex")))
    .setTimeout(120)
    .build();
  tx.sign(source);
  const result = await server.submitTransaction(tx);
  return { hash: result.hash, ledger: result.ledger,
           explorer: `https://stellar.expert/explorer/testnet/tx/${result.hash}` };
}

export async function verifyAnchor(txHash, expectedHashHex) {
  const tx = await server.transactions().transaction(txHash).call();
  const memoHex = Buffer.from(tx.memo, "base64").toString("hex");
  return { memoType: tx.memo_type, memoHex, match: memoHex === expectedHashHex,
           successful: tx.successful };
}
