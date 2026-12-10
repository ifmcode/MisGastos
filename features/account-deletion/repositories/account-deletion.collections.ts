/**
 * Collection names the purge touches. They mirror the canonical constants of
 * the owning features; the account-deletion repository is a composition-level
 * consumer and must not import a whole feature module just for a string.
 */
export const FRIEND_REQUESTS_COLLECTION = "friendRequests";
export const GROUPS_COLLECTION = "groups";
export const GROUP_INVITATIONS_COLLECTION = "groupInvitations";
export const GROUP_JOIN_REQUESTS_COLLECTION = "groupJoinRequests";
export const GROUP_CODES_COLLECTION = "groupCodes";
export const GROUP_EXPENSES_COLLECTION = "groupExpenses";
export const GROUP_SETTLEMENTS_COLLECTION = "groupSettlements";
export const GROUP_ACTIVITY_SUBCOLLECTION = "activity";
export const SETTLEMENTS_COLLECTION = "settlements";
export const TRANSACTIONS_COLLECTION = "transactions";
export const TRANSFERS_COLLECTION = "transfers";
export const WALLETS_COLLECTION = "wallets";
export const CATEGORIES_COLLECTION = "categories";
export const NOTIFICATIONS_COLLECTION = "notifications";
export const USERS_COLLECTION = "users";
export const PUBLIC_PROFILES_COLLECTION = "publicProfiles";
export const EMAIL_INDEX_COLLECTION = "emailIndex";
export const APPLIED_MUTATIONS_COLLECTION = "appliedMutations";
