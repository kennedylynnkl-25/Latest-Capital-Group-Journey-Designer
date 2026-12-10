# Change log: technology, data and AI pills on each step (Dec 10, 2026)

Patch 21: `patches/0021-Technology-data-and-AI-pills-on-each-step.patch`. It replaces the tiles from patch 20.
To undo it: `git apply -R --exclude='dist/*' patches/0021-Technology-data-and-AI-pills-on-each-step.patch`, then `python3 build.py`.

## What changed

### Thin pills inside each step box
- Each pre-filled step box shows up to three thin pills under "Decides":
  - **Tech** (light orange), with the tools for that step, for example "Tech · AEM, Workfront +2".
  - **Data** (light gray), with the number of data layers for the step's stage.
  - **AI** (seafoam, with a sparkle), when AI can help with the step.
- A pill shows ✓ when the room agreed with it and ! when someone challenged it.
- The tiles under each stage measure are gone.

### The switch is back
- "Show technology, data and AI" sits above the journey, with a small legend. It turns the pills on or off and is on to start.
- The switch is a view setting: it is not part of undo and does not sync.

### The frame: who is responsible, then agree or challenge
- Selecting a pill (or pressing Enter or Space on it) opens a frame in the pill's colour. It does not open the step editor.
- **Technology:** the tools for the step, who decides the step, and which team uses which tools.
- **Data:** the data layers for the stage with their status, and who is responsible for data readiness and consent (decides, does the work, has a say). The data status notes can be expanded.
- **AI:** what AI can do on the step, who checks what AI produces, who decides the step, and the guardrail.
- **Agree** marks it agreed (with Undo). **Challenge this** records which part, who raised it and what should change. Challenges can be removed.
- Agreements and challenges are saved per step and appear in What we decided, the readout, the Day 2 view and the exports ("Agreed" lists and "Challenges to technology, data and AI").

### Added steps and stages
- Stay blank: no pills.

## Files
- `src/indicators.js`: pills, switch, frame, agree and challenge actions, export lists.
- `src/designer.js`: switch above the journey, pills in each step box.
- `src/undo.js`: the switch is ignored by undo; "agree" label.
- `src/styles.css`: pill, switch, frame and agree styles.
