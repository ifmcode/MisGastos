import type { LocalDbMigration } from "../local-db.types";

/**
 * Version 6: TICKET-092 retained display names. Friendships store the two name
 * snapshots and groups a JSON map (`{"uid":"name"}`) in TEXT. Legacy rows keep
 * no name, which renders the deleted label alone instead of a uid.
 */
export const MIGRATION_006: LocalDbMigration = {
  version: 6,
  statements: [
    `ALTER TABLE friendships ADD COLUMN requesterName TEXT`,
    `ALTER TABLE friendships ADD COLUMN recipientName TEXT`,
    `ALTER TABLE groups ADD COLUMN memberNames TEXT NOT NULL DEFAULT '{}'`,
  ],
};
