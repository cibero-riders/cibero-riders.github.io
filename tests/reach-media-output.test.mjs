import test from "node:test";
import assert from "node:assert/strict";
import { fetchRunwayImage } from "../lib/reach/media-output.ts";
const good="https://dnznrvs05pmza.cloudfront.net/output.png?token=fictiv";
test("recuperarea folosește exclusiv o gazdă permisă și bytes validați",async()=>{
 let calls=0; const fetcher=async (_url,opts)=>{calls++;assert.equal(opts.redirect,"error");return new Response(new Uint8Array([1,2,3]),{headers:{"content-type":"image/png","content-length":"3"}})};
 const result=await fetchRunwayImage(good,fetcher,async bytes=>bytes.length); assert.equal(result,3); assert.equal(calls,1);
 for(const url of ["http://dnznrvs05pmza.cloudfront.net/a","https://dnznrvs05pmza.cloudfront.net.evil.example/a","https://user@dnznrvs05pmza.cloudfront.net/a","https://127.0.0.1/a","https://dnznrvs05pmza.cloudfront.net:444/a","https://dnznrvs05pmza.cloudfront.net/a#fragment"]) await assert.rejects(fetchRunwayImage(url,fetcher,async()=>0));
 assert.equal(calls,1);
});
test("respinge tipuri, dimensiuni și răspunsuri incomplete",async()=>{
 for(const [type,length] of [["text/html","3"],["image/png",""],["image/png","10485761"],["image/png","9"]]) {
  const f=async()=>new Response(new Uint8Array([1,2,3]),{headers:{"content-type":type,"content-length":length}});
  await assert.rejects(fetchRunwayImage(good,f,async()=>0));
 }
});
