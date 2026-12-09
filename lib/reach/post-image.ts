import sharp from "sharp";
export async function normalizeStudioImage(data: Buffer) {
  if (!Buffer.isBuffer(data) || data.length === 0 || data.length > 10 * 1024 * 1024) throw Error("Dimensiune imagine invalidă.");
  const png = data.length >= 8 && data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpeg = data.length >= 3 && data[0] === 255 && data[1] === 216 && data[2] === 255;
  const webp = data.length >= 12 && data.toString("ascii",0,4) === "RIFF" && data.toString("ascii",8,12) === "WEBP";
  if (!png && !jpeg && !webp) throw Error("Format imagine invalid.");
  const image = sharp(data, { limitInputPixels: 16_777_216, failOn: "warning", animated: false });
  const meta = await image.metadata();
  if (!meta.width || !meta.height || meta.width > 4096 || meta.height > 4096 || !["png", "jpeg", "webp"].includes(meta.format ?? "") || (meta.pages ?? 1) !== 1) throw Error("Format imagine invalid.");
  const result = await image.rotate().png().toBuffer({ resolveWithObject: true });
  if (result.data.length > 10 * 1024 * 1024) throw Error("Imaginea procesată este prea mare.");
  return { bytes: result.data, width: result.info.width, height: result.info.height };
}
