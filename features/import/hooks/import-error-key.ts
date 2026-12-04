import { ImportPlatformError } from "../lib/import-platform.errors";
import { isImportError } from "../utils/import.errors";

/**
 * Maps a domain or platform failure to a key of the `import` namespace. The
 * services never return copy; the screen translates the key.
 */
export function toImportErrorKey(error: unknown): string {
  if (isImportError(error)) return `errors.${error.code}`;
  if (error instanceof ImportPlatformError) return `errors.${error.code}`;

  return "errors.GENERIC";
}
