import { useCallback, useState } from "react";

import { useAuth } from "@/hooks/use-auth";

import { pickImportFile } from "../lib/import-file-picker";
import type { PickedImportFile } from "../lib/import-file-picker.types";
import type {
  ImportExistingData,
  ImportModel,
} from "../types/import.types";
import { toImportErrorKey } from "./import-error-key";
import { useImportService } from "./use-import-service";

export interface UseImportFileResult {
  reading: boolean;
  fileName: string | null;
  model: ImportModel | null;
  existing: ImportExistingData | null;
  errorKey: string | null;
  canReload: boolean;
  pickFile: () => Promise<boolean>;
  reload: () => Promise<boolean>;
  reset: () => void;
}

/**
 * Owns the chosen workbook and the read/validate step: pick, parse the XLSX
 * and load the owner data the preflight compares against.
 */
export function useImportFile(): UseImportFileResult {
  const service = useImportService();
  const { user } = useAuth();
  const ownerId = user?.uid ?? "";

  const [pickedFile, setPickedFile] = useState<PickedImportFile | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [model, setModel] = useState<ImportModel | null>(null);
  const [existing, setExisting] = useState<ImportExistingData | null>(null);
  const [reading, setReading] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const load = useCallback(
    async (file: PickedImportFile): Promise<boolean> => {
      setReading(true);
      setErrorKey(null);

      try {
        const nextModel = service.parseXlsx(file.base64);
        const nextExisting = await service.loadExisting(ownerId);

        setModel(nextModel);
        setExisting(nextExisting);
        return true;
      } catch (error: unknown) {
        setModel(null);
        setExisting(null);
        setErrorKey(toImportErrorKey(error));
        return false;
      } finally {
        setReading(false);
      }
    },
    [ownerId, service],
  );

  const pickFile = useCallback(async (): Promise<boolean> => {
    setErrorKey(null);

    try {
      const file = await pickImportFile();
      if (!file) return false;

      setPickedFile(file);
      setFileName(file.name);
      return await load(file);
    } catch (error: unknown) {
      setErrorKey(toImportErrorKey(error));
      return false;
    }
  }, [load]);

  const reload = useCallback(async (): Promise<boolean> => {
    if (!pickedFile) return false;
    return load(pickedFile);
  }, [load, pickedFile]);

  const reset = useCallback(() => {
    setPickedFile(null);
    setFileName(null);
    setModel(null);
    setExisting(null);
    setReading(false);
    setErrorKey(null);
  }, []);

  return {
    reading,
    fileName,
    model,
    existing,
    errorKey,
    canReload: pickedFile !== null,
    pickFile,
    reload,
    reset,
  };
}
