import { test } from "node:test";
import assert from "node:assert/strict";
import { platformTextRange } from "../lib/reach/ai-platform-text.ts";
const content="Facebook\n\nTexte:\nMesaj Facebook\n\nConcepte vizuale:\nImagine\n\n---\n\nInstagram\n\nTexte:\nMesaj Instagram";
test("platform text can be identified and edited without changing other sections",()=>{
 const range=platformTextRange(content,"Facebook",["Facebook","Instagram"]);assert.equal(content.slice(range.start,range.end),"Mesaj Facebook");const edited=content.slice(0,range.start)+"Mesaj nou"+content.slice(range.end);assert.match(edited,/Concepte vizuale:\nImagine/);assert.match(edited,/Instagram\n\nTexte:\nMesaj Instagram/);
});
test("legacy and ambiguous formats are not edited automatically",()=>{
 assert.equal(platformTextRange("Draft anterior","Facebook",["Facebook"]),null);
 assert.equal(platformTextRange(content+"\n\n---\n\nAlt text","Facebook",["Facebook","Instagram"]),null);
});

test("CTA headings inside editorial text remain part of the platform caption",()=>{const text="Facebook\n\nTexte:\nSalut\n\nCTA:\nAflă mai multe";const range=platformTextRange(text,"Facebook",["Facebook"],["Texte"]);assert.equal(text.slice(range.start,range.end),"Salut\n\nCTA:\nAflă mai multe");});
