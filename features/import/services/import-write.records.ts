import type {
  ImportModel,
  ImportRecordDecision,
  ImportWriteChunk,
} from "../types/import.types";
import { IMPORT_WRITE_CHUNK_SIZE } from "../constants/import-layout";
import { writeMovement, writeTransfer } from "./import-write.record-writes";
import type { ImportWriteState } from "./import-write.state";

interface RecordEntry {
  kind: "movement" | "transfer";
  decision: ImportRecordDecision;
  date: string;
  order: number;
}

export async function writeRecords(
  state: ImportWriteState,
  model: ImportModel,
  decisions: readonly ImportRecordDecision[],
): Promise<void> {
  const movementByKey = new Map(
    model.movements.map((movement) => [movement.key, movement]),
  );
  const transferByKey = new Map(
    model.transfers.map((transfer) => [transfer.key, transfer]),
  );
  const entries = buildEntries(model, decisions, movementByKey, transferByKey);

  entries.sort((left, right) => {
    if (left.date !== right.date) return left.date < right.date ? -1 : 1;
    return left.order - right.order;
  });

  for (let index = 0; index < entries.length; index += IMPORT_WRITE_CHUNK_SIZE) {
    const group = entries.slice(index, index + IMPORT_WRITE_CHUNK_SIZE);
    const chunks = new Map<"movement" | "transfer", ImportWriteChunk>();

    for (const entry of group) {
      const chunk = getChunk(chunks, entry.kind, index / IMPORT_WRITE_CHUNK_SIZE);

      if (entry.kind === "movement") {
        const movement = movementByKey.get(entry.decision.key);
        if (!movement) continue;

        chunk.attempted += 1;
        const written = await writeMovement(state, entry.decision, movement);
        if (written) chunk.written += 1;
        else chunk.failed += 1;
        continue;
      }

      const transfer = transferByKey.get(entry.decision.key);
      if (!transfer) continue;

      chunk.attempted += 1;
      const written = await writeTransfer(state, entry.decision, transfer);
      if (written) chunk.written += 1;
      else chunk.failed += 1;
    }

    for (const chunk of chunks.values()) {
      if (chunk.attempted > 0) state.result.chunks.push(chunk);
    }
  }
}

function buildEntries(
  model: ImportModel,
  decisions: readonly ImportRecordDecision[],
  movementByKey: Map<string, ImportModel["movements"][number]>,
  transferByKey: Map<string, ImportModel["transfers"][number]>,
): RecordEntry[] {
  const movementOrder = new Map(
    model.movements.map((movement, index) => [movement.key, index]),
  );
  const transferOrder = new Map(
    model.transfers.map((transfer, index) => [
      transfer.key,
      model.movements.length + index,
    ]),
  );
  const entries: RecordEntry[] = [];

  for (const decision of decisions) {
    if (decision.resolution !== "create" && decision.resolution !== "rename") {
      continue;
    }

    const movement = movementByKey.get(decision.key);
    if (movement) {
      entries.push({
        kind: "movement",
        decision,
        date: movement.date,
        order: movementOrder.get(movement.key) ?? 0,
      });
      continue;
    }

    const transfer = transferByKey.get(decision.key);
    if (transfer) {
      entries.push({
        kind: "transfer",
        decision,
        date: transfer.date,
        order: transferOrder.get(transfer.key) ?? 0,
      });
    }
  }

  return entries;
}

function getChunk(
  chunks: Map<"movement" | "transfer", ImportWriteChunk>,
  kind: "movement" | "transfer",
  index: number,
): ImportWriteChunk {
  const existing = chunks.get(kind);
  if (existing) return existing;

  const chunk: ImportWriteChunk = {
    kind,
    index,
    attempted: 0,
    written: 0,
    failed: 0,
  };
  chunks.set(kind, chunk);
  return chunk;
}
