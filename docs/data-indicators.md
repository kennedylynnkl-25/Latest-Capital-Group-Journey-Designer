# Data indicators: stage-to-layer mapping and data status notes

Source for the Data flag on each stage (Dec 10). These are used as written in `src/indicators.js`
(`STAGE_LAYERS` and `ARCH_NOTES`).

A stage's Data detail shows the notes whose layer matches one of the stage's layers. Cross-cutting notes appear on every stage's Data detail.
Stages a team adds start with no layers and can be filled in during the session.

## 1. Stage-to-layer mapping

### Unknown to known

| Stage | Layers |
|---|---|
| 1 | Identity & profile · Signal / trigger · Measurement |
| 2 | Content & activation |
| 3 | Consent & preferences · Audience & decisions · Content & activation |
| 4 | Sales return · Identity & profile |
| 5 | Measurement · Sales return |

### Event follow-up

| Stage | Layers |
|---|---|
| 1 | Signal / trigger · Content & activation |
| 2 | Consent & preferences · Content & activation |
| 3 | Identity & profile · Signal / trigger · Measurement |
| 4 | Audience & decisions · Consent & preferences · Content & activation |
| 5 | Measurement · Sales return |

### Sales-led follow-up

| Stage | Layers |
|---|---|
| 1 | Signal / trigger · Sales return |
| 2 | Identity & profile · Consent & preferences |
| 3 | Audience & decisions |
| 4 | Sales return · Identity & profile |
| 5 | Measurement · Sales return |

## 2. Data status notes

Statuses: Proposed = Alpha view, not a CG decision · Planned = not live yet · Current gap = reported in discovery, not yet checked with CG · Open = still to agree

| Layer | Status | Note |
|---|---|---|
| Content & activation | Planned | AEP is planned, not live yet. Timing is to be confirmed with CG. |
| Identity & profile | Proposed | Party ID is the proposed identity anchor. Some audiences and websites still use older system IDs, and some current processes rely on workaround IDs. These carry over into the new platform so nothing breaks at switch-over. |
| Identity & profile | Proposed | When an unknown visitor becomes known (for example, by filling in a form for gated content), their recent anonymous activity can be joined to their profile. |
| Identity & profile | Open | Who owns identity, matching rules and the move from today's setup is still to agree. |
| Consent & preferences | Planned | Consent is foundational. A central consent tool is in progress. Consent and subscription preferences are kept separate. |
| Consent & preferences | Open | Until the central consent tool is ready, a light interim approach (for example, global opt-outs) is being discussed. The link between each person's consent and their existing identity must be kept during the move. |
| Audience & decisions | Proposed | Journey-level decisions run in the journey tool. Firm-wide decisions sit with a central decisioning capability. How the two work together, and who settles conflicts, is still to agree. |
| Audience & decisions | Open | Who owns segments and journey rules, and how conflicts are handled, is still open. |
| Signal / trigger | Current gap | Discovery found no shared list of triggers and no single contact policy yet. To check with CG. |
| Sales return | Open | What Sales sends back, who owns it and how it connects to the journey are still to agree. |
| Measurement | Planned | Retention: 30 days of anonymous activity for journeys, and 13 months of web activity for reporting. History can be brought across so profiles and reports don't start from zero. |
| Measurement | Current gap | Discovery found that journey data doesn't yet reach reporting, that metrics are defined differently across teams, and that readouts lag. To check with CG. |
| Measurement | Proposed | Agree a minimum signal from Sales and one shared set of journey metrics. Marketers use the analytics tool for quick self-serve views; long-term reporting stays in the firm's data platform. Exact fields and owners are still open. |
| Cross-cutting | Current gap | During the move to new tools, two email systems may both send. Shared contact limits and suppression across them are not in place yet. |
| Cross-cutting | Proposed | Buy standard platform capabilities and build distinctive decision logic and AI on top. CRM and master data stay the systems of record, and AEP doesn't replace them or the consent record. This is a recommendation, not a CG decision. |
| Cross-cutting | Proposed | The target design connects content, approval, delivery and measurement. It's a direction, not live connections. |
