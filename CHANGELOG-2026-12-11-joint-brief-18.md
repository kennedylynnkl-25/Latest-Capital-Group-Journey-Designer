# Patch 30 (Dec 11): joint brief, 18 questions

Part 2 of the always-on journeys update.

## What changed

- **Header.** Journey name, Journey type (Transactional: "Starts when someone does something specific, and ends when they reach the goal"; Nurture: "Builds the relationship over time until the person is ready for a next step"), Size (Small, Standard, Large), Accountable team, Go-live date and Status. The extra header fields (analytics review date, links, other experts) are gone.
- **Five sections, in this order:** Audience and triggers, Goals and success, Content and channels, Rules and partners, Approvals and AI. 18 questions and 2 optional ones, worded as in the deck. The older questions (why now as a list, people as a separate question, other journeys, launch date, content changes, how often as a separate question, clients and servicing, review rounds, who approves AI work) are folded in or removed.
- **Small journeys** hide the two optional questions (what we know and want to test; the key message at each stage).
- **Marketing Enablement questions** (four of them) take a status, Yes, ready (green), Partly, needs work (amber) or No, needs work (red), plus a short note. Any Partly or No answer feeds "What must be true" in the Day 2 readout, grouped by section.
- **Consent and approvals** show "Confirm with Legal/Compliance". Questions whose options include timings show an Illustrative tag.
- **Who runs it after launch** is four small pickers: who watches results, who keeps content current, who decides to change or stop it, and how often it is reviewed.
- Every question keeps the "AI could pre-fill this" checkbox, and every dropdown keeps Other (added options are tagged "added in session" and exported).
- **The three example briefs** are pre-filled from the deck (Content-to-Known, Event Follow-Up, Meeting Follow-Up). They are fictional and generic.
- "See how this gets completed" and its challenges are removed; "See how teams work together" replaces them in the next patch.

## Upgrading saved work

The three example briefs reset to the deck versions (name, go-live date and status are kept). A brief a table wrote for its own journey keeps every answer whose question is still asked; Marketing Enablement answers of "Not sure yet" become unanswered.

## Rollback

```
git apply -R --exclude='dist/*' patches/0030-Joint-brief-18-questions.patch
python3 build.py
```
Undo later patches first.
