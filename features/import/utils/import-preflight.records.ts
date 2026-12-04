import type {
  ImportExistingData,
  ImportModel,
  ImportRecordDecision,
  ImportResolution,
} from "../types/import.types";
import { buildExistingRecordIndex } from "./import-preflight.index";
import {
  movementFingerprintOf,
  transferFingerprintOf,
} from "./import-fingerprint";

const CREATE_OR_SKIP: ImportResolution[] = ["create", "skip"];
const REUSE_SKIP: ImportResolution[] = ["reuse", "skip"];
const REUSE_RENAME_SKIP: ImportResolution[] = ["reuse", "rename", "skip"];
const BLOCKED: ImportResolution[] = ["skip"];

export function buildRecordDecisions(
  model: ImportModel,
  existing: ImportExistingData,
): ImportRecordDecision[] {
  const index = buildExistingRecordIndex(existing);
  const walletCurrency = new Map(
    model.wallets.map((wallet) => [wallet.key, wallet.currency]),
  );
  const seenMovement = new Set<string>();
  const seenTransfer = new Set<string>();
  const decisions: ImportRecordDecision[] = [];

  for (const movement of model.movements) {
    const fingerprint = movementFingerprintOf(movement);
    decisions.push(
      buildDecision({
        key: movement.key,
        kind: "movement",
        label: `${movement.date} ${movement.concept}`,
        id: movement.id,
        fingerprint,
        sameIdFingerprint: movement.id
          ? index.transactionById.get(movement.id)
          : undefined,
        existingFingerprintId: index.transactionByFingerprint.get(fingerprint),
        seen: seenMovement,
        blocked: walletCurrency.get(movement.walletKey) !== movement.currency,
      }),
    );
  }

  for (const transfer of model.transfers) {
    const fingerprint = transferFingerprintOf(transfer);
    const blocked =
      walletCurrency.get(transfer.fromWalletKey) !== transfer.currency ||
      walletCurrency.get(transfer.toWalletKey) !== transfer.currency;

    decisions.push(
      buildDecision({
        key: transfer.key,
        kind: "transfer",
        label: `${transfer.date} ${transfer.fromWalletName} \u2192 ${transfer.toWalletName}`,
        id: transfer.id,
        fingerprint,
        sameIdFingerprint: transfer.id
          ? index.transferById.get(transfer.id)
          : undefined,
        existingFingerprintId: index.transferByFingerprint.get(fingerprint),
        seen: seenTransfer,
        blocked,
      }),
    );
  }

  return decisions;
}

interface DecisionInput {
  key: string;
  kind: "movement" | "transfer";
  label: string;
  id?: string;
  fingerprint: string;
  /** Fingerprint stored under the imported id, when the id already exists. */
  sameIdFingerprint?: string;
  existingFingerprintId?: string;
  seen: Set<string>;
  blocked: boolean;
}

function buildDecision(input: DecisionInput): ImportRecordDecision {
  if (input.blocked) {
    return {
      key: input.key,
      kind: input.kind,
      label: input.label,
      status: "blocked",
      resolution: "skip",
      allowedResolutions: BLOCKED,
    };
  }

  if (input.id && input.sameIdFingerprint !== undefined) {
    const equivalent = input.sameIdFingerprint === input.fingerprint;
    input.seen.add(input.fingerprint);

    return {
      key: input.key,
      kind: input.kind,
      label: input.label,
      status: equivalent ? "duplicate" : "same-id",
      existingId: input.id,
      resolution: equivalent ? "reuse" : "rename",
      allowedResolutions: equivalent ? REUSE_SKIP : REUSE_RENAME_SKIP,
    };
  }

  if (input.existingFingerprintId !== undefined) {
    input.seen.add(input.fingerprint);

    return {
      key: input.key,
      kind: input.kind,
      label: input.label,
      status: "duplicate",
      existingId: input.existingFingerprintId,
      resolution: "reuse",
      allowedResolutions: REUSE_SKIP,
    };
  }

  if (input.seen.has(input.fingerprint)) {
    return {
      key: input.key,
      kind: input.kind,
      label: input.label,
      status: "duplicate",
      resolution: "reuse",
      allowedResolutions: REUSE_SKIP,
    };
  }

  input.seen.add(input.fingerprint);

  return {
    key: input.key,
    kind: input.kind,
    label: input.label,
    status: "new",
    resolution: "create",
    allowedResolutions: CREATE_OR_SKIP,
  };
}
