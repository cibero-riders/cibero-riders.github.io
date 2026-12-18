import assert from "node:assert/strict";
import test from "node:test";
import { validateStructured, structuredSchemaFor } from "../lib/reach/ai-live-financial.ts";
const base={audience:"Toate categoriile",objective:"Informare",platforms:["Facebook"],materials:["Texte"]};
test("one platform supports extended editorial storytelling without CTA",()=>{
 const message="O poveste despre autonomie. ".repeat(90); const v={summary:"Rezumat",audience:[],recommendations:[],warnings:[],packages:[{platform:"facebook",sections:[{kind:"text",body:message}],hooks:[],ctas:[]}]};const result=validateStructured(v,base,"ro");assert.equal(result.ok,true);assert.ok(result.value.content.includes(message.trim()));
});
test("selected schema excludes unrequested platforms and materials",()=>{
 const schema=structuredSchemaFor(base);assert.deepEqual(schema.properties.packages.items.properties.platform.enum,["facebook"]);assert.deepEqual(schema.properties.packages.items.properties.sections.items.properties.kind.enum,["text"]);
});
