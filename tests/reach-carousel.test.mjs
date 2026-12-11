import {test} from "node:test";
import assert from "node:assert/strict";
import {storyboard,validateCarousel,checkLockedSlides} from "../lib/reach/carousel.ts";
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const source="Autonomie și dezvoltare. Fiecare experiență ne poate ajuta să învățăm, să alegem mai bine și să construim încredere.";
function make(count=3){let i=0;return {version:1,sourceId:id(100),title:"Idee de test",slides:storyboard(source,count,()=>id(++i))};}
test("storyboard distributes all source words without paid calls",()=>{const doc=make();assert.equal(doc.slides.length,3);assert.equal(doc.slides.map(s=>s.config.text).join(" "),source);assert.deepEqual(validateCarousel(doc),doc)});
test("rejects oversized or invalid storyboards without dropping text",()=>{assert.throws(()=>storyboard("cuvânt ".repeat(900),3,()=>id(1)));assert.throws(()=>storyboard("unu doi",3,()=>id(1)));assert.throws(()=>validateCarousel({...make(),slides:make().slides.slice(0,2)}));const dup=make();dup.slides[1].id=dup.slides[0].id;assert.throws(()=>validateCarousel(dup))});
test("locked slide cannot be changed, removed, or replaced before unlocking",()=>{const old=make();old.slides[1].locked=true;const next=structuredClone(old);next.slides[1].config.text="Schimbat";assert.equal(checkLockedSlides(old,next),false);const deleted=structuredClone(old);deleted.slides.splice(1,1);assert.equal(checkLockedSlides(old,deleted),false);const unlocked=structuredClone(old);unlocked.slides[1].locked=false;assert.equal(checkLockedSlides(old,unlocked),true)});
