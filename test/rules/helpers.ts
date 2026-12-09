import { readFileSync } from "node:fs";

import {
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";

/**
 * Emulator harness for the Firestore rules. The emulator is started by
 * `npm run test:rules` through `firebase emulators:exec`; the project id only
 * isolates the test data.
 */
export function createRulesEnvironment(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: "misgastos-rules",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
}
