import { describe, expect, it } from "@jest/globals";

import { EXPORT_MOVEMENT_HEADERS } from "../../constants/export-layout";
import type { ExportWorkbook } from "../../types/export.types";
import {
  buildExportHtml,
  escapeExportHtml,
  formatExportCell,
} from "../export-html";

function makeWorkbook(): ExportWorkbook {
  return {
    fileName: "misgastos-ana-todas-completo.xlsx",
    rowCount: 1,
    sheets: [
      {
        name: "Gastos",
        rows: [
          [
            "Lista de gastos para el período entre 1 de noviembre de 2026 y 30 de noviembre de 2026",
          ],
          [...EXPORT_MOVEMENT_HEADERS],
          [
            "2026-11-05",
            'Café "Central" & <bar>',
            "Efectivo",
            3.5,
            "EUR",
            3.5,
            "EUR",
            "",
            "",
            "",
            "Desayuno\ncon Ana",
            "nota",
            "tx-1",
          ],
        ],
      },
      {
        name: "Carteras",
        rows: [
          ["name", "type", "includeInTotal"],
          ["Efectivo", "cash", true],
        ],
      },
    ],
  };
}

describe("escapeExportHtml", () => {
  it("escapes the markup characters", () => {
    expect(escapeExportHtml(`&<>"'`)).toBe(
      "&amp;&lt;&gt;&quot;&#39;",
    );
  });

  it("turns every line break into a <br>", () => {
    expect(escapeExportHtml("uno\r\ndos\ntres\rcuatro")).toBe(
      "uno<br>dos<br>tres<br>cuatro",
    );
  });

  it("keeps plain text untouched", () => {
    expect(escapeExportHtml("Café 3,50 €")).toBe("Café 3,50 €");
  });
});

describe("formatExportCell", () => {
  it("renders an empty string for a null cell", () => {
    expect(formatExportCell(null)).toBe("");
  });

  it("renders numbers and strings", () => {
    expect(formatExportCell(12.5)).toBe("12.5");
    expect(formatExportCell("ana & luis")).toBe("ana &amp; luis");
  });

  it("falls back to true/false when no labels are given", () => {
    expect(formatExportCell(true)).toBe("true");
    expect(formatExportCell(false)).toBe("false");
  });

  it("uses the translated boolean labels", () => {
    const labels = { trueLabel: "Sí", falseLabel: "No" };

    expect(formatExportCell(true, labels)).toBe("Sí");
    expect(formatExportCell(false, labels)).toBe("No");
  });
});

describe("buildExportHtml", () => {
  it("wraps every sheet in its own section with a repeating head", () => {
    const html = buildExportHtml(makeWorkbook());

    expect(html.match(/<section class="sheet">/g)).toHaveLength(2);
    expect(html).toContain("<h1>Gastos</h1>");
    expect(html).toContain("<h1>Carteras</h1>");
    expect(html.match(/<thead>/g)).toHaveLength(2);
    expect(html.match(/<th scope="col">/g)).toHaveLength(
      EXPORT_MOVEMENT_HEADERS.length + 3,
    );
  });

  it("prints the period title only on the data sheets", () => {
    const html = buildExportHtml(makeWorkbook());

    expect(html.match(/class="period"/g)).toHaveLength(1);
    expect(html).toContain(
      "Lista de gastos para el período entre 1 de noviembre de 2026 y 30 de noviembre de 2026",
    );
  });

  it("escapes cell content and keeps the line breaks", () => {
    const html = buildExportHtml(makeWorkbook());

    expect(html).toContain("Café &quot;Central&quot; &amp; &lt;bar&gt;");
    expect(html).toContain("Desayuno<br>con Ana");
  });

  it("writes the pagination rules for A4 landscape", () => {
    const html = buildExportHtml(makeWorkbook());

    expect(html).toContain("size:A4 landscape");
    expect(html).toContain("display:table-header-group");
    expect(html).toContain("page-break-inside:avoid");
    expect(html).toContain("<title>misgastos-ana-todas-completo.xlsx</title>");
  });

  it("renders boolean cells with the caller labels", () => {
    const html = buildExportHtml(makeWorkbook(), {
      trueLabel: "Sí",
      falseLabel: "No",
    });

    expect(html).toContain("<td>Sí</td>");
  });

  it("renders an empty table when a sheet has no rows", () => {
    const html = buildExportHtml({
      fileName: "vacio.xlsx",
      rowCount: 0,
      sheets: [{ name: "Ajustes", rows: [] }],
    });

    expect(html).toContain("<table></table>");
  });
});
