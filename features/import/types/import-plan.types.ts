import type { CurrencyCode } from "@/shared/constants/currencies";
import type { CategoryType } from "@/features/categories/types/category.types";
import type { WalletType } from "@/features/wallets/types/wallet.types";

import type {
  ImportedSettings,
  ImportModel,
  ImportWarning,
} from "./import-model.types";

export type ImportResolution = "create" | "reuse" | "rename" | "skip";

export type ImportDecisionStatus =
  | "new"
  | "same-name"
  | "same-id"
  | "duplicate"
  | "blocked";

export interface ImportWalletDecision {
  key: string;
  sourceName: string;
  name: string;
  currency: CurrencyCode;
  type: WalletType;
  includeInTotal: boolean;
  archivedAt?: string;
  balanceCents?: number;
  status: ImportDecisionStatus;
  existingId?: string;
  existingName?: string;
  /** Current stored balance of a reused wallet, used only for a warning. */
  existingBalanceCents?: number;
  resolution: ImportResolution;
  allowedResolutions: ImportResolution[];
  /**
   * Opening balance of a NEW wallet. It preserves the exported balance when the
   * file carries one and otherwise only covers chronological outgoing transfers.
   */
  openingBalanceCents?: number;
}

export interface ImportCategoryDecision {
  key: string;
  sourceName: string;
  name: string;
  type: CategoryType;
  status: ImportDecisionStatus;
  existingId?: string;
  existingName?: string;
  resolution: ImportResolution;
  allowedResolutions: ImportResolution[];
}

export interface ImportRecordDecision {
  key: string;
  kind: "movement" | "transfer";
  label: string;
  status: ImportDecisionStatus;
  existingId?: string;
  resolution: ImportResolution;
  allowedResolutions: ImportResolution[];
}

export interface ImportChoices {
  applySettings: boolean;
  wallets: Record<string, { resolution: ImportResolution; name?: string }>;
  categories: Record<string, { resolution: ImportResolution; name?: string }>;
  records: Record<string, ImportResolution>;
}

export interface ImportPlanCounts {
  walletsCreated: number;
  walletsReused: number;
  walletsSkipped: number;
  categoriesCreated: number;
  categoriesReused: number;
  categoriesSkipped: number;
  movementsCreated: number;
  movementsReused: number;
  movementsSkipped: number;
  transfersCreated: number;
  transfersReused: number;
  transfersSkipped: number;
}

export interface ImportBalanceWarning {
  walletName: string;
  expectedCents: number;
  recomputedCents: number;
  /** `new` compares the imported wallet; `reused` adds the net on top of it. */
  mode: "new" | "reused";
}

export interface ImportPlan {
  model: ImportModel;
  choices: ImportChoices;
  walletDecisions: ImportWalletDecision[];
  categoryDecisions: ImportCategoryDecision[];
  recordDecisions: ImportRecordDecision[];
  settings: ImportedSettings | null;
  counts: ImportPlanCounts;
  warnings: ImportWarning[];
  balanceWarnings: ImportBalanceWarning[];
}

/** The preflight summary and the confirmed plan share one shape. */
export type ImportPreflight = ImportPlan;
