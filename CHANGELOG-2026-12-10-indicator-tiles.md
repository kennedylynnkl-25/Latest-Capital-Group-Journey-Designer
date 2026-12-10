# Change log: technology, data and AI tiles in each stage (Dec 10, 2026)

Patch 20: `patches/0020-Technology-data-and-AI-tiles-in-each-stage.patch`.
To undo it: `git apply -R --exclude='dist/*' patches/0020-Technology-data-and-AI-tiles-in-each-stage.patch`, then `python3 build.py`.

This changes how patch 19 shows the technology, data and AI information. The data behind it is unchanged (`docs/data-indicators.md`).

## What changed

### Tiles in the stage boxes
- The switches above the journey are gone.
- Each pre-filled stage box has three tiles under its measure:
  - **Technology:** light orange, with the number of tools.
  - **Data:** light gray, with the number of data layers.
  - **AI:** a seafoam-green square with a sparkle icon.
- A challenged tile shows a small count in its corner.

### Each tile opens its own frame
- Selecting a tile opens a frame in the middle of the screen, in the tile's colour, instead of the panel at the side.
- The frame closes with ×, Esc or a click outside.
- What each frame shows:
  - **Technology:** the tools in the stage, then the tools by step.
  - **Data:** the data layers with their status badges, the matching data status notes and the status key.
  - **AI:** the AI proposal, what AI can do in each step, and the guardrail.
- Every frame says it is a proposal for reference, with nothing to fill in, and ends with an optional **Challenge this**.

### No one named as responsible
- Tools are listed by step, not by team.
- AI shows what it can do, not who checks it.
- The challenge choices no longer include "Which team uses them" or "Who checks it".
- The exports' "Technology, data and AI by stage" table drops "who checks it" from the AI column.

### Stages a team adds
- Stay blank: no tiles. The same goes for journeys a team creates.

### Smaller fixes
- The data status key no longer lowercases "CG".

## Files
- Changed: `src/indicators.js`, `src/designer.js`, `src/core.js` (sparkle icon), `src/undo.js`, `src/styles.css`, `docs/guide.html`, `CHANGELOG.md`, `README.md`, `dist/`.
- New: this file.
