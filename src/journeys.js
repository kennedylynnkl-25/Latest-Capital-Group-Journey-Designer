/* MAP Journey Designer · the three always-on example journeys (Dec 10 spec, from the always-on journeys deck).
   Every journey runs across the five activation stages. Each stage has a one-line goal. Nodes are one of six kinds:
     step     a card with a Signal (what the person did, or how long since they last did something) and an Action
     entry    a step tagged as an entry point; the tag names one of the entry points picked in the brief (ep)
     decision a gray diamond: a question, a "signal or wait" line and at least two labelled paths
     exit     a navy pill: "Exit: <where they go>"
     burst    a dashed plum card: a time-bound campaign burst that plugs into the journey
     review   stage 5 only, teal: the team's review (how often, and what it looks at)
   Links: go = [[label, key], ...] (s.go on a node). Overlaps are numbered as on the overlaps slide, so the same overlap keeps its
   number in every journey. Everything here is fictional and illustrative. Timings and rules are placeholders. */
'use strict';

const NODE_KINDS = {
  step:{l:'Step', d:'A card with a signal and an action'},
  entry:{l:'Entry point', d:'A step tagged as an entry point from the brief'},
  decision:{l:'Decision', d:'A question, a signal or wait, and two or more paths'},
  exit:{l:'Exit', d:'Where people go when they leave'},
  burst:{l:'Campaign burst', d:'A time-bound burst that plugs into the journey'},
  review:{l:'Team review', d:'Stage 5 only: how often the team reviews it, and what it looks at'}};
const TRIGGER_HELP = 'The signal is what the person did, or how long since they last did something; the action is what the journey does next. Nothing waits for a send date.';
const LEGAL_NOTE = 'Confirm with Legal/Compliance';

/* The overlaps slide: one person can be in several journeys at once, so shared rules decide which message goes first. */
const OV_ALL = {
  1:'Content-to-Known × Event Follow-Up', 2:'Any journey × Meeting Follow-Up', 3:'One person, two audiences',
  4:'Firm × individual', 5:'Prospect × existing client', 6:'Campaign burst × live journey'};

/* [key, stage, kind, title, a, b, go, extra]
   step / entry: a = signal, b = action · decision: a = question, b = signal or wait · exit: a = where they go
   burst: a = what it is · review: a = how often, b = what it looks at
   extra: ep (entry point from the brief), tools and AI help, for the Technology & data and AI pills; legal: true shows the Legal/Compliance note */
