import { expect, test, describe } from "bun:test";
import { chunk } from "./chunk";

describe("chunk", () => {
  test("empty array returns []", () => {
    expect(chunk([], 3)).toEqual([]);
  });

  test("size 1", () => {
    expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
  });

  test("size equal to length", () => {
    expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]]);
  });

  test("size greater than length", () => {
    expect(chunk([1, 2, 3], 10)).toEqual([[1, 2, 3]]);
  });

  test("exact multiple", () => {
    expect(chunk([1, 2, 3, 4], 2)).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  test("non-multiple leaves a shorter last group", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  test.each([0, -1, 1.5, NaN, Infinity, -Infinity])(
    "invalid size %p throws RangeError",
    (size) => {
      expect(() => chunk([1, 2, 3], size)).toThrow(RangeError);
    },
  );

  test("invalid size throws even for empty array", () => {
    expect(() => chunk([], 0)).toThrow(RangeError);
  });

  test("does not mutate input and returns new arrays", () => {
    const input = [1, 2, 3, 4];
    const copy = [...input];
    const result = chunk(input, 2);
    expect(input).toEqual(copy);
    result[0]!.push(99);
    expect(input).toEqual(copy);
  });

  test("works with non-number element types", () => {
    expect(chunk(["a", "b", "c"], 2)).toEqual([["a", "b"], ["c"]]);
    const a = { id: 1 };
    const b = { id: 2 };
    const r = chunk([a, b], 1);
    expect(r[0]![0]).toBe(a);
    expect(r[1]![0]).toBe(b);
  });
});
