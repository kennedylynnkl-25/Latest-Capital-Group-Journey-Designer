# MAP Journey Designer

Interactive workshop app for the Capital Group Marketing Activation Program. Tables (Advisor, Institutional, SRG) set up a journey, challenge who decides each step, work through the scenario cards, write the brief and log decisions. What we decided compares every table's answers, and the Leadership readout pulls the session together.

The built app is in `dist/`: `dist/index.html` plus `dist/hub/`, the illustrative Marketing Hub shown on the Run and tune tab. Deploy it on Netlify (below), or open `dist/index.html` in a browser.

## Dec 11 update: always-on journeys

The three example journeys, the joint brief and the team roles now follow the always-on journeys deck (patches 29 to 33):

- **Three readout views** (`src/views.js`):
  - **Our journey on a page**: section 3 of each journey. Header strip, the flow picture, what changed from the example, what we agreed, what must be true, still open (each with Raise to leadership) and the full brief. Present, Word, Markdown for agents and Picture of the flow.
  - **What we decided**: Show and tell (a tile per journey, Present the journeys, Across the journeys), Compare (roles by brief section, scenarios, From → To rows and AI levels raised; Splits only by default; with the Facilitator switch on, Rule, Park or Send to leadership) and Log (decision log with filters, parking lot, roles status, exports). `#/compare` opens Compare.
  - **Leadership readout** (`#/readout`): headline, decisions for leadership by dimension, what the teams built, what held and what didn't, what must be true before build and next steps. Every line has a chip (Agreed by the teams, Ruled by the forum, Alpha proposal, To confirm with CG). Opens as Draft · Alpha review until Mark as reviewed. Present, Word, PDF and Markdown.
- **Saved journeys** (`src/keep.js`, tab removed from Home in patch 0055): lists every journey with its accountable team, brief status, type, last edit and whether its checks pass. Open, Make a copy, Archive (journeys a team made; Show archived restores them) and a What changed note. Approving a brief asks who approved it and when.
- **Facilitator switch and workshop mode** (`src/keep.js`): on What we decided. The Facilitator switch is stored on that laptop only and shows Workshop mode and Clear all answers (type CLEAR, with Back up first). Workshop mode is shared and on until Dec 16; turned off, onsite wording (dates, timings, tables, the Alpha driver) is hidden or reworded so CG can keep using the tool.
- **From → To** (`src/fromto.js`, tab removed from Home in patch 0055; earlier answers still show in Compare and the readout). Eight rows (People, Process, Technology, Data, Governance, Measurement, AI) from what we heard today to Alpha's proposed target, to confirm with CG. Each audience team agrees or challenges each row with a comment; answers sync and show in Compare, What we decided, the readout and the exports.
- **Stress-test this journey** (`src/scenarios.js`): scenario cards under each journey map. Each asks which journey leads, who decides, what the person sees and the rule, with a status (Agreed, Split between teams, Parked). Teams can edit, delete and add cards. Answers sync per audience team and appear in Compare, What we decided, the readout and every export.
- **Journey map** (`src/journeys.js`, `src/designer.js`): five stages with a goal each; step cards with a required signal and action; entry points, decisions, exits, campaign bursts and stage 5 team reviews; journey checks; and the always-on loop. (The journey overlaps band was removed in patch 34.) The examples are Content-to-Known, Event Follow-Up and Meeting Follow-Up.
- **Joint brief** (`src/brief.js`): six header fields, five sections, 19 questions and 3 optional ones (patch 38); Marketing Enablement status and note; Partly and No answers feed What must be true.
- **See how teams work together** (`src/teams.js`): roles per brief section in four lanes, with agree, challenge, drag to propose, comments and save. Day 2 lists contested roles first.
- Every pick-many list ends with Other; what people type stays for the session, tagged "added in session", and is exported. Timings show an Illustrative tag, and consent and approvals say "Confirm with Legal/Compliance".

- **Draft the journey from the brief** (patch 37, `src/brief.js`): one button builds the map from the brief's answers; a new journey starts empty. Outcomes and the home page cards match the three journeys.

- **Entry point tags** (patch 38, `src/designer.js`): any step can be tagged with one of the entry points picked in the brief. The journeys, brief and Activation Stages follow the updated deck.

