# Change log: technology, data and AI as switches (Dec 10, 2026)

Patch 19: `patches/0019-Technology-data-and-AI-as-switches.patch`.
To undo it: `git apply -R --exclude='dist/*' patches/0019-Technology-data-and-AI-as-switches.patch`, then `python3 build.py`.

This changes how patch 16 shows the technology, data and AI information. The data behind it is unchanged (`docs/data-indicators.md`).

## What changed

### Switches in place of flags
- The three flags on every stage are gone.
- Above the journey there is now a bar: "Show how they play a role", with three switches: **Technology**, **Data**, **AI**. All start off.
- Each switch you turn on adds a short summary to every stage, under its measure:
  - **Technology:** the tools in the stage (the first four, then "+n").
  - **Data:** the stage's data layers, each with coloured status dots. The key (Proposed, Planned, Current gap, Open) shows in the bar while Data is on.
  - **AI:** how many steps AI helps in, and who checks it.
- Selecting a summary opens the detail on the right, with tabs for the three. Turning a switch off closes its detail.
- The switches are a viewing choice for each laptop: they are not shared in a shared session and are not part of undo.

### Read only, with Challenge this
- Nobody has to fill anything in. The detail panel no longer has tool pickers, the Other box for tools, the layer picker or the AI fields.
- The Tools pickers are removed from the step editor.
- The panel says it is a proposal, for reference. Stages a team adds show "Not set" and suggest challenging to say what the stage needs.
- **Challenge this** at the bottom of each detail asks:
  - what would change (for example Tools or Which team uses them; Data layers or A status or note; What AI can do, Who checks it or The guardrail; or Something else),
  - who is raising it (optional),
  - what it should be, and why.
- A saved challenge:
  - shows in the panel with a Remove link,
  - is marked on the stage's summary ("1 challenged"),
  - is logged in What we decided (type: Challenge) and can be undone.

### Exports
- The full readout (Word) and Markdown replace "Tools added in the session" with **Challenges to technology, data and AI**.
- Each journey's "Technology, data and AI by stage" table is followed by its challenges.
- The Day 2 readout's **Challenges to Who Does What** section now also lists these challenges.

## Files
- Changed: `src/indicators.js`, `src/designer.js`, `src/readout.js`, `src/pages3.js`, `src/undo.js`, `src/styles.css`, `docs/guide.html`, `CHANGELOG.md`, `README.md`, `dist/`.
- New: this file.
