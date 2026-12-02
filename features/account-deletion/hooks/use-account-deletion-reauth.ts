import { useMemo, useState } from "react";

import type { AccountDeletionCredentials } from "@/features/account-deletion/types/account-deletion.types";

/** Reauthentication the UI can offer, in `methods` order. */
export type ReauthMethod = "password" | "google";

export interface AccountDeletionReauthController {
  methods: ReauthMethod[];
  method: ReauthMethod | null;
  selectMethod: (method: ReauthMethod) => void;
  password: string;
  setPassword: (value: string) => void;
}

/** Firebase provider ids that the deletion UI knows how to reauthenticate. */
export function resolveReauthMethods(
  providerIds: readonly string[],
): ReauthMethod[] {
  const methods: ReauthMethod[] = [];

  if (providerIds.includes("password")) methods.push("password");
  if (providerIds.includes("google.com")) methods.push("google");

  return methods;
}

/** Credentials of the selected method, or null when none can be used. */
export function buildCredentials(
  method: ReauthMethod | null,
  password: string,
): AccountDeletionCredentials | null {
  if (method === "password") return { method: "password", password };
  if (method === "google") return { method: "google" };

  return null;
}

/**
 * Which reauthentication the account can offer and what the user typed. An
 * unselected or stale choice falls back to the first provider so a password
 * account never renders without an input.
 */
export function useAccountDeletionReauth(
  providerIds: readonly string[],
): AccountDeletionReauthController {
  const methods = useMemo(() => resolveReauthMethods(providerIds), [providerIds]);
  const [selected, setSelected] = useState<ReauthMethod | null>(null);
  const [password, setPassword] = useState("");
  const method =
    selected && methods.includes(selected)
      ? selected
      : (methods[0] ?? null);

  return {
    methods,
    method,
    selectMethod: setSelected,
    password,
    setPassword,
  };
}
