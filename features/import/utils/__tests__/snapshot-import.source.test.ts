import { describe, expect, it } from "@jest/globals";

import { parseSnapshotModel } from "@/features/import/utils/snapshot-import.source";

function snapshot(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    formatVersion: 1,
    exportedAt: "2026-12-02T13:55:20Z",
    appVersion: "1.0.0",
    wallets: [
      {
        id: "w-1",
        name: "Efectivo",
        type: "cash",
        currency: "EUR",
        includeInTotal: true,
        balanceCents: 10000,
      },
      {
        id: "w-2",
        name: "Ahorros",
        type: "bank",
        currency: "EUR",
        includeInTotal: false,
      },
    ],
    categories: [{ id: "c-1", name: "Comida", type: "expense" }],
    movements: [
      {
        id: "m-1",
        type: "expense",
        amountCents: 1250,
        currency: "EUR",
        date: "2026-11-10",
        walletId: "w-1",
        categoryId: "c-1",
        concept: "Compra",
        notes: "Nota",
      },
    ],
    transfers: [
      {
        id: "tr-1",
        fromWalletId: "w-1",
        toWalletId: "w-2",
        amountCents: 500,
        currency: "EUR",
        date: "2026-11-11",
        notes: "Ahorro",
      },
    ],
    settings: {
      preferredCurrency: "USD",
      language: "en",
      theme: "dark",
      includeInTotalDefault: false,
      unknownKey: "ignored",
    },
    ...overrides,
  });
}

