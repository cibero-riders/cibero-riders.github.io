import sharp from "sharp";

const dimensions = { "1:1": [256, 256], "4:5": [256, 320], "9:16": [216, 384], "16:9": [384, 216] } as const;
export type SimulatedRatio = keyof typeof dimensions;
/** Test fixtures only, clearly marked; no generated marketing content or external requests. */
export async function makeSimulatedImage(ratio: SimulatedRatio, index: number, reference?: Buffer) {
  if (!Object.hasOwn(dimensions, ratio) || !Number.isInteger(index) || index < 1 || index > 5) throw Error("Imagine simulată invalidă.");
  const [width, height] = dimensions[ratio];
  const colour = ["#301542", "#54306c", "#785a38", "#3b335a", "#614b63"][index - 1];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${colour}"/><text x="50%" y="48%" text-anchor="middle" fill="#ffffff" font-size="21" font-family="sans-serif">SIMULARE</text><text x="50%" y="58%" text-anchor="middle" fill="#f7d996" font-size="15" font-family="sans-serif">Varianta ${index}</text></svg>`;
  if (reference) {
    const verified = await normalizeStudioImage(reference);
    const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect y="${height - 42}" width="100%" height="42" fill="#211633"/><text x="50%" y="${height - 16}" text-anchor="middle" fill="#ffffff" font-size="16" font-family="sans-serif">SIMULARE · ${index}</text></svg>`;
    const bytes = await sharp(verified.bytes).resize(width,height,{fit:"cover"}).composite([{input:Buffer.from(overlay)}]).png().toBuffer();
    return { bytes, width, height };
  }
  return { bytes: await sharp(Buffer.from(svg), { limitInputPixels: 1_000_000 }).png().toBuffer(), width, height };
}
/** Decode and normalize the image; enforce bounded decoded dimensions and content. */
export async function normalizeStudioImage(data: Buffer) {
  if (!Buffer.isBuffer(data) || data.length === 0 || data.length > 10 * 1024 * 1024) throw Error("Dimensiune imagine invalidă.");
  const image = sharp(data, { limitInputPixels: 16_777_216, failOn: "warning", animated: false });
  const meta = await image.metadata();
  if (!meta.width || !meta.height || meta.width > 4096 || meta.height > 4096 || !["png", "jpeg", "webp"].includes(meta.format ?? "") || (meta.pages ?? 1) !== 1) throw Error("Format imagine invalid.");
  const result = await image.rotate().png().toBuffer({ resolveWithObject: true });
  if (result.data.length > 10 * 1024 * 1024) throw Error("Imaginea procesată este prea mare.");
  return { bytes: result.data, width: result.info.width, height: result.info.height };
}
