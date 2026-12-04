import type {
  ImportExistingData,
  ImportModel,
  ImportPlan,
  ImportPreflight,
  ImportWriteDependencies,
  ImportWriteResult,
  ImportChoices,
} from "../types/import.types";
import {
  buildImportPlan,
  buildImportPreflight,
} from "../utils/import-preflight";
import { ImportError } from "../utils/import.errors";
import { parseSnapshotModel } from "../utils/snapshot-import.source";
import { parseXlsxModel } from "../utils/xlsx-import.source";
import { writeImportPlan } from "./import-write";

/**
 * Stateless orchestration of the import pipeline. Pure modules parse, validate
 * and preflight; this service only wires them to the injected repositories.
 */
export class ImportService {
  constructor(private readonly deps: ImportWriteDependencies) {}

  /** Reads and validates a TICKET-013 / My Finance XLSX workbook. */
  parseXlsx(base64: string): ImportModel {
    return parseXlsxModel(base64);
  }

  /** Reads and validates the TICKET-054 internal snapshot (restore only). */
  parseSnapshot(json: string): ImportModel {
    return parseSnapshotModel(json);
  }

  async loadExisting(
    ownerId: string,
    deps: ImportWriteDependencies = this.deps,
  ): Promise<ImportExistingData> {
    const normalizedOwnerId = requireOwnerId(ownerId);
    const [wallets, categories, transactions, transfers] = await Promise.all([
      deps.wallets.getWallets(normalizedOwnerId),
      deps.categories.getCategories(normalizedOwnerId),
      deps.transactions.getTransactions(normalizedOwnerId),
      deps.transfers.getTransfers(normalizedOwnerId),
    ]);

    return { wallets, categories, transactions, transfers };
  }

  preflight(
    model: ImportModel,
    existing: ImportExistingData,
  ): ImportPreflight {
    return buildImportPreflight(model, existing);
  }

  plan(
    model: ImportModel,
    existing: ImportExistingData,
    choices: ImportChoices,
  ): ImportPlan {
    return buildImportPlan(model, existing, choices);
  }

  write(ownerId: string, plan: ImportPlan): Promise<ImportWriteResult> {
    return writeImportPlan(requireOwnerId(ownerId), plan, this.deps);
  }
}

function requireOwnerId(ownerId: string): string {
  const normalized = typeof ownerId === "string" ? ownerId.trim() : "";
  if (normalized.length === 0) {
    throw new ImportError("OWNER_REQUIRED");
  }
  return normalized;
}
