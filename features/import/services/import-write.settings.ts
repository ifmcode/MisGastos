import type { CurrencyCode } from "@/shared/constants/currencies";
import type { ImportedSettings } from "../types/import.types";
import { readErrorCode } from "../utils/import.errors";
import type { ImportWriteState } from "./import-write.state";

/** Applies only the safe profile/device settings; ignores informational keys. */
export async function applyImportedSettings(
  state: ImportWriteState,
  settings: ImportedSettings | null,
): Promise<void> {
  if (!settings) return;

  let attempted = 0;
  let failed = 0;

  const { preferredCurrency, language, theme } = settings;

  if (preferredCurrency && state.deps.profile) {
    attempted += 1;
    if (!(await applyPreferredCurrency(state, preferredCurrency))) failed += 1;
  }

  const saveLanguage = state.deps.preferences?.saveLanguage;
  if (language && saveLanguage) {
    attempted += 1;
    if (!(await attempt(state, "language", () => saveLanguage(language)))) {
      failed += 1;
    }
  }

  const saveTheme = state.deps.preferences?.saveTheme;
  if (theme && saveTheme) {
    attempted += 1;
    if (!(await attempt(state, "theme", () => saveTheme(theme)))) failed += 1;
  }

  // `includeInTotalDefault` is informational and never overwrites the profile.
  state.result.written.settingsApplied = attempted > 0 && failed === 0;
}

async function applyPreferredCurrency(
  state: ImportWriteState,
  currency: CurrencyCode,
): Promise<boolean> {
  const profileRepository = state.deps.profile;
  if (!profileRepository) return false;

  try {
    const profile = await profileRepository.getProfile(state.ownerId);
    if (!profile) return false;

    await profileRepository.saveProfile({
      uid: profile.uid,
      email: profile.email,
      displayName: profile.displayName ?? "",
      preferredCurrency: currency,
      registerSharedExpensesInWallet: profile.registerSharedExpensesInWallet,
    });
    return true;
  } catch (error) {
    state.result.errors.push({
      kind: "settings",
      key: "preferredCurrency",
      code: readErrorCode(error, "SETTINGS_FAILED"),
    });
    return false;
  }
}

async function attempt(
  state: ImportWriteState,
  key: string,
  action: () => Promise<void>,
): Promise<boolean> {
  try {
    await action();
    return true;
  } catch (error) {
    state.result.errors.push({
      kind: "settings",
      key,
      code: readErrorCode(error, "SETTINGS_FAILED"),
    });
    return false;
  }
}
