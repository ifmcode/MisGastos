import { describe, expect, it } from "@jest/globals";

import type { SheetRow } from "@/features/import/utils/xlsx-import.workbook";
import { parseSettingsSheet } from "@/features/import/utils/xlsx-import.settings";

function settings(entries: Array<[string, string]>): SheetRow[] {
  return entries.map(([key, value], index) => ({
    row: index + 2,
    cells: [key, value],
  }));
}

describe("xlsx Ajustes sheet", () => {
  it("reads every documented key and ignores unknown ones", () => {
    const parsed = parseSettingsSheet(
      settings([
        ["formatVersion", "1"],
        ["exportedAt", "2026-12-02T13:51:54Z"],
        ["appVersion", "1.0.0"],
        ["preferredCurrency", "USD"],
        ["language", "en"],
        ["theme", "dark"],
        ["includeInTotalDefault", "false"],
        ["unknown", "ignored"],
        ["", "ignored"],
      ]),
    );

    expect(parsed).toEqual({
      formatVersion: 1,
      exportedAt: "2026-12-02T13:51:54Z",
      appVersion: "1.0.0",
      preferredCurrency: "USD",
      language: "en",
      theme: "dark",
      includeInTotalDefault: false,
    });
  });

  it("returns only the version when optional keys are absent", () => {
    expect(parseSettingsSheet(settings([["formatVersion", "0"]]))).toEqual({
      formatVersion: 0,
    });
  });

  it("rejects a missing, malformed or newer version", () => {
    expect(() => parseSettingsSheet(settings([]))).toThrow(
      expect.objectContaining({ code: "INVALID_FORMAT_VERSION" }),
    );
    expect(() =>
      parseSettingsSheet(settings([["formatVersion", "uno"]])),
    ).toThrow(expect.objectContaining({ code: "INVALID_FORMAT_VERSION" }));
    expect(() =>
      parseSettingsSheet(settings([["formatVersion", "99999999999999999999"]])),
    ).toThrow(expect.objectContaining({ code: "INVALID_FORMAT_VERSION" }));
    expect(() =>
      parseSettingsSheet(settings([["formatVersion", "2"]])),
    ).toThrow(expect.objectContaining({ code: "UNSUPPORTED_VERSION" }));
  });

  it("rejects malformed optional values", () => {
    const invalid: Array<[string, string]> = [
      ["preferredCurrency", "XXX"],
      ["language", "fr"],
      ["theme", "blue"],
      ["includeInTotalDefault", "quizá"],
    ];

    for (const [key, value] of invalid) {
      expect(() =>
        parseSettingsSheet(
          settings([
            ["formatVersion", "1"],
            [key, value],
          ]),
        ),
      ).toThrow(expect.objectContaining({ code: "INVALID_SETTINGS" }));
    }
  });
});