Details and rollback notes: `CHANGELOG-2026-12-11-always-on-journeys.md`, `CHANGELOG-2026-12-11-joint-brief-18.md`, `CHANGELOG-2026-12-11-teams-work-together.md` and `CHANGELOG.md`.

## Dec 10 update: Set It Up is the joint brief

Set It Up is now the joint brief from `docs/Simulator_Brief_Spec_2026-12-10.md`: header fields, then five sections of multi-select questions, each with Other, Answered by and an AI could pre-fill this checkbox. The wording across the app now says Audience team, Marketing Operations, roles table, Nurture and Transactional. What changed and how to undo it: `CHANGELOG-2026-12-10-joint-brief.md`.

## Dec 10 update: technology, data and AI pills

Each pre-filled step box has thin pills: Tech & data (light orange) and AI (seafoam, with a sparkle). Above the journey, each one has its own switch (Technology and Data were combined in patch 25). Selecting a pill opens a frame with the proposed use cases for that step, marked Proposed, plus a box for adding another idea. Added steps and stages stay blank. Details: `CHANGELOG-2026-12-10-indicator-use-cases.md` (patch 22) and `CHANGELOG-2026-12-10-indicator-pills.md` (patch 21).

## Dec 10 update: see how this gets completed

Replaced on Dec 11 by See how teams work together (above). Details of the earlier version: `CHANGELOG-2026-12-10-how-completed.md`.

## Dec 10 update: better brief questions

The brief adds a journey size, review dates and links, and new questions: the problem it solves, what we know, what to test, key messages by stage, clients and servicing, review rounds and who runs it after launch. What changed and how to undo it: `CHANGELOG-2026-12-10-brief-questions.md`.

## Dec 10 update: technology, data and AI flags

Each stage on the journey has three flags (Tech, Data, AI) that open their detail in the right-hand panel: tools per team (with Other), data layers with status badges and notes (`docs/data-indicators.md`), and what AI can do and who checks it. Stages a team adds start empty. All three are in the readouts. What changed and how to undo it: `CHANGELOG-2026-12-10-indicators.md`.

## Dec 9 update (see CHANGELOG.md)

- **Widescreen:** pages fill wide monitors; the journey page shows one section at a time; a floating **See the flow** button opens the whole flow from most pages.
- **Decisions:** each stage on the flow has **◆ Add a decision**; the step editor has a decision block (question, if yes, if no).
- **Full readout:** What we decided > **Full readout (Word)**, Day 2 readout > **Download as Word**, and **Markdown for agents** now carry everything the room captured (`src/readout.js`).
- **UI review (patch 5):** the home page fills the window and has three tabs (The Journeys, Where This Goes, Activation Stages); every page runs full width; scrolling fixed; steps can be inserted anywhere and dragged to a new place or stage; Libraries pop-up redesigned; the journey page's Outputs has **Markdown for agents**.
- **Guide:** `docs/guide.html` is a how-to guide, things to know and the change log, as one page (open it in a browser).
- **Undo and Cancel (patch 6):** Undo/Redo in the header (Ctrl+Z / ⌘Z); Cancel beside Save on every step; × to delete steps and stages on the flow; confirmations drawn by the app; links and dragging work in hosted previews.
- **Shared sessions:** every answer is shared, including journey designs (patch 8). A journey is sent only once someone edits it; if two laptops change the same journey, the later change wins.
- **Backup and picture (patch 8):** What we decided has Back up (file) and Restore from backup; Outputs and See the flow have Picture of the flow (PNG).
- **Opening a journey (patch 9):** a journey always opens on Set It Up; a blank new step or stage that is left unchanged is removed; no white strip at any zoom.
- **Step panel (patch 10):** the panel beside The Journey stays in view while the flow scrolls.
- **Flow and editor (patch 11):** the flow fills the width until a box is selected; the editor then slides in from the right (× or Esc closes it). The See the flow button is round.
- **Team feedback (patch 12):** Set It Up as collapsing rows; editor about 30% wide; Save green, Delete red; no RACI column in Outputs.
- **Patch 13:** the set-up step bar is back; long pick-any lists are multi-select dropdowns; Delete and Move sit beside Save.
- **Patch 14:** outcomes and success measures are grouped dropdowns too.
- `docs/language-check.md` lists where "owner", "confirm" and "Marketing Ops" still appear, and the banned terms.
- Every change is one patch in `patches/`; `git apply -R --exclude='dist/*' patches/<file>.patch` then `python3 build.py` rolls it back (see CHANGELOG.md for the order).

