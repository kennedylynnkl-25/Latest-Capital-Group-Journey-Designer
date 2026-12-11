/* MAP Journey Designer · the joint brief (Dec 11, always-on journeys deck).
   Set It Up is the brief: a short header, then five sections shown one at a time, 20 questions and 2 optional ones.
   Pick-many questions use a multi-select dropdown that ends with "Other": what a person types becomes a new option for
   the rest of the session (S.jbAdd), is selected, is marked "added in session" and is exported. Marketing Enablement
   questions take a status (Yes, ready · Partly, needs work · No, needs work) and a short note. Every question has an
   (patch 101: no "AI could pre-fill this" checkbox). Roles are not shown here: each section has "See how teams work together". */
'use strict';

const JB_TEAMS = ['Audience team', 'Content teams', 'Product marketing', 'Sales', 'I&A', 'Marketing Operations', 'Marketing Enablement'];
const JB_TYPES = [
  {v:'Transactional', d:'Starts when someone does something specific, and ends when they reach the goal'},
  {v:'Nurture', d:'Builds the relationship over time until the person is ready for a next step'}];
const JB_ACCT = ['Advisor audience team', 'Institutional audience team', 'SRG audience team'];
const JB_STATUS = ['Draft', 'In review', 'Approved'];
const JB_SIZES = [
  {v:'Small', d:'Reuses approved content in one or two channels. Lighter review; optional questions skipped.'},
  {v:'Standard', d:'Some new content, several channels or teams. Full review; optional questions in.'},
  {v:'Large', d:'Mostly new content, paid media or many teams. Full review; optional questions in.'}];
const JB_ME = [{v:'Yes, ready', c:'ok'}, {v:'Partly, needs work', c:'part'}, {v:'No, needs work', c:'no'}, {v:'Not sure', c:'unsure'}];
const JB_NOTREADY = /^(Partly|No,|Not sure)/;   // patch 104: Not sure is a gap to find out, not a No
/* Who runs it after launch: four small pickers, each its own multi-select */
const JB_RUN = [
  {id:'runWatch', l:'Who watches results', opts:['Audience team', 'I&A', 'Sales', 'Marketing Operations', 'Marketing Enablement']},
  {id:'runContent', l:'Who keeps content current', opts:['Content teams', 'Product marketing', 'Audience team', 'Sales']},
  {id:'runStop', l:'Who decides to change or stop it', opts:['Audience team lead', 'Audience team', 'Marketing leadership', 'Sales lead']},
  {id:'runOften', l:'How often it is reviewed', opts:['Weekly', 'Every two weeks', 'Monthly', 'Quarterly', 'After each event'], illus:true}];

/* The five sections and their questions, in this order (Dec 11 v2 deck: 19 questions and 3 optional; patch 72 made the stage question required: 20 and 2; patch 105 put Goals and success first). me: answered by Marketing
   Enablement. opt: optional, hidden on a Small journey. legal: shows "Confirm with Legal/Compliance". illus: options include timings. */
const JB_SECS = [
  {n:1, t:'Goals and success', fields:[
    {id:'why', kind:'text', q:'Why are we building this, and what problem does it solve for them?', ph:'For example: most readers stay anonymous, so we can\'t follow up. Advisors want practical content to use with clients.'},
    {id:'act', q:'What do we want people to do?', opts:['Subscribe to insights', 'Read or download content', 'Register for an event', 'Book a meeting', 'Meet with Sales', 'Agree a next step', 'Talk to Sales', 'Talk to a relationship manager', 'Request research']},
    {id:'worked', q:"How will we know it's working?", opts:['People reach the goal', 'Unknown visitors become known', 'Insight subscribers', 'Attendance', 'Meetings requested', 'Meetings booked', 'Follow-ups sent on time', 'Next steps agreed', 'Opt-outs stay low']},
    {id:'learn', opt:true, q:'Optional: What do we already know, and what do we want to test?',
     opts:{'What we know':['Past results from similar journeys', 'Research or survey data', 'Sales feedback', 'Nothing yet, this is new'], 'What we want to test':['Message or subject line', 'Timing', 'Channel mix', 'Content version', 'Hold back a control group']}}]},
  {n:2, t:'Audience and signals', fields:[
    {id:'aud', q:'Who is this journey for?',
     opts:{'Advisor':['RIA', 'Wirehouse', 'IBD / regional BD', 'RPA', 'Home office / gatekeeper'],
       'Institutional':['Corporate pension (DB)', 'Public pension', 'DC plan sponsor', 'Endowments and foundations', 'Insurers', 'Sovereign wealth / official', 'Investment consultants and OCIOs'],
       'People within them':['Advisor or lead advisor', 'Team members and associates', 'Decision maker', 'CIO or investment staff', 'Consultant or OCIO contact', 'Plan sponsor or committee member'],
       'Known or unknown':['Known visitor', 'Unknown visitor']}},
    {id:'in', q:'What is the entry point?', hint:'Each one you pick can be tagged on a card in the journey.',
     opts:['Visits key web pages', 'Subscribes or downloads', 'Gets an event invite', 'Registers for an event', 'Attends or misses an event', 'Opens or clicks an email', 'Clicks a paid ad', 'Sales logs a meeting or request', 'Becomes a client']},
    {id:'out', kind:'exit', q:'What is the exit point, and can they come back?', illus:true,
     opts:['Reaches the goal', 'Sales takes over', 'An outcome from Sales', 'Asks to meet', 'Goes quiet for a set time', 'No opens in 6 months', 'No reply in 14 days', 'Not now: check again in 6 months', 'Opts out', 'Moves to another journey']},
    {id:'move', kind:'text', illus:true, q:"What moves people forward, and what if they don't respond?", ph:'The signals between steps, how long we wait, and the fallback step'},
    {id:'meAud', kind:'me', me:'Marketing Enablement', noNote:true, q:'Do we have the information to build this audience list today?'}]},
  {n:3, t:'Content and channels', fields:[
    {id:'content', q:'What content is needed?',
     opts:['Existing approved content', 'Existing insights library', 'Subscribe page and welcome email', 'Event materials', 'A new recap per event', 'Answers to open questions', 'Content that needs updating', 'New content (sets the launch date)', 'Product and fund information']},
    {id:'ch', q:'What channels will be used, and what content will be provided within each channel?', illus:true,
     opts:{'Channels':['Email', 'Website', 'Paid media', 'Social', 'Events and webinars', 'Sales alert', 'Direct mail'], 'How often':['Only when they act', 'Up to weekly', 'Every two weeks', 'Monthly']}},
    {id:'msg', kind:'stages', q:"What's the goal and the key message at each stage?"},
    {id:'bursts', opt:true, q:'Optional: Which campaigns or launches can plug in?', opts:['Product launch', 'Seasonal content push', 'Market-event response', 'Event topic']},
    {id:'meCh', kind:'me', me:'Marketing Enablement', q:'Can we build this in our channels today?'}]},
  {n:4, t:'Rules and partners', fields:[
    {id:'rules', q:'What rules do we need to set in place?', illus:true, opts:['Contact limits', 'Events and meetings go first', 'Goes first while the event is live', 'Goes first over other journeys', 'Sales approves every send', 'Who should never get it', 'Quiet periods', 'Clients get the client invite', 'Pause when content is on hold']},
    {id:'sales', q:'When does Sales get involved in the journey?', illus:true,
     opts:['When they ask to talk', 'When they ask for a call or read 3+ pieces on a topic', 'When engagement is high', 'When a key firm or account engages', 'When they register for or attend an event', 'From the start: Sales leads throughout']},
    {id:'meConsent', kind:'me', me:'Marketing Enablement', legal:true, q:'Do we have consent, and can the rules run automatically?'},
    {id:'meTrack', kind:'me', me:'Marketing Enablement, with I&A', q:'Can we measure success today?'}]},
  {n:5, t:'Approvals and AI', fields:[
    {id:'approve', q:'Who needs to approve it?', legal:true, opts:['Compliance review of content', 'Required disclosures', 'Legal review', 'Audience team lead', 'Marketing leadership']},
    {id:'aiHelp', q:'Where can AI plug in to help?',
     opts:['Suggest the next best content', 'Draft content versions', 'Draft the recap', 'Summarize Q&A or feedback', 'Draft answers to follow-up questions', 'Spot where people drop off', 'Pre-fill the brief']},
    {id:'run', kind:'grid', q:'Who runs it after launch?'},
    {id:'signoff', q:'Who signs off on this brief?', opts:['Advisor audience team lead', 'Institutional audience team lead', 'SRG audience team lead', 'Content lead', 'Sales lead', 'Marketing leadership']}]}
];
const JB_FIELDS = JB_SECS.flatMap(s => s.fields.map(f => Object.assign({sec: s.n}, f)));
/* The exit question's second picker */
const JB_BACK = {id:'back', l:'Can enter back in the journey', opts:['Yes, if they re-engage', 'Yes, at the next event or meeting', 'No']};
const JB_F = Object.fromEntries(JB_FIELDS.concat(JB_RUN.map(r => Object.assign({sec: 5, q: r.l, sub: true}, r)), [Object.assign({sec: 2, q: JB_BACK.l, sub: true}, JB_BACK)]).map(f => [f.id, f]));
const JB_REQ = JB_FIELDS.filter(f => !f.opt), JB_OPT = JB_FIELDS.filter(f => f.opt);
/* "x of 20 questions answered", plus the optional ones when they are shown */
function jbProgress(jb){
  const a = JB_REQ.filter(f => jbAnswered(jb, f)).length, o = JB_OPT.filter(f => jbAnswered(jb, f)).length;
  return `${a} of ${JB_REQ.length} questions answered` + (jb.size === 'Small' ? '' : ` · ${o} of ${JB_OPT.length} optional`);
}
const jbBase = f => !f.opts ? [] : Array.isArray(f.opts) ? f.opts : Object.values(f.opts).flat();

