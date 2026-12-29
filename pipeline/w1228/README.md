# w1228: two Shorts, picture finished, sound missing (2026-12-28)
Voices were made in Olivier's ElevenLabs account but the run could not download them (network blocks
elevenlabsusercontent.com and storage.googleapis.com, Downloads folder not attached). Do NOT voice again.
- Gecko: flow hRLgJMpEjM0mHE13LcRj, generation BT3puOZfejGRF53mhM4I, 43.12 s
- Frog: flow ECprYfUS7YXcVwLgPogQ, generation 4UXOqxuqOeCl9lzeC7Ld, 45.36 s
The picture is keyed to those exact takes (gecko_words.json, frog_words.json).
To finish: put each mp3 at /home/claude/w1228/<gecko|frog>/out/voice.mp3 and drafts/w1228/*-SILENT.mp4 at out/silent.mp4,
make the music (music_v1, instrumental, 44 s and 47 s) at out/music.mp3, run python3 mix.py gecko, then frog,
run the audio checks, then queue items.json as pending and send both to Olivier.
To rerender: unpack the look kit (claude/levlprep-look.md), copy the .js files in, bash mk.sh, node full.js.
