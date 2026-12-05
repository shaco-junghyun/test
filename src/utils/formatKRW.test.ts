import { expect, test, describe } from "bun:test";
import { formatKRW } from "./formatKRW";

describe("formatKRW", () => {
  test("0 and -0", () => {
    expect(formatKRW(0)).toBe("0원");
    expect(formatKRW(-0)).toBe("0원");
  });

  test("thousands boundaries", () => {
    expect(formatKRW(1)).toBe("1원");
    expect(formatKRW(999)).toBe("999원");
    expect(formatKRW(1000)).toBe("1,000원");
    expect(formatKRW(12345)).toBe("12,345원");
    expect(formatKRW(999999)).toBe("999,999원");
    expect(formatKRW(1000000)).toBe("1,000,000원");
  });

  test("negative values", () => {
    expect(formatKRW(-1)).toBe("-1원");
    expect(formatKRW(-999)).toBe("-999원");
    expect(formatKRW(-1000)).toBe("-1,000원");
    expect(formatKRW(-12345)).toBe("-12,345원");
    expect(formatKRW(-1000000)).toBe("-1,000,000원");
  });

  test("rounds half away from zero", () => {
    expect(formatKRW(1.5)).toBe("2원");
    expect(formatKRW(-1.5)).toBe("-2원");
    expect(formatKRW(2.5)).toBe("3원");
    expect(formatKRW(-2.5)).toBe("-3원");
    expect(formatKRW(1.4)).toBe("1원");
    expect(formatKRW(-1.4)).toBe("-1원");
    expect(formatKRW(0.5)).toBe("1원");
    expect(formatKRW(-0.5)).toBe("-1원");
  });

  test("small negatives round to zero without sign", () => {
    expect(formatKRW(-0.4)).toBe("0원");
    expect(formatKRW(-0.0001)).toBe("0원");
    expect(formatKRW(-Number.MIN_VALUE)).toBe("0원");
  });

  test("MAX_SAFE_INTEGER", () => {
    expect(formatKRW(Number.MAX_SAFE_INTEGER)).toBe("9,007,199,254,740,991원");
    expect(formatKRW(-Number.MAX_SAFE_INTEGER)).toBe("-9,007,199,254,740,991원");
  });

  test("very large numbers do not use exponent notation", () => {
    expect(formatKRW(1e21)).toBe("1,000,000,000,000,000,000,000원");
  });

  test("NaN and Infinity throw RangeError", () => {
    expect(() => formatKRW(NaN)).toThrow(RangeError);
    expect(() => formatKRW(Infinity)).toThrow(RangeError);
    expect(() => formatKRW(-Infinity)).toThrow(RangeError);
  });
});
