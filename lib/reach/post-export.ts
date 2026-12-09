import sharp from "sharp";
export async function exportPostImage(input: Buffer, mode: string) {
  if (!["contain", "cover", "original"].includes(mode)) throw new Error("Mod invalid.");
  const source = () => sharp(input, { limitInputPixels: 16_777_216, failOn: "warning", animated: false }).rotate();
  if (mode === "original") return source().png().toBuffer();
  if (mode === "cover") return source().resize(1080, 1350, { fit: "cover" }).png().toBuffer();
  const background = await source().resize(1080, 1350, { fit: "cover" }).blur(30).modulate({ brightness: 0.65 }).png().toBuffer();
  const foreground = await source().resize(1080, 1350, { fit: "inside" }).png().toBuffer();
  return sharp(background).composite([{ input: foreground, gravity: "centre" }]).png().toBuffer();
}