describe("parseSnapshotModel", () => {
  it("maps the internal snapshot to the same import model", () => {
    const model = parseSnapshotModel(snapshot());

    expect(model.source).toBe("snapshot");
    expect(model.formatVersion).toBe(1);
    expect(model.wallets).toHaveLength(2);
    expect(model.wallets[0]).toMatchObject({
      key: "id:w-1",
      name: "Efectivo",
      currency: "EUR",
      balanceCents: 10000,
      inferred: false,
    });
    expect(model.categories[0].key).toBe("id:c-1");
    expect(model.movements[0]).toMatchObject({
      key: "id:m-1",
      amountCents: 1250,
      walletKey: "id:w-1",
      categoryKey: "id:c-1",
      notes: "Nota",
    });
    expect(model.transfers[0]).toMatchObject({
      key: "id:tr-1",
      fromWalletKey: "id:w-1",
      toWalletKey: "id:w-2",
      amountCents: 500,
    });
  });

  it("reads settings and ignores unknown keys", () => {
    const model = parseSnapshotModel(snapshot());

    expect(model.settings).toMatchObject({
      formatVersion: 1,
      preferredCurrency: "USD",
      language: "en",
      theme: "dark",
      includeInTotalDefault: false,
    });
  });

  it("resolves wallet and category references by name", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const movements = raw.movements as Record<string, unknown>[];
    delete movements[0].walletId;
    delete movements[0].categoryId;
    movements[0].walletName = "Efectivo";
    movements[0].categoryName = "Comida";

    const model = parseSnapshotModel(JSON.stringify(raw));

    expect(model.movements[0].walletKey).toBe("id:w-1");
    expect(model.movements[0].categoryKey).toBe("id:c-1");
  });

  it("rejects a newer format version", () => {
    expect(() => parseSnapshotModel(snapshot({ formatVersion: 2 }))).toThrow(
      expect.objectContaining({ code: "UNSUPPORTED_VERSION" }),
    );
  });

  it("rejects a malformed version and malformed JSON", () => {
    expect(() => parseSnapshotModel(snapshot({ formatVersion: "1" }))).toThrow(
      expect.objectContaining({ code: "INVALID_FORMAT_VERSION" }),
    );
    expect(() => parseSnapshotModel("{")).toThrow(
      expect.objectContaining({ code: "INVALID_SNAPSHOT" }),
    );
  });

  it("rejects a movement with a missing wallet", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const movements = raw.movements as Record<string, unknown>[];
    movements[0].walletId = "w-missing";

    expect(() => parseSnapshotModel(JSON.stringify(raw))).toThrow(
      expect.objectContaining({ code: "MISSING_WALLET" }),
    );
  });

  it("rejects a movement with a missing category", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const movements = raw.movements as Record<string, unknown>[];
    movements[0].categoryId = "c-missing";

    expect(() => parseSnapshotModel(JSON.stringify(raw))).toThrow(
      expect.objectContaining({ code: "MISSING_CATEGORY" }),
    );
  });

  it("rejects wallet currency mismatches", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const movements = raw.movements as Record<string, unknown>[];
    movements[0].currency = "USD";

    expect(() => parseSnapshotModel(JSON.stringify(raw))).toThrow(
      expect.objectContaining({ code: "CURRENCY_MISMATCH" }),
    );
  });

  it("rejects decimal amounts instead of integer cents", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const movements = raw.movements as Record<string, unknown>[];
    movements[0].amountCents = 12.5;

    expect(() => parseSnapshotModel(JSON.stringify(raw))).toThrow(
      expect.objectContaining({ code: "INVALID_MONEY" }),
    );
  });

  it("rejects a transfer pointing at the same wallet", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const transfers = raw.transfers as Record<string, unknown>[];
    transfers[0].toWalletId = "w-1";

    expect(() => parseSnapshotModel(JSON.stringify(raw))).toThrow(
      expect.objectContaining({ code: "INVALID_ROW" }),
    );
  });

  it("accepts explicit wallet and category keys", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const movements = raw.movements as Record<string, unknown>[];
    movements[0].walletKey = "id:w-2";
    movements[0].categoryKey = "id:c-1";
    movements[0].currency = "EUR";

    const model = parseSnapshotModel(JSON.stringify(raw));

    expect(model.movements[0].walletKey).toBe("id:w-2");
    expect(model.movements[0].categoryKey).toBe("id:c-1");
  });

  it("rejects missing and ambiguous name references", () => {
    const missing = JSON.parse(snapshot()) as Record<string, unknown>;
    const missingMovements = missing.movements as Record<string, unknown>[];
    delete missingMovements[0].walletId;
    delete missingMovements[0].walletName;
    expect(() => parseSnapshotModel(JSON.stringify(missing))).toThrow(
      expect.objectContaining({ code: "INVALID_SNAPSHOT" }),
    );

    const missingKey = JSON.parse(snapshot()) as Record<string, unknown>;
    const keyedMovements = missingKey.movements as Record<string, unknown>[];
    keyedMovements[0].walletKey = "id:missing";
    expect(() => parseSnapshotModel(JSON.stringify(missingKey))).toThrow(
      expect.objectContaining({ code: "MISSING_WALLET" }),
    );

    const ambiguous = JSON.parse(snapshot()) as Record<string, unknown>;
    const wallets = ambiguous.wallets as Record<string, unknown>[];
    wallets.push({ ...wallets[0], id: "w-3" });
    const ambiguousMovements = ambiguous.movements as Record<string, unknown>[];
    delete ambiguousMovements[0].walletId;
    ambiguousMovements[0].walletName = "Efectivo";
    expect(() => parseSnapshotModel(JSON.stringify(ambiguous))).toThrow(
      expect.objectContaining({ code: "AMBIGUOUS_WALLET" }),
    );

    const ambiguousCategory = JSON.parse(snapshot()) as Record<string, unknown>;
    const categories = ambiguousCategory.categories as Record<string, unknown>[];
    categories.push({ ...categories[0], id: "c-2" });
    const categoryMovements = ambiguousCategory.movements as Record<string, unknown>[];
    delete categoryMovements[0].categoryId;
    categoryMovements[0].categoryName = "Comida";
    expect(() => parseSnapshotModel(JSON.stringify(ambiguousCategory))).toThrow(
      expect.objectContaining({ code: "AMBIGUOUS_CATEGORY" }),
    );
  });

  it("rejects malformed wallets, categories and settings", () => {
    const cases: Record<string, unknown>[] = [
      { wallets: "nope" },
      {
        wallets: [
          { id: "w-1", name: "", type: "cash", currency: "EUR" },
        ],
      },
      {
        wallets: [
          { id: "w-1", name: "Efectivo", type: "card", currency: "EUR" },
        ],
      },
      {
        wallets: [
          { id: "w-1", name: "Efectivo", type: "cash", currency: "XXX" },
        ],
      },
      {
        wallets: [
          {
            id: "w-1",
            name: "Efectivo",
            type: "cash",
            currency: "EUR",
            includeInTotal: "yes",
          },
        ],
      },
      {
        wallets: [
          {
            id: "w-1",
            name: "Efectivo",
            type: "cash",
            currency: "EUR",
            archivedAt: 5,
          },
        ],
      },
      {
        wallets: [
          {
            id: "w-1",
            name: "Efectivo",
            type: "cash",
            currency: "EUR",
            balanceCents: 1.5,
          },
        ],
      },
      { categories: [{ id: "c-1", name: "Comida", type: "other" }] },
      { settings: { language: "fr" } },
      { settings: { theme: "blue" } },
      { settings: { includeInTotalDefault: "true" } },
      { settings: { preferredCurrency: "XXX" } },
    ];

    for (const overrides of cases) {
      expect(() => parseSnapshotModel(snapshot(overrides))).toThrow(
        expect.objectContaining({ code: expect.stringMatching(/INVALID_|MISSING_/) }),
      );
    }
  });

  it("supports rows without ids or notes and wallets without optional metadata", () => {
    const raw = JSON.parse(snapshot()) as Record<string, unknown>;
    const wallets = raw.wallets as Record<string, unknown>[];
    wallets[0] = { id: "w-1", name: "Efectivo", type: "cash", currency: "EUR" };
    const movements = raw.movements as Record<string, unknown>[];
    delete movements[0].id;
    delete movements[0].notes;
    const transfers = raw.transfers as Record<string, unknown>[];
    delete transfers[0].id;
    delete transfers[0].notes;

    const model = parseSnapshotModel(JSON.stringify(raw));

    expect(model.wallets[0].includeInTotal).toBe(true);
    expect(model.wallets[0].archivedAt).toBeUndefined();
    expect(model.wallets[0].balanceCents).toBeUndefined();
    expect(model.movements[0].key).toBe("row:snapshot:movement:0");
    expect(model.movements[0].notes).toBeUndefined();
    expect(model.transfers[0].key).toBe("row:snapshot:transfer:0");
    expect(model.transfers[0].notes).toBeUndefined();
  });

  it("accepts a snapshot without settings", () => {
    const model = parseSnapshotModel(snapshot({ settings: undefined }));

    expect(model.settings).toBeNull();
  });

  it("rejects a non-object snapshot and missing collections", () => {
    expect(() => parseSnapshotModel("[]")).toThrow(
      expect.objectContaining({ code: "INVALID_SNAPSHOT" }),
    );
    expect(() =>
      parseSnapshotModel(JSON.stringify({ formatVersion: 1 })),
    ).toThrow(expect.objectContaining({ code: "INVALID_SNAPSHOT" }));
  });
});
