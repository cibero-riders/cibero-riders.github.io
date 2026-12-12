import {test} from "node:test";
import assert from "node:assert/strict";
import {platformTextRange,replacePlatformText} from "../lib/reach/ai-platform-text.ts";
const original="Facebook\n\nTexte:\nText Facebook inițial\n\n---\n\nTikTok\n\nTexte:\nText TikTok inițial";
test("replace only the selected platform and preserve every other byte",()=>{const next=replacePlatformText(original,"TikTok",["Facebook","TikTok"],["Texte"],"Text nou țintit");const before=platformTextRange(original,"Facebook",["Facebook","TikTok"],["Texte"]);const after=platformTextRange(next,"Facebook",["Facebook","TikTok"],["Texte"]);assert.equal(original.slice(before.start,before.end),next.slice(after.start,after.end));assert.equal(next,"Facebook\n\nTexte:\nText Facebook inițial\n\n---\n\nTikTok\n\nTexte:\nText nou țintit")});
test("ambiguous and oversized replacement fail without truncation",()=>{assert.throws(()=>replacePlatformText(original,"Instagram",["Facebook","TikTok"],["Texte"],"text"));assert.throws(()=>replacePlatformText(original,"TikTok",["Facebook","TikTok"],["Texte"],"a".repeat(6001)));assert.throws(()=>replacePlatformText(original,"TikTok",["Facebook","TikTok"],["Texte"]," "))});
