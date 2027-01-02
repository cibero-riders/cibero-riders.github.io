import { test } from "node:test";
import assert from "node:assert/strict";
import { validateTopic, topicFromSuggestion } from "../lib/reach/topics.ts";
const valid={title:"Idee editorială",brief:"Un unghi editorial util",state:"saved",topicCategory:"educațional",format:"carousel"};
test("validates and normalizes a saved idea",()=>{assert.equal(validateTopic({...valid,title:"  Idee editorială  "}).title,"Idee editorială");});
test("rejects financial fields, unknown categories and oversized inputs",()=>{for(const item of [{...valid,cost:0},{...valid,topicCategory:"necunoscut"},{...valid,brief:"x".repeat(3001)},{...valid,state:"approved"}])assert.throws(()=>validateTopic(item));});

test("extracts title and editable angle and brief, preserving unfamiliar output",()=>{const parsed=topicFromSuggestion("Titlu: Un drum nou. Unghi: experiența zilnică. Brief: Explică pașii.");assert.equal(parsed.title,"Un drum nou");assert.match(parsed.brief,/Unghi: experiența zilnică/);assert.match(parsed.brief,/Brief: Explică pașii/);assert.equal(topicFromSuggestion("O sugestie liberă").brief,"O sugestie liberă");});
