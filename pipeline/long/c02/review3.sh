#!/bin/bash
# extracts the round 3 review frames into /home/claude/lv_c02/review3 (about 6 minutes)
cd /home/claude/lv_c02 && mkdir -p review3/sheets review3/ref review3/bar && cp ref/nia_sheet.png ref/nia_cast.png ref/lab.png review3/ref/ && cp -r review/bar/. review3/bar/
python3 cs3.py 2>&1 | grep -v Fontconfig | tail -1; python3 rv3.py strips 2>&1 | grep -v Fontconfig; python3 rv3.py story 2>&1 | grep -v Fontconfig; python3 rv3.py boards 2>&1 | grep -v Fontconfig
python3 gate2.py | tail -1; python3 gate3.py | tail -2; ls review3/story | wc -l; ls review3/boards | wc -l