/* The three example briefs, as filled in on the deck (Dec 11 v2; fictional, generic; answers are illustrative) */
const JB_START = {
  u2k:{type:'Nurture', size:'Standard', team:'Advisor audience team', f:{
    aud:['RIA', 'IBD / regional BD', 'Wirehouse', 'Advisor or lead advisor', 'Team members and associates'],
    in:['Clicks a paid ad', 'Visits key web pages'], out:['Sales takes over', 'No opens in 6 months', 'Opts out'], back:['Yes, if they re-engage'],
    move:'Subscribes in 14 days, or a follow-up ad · Asks for a call or reads 3+ on a topic',
    meAud:{st:'Partly, needs work', t:'Once subscribed; ad clicks need set-up'},
    why:"Most readers stay anonymous, so we can't follow up. Advisors want practical content to use with clients.",
    act:['Subscribe to insights', 'Talk to Sales'], worked:['Insight subscribers', 'Meetings booked', 'Opt-outs stay low'],
    content:['Existing insights library', 'Subscribe page and welcome email'], ch:['Email', 'Website', 'Paid media', 'Sales alert', 'Every two weeks'],
    meCh:{st:'Partly, needs work', t:'Email and web ready; paid audiences need set-up'},
    rules:['Contact limits', 'Events and meetings go first', 'Who should never get it'], sales:['Asks for a call or reads 3+ pieces on a topic', 'Followed up', 'Meeting held', 'Not a fit'],
    meConsent:{st:'Partly, needs work', t:'Web tracking consent still being set up'}, meTrack:{st:'No, needs work', t:'Ready-to-talk signals not tracked yet'},
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Suggest the next best content', 'Draft content versions'],
    runWatch:['Audience team', 'I&A'], runContent:['Content teams'], runStop:['Audience team lead'], runOften:['Monthly'], signoff:['Advisor audience team lead']}},
  event:{type:'Transactional', size:'Standard', team:'Institutional audience team', f:{
    aud:['Corporate pension (DB)', 'Public pension', 'Endowments and foundations', 'Investment consultants and OCIOs', 'CIO or investment staff'],
    in:['Gets an event invite', 'Registers for an event', 'Attends or misses an event'], out:['Asks to meet', 'No reply in 14 days', 'Opts out'], back:['Yes, at the next event or meeting'],
    move:'Registers in 7 days, or one reminder · Attends or not · Asks to talk in 14 days',
    meAud:{st:'Partly, needs work', t:'Attendance needs matching'},
    why:'Attendees rarely hear from us after events, so interest goes cold. They want the materials and a way to ask questions.',
    act:['Register for an event', 'Talk to a relationship manager'], worked:['Attendance', 'Meetings requested', 'Opt-outs stay low'],
    content:['Event materials', 'A new recap per event', 'Product marketing', 'Content teams'], ch:['Email', 'Events and webinars', 'Website', 'Social', 'Only when they act'],
    meCh:{st:'Partly, needs work', t:'Email and events ready; recap needs set-up'},
    rules:['Goes first while the event is live', 'Contact limits', 'Clients get the client invite'], sales:['When they ask to talk', 'When a key firm or account engages'],
    meConsent:{st:'Partly, needs work', t:'Email consent in place; rules set by hand today'}, meTrack:{st:'Yes, ready', t:'Registrations and attendance by person'},
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft the recap', 'Summarize Q&A or feedback'],
    runWatch:['Audience team', 'I&A'], runContent:['Content teams'], runStop:['Audience team lead'], runOften:['After each event'], signoff:['Institutional audience team lead']}},
  sales:{type:'Transactional', size:'Small', team:'SRG audience team', f:{
    aud:['Home office / gatekeeper', 'Decision maker', 'Team members and associates'],
    in:['Sales logs a meeting or request'], out:['An outcome from Sales', 'Not now: check again in 6 months'], back:['Yes, at the next event or meeting'],
    move:'Meeting held · Engages with an update · Monthly outcome from Sales',
    meAud:{st:'Partly, needs work', t:'CRM contacts and meeting status; outcome not recorded yet'},
    why:'Follow-up depends on who remembers to send it. Contacts should get the right materials before and after every meeting.',
    act:['Meet with Sales', 'Agree a next step'], worked:['Follow-ups sent on time', 'Next steps agreed', 'Opt-outs stay low'],
    content:['Existing approved content', 'Answers to open questions', 'Sales', 'Product marketing'], ch:['Email', 'Sales alert', 'Website', 'Only when they act', 'Monthly'],
    meCh:{st:'Partly, needs work', t:'Email ready; Sales alerts need set-up'},
    rules:['Goes first over other journeys', 'Sales approves every send'], sales:['From the start: Sales leads throughout'],
    meConsent:{st:'Partly, needs work', t:'CRM contacts; hold rule set by hand'}, meTrack:{st:'No, needs work', t:'Outcome not recorded in CRM yet'},
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft answers to follow-up questions'],
    runWatch:['Sales', 'I&A'], runContent:['Product marketing'], runStop:['Audience team lead'], runOften:['Monthly'], signoff:['SRG audience team lead', 'Sales lead']}}
};
/* Dec 11 v2: options renamed to the deck's wording, so a brief written before keeps its answers */
const JB_RENAME = {'Subscribe':'Subscribe to insights', 'Subscribers':'Insight subscribers', 'Event attendance':'Attendance', 'Sales follow-ups completed':'Follow-ups sent on time',
  'Clients get the client version':'Clients get the client invite', 'Priority over other journeys':'Goes first over other journeys', 'Back in if they re-engage':'Yes, if they re-engage', 'Back for the next event':'Yes, at the next event or meeting', 'Back in with a new meeting':'Yes, at the next event or meeting', 'No, they stay out':'No'};

/* ---------- state: S.jx[jid].jb (v3), and options added in the session in S.jbAdd[fieldId] ---------- */
const jbBlank = f => f.kind === 'text' ? {t:'', ai:false} : f.kind === 'me' ? {st:'', t:'', ai:false} : f.kind && f.kind !== 'exit' ? {m:{}, ai:false} : {v:[], ai:false};
const jbSeed = (f, v) => { const a = jbBlank(f); if (v == null) return a; if (f.kind === 'text') a.t = v; else if (f.kind === 'me') Object.assign(a, v); else if (!f.kind || f.kind === 'exit') a.v = v.slice(); return a; };
/* Patch 105: Goals and success is now section 1 and Audience and signals section 2. Saved sections, team roles
   and the open section swap once, so nothing lands under the wrong section. */
function jbS12(x, jb){
  if (!jb || jb.s12) return jb;
  const sw = o => { if (!o) return; const a = o[1], b = o[2]; delete o[1]; delete o[2]; if (b !== undefined) o[1] = b; if (a !== undefined) o[2] = a; };
  sw(jb.done); sw(jb.teams); if (+x.jbSec === 1) x.jbSec = 2; else if (+x.jbSec === 2) x.jbSec = 1;
  jb.s12 = 1; return jb;
}
const JB_NOPROV = ['Content teams', 'Product marketing', 'Audience team', 'Sales', 'No new content needed to launch'];
function jbNoProv(jb){ if (!jb || jb.np) return jb; const c = jb.f && jb.f.content; if (c && c.v) c.v = c.v.filter(v => !JB_NOPROV.includes(v)); jb.np = 1; return jb; }
const JB_SALESMAP = {'Asks to talk':'When they ask to talk', 'Asks for a call or reads 3+ pieces on a topic':'When they ask for a call or read 3+ pieces on a topic', 'High engagement':'When engagement is high', 'Key firm or account':'When a key firm or account engages', 'Sales leads throughout':'From the start: Sales leads throughout', 'Followed up':'', 'Meeting held':'', 'Next step agreed':'', 'Not a fit':'', 'Not now':''};
function jbSalesQ(jb){ if (!jb || jb.sq) return jb; const c = jb.f && jb.f.sales; if (c && c.v) c.v = uniq(c.v.map(v => v in JB_SALESMAP ? JB_SALESMAP[v] : v).filter(Boolean)); jb.sq = 1; return jb; }
function jbAiQ(jb){ if (!jb || jb.aq) return jb; const c = jb.f && jb.f.aiHelp; if (c && c.v) c.v = c.v.filter(v => !['Audience team', 'Content teams', 'Sales', 'Compliance'].includes(v)); jb.aq = 1; return jb; }
function jbState(jid){ const x = jx(jid); return jbAiQ(jbSalesQ(jbNoProv(jbS12(x, jbState0(jid))))); }
function jbState0(jid){
  const x = jx(jid); if (x.jb && x.jb.v === 5) { jbInvite(jid, x.jb); return x.jb; }
  if (x.jb && x.jb.v === 4) { jbUp5(jid, x.jb); jbInvite(jid, x.jb); return x.jb; }
  if (x.jb && x.jb.v === 3) return jbUp4(jid, x);
  const j = J(jid); const ex = !(S.custom || {})[jid]; const st = (ex && JB_START[JB_START[jid] ? jid : j.from]) || {f:{}};
  const old = x.jb;
  const acct = {Advisor:'Advisor audience team', Institutional:'Institutional audience team', SRG:'SRG audience team'}[audOfJ(jid)] || '';
  x.jb = {v:5, name: old ? old.name || '' : '', type: st.type || (old && old.type) || '', size: st.size || (old && old.size) || '', team: st.team || (old && old.team) || acct,
    date: old ? old.date || '' : '', status: old ? old.status || 'Draft' : 'Draft', done:{}, teams: old && old.teams || {}, s12: old && old.teams ? 0 : 1,
    f: Object.fromEntries(Object.values(JB_F).map(f => [f.id, jbSeed(f, st.f[f.id])]))};
  if (old && !st.type) jbCarry(x.jb, old);
  return x.jb;
}
/* Dec 11 v2: the example briefs take the deck's new answers (header, saved sections and team roles are kept);
   a team's own brief keeps its answers, with renamed options carried over and the two new questions blank. */
