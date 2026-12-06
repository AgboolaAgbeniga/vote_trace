/**
 * VoteTrace Nigeria - Phase 8 Browser & Server Pure Cryptographic Integrity Engine.
 *
 * Implements:
 *  - Pure FIPS 180-4 SHA-256 (zero runtime imports; works identically in Browser,
 *    Edge, Next.js Server, and Node 22+ tests).
 *  - RFC 6962 domain-separated binary Merkle trees (0x00 leaf / 0x01 internal node
 *    prefixes preventing second-preimage attacks).
 *  - Deterministic Merkle inclusion proof generation & offline verification.
 *  - Standards-compliant ASN.1 DER RFC 3161 TimeStampReq (SHA-256 OID 2.16.840.1.101.3.4.2.1).
 */

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const HEX_DIGEST_REGEX = /^[0-9a-f]{64}$/i;

export interface MerkleProofStep {
  position: "LEFT" | "RIGHT";
  siblingHash: string;
}

export interface MerkleInclusionProof {
  leafHash: string;
  leafIndex: number;
  totalLeaves: number;
  steps: MerkleProofStep[];
  merkleRoot: string;
}

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256HexFromBytes(input: Uint8Array): string {
  const bitLen = input.length * 8;
  const paddedLen = Math.ceil((input.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(input);
  padded[input.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, "0"))
    .join("");
}

export function sha256HexFromUtf8(text: string): string {
  return sha256HexFromBytes(new TextEncoder().encode(text));
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().toLowerCase();
  if (clean.length % 2 !== 0 || !/^[0-9a-f]+$/.test(clean)) {
    throw new Error("Invalid hexadecimal digest string.");
  }
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/**
 * RFC 6962 domain-separated leaf hash: SHA-256(0x00 || raw_leaf_bytes).
 */
export function hashMerkleLeaf(leafHex: string): string {
  const clean = leafHex.trim().toLowerCase();
  if (!HEX_DIGEST_REGEX.test(clean)) {
    throw new Error("Merkle leaf must be a 64-character SHA-256 hex digest.");
  }
  const raw = hexToBytes(clean);
  const buf = new Uint8Array(1 + raw.length);
  buf[0] = 0x00;
  buf.set(raw, 1);
  return sha256HexFromBytes(buf);
}

/**
 * RFC 6962 domain-separated internal node hash: SHA-256(0x01 || left || right).
 */
export function hashMerkleNode(leftHex: string, rightHex: string): string {
  const left = hexToBytes(leftHex);
  const right = hexToBytes(rightHex);
  const buf = new Uint8Array(1 + left.length + right.length);
  buf[0] = 0x01;
  buf.set(left, 1);
  buf.set(right, 1 + left.length);
  return sha256HexFromBytes(buf);
}

export function computeMerkleRoot(leafHashesHex: readonly string[]): string {
  if (leafHashesHex.length === 0) {
    return sha256HexFromUtf8("VOTETRACE_EMPTY_MERKLE_TREE");
  }

  let level = leafHashesHex.map((h) => hashMerkleLeaf(h));
  while (level.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = i + 1 < level.length ? level[i + 1] : level[i];
      next.push(hashMerkleNode(left, right));
    }
    level = next;
  }
  return level[0];
}

export function buildMerkleInclusionProof(
  leafHashesHex: readonly string[],
  targetLeafHex: string
): MerkleInclusionProof | null {
  const target = targetLeafHex.trim().toLowerCase();
  const normalized = leafHashesHex.map((h) => h.trim().toLowerCase());
  const index = normalized.indexOf(target);
  if (index === -1) return null;

  let level = normalized.map((h) => hashMerkleLeaf(h));
  let idx = index;
  const steps: MerkleProofStep[] = [];

  while (level.length > 1) {
    const isRightNode = idx % 2 === 1;
    const siblingIdx = isRightNode ? idx - 1 : idx + 1;
    const siblingHash =
      siblingIdx < level.length ? level[siblingIdx] : level[idx];

    steps.push({
      position: isRightNode ? "LEFT" : "RIGHT",
      siblingHash,
    });

    const next: string[] = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = i + 1 < level.length ? level[i + 1] : level[i];
      next.push(hashMerkleNode(left, right));
    }
    level = next;
    idx = Math.floor(idx / 2);
  }

  return {
    leafHash: target,
    leafIndex: index,
    totalLeaves: normalized.length,
    steps,
    merkleRoot: level[0],
  };
}

export function verifyMerkleInclusionProof(
  proof: MerkleInclusionProof
): boolean {
  try {
    if (!HEX_DIGEST_REGEX.test(proof.leafHash)) return false;
    if (!HEX_DIGEST_REGEX.test(proof.merkleRoot)) return false;

    let current = hashMerkleLeaf(proof.leafHash);
    for (const step of proof.steps) {
      if (!HEX_DIGEST_REGEX.test(step.siblingHash)) return false;
      current =
        step.position === "LEFT"
          ? hashMerkleNode(step.siblingHash, current)
          : hashMerkleNode(current, step.siblingHash);
    }
    return current.toLowerCase() === proof.merkleRoot.trim().toLowerCase();
  } catch {
    return false;
  }
}

/**
 * Encodes a standards-compliant ASN.1 DER RFC 3161 TimeStampReq v1 for a 32-byte
 * SHA-256 Merkle root (OID 2.16.840.1.101.3.4.2.1, certReq = TRUE).
 */
export function buildRfc3161TimeStampReqDer(merkleRootHex: string): Uint8Array {
  const clean = merkleRootHex.trim().toLowerCase();
  if (!HEX_DIGEST_REGEX.test(clean)) {
    throw new Error("RFC 3161 requires a 64-character SHA-256 Merkle root.");
  }
  const digest = hexToBytes(clean);
  const prefix = new Uint8Array([
    0x30, 0x39, // SEQUENCE (57 bytes)
    0x02, 0x01, 0x01, // INTEGER 1 (v1)
    0x30, 0x31, // MessageImprint SEQUENCE (49 bytes)
    0x30, 0x0d, // AlgorithmIdentifier SEQUENCE (13 bytes)
    0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01, // SHA-256 OID
    0x05, 0x00, // NULL
    0x04, 0x20, // OCTET STRING (32 bytes)
  ]);
  const suffix = new Uint8Array([
    0x01, 0x01, 0xff, // BOOLEAN TRUE (certReq)
  ]);

  const der = new Uint8Array(prefix.length + digest.length + suffix.length);
  der.set(prefix, 0);
  der.set(digest, prefix.length);
  der.set(suffix, prefix.length + digest.length);
  return der;
}
