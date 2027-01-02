import assert from "node:assert/strict";
import test from "node:test";
import { financialBlockMessage, reservationErrorMessage } from "../lib/reach/financial-status.ts";

test("financial circuit reasons are specific and fail closed", () => {
  assert.equal(financialBlockMessage("ready"), null);
  assert.match(financialBlockMessage("unknown_cost"), /cost necunoscut/i);
  assert.match(financialBlockMessage("in_progress"), /rezervare/i);
  assert.match(financialBlockMessage("budget_exhausted"), /plafon/i);
  assert.match(financialBlockMessage("daily_limit"), /zilnică/i);
  assert.match(financialBlockMessage(undefined), /nu poate fi verificată/i);
  assert.match(reservationErrorMessage("P7502"), /cost necunoscut/i);
});
