import { describe, expect, it } from "@jest/globals";
import { ExportServiceError } from "@/features/export/utils/export.errors";
import {
  formatSpanishLongDate,
  isDateInRange,
  isValidExportDate,
  resolveExportPeriod,
  resolveExportRange,
  toIsoDatePart,
} from "@/features/export/utils/export-range";

function expectCode(run: () => unknown, code: string): void {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(ExportServiceError);
    expect((error as ExportServiceError).code).toBe(code);
    return;
  }
  throw new Error("Expected the call to throw");
}

describe("export-range", () => {
  describe("resolveExportRange", () => {
    it("keeps both valid bounds", () => {
      expect(
        resolveExportRange({ from: "2026-01-01", to: "2026-12-31" }),
      ).toEqual({ from: "2026-01-01", to: "2026-12-31" });
    });

    it("treats null, empty and whitespace bounds as unbounded", () => {
      expect(resolveExportRange({ from: null, to: null })).toEqual({
        from: null,
        to: null,
      });
      expect(resolveExportRange({ from: "  ", to: "" })).toEqual({
        from: null,
        to: null,
      });
    });

    it("accepts one bound at a time", () => {
      expect(resolveExportRange({ from: "2026-03-01", to: null })).toEqual({
        from: "2026-03-01",
        to: null,
      });
      expect(resolveExportRange({ from: null, to: "2026-03-31" })).toEqual({
        from: null,
        to: "2026-03-31",
      });
    });

    it("rejects a malformed or impossible date", () => {
      expectCode(
        () => resolveExportRange({ from: "2026-2-01", to: null }),
        "INVALID_RANGE",
      );
      expectCode(
        () => resolveExportRange({ from: null, to: "2026-02-30" }),
        "INVALID_RANGE",
      );
    });

    it("rejects from greater than to", () => {
      expectCode(
        () => resolveExportRange({ from: "2026-12-31", to: "2026-01-01" }),
        "INVALID_RANGE",
      );
    });
  });

  describe("isValidExportDate", () => {
    it("accepts real calendar days only", () => {
      expect(isValidExportDate("2026-11-01")).toBe(true);
      expect(isValidExportDate("2026-11-01T12:00:00")).toBe(false);
      expect(isValidExportDate("2026-13-01")).toBe(false);
      expect(isValidExportDate("")).toBe(false);
    });
  });

  describe("toIsoDatePart", () => {
    it("drops an ISO time part", () => {
      expect(toIsoDatePart("2026-11-29T12:00:00")).toBe("2026-11-29");
      expect(toIsoDatePart("2026-11-29")).toBe("2026-11-29");
    });
  });

  describe("isDateInRange", () => {
    const bounds = { from: "2026-11-01", to: "2026-11-30" };

    it("includes both bounds", () => {
      expect(isDateInRange("2026-11-01", bounds)).toBe(true);
      expect(isDateInRange("2026-11-30", bounds)).toBe(true);
    });

    it("excludes dates outside the bounds", () => {
      expect(isDateInRange("2026-10-31", bounds)).toBe(false);
      expect(isDateInRange("2026-12-01", bounds)).toBe(false);
    });

    it("compares the calendar day of an ISO datetime", () => {
      expect(isDateInRange("2026-11-30T23:59:59", bounds)).toBe(true);
      expect(isDateInRange("2026-12-01T00:00:00", bounds)).toBe(false);
    });

    it("treats missing bounds as unbounded", () => {
      expect(
        isDateInRange("1999-01-01", { from: null, to: null }),
      ).toBe(true);
      expect(isDateInRange("2026-10-31", { from: null, to: "2026-11-30" })).toBe(
        true,
      );
      expect(isDateInRange("2026-12-31", { from: "2026-11-01", to: null })).toBe(
        true,
      );
    });
  });

  describe("resolveExportPeriod", () => {
    it("prefers the requested bounds", () => {
      expect(
        resolveExportPeriod(
          { from: "2026-01-01", to: "2026-12-31" },
          ["2026-11-01", "2026-11-30"],
        ),
      ).toEqual({ from: "2026-01-01", to: "2026-12-31" });
    });

    it("falls back to the earliest and latest record dates", () => {
      expect(
        resolveExportPeriod({ from: null, to: null }, [
          "2026-11-30",
          "2026-11-01T12:00:00",
          "2026-11-15",
        ]),
      ).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    });

    it("fills only the missing bound", () => {
      expect(
        resolveExportPeriod({ from: "2026-10-01", to: null }, [
          "2026-11-05",
          "2026-11-20",
        ]),
      ).toEqual({ from: "2026-10-01", to: "2026-11-20" });
      expect(
        resolveExportPeriod({ from: null, to: "2026-12-31" }, [
          "2026-11-05",
          "2026-11-20",
        ]),
      ).toEqual({ from: "2026-11-05", to: "2026-12-31" });
    });

    it("ignores malformed record dates", () => {
      expect(
        resolveExportPeriod({ from: null, to: null }, [
          "not-a-date",
          "2026-11-20",
        ]),
      ).toEqual({ from: "2026-11-20", to: "2026-11-20" });
    });

    it("returns empty bounds when there is nothing to resolve", () => {
      expect(resolveExportPeriod({ from: null, to: null }, [])).toEqual({
        from: "",
        to: "",
      });
    });
  });

  describe("formatSpanishLongDate", () => {
    it("formats without a leading zero and with fixed Spanish months", () => {
      expect(formatSpanishLongDate("2026-11-01")).toBe("1 de noviembre de 2026");
      expect(formatSpanishLongDate("2026-01-09")).toBe("9 de enero de 2026");
      expect(formatSpanishLongDate("2026-09-30")).toBe("30 de septiembre de 2026");
    });

    it("accepts an ISO datetime", () => {
      expect(formatSpanishLongDate("2026-11-29T12:00:00")).toBe(
        "29 de noviembre de 2026",
      );
    });

    it("returns an empty string for an invalid date", () => {
      expect(formatSpanishLongDate("")).toBe("");
      expect(formatSpanishLongDate("2026-13-01")).toBe("");
    });
  });
});
