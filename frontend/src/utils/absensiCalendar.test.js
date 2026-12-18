import test from "node:test";
import assert from "node:assert/strict";
import { buatMingguKalender } from "./absensiCalendar.js";

test("calendar weeks align leap-year dates and keep a stable six-row layout", () => {
  const weeks = buatMingguKalender("2024-02");

  assert.equal(weeks.length, 6);
  assert.equal(weeks[0][0], null);
  assert.equal(weeks[0][4], 1);
  assert.equal(weeks[4][4], 29);
  assert.equal(weeks[5][6], null);
});

test("calendar rejects invalid month values", () => {
  assert.deepEqual(buatMingguKalender("2024-13"), []);
});
