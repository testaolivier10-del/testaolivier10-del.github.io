#!/bin/bash
# extracts the round 2 review frames into /home/claude/lv_c02/review2 (about 6 minutes)
cd /home/claude/lv_c02 && mkdir -p review2/sheets review2/ref review2/bar && cp ref/nia_sheet.png ref/nia_cast.png ref/lab.png review2/ref/ && cp -r review/bar/. review2/bar/
python3 cs2.py 2>&1 | grep -v Fontconfig | tail -1; python3 rv2.py strips 2>&1 | grep -v Fontconfig; python3 rv2.py story 2>&1 | grep -v Fontconfig; python3 rv2.py boards 2>&1 | grep -v Fontconfig
python3 gate2.py | tail -1; python3 gate3.py | tail -2; ls review2/story | wc -l; ls review2/boards | wc -l
