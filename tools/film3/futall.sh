#!/bin/sh
# A kilövés összes kockája → out/mech/<jelenet>/ (félbeszakítható)
cd "$(dirname "$0")"
for x in spiral roham oldal talp szem far vege suhan suhan2;do echo $x;done | xargs -P 3 -I{} sh -c 'python3 fut.py {} 2>&1 | grep -E "Error:|line [0-9]"'
touch out/FUTKESZ
