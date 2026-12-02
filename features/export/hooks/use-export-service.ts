import { useMemo } from "react";

import { ExportService } from "../services/export.service";

/** One memoized export service per screen; it is stateless and node-safe. */
export function useExportService(): ExportService {
  return useMemo(() => new ExportService(), []);
}
