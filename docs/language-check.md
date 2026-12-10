# Language check: where the Dec 7 language-rule words appear

> **Dec 10 update:** "Marketing Ops" and "MAP Ops" are now "Marketing Operations" everywhere, and "pod", "RACI" and "push/pull" are gone from the app's screens and exports (see `CHANGELOG-2026-12-10-joint-brief.md`). The "Marketing Ops" rows below are out of date; the other words were not changed.

For Kennedy to check. The wording has not been changed (decision on Dec 9). This list shows where the words the Dec 7 notes asked to avoid appear in the app's source, so they can be changed if the team wants: "owner", "owned by", "confirm", "hand-off"/"handoff", and "Marketing Ops" (the notes preferred "MAP Ops").

Counts include code comments and content that may not show on screen. Property names in code (for example `owner:` in data) are skipped.

| Word | Occurrences | Mostly in |
|---|---|---|
| Marketing Ops | 107 | `data.js` (74), `model.js` (31), `core.js` (1) |
| confirm (any form) | 115 | `data.js` (58), `designer.js` (28), `model.js` (11) |
| owner / owned by / owns | 85 | `data.js` (30), `pages3.js` (17), `readout.js` (9) |
| hand-off/handoff | 22 | `pages2.js` (9), `data.js` (6), `model.js` (3) |

Note: the new readout (`src/readout.js`) reuses two existing labels, "Owner (proposed)" and "Owners are proposed, not CG-approved", so the exports match the screens.

## Every occurrence

### data.js

