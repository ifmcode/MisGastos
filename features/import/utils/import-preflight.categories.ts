import type {
  ImportCategoryDecision,
  ImportExistingData,
  ImportModel,
  ImportedCategory,
  ImportResolution,
} from "../types/import.types";

const CREATE_OR_SKIP: ImportResolution[] = ["create", "skip"];
const REUSE_RENAME_SKIP: ImportResolution[] = ["reuse", "rename", "skip"];

export function buildCategoryDecisions(
  model: ImportModel,
  existing: ImportExistingData,
): ImportCategoryDecision[] {
  return model.categories.map((category) =>
    buildCategoryDecision(category, existing),
  );
}

function buildCategoryDecision(
  category: ImportedCategory,
  existing: ImportExistingData,
): ImportCategoryDecision {
  const base: ImportCategoryDecision = {
    key: category.key,
    sourceName: category.name,
    name: category.name,
    type: category.type,
    status: "new",
    resolution: "create",
    allowedResolutions: CREATE_OR_SKIP,
  };

  const sameId = category.id
    ? existing.categories.find((candidate) => candidate.id === category.id)
    : undefined;

  if (sameId) {
    const equivalent =
      sameId.name === category.name && sameId.type === category.type;
    const compatible = sameId.type === category.type;

    return {
      ...base,
      status: "same-id",
      existingId: sameId.id,
      existingName: sameId.name,
      resolution: equivalent ? "reuse" : "rename",
      allowedResolutions: compatible ? REUSE_RENAME_SKIP : ["rename", "skip"],
    };
  }

  // A category type is part of its identity: same name with another type is a
  // different category, never a rename of the stored one.
  const sameName = existing.categories.filter(
    (candidate) =>
      candidate.name === category.name && candidate.type === category.type,
  );

  if (sameName.length > 1) {
    return {
      ...base,
      status: "same-name",
      resolution: "rename",
      allowedResolutions: ["rename", "skip"],
    };
  }

  if (sameName.length === 1) {
    return {
      ...base,
      status: "same-name",
      existingId: sameName[0].id,
      existingName: sameName[0].name,
      resolution: "reuse",
      allowedResolutions: REUSE_RENAME_SKIP,
    };
  }

  return base;
}
