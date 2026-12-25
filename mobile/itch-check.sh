#!/usr/bin/env bash
# Az itch.io-ra szánt APK ellenőrzése: azonosító, aláírás, teljes játék, nincs benne önfrissítő vagy telepítési engedély.
# Használat: bash mobile/itch-check.sh <fájl.apk>  (kell hozzá az Android SDK: ANDROID_HOME)
set -euo pipefail
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
unzip -qo "$1" -d "$T"; bad=0; no() { echo "HIBA: $1"; bad=1; }
"$BT/aapt2" dump badging "$1" > "$T/badging.txt"; grep -E "^(package|minSdk|targetSdk|uses-permission)" "$T/badging.txt"
grep -q "package: name='hu.medveapp.drillbear'" "$T/badging.txt" || no 'más az azonosító'
grep -qE 'REQUEST_INSTALL_PACKAGES|AD_ID' "$T/badging.txt" && no 'felesleges engedély'
grep -aqE 'ApkUpdater|capacitor_updater' "$T"/*.dex && no 'önfrissítő a kódban'
P="$T/assets/public"
[ ! -e "$P/native-app.js" ] || no 'native-app.js a csomagban'
grep -aq 'FULLBUILD=1;window.PLAYBUILD=1' "$P/index.html" || no 'hiányzik a teljes játék jelzője'
"$BT/apksigner" verify --print-certs "$1" | grep 'SHA-256' || no 'nincs aláírva'
[ $bad = 0 ] && echo 'Az itch.io APK rendben.'
exit $bad
