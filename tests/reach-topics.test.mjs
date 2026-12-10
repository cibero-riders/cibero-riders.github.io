import { test } from "node:test";
import assert from "node:assert/strict";
import { validateTopic } from "../lib/reach/topics.ts";
const valid={title:"Idee editorială",brief:"Un unghi editorial util",state:"saved",topicCategory:"educațional",format:"carousel"};
test("validates and normalizes a saved idea",()=>{assert.equal(validateTopic({...valid,title:"  Idee editorială  "}).title,"Idee editorială");});
test("rejects financial fields, unknown categories and oversized inputs",()=>{for(const item of [{...valid,cost:0},{...valid,topicCategory:"necunoscut"},{...valid,brief:"x".repeat(3001)},{...valid,state:"approved"}])assert.throws(()=>validateTopic(item));});
