import { describe, expect, it } from "@jest/globals";

import {
  buildCredentials,
  resolveReauthMethods,
} from "../use-account-deletion-reauth";

describe("account deletion reauthentication", () => {
  it("offers only the providers the account has, in a stable order", () => {
    expect(resolveReauthMethods([])).toEqual([]);
    expect(resolveReauthMethods(["password"])).toEqual(["password"]);
    expect(resolveReauthMethods(["google.com"])).toEqual(["google"]);
    expect(resolveReauthMethods(["google.com", "password"])).toEqual([
      "password",
      "google",
    ]);
    expect(resolveReauthMethods(["unknown.provider"])).toEqual([]);
  });

  it("builds the credentials of the selected method", () => {
    expect(buildCredentials("password", "secret")).toEqual({
      method: "password",
      password: "secret",
    });
    expect(buildCredentials("google", "ignored")).toEqual({ method: "google" });
    expect(buildCredentials(null, "secret")).toBeNull();
  });
});
