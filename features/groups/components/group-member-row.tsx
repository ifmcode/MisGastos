import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { getFriendDisplayName } from "@/features/friends/utils/friend-display";
import { DeletedAccountTag } from "@/shared/components/molecules/deleted-account-tag";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { groupsStyles as styles } from "../styles/groups.styles";
import type { GroupMember } from "../types/group.types";
import { GroupMemberRowActions } from "./group-member-actions";

export interface GroupMemberRowProps {
  member: GroupMember;
  /** TICKET-092: retained name of a deleted account, keyed by its uid. */
  preservedName: string | null;
  /** Owner-only: the owner has no transfer nor remove action. */
  canRemove: boolean;
  canTransfer: boolean;
  /** True while any moderation action is in flight. */
  busy: boolean;
  /** True while this member is the one being removed. */
  removing: boolean;
  /** True while this member is the one receiving the ownership. */
  transferring: boolean;
  onRemove: (member: GroupMember) => void;
  onTransfer: (member: GroupMember) => void;
}

/** Member row of the details sheet with its role and owner-only actions. */
export function GroupMemberRow({
  member,
  preservedName,
  canRemove,
  canTransfer,
  busy,
  removing,
  transferring,
  onRemove,
  onTransfer,
}: GroupMemberRowProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("groups");
  const deletedLabel = t("details.deletedUser");
  const retainedName = member.deleted
    ? (preservedName?.trim() ?? "")
    : "";
  const name = member.deleted
    ? retainedName || deletedLabel
    : getFriendDisplayName(member);
  // Without a retained name only the red tag is rendered, never the label twice.
  const showName = !member.deleted || retainedName.length > 0;
  const isOwner = member.role === "owner";

  return (
    <View style={[styles.memberRow, { borderColor: theme.border }]}>
      <View style={styles.memberBody}>
        <View style={styles.titleRow}>
          {showName ? (
            <ThemedText
              type="defaultSemiBold"
              style={styles.rowTitle}
              numberOfLines={1}
            >
              {name}
            </ThemedText>
          ) : null}
          {member.deleted ? (
            <DeletedAccountTag label={deletedLabel} />
          ) : null}
        </View>
        <View style={styles.memberMetaRow}>
          <View
            style={[
              styles.roleBadge,
              {
                backgroundColor: isOwner
                  ? theme.primarySoft
                  : "transparent",
              },
            ]}
          >
            <ThemedText
              style={[
                styles.roleBadgeText,
                { color: isOwner ? theme.primary : theme.muted },
              ]}
            >
              {isOwner ? t("details.ownerBadge") : t("details.memberBadge")}
            </ThemedText>
          </View>
          {!member.deleted && member.email ? (
            <ThemedText
              style={[styles.rowMeta, { color: theme.muted }]}
              numberOfLines={1}
            >
              {member.email}
            </ThemedText>
          ) : null}
        </View>
      </View>

      <GroupMemberRowActions
        name={name}
        busy={busy}
        removing={removing}
        transferring={transferring}
        canRemove={canRemove}
        canTransfer={canTransfer}
        onRemove={() => onRemove(member)}
        onTransfer={() => onTransfer(member)}
      />
    </View>
  );
}
