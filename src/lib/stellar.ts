// src/lib/stellar.ts — Stellar SDK helpers for Vaultgift

import {
  Contract,
  Keypair,
  Networks,
  SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  Address,
  xdr,
} from "@stellar/stellar-sdk";

export const NETWORK =
  (process.env.NEXT_PUBLIC_STELLAR_NETWORK as "testnet" | "mainnet") ?? "testnet";

export const NETWORK_PASSPHRASE =
  NETWORK === "mainnet" ? Networks.PUBLIC : Networks.TESTNET;

export const HORIZON_URL =
  process.env.STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";

export const RPC_URL =
  process.env.STELLAR_RPC_URL ?? "https://soroban-testnet.stellar.org";

export const USDC_ISSUER =
  process.env.NEXT_PUBLIC_USDC_ISSUER ??
  "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

export const ESCROW_CONTRACT_ID =
  process.env.NEXT_PUBLIC_ESCROW_CONTRACT_ID ?? "";

/** Returns a server-side Soroban RPC client. */
export function getRpcServer(): SorobanRpc.Server {
  return new SorobanRpc.Server(RPC_URL, { allowHttp: NETWORK !== "mainnet" });
}

/** Returns the platform keypair (server-side only). */
export function getPlatformKeypair(): Keypair {
  const secret = process.env.STELLAR_PLATFORM_SECRET_KEY;
  if (!secret) throw new Error("STELLAR_PLATFORM_SECRET_KEY is not set");
  return Keypair.fromSecret(secret);
}

/**
 * Build and submit a Soroban contract invocation.
 * Returns the transaction hash on success.
 */
export async function invokeContract(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  signerKeypair: Keypair
): Promise<string> {
  const server = getRpcServer();
  const account = await server.getAccount(signerKeypair.publicKey());

  const contract = new Contract(contractId);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const prepared = await server.prepareTransaction(tx);
  prepared.sign(signerKeypair);

  const result = await server.sendTransaction(prepared);
  if (result.status === "ERROR") {
    throw new Error(`Soroban tx error: ${JSON.stringify(result.errorResult)}`);
  }

  // Poll for confirmation
  let response = await server.getTransaction(result.hash);
  let attempts = 0;
  while (response.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND && attempts < 20) {
    await new Promise((r) => setTimeout(r, 1500));
    response = await server.getTransaction(result.hash);
    attempts++;
  }

  if (response.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`Transaction failed: ${response.status}`);
  }

  return result.hash;
}

/** Convert a Stellar address string to ScVal. */
export function addressToScVal(address: string): xdr.ScVal {
  return new Address(address).toScVal();
}

/** Convert a bigint amount to ScVal i128. */
export function amountToScVal(amount: bigint): xdr.ScVal {
  return nativeToScVal(amount, { type: "i128" });
}

/** Convert a u64 timestamp to ScVal. */
export function timestampToScVal(ts: number): xdr.ScVal {
  return nativeToScVal(BigInt(ts), { type: "u64" });
}
