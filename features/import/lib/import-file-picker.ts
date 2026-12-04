import { File, type PickSingleFileResult } from "expo-file-system";

import { IMPORT_XLSX_MIME } from "../constants/import-layout";
import { ImportPlatformError } from "./import-platform.errors";
import type { PickedImportFile } from "./import-file-picker.types";

/**
 * Opens the native file picker for one XLSX workbook and returns it as base64.
 * A cancelled pick resolves to `null`; platform failures use stable codes.
 */
export async function pickImportFile(): Promise<PickedImportFile | null> {
  let result: PickSingleFileResult;

  try {
    result = await File.pickFileAsync({
      mimeTypes: [IMPORT_XLSX_MIME],
      multipleFiles: false,
    });
  } catch {
    throw new ImportPlatformError("PICK_FAILED");
  }

  if (result.canceled || !result.result) return null;

  try {
    const base64 = await result.result.base64();
    const name = result.result.name;

    if (!base64) throw new Error("EMPTY_FILE");

    return { name, base64 };
  } catch {
    throw new ImportPlatformError("READ_FAILED");
  }
}