const AO = {
  u2k:{
    name:'Content-to-Known', sub:'Unknown to known', summary:"Insights bring people in, subscribing makes them known, and the series runs until they're ready.",
    loop:'Runs every day for anyone. Content refreshes over time, and results reshape audience and rules.',
    goals:['Reach people interested in our topics', 'Get them to subscribe to insights', 'Welcome them and learn their interests', "Build interest until they're ready to talk", 'Learn what works and improve it'],
    nodes:[
      ['a1', 1, 'entry', 'Paid social ads', 'Matches target audience', 'Promote our content', [['', 'a4']], {ep:'Clicks a paid ad', tools:['Paid social', 'AEP'], ai:'Suggests lookalike audiences and placements'}],
      ['a2', 1, 'entry', 'Search', 'Searches our topics', 'Our content ranks', [['', 'a4']], {ep:'Visits key web pages', tools:['AEM'], ai:'Suggests the topics people search for'}],
      ['a3', 1, 'step', 'Follow-up ad', "Read, didn't subscribe", 'Ad back to insights', [], {tools:['Paid social', 'AEP']}],
      ['a4', 2, 'step', 'Insights page', 'Browses insights', 'Invite them to subscribe', [['', 'a5']], {tools:['AEM', 'CJA'], ai:'Picks the next insight to show'}],
      ['a5', 2, 'decision', 'Subscribes to insights?', 'watch for 14 days', '', [['Yes', 'a6'], ['No', 'a3']]],
      ['a6', 2, 'step', 'Becomes known', 'Subscribes', 'Profile + consent', [['', 'a7']], {tools:['AEP', 'AEM'], legal:true}],
      ['a7', 3, 'step', 'Welcome email', 'Just subscribed', 'Pick insight topics', [['', 'a9']], {tools:['AJO', 'Email'], ai:'Drafts welcome versions for the team to check'}],
      ['a8', 3, 'burst', 'Campaign burst', 'A seasonal content campaign drops into the series, then out'],
      ['a9', 4, 'step', 'Ongoing content series', '2 weeks since last piece', "Next piece they'd like", [['', 'a10'], ['', 'a12']], {tools:['AJO', 'AEM'], ai:'Suggests the next best content'}],
      ['a10', 4, 'decision', 'Ready to talk?', 'asks for a call or reads 3+ on a topic', '', [['Yes', 'a11'], ['Not yet', 'a9']]],
      ['a11', 4, 'exit', 'Sales follows up on their topics'],
      ['a12', 5, 'exit', 'No opens in 6 months: monthly newsletter'],
      ['a13', 5, 'review', 'Journey readout', 'Monthly', 'What worked, what to change', [], {tools:['CJA']}]],
    overlaps:[
      [1, 'Event Follow-Up', 'Someone in this series registers for an event.', 'The event goes first; the series pauses, then resumes.', ['a9']],
      [2, 'Meeting Follow-Up', 'Sales books a meeting with them or their firm.', 'Meeting follow-up goes first; only Sales-agreed content.', ['a11']],
      [6, 'A content burst', 'A seasonal campaign drops into the series.', 'Bursts count toward the same contact limit.', ['a8']]]},
  event:{
    name:'Event Follow-Up', sub:'Event follow-up', summary:'One journey runs after every event; the path depends on registering and attending.',
    loop:"Runs after every event. Each event's results shape the next invite list and follow-up.",
    goals:['Invite the right people to the next event', 'Get them registered', 'Get them there, or send what they missed', 'Turn interest into a conversation', 'Improve follow-up for the next event'],
    nodes:[
      ['b1', 1, 'entry', 'Event invite', 'Fits the event audience', 'Send the invite', [['', 'b4']], {ep:'Registers for an event', tools:['AJO', 'Event platform'], ai:'Suggests who to invite'}],
      ['b2', 1, 'entry', 'Web invite', 'Saw the event page', 'Banner on site, social', [['', 'b4']], {ep:'Registers for an event', tools:['AEM', 'Paid social']}],
      ['b3', 1, 'burst', 'Campaign burst', "Each event's topic plugs in (webinar, conference or roadshow)"],
      ['b4', 2, 'decision', 'Registered?', 'wait 7 days', '', [['Yes', 'b7'], ['No', 'b5']]],
      ['b5', 2, 'step', 'Last-chance invite', '3 days out, not registered', 'One reminder', [['', 'b6']], {tools:['AJO', 'Email']}],
      ['b6', 2, 'exit', 'Back to their usual nurture'],
      ['b7', 3, 'step', 'Confirm + remind', 'Registers', 'Calendar hold, reminders', [['', 'b8']], {tools:['Event platform', 'AJO'], legal:true}],
      ['b8', 3, 'decision', 'Attended?', 'event day', '', [['Yes', 'b10'], ['No', 'b9']]],
      ['b9', 3, 'step', 'Recording + recap', 'Registered, missed it', 'Send within 24 hours', [['', 'b11']], {tools:['AEM', 'AJO'], ai:'Drafts the recap for the team to check'}],
      ['b10', 4, 'step', 'Same-day thank-you', 'Attended', 'Materials + a resource', [['', 'b11']], {tools:['AJO', 'Email'], ai:'Suggests the resource that fits the session'}],
      ['b11', 4, 'decision', 'Asked a question or for a meeting?', 'within 14 days', '', [['Yes', 'b12'], ['No', 'b13']]],
      ['b12', 5, 'exit', 'Relationship manager follows up in 2 days'],
      ['b13', 5, 'exit', 'Back to their usual nurture'],
      ['b14', 5, 'review', 'Event readout', 'After each event', 'What worked, what to change', [], {tools:['CJA']}]],
    overlaps:[
      [1, 'Content-to-Known', 'Someone in that series registers.', 'This journey goes first; the series pauses.', ['b7']],
      [3, 'Another audience', 'A consultant advises several invited plans.', 'One contact limit per person.', ['b1']],
      [5, 'Existing clients', 'A current client is on the invite list.', 'Client version of the invite; no prospect follow-up.', ['b2']]]},
  sales:{
    name:'Meeting Follow-Up', sub:'Sales-led', summary:"Sales logs a meeting; the journey handles prep, follow-up and content until there's an outcome.",
    loop:'Runs for every Sales meeting. Sales feedback reshapes content, timing and prep.',
    goals:['Start when Sales books a meeting', 'Match the meeting to the right content', 'Prepare, meet and follow up', 'Keep the conversation going to an outcome', 'Learn from what Sales hears back'],
    nodes:[
      ['c1', 1, 'entry', 'Meeting set', 'Sales logs it in CRM', 'Start the journey', [['', 'c2']], {ep:'Sales logs a meeting or request', tools:['Salesforce', 'AEP']}],
      ['c2', 2, 'step', 'Match the topic', 'Sales tags the topic', 'Pick the content track', [['', 'c4']], {tools:['Salesforce', 'AEM'], ai:'Suggests the content track for the topic'}],
      ['c3', 2, 'burst', 'Campaign burst', 'New product launch content, added only if Sales agrees'],
      ['c6', 2, 'step', 'Reschedule nudge', 'Not held in 5 days', 'Note from Sales', [['', 'c4']], {tools:['Salesforce', 'Email']}],
      ['c4', 3, 'step', 'Pre-meeting pack', 'Meeting is 2 days away', 'Send what Sales chose', [['', 'c5']], {tools:['AJO', 'AEM'], ai:'Suggests what to include for the meeting topic'}],
      ['c5', 3, 'decision', 'Meeting held?', 'Sales updates CRM', '', [['Yes', 'c7'], ['No', 'c6']]],
      ['c7', 3, 'step', 'Post-meeting follow-up', 'Meeting held', 'Materials + answers', [['', 'c8']], {tools:['AJO', 'AEM'], ai:'Drafts answers to follow-up questions for Sales to check'}],
      ['c8', 4, 'step', 'Ongoing updates', 'No outcome after a month', 'Content for their needs', [['', 'c9']], {tools:['AJO', 'AEM'], ai:'Suggests the next best content'}],
      ['c9', 4, 'decision', 'Outcome from Sales?', 'updated monthly', '', [['Yes', 'c11'], ['No', 'c12'], ['Still open', 'c10']]],
      ['c10', 4, 'step', 'Sales alert', 'Engages with an update', 'Tell Sales to call', [], {tools:['Salesforce', 'AJO']}],
      ['c11', 5, 'exit', 'Next step agreed: moves to onboarding'],
      ['c12', 5, 'exit', 'Not now: nurture, check in 6 months'],
      ['c13', 5, 'review', 'Journey readout', 'Monthly', 'Sales feedback, what to change', [], {tools:['CJA', 'Salesforce']}]],
    overlaps:[
      [2, 'All other journeys', 'The contact is in other journeys too.', 'This journey goes first; others send only Sales-agreed content.', ['c1']],
      [4, 'Content-to-Known', 'Others at the same firm are in that series.', 'Hold sends to the firm around key meetings.', ['c8']],
      [6, 'A launch burst', 'A new product launches mid-conversation.', 'Added only if Sales agrees.', ['c7']]]}
};

