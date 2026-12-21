# Source

Everything the deployed site is built from.

- `app/nibras.html` is the app shell. The build strips its embedded guide comment before output.
- `sheets/<subject>.json` holds the grouped extracted pages for each subject. Each entry has a stable `id`, `title`, and `html` body. The question text, answer marks, source labels, and tables live in these files.
- The five files hold 13 pages containing 465 question and exercise items, grouped by type rather than by paper. The page title records the type and item count.
- `build/build.py` writes `site/index.html` from the app shell, grouped page JSONs, `helpers.js`, and `extra.css`.
- `build/helpers.js` holds the subject resources and generated screens. `build/extra.css` holds the injected styles. Per-subject lecture scans are stored in `site/pdfs/lectures/` and linked from each subject’s materials cards.
- `build/sheets_sync.py` compares the built page bodies against the JSON source. A result of 0 differing pages means the JSONs reproduce that build.

Rebuild:

    python3 src/build/build.py

The build drops a leading `<h2>` when it repeats a page title and renames `class="note"` to `class="sheet-note"` before injecting page HTML. The sync check applies the same normalization.
