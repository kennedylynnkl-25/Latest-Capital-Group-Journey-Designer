# Change log: simpler data frames (Dec 10, 2026)

Patch 23: `patches/0023-Simpler-data-frames.patch`.
To undo it: `git apply -R --exclude='dist/*' patches/0023-Simpler-data-frames.patch`, then `python3 build.py`.

## What changed
- The data frame no longer shows status labels (Proposed, Planned, Current gap, Open) or the data status notes. It lists each data layer for the step and what it is for.
- The readout and exports drop the status labels in the "Technology, data and AI by stage" table, along with the "Data status notes" section.
- The "Proposed" note at the top of each frame stays.
- The notes and statuses are still in `src/indicators.js` (ARCH_NOTES, ARCH_STATUS) in case they're wanted again. They just aren't shown.

## Files
- `src/indicators.js`, `src/readout.js`.
