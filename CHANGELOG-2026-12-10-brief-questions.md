# Change log: better brief questions (Dec 10, 2026)

Patch 17: `patches/0017-Better-brief-questions.patch`.
To undo it: `git apply -R --exclude='dist/*' patches/0017-Better-brief-questions.patch`, then `python3 build.py`.

Drawn from the client's 2026 brief template, a sales-led project brief, their journey template (stages with a metric each, tactics tagged by type, a key message on every tactic) and the Dec 10 leadership working session. The full question list is in the addendum to `docs/Simulator_Brief_Spec_2026-12-10.md`. All of it is a proposal to test at the Dec 14 onsite.

## What changed

### Header
- **How big is this journey?** Small, Standard or Large, each with a one-line description.
  - The size suggests the number of review rounds in section 5.
  - On a small journey, the testing and stage-message questions are marked "Optional for a small journey". They don't count towards the section's total until answered.
  - Every question still shows for every journey: there is no full or light brief.
- New fields from the brief template: analytics review date, audience list link, project link, other experts to involve.

### New questions
- **1. In one sentence: what problem does this solve for them?** A typed answer. The brief template's communication objective asks for a single insight, which a pick-list can't hold.
- **1. What do we already know, and what don't we know yet?** Grouped options, from the template's prior learnings section.
- **1. What do we want to test?** From the template's journey and test design section.
- **3. Does new content set the launch date?** Reusing approved content is fast, while new content decides when the journey can launch.
- **3. What's the key message at each stage?** One typed line per stage, as on the journey template.
- **4. What happens when someone becomes a client or is being serviced?** Raised in the session: who may contact someone once they are a client.
- **5. How many review rounds does it need?** Suggested from the size.
- **5. Who runs it after launch?** Who watches the results, keeps the content current and decides to change or stop it, and how often results are reviewed.

### Richer answer lists
- Why now: Support a Sales priority or account plan, Deepen existing relationships, Win new firms or teams.
- How we'll know it worked: Results for engaged vs. not engaged, Test beats control.
- Which people: Operations, technology or marketing lead at the firm.
- What comes back from Sales: Next step agreed, Meeting notes.
- Channels are grouped by tactic type: Experience, Owned, Paid, Re-market / re-target, Search. Video and Webinars are separate options.

### Merged, to keep it light
- "Who supplies the content?" is now part of "What content does this journey need, and who supplies it?".
- "Do we know them yet?" is now part of "What puts someone into the journey?", grouped as Unknown visitors and Known contacts.
- Net change: 25 questions become 31.

### Saved answers
- Briefs saved before this change are converted when the app opens:
  - Supply answers move into the content question.
  - "Events and webinars" becomes Events and Webinars; "Social" becomes Social (organic).
  - The known/unknown answer is dropped; the trigger question now carries it.
  - New questions start with the example answers on the three example journeys, and empty on journeys a team created.
- The example journeys start with a size (Unknown to Known and Event follow-up: Standard; Sales-led follow-up: Small) and generic answers to the new pick-list questions. The typed questions start empty.

### Exports
- Word, Markdown, the journey's Outputs, the brief summary on the flow and What we decided include the new header fields and every new answer, including the stage messages and who runs it after launch.

## Wording
- Generic options only. No RACI, below the line, pod or push/pull.

## Files
- Changed: `src/brief.js`, `src/undo.js`, `src/styles.css`, `docs/Simulator_Brief_Spec_2026-12-10.md`, `docs/guide.html`, `CHANGELOG.md`, `README.md`, `dist/`.
- New: this file.
