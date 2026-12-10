# Change log: proposed use cases and a switch for each of technology, data and AI (Dec 10, 2026)

Patch 22: `patches/0022-Proposed-use-cases-and-a-switch-for-each.patch`. It builds on the pills from patch 21.
To undo it: `git apply -R --exclude='dist/*' patches/0022-Proposed-use-cases-and-a-switch-for-each.patch`, then `python3 build.py`.

## What changed

### One switch each
- Above the journey, Technology, Data and AI each have their own switch, in their own colour. Each one shows or hides its pills on every step. All three are on to start.
- The switches are a view setting (`S.indHide`), so they're not part of undo and don't sync.

### The frame shows proposed use cases
- The frames no longer show who is responsible.
- A "Proposed" tag at the top says these are proposed use cases, for reference, with nothing decided and nothing to fill in.
- **Technology:** each tool for the step and what it would do there.
- **Data:** each data layer for the step's stage, what it's for and its status. The data status notes can still be expanded.
- **AI:** how AI could help in this step, what AI can do in every step, and the guardrail.

### Add another idea
- Each frame has an optional box to type another idea, then select **Save idea**. Saved ideas are listed in the frame and can be removed.
- A pill shows how many ideas it has.
- Ideas are logged in What we decided (type "Idea") and appear in the readout and exports under "Ideas added for technology, data and AI". Undo works.
- Agree and Challenge this are no longer in these frames. Challenges saved by patch 21 still appear in the exports. The Day 2 "Challenges to Who Does What" list now shows brief challenges only.
- Exports label the technology, data and AI table as proposed, and the AI column no longer names who checks the output.

## Files
- `src/indicators.js`: switches, use-case text for tools and data layers, frame, idea actions, export lists.
- `src/readout.js`, `src/pages3.js`: export heading; Day 2 list.
- `src/undo.js`: switch state is ignored by undo; idea labels.
- `src/styles.css`: switch colours, use-case rows, idea list.