/* Dec 11: "Gets an event invite" added as an entry point; the Event Follow-Up example brief picks it up once */
function jbInvite(jid, jb){
  if (jb.inv || (S.custom || {})[jid] || (JB_START[jid] ? jid : J(jid).from) !== 'event') return;
  jb.inv = 1; const a = jb.f.in = jb.f.in || {v:[], ai:false}; if (!a.v.includes('Gets an event invite')) a.v = ['Gets an event invite', ...a.v];
}
/* Patch 44: the exit question gets a "Can come back" picker and "What moves people forward" becomes a typed answer.
   Answers saved in between move across: come-back picks go to the new picker, the old picks become typed text. */
function jbUp5(jid, jb){
  const F = jb.f; const out = (F.out && F.out.v) || []; const BK = JB_F.back.opts;
  const isBack = v => BK.includes(JB_RENAME[v] || v);
  F.back = F.back && F.back.v ? F.back : {v:[], ai:false};
  F.back.v = uniq(F.back.v.concat(out.filter(isBack).map(v => JB_RENAME[v] || v)));
  if (F.out) F.out.v = out.filter(v => !isBack(v));
  const mv = F.move; if (!mv || mv.t == null) F.move = {t: mv && mv.v ? mv.v.join(' · ') : '', ai: !!(mv && mv.ai)};
  const ex = !(S.custom || {})[jid] && JB_START[JB_START[jid] ? jid : J(jid).from];
  if (ex) { if (!F.move.t) F.move.t = ex.f.move; if (!F.back.v.length) F.back.v = ex.f.back.slice(); }
  if (F.bursts && F.bursts.v) F.bursts.v = F.bursts.v.filter(v => jbBase(JB_F.bursts).includes(v) || jbAdded('bursts').includes(v));
  jb.v = 5;
}
function jbUp4(jid, x){
  const jb = x.jb; const ex = !(S.custom || {})[jid] && JB_START[JB_START[jid] ? jid : J(jid).from];
  const f = {};
  Object.values(JB_F).forEach(F => { const a = jb.f[F.id];
    if (ex) f[F.id] = jbSeed(F, ex.f[F.id]);
    else if (!a) f[F.id] = jbBlank(F);
    else { f[F.id] = a; if (a.v) a.v = uniq(a.v.map(v => JB_RENAME[v] || v)); } });
  jb.f = f; jb.v = 5; jb.inv = 1; if (ex) { jb.type = ex.type; jb.size = ex.size; }
  return jb;
}
/* A brief a table wrote before Dec 11 on its own journey: answers carry over where the question is still asked */
function jbCarry(jb, old){
  const O = old.f || {}; const V = id => ((O[id] && O[id].v) || []).map(v => JB_RENAME[v] || v); const F = jb.f;
  const keep = (id, ...from) => { const f = JB_F[id]; const ok = jbBase(f); F[id].v = uniq(from.flatMap(V).filter(v => ok.includes(v) || jbAdded(id).includes(v))); };
  keep('aud', 'aud', 'people'); keep('in', 'in'); keep('out', 'out'); keep('act', 'act'); keep('worked', 'worked'); keep('learn', 'learn', 'test');
  keep('content', 'content'); keep('ch', 'ch', 'freq'); keep('rules', 'rules'); keep('sales', 'sales', 'back'); keep('approve', 'approve'); keep('aiHelp', 'aiHelp', 'aiApprove'); keep('signoff', 'signoff');
  F.why.t = [(O.problem || {}).t, V('why').join('; ')].filter(Boolean).join(' ');
  [['meAud', 'meAud'], ['meCh', 'meCh'], ['meConsent', 'meConsent'], ['meTrack', 'meTrack']].forEach(([n, o]) => { const v = V(o)[0] || ''; F[n].st = /^Yes/.test(v) ? 'Yes, ready' : /^Partly/.test(v) ? 'Partly, needs work' : /^No/.test(v) ? 'No, needs work' : ''; });
  const m = (O.run || {}).m || {}; [['runWatch', 'watch'], ['runContent', 'content'], ['runStop', 'stop'], ['runOften', 'often']].forEach(([n, k]) => { if (m[k]) F[n].v = [m[k]]; });
  if (O.msg && O.msg.m) F.msg.m = Object.assign({}, O.msg.m);
}
/* Options typed under Other: "added in session" in the facilitator view, "added by the team" otherwise (patch for section 8) */
const addedTag = () => (typeof facOn === 'function' && facOn()) ? 'added in session' : 'added by the team';
const jbAdded = fid => ((S.jbAdd || {})[fid] || []);
const jbOpts = f => uniq([...jbBase(f), ...jbAdded(f.id)]);
const jbIsAdded = (f, v) => !jbBase(f).includes(v);
/* A journey's display name: the name typed in the brief, if any */
function jbNames(){
  Object.keys(JOURNEYS).forEach(id => { const J0 = JOURNEYS[id]; if (J0.name0 == null) J0.name0 = J0.name; const x = (S.jx || {})[id]; const n = x && x.jb && x.jb.name; J0.name = n && n.trim() ? n.trim() : J0.name0; });
}
function jbAnswered(jb, f){ const a = jb.f[f.id] || jbBlank(f);
  if (f.kind === 'text') return !!(a.t || '').trim();
  if (f.kind === 'me') return !!a.st;
  if (f.kind === 'grid') return JB_RUN.some(r => ((jb.f[r.id] || {}).v || []).length);
  if (f.kind === 'exit') return (a.v || []).length > 0 || ((jb.f.back || {}).v || []).length > 0;
  if (f.kind === 'stages') { const x = Object.values(S.jx || {}).find(y => y && y.jb === jb); return x ? x.stages.length > 0 && x.stages.every(g => String(g.goal || '').trim()) : Object.values(a.m || {}).some(v => String(v || '').trim()); }
  if (f.kind) return Object.values(a.m || {}).some(v => String(v || '').trim());
  return (a.v || []).length > 0; }
/* On a Small journey the optional questions are hidden */
const jbHidden = (jb, f) => !!f.opt && jb.size === 'Small';
const jbShown = (jb, sec) => sec.fields.filter(f => !jbHidden(jb, f));
function jbSecCount(jb, sec){ const fs = jbShown(jb, sec).filter(f => !f.opt || jbAnswered(jb, f)); return {n: fs.length, a: fs.filter(f => jbAnswered(jb, f)).length}; }
/* Day 2: every Marketing Enablement answer of Partly or No, grouped by section */
function jbMustBeTrue(jid){
  const jb = jbState(jid);
  return JB_SECS.map(s => ({s, items: s.fields.filter(f => f.kind === 'me').map(f => { const a = jb.f[f.id] || jbBlank(f); return {f, v: JB_NOTREADY.test(a.st || '') ? [a.st + (a.t && !f.noNote ? ': ' + a.t : '')] : []}; })
    .filter(r => r.v.length)})).filter(g => g.items.length);
}

