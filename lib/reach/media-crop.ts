import sharp from "sharp";
export const cropRatios = { "1:1":[1,1], "4:5":[4,5], "9:16":[9,16], "16:9":[16,9] } as const;
export type CropRatio = keyof typeof cropRatios;
/** Deterministic center crop, never stretches or changes the source asset. */
export async function cropStudioImage(input: Buffer, ratio: CropRatio) {
  if (!Buffer.isBuffer(input) || input.length === 0 || input.length > 10 * 1024 * 1024 || !Object.hasOwn(cropRatios, ratio)) throw Error("Export invalid.");
  const image = sharp(input, { limitInputPixels:16_777_216, failOn:"warning", animated:false });
  const meta = await image.metadata();
  if (!meta.width || !meta.height || meta.format !== "png" || (meta.pages ?? 1) !== 1 || meta.width>4096 || meta.height>4096) throw Error("Imagine invalidă.");
  const [rw,rh]=cropRatios[ratio]; const units=Math.floor(Math.min(meta.width/rw,meta.height/rh));
  if(units<1) throw Error("Imagine prea mică.");
  const width=units*rw, height=units*rh, left=Math.floor((meta.width-width)/2), top=Math.floor((meta.height-height)/2);
  const bytes=await image.extract({left,top,width,height}).png().toBuffer();
  if(bytes.length>10*1024*1024) throw Error("Export prea mare.");
  return {bytes,width,height};
}