## Deploy on Netlify

1. In Netlify, choose **Add new site > Import an existing project > GitHub**, and pick this repository.
2. Netlify reads `netlify.toml`, so leave the build settings as they are (build command `python3 build.py`, publish directory `dist`). Click **Deploy**.
3. To turn on shared answers, set up Supabase (below), then in Netlify open **Site configuration > Environment variables** and add:
   - `SUPABASE_URL`: your Supabase Project URL
   - `SUPABASE_ANON_KEY`: your Supabase anon public key
   - `MAPJD_ROOM` (optional): a default workshop code, such as `map-day1`
4. Open **Deploys > Trigger deploy > Deploy site** so the new settings are built into the page.

Every push to `main` redeploys the site.

## Shared database: see each other's answers

Without a database each laptop keeps its own answers in the browser. With a free Supabase project, every laptop that joins the same **workshop code** sees the other tables' answers within a few seconds: RACI challenges, forum rulings, scenario answers, briefs, AI agent levels, your own journeys, the decision log and the parking lot. Each table's answers stay under its own audience, so nothing overwrites another table's work.

### One-time setup (about 5 minutes)

1. Create a project at [supabase.com](https://supabase.com).
2. In the project, open **SQL editor**, paste `supabase/schema.sql`, and run it.
3. In **Project Settings > API**, copy the **Project URL** and the **anon public** key.
4. Either:
   - **On Netlify:** add them as environment variables (see *Deploy on Netlify*).
   - **Bake them into the page:** copy `src/config.example.js` to `src/config.js`, fill in `supabaseUrl`, `supabaseAnonKey` and optionally a default `room`, then run `python3 build.py`. (`src/config.js` is git-ignored; the anon key is public by design, so it is fine in the built page.)
   - **Or paste them in the app:** click **Share** in the header, enter the URL, key and a workshop code, and click **Join**.

### On the day

- The first laptop to join a code shares its answers as the starting point. Later laptops load the shared answers (their local answers are replaced).
- Click the status pill in the header (**Live**) and **Copy invite link** to send the others a link that joins the same code directly (`?room=...`).
- Each laptop picks its table's audience from the audience menu. Changes are sent half a second after they are made and other laptops check for changes every 2.5 seconds.
- If the network drops, the pill shows **Offline** and changes are sent when it comes back.
- The app starts with no answers. **Clear all answers** on *What we decided* empties the session for every table, ready for the next workshop.
- To start a code over, use a new code, or delete its rows in Supabase: `delete from public.mapjd_events where room = 'your-code';`

### How it works

`src/sync.js` stores every change as a row in `mapjd_events` (workshop code, which answer, its new value, which table). Each laptop replays the rows in order, so the latest change to an answer wins. Row-level security lets the anon key read and add rows only; nobody can edit or delete history from the app.

## Develop

```
src/
  data.js        content: teams, journeys, RACI rows, sample answers
  readout.js     full session readout: Word and Markdown exports (Dec 9)
  core.js        state, RACI logic, routing, header, modals, challenge drawer
  pages1-3.js    screens
  sync.js        shared database
  hub/           Marketing Hub prototype (Run and tune tab), copied to dist/hub
  hub-embed.js   added to each hub page so the designer's browser frame can follow it
  styles.css, fragments/, images.json
build.py         bundles everything into dist/index.html
supabase/schema.sql
```

Edit files in `src/`, then run `python3 build.py`.

## Ask anything

The "Ask anything" button (top right) opens a help panel. It answers only from the Terms and FAQ in `src/ask-kb.txt` and the text on the current page.

- On Netlify it calls `netlify/functions/ask.mjs` at `/api/ask`. Set `ANTHROPIC_API_KEY` in Netlify > Site configuration > Environment variables, then redeploy.
- Without the key, or when `dist/index.html` is opened from disk, it shows the closest Terms and FAQ entries instead and labels them "From the Terms and FAQ".
- To change what it knows, edit `src/ask-kb.txt` and run `python3 build.py` (it rewrites `netlify/functions/ask-kb.mjs`).
