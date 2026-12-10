# Change log: Set It Up is the joint brief (Dec 10, 2026)

Source: *Journey Designer: Joint Brief Spec (v3, Dec 10)*, saved as `docs/Simulator_Brief_Spec_2026-12-10.md`.
Status: Alpha proposal for the Dec 14 onsite. Questions, options and who answers them are to be tested in the room, not agreed with CG.

This is patch 15 (`patches/0015-*.patch`). The earlier patches are in `CHANGELOG.md`.
To undo it: `git apply -R --exclude='dist/*' patches/0015-*.patch`, then `python3 build.py`.

## 1. Set It Up is the joint brief

- **One brief, five sections.** Set It Up now shows the brief header, then five sections on the step bar, one at a time:
  1 Goals and success · 2 Audience and triggers · 3 Content and channels · 4 Rules and partners · 5 Approvals and AI.
  Each section shows how many of its questions are answered. Back, Next, Save this section and Cancel sit at the bottom. The last section ends with Go to the journey.
- **Header above section 1:** Journey name (free text), Journey type, Accountable team (Advisor, Institutional or SRG audience team), Go-live date, Status (Draft, In review, Approved).
  - Journey type is a single choice between **Transactional** and **Nurture**, each with its one-line description from the spec.
  - The name typed here is the journey's name everywhere in the app and in the exports.
- **Every field is a question** from the spec, answered with a multi-select dropdown of the spec's options.
- **Other on every dropdown.** + Other… at the bottom of each list opens a text box. What the person types (Enter or Add):
  - becomes a new option in that dropdown for the rest of the session (on every journey, and on every laptop in a shared session)
  - is selected straight away
  - is marked "added in session" (in the list and on the selected token)
  - appears in the exports.
  If the text matches an existing option, that option is selected instead.
- **Answered by** on every field shows who answers it, pre-set from the spec, and can be changed by selecting any of the six teams: Audience team, Content teams, Sales, I&A, Marketing Operations, Marketing Enablement. Where the spec words it more fully ("Audience team; Marketing Operations for global rules"), that wording shows underneath until the teams are changed.
- **AI could pre-fill this** checkbox on every field.
- **Marketing Enablement questions** sit inside sections 2, 3 and 4 as normal fields, shaded purple and tagged Marketing Enablement. There is no separate section.
- **Audiences** are a grouped multi-select dropdown (Advisor (intermediary) and Institutional) instead of the description cards. "Which people" and "Do we know them yet?" are multi-select dropdowns.
- **Starting answers** for the three example journeys are generic picks from the spec's options. Marketing Enablement questions start blank for the room to answer. A new journey starts with an empty brief.
- **Save this section** logs the section's answers in What we decided and moves to the next section. Cancel puts the brief back as it was when it was opened or last saved. Undo and Redo work on every answer.

### Removed

- Who it is for (audience cards), Tailor the journey and the four set-up steps (Agree one brief together, Set it up in the tools, Governance check, Go live), with their roles, checklists and Open the joint brief link.
- Add a step in Set It Up, and moving or deleting set-up steps.
- The separate brief page: links to it (`#/brief/...`) now open Set It Up.
- The full/light brief split: the "How the brief changes by kind of journey" window, and the Brief row (Light, set once / Full and joint) in Libraries > Journey Types.
- Set-up steps saved from earlier versions are removed when a journey opens. The flow's steps and stages are unchanged.

## 2. Where the brief shows up

- **The Journey:** the one-line strip above the flow summarizes the brief (type, accountable team, what we want people to do). Show details lists the main answers. Edit the brief opens Set It Up.
- **Outputs:** the summary at the top comes from the brief. The roles table now lists only the flow's steps.
- **Downloads:** the journey's Word file, the session readout (Word and Markdown for agents) and the Day 2 Word file include each journey's full brief: header, then every question with its answers, who answers it and whether AI could pre-fill it. Options added in the session carry "(added in session)", and the session readouts list them all under "Brief options added in the session".
- **Day 2 readout:** a new **What Must Be True** section lists every Marketing Enablement answer of Partly, No or Not sure yet, by journey and grouped by section. It is also in the Word and Markdown readouts.
- **Shared sessions:** the brief travels with the journey design. Options added in the session are shared too. Which section is open stays on each laptop.

## 3. Wording across the app

- **pod** → "Audience team" / "audience team" (team picker, decisions, readouts, Marketing Hub pages).
- **Marketing Ops / MAP Ops** → "Marketing Operations".
- **RACI** → "roles table" (for example "Roles table 1 · Set up a journey", "View Full Roles Table", "Roles as the room left it", "Roles (.csv)"). Row references read "row 1.6". Decision types read "Role agreed" and "Role challenged".
- **push / pull** → "Nurture" / "Transactional" (step types on the flow, journey types, Libraries, Terms, home cards, comparisons). "Pull, then push" → "Transactional, then nurture". The Marketing Hub campaign "Tax-Managed SMA Push" is now "Tax-Managed SMA Campaign".
- **below the line** → the Team window's last row is now "Platforms and data" (and "Above the line" is "Leads the journey").
- **Saved answers convert on their own.** Answers saved on a laptop, answers from other laptops in a shared session, and backup files are converted to the new wording when they load, so nothing is lost.
- Checked by opening every page, every section of Set It Up, the flow editor, Outputs and every window in a browser, and scanning the visible text and the exports for the old words. None remain. Code names (for example the `RACI` data table) are unchanged.

### Not changed

- **CG-specific references outside the brief.** The brief's starting answers are generic and have no CI Pro or other CG-specific references; "CI Pro" did not appear anywhere in the app. The rest of the app still names Capital Group (logo, notes) and tools such as AEP, AJO, AEM and SFMC in the example journeys and the Marketing Hub. Say if these should go too.
- The flow, stages, decisions, what-ifs, overlaps, AI agents and the roles table content.
- Older entries in the guide's change list keep their original wording, as a record.

## Files

- New: `src/brief.js` (the brief: questions, dropdowns, Other, Answered by, exports, What must be true), `docs/Simulator_Brief_Spec_2026-12-10.md`, this file.
- Changed: `src/designer.js` (Set It Up, flow strip, Outputs, journey Word file), `src/readout.js` (exports), `src/pages3.js` (Day 2 readout, brief download), `src/pages1.js`, `src/pages2.js`, `src/core.js` (wording conversion, names), `src/sync.js` and `src/undo.js` (shared sessions, undo), `src/extras.js` (backup restore), `src/styles.css`, `src/data.js`, `src/model.js`, `src/fragments/*.html`, `src/hub/*` (wording), `build.py` (bundles `brief.js`), `docs/guide.html`, `docs/language-check.md`, `README.md`, `CHANGELOG.md` (pointer to this file), `dist/` (rebuilt).

## Tested

In a desktop browser:
- The header, all five sections, Back, Next, Save this section, Cancel and Go to the journey.
- Dropdowns: ticking, the filter, the grouped audience list, Other with Enter and with Add, a duplicate typed under Other.
- Answered by, AI could pre-fill this, renaming a journey, Undo of a brief answer, and a new blank journey.
- Answers saved by the previous version: set-up steps removed, wording converted.
- Every export: the journey's Word and Markdown files, the picture of the flow, the session readout (Word and Markdown), and the Day 2 Word file.
- The Day 2 readout's What Must Be True section, and the wording scan above.

Not tested: a live shared session against Supabase.
