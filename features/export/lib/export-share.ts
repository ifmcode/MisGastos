import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

import { ExportPlatformError } from "./export-platform.errors";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const XLSX_UTI = "com.microsoft.excel.xlsx";

export interface ShareExportFileInput {
  fileName: string;
  base64: string;
}

function decodeBase64(base64: string): Uint8Array<ArrayBuffer> {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

/** Web has no share sheet: download the bytes through an object URL. */
function downloadBase64File(input: ShareExportFileInput): void {
  if (typeof document === "undefined" || typeof URL === "undefined") {
    throw new ExportPlatformError("DOWNLOAD_FAILED");
  }

  try {
    const blob = new Blob([decodeBase64(input.base64)], { type: XLSX_MIME });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = input.fileName;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch {
    throw new ExportPlatformError("DOWNLOAD_FAILED");
  }
}

/**
 * Writes the base64 XLSX to the app cache and opens the platform share sheet.
 * On web it downloads the same bytes instead, because there is no share sheet.
 */
export async function shareExportFile(
  input: ShareExportFileInput,
): Promise<void> {
  if (Platform.OS === "web") {
    downloadBase64File(input);
    return;
  }

  const file = new File(Paths.cache, input.fileName);

  try {
    if (file.exists) file.delete();
    file.create({ overwrite: true, intermediates: true });
    await file.write(input.base64, { encoding: "base64" });
  } catch {
    throw new ExportPlatformError("SHARE_FAILED");
  }

  if (!(await Sharing.isAvailableAsync())) {
    throw new ExportPlatformError("SHARE_UNAVAILABLE");
  }

  try {
    await Sharing.shareAsync(file.uri, {
      mimeType: XLSX_MIME,
      UTI: XLSX_UTI,
    });
  } catch {
    throw new ExportPlatformError("SHARE_FAILED");
  }
}