/* ---------- the multi-select dropdown for a brief question, with Other ---------- */
let JB_OTHER = null;   // the question whose Other box is open
function jbMs(jid, f, a, lab){
  const id = 'jb-' + f.id; const open = MS_OPEN === id; const q = open ? MS_Q.toLowerCase() : ''; const on = a.v || [];
  const groups = Array.isArray(f.opts) ? null : f.opts; const all = jbOpts(f); const added = jbAdded(f.id).filter(v => !jbBase(f).includes(v));
  const tag = v => jbIsAdded(f, v) ? ' <span class="jb-new" title="Added in this session">added in session</span>' : '';
  const opt = v => `<label class="ms-opt" ${q && !v.toLowerCase().includes(q) ? 'hidden' : ''}><input type="checkbox" ${on.includes(v) ? 'checked' : ''} data-act-change="jbTog" data-f="${f.id}" data-v="${esc(v)}"><span>${esc(v)}${tag(v)}</span></label>`;
  const extra = on.filter(v => !all.includes(v));
  const list = groups ? Object.entries(groups).concat(added.length || extra.length ? [['Added in session', uniq([...added, ...extra])]] : []).map(([g, L]) => `<div class="ms-g" ${q && !L.some(v => v.toLowerCase().includes(q)) ? 'hidden' : ''}><div class="ms-gh">${esc(g)}</div>${L.map(opt).join('')}</div>`).join('')
    : uniq([...all, ...extra]).map(opt).join('');
  const other = JB_OTHER === f.id;
  return `<div class="ms jb-ms ${open ? 'open' : ''}" data-ms="${esc(id)}">${lab ? `<span class="lbl">${esc(lab)}</span>` : ''}
    <button type="button" class="ms-btn" data-act="msTog" data-ms="${esc(id)}" aria-haspopup="true" aria-expanded="${open}" aria-label="${esc(f.q)}">
      ${on.length ? `<span class="ms-toks">${on.map(v => `<span class="ms-tok ${jbIsAdded(f, v) ? 'jb-tnew' : ''}" ${jbIsAdded(f, v) ? 'title="Added in session"' : ''}>${esc(v)}</span>`).join('')}</span>` : '<span class="ms-ph">Choose any that apply</span>'}
      <span class="ms-n">${on.length} of ${all.length}</span><span class="ms-car" aria-hidden="true">▾</span></button>
    ${open ? `<div class="ms-pop" role="group" aria-label="${esc(f.q)}">
      ${all.length > 8 ? `<input class="in ms-q" type="search" placeholder="Filter the list" value="${esc(MS_Q)}" data-ms-q aria-label="Filter the options">` : ''}
      <div class="ms-list">${list}
        <div class="jb-other">${other ? `<div class="row" style="gap:6px"><input class="in jb-oin" data-jb-other="${f.id}" placeholder="Type your answer, then Add" aria-label="Your own answer"><button type="button" class="btn sm" data-act="jbOtherAdd" data-f="${f.id}">Add</button></div>
          <div class="small muted" style="margin-top:4px">It is added to this list for the rest of the session and selected.</div>`
          : `<button type="button" class="ms-opt jb-otherb" data-act="jbOther" data-f="${f.id}">+ Other…</button>`}</div></div>
      <div class="ms-foot"><span class="small muted">${on.length} picked</span><button type="button" class="btn sm" data-act="msTog" data-ms="${esc(id)}">Done</button></div></div>` : ''}
  </div>`;
}

/* The other kinds of question: a typed answer, a Marketing Enablement status, one line per stage, and who runs it */
function jbInput(jid, jb, f, a){
  if (f.kind === 'text') return `<textarea class="ta jb-ta" data-act-change="jbText" data-f="${f.id}" placeholder="${esc(f.ph || '')}" aria-label="${esc(f.q)}">${esc(a.t || '')}</textarea>`;
  if (f.kind === 'me') return `<div class="jb-st" role="radiogroup" aria-label="${esc(f.q)}">${JB_ME.map(o => `<button type="button" class="jb-stb jb-st-${o.c} ${a.st === o.v ? 'on' : ''}" role="radio" aria-checked="${a.st === o.v}" data-act="jbSt" data-f="${f.id}" data-v="${esc(o.v)}"><span class="jb-dot"></span>${esc(o.v)}</button>`).join('')}</div>${f.noNote ? '' : `
    <input class="in jb-stn" data-act-change="jbText" data-f="${f.id}" value="${esc(a.t || '')}" placeholder="A short note: what is ready, what needs work" aria-label="Note for: ${esc(f.q)}">`}`;
  if (f.kind === 'stages') { const x = jx(jid); const n = x.stages.length;
    return `<div class="jb-stg"><div class="jb-stg-h"><span>Stage</span><span>Goal</span><span>Key message</span><span></span></div>${x.stages.map((g, i) => `<div class="jb-stg-r">
      <span class="jb-stg-n" style="border-left-color:${g.c}"><b style="color:${g.c}">${i + 1}.</b> <input class="in sm" data-act-change="jbStName" data-id="${g.id}" value="${esc(tc(g.t))}" aria-label="Name of stage ${i + 1}"></span>
      <input class="in" data-act-change="jbStGoal" data-id="${g.id}" value="${esc(g.goal || '')}" placeholder="What this stage is for" aria-label="Goal for stage ${i + 1}, ${esc(g.t)}">
      <input class="in" data-act-change="jbRow" data-f="${f.id}" data-k="${g.id}" value="${esc((a.m || {})[g.id] || '')}" placeholder="The one thing they should take away" aria-label="Key message for stage ${i + 1}, ${esc(g.t)}">
      <span class="jb-stg-b"><button type="button" class="ib" data-act="jbStMove" data-id="${g.id}" data-d="-1" ${i ? '' : 'disabled'} title="Move up" aria-label="Move stage ${i + 1} up">↑</button><button type="button" class="ib" data-act="jbStMove" data-id="${g.id}" data-d="1" ${i < n - 1 ? '' : 'disabled'} title="Move down" aria-label="Move stage ${i + 1} down">↓</button><button type="button" class="ib" data-act="stDelK" data-id="${g.id}" ${n > 1 ? '' : 'disabled'} title="Remove this stage" aria-label="Remove stage ${i + 1}">×</button></span></div>`).join('')}
      <button type="button" class="chip sm jb-stg-add" data-act="stAdd" data-after="${x.stages[n - 1] ? x.stages[n - 1].id : ''}">+ Add a stage</button></div>`; }
  if (f.kind === 'exit') return `<div class="jb-run jb-exit"><div class="jb-runp">${jbMs(jid, f, a, 'Leaves the journey')}</div><div class="jb-runp">${jbMs(jid, JB_F.back, jb.f.back = jb.f.back || jbBlank(JB_F.back), JB_BACK.l)}</div></div>`;
  if (f.kind === 'grid') return `<div class="jb-run">${JB_RUN.map(r => `<div class="jb-runp">${jbMs(jid, JB_F[r.id], jb.f[r.id] = jb.f[r.id] || jbBlank(JB_F[r.id]), r.l)}${r.illus ? '<div class="jb-runi">' + illus() + '</div>' : ''}</div>`).join('')}</div>`;
  return jbMs(jid, f, a);
}
/* Under "What is the entry point?": which cards on the map carry each entry point */
function jbEntryNote(jid, a){
  const x = jx(jid); const tagged = x.steps.filter(s => kindOf(s) === 'entry');
  const rows = (a.v || []).map(v => { const n = tagged.filter(s => s.ep === v).length; return `<span class="jb-ep on">${esc(v)} · ${n ? n + ' card' + (n === 1 ? '' : 's') : 'not on the map yet'}</span>`; });
  return `<div class="jb-epn"><span class="small muted">Each entry point you pick here can be tagged on a card in the journey (open a card, then Entry point).</span>${rows.length ? `<div class="jb-eps">${rows.join('')}</div>` : ''}</div>`;
}
/* Patch 91: answered questions read as text on the page, with Edit to open the boxes and pickers.
   JB_ED holds the questions open for editing in the section on screen; an unanswered question opens itself. */
let JB_ED = new Set(); let JB_ED_KEY = '';
const jbEdKey = jid => jid + '|' + (jx(jid).jbSec || 1);
function jbEdSync(jid){ const k = jbEdKey(jid); if (k !== JB_ED_KEY) { JB_ED = new Set(); JB_ED_KEY = k; } }
const jbList = vs => vs.length ? `<ul class="jb-rdl">${vs.map(v => `<li>${v}</li>`).join('')}</ul>` : '<span class="muted">Not answered</span>';
function jbRead(jid, jb, f, a){
  const add = v => esc(v) + (jbIsAdded(f, v) ? ` <span class="muted">(${esc(addedTag())})</span>` : '');
  if (f.kind === 'text') return `<p class="jb-rdp">${esc(a.t || '')}</p>`;
  if (f.kind === 'me') { const o = JB_ME.find(m => m.v === a.st) || {c: ''}; return `<div class="jb-rdp"><span class="jb-rdst jb-st-${o.c}"><span class="jb-dot"></span>${esc(a.st)}</span>${a.t && !f.noNote ? ' ' + esc(a.t) : ''}</div>`; }
  if (f.kind === 'stages') { const x = jx(jid);
    return `<table class="jb-rdt"><tr><th>Stage</th><th>Goal</th><th>Key message</th></tr>${x.stages.map((g, i) => `<tr><td style="border-left:3px solid ${g.c}"><b style="color:${g.c}">${i + 1}.</b> ${esc(tc(g.t))}</td><td>${esc(g.goal || '') || '<span class="muted">No goal yet</span>'}</td><td>${esc((a.m || {})[g.id] || '') || '<span class="muted">—</span>'}</td></tr>`).join('')}</table>`; }
  if (f.kind === 'exit') { const b = jb.f.back || {v: []};
    return `<div class="jb-rdg"><div><span class="lbl">Leaves the journey</span>${jbList((a.v || []).map(add))}</div><div><span class="lbl">${esc(JB_BACK.l)}</span>${jbList((b.v || []).map(v => esc(v)))}</div></div>`; }
  if (f.kind === 'grid') return `<div class="jb-rdg jb-rdg4">${JB_RUN.map(r => { const b = jb.f[r.id] || {v: []}; return `<div><span class="lbl">${esc(r.l)}</span>${jbList((b.v || []).map(v => esc(v)))}</div>`; }).join('')}</div>`;
  return jbList((a.v || []).map(add));
}
function jbField(jid, jb, f){
  const a = jb.f[f.id] = jb.f[f.id] || jbBlank(f);
  if (!jbAnswered(jb, f)) JB_ED.add(f.id);
  const ed = JB_ED.has(f.id);
  return `<div class="jb-f ${f.kind === 'me' ? 'jb-me' : ''} ${f.kind && !['text', 'me'].includes(f.kind) ? 'jb-wide' : ''} ${f.opt ? 'jb-opt' : ''} ${ed ? 'jb-editing' : 'jb-read'}" data-jbf="${f.id}">
    <div class="jb-fq"><span>${esc(f.q)}</span><span class="row" style="gap:8px;flex:none">${f.illus ? illus() : ''}${ed ? (jbAnswered(jb, f) ? `<button type="button" class="btn ghost sm jb-edb" data-act="jbEdDone" data-f="${f.id}">Done</button>` : '') : `<button type="button" class="btn ghost sm jb-edb" data-act="jbEd" data-f="${f.id}">${ic('edit', 12)} Edit</button>`}</span></div>
    ${ed ? jbInput(jid, jb, f, a) : jbRead(jid, jb, f, a)}
    ${f.legal ? `<div class="jb-note">${legalNote()}</div>` : ''}
  </div>`;
}
ACT.jbEd = t => { JB_ED.add(t.dataset.f); refresh('setupboard'); };
ACT.jbEdDone = t => { JB_ED.delete(t.dataset.f); MS_OPEN = null; JB_OTHER = null; refresh('setupboard'); };

