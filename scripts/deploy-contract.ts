#!/usr/bin/env ts-node
/**
 * scripts/deploy-contract.ts
 *
 * Deploys the Vaultgift escrow WASM to Stellar Soroban.
 *
 * Usage:
 *   STELLAR_NETWORK=testnet npm run contract:deploy
 *
 * Prerequisites:
 *   - STELLAR_PLATFORM_SECRET_KEY set in environment
 *   - WASM built: npm run contract:build
 */

import fs from "fs";
import path from "path";
import {
  Keypair,
  Networks,
  SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  Operation,
  xdr,
} from "@stellar/stellar-sdk";

const NETWORK = (process.env.STELLAR_NETWORK ?? "testnet") as "testnet" | "mainnet";
const RPC_URL =
  process.env.STELLAR_RPC_URL ??
  (NETWORK === "mainnet"
    ? "https://soroban.stellar.org"
    : "https://soroban-testnet.stellar.org");
const NETWORK_PASSPHRASE = NETWORK === "mainnet" ? Networks.PUBLIC : Networks.TESTNET;

const WASM_PATH = path.join(
  __dirname,
  "..",
  "contracts",
  "escrow",
  "target",
  "wasm32-unknown-unknown",
  "release",
  "vaultgift_escrow.wasm"
);

async function poll(
  server: SorobanRpc.Server,
  hash: string
): Promise<SorobanRpc.Api.GetTransactionResponse> {
  for (let i = 0; i < 30; i++) {
    const res = await server.getTransaction(hash);
    if (res.status !== SorobanRpc.Api.GetTransactionStatus.NOT_FOUND) return res;
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error("Transaction not confirmed after 60s");
}

async function main() {
  const secret = process.env.STELLAR_PLATFORM_SECRET_KEY;
  if (!secret) throw new Error("STELLAR_PLATFORM_SECRET_KEY is required");

  if (!fs.existsSync(WASM_PATH)) {
    throw new Error(`WASM not found at ${WASM_PATH}. Run: npm run contract:build`);
  }

  const keypair = Keypair.fromSecret(secret);
  const server = new SorobanRpc.Server(RPC_URL, { allowHttp: NETWORK !== "mainnet" });
  const account = await server.getAccount(keypair.publicKey());

  console.log(`Deploying to ${NETWORK} from ${keypair.publicKey()}`);

  // ── Step 1: Upload WASM ────────────────────────────────────────────────────
  const wasm = fs.readFileSync(WASM_PATH);
  const uploadTx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(Operation.uploadContractWasm({ wasm }))
    .setTimeout(30)
    .build();

  const preparedUpload = await server.prepareTransaction(uploadTx);
  preparedUpload.sign(keypair);
  const uploadResult = await server.sendTransaction(preparedUpload);
  if (uploadResult.status === "ERROR") throw new Error(`Upload failed: ${JSON.stringify(uploadResult.errorResult)}`);

  const uploadConfirm = await poll(server, uploadResult.hash);
  if (uploadConfirm.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error("WASM upload transaction failed");
  }

  // Extract wasmHash from result
  const wasmHashVal = (uploadConfirm as SorobanRpc.Api.GetSuccessfulTransactionResponse)
    .returnValue;
  const wasmHash = wasmHashVal?.bytes()?.toString("hex");
  console.log(`WASM uploaded. Hash: ${wasmHash}`);

  // ── Step 2: Create contract instance ──────────────────────────────────────
  const freshAccount = await server.getAccount(keypair.publicKey());
  const createTx = new TransactionBuilder(freshAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.createCustomContract({
        address: new xdr.ScAddress({
          type: xdr.ScAddressType.scAddressTypeAccount(),
          accountId: keypair.xdrAccountId(),
        }),
        wasmHash: Buffer.from(wasmHash!, "hex"),
      })
    )
    .setTimeout(30)
    .build();

  const preparedCreate = await server.prepareTransaction(createTx);
  preparedCreate.sign(keypair);
  const createResult = await server.sendTransaction(preparedCreate);
  if (createResult.status === "ERROR") throw new Error(`Create failed: ${JSON.stringify(createResult.errorResult)}`);

  const createConfirm = await poll(server, createResult.hash);
  if (createConfirm.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error("Contract creation transaction failed");
  }

  const contractIdVal = (createConfirm as SorobanRpc.Api.GetSuccessfulTransactionResponse)
    .returnValue;
  const contractId = contractIdVal?.address()?.contractId()?.toString("hex");

  console.log(`\n✅ Contract deployed!`);
  console.log(`   Contract ID: ${contractId}`);
  console.log(`\nAdd to .env.local:`);
  console.log(`   NEXT_PUBLIC_ESCROW_CONTRACT_ID=${contractId}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
