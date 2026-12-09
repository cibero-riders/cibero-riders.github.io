import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { normalizeStudioImage } from "../lib/reach/post-image.ts";

test("normalizes a valid image to PNG without changing its dimensions",async()=>{
 const input=await sharp({create:{width:40,height:50,channels:3,background:"#452073"}}).jpeg().toBuffer();
 const result=await normalizeStudioImage(input); assert.equal(result.width,40); assert.equal(result.height,50); assert.equal((await sharp(result.bytes).metadata()).format,"png");
});
test("rejects SVG and invalid files before decoding",async()=>{
 await assert.rejects(normalizeStudioImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')));
 await assert.rejects(normalizeStudioImage(Buffer.from('not an image')));
});
