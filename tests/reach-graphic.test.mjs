import {test} from "node:test";
import assert from "node:assert/strict";
import {defaultGraphic,graphicLinksValid,graphicSizes,validateGraphic,wrapGraphicText} from "../lib/reach/graphic.ts";
test("formatele, textul și legăturile sunt validate fără modificarea datelor",()=>{
 assert.deepEqual(graphicSizes["9:16"],[1080,1920]);assert.deepEqual(validateGraphic({...defaultGraphic,text:"Alege ritmul. cibero.delivery/"}).text,"Alege ritmul. cibero.delivery/");
 assert.equal(graphicLinksValid("cibero.delivery/inregistrare"),false);assert.equal(graphicLinksValid("https://example.com/"),false);assert.equal(graphicLinksValid("https://cibero.delivery/"),true);
 assert.throws(()=>validateGraphic({...defaultGraphic,text:"cibero.delivery/inregistrare"}));assert.throws(()=>validateGraphic({...defaultGraphic,logoOpacity:101}));assert.throws(()=>validateGraphic({...defaultGraphic,format:"invalid"}));
});
test("încadrarea textului păstrează cuvintele și segmentele lungi",()=>{
 const lines=wrapGraphicText("Autonomie și responsabilitate\nșirfoartelung",8,s=>Array.from(s).length);assert.deepEqual(lines,["Autonomi","e și","responsa","bilitate","șirfoart","elung"]);assert.throws(()=>wrapGraphicText("abc",0,s=>s.length));
});
