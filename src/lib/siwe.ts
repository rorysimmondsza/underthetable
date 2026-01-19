import { SiweMessage } from "siwe";

export function createSiweMessage(address: string, chainId: number, nonce: string): SiweMessage {
  const domain = typeof window !== "undefined" ? window.location.host : "localhost:3000";
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  return new SiweMessage({
    domain,
    address,
    statement: "Sign in to Silhouette Exchange to manage your shielded USDC transfers.",
    uri: origin,
    version: "1",
    chainId,
    nonce,
    issuedAt: new Date().toISOString(),
    expirationTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
  });
}

export function generateNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