/* A node from its compact form. Role fields stay on every node so the role screens and exports keep working. */
function aoNode(a){
  const [key, st, kind, t, p, q, go, ex] = a; const e = ex || {};
  const n = {key, id: key, ph:'run', st, kind, t, trg:'', act:'', q:'', wait:'', where:'', often:'', look:'', go: (go || []).map(([l, to]) => ({l, to})),
    tools: e.tools || [], ai: e.ai || '', legal: !!e.legal, ep: e.ep || '', ty:'', person:'', work:'', sin:'', out:'', ch:'', dec:'Audience team', does:[], say:[], raci:[], mc:'', mm:'', tag:'', br:'', status:'proposed'};
  if (kind === 'step' || kind === 'entry') { n.trg = p; n.act = q; }
  else if (kind === 'decision') { n.q = t; n.wait = p; }
  else if (kind === 'exit') { n.where = t; n.t = 'Exit'; }
  else if (kind === 'burst') n.what = p;
  else if (kind === 'review') { n.often = p; n.look = q; n.dec = 'Audience team'; }
  return n;
}
const aoSpec = jid => { const j = typeof J === 'function' ? J(jid) : null; return AO[jid] || (j && AO[j.from]) || null; };
const aoOverlaps = jid => { const sp = aoSpec(jid); return sp ? sp.overlaps.map(([n, w, what, rule, at]) => ({id: 'o' + n, n, with: w, what, rule, at: at.slice()})) : []; };
