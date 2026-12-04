import { describe, expect, it } from "@jest/globals";

import type { ImportChoices } from "../../types/import.types";
import {
  withApplySettings,
  withCategoryName,
  withCategoryResolution,
  withRecordResolution,
  withWalletName,
  withWalletResolution,
} from "../import-choice-updates";

const BASE: ImportChoices = {
  applySettings: false,
  wallets: { "name:Efectivo": { resolution: "create", name: "Efectivo" } },
  categories: { "name:expense:Comida": { resolution: "create", name: "Comida" } },
  records: { "row:Gastos:3": "create" },
};

describe("import choice updates", () => {
  it("updates the settings flag without mutating the input", () => {
    const next = withApplySettings(BASE, true);

    expect(next.applySettings).toBe(true);
    expect(BASE.applySettings).toBe(false);
  });

  it("updates wallet resolution and name", () => {
    const resolved = withWalletResolution(
      BASE,
      "name:Efectivo",
      "reuse",
    );
    const named = withWalletName(resolved, "name:Efectivo", "Banco");

    expect(named.wallets["name:Efectivo"]).toEqual({
      resolution: "reuse",
      name: "Banco",
    });
    expect(BASE.wallets["name:Efectivo"].name).toBe("Efectivo");
  });

  it("updates category and record choices", () => {
    const categories = withCategoryResolution(
      withCategoryName(BASE, "name:expense:Comida", "Restaurantes"),
      "name:expense:Comida",
      "rename",
    );
    const records = withRecordResolution(BASE, "row:Gastos:3", "skip");

    expect(categories.categories["name:expense:Comida"]).toEqual({
      resolution: "rename",
      name: "Restaurantes",
    });
    expect(records.records["row:Gastos:3"]).toBe("skip");
  });
});
