# w1228: two Shorts, picture finished, sound missing (2026-12-28)
Voices were made in Olivier's ElevenLabs account but the run could not download them (network blocks
elevenlabsusercontent.com and storage.googleapis.com, Downloads folder not attached). Do NOT voice again.
- Gecko: flow hRLgJMpEjM0mHE13LcRj, generation BT3puOZfejGRF53mhM4I, 43.12 s
- Frog: flow ECprYfUS7YXcVwLgPogQ, generation 4UXOqxuqOeCl9lzeC7Ld, 45.36 s
The picture is keyed to those exact takes (gecko_words.json, frog_words.json).
To finish: put each mp3 at /home/claude/w1228/<gecko|frog>/out/voice.mp3 and drafts/w1228/*-SILENT.mp4 at out/silent.mp4,
make the music (music_v1, instrumental, 44 s for the gecko and 47 s for the frog, prompts below) at out/music.mp3, run python3 mix.py gecko, then frog,
run the audio checks, then queue items.json as pending and send both to Olivier.
To rerender: unpack the look kit (claude/levlprep-look.md), copy the .js files in, bash mk.sh, node full.js.
Lengths: gecko 43.95 s (node full.js gk.js gecko <dir> 30 43.95 0 1), frog 47.5 s (node full.js fr.js frog <dir> 30 47.5 0 1).
Music prompts (no artist names): gecko: curious felt piano and light plucked strings, playful but calm, a held breath at 37 s,
a small falling figure at 42 s, instrumental, no drums. frog: cold sparse felt piano and soft strings in a minor key, almost silent
at 12 s, slowly warmer from 29 s, opens to a gentle major key at 43 s, instrumental, no drums.
