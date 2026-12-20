export const MAX_LOCAL_ARTIFACT_BYTES = 65536;
export const MAX_ONCHAIN_ARTIFACT_BYTES = 4096;

/** Preserve the exact UTF-8 bytes, including a BOM or CRLF line endings. */
export function decodePublicArtifact(bytes: Uint8Array): string {
  if (!bytes.byteLength || bytes.byteLength > MAX_LOCAL_ARTIFACT_BYTES)
    throw Error("Choose a nonempty UTF-8 text file of at most 64 KiB.");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes,
    );
  } catch {
    throw Error(
      "Only valid UTF-8 text artifacts are supported. Binary files cannot be imported.",
    );
  }
  const encoded = new TextEncoder().encode(text);
  if (encoded.length !== bytes.length || encoded.some((b, i) => b !== bytes[i]))
    throw Error("Unable to preserve the exact artifact bytes.");
  return text;
}
