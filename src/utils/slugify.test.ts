import { expect, test, describe } from "bun:test";
import { slugify } from "./slugify";

describe("slugify", () => {
  test("empty string", () => {
    expect(slugify("")).toBe("");
  });

  test("whitespace only", () => {
    expect(slugify("   \t\n ")).toBe("");
  });

  test("symbols only", () => {
    expect(slugify("---")).toBe("");
    expect(slugify("!@#$%^&*()")).toBe("");
  });

  test("leading and trailing separators are trimmed", () => {
    expect(slugify("  안녕 하세요!! ")).toBe("안녕-하세요");
    expect(slugify("--hello--")).toBe("hello");
  });

  test("consecutive separators collapse into one", () => {
    expect(slugify("a   b___c!!!d")).toBe("a-b-c-d");
  });

  test("mixed Korean, English and digits", () => {
    expect(slugify("Next.js 15 출시")).toBe("next-js-15-출시");
  });

  test("uppercase is lowercased", () => {
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("ABC")).toBe("abc");
  });

  test("already-a-slug input stays unchanged", () => {
    expect(slugify("hello-world-2")).toBe("hello-world-2");
    expect(slugify("안녕-하세요")).toBe("안녕-하세요");
  });

  test("decomposed (NFD) Hangul gives the same slug as NFC", () => {
    const nfc = "안녕 하세요";
    const nfd = nfc.normalize("NFD");
    expect(nfd).not.toBe(nfc);
    expect(slugify(nfd)).toBe(slugify(nfc));
    expect(slugify(nfd)).toBe("안녕-하세요");
  });
});
