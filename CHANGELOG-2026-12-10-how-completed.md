# Change log: see how this gets completed (Dec 10, 2026)

Patch 18: `patches/0018-See-how-this-gets-completed.patch`.
To undo it: `git apply -R --exclude='dist/*' patches/0018-See-how-this-gets-completed.patch`, then `python3 build.py`.

Source: the proposed roles table for setting up a journey (draft, to validate during the onsites).

## What changed

### Answered by is removed
- The Answered by team chips and notes are gone from every brief question. The "AI could pre-fill this" checkbox stays.
- The brief exports (Word, Markdown, Outputs) drop the Answered by column.

### See how this gets completed
- Each of the five sections has a **See how this gets completed** link at its top right. It opens a short panel for that section only, not the whole roles table.
- Each activity shows, in plain words, who **decides**, who **does the work**, who **has a say** and who is **kept informed**.
- The activities per section:
  - **1. Goals and success:** write the joint brief; set the big idea, goals and success measures; define the measures and build the scorecard.
  - **2. Audience and triggers:** define the audience and the entry and exit rules; confirm data readiness and consent.
  - **3. Content and channels:** plan and create the source content; create the journey content and audience versions.
  - **4. Rules and partners:** set the journey rules; set the global rules in the platform; agree when Sales steps in and what comes back.
  - **5. Approvals and AI:** review and approve content and disclosures; register and approve AI agents for this journey; approve go-live.
- Activities about intake and scheduling, building and integrating, and testing are left out because no brief question covers them. They stay in the full roles table.

### Challenge this
- Every activity has **Challenge this**. The form asks:
  - what would change (Decides, Does the work, Has a say, Kept informed or Something else),
  - who is raising it (optional),
  - what it should be, and why.
- A saved challenge shows under the activity with a Remove link. The section's link shows how many challenges it has.
- Each challenge is logged in What we decided (type: Challenge) and can be undone.
- New **Challenges to Who Does What** section on the Day 2 readout page, and **Challenges to who does what** in the full readout (Word) and Markdown.
- Each section of the brief in the exports lists how it gets completed, with any challenges under the activity.

## Files
- Changed: `src/brief.js`, `src/pages3.js`, `src/readout.js`, `src/undo.js`, `src/styles.css`, `docs/Simulator_Brief_Spec_2026-12-10.md`, `docs/guide.html`, `CHANGELOG.md`, `README.md`, `dist/`.
- New: this file.
