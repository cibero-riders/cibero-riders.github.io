import {test} from "node:test";
import assert from "node:assert/strict";
import {editorialLengths,canRequestLength} from "../lib/reach/creative-flow.ts";
test("only lengths supported by existing storage can be requested",()=>{for(const length of editorialLengths.slice(0,4)) assert.equal(canRequestLength(length),true);for(const length of editorialLengths.slice(4)) assert.equal(canRequestLength(length),false);assert.equal(canRequestLength("invalid"),false)});
