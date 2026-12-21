import { test } from "node:test";
import assert from "node:assert/strict";
import { FARE_PRESETS, halfFareApplies, dhakaTime, halfAmount, noteCombo, changeDue, formatTaka } from "../fare.js";

test("time boundaries: 05:59 no, 06:00 yes, 23:59 yes, 00:00 no", () => {
  assert.equal(halfFareApplies(5, 59), false);
  assert.equal(halfFareApplies(6, 0), true);
  assert.equal(halfFareApplies(23, 59), true);
  assert.equal(halfFareApplies(0, 0), false);
  assert.equal(halfFareApplies(0, 30), false);
  assert.equal(halfFareApplies(12, 0), true);
});

test("invalid time rejected", () => {
  assert.throws(() => halfFareApplies(24, 0), RangeError);
  assert.throws(() => halfFareApplies(6, 60), RangeError);
});

test("dhakaTime converts UTC to Asia/Dhaka (+06)", () => {
  // 2026-12-20T00:30:00Z is 06:30 in Dhaka.
  assert.deepEqual(dhakaTime(new Date("2026-12-20T00:30:00Z")), { hour: 6, minute: 30 });
  // 2026-12-20T18:00:00Z is 00:00 next day in Dhaka.
  assert.deepEqual(dhakaTime(new Date("2026-12-20T18:00:00Z")), { hour: 0, minute: 0 });
});

test("half amount for every preset, odd fares keep the 50 paisa", () => {
  for (const fare of FARE_PRESETS) assert.equal(halfAmount(fare), fare / 2);
  assert.equal(halfAmount(15), 7.5);
  assert.equal(halfAmount(35), 17.5);
  assert.throws(() => halfAmount(0), RangeError);
});

test("note combo sums exactly to the half amount for every preset", () => {
  for (const fare of FARE_PRESETS) {
    const half = halfAmount(fare);
    const sum = noteCombo(half).reduce((s, c) => s + c.denomination * c.count, 0);
    assert.equal(sum, half, `preset ${fare}`);
  }
  assert.deepEqual(noteCombo(17.5), [
    { denomination: 10, count: 1 }, { denomination: 5, count: 1 },
    { denomination: 2, count: 1 }, { denomination: 0.5, count: 1 },
  ]);
  assert.throws(() => noteCombo(7.25), RangeError);
});

test("change from 50 and 100 taka notes", () => {
  assert.equal(changeDue(50, 17.5), 32.5);
  assert.equal(changeDue(100, 35), 65);
  assert.equal(changeDue(50, 50), 0);
  assert.equal(changeDue(50, 60), null);
});

test("formatTaka", () => {
  assert.equal(formatTaka(20), "Tk 20");
  assert.equal(formatTaka(7.5), "Tk 7.50");
});
