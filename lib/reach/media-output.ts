/** Strictly bounded retrieval for an explicitly allowlisted Runway output host.
 * This function is not connected to the live endpoint. Never log the signed URL.
 */
export async function fetchRunwayImage<T>(raw: string, fetcher: typeof fetch, normalize: (bytes: Uint8Array) => Promise<T>): Promise<T> {
  if (typeof raw !== "string" || raw.length > 4096) throw Error("Adresă rezultat invalidă.");
  let url: URL;
  try { url = new URL(raw); } catch { throw Error("Adresă rezultat invalidă."); }
  if (url.protocol !== "https:" || url.hostname !== "dnznrvs05pmza.cloudfront.net" || url.port || url.username || url.password || url.hash) throw Error("Gazdă rezultat nepermisă.");
  const response = await fetcher(url.toString(), { redirect: "error", signal: AbortSignal.timeout(30000) });
  if (!response.ok || !["image/png","image/jpeg","image/webp"].includes((response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase())) throw Error("Rezultat imagine invalid.");
  const rawLength = response.headers.get("content-length");
  if (!rawLength || !/^\d+$/.test(rawLength)) throw Error("Dimensiune rezultat necunoscută.");
  const length = Number(rawLength), limit = 10 * 1024 * 1024;
  if (!Number.isSafeInteger(length) || length < 1 || length > limit || !response.body) throw Error("Dimensiune rezultat invalidă.");
  const reader = response.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  try {
    while (true) { const result = await reader.read(); if (result.done) break; size += result.value.byteLength; if (size > limit || size > length) { await reader.cancel(); throw Error("Rezultat prea mare."); } chunks.push(result.value); }
  } finally { reader.releaseLock(); }
  if (size !== length) throw Error("Rezultat incomplet.");
  const bytes = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return normalize(bytes);
}
