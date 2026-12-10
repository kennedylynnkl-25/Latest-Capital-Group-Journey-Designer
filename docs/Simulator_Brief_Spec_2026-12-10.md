# Journey Designer: Joint Brief Spec (v3, Dec 10)

**Status:** Alpha proposal for the Dec 14 onsite. Questions, options and owners are to be tested in the room, not CG-agreed.

## How the brief works

- The setup step is the brief. There are five sections, shown one at a time:
  1. Goals and success
  2. Audience and triggers
  3. Content and channels
  4. Rules and partners
  5. Approvals and AI
- Every field is a question answered from a dropdown with multi-select.
- Each dropdown ends with "Other". Choosing it opens a text box. Whatever the person types:
  - is saved as a new option in that dropdown, for the rest of the session
  - is selected straight away
  - appears in the export
  - is marked "added in session" so we can see what was missing
- Every field shows who answers it, and that value can be edited. Marketing Enablement answers its questions directly inside the sections where it's involved. It doesn't get a section of its own.
- Every field has an "AI could pre-fill this" checkbox.
- There's no full/light split. Every journey uses the same brief.

## Brief header

**Journey name**
- Free text

**Journey type** (single select)
- Transactional: starts when someone does something specific, like registering, downloading or asking for a meeting. It gives them what they need right away and ends when they reach the goal.
- Nurture: builds the relationship over time. It shares useful content at a steady pace until the person is ready for a next step.

**Accountable team** (single select)
- Advisor audience team
- Institutional audience team
- SRG audience team

**Go-live date**
- Date

**Status**
- Draft
- In review
- Approved

## 1. Goals and success

**Why are we building this journey now?**
- Answered by: Audience team, with Content teams
- Options: New audience or segment · Product or strategy launch · Event or webinar · Gap in current results · Sales request · Replacing an existing campaign · Other

**What do we want people to do?**
- Answered by: Audience team
- Options: Register for an event · Read or download content · Create a login or sign up · Book a meeting · Talk to Sales · Request research or a DDQ · Subscribe to updates · Other

**How will we know it worked?**
- Answered by: Audience team, with I&A
- Options: People reach the goal · Unknown visitors become known · Meetings booked · Sales follow-ups completed · Engagement (opens, clicks, time on page) · Event attendance · Flows or pipeline influenced · Opt-outs stay low · Other

## 2. Audience and triggers

**Who is this journey for?** (grouped multi-select)
- Answered by: Audience team, with I&A
- Advisor (intermediary): RIA · Wirehouse · IBD / regional BD · Retirement plan advisor (RPA) · Home office / gatekeeper
- Institutional: Corporate pension (DB) · Public pension · DC plan sponsor · Endowments and foundations · Insurers · Sovereign wealth / official institutions · Investment consultants and OCIOs

**Which people within those audiences?**
- Answered by: Audience team
- Options: Advisor or lead advisor · Team members and associates · Decision maker for the practice or firm · CIO or investment staff · Consultant or OCIO contact · Plan sponsor or committee member · Other

**Do we know them yet?**
- Answered by: Audience team
- Options: Known visitor · Unknown visitor

**What puts someone into the journey?**
- Answered by: Audience team
- Options: Visits key web pages · Downloads content · Registers for an event · Attends or misses an event · Opens or clicks an email · Clicks a paid ad · Sales logs a meeting or request · Becomes a client · Other

**What takes someone out?**
- Answered by: Audience team
- Options: Reaches the goal · Sales takes over · Stops responding · Opts out · Enters a higher-priority journey · Other

**What other journeys could they be in at the same time?**
- Answered by: Audience team, flagged by Marketing Operations
- Options: None known · Onboarding · Event · Product launch · Servicing · Other

**Can we recognize these people and build this audience today?**
- Answered by: Marketing Enablement
- Options: Yes, ready · Partly, needs work · No, needs new data · Not sure yet

## 3. Content and channels

**What content does this journey need?**
- Answered by: Content teams
- Options: Existing approved content · Content that needs updating · New content · Insights and research · Product and fund information · Practice management · Event materials · Other

**Who supplies the content?**
- Answered by: Content teams
- Options: Content teams · Product marketing · Audience team · Sales · Other

