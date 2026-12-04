import { IMPORT_XLSX_MIME } from "../constants/import-layout";
import { ImportPlatformError } from "./import-platform.errors";
import type { PickedImportFile } from "./import-file-picker.types";

const CANCEL_GRACE_MS = 300;

/**
 * Web has no native picker: a hidden `<input type="file">` collects one XLSX
 * workbook and `FileReader` turns it into base64. Cancelling resolves `null`.
 */
export function pickImportFile(): Promise<PickedImportFile | null> {
  if (
    typeof document === "undefined" ||
    typeof FileReader === "undefined"
  ) {
    throw new ImportPlatformError("PICK_FAILED");
  }

  return new Promise<PickedImportFile | null>((resolve, reject) => {
    const input = document.createElement("input");
    const focusTarget = typeof window === "undefined" ? null : window;
    let settled = false;

    input.type = "file";
    input.accept = `${IMPORT_XLSX_MIME},.xlsx`;
    input.style.display = "none";

    const cleanup = () => {
      focusTarget?.removeEventListener("focus", handleWindowFocus);
      input.remove();
    };

    const finish = (value: PickedImportFile | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    };

    const fail = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new ImportPlatformError("READ_FAILED"));
    };

    function handleWindowFocus() {
      if (!focusTarget) return;

      focusTarget.setTimeout(() => {
        if (settled) return;
        if (!input.files || input.files.length === 0) finish(null);
      }, CANCEL_GRACE_MS);
    }

    input.addEventListener("change", () => {
      const file = input.files?.[0];

      if (!file) {
        finish(null);
        return;
      }

      const reader = new FileReader();

      reader.onerror = fail;
      reader.onload = () => {
        const result = reader.result;

        if (typeof result !== "string") {
          fail();
          return;
        }

        const separator = result.indexOf(",");
        const base64 = separator >= 0 ? result.slice(separator + 1) : "";

        if (!base64) {
          fail();
          return;
        }

        finish({ name: file.name, base64 });
      };
      reader.readAsDataURL(file);
    });

    input.addEventListener("cancel", () => finish(null));
    focusTarget?.addEventListener("focus", handleWindowFocus, { once: true });

    document.body.appendChild(input);
    input.click();
  });
}
