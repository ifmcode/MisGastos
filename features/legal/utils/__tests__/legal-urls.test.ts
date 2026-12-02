import { describe, expect, it } from "@jest/globals";

import {
  DEFAULT_LEGAL_BASE_URL,
  LEGAL_BASE_URL,
  getLegalUrl,
  resolveLegalBaseUrl,
} from "../../constants/legal-urls";

describe("legal URLs", () => {
  it("builds the Spanish URL of every document", () => {
    expect(getLegalUrl("privacy", "es")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/privacy-policy.es.html`,
    );
    expect(getLegalUrl("terms", "es")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/terms.es.html`,
    );
    expect(getLegalUrl("legal-notice", "es")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/legal-notice.es.html`,
    );
    expect(getLegalUrl("account-deletion", "es")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/account-deletion.es.html`,
    );
  });

  it("builds the English URL of every document", () => {
    expect(getLegalUrl("privacy", "en")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/privacy-policy.en.html`,
    );
    expect(getLegalUrl("terms", "en")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/terms.en.html`,
    );
    expect(getLegalUrl("legal-notice", "en")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/legal-notice.en.html`,
    );
    expect(getLegalUrl("account-deletion", "en")).toBe(
      `${DEFAULT_LEGAL_BASE_URL}/account-deletion.en.html`,
    );
  });

  it("trims the environment base and drops every trailing slash", () => {
    expect(resolveLegalBaseUrl("  https://legal.example.test/docs///  ")).toBe(
      "https://legal.example.test/docs",
    );
    expect(resolveLegalBaseUrl("https://legal.example.test")).toBe(
      "https://legal.example.test",
    );
  });

  it("falls back to the public default when the value is missing or blank", () => {
    expect(resolveLegalBaseUrl(undefined)).toBe(DEFAULT_LEGAL_BASE_URL);
    expect(resolveLegalBaseUrl("")).toBe(DEFAULT_LEGAL_BASE_URL);
    expect(resolveLegalBaseUrl("   ")).toBe(DEFAULT_LEGAL_BASE_URL);
  });

  it("exposes the resolved base URL without a trailing slash", () => {
    expect(LEGAL_BASE_URL).toBe(resolveLegalBaseUrl(LEGAL_BASE_URL));
    expect(LEGAL_BASE_URL.endsWith("/")).toBe(false);
  });
});
