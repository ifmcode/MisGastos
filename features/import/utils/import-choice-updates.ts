import type {
  ImportChoices,
  ImportResolution,
} from "../types/import.types";

export function withApplySettings(
  choices: ImportChoices,
  applySettings: boolean,
): ImportChoices {
  return { ...choices, applySettings };
}

export function withWalletResolution(
  choices: ImportChoices,
  key: string,
  resolution: ImportResolution,
): ImportChoices {
  return {
    ...choices,
    wallets: {
      ...choices.wallets,
      [key]: { ...choices.wallets[key], resolution },
    },
  };
}

export function withWalletName(
  choices: ImportChoices,
  key: string,
  name: string,
): ImportChoices {
  return {
    ...choices,
    wallets: {
      ...choices.wallets,
      [key]: { ...choices.wallets[key], name },
    },
  };
}

export function withCategoryResolution(
  choices: ImportChoices,
  key: string,
  resolution: ImportResolution,
): ImportChoices {
  return {
    ...choices,
    categories: {
      ...choices.categories,
      [key]: { ...choices.categories[key], resolution },
    },
  };
}

export function withCategoryName(
  choices: ImportChoices,
  key: string,
  name: string,
): ImportChoices {
  return {
    ...choices,
    categories: {
      ...choices.categories,
      [key]: { ...choices.categories[key], name },
    },
  };
}

export function withRecordResolution(
  choices: ImportChoices,
  key: string,
  resolution: ImportResolution,
): ImportChoices {
  return {
    ...choices,
    records: { ...choices.records, [key]: resolution },
  };
}
