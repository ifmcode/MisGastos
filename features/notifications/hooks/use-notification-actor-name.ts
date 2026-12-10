import { useEffect, useState } from "react";

import { useFriendsService } from "@/features/friends/hooks/use-friends-service";
import { getFriendDisplayLabel } from "@/features/friends/utils/friend-display";
import type { Translate } from "@/shared/i18n/translate";

/**
 * Name of the actor of the visible notification. The public profile is the only
 * trusted source: a missing profile means the account was deleted and resolves
 * to the deleted copy. An empty actor or a failed read stays `null`, so the
 * caller keeps its generic fallback.
 */
export function useNotificationActorName(
  actorUid: string | null,
  tr: Translate,
): string | null {
  const friendsService = useFriendsService();
  const [actorName, setActorName] = useState<string | null>(null);

  useEffect(() => {
    setActorName(null);
    if (!actorUid) return;

    let active = true;
    const deletedLabel = tr("friends:friends.deletedUser");

    void friendsService
      .getPublicProfile(actorUid)
      .then((profile) => {
        if (!active) return;

        setActorName(
          profile ? getFriendDisplayLabel(profile, deletedLabel) : deletedLabel,
        );
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [actorUid, friendsService, tr]);

  return actorName;
}
