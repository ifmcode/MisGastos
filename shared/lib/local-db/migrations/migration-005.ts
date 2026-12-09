import type { LocalDbMigration } from "../local-db.types";

/**
 * Version 5: the TICKET-087 write-off marker on both settlement tables. It is a
 * stored 0/1 boolean; legacy rows default to 0 (a normal settlement).
 */
export const MIGRATION_005: LocalDbMigration = {
  version: 5,
  statements: [
    `ALTER TABLE settlements ADD COLUMN writeOff INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE groupSettlements ADD COLUMN writeOff INTEGER NOT NULL DEFAULT 0`,
  ],
};
