import { useMemo } from "react";

import { getImportService } from "../services/import.factory";
import type { ImportService } from "../services/import.service";

/** One memoized import service per screen; the factory already owns it. */
export function useImportService(): ImportService {
  return useMemo(() => getImportService(), []);
}
