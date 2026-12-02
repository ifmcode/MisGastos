import { useCallback, useMemo, useState } from "react";

import type { Wallet } from "@/features/wallets/types/wallet.types";
import {
  getActiveWallets,
  getArchivedWallets,
} from "@/features/wallets/utils/wallet-status";

import type { ExportRange, ExportScope } from "../types/export.types";

export type ExportScopeKind = "all" | "wallet";

export interface ExportSelection {
  /** Active wallets first, archived ones last; both can be exported. */
  wallets: Wallet[];
  scopeKind: ExportScopeKind;
  scope: ExportScope;
  selectedWallet: Wallet | null;
  range: ExportRange;
  pickerVisible: boolean;
  selectScopeKind: (kind: ExportScopeKind) => void;
  openWalletPicker: () => void;
  closeWalletPicker: () => void;
  selectWallet: (walletId: string) => void;
  changeFrom: (isoDate: string) => void;
  changeTo: (isoDate: string) => void;
  clearFrom: () => void;
  clearTo: () => void;
}

const EMPTY_RANGE: ExportRange = { from: null, to: null };

/**
 * Scope and range choice of the export. "All wallets" is the default, "one
 * wallet" starts with nothing selected, and both date bounds stay optional and
 * independent so an arbitrary range passes through untouched.
 */
export function useExportSelection(wallets: readonly Wallet[]): ExportSelection {
  const [scopeKind, setScopeKind] = useState<ExportScopeKind>("all");
  const [walletId, setWalletId] = useState<string | null>(null);
  const [range, setRange] = useState<ExportRange>(EMPTY_RANGE);
  const [pickerVisible, setPickerVisible] = useState(false);

  const orderedWallets = useMemo(
    () => [...getActiveWallets(wallets), ...getArchivedWallets(wallets)],
    [wallets],
  );
  const selectedWallet = useMemo(
    () => orderedWallets.find((wallet) => wallet.id === walletId) ?? null,
    [orderedWallets, walletId],
  );
  const scope: ExportScope = useMemo(
    () =>
      scopeKind === "all"
        ? { kind: "all" }
        : { kind: "wallet", walletId: walletId ?? "" },
    [scopeKind, walletId],
  );

  const selectScopeKind = useCallback((kind: ExportScopeKind) => {
    setScopeKind(kind);
    // "One wallet" starts empty so the choice is always explicit.
    if (kind === "wallet") setWalletId(null);
  }, []);

  const openWalletPicker = useCallback(() => setPickerVisible(true), []);
  const closeWalletPicker = useCallback(() => setPickerVisible(false), []);

  const selectWallet = useCallback((nextWalletId: string) => {
    setWalletId(nextWalletId.trim().length > 0 ? nextWalletId : null);
    setPickerVisible(false);
  }, []);

  const changeFrom = useCallback(
    (isoDate: string) => setRange((current) => ({ ...current, from: isoDate })),
    [],
  );
  const changeTo = useCallback(
    (isoDate: string) => setRange((current) => ({ ...current, to: isoDate })),
    [],
  );
  const clearFrom = useCallback(
    () => setRange((current) => ({ ...current, from: null })),
    [],
  );
  const clearTo = useCallback(
    () => setRange((current) => ({ ...current, to: null })),
    [],
  );

  return {
    wallets: orderedWallets,
    scopeKind,
    scope,
    selectedWallet,
    range,
    pickerVisible,
    selectScopeKind,
    openWalletPicker,
    closeWalletPicker,
    selectWallet,
    changeFrom,
    changeTo,
    clearFrom,
    clearTo,
  };
}
