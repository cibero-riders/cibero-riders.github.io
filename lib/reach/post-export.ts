import sharp from "sharp";
export async function exportPostImage(input: Buffer, mode: string) {
  if (!["contain", "cover", "original"].includes(mode)) throw new Error("Mod invalid.");
  const source = sharp(input, { limitInputPixels: 16_777_216, failOn: "warning", animated: false }).rotate();
  return (mode === "original" ? source : source.resize(1080, 1350, { fit: mode === "cover" ? "cover" : "contain", background: "#ffffff" })).png().toBuffer();
}
