import type { CategoryType } from "@/features/categories/types/category.types";

import type { ImportedCategory } from "../types/import.types";
import { ImportError } from "./import.errors";
import { categoryKeyFor } from "./import-values";

export interface CategoryReference {
  name: string;
  type: CategoryType;
  row: number;
}

export interface CategoryCollection {
  categories: ImportedCategory[];
  keyByNameType: Map<string, string>;
}

export function buildCategoryCollection(
  explicit: readonly ImportedCategory[],
  references: readonly CategoryReference[],
): CategoryCollection {
  const categories = explicit.map((category) => ({ ...category }));
  const byNameType = groupCategories(categories);

  for (const reference of references) {
    if (reference.name.length === 0) {
      throw new ImportError("INVALID_ROW", { row: reference.row });
    }

    const lookup = categoryLookup(reference.type, reference.name);
    const matches = byNameType.get(lookup);

    if (matches && matches.length > 1) {
      throw new ImportError("AMBIGUOUS_CATEGORY", {
        row: reference.row,
        details: reference.name,
      });
    }

    if (matches?.[0]) continue;

    const inferred: ImportedCategory = {
      key: categoryKeyFor(undefined, reference.type, reference.name),
      name: reference.name,
      type: reference.type,
      inferred: true,
    };

    categories.push(inferred);
    byNameType.set(lookup, [inferred]);
  }

  const keyByNameType = new Map<string, string>();
  for (const [lookup, matches] of byNameType) {
    if (matches.length === 1) keyByNameType.set(lookup, matches[0].key);
  }

  return { categories, keyByNameType };
}

function groupCategories(
  categories: readonly ImportedCategory[],
): Map<string, ImportedCategory[]> {
  const grouped = new Map<string, ImportedCategory[]>();

  for (const category of categories) {
    const lookup = categoryLookup(category.type, category.name);
    const matches = grouped.get(lookup) ?? [];
    matches.push(category);
    grouped.set(lookup, matches);
  }

  return grouped;
}

export function categoryLookup(type: CategoryType, name: string): string {
  return `${type}\u0000${name}`;
}
