import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateBmi,
  calculateEmi,
  calculateMifflinStJeorBmr,
  calculateRequiredSip,
  calculateSipFutureValue,
} from "../src/lib/calculations.mjs";

const approximatelyEqual = (actual, expected, tolerance = 0.01) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`,
  );
};

test("calculates adult BMI from metric inputs", () => {
  approximatelyEqual(calculateBmi(70, 170), 24.22145, 0.00001);
});

test("calculates Mifflin-St Jeor BMR", () => {
  approximatelyEqual(calculateMifflinStJeorBmr(70, 170, 30, "male"), 1617.5);
  approximatelyEqual(calculateMifflinStJeorBmr(60, 165, 30, "female"), 1320.25);
});

test("calculates reducing-balance EMI and handles zero interest", () => {
  approximatelyEqual(calculateEmi(1_000_000, 9, 120), 12667.58);
  approximatelyEqual(calculateEmi(1_000, 0, 10), 100);
  assert.equal(calculateEmi(1_000, -1, 10), 0);
});

test("calculates SIP future value and handles zero return", () => {
  approximatelyEqual(
    calculateSipFutureValue(10_000, 12, 120),
    2_323_390.76,
  );
  approximatelyEqual(calculateSipFutureValue(10_000, 0, 120), 1_200_000);
});

test("required SIP reverses the future-value calculation", () => {
  const required = calculateRequiredSip(2_323_390.76, 12, 120);
  approximatelyEqual(required, 10_000, 0.01);
});
