import { expect, test, describe } from "bun:test";
import { parseDuration } from "./parseDuration";

describe("parseDuration valid", () => {
  test.each([
    ["1h30m", 5400],
    ["45s", 45],
    ["1h30m15s", 5415],
    ["90m", 5400],
    ["1h", 3600],
    ["1h15s", 3615],
    ["05m", 300],
    ["0s", 0],
    ["0h0m0s", 0],
    ["1000000h", 3_600_000_000],
    ["  1h30m  ", 5400],
    ["\t45s\n", 45],
  ])("%j -> %d", (input, expected) => {
    expect(parseDuration(input)).toBe(expected);
  });
});

describe("parseDuration invalid", () => {
  test.each([
    ["", "empty"],
    ["   ", "whitespace only"],
    ["30", "missing unit"],
    ["1d", "unknown unit"],
    ["1H", "uppercase"],
    ["1h1h", "repeated unit"],
    ["30m1h", "wrong order"],
    ["1.5h", "decimal"],
    ["-5s", "negative"],
    ["h", "unit without number"],
    ["1h 30m", "inner whitespace"],
    ["99999999999999999999h", "unsafe integer overflow"],
  ])("%j throws (%s)", (input) => {
    expect(() => parseDuration(input)).toThrow(Error);
    expect(() => parseDuration(input)).toThrow(JSON.stringify(input));
  });
});
