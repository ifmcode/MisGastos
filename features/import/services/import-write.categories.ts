import { DEFAULT_CATEGORY_FORM_VALUES } from "@/features/categories/utils/category-options";
import type {
  ImportCategoryDecision,
  ImportModel,
  ImportWriteChunk,
} from "../types/import.types";
import { IMPORT_WRITE_CHUNK_SIZE } from "../constants/import-layout";
import { readErrorCode } from "../utils/import.errors";
import type { ImportWriteState } from "./import-write.state";

export async function writeCategories(
  state: ImportWriteState,
  model: ImportModel,
  decisions: readonly ImportCategoryDecision[],
): Promise<void> {
  const attempted = decisions.filter(
    (decision) =>
      decision.resolution === "create" || decision.resolution === "rename",
  );
  const categoryById = new Map(
    model.categories.map((category) => [category.key, category]),
  );

  for (const decision of decisions) {
    if (decision.resolution !== "reuse") continue;
    if (decision.existingId) {
      state.categoryIds.set(decision.key, decision.existingId);
    } else {
      state.failedCategories.add(decision.key);
      state.result.failed.categories += 1;
      state.result.errors.push({
        kind: "category",
        key: decision.key,
        code: "CATEGORY_NOT_FOUND",
      });
    }
  }

  for (let index = 0; index < attempted.length; index += IMPORT_WRITE_CHUNK_SIZE) {
    const group = attempted.slice(index, index + IMPORT_WRITE_CHUNK_SIZE);
    const chunk: ImportWriteChunk = {
      kind: "category",
      index: index / IMPORT_WRITE_CHUNK_SIZE,
      attempted: group.length,
      written: 0,
      failed: 0,
    };

    for (const decision of group) {
      const source = categoryById.get(decision.key);
      const categoryId = await createCategory(state, decision, source?.id);
      if (categoryId) chunk.written += 1;
      else chunk.failed += 1;
    }

    state.result.chunks.push(chunk);
  }
}

async function createCategory(
  state: ImportWriteState,
  decision: ImportCategoryDecision,
  sourceId: string | undefined,
): Promise<string | null> {
  try {
    const created = await state.deps.categories.createCategory(state.ownerId, {
      name: decision.name.trim(),
      icon: DEFAULT_CATEGORY_FORM_VALUES.icon,
      color: DEFAULT_CATEGORY_FORM_VALUES.color,
      type: decision.type,
      ...(decision.status === "new" && sourceId ? { id: sourceId } : {}),
    });

    state.categoryIds.set(decision.key, created.id);
    state.result.written.categories += 1;
    return created.id;
  } catch (error) {
    state.failedCategories.add(decision.key);
    state.result.failed.categories += 1;
    state.result.errors.push({
      kind: "category",
      key: decision.key,
      code: readErrorCode(error),
    });
    return null;
  }
}
