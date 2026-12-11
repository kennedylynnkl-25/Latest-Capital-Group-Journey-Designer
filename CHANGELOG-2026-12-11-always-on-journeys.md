# Patch 29 (Dec 11): always-on journey map

Part 1 of the update that matches the three example journeys, the joint brief and the team roles to the always-on journeys deck.
This patch covers the journey map. The brief, "See how teams work together" and the Day 2 readout follow in later patches.

## What changed

- **Five stages, each with a goal.** Identify and Segment, Qualify and Classify, Activate and Execute, Engage and Deepen, Measure and Learn, in the deck colours. Under each stage header is a one-line Goal, editable per journey (click it, or the stage header).
- **Every step has a trigger and an action.** A step card shows Trigger (what the person did, or how long since they last did something) and Action (what the journey does next). A step cannot be saved without both, and a trigger that is a calendar date is refused. The editor shows: "The trigger is what happened; the action is what the journey does next. Nothing waits for a send date."
- **Card types.** Step; Entry point (yellow tag and Start arrow); Decision (grey diamond with a question, a "signal or wait" line and at least two labelled paths); Exit (navy pill, "Exit: where they go"); Campaign burst (dashed plum card, no trigger or action); Team review (teal, stage 5 only, with Team review and Look at in place of Trigger and Action).
- **Add, edit, delete and drag.** Each stage has Add buttons for each card type (Team review only in stage 5). Cards drag within and across stages; a team review stays in stage 5.
- **Journey checks** above the map: at least one entry point, at least one exit, no "END", a team review in stage 5, and every card complete.
- **Always on loop.** A teal loop from stage 5 back to stage 1 with a one-line note (click it to edit).
- **Journey overlaps.** A band under the map, tagged "Illustrative · to confirm". Each overlap has a number, With, What happens and Proposed rule, and puts a numbered purple marker on the cards it touches. Add, edit or remove overlaps.
- **The three examples** are now Content-to-Known (Advisor audience team), Event Follow-Up (Institutional audience team) and Meeting Follow-Up (SRG audience team), pre-filled from the deck with overlaps 1 to 6. They are fictional and generic.
- **Illustrative tags** show wherever a timing or threshold appears; consent steps show "Confirm with Legal/Compliance".
- **"Other" in every multi-select.** Each pick-many list ends with an Other box. What you type is added as an option for the rest of the session, picked, and tagged "added in session". These options sync with the session.
- **Exports** (journey Word file, flow picture, readouts) use the new trigger and action lines, the loop note and the overlaps.
- A small fix: a field that loses focus while the screen redraws no longer causes an error.

## Upgrading saved work

The three example journeys reset to the new versions; earlier edits to them are not carried over (a backup file from before this update keeps them). A journey a table created keeps its steps: each becomes a step card (its input signal becomes the trigger, its work becomes the action), and each old Yes/No decision becomes a decision card. The brief answers, what-if answers and ideas are kept.

## Rollback

```
git apply -R --exclude='dist/*' patches/0029-Always-on-journey-map.patch
python3 build.py
```
Undo later patches first.
