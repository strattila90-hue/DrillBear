#!/usr/bin/env bash
# A Play-csomag (AAB) ellenőrzése: jó azonosító, nincs benne önfrissítő, tiltott vagy felesleges engedély.
# Használat: bash mobile/play-check.sh <fájl.aab>
set -euo pipefail
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
unzip -qo "$1" -d "$T"
M="$T/base/manifest/AndroidManifest.xml"; bad=0
no() { if grep -aqE "$1" "${@:2}"; then echo "HIBA: a csomagban van: $1"; bad=1; fi; }
grep -aq 'hu\.medveapp\.drillbear' "$M" || { echo 'HIBA: nem a Play-azonosító'; bad=1; }
no 'REQUEST_INSTALL_PACKAGES|UPDATE_PACKAGES_WITHOUT_USER_ACTION|RECEIVE_BOOT_COMPLETED|FOREGROUND_SERVICE|AD_ID' "$M"
no 'ApkUpdater|capacitor_updater' "$T"/base/dex/*.dex
no 'api\.github\.com|native-app\.js|update-core\.js' "$T/base/assets/public/index.html" "$T/base/assets/public/native-common.js" "$T/base/assets/capacitor.plugins.json"
[ ! -e "$T/base/assets/public/native-app.js" ] || { echo 'HIBA: native-app.js a csomagban'; bad=1; }
grep -aq 'PLAYBUILD=1' "$T/base/assets/public/index.html" || { echo 'HIBA: hiányzik a PLAYBUILD jelző'; bad=1; }
# aláírás: a feltöltőkulcs nélkül készült csomagot a Play nem fogadja el
if jarsigner -verify "$1" 2>/dev/null | grep -q 'jar verified'; then keytool -printcert -jarfile "$1" 2>/dev/null | grep -E 'SHA256:' | head -1; else echo 'HIBA: a csomag nincs aláírva'; bad=1; fi
echo 'Engedélyek:'; grep -aoE 'android\.permission\.[A-Z_]+' "$M" | sort -u
[ $bad = 0 ] && echo 'A Play-csomag rendben.'
exit $bad
