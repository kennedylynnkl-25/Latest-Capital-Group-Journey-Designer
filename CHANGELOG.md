# Change log

Plain-language record of changes to the MAP Journey Designer, so each one can be reviewed or rolled back on its own.
Each numbered entry is one patch file in `patches/` (made with `git format-patch` against Kennedy's version as received).
To undo one in your repo: `git apply -R --exclude='dist/*' patches/<file>.patch`, then `python3 build.py` to rebuild `dist/`. To review one: open the patch file, or `git apply --stat patches/<file>.patch`.
Undo patches newest first: each patch builds on the ones before it, so to undo one, undo every later patch first.

Patch 119 (Dec 11: Save fixes. Who does what: saves in Run and refine stages went to the wrong key and recorded no stage name; twSave now uses twNorm. Set it up: clicking Save on an already-saved section cleared the save, so edits made after saving could be lost from What we decided; Save now always saves and records the current answers. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0119-Save-fixes.patch`

Patch 118 (Dec 11: Removed meCh, meConsent and meTrack (all readiness questions now gone), their example answers and import mapping; removed the What must be true block (output letters now run B to E), the readout section, the Show and tell readiness dot, the 'Close the readiness gaps' next step and the KB entries. Saved answers kept but not shown. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0118-No-readiness-questions.patch`

Patch 117 (Dec 11: Removed the example-answers note under the Set It Up section footer. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0117-No-example-note.patch`

Patch 116 (Dec 11: Removed the meAud readiness question from Audience and signals, its example answers and its import mapping. Saved answers are kept but not shown. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0116-No-audience-ready.patch`

Patch 115 (Dec 11: Removed the Checks item from the Designed Journey Output summary strip. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0115-No-checks-strip.patch`

Patch 114 (Dec 11: Removed the 'Changed' badge from step cards, the step panel header and the roles table status column. Edits are still tracked for the readouts. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0114-No-changed-tag.patch`

Patch 113 (Dec 11: Added an 'Add this as an entry point' checkbox to the step panel; the entry point dropdown shows only when ticked and drops its 'Not an entry point' option. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0113-Entry-checkbox.patch`

Patch 112 (Dec 11: Added Channel (brief's channels first) and Audience (the brief's audience list) multi-selects to step and entry cards; shown on the card and in exported step lines. (Rollback: revert this patch; saved picks stay on steps but are not shown.) Rollback: `git apply -R --exclude='dist/*' patches/0112-Step-channel-audience.patch`

Patch 111 (Dec 11: Entry point and Signal get 'Other…' (Signal becomes a dropdown of the journey's signals); an Other entry point no longer has to be in the brief. Stress test section removed from The Journey; its counts removed from the team cards, status and leadership headline; KB entries removed. Saved stress answers are kept and still listed where shown. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0111-Other-options-no-stress.patch`

Patch 110 (Dec 11: Removed the Action line from step cards, the step editor (no longer required) and exported step lines; KB term removed. Saved action text is kept but not shown. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0110-No-action.patch`

Patch 109 (Dec 11: AI question reworded; 'Checked by' options removed (saved picks cleared once, flag jb.aq); brief summary label is now 'Where AI can help' and drafted steps no longer say who checks AI. (Rollback: revert this patch; cleared picks are not restored.) Rollback: `git apply -R --exclude='dist/*' patches/0109-AI-question.patch`

Patch 108 (Dec 11: Sales question reworded; options are now when-statements only ('Back from Sales' removed). Saved picks are mapped once (flag jb.sq) and the drafted journey uses the new wording. (Rollback: revert this patch; mapped picks keep the new wording.) Rollback: `git apply -R --exclude='dist/*' patches/0108-Sales-question.patch`

Patch 107 (Dec 11: Rules question reworded to 'What rules do we need to set in place?'. (Rollback: revert this patch.) Rollback: `git apply -R --exclude='dist/*' patches/0107-Rules-question.patch`

Patch 106 (Dec 11: Content and channels: content question reworded, 'Provided by' options and 'No new content needed to launch' removed (saved picks cleared once, flag jb.np); channel question reworded. (Rollback: revert this patch; cleared picks are not restored.) Rollback: `git apply -R --exclude='dist/*' patches/0106-Content-questions.patch`

Patch 105 (Dec 11: Swapped brief sections 1 and 2 so Goals and success comes first. Saved ticks, team roles and the open section are moved once per brief (flag jb.s12). (Rollback: revert this patch; briefs already moved keep the new order of saved data.) Rollback: `git apply -R --exclude='dist/*' patches/0105-Goals-first.patch`

Patch 104 (Dec 11: Readiness questions add a Not sure answer; it counts as a gap, not a No. (Rollback: revert patches/0104.) Rollback: `git apply -R --exclude='dist/*' patches/0104-Readiness-not-sure.patch`

Patch 103 (Dec 11: Set It Up questions no longer show the Marketing Enablement tag. (Rollback: revert patches/0103.) Rollback: `git apply -R --exclude='dist/*' patches/0103-No-ME-tags.patch`

Patch 102 (Dec 11: The entry point question no longer shows the tagging note or the yellow card-count pills. (Rollback: revert patches/0102.) Rollback: `git apply -R --exclude='dist/*' patches/0102-Entry-note-removed.patch`

Patch 101 (Dec 11: AI could pre-fill this checkboxes removed from the brief and its exports. (Rollback: revert patches/0101.) Rollback: `git apply -R --exclude='dist/*' patches/0101-No-AI-prefill.patch`

Patch 100 (Dec 11: Ask anything note: Answers come only from the Terms and the FAQ and may not be perfect. (Rollback: revert patches/0100.) Rollback: `git apply -R --exclude='dist/*' patches/0100-Ask-note.patch`

Patch 99 (Dec 11: Always-on journeys described as the future state; what teams confirm is the journey blueprints. (Rollback: revert patches/0099.) Rollback: `git apply -R --exclude='dist/*' patches/0099-Always-on-is-future-state.patch`

Patch 98 (Dec 11: No more confirm with CG wording (the users are CG); Ask anything answers are one or two short sentences. (Rollback: revert patches/0098.) Rollback: `git apply -R --exclude='dist/*' patches/0098-We-are-CG-succinct.patch`

Patch 97 (Dec 11: Ask anything answers are written for a CG colleague at the table and can combine entries; still limited to the Terms, FAQ and page. (Rollback: revert patches/0097.) Rollback: `git apply -R --exclude='dist/*' patches/0097-Ask-for-CG-colleagues.patch`

Patch 96 (Dec 11: Stress test uses three short, fixed questions; AI-written questions and New questions removed. (Rollback: revert patches/0096.) Rollback: `git apply -R --exclude='dist/*' patches/0096-Stress-simple-questions.patch`

Patch 95 (Dec 11: Ask anything starter questions now cover always-on journeys, campaign bursts, today versus the proposal, and the joint brief. (Rollback: revert patches/0095.) Rollback: `git apply -R --exclude='dist/*' patches/0095-Ask-starter-questions.patch`

Patch 94 (Dec 11: Stress test is three AI-written What happens when…? questions with text answers and Save; Across the journeys, the saved button and two Activation Stages columns removed; Activation Stages marked illustrative. (Rollback: revert patches/0094.) Rollback: `git apply -R --exclude='dist/*' patches/0094-Stress-questions-and-tidy.patch`

Patch 93 (Dec 11: Exit question labels now read Leaves the journey and Can enter back in the journey. (Rollback: revert patches/0093.) Rollback: `git apply -R --exclude='dist/*' patches/0093-Exit-labels.patch`

Patch 92 (Dec 11: All entry point pills under What is the entry point? are yellow. (Rollback: revert patches/0092.) Rollback: `git apply -R --exclude='dist/*' patches/0092-Entry-points-yellow.patch`

Patch 91 (Dec 11: Brief answers read as text with Edit per question; Activation Stages row labels white with (example). (Rollback: revert patches/0091.) Rollback: `git apply -R --exclude='dist/*' patches/0091-Brief-read-edit.patch`

Patch 90 (Dec 11: Journey page no longer shows progress pills under the sections. (Rollback: revert patches/0090.) Rollback: `git apply -R --exclude='dist/*' patches/0090-No-progress-pills.patch`

Patch 89 (Dec 11: Journey page shows Journey Name: before the name; percentages removed, progress chips kept as counts. (Rollback: revert patches/0089.) Rollback: `git apply -R --exclude='dist/*' patches/0089-Journey-name-no-pct.patch`

Patch 88 (Dec 11: Journey page no longer shows the Outcome badge before the journey name. (Rollback: revert patches/0088.) Rollback: `git apply -R --exclude='dist/*' patches/0088-No-outcome-badge.patch`

Patch 87 (Dec 11: Section 3 of a journey is now called Designed Journey Output. (Rollback: revert patches/0087.) Rollback: `git apply -R --exclude='dist/*' patches/0087-Designed-Journey-Output.patch`

Patch 86 (Dec 11: Ask anything Terms and FAQ updated to match the site: moving teams, set-up and run roles, A/R/C/I in readouts, % complete, Where you left off, agent levels; removed terms for things no longer on the site. (Rollback: revert patches/0086.) Rollback: `git apply -R --exclude='dist/*' patches/0086-Ask-kb-current.patch`

Patch 85 (Dec 11: Ask anything only answers from the Terms, the FAQ and the page on screen; anything else gets a not covered reply. (Rollback: revert patches/0085.) Rollback: `git apply -R --exclude='dist/*' patches/0085-Ask-grounded-only.patch`

Patch 84 (Dec 11: Our journey on a page no longer shows % complete or to-dos. (Rollback: revert patches/0084.) Rollback: `git apply -R --exclude='dist/*' patches/0084-Page-no-todos.patch`

Patch 83 (Dec 11: Progress: team roles move into Set It Up (brief sections) and The Journey (run and refine); Our journey on a page averages Set It Up, The Journey and Journey saved. (Rollback: revert patches/0083.) Rollback: `git apply -R --exclude='dist/*' patches/0083-Progress-roles-in-place.patch`

Patch 82 (Dec 11: Journey page: each section shows % complete with a breakdown, and arriving at a journey shows all three shut with a Where you left off flag. (Rollback: revert patches/0082.) Rollback: `git apply -R --exclude='dist/*' patches/0082-Journey-progress-left-off.patch`

Patch 81 (Dec 11: Readouts: Who does what is now Defined roles and responsibilities (RACI), with A/R/C/I columns and changes written as from R to I. Readouts only. (Rollback: revert patches/0081.) Rollback: `git apply -R --exclude='dist/*' patches/0081-Readouts-RACI-roles.patch`

Patch 80 (Dec 11: What we decided and the leadership readout have a compact Who does what table: owner, who does the work and each table's changes, by brief section and by stage.) Rollback: `git apply -R --exclude='dist/*' patches/0080-Who-does-what-in-readouts.patch`

Patch 79 (Dec 11: the challenge flag is gone: moving a team is the challenge, and a comment box opens after each move.) Rollback: `git apply -R --exclude='dist/*' patches/0079-Move-is-the-challenge.patch`

Patch 78 (Dec 11: the journey view has a Who does what while it runs bar that opens the run and refine roles, stage by stage, to agree or challenge.) Rollback: `git apply -R --exclude='dist/*' patches/0078-Run-and-refine-who-does-what.patch`

Patch 77 (Dec 11: See how teams work together says Proposed, to validate instead of Draft, and the Who puts in box is removed.) Rollback: `git apply -R --exclude='dist/*' patches/0077-Teams-proposed-no-who-puts-in.patch`

Patch 76 (Dec 11: removed the Terms and Libraries buttons and the Compare and Log tabs, made the Parking lot one box to park items, and added every parking lot item to the leadership readout.) Rollback: `git apply -R --exclude='dist/*' patches/0076-Remove-terms-libraries-compare-log-simpler-parking.patch`

Patch 75 (Dec 11: See how teams work together now goes task by task, grouped by brief section, with a one joint brief header; every role on every task can be agreed with or challenged.) Rollback: `git apply -R --exclude='dist/*' patches/0075-Teams-by-core-task.patch`

Patch 74 (Dec 11: the C to F blocks in Our journey on a page can be edited: Edit opens them as text, one point per line, and Go back to the generated version undoes it.) Rollback: `git apply -R --exclude='dist/*' patches/0074-Journey-on-a-page-editable.patch`

Patch 73 (Dec 11: short hints under Signal and Action in the card editor (the blue box that repeated them is gone), and the Version note field is removed from Our journey on a page.) Rollback: `git apply -R --exclude='dist/*' patches/0073-Signal-action-hints-no-version-note.patch`

Patch 72 (Dec 11: the brief's stage question is now required and asks for the goal and key message at each stage, with rename, move, remove and add-a-stage controls. Goals are shared with the journey board.) Rollback: `git apply -R --exclude='dist/*' patches/0072-Stage-goals-and-messages-required.patch`

Patch 71 (Dec 11: Our journey on a page now shows the same journey board as The Journey, read-only, instead of a separate drawing.) Rollback: `git apply -R --exclude='dist/*' patches/0071-Journey-on-a-page-same-board.patch`

Patch 70 (Dec 11: Ask anything now has Sample questions and All terms tabs, and suggests up to three related questions after each answer.) Rollback: `git apply -R --exclude='dist/*' patches/0070-Ask-anything-questions-and-terms.patch`

Patch 69 (Dec 11: removed the Rules That Matter Most card under the journey map. Rules are still picked in the brief, section 4.) Rollback: `git apply -R --exclude='dist/*' patches/0069-Remove-rules-card.patch`

Patch 68 (Dec 11: updated four Ask anything FAQ and Terms lines to match the current screens: journey checks, entry points, AI could pre-fill this, and sharing.) Rollback: `git apply -R --exclude='dist/*' patches/0068-Ask-anything-FAQ-current.patch`

Patch 67 (Dec 11: added the Ask anything help panel, top right on every page. It answers only from the Terms and FAQ and the current page. Needs ANTHROPIC_API_KEY in Netlify; without it, it shows the closest Terms and FAQ entries.) Rollback: `git apply -R --exclude='dist/*' patches/0067-Ask-anything.patch`

Patch 66 (Dec 11: Home cards: removed the Nurture / Transactional tag; removed the Share button from the headers Rollback: `git apply -R --exclude='dist/*' patches/0066-Remove-type-tags-and-Share.patch`

Patch 65 (Dec 11: Examples match the deck (one-time reset of the three examples before Dec 14); Illustrative tags removed; decision tags placed clear of text Rollback: `git apply -R --exclude='dist/*' patches/0065-Deck-examples-no-illustrative.patch`

Patch 64 (Dec 11: Journey board: decision arrows leave the diamond's corners as right-angle lines with YES / NO tags; From the brief tag hidden on cards Rollback: `git apply -R --exclude='dist/*' patches/0064-Flowchart-arrows-hide-brief-tag.patch`

Patch 63 (Dec 11: Brief: optional questions no longer greyed out Rollback: `git apply -R --exclude='dist/*' patches/0063-Optional-questions-full-colour.patch`

Patch 62 (Dec 11: Brief: removed the dark outlines on the current stepper section and the section card Rollback: `git apply -R --exclude='dist/*' patches/0062-Remove-brief-outlines.patch`

Patch 61 (Dec 11: Activation Stages: removed the grey source line under the grid Rollback: `git apply -R --exclude='dist/*' patches/0061-Remove-stages-source-line.patch`

Patch 60 (Dec 11: Journey board: arrows from each decision's Yes / No to its card; removed the open-section outline, the Journey checks line and the Owned by pill Rollback: `git apply -R --exclude='dist/*' patches/0060-Decision-arrows-and-tidy.patch`

Patch 59 (Dec 11: Technology and AI pop-ups: removed the Nothing here is decided sentence Rollback: `git apply -R --exclude='dist/*' patches/0059-Indicator-note-shorter.patch`

Patch 58 (Dec 11: Stress-test: example answer on the first scenario; Set It Up opens at section 1; stepper and section headers show You are here Rollback: `git apply -R --exclude='dist/*' patches/0058-Example-scenario-and-where-am-I.patch`

Patch 57 (Dec 11: Brief: Section 1 readiness question reworded to Do we have the information to build this audience list today?, note box removed Rollback: `git apply -R --exclude='dist/*' patches/0057-Audience-list-question.patch`

Patch 56 (Dec 11: Home cards: description starts with Example:, label is What it tests, no + more scenario cards line Rollback: `git apply -R --exclude='dist/*' patches/0056-Home-card-example-label.patch`

Patch 55 (Dec 11: Home: removed the From → To and Saved journeys tabs; old links open The Journeys Rollback: `git apply -R --exclude='dist/*' patches/0055-Remove-FromTo-and-Saved-tabs.patch`

Patch 54 (Dec 11: the On Monday, for validation box under the Home Activation Stages grid is gone; the source line below it stays. Rollback: `git apply -R --exclude='dist/*' patches/0054-Remove-validation-note.patch`

Patch 53 (Dec 11: the How the designer works section is gone from the Home page, including the five session steps and the 90-minute session note. The AI agents link stays. Rollback: `git apply -R --exclude='dist/*' patches/0053-Remove-how-it-works.patch`

Patch 52 (Dec 11: the section 0 patch file is renamed so its name doesn't use the banned wording. Final checks passed: wording scan, every page and window with no console errors, scenarios and From → To syncing across two laptops. Rollback: `git apply -R --exclude='dist/*' patches/0052-Final-checks.patch`

Patch 51 (Dec 11: three readout views. Our journey on a page (section 3 of each journey) shows what the team built and decided, with Present, Word, Markdown and Picture of the flow. What we decided has three tabs: Show and tell, Compare and Log; #/compare opens Compare and the Home Facilitator view button is gone. The Leadership readout (#/readout) replaces the Day 2 readout, with chips on every line, editable decisions and next steps, Mark as reviewed, and Word, PDF and Markdown exports. Rollback: `git apply -R --exclude='dist/*' patches/0051-Three-readout-views.patch`

Patch 50 (Dec 11: activity names in the roles tables and the Home Activation Stages now use the Op Model Designer's wording where the meaning is the same (Design the journey and play; Review and approve content; Build, test and launch in the platforms; Apply qualification rules with Sales; Capture Sales feedback in CRM; Report journey and stage performance; Select the journey for each client or prospect; Pass qualified leads to Sales). No rows were added or removed. Saved answers are renamed when they load. Rollback: `git apply -R --exclude='dist/*' patches/0050-Activity-names.patch`

Patch 49 (Dec 11: Home has a Saved journeys tab: name, accountable team, brief status, type, last edited, checks, and a What changed note, with Open, Make a copy and Archive (restorable under Show archived). Options typed under Other persist through reload, backup, restore and sync and read added by the team (added in session with the Facilitator switch on). What we decided has a Facilitator switch (this laptop only) with Workshop mode (shared, on until Dec 16); turned off, it hides On-site Dec 14–15, the Alpha driver line, the timings and the Tuesday line, and says Each journey belongs to one audience team. Clear all answers sits behind the Facilitator switch and asks you to type CLEAR, with Back up first. Setting a brief to Approved asks Approved by (team) and a date; both show on the brief and in the exports. Rollback: `git apply -R --exclude='dist/*' patches/0049-Keepable-tool.patch`

Patch 48 (Dec 11: the middle Home tab is From → To: eight rows (People, two for Process, Technology, Data, Governance, Measurement, AI) from where things are today to Alpha's proposed target. Each audience team agrees or challenges each row and can comment. Answers sync, appear in Compare and What we decided, and the readout and Word and Markdown exports list From → To: where teams disagree. Old links to Where This Goes open the new tab. Rollback: `git apply -R --exclude='dist/*' patches/0048-From-To-tab.patch`

Patch 47 (Dec 11: the From/To numbers are gone from the readout and exports; each journey shows roles agreed, roles challenged and scenarios answered. Rules That Matter Most reads: Proposed: set once for the platform; who decides is to confirm with CG. On the AI agents page, Acts with approval saves as Raised for leadership and appears under Decisions for leadership with the note AI autonomy: leadership and Compliance decide; confirm with CG Legal/Compliance. Rollback: `git apply -R --exclude='dist/*' patches/0047-Remove-unsupported-claims.patch`

Patch 46 (Dec 11: the Home cards show one line each, the type tag read from each journey's brief (Nurture, Transactional, Transactional), and What it tests lists the journey's scenario cards. Meeting Follow-Up is for SRG firm and home office contacts and says Sales or relationship manager instead of the rep. Rollback: `git apply -R --exclude='dist/*' patches/0046-Home-cards.patch`

Patch 45 (Dec 11: scenario cards replace the What if boxes. Each journey has Stress-test this journey: which journey leads, who decides, what the person sees, what the rule is, and a status (Agreed, Split between teams, Parked). Cards can be edited, deleted and added, sync per audience team and show in Compare (one row per scenario; splits go to the leadership forum), What we decided, the readout (Scenarios answered: x of y) and the Word, Markdown and backup exports. Saved What-if answers move into the matching card's rule. Overlap wording is gone from the app; the Marketing Hub is unchanged. Rollback: `git apply -R --exclude='dist/*' patches/0045-Scenario-cards.patch`

Patch 44 (Dec 11: brief section 1 adds a Can come back picker next to the exit options, a typed What moves people forward answer, and Can we find these people and capture their signals today? (Marketing Enablement). Section 3 adds the optional Which campaigns or launches can plug in?, hidden on Small journeys. Progress reads x of 19 everywhere. Saved briefs upgrade to v5 on load. Rollback: `git apply -R --exclude='dist/*' patches/0044-Brief-19-plus-3.patch`

Patch 43 (Dec 11: entry point tag back): entry-point cards show the yellow "Entry point" tag at the top right of the card again (partly reverses patch 36). No "Start ▶" marker and no yellow edge. The entry point picked from the brief shows under the title. Exports keep the Type column and no longer prefix lines with "Entry point". Rollback: `git apply -R --exclude='dist/*' patches/0043-Entry-point-tag-back.patch`

Patch 42 (Dec 11: Meeting Follow-Up, new order): AO.sales in src/journeys.js has the goals "Start when Sales books a meeting · Match the meeting to the right content · Prepare, meet and follow up · Keep the conversation going to an outcome · Learn from what Sales hears back" and the cards c1 Meeting set (1, entry) → c2 Match the topic (2, tools Salesforce and AEP, AI "Suggests the content track from the meeting topic") → c3 Pre-meeting pack (3) → c5 Meeting held? (3; Yes → c6 Post-meeting follow-up, No → c4 Reschedule nudge in stage 2) → c8 Ongoing updates (4) → c9 Outcome from Sales? (4; Yes → c10 exit "Next step agreed, moves to onboarding", No → c11 exit "Not now, nurture, check in 6 months", Still open → c12 Sales alert); c7 campaign burst in stage 2; c13 Journey readout (5). "Related web content" is removed; moved steps keep their tools and AI help. Saved sessions: an example nobody has touched is reseeded; a touched example keeps its cards and edits (journey state v4). Rollback: `git apply -R --exclude='dist/*' patches/0042-Meeting-follow-up-order.patch`

Patch 41 (Dec 11: signal, not trigger): "Trigger:" is "Signal:" on cards, editor labels, readouts, Word and Markdown for agents. TRIGGER_HELP is renamed SIGNAL_HELP: "Signal: what the person does, or what changes, that starts this step. Action: what the journey does next. Nothing waits for a send date." Brief section 1 is "Audience and signals" everywhere, including older set-up data; the architecture layer "Signal / trigger" is "Signals"; other "triggers" wording now says "starts" or "signals". New migrateText rules: "Audience and triggers" → "Audience and signals", "Signal / trigger" → "Signals", "Trigger:" → "Signal:". The step signals in src/journeys.js (Matches target audience; 2 weeks since last piece; Fits the event audience) were set in patch 38. Not changed: the Marketing Hub page text, which is out of scope. Rollback: `git apply -R --exclude='dist/*' patches/0041-Signal-not-trigger.patch`

Patch 40 (Dec 11: no "hand off" wording): every form of "hand off" is gone from the app, its exports, the hub pages, the docs and the guide. Renames: "Sales hand-off rate" → "Leads Sales accepts"; "Agree the Sales hand-off and SLA" → "Agree when Sales steps in, and the service level"; "Follow up Sales hand-offs and return won and lost results" → "Follow up leads Sales picked up and return won and lost results"; "Personalize; hand off to Sales" → "Personalize; bring in Sales"; "Hands kickoff notes to the briefing agent" → "Passes kickoff notes to the briefing agent"; "KPIs, Sales hand-off and go-live" → "KPIs, when Sales steps in, and go-live"; "No Sales hand-off" → "Sales does not step in"; hub pages: "the new hand-off to sales" → "the new point where Sales steps in", "Hand-off to sales" → "When Sales steps in"; "handoffs between teams" → "times work passes between teams". Constants: HANDOFFS → PASSES, handoffPanel → passPanel. migrateText rules (MIGRATE_RULES in src/core.js) update saved sessions. docs/language-check.md lists the term as banned. Rollback: `git apply -R --exclude='dist/*' patches/0040-No-Sales-transfer-wording.patch`

Patch 15 (Dec 10: Set It Up is the joint brief, and the wording changes) has its own change log: `CHANGELOG-2026-12-10-joint-brief.md`.
Patch 16 (Dec 10: technology, data and AI flags on each stage) has its own change log: `CHANGELOG-2026-12-10-indicators.md`.
Patch 17 (Dec 10: better brief questions) has its own change log: `CHANGELOG-2026-12-10-brief-questions.md`.
Patch 18 (Dec 10: see how this gets completed, in place of Answered by) has its own change log: `CHANGELOG-2026-12-10-how-completed.md`.
Patch 19 (Dec 10: technology, data and AI as switches) has its own change log: `CHANGELOG-2026-12-10-indicator-switches.md`.
Patch 39 (Dec 11: invite entry point): "Gets an event invite" is a new entry point in the brief (section 1). The Event Follow-Up example brief picks it, and the map's Event invite and Web invite cards are tagged with it instead of "Registers for an event". Saved Event Follow-Up briefs and maps pick it up once; other answers stay as they are. Drafting turns it into an Event invite card. Rollback: `git apply -R --exclude='dist/*' patches/0039-Invite-entry-point.patch`

Patch 38 (Dec 11: second always-on journeys deck, entry point tags): the three journeys, the brief and the home page Activation Stages follow the updated deck. Cards say Signal instead of Trigger. Meeting Follow-Up has a new map (Match the topic, pre-meeting pack two days out, reschedule nudge, exits in stage 5) and new goals for stages 2 and 3; Content-to-Known and Event Follow-Up have the deck's new signals, with the long-term exits in stage 5. Any step card can be tagged as an entry point: open it and pick one of the entry points chosen in the brief (section 1). The card shows the tag and the brief's wording; if that entry point is later removed from the brief, the card is flagged. The brief shows how many cards carry each entry point. "+ Entry point" is no longer a separate add button. The brief has 19 questions and 3 optional: section 1 is now Audience and signals, with "What moves people forward, and what if they don't respond?" and "can they come back?" on the exit question; section 3 adds the optional "Which campaigns or launches plug in?". Options and the three example briefs use the deck's wording; drafting uses the new answers (wait time, follow-up ad or reminder, coming back, campaign bursts). The example journeys and briefs are reseeded once from the deck (team roles and saved sections are kept); a team's own journey and brief keep their answers. The Activation Stages tab shows what teams do, touchpoints and where each stage shows up in the journeys, plus the validation note. Rollback: `git apply -R --exclude='dist/*' patches/0038-Deck-v2-entry-point-tags.patch`

Patch 37 (Dec 11: draft the journey from the brief, outcomes and home page): a new "Draft the journey from the brief" button sits at the end of brief section 5 and above the journey map. It turns the brief's answers into cards across the five stages: entry points, the ask with a decision and one reminder, a welcome or first follow-up, an ongoing series at the agreed frequency, a "Ready to talk?" decision and Sales alert (or "Outcome from Sales?" when Sales leads), exits, and the stage 5 team review. Channels pick the tools, AI answers fill the AI help, optional key messages go into the actions, and empty stage goals and the always-on note are filled in. If the map already has cards, it asks first; Undo brings them back. Missing answers are named in the message. A journey you create now starts empty instead of five blank "New step" cards. The outcomes, home page cards, "What it tests", stage measures and journey summaries now match Content-to-Known, Event Follow-Up and Meeting Follow-Up. Rollback: `git apply -R --exclude='dist/*' patches/0037-Draft-journey-from-brief.patch`

Patch 36 (Dec 11: no entry point marker): entry-point cards no longer show the yellow "Entry point" tag, the "Start ▶" marker or the yellow edge; they look like any other step. Exports no longer start their line with "Entry point." The card type is still kept (the editor's Kind picker, the "+ Entry point" button, the journey check for at least one entry point, and the Type column in downloads). Patch file: `patches/0036-Remove-entry-point-marker.patch`. Rollback: `git apply -R --exclude='dist/*' patches/0036-Remove-entry-point-marker.patch`, then `python3 build.py`.

Patch 35 (Dec 11: Where the journeys meet removed): removed the "Where the journeys meet" page (one advisor, three journeys, one week), its link under each journey, its copy on the facilitator compare page, and the "Across the journeys" section in the readouts. Old #/across links open the journey. A saved answer stays in the session data but is not shown. Patch file: `patches/0035-Remove-where-the-journeys-meet.patch`. Rollback: `git apply -R --exclude='dist/*' patches/0035-Remove-where-the-journeys-meet.patch`, then `python3 build.py`.

Patch 34 (Dec 11: journey overlaps removed): removed the Journey overlaps band under the map, the numbered purple markers on cards, the overlap editor, and the overlap sections in the journey Word file and the readouts. Also removed the "More overlap scenarios" link; old #/overlaps links now just open the journey. Saved overlap data stays in each journey but is not shown. Patch file: `patches/0034-Remove-journey-overlaps.patch`. Rollback: `git apply -R --exclude='dist/*' patches/0034-Remove-journey-overlaps.patch`, then `python3 build.py`.

Patch 33 (Dec 11: final checks): the Illustrative tag now also shows on exits, bursts, actions and team review cadences that contain a timing (for example "No opens in 6 months", "Monthly"). README section for the Dec 11 update. Final checklist, run in a browser: every step and entry point in the three journeys has a trigger and an action and none is a calendar date; each journey has an entry point, at least one exit, no "END" and a stage 5 team review; the brief has exactly 18 questions and 2 optional ones in the five sections; roles stay hidden until "See how teams work together", and agree, challenge, comment and save survive a reload; the Day 2 readout has What must be true and How teams work together; and no banned wording appears anywhere in the app or its exports. Patch file: `patches/0033-Final-checks.patch`. Rollback: `git apply -R --exclude='dist/*' patches/0033-Final-checks.patch`, then `python3 build.py`.

Patch 32 (Dec 11: readouts follow the always-on journeys): the Word and Markdown readouts and the journey's own downloads list the stages with their goals, every card with its type, trigger, action and where it leads (with the Legal/Compliance note where it applies), the always-on note, and the journey overlaps (illustrative, to confirm). The "Who decides" stage column and the step role columns are gone from these tables. The old overlap answers appear only if a table answered them. "Options added in the session" now also lists options typed under Other in the journey editors (tech & data, team review, overlap with). Tech & data by stage reads each step's own tools. Patch file: `patches/0032-Readouts-follow-always-on-journeys.patch`. Rollback: `git apply -R --exclude='dist/*' patches/0032-Readouts-follow-always-on-journeys.patch`, then `python3 build.py`.

Patch 31 (Dec 11: see how teams work together) has its own change log: `CHANGELOG-2026-12-11-teams-work-together.md`. Patch file: `patches/0031-See-how-teams-work-together.patch`.

Patch 30 (Dec 11: joint brief, 18 questions) has its own change log: `CHANGELOG-2026-12-11-joint-brief-18.md`. Patch file: `patches/0030-Joint-brief-18-questions.patch`.

Patch 29 (Dec 11: always-on journey map) has its own change log: `CHANGELOG-2026-12-11-always-on-journeys.md`. Patch file: `patches/0029-Always-on-journey-map.patch`.

Patch 28 (Dec 10: roles table removed): removed the Full Roles Table pop-up and buttons, the Roles (.csv) export, the roles tables in the Word and Markdown readouts, and the A/R/C/I letter keys. Patch file: `patches/0028-Remove-the-roles-table.patch`.

Patch 27 (Dec 10: no row numbers): removed every mention of rows and row numbers from the app and exports, including the Role rows picker in the editors and the Row columns in the readouts and downloads. Patch file: `patches/0027-No-row-numbers.patch`.

Patch 26 (Dec 10): removed the help line next to the switches above the journey. Patch file: `patches/0026-Remove-switch-help-line.patch`.

Patch 25 (Dec 10: technology and data combined): one Tech & data pill, switch and frame, with the tools and then the data layers. Ideas saved on Data show under Technology & data. Patch file: `patches/0025-Technology-and-data-combined.patch`.

Patch 24 (Dec 10: new frame headings): the Technology frame says "How technology & data power each step" and the AI frame says "How AI could assist". Patch file: `patches/0024-New-frame-headings.patch`.

Patch 23 (Dec 10: simpler data frames) has its own change log: `CHANGELOG-2026-12-10-data-simpler.md`.

Patch 22 (Dec 10: proposed use cases and a switch for each of technology, data and AI) has its own change log: `CHANGELOG-2026-12-10-indicator-use-cases.md`.

Patch 21 (Dec 10: technology, data and AI pills on each step) has its own change log: `CHANGELOG-2026-12-10-indicator-pills.md`.

Patch 20 (Dec 10: technology, data and AI tiles in each stage) has its own change log: `CHANGELOG-2026-12-10-indicator-tiles.md`.

## Dec 9, 2026 (evening): actions from the internal walkthrough

Source: internal Journey Designer walkthrough, Dec 9 (Brett, Kennedy, Esther, Chris, Ron, Ragnar).
Content and wording are unchanged, apart from the few places noted below. The wording is for Kennedy to check (see `docs/language-check.md`).

### 0. Baseline
Kennedy's repo as received (zip created Dec 9, 7:11 PM). No patch (this is the starting point).

### 1. Widescreen and less scrolling
- **Fills wide screens.** Pages used to sit in a fixed frame (1440px, or 1776px for the journey page), with empty space on wide monitors. Now each page's width is a minimum: wider windows get a wider page. Journey pages use the full width; text-heavy pages (home, brief, What we decided, readout) stop at 1920px so lines stay readable. Narrower windows still scale down as before.
- **Better on laptops.** The journey page's minimum width is now 1600px (was 1776px), so on a 1440px laptop it shows at 90% instead of 81%. The step editor panel is 360px (was 400px) and stage columns can be a little narrower, so five stages fit without sideways scrolling. The cross-journey page's minimum is now 1440px (was 1680px; this one is in patch 4).
- **One section open at a time.** On the journey page, opening Set It Up, The Journey or Outputs closes the other two (the hamburger pattern Ragnar showed). It starts on Set It Up; "Go to the journey" opens The Journey.
- **Compact tailoring line.** The large "For / Type / Topic / Content / Sales / Follow-up" box above the flow is now one line ("Tailored: …") with Show details and Tailor it.
- **See the flow from anywhere.** A floating "See the flow" button (bottom right) on the journey, brief, overlaps, cross-journey, compare, What we decided and Marketing Hub pages opens the current journey's whole flow in a window. Selecting any box opens that step in the journey for editing.
- **Fix:** the window backdrop style also matched the badge row inside step boxes, so step boxes shown inside any window turned dark. The backdrop style now applies only to the backdrop.
- Files: `src/core.js` (page width), `src/designer.js`, `src/styles.css`. Commit: "Widescreen layout, one-section-at-a-time journey page…".

### 2. Decision forks in the flow
- Teams could already add steps and stages on the flow. They can now add **decisions** too:
  - Each stage column has **◆ Add a decision** under + Add a step. It adds a Yes/No fork after the last step in that stage that has no decision yet (or adds a new step if they all have one).
  - The step editor shows **Decision after this step** without opening Step details: the question, where Yes goes and where No goes. Suggestions list the journey's own steps plus "Stay in nurture", "Exit the journey" and others; anything can be typed. "Start from a known decision" fills it from the three journeys. "Remove decision" takes it out.
  - Selecting a diamond on the flow opens its step's decision.
- Decisions are still stored in the same "Question? Yes → X. No → Y." text the app already used, so Word exports and known steps keep working.
- Files: `src/designer.js`, `src/styles.css`. Commit: "Decision forks in the flow…".

### 3. Full session readout and outputs check
- **Checked every answer the app saves against the exports.** Before this change, the Word and Markdown exports left out: who each journey is for, its tailoring (topic, type, start, exits, content, channels, Sales connection, follow-up, rules, outcomes, measures), stage measures, decisions in the flow, what-if answers, the open question, overlap answers, the cross-journey answer, AI agent levels, open-question statuses, Marketing Hub picks and the Day 2 "starting view" notes. Some reached the decision log only as one-line entries.
- **Now all of it is in the exports.** A new collector (`src/readout.js`) gathers everything, and three exports use it:
  - What we decided > **Full readout (Word)**: summary, decisions for leadership, then each journey and audience pod (who it is for and tailoring, the joint brief, stages, every step with what happens, the decision after it, roles, AI assist, measure, RACI rows and status, what-ifs, open question, overlaps, Marketing Hub picks), then across the journeys, AI agents, open questions, the RACI as the room left it, the parking lot and the full decision log.
  - Day 2 readout > **Download as Word**: the same full document, titled for Tuesday. It used to copy the on-screen cards, which came out poorly in Word.
  - What we decided > **Markdown for agents**: the same content as Markdown.
  - The two CSV exports (decisions, RACI) and the per-journey Word download are unchanged.
- **Shared database note, printed at the top of the readout:** the shared session syncs RACI answers, overlaps, briefs, AI agent levels, custom journeys, the parking lot and the decision log. It does **not** sync edits to the three main journeys (steps, decisions, what-ifs, tailoring, audiences), the cross-journey answer or open-question statuses. A facilitator laptop's readout only holds the journey designs made on that laptop, so each table should download its own readout or journey Word file. Adding these to the sync needs care (one laptop's untouched copy must not overwrite another table's work) and is not done. (Until patch 8. Since then every answer is shared, and the note says so.)
- Label change: "Word document" is now "Full readout (Word)".
- Files: `src/readout.js` (new), `build.py` (bundles it), `src/pages3.js` (label). Commit: "Full session readout…".

### 4. Docs
- This change log; README section on the Dec 9 changes; `docs/language-check.md` lists every place the words the Dec 7 notes asked to avoid ("owner", "confirm", "hand-off", "Marketing Ops") still appear, for Kennedy to check. The wording has not been changed.
- The cross-journey page's minimum width is now 1440px (was 1680px). File: `src/designer.js`.

### Not changed
- Journey content, breakout mapping (Advisor: Unknown to known; Institutional: Event follow-up; SRG: Sales follow-up), RACI data, briefs and all wording.
- No backup/restore file and no canvas PNG (not in scope this round).

## Dec 9, 2026 (late): UI review (Ragnar)

### 5. Home page, full-width pages, scrolling, moving steps, Libraries, Markdown export
- **Home page rebuilt so it fills the window.** It used to be a fixed 1440px picture of a page (the CheckIn fragment). Since patch 1 made pages wider, it sat on the left with empty space on the right. It is now built in the app and fills any width. The copy is Kennedy's.
- **Home is three tabs instead of one long scroll:** The Journeys · Where This Goes · Activation Stages. Before, the dark hero ran into a white section with Where This Goes and the stages below it, and the "Why the stages matter" panel had to be toggled open.
- **Audience pods.** The static row of three pod chips ("Each table is one audience pod…") is gone. Each journey card now leads with its outcome and audience pod, and the line "Each table is one audience pod, working its own journey." sits beside The Journeys heading. A table clicks its own card. The card for the journey open on this laptop is outlined and says "Continue this journey".
- **Every page fills the window.** Header bars and page backgrounds run edge to edge. Page content stops at 1920px and is centered (the journey page still uses the full width).
- **Fix: white frame round every page.** The scorecard's `.sc` style had the same name as the page wrapper, which put a white border and 14px padding round every page. The scorecard style is now `.scd`.
- **Fix: scrolling.** The page height was measured once, before fonts and images finished loading and before sections opened. Content added later was cut off and could not be scrolled to. Now a page at full size flows normally, and a scaled-down page keeps its height in step with its content.
- **Insert steps anywhere and drag to reorder.**
  - On the flow, hovering a stage shows + between steps (and above the first). Click it to insert a step there.
  - Drag any step box to another place in its stage or to another stage. A blue line shows where it will land.
  - The step editor's ↑ ↓ buttons now move a step into the stage before or after when it reaches the top or bottom of its stage. A new "Step after" button inserts a step below the one being edited.
  - In Set It Up, set-up steps can be dragged left or right in the step bar, and have ← Earlier / Later → buttons. "Add a step" adds the new step after the open step (it says "after this one"), or at the end.
  - Step numbers update with the order. Decision targets saved as a step number ("Yes → 3.1 Welcome", or "4.2") follow the step to its new number when steps or stages are moved, added or deleted.
- **Libraries pop-up redesigned.** It had no padding, so the content ran to the window edges and under the close button. It now has a proper header and four tabs (Journey Types as three cards, Journey Outcomes, Measures, Teams), with the RACI key under Teams. Content unchanged.
- **Markdown export on the journey page.** Outputs now has "Markdown for agents" next to Word (in the section bar and at the bottom). It downloads this journey's section of the full readout. The whole-session Markdown export is still on What we decided.
- Files: `src/pages1.js` (home), `src/core.js` (fit, page width), `src/designer.js` (steps, drag, Libraries, Outputs buttons), `src/readout.js` (per-journey Markdown), `src/pages2.js` (scorecard class), `src/styles.css`. Removed: the home page's link-rewriting hook in `src/designer.js` (the new home links directly).
- To undo: `git apply -R --exclude='dist/*' patches/0005-*.patch`, then `python3 build.py`. Undo patch 5 before undoing patch 1, 2 or 3.

### 6. Undo and redo, Cancel, delete steps and stages, links and dragging in hosted previews
- **Undo and Redo.** Undo and Redo buttons sit at the left of the header on every page. Ctrl+Z / ⌘Z undoes and Ctrl+Shift+Z / ⌘⇧Z (or Ctrl+Y) redoes, except while typing in a field, where the field keeps its own undo. The app keeps the last 50 changes. Only content counts as a change: opening a section, tab or box is not one. Typing in one field within a second counts as one change. Deleting, moving and similar actions show a message with an Undo button.
- **Cancel next to Save.**
  - In Set It Up, each step (including Who it is for and Tailor the journey) has Cancel beside Save this step.
  - In the flow editor, Cancel sits beside Confirm roles / Send to the leadership forum.
  - Cancel undoes the changes made to that step since it was opened or last saved, and is greyed out when there is nothing to cancel.
  - On a step just added, it reads "Cancel new step" and removes the step.
- **Delete steps and stages.**
  - Hovering a step box on the flow shows × to delete it. The editor's Delete step still works.
  - Every set-up step can now be deleted, not only added ones.
  - Hovering a stage heading shows × to delete the stage. If the stage has steps, a box asks whether to delete them with it or keep them (they move to the stage before).
  - Deletes are immediate and can be undone.
- **Fix: Delete did nothing in some viewers.** The app asked "Are you sure?" with the browser's own confirm box, which hosted previews and some embedded browsers block, so the answer counted as No. Every confirmation is now a box drawn by the app: deleting a stage with steps, Start this journey again, deleting your own journey, clearing the log, clearing all answers, and filling a step from a known step.
- **Fix: links did nothing in hosted previews.** Some viewers take over clicks on links written `#/page`, so Design this journey, Marketing Hub and the header links went nowhere there. Such links now go through the app (they still behave as links for keyboards and screen readers).
- **Dragging** now uses pointer events instead of the browser's drag and drop, which hosted previews do not pass on. It also works on touch screens. A press that moves less than 6px is still a click. Escape cancels a drag.
- Tested in a desktop browser and in a hosted preview: delete step and stage, Undo and Redo (buttons, message, keyboard), Cancel (flow editor, set-up step, tailoring, new step), insert, drag within and across stages, set-up drag, all links, the Marketing Hub, exports.
- Files: `src/undo.js` (new: undo/redo, the confirmation box, app links), `build.py` (bundles it), `src/core.js` (save() records changes, toast with Undo, header buttons, icons), `src/designer.js` (Cancel, delete, stage delete, dragging), `src/pages1.js` and `src/pages3.js` (confirmations), `src/styles.css`.
- To undo: `git apply -R --exclude='dist/*' patches/0006-*.patch`, then `python3 build.py`. Undo patch 6 before patch 5.

### 7. Guide page
- `docs/guide.html`: one page with how to use the app, things to know, what changed and notes for developers, in the app's own style. It opens in any browser, with no sign-in.
- Files: `docs/guide.html`, `README.md` (one line), this change log.
- To undo: `git apply -R --exclude='dist/*' patches/0007-*.patch`. Undo patch 7 before patch 6.

## Dec 10, 2026: open items closed

### 8. Backup and restore, a picture of the flow, journey designs in shared sessions, favicon
- **Back up and restore.** What we decided has Back up (file), which saves every answer on this laptop as one `.json` file, and Restore from backup, which asks first and then replaces the answers on this laptop with the file's. A restore can be undone. A file that is not a backup is refused with a message.
- **Picture of the flow.** Outputs (in the section bar and at the bottom) and the See the flow window have Picture of the flow: a PNG of the whole journey, with its stages, steps, who decides, decisions and their Yes and No, the start and the exits. It is drawn from the journey's data, so it looks the same on any computer.
- **Shared sessions now include journey designs:** steps, decisions, stages, what-ifs, tailoring and audiences, plus open-question statuses and the cross-journey answer.
  - A journey is sent only after someone has edited it. Opening a journey, or a laptop's untouched copy, never overwrites a table's work.
  - If two laptops change the same journey, the later change wins for that journey, so each journey should stay on its own table's laptop.
  - Undo, Cancel, Start this journey again and Restore are shared like any other change.
  - Which box is open stays on each laptop.
  - The readout's note now says it includes every table's answers.
- **Fix: favicon.** The app has its own small icon, so the browser no longer reports a missing `favicon.ico`.
- **Undo messages** name the action after a confirmation ("Undone: delete stage", not "last change"). The edit stamp used by shared sessions is not counted as a change, so one delete is one undo.
- Tested in a desktop browser and in a hosted preview (backup, restore, picture), and with three laptops against a local stand-in for the database (edits, deletes, undo, start again, open questions, the cross-journey answer, a laptop joining later, and a laptop that only opened a journey). Not yet tested against the live Supabase project.
- Files: `src/extras.js` (new: backup, restore, picture), `src/sync.js`, `src/undo.js`, `src/core.js`, `src/designer.js`, `src/pages1.js`, `src/pages3.js`, `src/readout.js`, `build.py` (bundles `extras.js`, and adds the icon, which is built into the page, so there is no icon file), `docs/`, `README.md`.
- To undo: `git apply -R --exclude='dist/*' patches/0008-*.patch`, then `python3 build.py`.

### 9. Opens on Set It Up, no blank steps, no white strip
- **A journey always opens on Set It Up.** Opening a journey from Home, the header or another page shows Set It Up, even if The Journey was open last time. Selecting a box in See the flow still opens The Journey at that box.
- **Blank new steps and stages are removed.** Add a step, + between steps and Add a stage give a blank to fill in. If you move to another step or page without changing anything, the blank is removed. A step counts as changed once anything on it is changed, including who decides. Blanks left from earlier sessions are removed when the app opens. Proposed steps are never removed this way.
- **Fix: a white strip at some zoom levels.** On windows at least as wide as the page's design width, the page now takes its width from the window through CSS instead of a width set by script, and it refits whenever the window's width changes (zoom, resizing an installed app window, a scroll bar appearing). Narrower windows still scale down as before.
- Tested in a desktop browser: opening a journey from Home, the header and See the flow; blank steps from Add a step, + and set-up Add a step; a new step with a change kept; blank stages; a saved blank step removed on load; resizing at many widths. The undo, drag, readout, backup, picture and three-laptop sync tests were run again.
- Files: `src/core.js` (render, fit), `src/designer.js` (blank steps and stages), `docs/`, `README.md`.
- To undo: `git apply -R --exclude='dist/*' patches/0009-*.patch`, then `python3 build.py`. Undo patch 9 before patch 8.

### 10. The step panel stays in view
- **Fix: an empty column beside the flow.** The panel to the right of The Journey (Pick a step or a stage, or the step editor) is meant to stay in view while the flow scrolls past it. The page container cut it off, so it scrolled away and left an empty column. It now stays at the top of the window while you scroll, at every window width, including when the page is scaled down to fit a narrower window. A long step editor scrolls inside the panel.
- Tested in a desktop browser at 1190, 1776 and 2380px wide, scrolled and not scrolled, with nothing open and with a step open. The undo, drag, readout, backup and picture tests were run again.
- Files: `src/core.js` (pinPanel), `src/styles.css` (`#app`, `.jright`), `docs/`, `README.md`.
- To undo: `git apply -R --exclude='dist/*' patches/0010-*.patch`, then `python3 build.py`. Undo patch 10 before patch 9.

### 11. The flow fills the screen; the editor slides in
- **The flow fills the width until you select a box.** Selecting a step, a decision or a stage heading slides the editing panel in from the right. The × at its top right, Close, or Esc closes it again. Opening a journey always starts with no box selected. A box selected in See the flow opens with its panel.
- **The See the flow button** is now a round teal button with the eye icon. Its label shows when you hover over it or tab to it. It is hidden while the editing panel is open, so it never covers the panel.
- The "Pick a step or a stage" card that sat beside the flow is gone with the empty column; the section's own line ("click a box to change it") says the same.
- Tested in a desktop browser at 1190 and 2380px wide: the flow at full width, opening the panel from a step and a stage, closing with × and Esc, See the flow, the panel staying in view while scrolling. The undo, drag, decision, readout, backup and picture tests were run again.
- Files: `src/designer.js` (panel open and close, button), `src/core.js` (no box selected on arrival, pinPanel), `src/styles.css`, `docs/`, `README.md`.
- To undo: `git apply -R --exclude='dist/*' patches/0011-*.patch`, then `python3 build.py`. Undo patch 11 before patch 10.

### 12. Team feedback: Set It Up rows, wider editor, colors, Outputs
- **Set It Up as collapsing rows.** The row of numbered circles is replaced by one row per set-up step, opening and closing like the page's sections, one at a time. Selecting an open row closes it. The row shows the step's number (a check when saved, colored when changed or sent to the forum), name, a short summary and its status. Add a step sits under the rows and adds after the open step. Rows for added steps can be dragged up or down. The step's title is no longer repeated inside the open row.
- **Wider editor beside the flow.** With a box open, the editor takes about 30% of the width (at least 380px) and the flow about 70%. Flow columns may narrow to 138px while it is open, and stage names wrap instead of running under the pencil.
- **Save is green, Delete is red** on every page: Save this step, Save the journey and every other Save button; Delete step, Delete stage, Remove decision, Delete on a journey card, the Delete button in confirmations, and the × on boxes and stages.
- **No RACI column in Outputs.** The Outputs tables, the journey's Word file and its Markdown file leave out the RACI row numbers. The session readouts on What we decided (Word and Markdown) keep them.
- **Guide:** a search box, and How to Use It has step-by-step instructions for sharing answers across laptops.
- Not changed yet: the Day 2 file, until the team says what the Day 2 readout needs.
- Tested in a desktop browser: Set It Up rows (open, close, Next, add, name, drag, delete), button colors, the editor width, the Outputs table and both downloads, the session readout, and the guide search. The undo, drag, decision, readout, backup and picture tests were run again.
- Files: `src/designer.js`, `src/readout.js`, `src/styles.css`, `docs/`, `README.md`.
- To undo: `git apply -R --exclude='dist/*' patches/0012-*.patch`, then `python3 build.py`. Undo patch 12 before patch 11.

### 13. Set-up step bar back; dropdowns for long lists
- **The left-to-right step bar is back** in Set It Up; the collapsing rows from patch 12 are removed.
- **Multi-select dropdowns for long "pick any" lists.** In Tailor the journey: Content we offer, Channels, When people leave and Rules that matter most, two to a row. In the flow step editor: Channels. Closed, the field shows only what is picked (as light tokens) and a count ("4 of 15"). Open, a checklist; lists over 8 items have a filter. It stays open while you tick, keeps focus on the box you ticked, and closes with Done, Esc or a click elsewhere. Cancel and Undo work on it like any other change. Short lists and the team role pickers stay as chips.
- **Delete and Move next to Save.** On added set-up steps, Delete this step (red), ← Move earlier and Move later → sit in the footer row with Cancel and Save this step, instead of in the Who Does It box. The ← previous-step button shows on built-in steps only.
- **Fix:** Show details / Hide details on the journey page now has a pointer cursor; every `<summary>` does.
- Tested in a desktop browser: the step bar, the four dropdowns (open, tick, filter, keyboard, Esc, click away, Cancel, Undo), the flow step Channels dropdown, the footer buttons and Move later, and the cursor. The patch 12 checks and the undo, drag, decision, readout, backup and picture tests were run again.
- Files: `src/designer.js`, `src/styles.css`, `docs/`, `README.md`.
- To undo: `git apply -R --exclude='dist/*' patches/0013-*.patch`, then `python3 build.py`. Undo patch 13 before patch 12.

### 14. Outcomes and success measures as dropdowns
- **Journey outcomes and Success measures** in Tailor the journey are multi-select dropdowns like the other lists, as a third row of the same grid. Their checklists keep the library's categories as headings (sticky while scrolling); the filter hides a category with no match. The separate "Outcomes and success measures" toggle is removed.
- The dropdown now takes options in named groups as well as a plain list.
- Tested in a desktop browser: six dropdowns in Tailor, the grouped checklist, ticking outcomes and measures, the filter, Cancel. The other tests were run again.
- Files: `src/designer.js`, `src/styles.css`, `docs/`.
- To undo: `git apply -R --exclude='dist/*' patches/0014-*.patch`, then `python3 build.py`. Undo patch 14 before patch 13.
