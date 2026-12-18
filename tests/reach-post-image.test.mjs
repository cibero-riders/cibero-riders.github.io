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


test("încadrarea păstrează imaginea, decupează doar la cerere și permite proporțiile originale",async()=>{
 const {exportPostImage}=await import("../lib/reach/post-export.ts");
 const source=await sharp({create:{width:200,height:100,channels:3,background:"#ff0000"}}).png().toBuffer();
 const contained=await exportPostImage(source,"contain"), covered=await exportPostImage(source,"cover"), original=await exportPostImage(source,"original");
 const m=await sharp(contained).metadata(); assert.equal(m.width,1080); assert.equal(m.height,1350);
 const pixel=async (buf,x,y)=>{const {data}=await sharp(buf).extract({left:x,top:y,width:1,height:1}).removeAlpha().raw().toBuffer({resolveWithObject:true});return [...data]};
 assert.notDeepEqual(await pixel(contained,0,0),[255,255,255]); assert.deepEqual(await pixel(contained,0,675),[255,0,0]);
 assert.deepEqual(await pixel(covered,0,0),[255,0,0]); const o=await sharp(original).metadata();assert.equal(o.width,200);assert.equal(o.height,100);
 for (const [format,width,height] of [["4:5",1080,1350],["9:16",1080,1920],["1:1",1080,1080]]) { for (const mode of ["contain","cover"]) {const m=await sharp(await exportPostImage(source,mode,format)).metadata();assert.equal(m.width,width);assert.equal(m.height,height);} }
 await assert.rejects(exportPostImage(source,"contain","invalid"));
 await assert.rejects(exportPostImage(source,"invalid"));
});
