import test from "node:test";
import assert from "node:assert/strict";
import { creativePresets, planCreative, recommendCreativeStyle } from "../lib/reach/creative-intelligence.ts";
const base={style:"auto",variation:"composition",audience:"Curieri independenți — PFA",objective:"Informare",ratio:"4:5",count:3,concept:"Curier în oraș",operator:"",approvedContext:"",editInstruction:""};
test("cinci preseturi explicite și recomandări deterministe",()=>{
 assert.equal(Object.keys(creativePresets).length,5);
 assert.equal(recommendCreativeStyle(base.audience,base.objective,base.ratio),"cibero_authentic");
 assert.equal(recommendCreativeStyle("Administratori de sub-flote","Atragere parteneri noi","1:1"),"cibero_premium");
 assert.deepEqual(planCreative(base),planCreative(base));
 for (const style of Object.keys(creativePresets)) assert.equal(planCreative({...base,style}).selection,style);
});
test("variantele, stilurile mixte și personalizarea sunt explicite",()=>{
 for(const variation of ["composition","concept","style"]) {const result=planCreative({...base,variation,count:5}); assert.equal(new Set(result.variants.map(x=>x.prompt)).size,5); if(variation==="style") assert.equal(new Set(result.variants.map(x=>x.preset)).size,5);}
 assert.equal(planCreative({...base,style:"custom",operator:"Tușă grafică"}).selection,"custom");
 assert.throws(()=>planCreative({...base,style:"custom"}));
});
test("limite, configurații necunoscute și siguranță",()=>{
 for(const values of [{count:1},{count:6},{ratio:"auto"},{style:"alt"},{variation:"alt"},{concept:"x".repeat(1001)},{audience:"necunoscut"},{extra:true}]) assert.throws(()=>planCreative({...base,...values}));
 const result=planCreative({...base,editInstruction:"Schimbă vremea"});
 assert.match(result.variants[0].prompt,/Preserve the subject/);
 assert.match(result.variants[0].prompt,/Do not generate any logo/);
});
