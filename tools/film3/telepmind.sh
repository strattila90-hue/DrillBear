#!/bin/bash
# A gépindítás összes kockája → out/mech/<kép>/ (félbeszakítható, a kész kockákat kihagyja); állás: python3 hanyad.py
cd "$(dirname "$0")"
printf '%s\n' "belso.py trafo film" "telepfilm.py k6" "belso.py pult film" "belso.py start film" "telepfilm.py k10" "telepfilm.py k8" "telepfilm.py k14" "telepfilm.py k1" "telepfilm.py k13" "telepfilm.py k11" "telepfilm.py k9" "telepfilm.py k12" "telepfilm.py k2" "telepfilm.py k4" "telepfilm.py k3" "telepfilm.py k7" "telepfilm.py k5" | xargs -P 2 -I{} sh -c 'python3 {} 2>&1 | grep -aE "KOCKA|Error|line [0-9]" | grep -v WARN'
echo VEGE
