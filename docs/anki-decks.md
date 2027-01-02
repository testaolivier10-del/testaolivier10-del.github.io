# Free Anki decks (2026-12-24)

Why: Anki is where pre-meds and EMT students already study, and a deck is opened every day for weeks. On 2026-12-24 the
NREMT decks on AnkiWeb were old (best rated: 2022 to 2024, before the April 2025 exam) and Reddit still recommended one
from 2021. Every card links back to the note that explains it (`?ref=anki`), so the deck brings people to the site.

- `scripts/anki/build.py` (needs `pip install genanki`) makes `anki/*.apkg` and `anki/decks.json` from each course's
  free flashcards and glossary. Card ids are stable: a newer file updates a student's cards and keeps their progress.
  Never change the id scheme (`guid_for('levlprep', folder, id)`), the model name or deck names.
- `scripts/anki/pages.py` writes `anki.html` (all decks) and `nremt/anki-deck.html` from `decks.json`, in the frames of
  `changelog.html` and `nremt/flashcards.html`.
- Rerun both after changing a flashcard or glossary file, then `node scripts/build-crumbs.mjs` and `build-sitemap.mjs`.
- Left out: Calculus AB and BC, Precalculus and Statistics (their glossaries use MathML), Genetics (held back).
- Checked with Anki's own engine (`pip install anki`): all 5,583 cards import, importing twice adds none, every link exists.
- Measure: Umami events `anki-download` (by `deck`) and `ref-open` with `ref: anki` (and `ref: pin` for Pinterest).
- Not done: AnkiWeb listings (needs an AnkiWeb account).
