import { expect, test, describe } from "bun:test";
import { maskPhone } from "./maskPhone";

describe("maskPhone valid", () => {
  test("hyphenated, 4-digit middle", () => {
    expect(maskPhone("010-1234-5678")).toBe("010-****-5678");
  });
  test("hyphenated, 3-digit middle", () => {
    expect(maskPhone("011-123-4567")).toBe("011-***-4567");
  });
  test("no hyphens, 11 digits", () => {
    expect(maskPhone("01012345678")).toBe("010****5678");
  });
  test("no hyphens, 10 digits", () => {
    expect(maskPhone("0111234567")).toBe("011***4567");
  });
  test("all valid prefixes", () => {
    for (const p of ["010", "011", "016", "017", "018", "019"]) {
      expect(maskPhone(`${p}-0000-0000`)).toBe(`${p}-****-0000`);
    }
  });
  test("trims surrounding whitespace", () => {
    expect(maskPhone("  010-1234-5678 \n")).toBe("010-****-5678");
    expect(maskPhone("\t01012345678 ")).toBe("010****5678");
  });
});

describe("maskPhone invalid", () => {
  const cases: [string, string][] = [
    ["empty", ""],
    ["whitespace only", "   "],
    ["too few digits (no hyphens)", "010123456"],
    ["too few digits (hyphenated)", "010-12-5678"],
    ["too many digits (no hyphens)", "010123456789"],
    ["too many digits (hyphenated)", "010-12345-5678"],
    ["last group too long", "010-1234-56789"],
    ["last group too short", "010-1234-567"],
    ["letters", "010-abcd-5678"],
    ["letter mixed in digits", "0101234567a"],
    ["wrong prefix 02", "02-123-4567"],
    ["wrong prefix 012", "012-1234-5678"],
    ["wrong prefix 070", "070-1234-5678"],
    ["mixed hyphen use", "010-12345678"],
    ["mixed hyphen use (second)", "0101234-5678"],
    ["dot separators", "010.1234.5678"],
    ["space separators", "010 1234 5678"],
    ["inner whitespace", "010-1234- 5678"],
  ];
  for (const [name, input] of cases) {
    test(name, () => {
      expect(() => maskPhone(input)).toThrow(Error);
    });
  }
});
