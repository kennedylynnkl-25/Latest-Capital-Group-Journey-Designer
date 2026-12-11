# Patch 31 (Dec 11): see how teams work together

Part 3 of the always-on journeys update.

## What changed

- **Roles are hidden on the brief.** Each brief section has a button, "See how teams work together". It opens a full-width view for that section.
- **Four lanes of team chips:** Owns it (one team per activity), Does the work, Gives input, Kept in the loop, plus a tray of teams not involved in the section. The teams are Audience team, Content teams, Marketing Operations, TMT / MarTech, Marketing leadership, Marketing Enablement, Sales, I&A, EDO, Compliance & Legal and AI agents.
- **Pre-filled from the draft set-up roles** for each of the five sections, tagged "Draft, to validate". Content and channels has two owned activities (journey content, source content); Approvals and AI has three (sign-off, content approval, AI agents).
- **Agree or challenge** each team's role: a thumbs-up, or a flag that opens a short form ("What should it be?": move the team to another lane, or pick a different owner; "Why?").
- **Drag a chip** to another lane to propose a change. It shows "Proposed by the <audience> table", with the draft greyed out where it was. The draft is never overwritten; ↺ puts a chip back.
- **Comments** on the section, signed with the table's audience team and the time.
- **Owner check:** "Each activity needs exactly one owner." shows when an activity has no owner or more than one.
- **Save** records the section to What we decided and shows a summary on the section header, for example "1 challenge, 3 proposed moves, 1 comment". Everything is kept with the journey and syncs with the session.
- **Day 2 readout and exports** have a "How teams work together" section: per journey and section, contested roles first (proposed moves and challenges with the reason), then agreed roles by lane, then comments. It replaces "Challenges to who does what".

## Rollback

```
git apply -R --exclude='dist/*' patches/0031-See-how-teams-work-together.patch
python3 build.py
```
Undo later patches first.
