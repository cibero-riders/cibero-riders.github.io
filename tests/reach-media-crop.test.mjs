import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {cropStudioImage} from "../lib/reach/media-crop.ts";
test("exportul decupează central la raport exact fără deformare",async()=>{
 for(const [w,h,ratio,expectedW,expectedH] of [[1088,1920,"9:16",1080,1920],[1920,1088,"16:9",1920,1080],[256,320,"4:5",256,320]]) {
  const input=await sharp({create:{width:w,height:h,channels:3,background:"#4d2476"}}).png().toBuffer(); const out=await cropStudioImage(input,ratio); assert.equal(out.width,expectedW); assert.equal(out.height,expectedH); assert.equal((await sharp(out.bytes).metadata()).width,expectedW);
 }
});
test("exportul respinge formatele și imaginile invalide",async()=>{
 await assert.rejects(cropStudioImage(Buffer.from("invalid"),"1:1")); await assert.rejects(cropStudioImage(Buffer.from("x"),"auto"));
});
