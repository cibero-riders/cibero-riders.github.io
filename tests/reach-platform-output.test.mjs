import {test} from "node:test";
import assert from "node:assert/strict";
import {validateStructured} from "../lib/reach/ai-live-financial.ts";
const selection={audience:"Toate categoriile",objective:"Informare",platforms:["Facebook","TikTok"],materials:["Texte"]};
const plan=[{platform:"Facebook",length:"Long-form: 400–800",vibe:"Auto",customVibe:"",instructions:""},{platform:"TikTok",length:"Micro: 10–40",vibe:"Auto",customVibe:"",instructions:""}];
const result=(fb,tt)=>({summary:"Rezumat",audience:[],recommendations:[],warnings:[],packages:[{platform:"facebook",sections:[{kind:"text",body:"cuvânt ".repeat(fb).trim()}],hooks:[],ctas:[]},{platform:"tiktok",sections:[{kind:"text",body:"cuvânt ".repeat(tt).trim()}],hooks:[],ctas:[]}]});
test("provider output must respect each requested word range",()=>{assert.equal(validateStructured(result(400,10),selection,"ro",undefined,plan).ok,true);assert.equal(validateStructured(result(400,41),selection,"ro",undefined,plan).ok,false);assert.equal(validateStructured(result(399,10),selection,"ro",undefined,plan).ok,false)});
