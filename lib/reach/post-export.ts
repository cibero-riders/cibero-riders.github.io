import sharp from "sharp";
export async function exportPostImage(input: Buffer, mode: string, format: string = "4:5") {
  if (!["contain", "cover", "original"].includes(mode)) throw new Error("Mod invalid.");
  const sizes: Record<string, [number, number]> = { "4:5": [1080, 1350], "9:16": [1080, 1920], "1:1": [1080, 1080] };
  if (!Object.hasOwn(sizes, format)) throw new Error("Format invalid.");
  const [width, height] = sizes[format];
  const source = () => sharp(input, { limitInputPixels: 16_777_216, failOn: "warning", animated: false }).rotate();
  if (mode === "original") return source().png().toBuffer();
  if (mode === "cover") return source().resize(width, height, { fit: "cover" }).png().toBuffer();
  const background = await source().resize(width, height, { fit: "cover" }).blur(30).modulate({ brightness: 0.65 }).png().toBuffer();
  const foreground = await source().resize(width, height, { fit: "inside" }).png().toBuffer();
  return sharp(background).composite([{ input: foreground, gravity: "centre" }]).png().toBuffer();
}
