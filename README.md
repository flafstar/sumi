# Sumi (kanji app)
Offline PWA for the Android tablet: write a kanji with the stylus, learn its words, quiz, SRS. All JLPT levels, N5 to N1; levels are chosen in Settings (default N3, N2, N1), most used first inside a level.

- `index.html` styles, `app.js` logic, `data.js` generated data, `sw.js` offline cache. After any change bump `CACHE` in `sw.js`.
- Progress: localStorage key `sumi.v1` (do not rename). Backup and restore are in Settings.
- Rebuild data: `node build/build-data.mjs <folder>` with these downloads in the folder:
  - `kanji.json` from github.com/davidluzgouveia/kanji-data
  - `n1.csv` to `n5.csv` from github.com/jamsinclair/open-anki-jlpt-decks (`src/`)
  - `jm/` holding jmdict-eng-common JSON from github.com/scriptin/jmdict-simplified
  - `kvg/kvg.xml` from github.com/KanjiVG/kanjivg releases
  - `examples.utf` from ftp.edrdg.org/pub/Nihongo/examples.utf.gz
- Licences are credited in Settings: KanjiVG CC BY-SA 3.0, EDRDG CC BY-SA 4.0, Tatoeba CC BY.
