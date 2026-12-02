import Constants from "expo-constants";
import { useCallback, useEffect, useState } from "react";

import { getCategoryService } from "@/features/categories/services/category.factory";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { getTransactionService } from "@/features/transactions/services/transaction.factory";
import { getTransferService } from "@/features/transfers/services/transfer.factory";
import { getWalletService } from "@/features/wallets/services/wallet.factory";
import { DEFAULT_WALLET_FORM_VALUES } from "@/features/wallets/utils/wallet-options";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import { useAuth } from "@/hooks/use-auth";
import { resolveCurrencyCode } from "@/shared/constants/currencies";
import { useAppLanguage } from "@/shared/hooks/use-app-language";
import { useAppTheme } from "@/shared/hooks/use-app-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ExportSnapshot } from "../types/export.types";

const APP_VERSION_FALLBACK = "1.0.0";

export interface UseExportDataResult {
  /** `null` until every collection has loaded or when the load failed. */
  snapshot: ExportSnapshot | null;
  wallets: Wallet[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

function resolveAccountName(
  candidates: Array<string | null | undefined>,
): string {
  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (value) return value;
  }

  return "";
}

/**
 * Loads every collection the export needs, in parallel, through the existing
 * feature services. Shared, group and friend data is never requested: it is
 * not part of the snapshot by design.
 */
export function useExportData(): UseExportDataResult {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { language } = useAppLanguage();
  const { preference } = useAppTheme();
  const { t: exportT } = useScopedTranslation("export");
  const { t: transactionsT } = useScopedTranslation("transactions");

  const [snapshot, setSnapshot] = useState<ExportSnapshot | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ownerId = user?.uid;
  const preferredCurrency = resolveCurrencyCode(profile?.preferredCurrency);
  const accountName = resolveAccountName([
    profile?.displayName,
    profile?.email,
    user?.displayName,
    user?.email,
  ]);
  const fallbackCategoryLabel = transactionsT("fallbackCategory");
  const loadErrorCopy = exportT("loadError");

  const load = useCallback(async () => {
    if (!ownerId) {
      setSnapshot(null);
      setWallets([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [nextWallets, transactions, transfers, categories] =
        await Promise.all([
          getWalletService().getWallets(ownerId),
          getTransactionService().getTransactions(ownerId),
          getTransferService().getTransfers(ownerId),
          getCategoryService().getCategories(ownerId),
        ]);

      setWallets(nextWallets);
      setSnapshot({
        wallets: nextWallets,
        transactions,
        transfers,
        categories,
        settings: {
          preferredCurrency,
          language,
          theme: preference,
          includeInTotalDefault: DEFAULT_WALLET_FORM_VALUES.includeInTotal,
          appVersion: Constants.expoConfig?.version ?? APP_VERSION_FALLBACK,
          exportedAt: new Date().toISOString(),
        },
        fallbackCategoryLabel,
        accountName,
      });
    } catch {
      setSnapshot(null);
      setWallets([]);
      setError(loadErrorCopy);
    } finally {
      setLoading(false);
    }
  }, [
    accountName,
    fallbackCategoryLabel,
    language,
    loadErrorCopy,
    ownerId,
    preference,
    preferredCurrency,
  ]);

  useEffect(() => {
    void load();
  }, [load]);

  return { snapshot, wallets, loading, error, reload: load };
}