**Does the content change for different people?**
- Answered by: Content teams
- Options: Same for everyone · By audience · By role · By firm type · By where they are in the journey

**Which channels should we use?**
- Answered by: Audience team
- Options: Email · Website · Paid media · Social · Events and webinars · Sales alert · Direct mail · Other

**How often should people hear from us?**
- Answered by: Audience team
- Options: Only when they act · Up to once a week · Every two weeks · Monthly

**Are these channels ready to use, and can the decision points be built?**
- Answered by: Marketing Enablement
- Options: Yes, ready · Partly, needs work · No, new capability needed · Not sure yet

## 4. Rules and partners

**Which rules apply to this journey?**
- Answered by: Audience team; Marketing Operations for global rules
- Options: Contact limits · Priority over other journeys · Who should never get it · Quiet periods · Regional rules · Pause when content is on hold · Other

**When should Sales step in?**
- Answered by: Audience team, with Sales
- Options: Meeting booked · High engagement · Asks to talk · Key firm or account · Sales doesn't step in · Other

**What should come back from Sales?**
- Answered by: Sales
- Options: Followed up · Meeting held · Won · Lost · Not a fit

**Do we have consent, and will the rules apply automatically?**
- Answered by: Marketing Enablement
- Options: Yes, ready · Partly, needs work · No, needs work before launch · Not sure yet
- Consent points: confirm with CG Legal/Compliance.

**Can we track the success measures from section 1?**
- Answered by: Marketing Enablement, with I&A
- Options: Yes, ready · Partly, needs work · No, needs new tracking · Not sure yet

## 5. Approvals and AI

**What approvals does this journey need?**
- Answered by: Marketing Operations, gathering from Compliance (to confirm)
- Options: Compliance review of content · Required disclosures · Legal review · Audience team lead sign-off · Marketing leadership sign-off · Other
- Confirm with CG Legal/Compliance.

**Where could AI help?**
- Answered by: Audience team
- Options: Draft content versions · Suggest audiences · Pre-fill the brief · Spot where people drop off · Suggest the next best content · Tag content · Other

**Who approves what AI produces?**
- Answered by: Audience team
- Options: Audience team · Content teams · Compliance · Marketing Operations · Other

**Who signs off on the brief?**
- Answered by: Audience team
- Options: Audience team lead · Content lead · Sales lead · Marketing Operations · Other

## "Answered by" options (editable on every field)

- Audience team
- Content teams
- Sales
- I&A
- Marketing Operations
- Marketing Enablement

## Day 2 readout

Every Marketing Enablement question answered "Partly", "No" or "Not sure yet" goes into a "What must be true" list, grouped by section.

## Build instructions

Rebuild the setup step of the Journey Designer as the joint brief, following this spec.

**Structure**
- Use exactly five sections in a step-by-step wizard: 1 Goals and success, 2 Audience and triggers, 3 Content and channels, 4 Rules and partners, 5 Approvals and AI.
- Put the header fields above section 1.
- Remove the separate "open and edit the brief" step.
- Remove "add a step" from setup.
- Remove any full/light brief toggle or tags.

**Journey type**
- Show Transactional and Nurture with the one-line descriptions from the spec.

**Fields**
- Write every field as the question in the spec.
- Answer each one with a multi-select dropdown using the listed options, plus "Other".
- Choosing "Other" opens a text box. Save what the person types as a new option in that dropdown for the session, select it, mark it "added in session", and include it in the export.
- Show "Answered by" on each field, editable from the six teams listed.
- Add an "AI could pre-fill this" checkbox to each field.

**Audiences**
- Replace the audience description cards in step 1 with a grouped multi-select dropdown (Advisor and Institutional).
- Keep the people and known/unknown selectors as multi-selects.

**Marketing Enablement**
- Marketing Enablement questions sit inside sections 2, 3 and 4 as normal fields. No separate section.

**Language**
- Don't use the words "RACI", "below the line", "pod" or "push/pull" anywhere in the UI.
- Use "Marketing Operations" everywhere, never "MAP Ops" or "Marketing Ops".
- Keep all pre-filled answers generic.
- Remove CI Pro or other CG-specific references.

**Housekeeping**
- Create a change log separately.
