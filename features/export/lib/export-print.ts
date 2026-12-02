import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

import { ExportPlatformError } from "./export-platform.errors";

const PDF_MIME = "application/pdf";
const PDF_UTI = "com.adobe.pdf";

export interface PrintExportPdfInput {
  html: string;
  fileName: string;
}

/**
 * Gives the generated PDF the export file name instead of the temporary one
 * `expo-print` chooses. A copy failure falls back to the original file so the
 * share sheet still opens.
 */
async function namePdfFile(uri: string, fileName: string): Promise<string> {
  try {
    const source = new File(uri);
    const target = new File(Paths.cache, fileName);
    await source.copy(target, { overwrite: true });

    return target.uri;
  } catch {
    return uri;
  }
}

/** Web: the same HTML opens in a print window; a blocked popup is a code. */
function openPrintWindow(html: string): void {
  if (typeof window === "undefined") {
    throw new ExportPlatformError("PRINT_BLOCKED");
  }

  let printWindow: Window | null = null;

  try {
    printWindow = window.open("", "_blank");
  } catch {
    throw new ExportPlatformError("PRINT_BLOCKED");
  }

  if (!printWindow) throw new ExportPlatformError("PRINT_BLOCKED");

  try {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  } catch {
    throw new ExportPlatformError("PRINT_FAILED");
  }
}

/**
 * Read-only PDF: renders the workbook HTML to a PDF file and shares it on
 * native, or opens the browser print dialog on web. It is never an import
 * source, so no extra metadata is written.
 */
export async function printExportPdf(
  input: PrintExportPdfInput,
): Promise<void> {
  if (Platform.OS === "web") {
    openPrintWindow(input.html);
    return;
  }

  let uri: string;

  try {
    const result = await Print.printToFileAsync({ html: input.html });
    uri = await namePdfFile(result.uri, input.fileName);
  } catch {
    throw new ExportPlatformError("PRINT_FAILED");
  }

  if (!(await Sharing.isAvailableAsync())) {
    throw new ExportPlatformError("SHARE_UNAVAILABLE");
  }

  try {
    await Sharing.shareAsync(uri, { mimeType: PDF_MIME, UTI: PDF_UTI });
  } catch {
    throw new ExportPlatformError("PRINT_FAILED");
  }
}
