import { useCallback, useState } from "react";

import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { ExportPlatformError } from "../lib/export-platform.errors";
import { printExportPdf } from "../lib/export-print";
import { shareExportFile } from "../lib/export-share";
import { ExportServiceError } from "../utils/export.errors";
import type {
  ExportRange,
  ExportScope,
  ExportSnapshot,
  ExportWorkbook,
} from "../types/export.types";
import { buildExportHtml } from "../utils/export-html";
import { useExportService } from "./use-export-service";

export type ExportBusyState = "idle" | "xlsx" | "pdf";
export type ExportFileKind = Exclude<ExportBusyState, "idle">;

export interface UseExportActionsInput {
  snapshot: ExportSnapshot | null;
  scope: ExportScope;
  range: ExportRange;
}

export interface UseExportActionsResult {
  busy: ExportBusyState;
  errorMessage: string | null;
  successMessage: string | null;
  exportXlsx: () => Promise<void>;
  exportPdf: () => Promise<void>;
}

/** Maps a domain or platform code to its translation key. */
function exportErrorKey(error: unknown): string {
  if (error instanceof ExportServiceError) return `errors.${error.code}`;
  if (error instanceof ExportPlatformError) return `errors.${error.code}`;

  return "errors.GENERATE_FAILED";
}

/** Lets the busy label paint before the synchronous serialization starts. */
function yieldToUi(): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

function toPdfFileName(workbook: ExportWorkbook): string {
  return workbook.fileName.replace(/\.xlsx$/i, ".pdf");
}

/**
 * Runs the XLSX share/download and the read-only PDF flow. Validation, codes
 * and busy state live here; the service and the platform modules stay pure.
 */
export function useExportActions({
  snapshot,
  scope,
  range,
}: UseExportActionsInput): UseExportActionsResult {
  const service = useExportService();
  const { tr } = useScopedTranslation("export");
  const [busy, setBusy] = useState<ExportBusyState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const run = useCallback(
    async (kind: ExportFileKind) => {
      if (!snapshot || busy !== "idle") return;

      setErrorMessage(null);
      setSuccessMessage(null);

      if (range.from !== null && range.to !== null && range.from > range.to) {
        setErrorMessage(tr("errors.INVALID_RANGE"));
        return;
      }

      if (scope.kind === "wallet" && scope.walletId.trim().length === 0) {
        setErrorMessage(tr("errors.WALLET_NOT_FOUND"));
        return;
      }

      setBusy(kind);
      await yieldToUi();

      try {
        const request = { scope, range };
        // `exportedAt` must be the moment the file is written, not when the
        // screen loaded its data.
        const currentSnapshot: ExportSnapshot = {
          ...snapshot,
          settings: {
            ...snapshot.settings,
            exportedAt: new Date().toISOString(),
          },
        };

        if (kind === "xlsx") {
          const file = service.buildFile(currentSnapshot, request);
          await shareExportFile({
            fileName: file.fileName,
            base64: file.base64,
          });
          setSuccessMessage(tr("success.xlsx", { fileName: file.fileName }));
        } else {
          const workbook = service.buildWorkbook(currentSnapshot, request);
          const fileName = toPdfFileName(workbook);
          const html = buildExportHtml(
            { ...workbook, fileName },
            {
              trueLabel: tr("values.yes"),
              falseLabel: tr("values.no"),
            },
          );

          await printExportPdf({ html, fileName });
          setSuccessMessage(tr("success.pdf", { fileName }));
        }
      } catch (error: unknown) {
        setErrorMessage(tr(exportErrorKey(error)));
      } finally {
        setBusy("idle");
      }
    },
    [busy, range, scope, service, snapshot, tr],
  );

  const exportXlsx = useCallback(() => run("xlsx"), [run]);
  const exportPdf = useCallback(() => run("pdf"), [run]);

  return {
    busy,
    errorMessage,
    successMessage,
    exportXlsx,
    exportPdf,
  };
}
