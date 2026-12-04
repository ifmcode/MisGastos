import type {
  ImportCategoryDecision,
  ImportChoices,
  ImportRecordDecision,
  ImportResolution,
  ImportWalletDecision,
} from "../types/import.types";

export type EntityChoiceMap = Record<
  string,
  { resolution: ImportResolution; name?: string }
>;

export function createDefaultChoices(
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): ImportChoices {
  return {
    applySettings: false,
    wallets: Object.fromEntries(
      wallets.map((wallet) => [
        wallet.key,
        { resolution: wallet.resolution, name: wallet.name },
      ]),
    ),
    categories: Object.fromEntries(
      categories.map((category) => [
        category.key,
        { resolution: category.resolution, name: category.name },
      ]),
    ),
    records: Object.fromEntries(
      records.map((record) => [record.key, record.resolution]),
    ),
  };
}

export function applyWalletChoices(
  decisions: readonly ImportWalletDecision[],
  choices: EntityChoiceMap,
): ImportWalletDecision[] {
  return decisions.map((decision) => {
    const choice = choices[decision.key];
    if (!choice) return decision;

    return {
      ...decision,
      resolution: pickResolution(
        decision.allowedResolutions,
        choice.resolution,
        decision.resolution,
      ),
      name: pickName(decision.name, choice.name),
    };
  });
}

export function applyCategoryChoices(
  decisions: readonly ImportCategoryDecision[],
  choices: EntityChoiceMap,
): ImportCategoryDecision[] {
  return decisions.map((decision) => {
    const choice = choices[decision.key];
    if (!choice) return decision;

    return {
      ...decision,
      resolution: pickResolution(
        decision.allowedResolutions,
        choice.resolution,
        decision.resolution,
      ),
      name: pickName(decision.name, choice.name),
    };
  });
}

export function applyRecordChoices(
  decisions: readonly ImportRecordDecision[],
  choices: Record<string, ImportResolution>,
): ImportRecordDecision[] {
  return decisions.map((decision) => {
    const choice = choices[decision.key];
    if (!choice) return decision;

    return {
      ...decision,
      resolution: pickResolution(
        decision.allowedResolutions,
        choice,
        decision.resolution,
      ),
    };
  });
}

function pickResolution(
  allowed: readonly ImportResolution[],
  requested: ImportResolution | undefined,
  fallback: ImportResolution,
): ImportResolution {
  return requested && allowed.includes(requested) ? requested : fallback;
}

function pickName(current: string, requested: string | undefined): string {
  const trimmed = requested?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : current;
}
