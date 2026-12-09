#!/usr/bin/env bash
# Runs the Firestore rules suite against the emulator. firebase-tools 15 needs
# Java 21+, while some machines still default to 17; prefer the Homebrew JDK 21
# when the active one is older.
set -euo pipefail

JAVA21="/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"

if [ -d "$JAVA21" ] && ! java -version 2>&1 | grep -Eq 'version "2[1-9]'; then
  export JAVA_HOME="$JAVA21"
  export PATH="$JAVA_HOME/bin:$PATH"
fi

exec firebase emulators:exec --only firestore --project misgastos-rules \
  "jest --config jest.rules.config.js --runInBand"
