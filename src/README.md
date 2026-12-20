# Source

Everything the deployed site is built from.

- `app/nibras.html` — the app shell Moo built (the AI-assistant comment at the top is stripped by the build).
- `sheets/<subject>.json` — the typed sheets, one entry per sheet, in order: `{subject, sheets:[{title, html}]}`. This is the authoring source for the 61 sheet bodies; corrections belong here.
- `build/build.py` — writes `site/index.html` from the two above plus `helpers.js` and `extra.css`.
- `build/helpers.js`, `build/extra.css` — the injected screens and styles.
- `build/sheets_sync.py` — compares the sheet bodies in a built `index.html` against `sheets/*.json` (0 differing means the JSONs reproduce that build).

Rebuild:

    python3 src/build/build.py

The build makes two edits to each sheet body on the way in: it drops a leading `<h2>` that repeats the lecture title, and renames `class="note"` to `class="sheet-note"` so the app's own «ملاحظة» prefix is not added. `sheets_sync.py` applies the same two edits before comparing, so the JSONs stay in their original shape.
