# Change log: technology, data and AI flags (Dec 10, 2026)

Patch 16: `patches/0016-Technology-data-and-AI-flags-on-each-stage.patch`.
To undo it: `git apply -R --exclude='dist/*' patches/0016-Technology-data-and-AI-flags-on-each-stage.patch`, then `python3 build.py`.

Source: the Dec 8 build (`journey-jam-workshop-main`, `src/lib/map/data.ts`) and the stage-to-layer mapping and data status notes supplied on Dec 10, saved as written in `docs/data-indicators.md`.

## What changed

### Three flags on each stage
- Under each stage's measure on the journey there are three compact flags: **Tech**, **Data** and **AI**, each with a count.
- Selecting a flag opens its detail in the right-hand panel, with tabs to switch between the three. **Edit the stage** and **Close** sit at the bottom.
- A flag with nothing in it is dashed and shows **+**.

### Technology
- Every team that does the work on a step has a **Tools** multi-select dropdown, in the flag's detail and in the step editor under Does the work.
- The list is: AEP, AJO, CJA, AEM, Workfront, Salesforce, SFMC, Paid social, Event platform, Email, Manual / offline, then **Other**.
- Other opens a text box. What the person types is added to the list for the rest of the session (marked "added in session"), selected, shared with other laptops and included in the exports.
- The Tech flag rolls the tools up for the stage, with how many steps use each one. There is also an "Other tools for the whole stage" picker.
- **For the team to check:** steps in the three example journeys start with likely tools by team (for example, Audience team → AJO, Content teams → AEM and Workfront, I&A → CJA, Sales → Salesforce), plus channel tools such as Email or Event platform for the team that builds the step. These are starting picks to confirm in the session, not a decision.

### Data
- Brought back from the Dec 8 build: the data layers (`ARCH_LAYERS`), `ARCH_STATUS` and `ARCH_NOTES`.
- The flag shows the stage's layers as chips, each with its status badges: Proposed, Planned, Current gap or Open. A key explains the statuses.
- Layers come from the stage-to-layer mapping in `docs/data-indicators.md`. They can be changed per stage.
- The `ARCH_NOTES` text is replaced with the plain-language data status notes, word for word. Every note keeps its status badge.
- A stage shows the notes whose layer matches one of its layers. Cross-cutting notes show on every stage.

### AI
- Brought back from the Dec 8 build: `aiForActivity()` and `AI_PROPOSAL`.
- The flag shows the AI proposal, then for each step with AI help: **What AI can do** and **Who checks it**. There is a field for the whole stage (what AI can do, and who checks it), then the guardrail line.

### Stages a team adds
- They show the three flags empty and editable, with no pre-fill. The same goes for stages in a journey a team creates.

### Exports
- The Day 2 readout (Word), the full readout (Word), Markdown for agents and the journey's Outputs include a **Technology, data and AI by stage** table for each journey.
- The steps tables have a **Tools** column.
- The readouts also list the data status notes and the tools added in the session.

### Fixes along the way
- The step editor said "One team is accountable. (accountable)". The duplicate is removed.
- "role rows" is capitalized as a label: "Role rows".
- The Rules card on the flow reads the rules picked in the brief (section 4).

## Wording
- No CI Pro or other client-specific tool examples.
- Marketing Operations throughout. No RACI, below the line, pod or push/pull in the new screens.
- The data notes use "CG" where the supplied text does. They are kept as written.

## Files
- New: `src/indicators.js`, `docs/data-indicators.md`, this file.
- Changed: `src/designer.js`, `src/readout.js`, `src/undo.js`, `src/styles.css`, `build.py`, `CHANGELOG.md`, `README.md`, `docs/guide.html`, `dist/`.
