import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";

import { useGroupsService } from "@/features/groups/hooks/use-groups-service";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type {
  AccountDeletionOwnedGroup,
  AccountDeletionSuccessors,
} from "../types/account-deletion.types";
import {
  areAllSuccessorsChosen,
  getOwnedSharedGroups,
} from "../utils/account-deletion-successors";

export interface AccountDeletionSuccessorsController {
  /** Owned groups with more than one member, with their resolved profiles. */
  ownedGroups: AccountDeletionOwnedGroup[];
  successors: AccountDeletionSuccessors;
  setSuccessor: (groupId: string, uid: string) => void;
  loading: boolean;
  /** Already translated load failure; null while the groups are readable. */
  error: string | null;
  reload: () => Promise<void>;
  allSuccessorsChosen: boolean;
}

/**
 * Loads the groups that continue after deletion and keeps the chosen successor
 * per group. The service re-reads the same groups right before the purge, so a
 * stale selection is rejected there and the screen reloads.
 */
export function useAccountDeletionSuccessors(
  viewerUid: string | undefined,
): AccountDeletionSuccessorsController {
  const service = useGroupsService();
  const { t } = useScopedTranslation("account");
  const [ownedGroups, setOwnedGroups] = useState<AccountDeletionOwnedGroup[]>(
    [],
  );
  const [successors, setSuccessors] = useState<AccountDeletionSuccessors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const requestRef = useRef(0);

  const load = useCallback(async (): Promise<void> => {
    if (!viewerUid) {
      requestRef.current += 1;
      setOwnedGroups([]);
      setError(null);
      setLoading(false);
      setLoadedUid(null);
      return;
    }

    requestRef.current += 1;
    const request = requestRef.current;
    setLoading(true);
    setError(null);

    try {
      const groups = await service.getGroups(viewerUid);
      const shared = getOwnedSharedGroups(groups, viewerUid);
      const details = await Promise.all(
        shared.map((group) => service.getGroupDetail(viewerUid, group.id)),
      );
      if (requestRef.current !== request) return;

      setOwnedGroups(
        details.map((detail) => ({
          group: detail.group,
          members: detail.members,
        })),
      );
      setLoadedUid(viewerUid);
    } catch {
      if (requestRef.current !== request) return;

      setError(t("successors.loadError"));
      setLoadedUid(viewerUid);
    } finally {
      if (requestRef.current === request) setLoading(false);
    }
  }, [service, t, viewerUid]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const setSuccessor = useCallback((groupId: string, uid: string) => {
    setSuccessors((current) =>
      current[groupId] === uid ? current : { ...current, [groupId]: uid },
    );
  }, []);

  const allSuccessorsChosen = useMemo(
    () =>
      areAllSuccessorsChosen(
        ownedGroups.map((entry) => entry.group),
        successors,
      ),
    [ownedGroups, successors],
  );

  return {
    ownedGroups,
    successors,
    setSuccessor,
    loading: loading || (viewerUid !== undefined && loadedUid !== viewerUid),
    error,
    reload: load,
    allSuccessorsChosen,
  };
}