function jbHead(j, jb){
  const need = !(jb.team && jb.type && jb.size); if (need) JB_ED.add('head');
  if (!JB_ED.has('head')) return `<div class="jb-head jb-headrd"><div class="jb-hrd">${[['Journey name', jb.name || j.name], ['Accountable team', jb.team], ['Go-live date', jb.date ? new Date(jb.date + 'T00:00').toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'}) : ''], ['Status', jbApproval(jb)], ['Journey type', jb.type], ['Size', jb.size]].map(([l, v]) => `<div><span class="lbl">${l}</span><b>${esc(v || '') || '<span class="muted">Not set</span>'}</b></div>`).join('')}</div><button type="button" class="btn ghost sm jb-edb" data-act="jbEd" data-f="head">${ic('edit', 12)} Edit</button></div>`;
  return `<div class="jb-head">${need ? '' : '<div class="row" style="justify-content:flex-end;margin:-6px 0 6px"><button type="button" class="btn ghost sm jb-edb" data-act="jbEdDone" data-f="head">Done</button></div>'}
    <div class="jb-hgrid">
      <label class="field"><span class="lbl">Journey name</span><input class="in" data-act-change="jbH" data-f="name" value="${esc(jb.name || j.name)}" placeholder="Name this journey"></label>
      <label class="field"><span class="lbl">Accountable team</span><select class="sel" data-act-change="jbH" data-f="team"><option value="">Choose…</option>${JB_ACCT.map(t => `<option ${jb.team === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Go-live date</span><input class="in" type="date" data-act-change="jbH" data-f="date" value="${esc(jb.date || '')}"></label>
      <label class="field"><span class="lbl">Status</span><select class="sel" data-act-change="jbH" data-f="status">${JB_STATUS.map(t => `<option ${jb.status === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>${jb.status === 'Approved' && jb.apBy ? `<span class="small" style="color:#1D6B4F;margin-top:4px">${esc(jbApproval(jb))}</span>` : ''}</label></div>
    <div class="jb-h2">
      <div><div class="lbl">Journey type</div>
        <div class="jb-types" role="radiogroup" aria-label="Journey type">${JB_TYPES.map(t => `<button type="button" class="jb-type ${jb.type === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.type === t.v}" data-act="jbType" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div></div>
      <div><div class="lbl">Size</div>
        <div class="jb-types jb-sizes" role="radiogroup" aria-label="Journey size">${JB_SIZES.map(t => `<button type="button" class="jb-type ${jb.size === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.size === t.v}" data-act="jbSize" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div></div></div>
  </div>`;
}

function jbSection(j, x){
  const jb = jbState(j.id); const cur = Math.min(Math.max(+x.jbSec || 1, 1), 5); const sec = JB_SECS[cur - 1];
  editBase('jb'); jbEdSync(j.id);
  const tot = JB_SECS.map(s => jbSecCount(jb, s)); const answered = tot.reduce((n, c) => n + c.a, 0), all = tot.reduce((n, c) => n + c.n, 0);
  const hid = sec.fields.filter(f => jbHidden(jb, f)).length;
  return `<div class="jb">${jbHead(j, jb)}
    <div class="sx-sum"><span>${jbProgress(jb)}</span><span>${Object.keys(jb.done || {}).filter(k => jb.done[k]).length} of 5 sections saved</span></div>
    <div class="sx" role="tablist" style="grid-template-columns:repeat(5,1fr)"><div class="sx-line" style="left:10%;right:10%">${JB_SECS.slice(1).map((s, i) => `<i class="${jb.done[i + 1] && jb.done[i + 2] ? 'on' : ''}"></i>`).join('')}</div>
      ${JB_SECS.map((s, i) => { const c = tot[i]; const d = jb.done[s.n]; return `<button class="sx-step ${s.n === cur ? 'on' : ''} ${d ? 'done agreed' : ''}" role="tab" aria-selected="${s.n === cur}" data-act="jbSec" data-n="${s.n}">
        <span class="sx-dot">${d ? '✓' : s.n}</span><span class="sx-t">${esc(s.t)}</span><span class="sx-d">${c.a} of ${c.n} answered</span>${s.n === cur ? '<span class="sx-here">You are here</span>' : d ? '<span class="sx-st">Saved</span>' : ''}</button>`; }).join('')}</div>
    <div class="card ss-body">
      <div class="row between" style="align-items:flex-start;gap:16px;margin-bottom:6px"><div><div class="lbl" style="color:#0A63B0">Section ${sec.n} of 5</div><div class="h3" style="font-size:22px;margin-top:2px">${esc(sec.t)}</div>
        <div class="sub" style="margin-top:4px;font-size:14px">Answers show on the page. Press Edit on a question to change it: pick every answer that applies, or choose Other to add your own.${hid ? ' The optional question is hidden for a small journey.' : ''}</div></div>
        ${typeof jbTeamsLink === 'function' ? jbTeamsLink(jb, sec.n) : ''}</div>
      <div class="jb-grid">${jbShown(jb, sec).map(f => jbField(j.id, jb, f)).join('')}</div>
      <div class="row between ss-foot"><span>${cur > 1 ? `<button class="btn ghost" data-act="jbSec" data-n="${cur - 1}">← ${esc(JB_SECS[cur - 2].t)}</button>` : ''}</span>
        <div class="row" style="gap:8px">${cancelBtn(true).replace('to this step', 'to the brief')}<button class="btn lg ${jb.done[cur] ? 'agree on' : ''}" data-act="jbSave">${jb.done[cur] ? '✓ Saved' : 'Save this section'}</button>
          ${cur < 5 ? `<button class="btn ghost lg" data-act="jbSec" data-n="${cur + 1}">Next: ${esc(JB_SECS[cur].t)} →</button>` : `${jbDraftBtn(true)}<button class="btn ghost lg" data-act="ssDone">Go to the journey →</button>`}</div></div></div>
    <div class="small muted" style="margin-top:10px">Example answers are fictional and illustrative. Timings and rules are placeholders.</div></div>`;
}

/* ---------- actions ---------- */
const jbRe = () => { save(); refresh('setupboard'); };
const jbCur = () => jbState(S.cur);
const jbA = fid => { const jb = jbCur(); const f = JB_F[fid]; return jb.f[fid] = jb.f[fid] || jbBlank(f); };
ACT.jbSec = t => { jxCur().jbSec = +t.dataset.n; MS_OPEN = null; JB_OTHER = null; save(); refresh('setupboard'); };
ACT.jbType = t => { const jb = jbCur(); jb.type = jb.type === t.dataset.v ? '' : t.dataset.v; jbRe(); };
ACT.jbH = t => { const jb = jbCur(); const f = t.dataset.f;
  if (f === 'status' && t.value === 'Approved' && jb.status !== 'Approved') { t.value = jb.status || 'Draft'; S.apDraft = null; openModal('Approve'); return; }
  jb[f] = t.value;
  if (f === 'name') { const c = (S.custom || {})[S.cur]; if (c && t.value.trim()) c.name = t.value.trim(); jbNames(); save(); rerender(); return; }
  jbRe(); };
ACT.jbSize = t => { const jb = jbCur(); jb.size = jb.size === t.dataset.v ? '' : t.dataset.v; jbRe(); };
ACT.jbText = t => { jbA(t.dataset.f).t = t.value; jbRe(); };
ACT.jbSt = t => { const a = jbA(t.dataset.f); a.st = a.st === t.dataset.v ? '' : t.dataset.v; jbRe(); };
/* The stage question edits the journey's stages directly: the same names and goals as the board */
const jbStg = id => stageOf(jxCur(), +id);
ACT.jbStGoal = t => { const g = jbStg(t.dataset.id); if (!g) return; g.goal = t.value; g.edited = true; save(); refresh('board', 'setupboard'); };
ACT.jbStName = t => { const g = jbStg(t.dataset.id); const v = t.value.trim(); if (!g || !v) { refresh('setupboard'); return; } g.t = v; g.edited = true; save(); refresh('board', 'setupboard'); };
ACT.jbStMove = t => { const x = jxCur(); const g = jbStg(t.dataset.id); const i = x.stages.indexOf(g); const k = i + +t.dataset.d; if (!g || k < 0 || k >= x.stages.length) return;
  keepRefs(x, () => { [x.stages[i], x.stages[k]] = [x.stages[k], x.stages[i]]; }); save(); refresh('board', 'setupboard'); };
ACT.jbRow = t => { const a = jbA(t.dataset.f); a.m = Object.assign({}, a.m || {}, {[t.dataset.k]: t.value}); jbRe(); };
ACT.jbTog = t => { const a = jbA(t.dataset.f); const v = t.dataset.v; a.v = a.v.includes(v) ? a.v.filter(y => y !== v) : a.v.concat(v); jbRe(); msKeep(t); };
ACT.jbOther = t => { JB_OTHER = t.dataset.f; refresh('setupboard'); requestAnimationFrame(() => { const i = $(`[data-jb-other="${t.dataset.f}"]`); if (i) i.focus(); }); };
function jbAddOther(fid){
  const i = $(`[data-jb-other="${fid}"]`); const v = (i ? i.value : '').trim().replace(/\s+/g, ' ');
  if (!v) { if (i) i.focus(); return; }
  const f = JB_F[fid]; const a = jbA(fid); const hit = jbOpts(f).find(o => o.toLowerCase() === v.toLowerCase());
  const val = hit || v;
  if (!hit) { S.jbAdd = S.jbAdd || {}; S.jbAdd[fid] = (S.jbAdd[fid] || []).concat(val); }
  if (!a.v.includes(val)) a.v = a.v.concat(val);
  JB_OTHER = null; jbRe(); toast(hit ? `"${val}" was already in the list, so it is selected` : `"${val}" added to the list and selected`);
}
ACT.jbOtherAdd = t => jbAddOther(t.dataset.f);
document.addEventListener('keydown', e => { const t = e.target; if (!t.dataset || !t.dataset.jbOther) return;
  if (e.key === 'Enter') { e.preventDefault(); UNDO.user = 'click'; undoAct = 'jbOtherAdd'; jbAddOther(t.dataset.jbOther); UNDO.user = null; } else if (e.key === 'Escape') { e.stopImmediatePropagation(); JB_OTHER = null; refresh('setupboard'); } }, true);
ACT.jbSave = () => { JB_ED = new Set(); const x = jxCur(); const jb = jbCur(); const n = Math.min(Math.max(+x.jbSec || 1, 1), 5); const sec = JB_SECS[n - 1];
  jb.done = jb.done || {}; jb.done[n] = jb.done[n] ? null : now();
  if (jb.done[n]) { record({screen:'Set it up', what: J(S.cur).name + ' · brief · ' + sec.t, choice: jbShown(jb, sec).map(f => f.q + ' ' + (jbVal(f, jb.f[f.id], S.cur) || 'not answered')).join(' · '), type:'Brief section'});
    editMark(); if (n < 5) { x.jbSec = n + 1; MS_OPEN = null; } toast('Section saved to What we decided'); }
  jbRe(); };

/* ---------- exports ---------- */
const jbHeadRows = (j, jb) => [['Journey name', jb.name || j.name], ['Journey type', jb.type], ['Size', jb.size], ['Accountable team', jb.team], ['Go-live date', jb.date], ['Status', jbApproval(jb)]];
function jbVal(f, a, jid){
  a = a || jbBlank(f);
  if (f.kind === 'text') return (a.t || '').trim();
  if (f.kind === 'me') return a.st ? a.st + (a.t && !f.noNote ? ' · ' + a.t.trim() : '') : '';
  if (f.kind === 'stages') { const x = jx(jid || S.cur); return x.stages.map((g, i) => { const go = String(g.goal || '').trim(), m = ((a.m || {})[g.id] || '').trim();
    return go || m ? `${i + 1}. ${tc(g.t)}: ${[go ? 'goal: ' + go : '', m ? 'key message: ' + m : ''].filter(Boolean).join(', ')}` : ''; }).filter(Boolean).join('; '); }
  if (f.kind === 'exit') { const jb = jbState(jid || S.cur); const bk = jbVal(JB_F.back, jb.f.back, jid);
    return [(a.v || []).map(v => v + (jbIsAdded(f, v) ? ' (' + addedTag() + ')' : '')).join('; '), bk ? 'Can enter back in the journey: ' + bk : ''].filter(Boolean).join(' · '); }
  if (f.kind === 'grid') { const jb = jbState(jid || S.cur); return JB_RUN.map(r => { const v = jbVal(JB_F[r.id], jb.f[r.id], jid); return v ? `${r.l}: ${v}` : ''; }).filter(Boolean).join(' · '); }
  return (a.v || []).map(v => v + (jbIsAdded(f, v) ? ' (' + addedTag() + ')' : '')).join('; ');
}
const jbFNote = f => [f.kind === 'me' ? f.me : '', f.legal ? LEGAL_NOTE : ''].filter(Boolean).join(' · ');
function jbHtml(jid){
  const j = J(jid); const jb = jbState(jid);
  let b = `<h3>Joint brief</h3><table>${jbHeadRows(j, jb).map(([l, v]) => `<tr><td style="width:26%;background:#EEF2F7;font-weight:bold;color:#0B2E59">${esc(l)}</td><td>${esc(v || '')}</td></tr>`).join('')}</table>`;
  JB_SECS.forEach(s => { b += `<h4>${s.n}. ${esc(s.t)}${jb.done[s.n] ? ' (saved)' : ''}</h4><table><tr><th style="width:36%">Question</th><th>Answer</th></tr>${jbShown(jb, s).map(f => { const a = jb.f[f.id] || jbBlank(f);
    return `<tr><td>${esc(f.q)}${jbFNote(f) ? `<br><i>${esc(jbFNote(f))}</i>` : ''}</td><td>${esc(jbVal(f, a, jid)) || '<i>Not answered</i>'}</td></tr>`; }).join('')}</table>`; });
  return b;
}
function jbMd(jid){
  const j = J(jid); const jb = jbState(jid); const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let m = `### Joint brief (${jb.status || 'Draft'})\n\n` + jbHeadRows(j, jb).map(([l, v]) => `- ${l}: ${v || ''}`).join('\n') + '\n\n';
  JB_SECS.forEach(s => { m += `#### ${s.n}. ${s.t}\n\n| Question | Answer |\n|---|---|\n` + jbShown(jb, s).map(f => { const a = jb.f[f.id] || jbBlank(f); return `| ${c(f.q)}${jbFNote(f) ? ' (' + c(jbFNote(f)) + ')' : ''} | ${c(jbVal(f, a, jid)) || '_Not answered_'} |`; }).join('\n') + '\n\n'; });
  return m;
}

/* Options people added in the session, across all questions */
const jbAddedAll = () => Object.values(JB_F).filter(f => !f.kind).map(f => ({f, v: jbAdded(f.id).filter(v => !jbBase(f).includes(v))})).filter(r => r.v.length);
function jbMustHtml(){
  const rows = allJourneys().map(j => ({j, g: jbMustBeTrue(j.id)})).filter(r => r.g.length);
  return rows.length ? rows.map(r => `<h3>${esc(r.j.name)}</h3>` + r.g.map(g => `<h4>${g.s.n}. ${esc(g.s.t)}</h4><ul>${g.items.map(it => `<li><b>${esc(it.f.q)}</b> ${esc(it.v.join('; '))}</li>`).join('')}</ul>`).join('')).join('')
    : '<p><i>No Marketing Enablement answers of Partly or No.</i></p>';
}
function jbMustMd(){
  const rows = allJourneys().map(j => ({j, g: jbMustBeTrue(j.id)})).filter(r => r.g.length);
  return rows.length ? rows.map(r => `### ${r.j.name}\n\n` + r.g.map(g => `**${g.s.n}. ${g.s.t}**\n\n` + g.items.map(it => `- ${it.f.q} ${it.v.join('; ')}`).join('\n')).join('\n\n')).join('\n\n') + '\n\n'
    : 'No Marketing Enablement answers of Partly or No.\n\n';
}

/* The old separate brief page now opens the brief in Set It Up */
PAGES.brief = {w: 1600, journey: true, title: 'Set it up', render(p){ setTimeout(() => openSec('setup', J(p[0]).id), 0); return ''; }};

/* A short summary of the brief, for the flow's one-line strip and the Outputs section */
function jbSumRows(jid){
  const jb = jbState(jid); const v = id => jbVal(JB_F[id], jb.f[id], jid).replace(/; /g, ', ');
  return [['Accountable team', jb.team], ['Journey type', jb.type], ['Size', jb.size], ['Go-live', jb.date], ['Brief status', jbApproval(jb)],
    ['Who it is for', v('aud')], ['Entry point', v('in')], ['Exit point, and coming back', v('out')], ['What moves them forward', v('move')], ['Why, and the problem it solves', v('why')],
    ['What we want people to do', v('act')], ['How we will know it is working', v('worked')], ['Content', v('content')], ['Channels and how often', v('ch')], ['Campaigns that plug in', v('bursts')],
    ['Rules', v('rules')], ['Sales', v('sales')], ['Approvals', v('approve')], ['Where AI can help', v('aiHelp')], ['Runs it after launch', v('run')], ['Signs off', v('signoff')]].filter(a => a[1]);
}

/* ---------- Dec 11: draft the journey from the brief ----------
   Turns the brief's answers into cards on the five stages: entry points from "What is the entry point?", a decision on
   "What do we want people to do?" with a reminder for people who don't act, a welcome, an ongoing series at the agreed
   frequency, a "Ready to talk?" decision and a Sales alert when Sales is involved, exits from "What is the exit point?",
   and the team review in stage 5 from "Who runs it after launch?". Channels pick the tools, "Where can AI help" fills the
   AI help, and the optional key messages go into the actions. Empty stage goals get one from the brief.
   Cards someone already wrote are only replaced after they say so; Undo brings them back. Timings are illustrative. */
const JD_IN = {
  'Visits key web pages':['Web visit', 'Visits key pages on our site', 'Show the content, invite the next step'],
  'Subscribes or downloads':['Subscribes or downloads', 'Subscribes or downloads', 'Send what they asked for'],
  'Gets an event invite':['Event invite', 'Fits the event audience', 'Send the invite'],
  'Registers for an event':['Event registration', 'Registers for an event', 'Confirm, add a calendar hold'],
  'Attends or misses an event':['Event attendance', 'Attends or misses an event', 'Thank-you, or the recording if they missed it'],
  'Opens or clicks an email':['Email click', 'Opens or clicks an email', 'Next piece on that topic'],
  'Clicks a paid ad':['Paid ad', 'Clicks a paid ad', 'Land them on the content'],
  'Sales logs a meeting or request':['Meeting logged', 'Sales logs it in CRM', 'Start the journey'],
  'Becomes a client':['New client', 'Becomes a client', 'Send the welcome']};
/* what we ask them to do: [step title, action, decision question, signal once they do it] */
const JD_ACT = {
  'Subscribe to insights':['Invite to subscribe', 'Invite them to subscribe to insights', 'Subscribes to insights?', 'Subscribes'],
  'Subscribe':['Invite to subscribe', 'Invite them to subscribe', 'Subscribes?', 'Subscribes'],
  'Read or download content':['Offer the content', 'Offer the full piece to read or download', 'Reads or downloads?', 'Reads or downloads'],
  'Register for an event':['Event invite', 'Invite them to register', 'Registers?', 'Registers'],
  'Book a meeting':['Invite to book a meeting', 'Offer a meeting time', 'Books a meeting?', 'Books a meeting'],
  'Talk to Sales':['Offer a conversation', 'Invite them to talk to Sales', 'Asks to talk?', 'Asks to talk'],
  'Request research':['Offer research', 'Invite them to request research', 'Requests research?', 'Requests research'],
  'Agree a next step':['Offer a next step', 'Suggest a next step with Sales', 'Next step agreed?', 'Agrees a next step']};
const JD_EXIT = {
  'An outcome from Sales':'Outcome from Sales: next step agreed, or not now', 'Asks to meet':'Asks to meet: relationship manager follows up',
  'No opens in 6 months':'No opens in 6 months: monthly newsletter', 'No reply in 14 days':'No reply in 14 days: back to their usual nurture',
  'Not now: check again in 6 months':'Not now: nurture, check in 6 months',
  'Reaches the goal':'Reaches the goal, moves to their usual nurture', 'Sales takes over':'Sales takes over and follows up',
  'Goes quiet for a set time':'No response in 6 months → monthly newsletter', 'Opts out':'Opts out, all sends stop', 'Moves to another journey':'Moves to a higher-priority journey'};
const JD_TOOLS = {'Email':['AJO', 'Email'], 'Website':['AEM'], 'Paid media':['Paid media'], 'Social':['Paid social'], 'Events and webinars':['Event platform'], 'Sales alert':['Salesforce'], 'Direct mail':['Direct mail']};
const JD_OFTEN = {'Up to weekly':'A week since the last message', 'Every two weeks':'2 weeks since the last message', 'Monthly':'A month since the last message', 'Only when they act':'Engages with the last message'};
const JD_AI = {'Draft content versions':'Drafts versions for the team to check', 'Suggest the next best content':'Suggests the next best content',
  'Spot where people drop off':'Spots where people drop off', 'Summarize Q&A or feedback':'Summarizes what they asked, for Sales to check'};
const JD_DONE = {'Subscribes or downloads':['Subscribe', 'Subscribe to insights', 'Read or download content'], 'Registers for an event':['Register for an event'], 'Attends or misses an event':['Register for an event'],
  'Sales logs a meeting or request':['Book a meeting', 'Talk to Sales', 'Meet with Sales']};
const JD_LEAVE = ['Reaches the goal', 'Sales takes over', 'An outcome from Sales', 'Asks to meet', 'No opens in 6 months', 'No reply in 14 days', 'Not now: check again in 6 months', 'Opts out', 'Moves to another journey', 'Goes quiet for a set time'];
const JD_QUIET = ['No opens in 6 months', 'No reply in 14 days', 'Goes quiet for a set time', 'Not now: check again in 6 months'];
const jdLow = v => v ? v.charAt(0).toLowerCase() + v.slice(1) : v;

/* A card that is still the starting blank (or the old "New step" placeholder) can be replaced without asking */
const jdBlank = s => blankStep(s) || (!s.kind && /^(new step)?$/i.test(String(s.t || '').trim()) && !s.trg && !s.act && !s.work && !s.sin && !s.out && !(s.does || []).length);

function jbDraft(jid){
  const jb = jbState(jid); const x = jx(jid);
  const V = id => ((jb.f[id] || {}).v || []); const F = id => JB_F[id]; const grp = (id, g) => { const o = F(id).opts; const base = o && !Array.isArray(o) ? o[g] || [] : []; return V(id).filter(v => base.includes(v)); };
  const other = id => { const all = jbBase(F(id)); return V(id).filter(v => !all.includes(v)); };
  const ins = V('in'), acts = V('act'), worked = V('worked');
  const outs = V('out'), back = V('back').filter(v => v !== 'No');
  const mvT = ((jb.f.move || {}).t || ''); const wm = mvT.match(/(\d+)\s*days?/i);
  const watchFor = wm ? wm[1] + ' days' : /month/i.test(mvT) ? 'A month' : '14 days', noResp = [/follow-up ad/i.test(mvT) ? 'A follow-up ad' : '', /reminder/i.test(mvT) ? 'One reminder' : ''].filter(Boolean);
  const bursts = V('bursts');
  const chs = grp('ch', 'Channels').concat(other('ch')), often = grp('ch', 'How often')[0] || '';
  const salesWhen = V('sales').filter(v => jbBase(F('sales')).includes(v)), salesBack = [];
  const aiCould = V('aiHelp').filter(v => jbBase(F('aiHelp')).includes(v)), aiBy = [];
  const content = V('content').filter(v => jbBase(F('content')).includes(v)); const msg = (jb.f.msg || {}).m || {};
  const missing = [];
  if (!ins.length) missing.push('the entry point (section 1)');
  if (!outs.length) missing.push('the exit point (section 1)');
  if (!acts.length) missing.push('what we want people to do (section 2)');
  if (!chs.length) missing.push('the channels (section 3)');
  // five stages to draft into: keep the journey's own, add the standard ones that are missing
  const st = x.stages.slice(0, 5); const dflt = defaultStages();
  while (st.length < 5) { const g = Object.assign({}, dflt[st.length], {id: Math.max(5, ...x.stages.map(y => y.id), ...st.map(y => y.id)) + 1, goal:'', added:true}); st.push(g); }
  const S1 = st[0].id, S2 = st[1].id, S3 = st[2].id, S4 = st[3].id, S5 = st[4].id;
  const tools = (...want) => uniq(chs.filter(c => !want.length || want.includes(c)).flatMap(c => JD_TOOLS[c] || [c]));
  const ai = k => aiCould.includes(k) ? JD_AI[k] + (aiBy.length ? ' (checked by ' + aiBy.join(', ') + ')' : '') : '';
  const withMsg = (a, g) => (msg[g] || '').trim() ? a + '. Message: ' + msg[g].trim() : a;
  const N = []; const add = (key, stg, kind, t, p, q, go, ex) => { N.push([key, stg, kind, t, p, q, go || [], ex]); return key; };
  // what we ask them to do: the first answer that is not a Sales conversation, which stage 4 handles
  const salesActs = ['Talk to Sales', 'Book a meeting', 'Meet with Sales', 'Talk to a relationship manager', 'Agree a next step'];
  const done = uniq(ins.flatMap(v => JD_DONE[v] || []));   // what the entry point already means they did
  const main = acts.find(a => !salesActs.includes(a) && !done.includes(a)) || (acts.length ? '' : 'Read or download content');   // a Sales conversation is stage 4's job
  const A = main ? JD_ACT[main] || ['Invite them to ' + jdLow(main), 'Invite them to ' + jdLow(main), main + '?', main] : null;
  const sales = salesWhen.length || acts.some(a => salesActs.includes(a)) || chs.includes('Sales alert') || outs.includes('Sales takes over') || outs.includes('An outcome from Sales');
  const salesLed = salesWhen.includes('From the start: Sales leads throughout') || ins.includes('Sales logs a meeting or request');
  // exits
  const exitKey = {}; (outs.length ? outs : ['Reaches the goal']).forEach((o, i) => { exitKey[o] = 'x' + (i + 1); });
  // stage 1: entry points
  const askK = 'k1', wel = 'k4', series = 'k5';
  (ins.length ? ins : ['']).forEach((v, i) => { const d = JD_IN[v] || [v || 'Entry point', v, 'Start the journey'];
    const tl = v === 'Clicks a paid ad' ? tools('Paid media', 'Social') : v === 'Visits key web pages' ? tools('Website') : /event/i.test(v) ? uniq(['Event platform', ...tools('Email')]) : /Sales/.test(v) ? ['Salesforce'] : tools('Email', 'Website');
    add('e' + (i + 1), S1, 'entry', d[0], d[1], withMsg(d[2], S1), [['', askK]], {tools: tl, ep: v}); });
  const quiet = exitKey[JD_QUIET.find(q => exitKey[q])];
  const fuAd = noResp.includes('A follow-up ad');
  if (A) {   // stage 2: ask them to act; people who don't act get one reminder, then go quiet
    add(askK, S2, 'step', A[0], 'Engages with the first message', withMsg(A[1], S2), [['', 'k2']], {tools: tools('Email', 'Website'), ai: ai('Draft content versions')});
    add('k2', S2, 'decision', A[2], 'watch for ' + watchFor, '', [['Yes', wel], ['No', 'k3']]);
    add('k3', fuAd ? S1 : S2, 'step', fuAd ? 'Follow-up ad' : 'Reminder', "Didn't act in " + watchFor, fuAd ? 'Ad back to the content' : 'One reminder' + (chs[0] ? ' by ' + jdLow(chs[0]) : ''), quiet ? [['', quiet]] : [], {tools: fuAd ? tools('Paid media', 'Social') : tools('Email', 'Paid media', 'Social')});
  } else     // the entry point already did what we ask: stage 2 confirms and notes their interests
    add(askK, S2, 'step', 'Confirm and tailor', 'Enters the journey', withMsg('Confirm what happens next, note their interests', S2), [['', wel]], {tools: salesLed ? ['Salesforce', ...tools('Email')] : tools('Email', 'Website'), ai: ai('Draft content versions')});
  // stage 3: welcome, or the first follow-up
  add(wel, S3, 'step', A ? 'Welcome' : 'First follow-up', A ? A[3] : 'A day after they enter', withMsg(A ? 'Welcome them and confirm what comes next' : 'Send what they need next', S3), [['', series]], {tools: tools('Email', 'Website'), ai: ai('Draft content versions'), legal: true});
  // stage 4: the ongoing series, a "Ready to talk?" decision and the Sales alert
  const seriesGo = [];
  if (sales) seriesGo.push(['', 'k6'], ...(salesLed ? [['', 'k7']] : [])); else if (exitKey['Reaches the goal']) seriesGo.push(['', exitKey['Reaches the goal']]);
  if (quiet) seriesGo.push(['', quiet]);
  add(series, S4, 'step', 'Ongoing content', JD_OFTEN[often] || '2 weeks since the last message',
    withMsg("Next piece they'd like" + (content.length ? ', from ' + content.map(jdLow).join(', ') : ''), S4), seriesGo, {tools: tools('Email', 'Website'), ai: ai('Suggest the next best content')});
  if (sales && salesLed) {   // Sales leads: wait for the outcome Sales records, and tell Sales when someone engages
    const back = salesBack.length ? salesBack.map(jdLow).join(', ') : 'next step agreed, not now';
    add('k6', S4, 'decision', 'Outcome from Sales?', 'Sales updates CRM (' + back + '), checked monthly', '', [['Yes', exitKey['An outcome from Sales'] || exitKey['Reaches the goal'] || exitKey['Sales takes over'] || Object.values(exitKey)[0]], ...(exitKey['Not now: check again in 6 months'] ? [['Not now', exitKey['Not now: check again in 6 months']]] : []), ['Still open', series]]);
    add('k7', S4, 'step', 'Sales alert', 'Engages with an update', 'Tell Sales to call', [], {tools: ['Salesforce'], ai: ai('Summarize Q&A or feedback')});
  } else if (sales) {
    const sigs = salesWhen.filter(v => !/^From the start/.test(v)).map(v => jdLow(v.replace(/^When /, '')));
    add('k6', S4, 'decision', 'Ready to talk?', (sigs.length ? sigs.join(' or ') : 'asks to talk') + ', checked weekly', '', [['Yes', 'k7'], ['Not yet', series]]);
    add('k7', S4, 'step', 'Sales alert', 'Ready to talk', 'Alert Sales with what they engaged with' + (salesBack.length ? '. Sales reports back: ' + salesBack.map(jdLow).join(', ') : ''),
      (k => k ? [['', k]] : [])(exitKey['Sales takes over'] || exitKey['Asks to meet'] || exitKey['An outcome from Sales'] || exitKey['Reaches the goal']), {tools: ['Salesforce'], ai: ai('Summarize Q&A or feedback')});
  }
  Object.entries(exitKey).forEach(([o, k]) => add(k, JD_QUIET.includes(o) ? S5 : S4, 'exit', JD_EXIT[o] || o));
  bursts.forEach((v, i) => add('b' + (i + 1), S3, 'burst', 'Campaign burst', v + (sales && salesLed ? ', added only if Sales agrees' : ', plugs into the series, then out')));
  // stage 5: the team review
  const runOften = V('runOften')[0] || (/event/i.test(ins.join(' ')) ? 'After each event' : 'Monthly');
  const watch = V('runWatch'); const look = 'What worked, what to change' + (worked.length ? ': ' + worked.map(jdLow).join(', ') : '');
  add('k9', S5, 'review', 'Journey readout' + (watch.length ? ' · ' + watch.join(', ') : ''), runOften, look, [], {tools: ['CJA'], ai: ai('Spot where people drop off')});
  // stage goals, only where empty
  const goals = [V('aud').length ? 'Reach the people this journey is for' : 'Reach the right people', A ? 'Get them to ' + jdLow(main) : 'Confirm what they want and tailor it', 'Welcome them and confirm what comes next',
    sales ? "Build interest until they're ready to talk" : 'Keep them engaged', 'Learn what works and improve it'];
  const loop = 'Runs every day for anyone who enters. The ' + jdLow(runOften === 'After each event' ? 'review after each event' : runOften + ' review') + ' reshapes the audience, content and rules.' + (back.length ? ' Can come back: ' + back.map(jdLow).join('; ') + '.' : '');
  return {nodes: N, stages: st, goals, loop, missing, main};
}
function jbDraftApply(jid){
  const x = jx(jid); const d = jbDraft(jid); const pre = 'd' + uid().slice(-4) + '_';
  const keyMap = k => pre + k;
  d.stages.forEach(g => { if (!x.stages.includes(g)) x.stages.push(g); });
  d.stages.forEach((g, i) => { if (!String(g.goal || '').trim()) g.goal = d.goals[i]; });
  const nodes = d.nodes.map(a => { const n = aoNode(a); n.key = n.id = keyMap(a[0]); n.go = n.go.map(l => ({l: l.l, to: keyMap(l.to)})); n.status = 'proposed'; n.drafted = true; return n; });
  x.steps = nodes; x.sel = null; if (x.loop == null || !String(x.loop).trim()) x.loop = d.loop; x.drafted = now();
  record({screen:'Journey', what: J(jid).name + ' · drafted from the brief', choice: nodes.length + ' cards across ' + d.stages.length + ' stages. ' + (d.main ? 'Asks people to ' + jdLow(d.main) + '.' : 'The entry point is the ask.') + (d.missing.length ? ' Placeholders for ' + d.missing.join(', ') + '.' : ''), type:'Journey drafted'});
  return d;
}
ACT.jxDraft = () => {
  const jid = S.cur; const x = jx(jid); const mine = x.steps.filter(s => !jdBlank(s)).length;
  const go = () => { undoAct = 'jxDraft'; const d = jbDraftApply(jid); onlySec('flow'); S.jump = 'sec-flow'; save(); rerender(); PAGES.journey.after();
    toast(d.missing.length ? 'Journey drafted. Answer ' + d.missing.join(', ') + ' in the brief, then draft again to fill the placeholders.' : 'Journey drafted from the brief. Check each card, edit it, then save the journey.', {undo: true}); };
  if (!mine) { go(); return; }
  ask(`The journey already has ${mine} card${mine === 1 ? '' : 's'}. Drafting from the brief replaces them with new cards. Stage names stay, empty goals are filled in, and you can undo this.`, 'Replace with a draft', go, {title: 'Draft the journey from the brief?', label: 'draft from the brief', safe: true});
};
const jbDraftBtn = (lg, label) => `<button class="btn ${lg ? 'lg' : 'sm'} jd-btn" data-act="jxDraft">${ic('spark', lg ? 14 : 12)} ${esc(label || 'Draft the journey from the brief')}</button>`;
