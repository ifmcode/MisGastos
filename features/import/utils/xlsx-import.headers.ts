export function normalizeHeaderRow(cells: readonly unknown[]): string[] {
  const normalized = cells.map((cell) => {
    if (typeof cell === "string") return cell.trim();
    if (cell === null || cell === undefined) return "";
    return String(cell).trim();
  });

  while (normalized.length > 0 && normalized[normalized.length - 1] === "") {
    normalized.pop();
  }

  return normalized;
}

export function matchesHeader(
  expected: readonly string[],
  actual: readonly string[],
): boolean {
  return (
    expected.length === actual.length &&
    expected.every((header, index) => header === actual[index])
  );
}

export function buildAllowedHeaders(
  base: readonly string[],
): readonly (readonly string[])[] {
  return [base, [...base, "Notas"], [...base, "Notas", "Id"]];
}

export function isBlank(value: unknown): boolean {
  return value === null || value === undefined || String(value).trim() === "";
}
