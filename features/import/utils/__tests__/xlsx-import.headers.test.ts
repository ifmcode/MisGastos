import { describe, expect, it } from "@jest/globals";

import {
  buildAllowedHeaders,
  isBlank,
  matchesHeader,
  normalizeHeaderRow,
} from "@/features/import/utils/xlsx-import.headers";

describe("xlsx header helpers", () => {
  it("normalizes cells and drops trailing blanks", () => {
    expect(normalizeHeaderRow([" a ", null, 1, true, "", null])).toEqual([
      "a",
      "",
      "1",
      "true",
    ]);
    expect(normalizeHeaderRow([])).toEqual([]);
  });

  it("compares headers exactly", () => {
    expect(matchesHeader(["a", "b"], ["a", "b"])).toBe(true);
    expect(matchesHeader(["a"], ["a", "b"])).toBe(false);
    expect(matchesHeader(["a"], ["b"])).toBe(false);
  });

  it("builds the base, Notas and Notas+Id variants", () => {
    expect(buildAllowedHeaders(["a"])).toEqual([
      ["a"],
      ["a", "Notas"],
      ["a", "Notas", "Id"],
    ]);
  });

  it("detects blank cells", () => {
    expect(isBlank(null)).toBe(true);
    expect(isBlank("  ")).toBe(true);
    expect(isBlank(0)).toBe(false);
    expect(isBlank(false)).toBe(false);
  });
});
