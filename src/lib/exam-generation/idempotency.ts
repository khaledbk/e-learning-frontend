import { idempotencyKey, type IdempotencyKey } from "@e-learning/types";

function fallbackDigest(input: string): string {
  let hash = 0n;
  const modulus = 1n << 256n;

  for (const character of input) {
    hash = (hash * 1099511628211n + BigInt(character.charCodeAt(0))) % modulus;
  }

  return hash.toString(16).padStart(64, "0");
}

async function digestWithWebCrypto(input: string): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle;

  if (!subtle) {
    return null;
  }

  const encodedValue = new TextEncoder().encode(input);
  const digest = await subtle.digest("SHA-256", encodedValue);

  return Array.from(new Uint8Array(digest), (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}

export async function createIdempotencyKey(
  seed: string,
): Promise<IdempotencyKey> {
  const digest = (await digestWithWebCrypto(seed)) ?? fallbackDigest(seed);
  return idempotencyKey(digest);
}
