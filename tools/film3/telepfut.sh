#!/bin/bash
# kulcsképek egymás után (egy folyamat használja mind a 4 magot)
cd "$(dirname "$0")";for k in "$@";do python3 telep.py $k 2>&1 | grep -A6 "KESZ\|Trace\|Error";done;echo VEGE
