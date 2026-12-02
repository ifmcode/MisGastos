import { describe, expect, it } from "@jest/globals";
import { ExportServiceError } from "../export.errors";

describe("ExportServiceError", () => {
  it("carries a stable code instead of a user-facing sentence", () => {
    const error = new ExportServiceError("NO_DATA");

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ExportServiceError");
    expect(error.code).toBe("NO_DATA");
    expect(error.message).toBe("NO_DATA");
  });
});