- `data.js:5` [Marketing Ops] const TEAMS = ['Audience pod','Content teams','Marketing Ops','TMT / MarTech','Marketing leadership','Marketin
- `data.js:37` [confirm (any form)] {t:'Confirm data readiness and consent', l:['A','I','I','R','I','R','I','R','C','C',''], dec8:{8:'R'}, step:5}
- `data.js:47` [hand-off/handoff] {t:'Agree the Sales hand-off and SLA', l:['A/R','I','I','C','I','I','R','C','','I',''], step:6},
- `data.js:59` [hand-off/handoff] {t:'Follow up Sales hand-offs and return won and lost results', st:'Stage 4', l:['C','I','I','I','I','I','A/R'
- `data.js:108` [confirm (any form)] who:'Audience pod, with the content owner', ask:'What did they ask for, and how do we deliver it?', weight:'Tr
- `data.js:108` [owner / owned by / owns] who:'Audience pod, with the content owner', ask:'What did they ask for, and how do we deliver it?', weight:'Tr
- `data.js:110` [Marketing Ops] who:'Audience pod, content teams, Sales, Marketing Ops and Compliance', ask:'Who should get this, why, and wha
- `data.js:112` [Marketing Ops] who:'Audience pod with the decision-engine owner, Marketing Ops, Compliance and I&A', ask:'What may the engine
- `data.js:112` [owner / owned by / owns] who:'Audience pod with the decision-engine owner, Marketing Ops, Compliance and I&A', ask:'What may the engine
- `data.js:117` [confirm (any form)] /* Starting text for each journey's brief. [to confirm] marks what CG still needs to confirm. */
- `data.js:123` [confirm (any form)] audience:"US financial advisors who read the market outlook, including people we don't know yet who arrive fro
- `data.js:125` [confirm (any form)] exit:'Goal reached: creates an account and finishes the nurture. Sales steps in: an engagement alert moves the
- `data.js:128` [confirm (any form)] versions:'One version each for RIAs, wirehouse and broker-dealer advisors, and retirement plan advisors [to co
- `data.js:130` [Marketing Ops] rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Ops 
- `data.js:130` [confirm (any form)] rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Ops 
- `data.js:132` [owner / owned by / owns] data:'Web, paid media and social behavior for unknown visitors. Email sign-ups and account registration joined
- `data.js:133` [confirm (any form)] compliance:'New pieces get a full review. Approved outlook modules are reviewed once and reused. Required disc
- `data.js:136` [confirm (any form)] event: {kind:'push', bgoal:'More meetings with top plan sponsors and their consultants from the events we alre
- `data.js:137` [confirm (any form)] background:'The flagship client event starts with registration (pull) and continues with months of follow-up (
- `data.js:147` [Marketing Ops] rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Ops 
- `data.js:147` [confirm (any form)] rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Ops 
- `data.js:150` [confirm (any form)] compliance:'Speaker content and recaps get a fresh review before they go out [to confirm]. Templates are revie
- `data.js:153` [confirm (any form)] sales: {kind:'push', bgoal:'Every SRG meeting leads to a warmer next conversation with the firm [to confirm].'
- `data.js:154` [confirm (any form)] background:'Meetings often end without consistent follow-up, and Marketing rarely hears what happened next [to
- `data.js:157` [confirm (any form)] audience:'Contacts at enterprise clients (broker-dealers, platforms and home offices) that an SRG relationship
- `data.js:160` [confirm (any form)] overlaps:'Unknown to Known and Event Follow-Up. After a logged meeting, this journey goes first for a set numb
- `data.js:162` [confirm (any form)] versions:'Some broker-dealers and platforms need firm-approved versions [to confirm with Compliance & Legal].'
- `data.js:164` [Marketing Ops] rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Ops 
- `data.js:164` [confirm (any form)] rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Ops 
- `data.js:179` [hand-off/handoff] {n:6, d:'KPIs, Sales hand-off and go-live', t:'Measures, Sales and Go-Live', complete:['KPIs and targets','Sal
- `data.js:248` [confirm (any form)] const CENTRAL_OWNER = 'Central rules owner (to confirm)';
- `data.js:248` [owner / owned by / owns] const CENTRAL_OWNER = 'Central rules owner (to confirm)';
- `data.js:345` [confirm (any form)] confirm:'Alpha proposes these segments. The team confirms which ones are in scope.',
- `data.js:389` [confirm (any form)] confirm:'To confirm: do advisors and SRG firm contacts stay out?',
- `data.js:398` [confirm (any form)] business:'Events cost a lot and the follow-up is uneven. Attendees who hear from us within a week are more lik
- `data.js:433` [confirm (any form)] confirm:'Open choice: every touch qualifies, or only priority-tier firms. Alpha suggests starting with priorit
- `data.js:442` [confirm (any form)] business:'Sales meetings end without consistent follow-up, and Marketing rarely hears what happened next [to c
- `data.js:444` [confirm (any form)] audience:'Anyone a Sales contact met and logged in Salesforce. Out: opted out, or in an RFP quiet period [to c
- `data.js:454` [Marketing Ops] const Q2 = ['Lead audience pod','Account and programs','Marketing Ops','Sales','Leadership forum'];
- `data.js:503` [Marketing Ops] ['#1 Governance forum','Not covered'],['#2 Global rules','Not covered'],['#3 Marketing Ops and TMT / MarTech',
- `data.js:527` [confirm (any form)] 2: {intro:'These questions define who this journey is for.', ai:['Audience agent', 'Flags people already in an
- `data.js:528` [confirm (any form)] 3: {intro:'These questions settle how this journey behaves next to every other journey.', ai:['Audience agent'
- `data.js:530` [confirm (any form)] 5: {intro:'These questions settle the data, the build and what must pass before go-live.', ai:['Journey check 
- `data.js:537` [confirm (any form)] ['Who is it for?', "US financial advisors who engage with our market outlook. That covers unknown web and paid
- `data.js:540` [Marketing Ops] ['When do they enter and leave?', 'Enter: reads or downloads outlook content. Leave: finishes the nurture, opt
- `data.js:542` [Marketing Ops] ['Which journey wins when someone qualifies for two?', 'A live product launch comes first. After a logged sale
- `data.js:543` [Marketing Ops] ['How many messages can one person get?', 'One marketing email a week across all journeys, set as a global rul
- `data.js:543` [confirm (any form)] ['How many messages can one person get?', 'One marketing email a week across all journeys, set as a global rul
- `data.js:544` [confirm (any form)] ['Who is held back?', 'Anyone who opted out, anyone in the sales-led journey for 30 days after a touch [to con
- `data.js:545` [Marketing Ops] ['Which messages always send?', 'The account registration confirmation and welcome send outside the cap. Conse
- `data.js:545` [confirm (any form)] ['Which messages always send?', 'The account registration confirmation and welcome send outside the cap. Conse
- `data.js:549` [Marketing Ops] ['Who approves, and how fast?', 'New pieces get a full review. Pre-approved modules are reviewed once and reus
- `data.js:550` [confirm (any form)] ['Do we need versions by segment?', 'One version for RIAs, one for wirehouse and broker-dealer advisors, one f
- `data.js:560` [Marketing Ops] ['Who says go?', 'The audience pod approves go-live once the journey check passes and Compliance has signed of
- `data.js:569` [Marketing Ops] ['Which journey wins when someone qualifies for two?', 'During the flagship event window, the flagship event t
- `data.js:570` [Marketing Ops] ['How many messages can one person get?', 'The invite and logistics sequence counts toward the weekly cap. Per
- `data.js:570` [confirm (any form)] ['How many messages can one person get?', 'The invite and logistics sequence counts toward the weekly cap. Per
- `data.js:572` [Marketing Ops] ['Which messages always send?', 'Registration confirmations and event logistics.', '', 'Compliance & Legal', '
- `data.js:572` [confirm (any form)] ['Which messages always send?', 'Registration confirmations and event logistics.', '', 'Compliance & Legal', '
- `data.js:576` [Marketing Ops] ['Who approves, and how fast?', 'Speaker content and recaps need a fresh review before they go out [to confirm
- `data.js:576` [confirm (any form)] ['Who approves, and how fast?', 'Speaker content and recaps need a fresh review before they go out [to confirm
- `data.js:579` [confirm (any form)] ['What data and consent do we need?', 'Event platform registration and attendance, Salesforce for the account,
- `data.js:581` [confirm (any form)] ['How fast does a signal reach the journey?', 'Attendance from the event platform lands within a day of the ev
- `data.js:587` [Marketing Ops] ['Who says go?', 'The audience pod approves go-live with Institutional Sales, once the list and the journey ch
- `data.js:596` [Marketing Ops] ['Which journey wins when someone qualifies for two?', 'After a logged touch, this journey leads for X days. O
- `data.js:597` [Marketing Ops] ['How many messages can one person get?', "One marketing email a week. The SRG lead's own follow-up sits outsi
- `data.js:597` [confirm (any form)] ['How many messages can one person get?', "One marketing email a week. The SRG lead's own follow-up sits outsi
- `data.js:598` [confirm (any form)] ['Who is held back?', 'Contacts flagged do not contact, and anyone in an active RFP or contract renewal [to co
- `data.js:599` [Marketing Ops] ['Which messages always send?', 'Service emails only.', '', 'Compliance & Legal', 'Marketing Ops']],
- `data.js:603` [Marketing Ops] ['Who approves, and how fast?', 'Topic pieces are pre-approved and reused. Anything new gets a full review.', 
- `data.js:604` [confirm (any form)] ['Do we need versions by firm?', 'Some broker-dealers and platforms need firm-approved versions [to confirm wi
- `data.js:614` [Marketing Ops] ['Who says go?', 'The audience pod approves go-live with Sales, once the journey check passes.', '', 'SRG audi
- `data.js:617` [owner / owned by / owns] /* Added questions: entry rules, a central rules owner, who builds, decision rights, Sales input */
- `data.js:632` [Marketing Ops] q[3].push(['Who holds the rules across journeys?', 'A central rules owner holds frequency, priority and suppre
- `data.js:632` [confirm (any form)] q[3].push(['Who holds the rules across journeys?', 'A central rules owner holds frequency, priority and suppre
- `data.js:632` [owner / owned by / owns] q[3].push(['Who holds the rules across journeys?', 'A central rules owner holds frequency, priority and suppre
- `data.js:633` [Marketing Ops] q[5].push(['Who on the audience pod builds it?', 'Two people on the audience pod build it with the embedded Ma
- `data.js:635` [owner / owned by / owns] q[6].push(['What can the team decide without escalating?', 'Entry and exit rules, content from approved module
- `data.js:656` [Marketing Ops] n2:{h:[['TMT / MarTech', 'Audience pod', 'New profiles matched in AEP on one client ID'], ['Audience pod', 'Ma
- `data.js:659` [Marketing Ops] n4:{h:[['Audience pod', 'Marketing Ops', 'Rules for the nurture, set once in AJO']], ex:'The nurture sends whe
- `data.js:663` [hand-off/handoff] /* Target state: handoffs that still leave the audience pod (the rest happens inside it) */
- `data.js:674` [Marketing Ops] {t:'Set priority and caps inside the central rules', now:'target', relies:'Marketing Ops sets them'},
- `data.js:685` [Marketing Ops] embedded:[['Marketing Ops tech lead', 'Builds and runs the journey in the tools, across channels, not email on
- `data.js:686` [Marketing Ops] support:[['Sales', 'Defines a warm lead, takes the signal, and feeds notes back'], ['Compliance & Legal', 'Rev
- `data.js:686` [confirm (any form)] support:[['Sales', 'Defines a warm lead, takes the signal, and feeds notes back'], ['Compliance & Legal', 'Rev
- `data.js:686` [owner / owned by / owns] support:[['Sales', 'Defines a warm lead, takes the signal, and feeds notes back'], ['Compliance & Legal', 'Rev
- `data.js:687` [owner / owned by / owns] below:'Underneath: Marketing Enablement runs the AEP capabilities with TMT / MarTech, IT and Architecture. I&A
- `data.js:696` [Marketing Ops] const DECIDERS = ['Advisor audience pod', 'Institutional audience pod', 'SRG audience pod', 'Content teams', '
- `data.js:701` [owner / owned by / owns] All of it is proposed. Which tool owns which part is not CG-agreed. */
- `data.js:717` [Marketing Ops] n2: {sys:[['Set the email sign-up offer and where it appears', 'Audience pod', 'A/R', 'AEM'], ['Match the anon
- `data.js:719` [Marketing Ops] n3: {sys:[['Build and run the orientation journey', 'Marketing Ops', 'A/R', 'AJO'], ['Write the orientation co
- `data.js:721` [Marketing Ops] n7: {sys:[['Pick the audience version for each person', 'Audience pod', 'A/R', 'AEP'], ['Send the audience ver
- `data.js:731` [Marketing Ops] n1: {sys:[['Draft the invite list', 'Audience pod', 'A/R', 'Salesforce'], ['Agree the list for their accounts'
- `data.js:732` [confirm (any form)] data:'The named invite list from Salesforce, and registration in the event platform.', open:'Some institutiona
- `data.js:735` [Marketing Ops] n3: {sys:[['Package session content, or recordings and highlights', 'Content teams', 'A/R', 'AEM'], ['Run the 
- `data.js:737` [Marketing Ops] n7: {sys:[['Pick the audience version for each person', 'Audience pod', 'A/R', 'AEP'], ['Send the audience ver
- `data.js:751` [Marketing Ops] n3: {sys:[['Run the follow-up', 'Marketing Ops', 'A/R', 'AJO'], ['Supply topic content', 'Content teams', 'R',
- `data.js:753` [Marketing Ops] n7: {sys:[['Pick the audience version for each person', 'Audience pod', 'A/R', 'AEP'], ['Send the audience ver
- `data.js:755` [Marketing Ops] n4: {sys:[['Define the engagement threshold', 'I&A', 'A/R', 'CJA'], ['Show the book-a-meeting prompt', 'Market
- `data.js:768` [confirm (any form)] n1:{does:[['Suggests which outlook topics and paid media and social audiences to lead with, from past engageme
- `data.js:777` [confirm (any form)] n1:{does:[['Suggests which registrants fit which follow-up topic, from profile and interaction data', 'audienc
- `data.js:787` [confirm (any form)] n2:{does:[['Suggests the follow-up play from the meeting topics and flags overlap with other journeys', 'audie
- `data.js:796` [hand-off/handoff] /* Handoffs between teams at each step: [from, to, what passes, when / where], plus a real-life example. Illus
- `data.js:797` [hand-off/handoff] const HANDOFFS = {
- `data.js:800` [Marketing Ops] n2:{h:[['TMT / MarTech', 'Audience pod', 'New profiles matched to earlier visits', 'Daily, in AEP'], ['Audienc
- `data.js:800` [confirm (any form)] n2:{h:[['TMT / MarTech', 'Audience pod', 'New profiles matched to earlier visits', 'Daily, in AEP'], ['Audienc
- `data.js:801` [Marketing Ops] n3:{h:[['Content teams', 'Compliance & Legal', 'Welcome and orientation drafts', 'Two weeks before go-live'], 
- `data.js:802` [Marketing Ops] n4:{h:[['Content teams', 'Marketing Ops', 'Three tagged nurture emails', 'Before the first send'], ['Marketing
- `data.js:803` [Marketing Ops] n7:{h:[['Audience pod', 'Content teams', 'What this audience needs that others do not', 'In the brief'], ['Con
- `data.js:804` [Marketing Ops] n5:{h:[['Marketing Ops', 'Sales', 'An alert with what the person read', 'When engagement hits the agreed level
- `data.js:808` [Marketing Ops] n1:{h:[['Audience pod', 'Sales', 'The draft invite list', 'Six weeks out'], ['Sales', 'Marketing Ops', 'The fi
- `data.js:810` [Marketing Ops] n3:{h:[['Content teams', 'Compliance & Legal', 'Thank-you note and session recap', 'Prepared before the event'
- `data.js:811` [Marketing Ops] n4:{h:[['Content teams', 'Marketing Ops', 'Two topic emails for the sessions attended', 'Week 1'], ['Marketing
- `data.js:812` [Marketing Ops] n7:{h:[['Audience pod', 'Content teams', 'The audience version of the recap', 'In the brief'], ['Content teams
- `data.js:813` [Marketing Ops] n5:{h:[['Marketing Ops', 'Sales', 'A summary: sessions attended, pieces read', 'Week 1, in Salesforce'], ['Sal
- `data.js:818` [Marketing Ops] n2:{h:[['TMT / MarTech', 'Audience pod', 'The meeting on the profile', 'Next morning, in AEP'], ['Audience pod
- `data.js:819` [Marketing Ops] n3:{h:[['Sales', 'Content teams', 'The topics picked in the meeting', 'In Salesforce'], ['Content teams', 'Mar
- `data.js:820` [Marketing Ops] n4:{h:[['Content teams', 'Marketing Ops', 'Two topic pieces', 'Weeks 1 and 2'], ['Marketing Ops', 'Sales', 'Wh
- `data.js:822` [Marketing Ops] n5:{h:[['Marketing Ops', 'Sales', 'What the person read and did', 'Weekly, in Salesforce'], ['Sales', 'I&A', '
- `data.js:856` [owner / owned by / owns] owners:[['Institutional audience pod','Owns the consultant relationship in marketing'],['Advisor audience pod'
- `data.js:859` [confirm (any form)] {t:'Sales follow-up leads', d:'The welcome still confirms the registration. The outlook nurture and event invi
- `data.js:861` [confirm (any form)] {t:'Fold it into Sales follow-up', d:'One message: the second Sales follow-up confirms the registration. No se
- `data.js:862` [confirm (any form)] {t:'Cap at one email a week', d:'Both journeys keep running, but only the top send each week goes. The welcome
- `data.js:863` [Marketing Ops] owners:[['Sales','Owns the live conversation'],['Advisor audience pod','Owns the journey the person just joine
- `data.js:863` [owner / owned by / owns] owners:[['Sales','Owns the live conversation'],['Advisor audience pod','Owns the journey the person just joine
- `data.js:869` [Marketing Ops] owners:[['SRG relationship lead','Owns the firm relationship'],['Institutional audience pod','Owns the event j
- `data.js:869` [owner / owned by / owns] owners:[['SRG relationship lead','Owns the firm relationship'],['Institutional audience pod','Owns the event j
- `data.js:875` [owner / owned by / owns] owners:[['Compliance & Legal','Decides what is cleared for whom'],['Advisor audience pod','Owns the advisor ex
- `data.js:879` [owner / owned by / owns] {t:'The account owner leads', d:'The team that owns the account in Salesforce sends. The other team is copied.
- `data.js:881` [Marketing Ops] owners:[['Account owner in Salesforce','Owns the relationship of record'],['Sales leadership','Sets rules acro
- `data.js:881` [owner / owned by / owns] owners:[['Account owner in Salesforce','Owns the relationship of record'],['Sales leadership','Sets rules acro
- `data.js:887` [Marketing Ops] owners:[['Sales','Owns the meeting and the log'],['Sales-led journey owner','Owns the follow-up'],['Marketing 
- `data.js:887` [owner / owned by / owns] owners:[['Sales','Owns the meeting and the log'],['Sales-led journey owner','Owns the follow-up'],['Marketing 
- `data.js:891` [confirm (any form)] {t:'One email a week, highest priority wins', d:'A global cap. The welcome confirms registration; everything e
- `data.js:893` [Marketing Ops] owners:[['Marketing Ops','Runs orchestration across journeys'],['Leadership forum','Sets global rules'],['Lead
- `data.js:893` [owner / owned by / owns] owners:[['Marketing Ops','Runs orchestration across journeys'],['Leadership forum','Sets global rules'],['Lead
- `data.js:895` [owner / owned by / owns] const OV_SCOPE = [['Every journey','A global rule, applied everywhere'],['These journeys only','Applies whenev

### model.js

- `model.js:2` [confirm (any form)] Every step card follows A1. Owners are RACI proposals for the room to confirm. */
- `model.js:2` [owner / owned by / owns] Every step card follows A1. Owners are RACI proposals for the room to confirm. */
- `model.js:6` [Marketing Ops] const ROLE_TEAMS = ['Audience pod', 'Content teams', 'Marketing Ops', 'TMT / MarTech', 'Marketing leadership',
- `model.js:7` [Marketing Ops] const TEAM_GROUP = {'Audience pod':'Marketing', 'Content teams':'Marketing', 'Marketing Ops':'Marketing', 'TMT
- `model.js:25` [Marketing Ops] 1:{covers:'Find people from signals, keep audiences true, watch data health', rows:['r2-1','r2-2'], dec:'Marke
- `model.js:26` [Marketing Ops] 2:{covers:'Score intent, route to the right journey, apply rules on every send', rows:['r2-3','r2-4'], dec:'Au
- `model.js:27` [Marketing Ops] 3:{covers:'Send the right content in the right channel, refresh and test', rows:['r2-5','r2-6'], dec:'Audience
- `model.js:31` [Marketing Ops] const ALL_STAGES_ROW = {rows:['r2-12'], covers:'Settle disputes and exceptions, add a rule if needed', dec:'Ma
- `model.js:52` [hand-off/handoff] 'Conversion':['qualified leads accepted by Sales', 'Sales hand-off rate', 'meetings booked', 'Sales follow-up 
- `model.js:61` [Marketing Ops] dec:'Audience pod', does:['Content teams','Marketing Ops','I&A','Sales','TMT / MarTech','Marketing Enablement'
- `model.js:62` [Marketing Ops] rowDec:'Audience pod (all rows)', rowDoes:'Content teams (1, 3) · Marketing Ops (3) · I&A (2, 16) · Sales (15)
- `model.js:64` [Marketing Ops] dec:'Audience pod', does:['Marketing Ops','Marketing Enablement','TMT / MarTech','Content teams','AI agents'],
- `model.js:65` [Marketing Ops] rowDec:'Audience pod (4, 7, 8, 10, 12, 13) · Content teams (9)', rowDoes:'Marketing Ops (4, 7) · Marketing Ena
- `model.js:67` [Marketing Ops] dec:'Audience pod', does:['TMT / MarTech','Marketing Enablement','I&A','Marketing Ops','Audience pod','AI agen
- `model.js:68` [Marketing Ops] rowDec:'Audience pod (5, 14) · Marketing leadership (6, 17) · Compliance & Legal (11)', rowDoes:'TMT / MarTech
- `model.js:69` [confirm (any form)] note:'Row 6 (global rules) is set once for the platform, not per journey. Here the governance check confirms t
- `model.js:71` [Marketing Ops] dec:'Audience pod', does:['Marketing Ops','TMT / MarTech'], say:['Content teams','Marketing Enablement','Compl
- `model.js:72` [Marketing Ops] rowDec:'Audience pod', rowDoes:'Marketing Ops · TMT / MarTech'}
- `model.js:97` [owner / owned by / owns] hardest:['r1-2','r1-5','r1-15'], openQ:'Who owns people who stay unknown?',
- `model.js:101` [confirm (any form)] S3:'Consent at registration is confirmed (confirm with Legal/Compliance). Gated content and disclosures are ap
- `model.js:104` [Marketing Ops] ['1.1', 1, 'Attract', 'push', 'Sees an ad, search result or social post on a topic and clicks through', 'Run p
- `model.js:106` [Marketing Ops] ['2.1', 2, 'Offer value', 'pull', 'Is offered something useful (guide, tool, subscription) in exchange for det
- `model.js:107` [confirm (any form)] ['2.2', 2, 'Become known', 'pull', 'Registers or subscribes and gives consent', 'Capture details and consent, 
- `model.js:108` [Marketing Ops] ['3.1', 3, 'Welcome', 'pull', 'Gets what was promised and sets preferences', 'Send confirmation and the promis
- `model.js:108` [confirm (any form)] ['3.1', 3, 'Welcome', 'pull', 'Gets what was promised and sets preferences', 'Send confirmation and the promis
- `model.js:109` [Marketing Ops] ['3.2', 3, 'Nurture', 'push', 'Receives a short series on the topic, adjusted to what they read', 'Run the nur
- `model.js:110` [hand-off/handoff] ['4.1', 4, 'Qualify for Sales', 'push', 'Keeps engaging, perhaps asks for more detail', 'Score engagement agai
- `model.js:112` [Marketing Ops] ['5.1', 5, 'Learn and tune', 'push', '', 'Read the scorecard monthly. Tune the gate, the offer, the nurture an
- `model.js:115` [confirm (any form)] rules:['Consent before any personal follow-up (confirm with Legal/Compliance)', 'Contact limits in nurture', '
- `model.js:116` [owner / owned by / owns] whatifs:['A visitor registers, but already sits in another push journey (e.g., a product launch burst). Which 
- `model.js:135` [Marketing Ops] S1:'The audience pod, the events team (sits in Content teams or Marketing Ops, to be decided), content teams, 
- `model.js:137` [confirm (any form)] S3:'Registration consent confirmed. Each recording and takeaway is cleared for each audience. Test that attend
- `model.js:140` [Marketing Ops] ['1.1', 1, 'Build the invitee list', 'push', 'No visible step', 'Agree a named list of clients and prospects w
- `model.js:140` [confirm (any form)] ['1.1', 1, 'Build the invitee list', 'push', 'No visible step', 'Agree a named list of clients and prospects w
- `model.js:141` [Marketing Ops] ['1.2', 1, 'Invite', 'push', 'Receives an invitation, personal from Sales or from marketing', 'Send invitation
- `model.js:142` [Marketing Ops] ['2.1', 2, 'Register', 'pull', 'Signs up, picks sessions, sets preferences', 'Capture registration, consent an
- `model.js:143` [Marketing Ops] ['3.1', 3, 'Build up to the event', 'pull', 'Gets a confirmation, reminders, the agenda and something to read 
- `model.js:143` [confirm (any form)] ['3.1', 3, 'Build up to the event', 'pull', 'Gets a confirmation, reminders, the agenda and something to read 
- `model.js:145` [Marketing Ops] ['3.3', 3, 'Immediate follow-up', 'push', 'Gets a thank-you, recordings and key takeaways. No-shows get the re
- `model.js:148` [Marketing Ops] ['5.1', 5, 'Learn and tune', 'push', '', 'Read results by session and audience. Feed into the next event and i
- `model.js:152` [owner / owned by / owns] whatifs:['A recording is cleared for one audience but not another. Who decides the version, and who builds it?
- `model.js:176` [confirm (any form)] ['1.1', 1, 'Sales touch', 'push', 'Meets or speaks with a sales rep', 'The rep logs the activity and topics in
- `model.js:177` [Marketing Ops] ['1.2', 1, 'Pick up the signal', 'push', 'No visible step', 'The logged activity reaches the marketing platfor
- `model.js:178` [Marketing Ops] ['2.1', 2, 'Choose the follow-up', 'push', 'No visible step', 'Classify the topic and choose the follow-up pat
- `model.js:179` [Marketing Ops] ['3.1', 3, 'Follow-up content', 'push', 'Receives content tied to what they discussed, within the agreed windo
- `model.js:181` [hand-off/handoff] ['4.2', 4, 'Signal back to Sales', 'push', 'No visible step', 'Share engagement with the rep (what they read, 
- `model.js:200` [owner / owned by / owns] 'Global rules matter most where journeys overlap, which is why their owner (RACI 1.6, marketing leadership acc
- `model.js:203` [Marketing Ops] ['All journeys', 'Global rules day-to-day holder (Marketing Ops and TMT / MarTech are R, marketing leadership 
- `model.js:214` [owner / owned by / owns] /* The audiences a journey reaches, defined in Set it up. The audience pod owns the journey; these are who it 

### core.js

- `core.js:6` [Marketing Ops] try { S = JSON.parse((localStorage.getItem(KEY) || "null").replace(/MAP Ops|Marketing Operations/g, "Marketing

### pages1.js

- `pages1.js:12` [owner / owned by / owns] tests:['What “known” means, and who owns people who stay unknown', 'The engagement level that sends a lead to 
- `pages1.js:166` [confirm (any form)] ${j.confirm ? `<div class="note" style="margin-top:8px;font-size:13px"><b>To confirm:</b> ${esc(j.confirm)}</d
- `pages1.js:253` [confirm (any form)] <div class="cp-ft"><span class="small muted">Alpha proposal for discussion. One journey can move from pull to 
- `pages1.js:277` [confirm (any form)] <div class="small muted" style="font-size:12px">Fields, owners and brief sizes are Alpha proposals to test in 
- `pages1.js:277` [owner / owned by / owns] <div class="small muted" style="font-size:12px">Fields, owners and brief sizes are Alpha proposals to test in 
- `pages1.js:347` [owner / owned by / owns] const owner = x.editing
- `pages1.js:356` [owner / owned by / owns] <div class="sp-own">${owner}</div>
- `pages1.js:360` [owner / owned by / owns] <div class="sp-meta"><span>${ic('shield', 12)} ${esc(meta.comp)}</span><span>Proposed owners from ${esc(meta.s
- `pages1.js:361` [owner / owned by / owns] return `<div class="sp">${head}<div class="sp-cols"><span></span><span>Question and our proposed answer</span>

### pages2.js

- `pages2.js:54` [owner / owned by / owns] <div><div class="lbl">Who owns it</div><div class="brm-v">${esc(b.owner)}</div></div>
- `pages2.js:159` [owner / owned by / owns] const D0 = OV_DEC[o.id]; const D = Object.assign({}, D0, {owners: [[CENTRAL_OWNER, 'Frequency, priority and su
- `pages2.js:179` [owner / owned by / owns] <div class="od-cards sm" style="grid-template-columns:repeat(${D.owners.length},1fr)">${D.owners.map(([t, d]) 
- `pages2.js:298` [hand-off/handoff] function compareName(k){ const map = {'r1-5':'Becomes known: who decides', 'r1-7':'Set journey rules: who deci
- `pages2.js:310` [owner / owned by / owns] <div class="wrap"><h1 class="title" style="margin:0">Compare Answers</h1><div class="sub" style="margin-top:6p
- `pages2.js:423` [owner / owned by / owns] <div class="airows">${t.does.map(([task, id, lab]) => { const g = agentById(id); return `<div class="airow"><s
- `pages2.js:432` [owner / owned by / owns] ['decides', 'Accountable', 'The owner', 1],
- `pages2.js:500` [hand-off/handoff] /* ---------- Handoffs between teams at a step ---------- */
- `pages2.js:508` [hand-off/handoff] <div title="Times work passes from one team to another across this journey"><b>${n}</b><span>handoffs between 
- `pages2.js:510` [hand-off/handoff] </div><div class="sv-src">Today shows a typical current-state workflow. Handoff counts are illustrative.</div>
- `pages2.js:524` [hand-off/handoff] <div class="cp-ft"><span class="small muted">${on} of 10 on their own · ${hoCount(vw)} handoffs between teams<
- `pages2.js:535` [Marketing Ops] <p>A small team accountable for its journey end to end. People from Marketing Ops, Marketing Enablement and I&
- `pages2.js:552` [hand-off/handoff] return `<div class="ho ${vw}"><div class="lbl row between" style="margin-bottom:8px"><span>How teams work toge
- `pages2.js:555` [hand-off/handoff] const h = ((HANDOFFS[j.from || j.id] || {})[nid]); if (!h) return '';
- `pages2.js:557` [hand-off/handoff] return `<div class="ho"><div class="lbl row between" style="margin-bottom:8px"><span>How teams work together</

### pages3.js

- `pages3.js:47` [owner / owned by / owns] ${ro.lead.map(l => `<tr><td class="rp-item">${esc(l.t)}<div class="rp-sub" style="font-weight:400">${esc(l.sai
- `pages3.js:55` [owner / owned by / owns] <div class="rp-sub" style="margin-top:8px">${total} rows across both RACI tables. Owners stay proposed until C
- `pages3.js:65` [owner / owned by / owns] {key:'agree', t:'Where Tables Agreed', d:'Owners the tables accepted as proposed.', c:'#1D6B4F', m: d => /^(RA
- `pages3.js:66` [owner / owned by / owns] {key:'challenge', t:'Where Tables Pushed Back', d:'Answers and owners a table changed, and why.', c:'#C77B00',
- `pages3.js:89` [owner / owned by / owns] <div class="small muted" style="font-size:14px">Proposed owners, with every table's challenges and the forum's
- `pages3.js:145` [owner / owned by / owns] let m = `# MAP Journey Designer · what we decided\n\nExported ${now()}. Illustrative, proposed owners. Nothing
- `pages3.js:155` [owner / owned by / owns] let b = `<h1>MAP Journey Designer · what we decided</h1><p>Exported ${esc(now())}. Illustrative content on a p
- `pages3.js:172` [hand-off/handoff] const rows = [['Handoffs between teams', hoCount('today'), hoCount('target')], ['Teams the work passes through
- `pages3.js:180` [confirm (any form)] return `<h2>Joint brief · ${esc(j.name)}</h2><table><tr><td style="width:28%"><b>Journey</b></td><td>${esc(j.n
- `pages3.js:182` [owner / owned by / owns] download('Joint brief - ' + j.name + '.doc', wordDoc('Joint brief · ' + j.name, briefHtml(j, a) + '<p><i>Expor
- `pages3.js:202` [owner / owned by / owns] <div class="sub">Every row links back to the step, overlap or RACI row it came from. Owners are proposed at te
- `pages3.js:207` [owner / owned by / owns] <table class="tbl" style="margin-top:12px"><thead><tr><th>#</th><th>Decision needed</th><th>What the tables sa
- `pages3.js:208` [owner / owned by / owns] ${d.lead.length ? d.lead.map((l, i) => `<tr><td>${i + 1}</td><td style="font-weight:600;color:#0B2E59">${esc(l
- `pages3.js:213` [owner / owned by / owns] <div class="row between" style="margin-top:20px"><span class="small muted">Draft · For discussion. Owners are 
- `pages3.js:233` [owner / owned by / owns] <span class="agent l${lv}" style="cursor:default">${esc(g.name)}</span><div style="font-size:13px;line-height:
- `pages3.js:239` [owner / owned by / owns] <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">${[['Registered before use', 
- `pages3.js:242` [owner / owned by / owns] <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px">${[['Suggestions accept
- `pages3.js:402` [owner / owned by / owns] <div class="field" style="margin-top:14px"><label>Which audience pod owns it?</label><div class="chips">${AUDS
- `pages3.js:430` [confirm (any form)] assets: (d.content || 'Welcome email, Nurture email').split(/,|·/).map(x => [x.trim(), 0]).filter(x => x[0]), 
- `pages3.js:469` [owner / owned by / owns] <div class="field"><label>${(d.kind || 'Question') === 'Question' ? 'The question' : 'The point'}</label><inpu
- `pages3.js:473` [confirm (any form)] <select class="sel" style="width:auto;padding:4px 8px;font-size:12px" data-act-change="parkMove" data-id="${p.

### designer.js

- `designer.js:122` [confirm (any form)] return {n: st.length, conf: st.filter(s => s.status === 'confirmed').length, changed: st.filter(s => s.status 
- `designer.js:128` [confirm (any form)] const ST_LBL = {proposed:['Proposed', 'st-notyet'], changed:['Changed', 'st-changed'], confirmed:['Roles confi
- `designer.js:187` [confirm (any form)] if (!s) return `<div class="card dz-ed"><div class="h3">Pick a step or a stage</div><div class="sub" style="ma
- `designer.js:219` [confirm (any form)] : `<button class="btn agree ${s.status === 'confirmed' ? 'on' : ''}" data-act="jxConfirm" ${s.dec ? '' : 'disa
- `designer.js:265` [confirm (any form)] return `<div class="dz-prog"><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${c.changed ? `
- `designer.js:288` [owner / owned by / owns] <div class="row" style="gap:8px"><span class="podpill">${ic('users', 13)} Owned by the ${esc(teamName(S.aud))}
- `designer.js:292` [confirm (any form)] ${section('flow', 2, 'The Journey', 'Always on · click a box to change it and confirm who decides', () => flow
- `designer.js:325` [hand-off/handoff] const SALES_OPTS = ['A Sales alert when engagement passes an agreed level', 'Sales takes over named accounts; 
- `designer.js:374` [confirm (any form)] const stOf = s => s.status === 'confirmed' ? 'agreed' : s.status === 'forum' ? 'challenged' : s.status === 'ch
- `designer.js:402` [owner / owned by / owns] if (cur.k === 'aud') return ssHead(n, 'Who This Journey Is For', `The ${esc(teamName(S.aud))} owns this journe
- `designer.js:412` [confirm (any form)] return ssHead(n, s.t || 'New set-up step', s.id === 'S1' ? esc(SETUP_RULE) : 'Complete what this journey needs
- `designer.js:435` [confirm (any form)] const next = L[L.indexOf(cur) + 1]; if ((s.status === 'confirmed' || s.status === 'forum') && next) { x.sstep 
- `designer.js:560` [confirm (any form)] if (s.status === 'confirmed') { s.status = 'changed'; jxRe(); return; }
- `designer.js:561` [confirm (any form)] s.status = 'confirmed'; editMark(); record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.c
- `designer.js:562` [confirm (any form)] toast('Roles confirmed and saved to What we decided'); jxRe(); };
- `designer.js:619` [confirm (any form)] if (!n) { const e = $('.ss-body select[data-f="t"]'); if (e) e.focus(); toast('Step added. Name it, then confi
- `designer.js:705` [confirm (any form)] ACT.jxResetAll = () => ask('Your edits and confirmations for this journey are cleared. Saved decisions stay in
- `designer.js:710` [confirm (any form)] record({screen:'Journey', what:'Journey saved · ' + j.name, choice:`${x.stages.length} stages · Set-up: ${a.co
- `designer.js:724` [confirm (any form)] const open = ordered(x).filter(s => s.dec === DECIDES_OPEN); const notyet = ordered(x).filter(s => s.status !=
- `designer.js:727` [confirm (any form)] <div class="of-stats"><span><b>${x.stages.length}</b> stages</span><span><b>${x.steps.filter(s => s.ph === 'ru
- `designer.js:735` [confirm (any form)] ${notyet.length ? `<div class="lbl" style="margin-top:10px">Roles not confirmed yet</div><div class="small" st
- `designer.js:736` [confirm (any form)] ${!open.length && !notyet.length ? '<div class="sub" style="margin-top:8px">Every step has its roles confirmed
- `designer.js:744` [owner / owned by / owns] let b = `<h1>${esc(j.name)}</h1><p>${esc(teamName(audOfJ(j.id)))} · exported ${esc(now())}. Illustrative journ
- `designer.js:794` [confirm (any form)] <label class="field" style="margin-top:12px"><span class="lbl">What does the person see?</span><textarea class

### readout.js

- `readout.js:47` [owner / owned by / owns] let b = `<h1>${esc(title)}</h1><p>Exported ${esc(now())}. Illustrative content on a proposed operating model. 
- `readout.js:52` [owner / owned by / owns] b += `<h2>Decisions for leadership</h2>` + (L.lead.length ? `<table><tr><th>#</th><th>Decision needed</th><th>
- `readout.js:74` [owner / owned by / owns] b += `<h2>AI agents</h2><table><tr><th>Agent</th><th>What it does</th><th>Accountable team</th><th>Level</th><
- `readout.js:102` [owner / owned by / owns] let m = `# MAP Journey Designer · session readout\n\nExported ${now()}. Illustrative, proposed owners. Nothing
- `readout.js:103` [owner / owned by / owns] m += `## Decisions for leadership\n\n` + (L.lead.length ? L.lead.map((l, i) => `${i + 1}. **${l.t}** (${l.st})
- `readout.js:107` [owner / owned by / owns] m += `## AI agents\n\n` + D.agents.map(a => `- ${a.g.name}: ${a.g.does} · ${a.g.owner} · ${a.level}${a.changed
- `readout.js:121` [owner / owned by / owns] download(J0.j.name + ' for agents.md', `# ${J0.j.name} · journey for agents\n\nExported ${now()}. Illustrative

### undo.js

- `undo.js:1` [confirm (any form)] /* MAP Journey Designer · undo, redo and in-app confirmations (Dec 9 v2, patch 6).
- `undo.js:5` [confirm (any form)] ask(): a confirmation box drawn by the app. The browser's own confirm() is blocked in some viewers (hosted
- `undo.js:16` [confirm (any form)] jxMove:'move step', stMove:'move stage', drop:'move step', jxConfirm:'confirm roles', jxForum:'send to forum',
- `undo.js:18` [confirm (any form)] let undoAct = '';   // what the last change was, for Undo's message (a confirmed dialog names its own)
- `undo.js:79` [confirm (any form)] /* ---------- confirmations drawn by the app ---------- */

### extras.js

- `extras.js:80` [confirm (any form)] out += `<rect x="${cx}" y="${cy}" width="${CW}" height="${h}" rx="8" fill="#FFFFFF" stroke="${s.status === 'co
- `extras.js:103` [owner / owned by / owns] out += pfText(PAD, y + 12, ['MAP Journey Designer  ·  ' + now() + '  ·  Illustrative, proposed owners. Not CG-

### fragments/AI.html

- `AI.html:33` [owner / owned by / owns] <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px 18px"><div style="display: flex; gap: 8px
- `AI.html:39` [owner / owned by / owns] <div style="display: flex; gap: 10px"><div style="flex: 1 1 0; background: #FFFFFF; border: 1px solid #B5E6DC;

### fragments/CheckIn.html

- `CheckIn.html:33` [owner / owned by / owns] <span style="font-size: 12px; line-height: 17px; color: rgba(0,41,75,0.78)">• What &ldquo;known&rdquo; means, 

### fragments/SeeBrief.html

- `SeeBrief.html:14` [hand-off/handoff] <div style="margin-top: 4px; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 10px; fo
- `SeeBrief.html:18` [confirm (any form)] <div style="padding: 12px; display: flex; flex-direction: column; gap: 9px; flex: 1 1 auto"><div style="border
- `SeeBrief.html:24` [hand-off/handoff] <div style="margin-top: 4px; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 10px; fo

### fragments/SeeRegister.html

- `SeeRegister.html:14` [owner / owned by / owns] <ul style="margin: 0; padding-left: 18px; font-size: 14px; line-height: 22px; color: #374151; display: flex; f

### fragments/Terms.html

- `Terms.html:7` [owner / owned by / owns] <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px"><dl style="margin: 0; 
