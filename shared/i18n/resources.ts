import accountDeletionEn from "@/features/account-deletion/locales/en.json";
import accountDeletionEs from "@/features/account-deletion/locales/es.json";
import authEn from "@/features/auth/locales/en.json";
import authEs from "@/features/auth/locales/es.json";
import categoriesEn from "@/features/categories/locales/en.json";
import categoriesEs from "@/features/categories/locales/es.json";
import dashboardEn from "@/features/dashboard/locales/en.json";
import dashboardEs from "@/features/dashboard/locales/es.json";
import exportEn from "@/features/export/locales/en.json";
import exportEs from "@/features/export/locales/es.json";
import friendsEn from "@/features/friends/locales/en.json";
import friendsEs from "@/features/friends/locales/es.json";
import groupExpensesEn from "@/features/group-expenses/locales/en.json";
import groupExpensesEs from "@/features/group-expenses/locales/es.json";
import groupsEn from "@/features/groups/locales/en.json";
import groupsEs from "@/features/groups/locales/es.json";
import importEn from "@/features/import/locales/en.json";
import importEs from "@/features/import/locales/es.json";
import legalEn from "@/features/legal/locales/en.json";
import legalEs from "@/features/legal/locales/es.json";
import notificationsEn from "@/features/notifications/locales/en.json";
import notificationsEs from "@/features/notifications/locales/es.json";
import profileEn from "@/features/profile/locales/en.json";
import profileEs from "@/features/profile/locales/es.json";
import settingsEn from "@/features/settings/locales/en.json";
import settingsEs from "@/features/settings/locales/es.json";
import settlementsEn from "@/features/settlements/locales/en.json";
import settlementsEs from "@/features/settlements/locales/es.json";
import sharedExpensesEn from "@/features/shared-expenses/locales/en.json";
import sharedExpensesEs from "@/features/shared-expenses/locales/es.json";
import socialEn from "@/features/social/locales/en.json";
import socialEs from "@/features/social/locales/es.json";
import syncEn from "@/features/sync/locales/en.json";
import syncEs from "@/features/sync/locales/es.json";
import transactionsEn from "@/features/transactions/locales/en.json";
import transactionsEs from "@/features/transactions/locales/es.json";
import transfersEn from "@/features/transfers/locales/en.json";
import transfersEs from "@/features/transfers/locales/es.json";
import walletsEn from "@/features/wallets/locales/en.json";
import walletsEs from "@/features/wallets/locales/es.json";
import commonEn from "@/shared/i18n/locales/common/en.json";
import commonEs from "@/shared/i18n/locales/common/es.json";
import navigationEn from "@/shared/i18n/locales/navigation/en.json";
import navigationEs from "@/shared/i18n/locales/navigation/es.json";
import validationEn from "@/shared/i18n/locales/validation/en.json";
import validationEs from "@/shared/i18n/locales/validation/es.json";

export const NAMESPACES = [
  "common",
  "navigation",
  "validation",
  "auth",
  "wallets",
  "categories",
  "transactions",
  "transfers",
  "friends",
  "groups",
  "dashboard",
  "export",
  "import",
  "settings",
  "profile",
  "settlements",
  "notifications",
  "sharedExpenses",
  "groupExpenses",
  "social",
  "sync",
  "legal",
  "account",
] as const;

export type AppNamespace = (typeof NAMESPACES)[number];

/** Every namespace is colocated with its feature, except the shared ones. */
export const resources = {
  es: {
    common: commonEs,
    navigation: navigationEs,
    validation: validationEs,
    auth: authEs,
    wallets: walletsEs,
    categories: categoriesEs,
    transactions: transactionsEs,
    transfers: transfersEs,
    friends: friendsEs,
    groups: groupsEs,
    dashboard: dashboardEs,
    export: exportEs,
    import: importEs,
    settings: settingsEs,
    profile: profileEs,
    settlements: settlementsEs,
    notifications: notificationsEs,
    sharedExpenses: sharedExpensesEs,
    groupExpenses: groupExpensesEs,
    social: socialEs,
    sync: syncEs,
    legal: legalEs,
    account: accountDeletionEs,
  },
  en: {
    common: commonEn,
    navigation: navigationEn,
    validation: validationEn,
    auth: authEn,
    wallets: walletsEn,
    categories: categoriesEn,
    transactions: transactionsEn,
    transfers: transfersEn,
    friends: friendsEn,
    groups: groupsEn,
    dashboard: dashboardEn,
    export: exportEn,
    import: importEn,
    settings: settingsEn,
    profile: profileEn,
    settlements: settlementsEn,
    notifications: notificationsEn,
    sharedExpenses: sharedExpensesEn,
    groupExpenses: groupExpensesEn,
    social: socialEn,
    sync: syncEn,
    legal: legalEn,
    account: accountDeletionEn,
  },
} as const;
