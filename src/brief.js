/* MAP Journey Designer · the joint brief (spec v3, Dec 10; docs/Simulator_Brief_Spec_2026-12-10.md).
   Set It Up is the brief: header fields, then five sections shown one at a time. Every field is a question answered
   from a multi-select dropdown that ends with "Other". What a person types under Other becomes a new option in that
   dropdown for the rest of the session (S.jbAdd), is selected straight away, is marked "added in session" and is
   exported. Every field shows who answers it (editable) and an "AI could pre-fill this" checkbox.
   Alpha proposal for the Dec 14 onsite: questions, options and owners are to be tested in the room. */
'use strict';

const JB_TEAMS = ['Audience team', 'Content teams', 'Sales', 'I&A', 'Marketing Operations', 'Marketing Enablement'];
const JB_TYPES = [
  {v:'Transactional', d:'Starts when someone does something specific, like registering, downloading or asking for a meeting. It gives them what they need right away and ends when they reach the goal.'},
  {v:'Nurture', d:'Builds the relationship over time. It shares useful content at a steady pace until the person is ready for a next step.'}];
const JB_ACCT = ['Advisor audience team', 'Institutional audience team', 'SRG audience team'];
const JB_STATUS = ['Draft', 'In review', 'Approved'];
/* How big the journey is. It sets the suggested review rounds and makes the testing and stage-message questions optional for a
   small journey. Every question still shows for every journey. */
const JB_SIZES = [
  {v:'Small', d:'Reuses approved content, one or two channels, few teams.', rounds:'One round'},
  {v:'Standard', d:'Some new content, several channels or teams.', rounds:'Up to three rounds'},
  {v:'Large', d:'Mostly new content, paid media or many teams involved.', rounds:'Four to six rounds'}];
const JB_RUN_ROWS = [{k:'watch', l:'Watches the results'}, {k:'content', l:'Keeps the content current'}, {k:'stop', l:'Decides to change or stop it'},
  {k:'often', l:'How often results are reviewed', o:['Weekly', 'Every two weeks', 'Monthly', 'Quarterly']}];
const JB_READY = ['Yes, ready', 'Partly, needs work'];
const JB_NOTREADY = /^(Partly|No|Not sure)/;

/* Who does what to complete each section: the two or three activities from the proposed roles table for setting up a journey.
   d = decides, w = does the work, s = has a say, i = kept informed. A team that decides and does the work is in d and w.
   Proposed, to validate with CG. Each activity can be challenged in the session. */
const JB_HOW_ALL = {t:'Write the joint brief', d:['Audience team'], w:['Audience team', 'Content teams', 'Marketing Operations', 'AI agents'],
  s:['TMT / MarTech', 'Marketing Enablement', 'Sales', 'I&A', 'Compliance & Legal'], i:['Marketing leadership', 'EDO']};
const JB_HOW = {
  1:[{k:'goals', t:'Set the big idea, goals and success measures', d:['Audience team'], w:['Audience team', 'Content teams'], s:['Marketing leadership', 'Marketing Enablement', 'Sales', 'I&A', 'EDO'], i:['Marketing Operations', 'TMT / MarTech', 'Compliance & Legal']},
     {k:'kpis', t:'Define the measures and build the scorecard', d:['Audience team'], w:['TMT / MarTech', 'Marketing Enablement', 'I&A'], s:['Content teams', 'Marketing Operations', 'Sales', 'EDO'], i:['Marketing leadership', 'Compliance & Legal']}],
  2:[{k:'audience', t:'Define the audience and the entry and exit rules', d:['Audience team'], w:['Audience team', 'I&A', 'AI agents'], s:['Content teams', 'TMT / MarTech', 'Marketing Enablement', 'Sales', 'EDO', 'Compliance & Legal'], i:['Marketing Operations', 'Marketing leadership']},
     {k:'data', t:'Confirm data readiness and consent', d:['Audience team'], w:['TMT / MarTech', 'Marketing Enablement', 'I&A'], s:['EDO', 'Compliance & Legal'], i:['Content teams', 'Marketing Operations', 'Marketing leadership', 'Sales']}],
  3:[{k:'source', t:'Plan and create the source content', d:['Content teams'], w:['Content teams', 'AI agents'], s:['Audience team', 'Marketing Operations', 'Sales', 'Compliance & Legal'], i:['TMT / MarTech', 'Marketing leadership', 'Marketing Enablement', 'I&A']},
     {k:'variants', t:'Create the journey content and audience versions', d:['Audience team'], w:['Audience team', 'AI agents'], s:['Content teams', 'Marketing Operations', 'Sales', 'Compliance & Legal'], i:['TMT / MarTech', 'Marketing leadership', 'Marketing Enablement', 'I&A']}],
  4:[{k:'jrules', t:'Set the journey rules (priority, exclusions, calendar)', d:['Audience team'], w:['Audience team', 'Marketing Operations', 'Marketing Enablement'], s:['Content teams', 'TMT / MarTech', 'Compliance & Legal'], i:['Marketing leadership', 'Sales', 'I&A', 'EDO']},
     {k:'global', t:'Set the global rules in the platform', d:['Marketing leadership'], w:['Marketing Operations', 'TMT / MarTech', 'Marketing Enablement'], s:['Audience team', 'Content teams', 'Sales', 'I&A', 'EDO', 'Compliance & Legal'], i:[]},
     {k:'sales', t:'Agree when Sales steps in and what comes back', d:['Audience team'], w:['Audience team', 'Sales'], s:['TMT / MarTech', 'I&A'], i:['Content teams', 'Marketing Operations', 'Marketing leadership', 'Marketing Enablement', 'Compliance & Legal']}],
  5:[{k:'approve', t:'Review and approve content and disclosures', d:['Compliance & Legal'], w:['Compliance & Legal', 'Marketing Operations', 'AI agents'], s:['Audience team', 'Content teams'], i:['TMT / MarTech', 'Marketing leadership', 'Marketing Enablement', 'Sales', 'I&A']},
     {k:'agents', t:'Register and approve AI agents for this journey', d:['Marketing leadership'], w:['Audience team', 'TMT / MarTech'], s:['Marketing Operations', 'Marketing Enablement', 'I&A', 'EDO', 'Compliance & Legal'], i:['Content teams', 'Sales']},
     {k:'golive', t:'Approve go-live', d:['Audience team'], w:['Audience team', 'Marketing Operations', 'TMT / MarTech'], s:['Content teams', 'Marketing Enablement', 'Compliance & Legal'], i:['Marketing leadership', 'Sales', 'I&A', 'EDO']}]};
const JB_HOW_PARTS = [['d', 'Decides'], ['w', 'Does the work'], ['s', 'Has a say'], ['i', 'Kept informed']];
const jbHowRow = k => k === 'all' ? Object.assign({k:'all'}, JB_HOW_ALL) : Object.values(JB_HOW).flat().find(r => r.k === k);
/* by: who answers it (kept in the data; no longer shown). byNote: the spec's own wording, shown under the picker. me: a Marketing Enablement question. */
const JB_SECS = [
  {n:1, t:'Goals and success', fields:[
    {id:'why', q:'Why are we building this journey now?', by:['Audience team', 'Content teams'], byNote:'Audience team, with Content teams',
     opts:['New audience or segment', 'Product or strategy launch', 'Event or webinar', 'Gap in current results', 'Sales request', 'Support a Sales priority or account plan', 'Deepen existing relationships', 'Win new firms or teams', 'Replacing an existing campaign']},
    {id:'problem', kind:'text', q:'In one sentence: what problem does this solve for them?', by:['Audience team'],
     ph:'For example: advisors want ideas they can use with clients, but most of what we send is about products.'},
    {id:'act', q:'What do we want people to do?', by:['Audience team'],
     opts:['Register for an event', 'Read or download content', 'Create a login or sign up', 'Book a meeting', 'Talk to Sales', 'Request research or a DDQ', 'Subscribe to updates']},
    {id:'worked', q:'How will we know it worked?', by:['Audience team', 'I&A'], byNote:'Audience team, with I&A',
     opts:['People reach the goal', 'Unknown visitors become known', 'Meetings booked', 'Sales follow-ups completed', 'Engagement (opens, clicks, time on page)', 'Event attendance', 'Flows or pipeline influenced', 'Results for engaged vs. not engaged', 'Test beats control', 'Opt-outs stay low']},
    {id:'learn', q:"What do we already know, and what don't we know yet?", by:['Audience team', 'I&A'], byNote:'Audience team, with I&A',
     opts:{'What we know':['Past results from similar journeys', 'Research or survey data', 'Sales feedback'], "What we don't know yet":['Nothing yet, this is new', 'Need data from I&A', 'Need input from Sales']}},
    {id:'test', small:true, q:'What do we want to test?', by:['Audience team', 'I&A'], byNote:'Audience team, with I&A',
     opts:['Message or subject line', 'Offer', 'Timing', 'Channel mix', 'Content version', 'Hold back a control group']}]},
  {n:2, t:'Audience and triggers', fields:[
    {id:'aud', q:'Who is this journey for?', by:['Audience team', 'I&A'], byNote:'Audience team, with I&A',
     opts:{'Advisor (intermediary)':['RIA', 'Wirehouse', 'IBD / regional BD', 'Retirement plan advisor (RPA)', 'Home office / gatekeeper'],
       'Institutional':['Corporate pension (DB)', 'Public pension', 'DC plan sponsor', 'Endowments and foundations', 'Insurers', 'Sovereign wealth / official institutions', 'Investment consultants and OCIOs']}},
    {id:'people', q:'Which people within those audiences?', by:['Audience team'],
     opts:['Advisor or lead advisor', 'Team members and associates', 'Decision maker for the practice or firm', 'CIO or investment staff', 'Consultant or OCIO contact', 'Plan sponsor or committee member', 'Operations, technology or marketing lead at the firm']},
    {id:'in', q:'What puts someone into the journey? (Unknown visitors, known contacts or both)', by:['Audience team'],
     opts:{'Unknown visitors':['Visits key web pages', 'Clicks a paid ad'], 'Known contacts':['Downloads content', 'Registers for an event', 'Attends or misses an event', 'Opens or clicks an email', 'Sales logs a meeting or request', 'Becomes a client']}},
    {id:'out', q:'What takes someone out?', by:['Audience team'], opts:['Reaches the goal', 'Sales takes over', 'Stops responding', 'Opts out', 'Enters a higher-priority journey']},
    {id:'also', q:'What other journeys could they be in at the same time?', by:['Audience team', 'Marketing Operations'], byNote:'Audience team, flagged by Marketing Operations',
     opts:['None known', 'Onboarding', 'Event', 'Product launch', 'Servicing']},
    {id:'meAud', me:true, q:'Can we recognize these people and build this audience today?', by:['Marketing Enablement'],
     opts:['Yes, ready', 'Partly, needs work', 'No, needs new data', 'Not sure yet']}]},
  {n:3, t:'Content and channels', fields:[
    {id:'content', q:'What content does this journey need, and who supplies it?', by:['Content teams'],
     opts:{'Content':['Existing approved content', 'Content that needs updating', 'New content', 'Insights and research', 'Product and fund information', 'Practice management', 'Event materials'],
       'Supplied by':['Content teams', 'Product marketing', 'Audience team', 'Sales']}},
    {id:'launch', q:'Does new content set the launch date?', by:['Content teams'], opts:['No, approved content is ready', 'Yes, a few new pieces', 'Yes, most of it is new']},
    {id:'msg', kind:'stages', small:true, q:"What's the key message at each stage?", by:['Content teams', 'Audience team'], byNote:'Content teams, with the Audience team'},
    {id:'vary', q:'Does the content change for different people?', by:['Content teams'], opts:['Same for everyone', 'By audience', 'By role', 'By firm type', 'By where they are in the journey']},
    {id:'ch', q:'Which channels should we use?', by:['Audience team'], opts:{'Experience':['Events', 'Webinars', 'Website'], 'Owned':['Email', 'Social (organic)', 'Video', 'Direct mail', 'Sales alert'],
       'Paid':['Paid media', 'Paid social'], 'Re-market / re-target':['Re-marketing', 'Re-targeting ads'], 'Search':['SEO', 'Paid search (SEM)']}},
    {id:'freq', q:'How often should people hear from us?', by:['Audience team'], opts:['Only when they act', 'Up to once a week', 'Every two weeks', 'Monthly']},
    {id:'meCh', me:true, q:'Are these channels ready to use, and can the decision points be built?', by:['Marketing Enablement'],
     opts:['Yes, ready', 'Partly, needs work', 'No, new capability needed', 'Not sure yet']}]},
  {n:4, t:'Rules and partners', fields:[
    {id:'rules', q:'Which rules apply to this journey?', by:['Audience team', 'Marketing Operations'], byNote:'Audience team; Marketing Operations for global rules',
     opts:['Contact limits', 'Priority over other journeys', 'Who should never get it', 'Quiet periods', 'Regional rules', 'Pause when content is on hold']},
    {id:'sales', q:'When should Sales step in?', by:['Audience team', 'Sales'], byNote:'Audience team, with Sales',
     opts:['Meeting booked', 'High engagement', 'Asks to talk', 'Key firm or account', "Sales doesn't step in"]},
    {id:'back', q:'What should come back from Sales?', by:['Sales'], opts:['Followed up', 'Meeting held', 'Next step agreed', 'Meeting notes', 'Won', 'Lost', 'Not a fit']},
    {id:'client', q:'What happens when someone becomes a client or is being serviced?', by:['Audience team', 'Sales'], byNote:'Audience team, with Sales',
     opts:['Keep them in', 'Move to a servicing journey', 'Pause the journey', 'Coordinate with the servicing team first']},
    {id:'meConsent', me:true, q:'Do we have consent, and will the rules apply automatically?', by:['Marketing Enablement'],
     opts:['Yes, ready', 'Partly, needs work', 'No, needs work before launch', 'Not sure yet'], note:'Consent points: confirm with CG Legal/Compliance.'},
    {id:'meTrack', me:true, q:'Can we track the success measures from section 1?', by:['Marketing Enablement', 'I&A'], byNote:'Marketing Enablement, with I&A',
     opts:['Yes, ready', 'Partly, needs work', 'No, needs new tracking', 'Not sure yet']}]},
  {n:5, t:'Approvals and AI', fields:[
    {id:'approve', q:'What approvals does this journey need?', by:['Marketing Operations'], byNote:'Marketing Operations, gathering from Compliance (to confirm)',
     opts:['Compliance review of content', 'Required disclosures', 'Legal review', 'Audience team lead sign-off', 'Marketing leadership sign-off'], note:'Confirm with CG Legal/Compliance.'},
    {id:'rounds', q:'How many review rounds does it need?', by:['Marketing Operations'], opts:JB_SIZES.map(z => z.rounds), sizeNote:true},
    {id:'aiHelp', q:'Where could AI help?', by:['Audience team'],
     opts:['Draft content versions', 'Suggest audiences', 'Pre-fill the brief', 'Spot where people drop off', 'Suggest the next best content', 'Tag content']},
    {id:'aiApprove', q:'Who approves what AI produces?', by:['Audience team'], opts:['Audience team', 'Content teams', 'Compliance', 'Marketing Operations']},
    {id:'signoff', q:'Who signs off on the brief?', by:['Audience team'], opts:['Audience team lead', 'Content lead', 'Sales lead', 'Marketing Operations']},
    {id:'run', kind:'grid', q:'Who runs it after launch?', by:['Audience team'], byNote:'Audience team, agreed with the teams named'}]}
];
const JB_FIELDS = JB_SECS.flatMap(s => s.fields.map(f => Object.assign({sec: s.n}, f)));
const JB_F = Object.fromEntries(JB_FIELDS.map(f => [f.id, f]));
const jbBase = f => Array.isArray(f.opts) ? f.opts : Object.values(f.opts).flat();

/* Generic starting answers for the three example journeys. Marketing Enablement questions start blank: the room answers them. */
const JB_START = {
  u2k:{type:'Nurture', size:'Standard', f:{learn:['Past results from similar journeys', 'Need data from I&A'], test:['Message or subject line', 'Hold back a control group'], client:['Move to a servicing journey'], rounds:['Up to three rounds'], why:['New audience or segment', 'Gap in current results'], act:['Create a login or sign up', 'Subscribe to updates'],
    worked:['Unknown visitors become known', 'Engagement (opens, clicks, time on page)', 'Sales follow-ups completed'],
    aud:['RIA', 'Wirehouse', 'IBD / regional BD'], people:['Advisor or lead advisor', 'Team members and associates'], 
    in:['Visits key web pages', 'Downloads content', 'Clicks a paid ad'], out:['Reaches the goal', 'Sales takes over', 'Stops responding', 'Opts out'], also:['None known'],
    content:['Insights and research', 'Existing approved content', 'Content teams'], launch:['No, approved content is ready'], vary:['By audience'], ch:['Email', 'Website', 'Paid media', 'Sales alert'], freq:['Up to once a week'],
    rules:['Contact limits', 'Priority over other journeys'], sales:['High engagement', 'Asks to talk'], back:['Followed up', 'Meeting held'],
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft content versions', 'Suggest audiences'], aiApprove:['Audience team', 'Compliance'], signoff:['Audience team lead']}},
  event:{type:'Transactional', size:'Standard', f:{learn:['Past results from similar journeys', 'Sales feedback'], test:['Timing'], client:['Keep them in'], rounds:['Up to three rounds'], why:['Event or webinar'], act:['Register for an event', 'Book a meeting'], worked:['Event attendance', 'Meetings booked'],
    aud:['Corporate pension (DB)', 'DC plan sponsor', 'Endowments and foundations', 'Investment consultants and OCIOs'], people:['CIO or investment staff', 'Consultant or OCIO contact', 'Plan sponsor or committee member'],
    in:['Registers for an event', 'Attends or misses an event'], out:['Reaches the goal', 'Sales takes over', 'Opts out'], also:['None known'],
    content:['Event materials', 'Insights and research', 'Content teams'], launch:['Yes, a few new pieces'], vary:['By where they are in the journey'], ch:['Email', 'Events', 'Webinars', 'Sales alert'], freq:['Every two weeks'],
    rules:['Contact limits', 'Who should never get it'], sales:['Key firm or account', 'Meeting booked'], back:['Followed up', 'Meeting held'],
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft content versions', 'Spot where people drop off'], aiApprove:['Audience team', 'Compliance'], signoff:['Audience team lead']}},
  sales:{type:'Nurture', size:'Small', f:{learn:['Sales feedback', 'Need input from Sales'], client:['Coordinate with the servicing team first'], rounds:['One round'], why:['Sales request'], act:['Book a meeting', 'Read or download content'], worked:['Sales follow-ups completed', 'Meetings booked', 'Flows or pipeline influenced'],
    aud:['Wirehouse', 'IBD / regional BD', 'Home office / gatekeeper'], people:['Advisor or lead advisor', 'Decision maker for the practice or firm'],
    in:['Sales logs a meeting or request'], out:['Reaches the goal', 'Stops responding', 'Opts out'], also:['None known'],
    content:['Existing approved content', 'Product and fund information', 'Content teams', 'Sales'], launch:['No, approved content is ready'], vary:['By role'], ch:['Email', 'Sales alert'], freq:['Only when they act'],
    rules:['Contact limits', 'Priority over other journeys'], sales:['Asks to talk', 'Meeting booked'], back:['Followed up', 'Won', 'Lost'],
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Suggest the next best content', 'Draft content versions'], aiApprove:['Audience team', 'Compliance'], signoff:['Audience team lead']}}
};

/* ---------- state: S.jx[jid].jb, and options added in the session in S.jbAdd[fieldId] ---------- */
const jbBlank = f => Object.assign({v:[], by: f.by.slice(), ai:false}, f.kind === 'text' ? {t:''} : f.kind ? {m:{}} : {});
function jbState(jid){
  const x = jx(jid); if (x.jb && x.jb.v === 2) return x.jb;
  const j = J(jid); const st = JB_START[JSPEC[jid] ? jid : j.from] || {f:{}};
  if (x.jb && x.jb.v === 1) return jbUpgrade(x.jb, st);
  const acct = {Advisor:'Advisor audience team', Institutional:'Institutional audience team', SRG:'SRG audience team'}[audOfJ(jid)] || '';
  x.jb = {v:2, name:'', type: st.type || '', size: st.size || '', team: acct, date:'', status:'Draft', review:'', audLink:'', projLink:'', experts:'', done:{},
    f: Object.fromEntries(JB_FIELDS.map(f => [f.id, Object.assign(jbBlank(f), {v: (st.f[f.id] || []).slice()})]))};
  return x.jb;
}
/* Briefs saved before the Dec 10 question changes: "Who supplies the content?" joins the content question, "Do we know them yet?"
   is now part of what puts someone in, the channel names follow the tactic groups, and the new questions start with the example answers. */
function jbUpgrade(jb, st){
  const F = jb.f || (jb.f = {});
  if (F.supply) { F.content = F.content || jbBlank(JB_F.content); F.content.v = uniq(F.content.v.concat(F.supply.v || [])); delete F.supply; }
  delete F.known;
  if (F.ch) F.ch.v = uniq(F.ch.v.flatMap(v => v === 'Events and webinars' ? ['Events', 'Webinars'] : v === 'Social' ? ['Social (organic)'] : [v]));
  JB_FIELDS.forEach(f => { if (!F[f.id]) F[f.id] = Object.assign(jbBlank(f), {v: (st.f[f.id] || []).slice()}); });
  Object.assign(jb, {v:2, size: jb.size || st.size || '', review: jb.review || '', audLink: jb.audLink || '', projLink: jb.projLink || '', experts: jb.experts || ''});
  return jb;
}
const jbAdded = fid => ((S.jbAdd || {})[fid] || []);
const jbOpts = f => uniq([...jbBase(f), ...jbAdded(f.id)]);
const jbIsAdded = (f, v) => !jbBase(f).includes(v);
/* A journey's display name: the name typed in the brief, if any */
function jbNames(){
  Object.keys(JOURNEYS).forEach(id => { const J0 = JOURNEYS[id]; if (J0.name0 == null) J0.name0 = J0.name; const x = (S.jx || {})[id]; const n = x && x.jb && x.jb.name; J0.name = n && n.trim() ? n.trim() : J0.name0; });
}
function jbAnswered(jb, f){ const a = jb.f[f.id] || {v:[]};
  return f.kind === 'text' ? !!(a.t || '').trim() : f.kind ? Object.values(a.m || {}).some(v => String(v || '').trim()) : a.v.length > 0; }
/* On a small journey the testing and stage-message questions are optional: they don't count until answered */
const jbOptional = (jb, f) => !!f.small && jb.size === 'Small';
function jbSecCount(jb, sec){ const fs = sec.fields.filter(f => !(jbOptional(jb, f) && !jbAnswered(jb, f))); return {n: fs.length, a: fs.filter(f => jbAnswered(jb, f)).length}; }
/* Day 2: every Marketing Enablement answer of Partly, No or Not sure yet, grouped by section */
function jbMustBeTrue(jid){
  const jb = jbState(jid);
  return JB_SECS.map(s => ({s, items: s.fields.filter(f => f.me).map(f => ({f, v: (jb.f[f.id] || {v:[]}).v.filter(v => JB_NOTREADY.test(v))}))
    .filter(r => r.v.length)})).filter(g => g.items.length);
}

/* ---------- the multi-select dropdown for a brief field, with Other ---------- */
let JB_OTHER = null;   // the field whose Other box is open
function jbMs(jid, f, a){
  const id = 'jb-' + f.id; const open = MS_OPEN === id; const q = open ? MS_Q.toLowerCase() : ''; const on = a.v;
  const groups = Array.isArray(f.opts) ? null : f.opts; const all = jbOpts(f); const added = jbAdded(f.id).filter(v => !jbBase(f).includes(v));
  const tag = v => jbIsAdded(f, v) ? ' <span class="jb-new" title="Added in this session">added in session</span>' : '';
  const opt = v => `<label class="ms-opt" ${q && !v.toLowerCase().includes(q) ? 'hidden' : ''}><input type="checkbox" ${on.includes(v) ? 'checked' : ''} data-act-change="jbTog" data-f="${f.id}" data-v="${esc(v)}"><span>${esc(v)}${tag(v)}</span></label>`;
  const list = groups ? Object.entries(groups).concat(added.length ? [['Added in session', added]] : []).map(([g, L]) => `<div class="ms-g" ${q && !L.some(v => v.toLowerCase().includes(q)) ? 'hidden' : ''}><div class="ms-gh">${esc(g)}</div>${L.map(opt).join('')}</div>`).join('')
    : all.map(opt).join('');
  const other = JB_OTHER === f.id;
  return `<div class="ms jb-ms ${open ? 'open' : ''}" data-ms="${esc(id)}">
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

/* The three other kinds of question: a short text answer, one line per stage, and the who-runs-it grid */
function jbInput(jid, jb, f, a){
  if (f.kind === 'text') return `<textarea class="ta jb-ta" data-act-change="jbText" data-f="${f.id}" placeholder="${esc(f.ph || '')}" aria-label="${esc(f.q)}">${esc(a.t || '')}</textarea>`;
  if (f.kind === 'stages') { const x = jx(jid); return `<div class="jb-rows">${x.stages.map((g, i) => `<label class="jb-row"><span style="color:${g.c}">${i + 1}. ${esc(g.t)}</span>
    <input class="in" data-act-change="jbRow" data-f="${f.id}" data-k="${g.id}" value="${esc((a.m || {})[g.id] || '')}" placeholder="The one thing they should take away" aria-label="Key message for stage ${i + 1}, ${esc(g.t)}"></label>`).join('')}</div>`; }
  if (f.kind === 'grid') return `<div class="jb-rows">${JB_RUN_ROWS.map(r => { const v = (a.m || {})[r.k] || ''; const o = r.o || JB_TEAMS;
    return `<label class="jb-row"><span>${esc(r.l)}</span><select class="sel" data-act-change="jbRow" data-f="${f.id}" data-k="${r.k}"><option value="">Choose…</option>${uniq(o.concat(v ? [v] : [])).map(t => `<option ${v === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`; }).join('')}</div>`;
  return jbMs(jid, f, a);
}
function jbField(jid, jb, f){
  const a = jb.f[f.id] = jb.f[f.id] || jbBlank(f);
  const opt = jbOptional(jb, f);
  const sz = f.sizeNote && jb.size ? JB_SIZES.find(z => z.v === jb.size) : null;
  return `<div class="jb-f ${f.me ? 'jb-me' : ''} ${f.kind && f.kind !== 'text' ? 'jb-wide' : ''} ${opt ? 'jb-opt' : ''}">
    <div class="jb-fq"><span>${esc(f.q)}</span>${f.me ? '<span class="jb-mtag">Marketing Enablement</span>' : ''}${opt ? '<span class="jb-otag">Optional for a small journey</span>' : ''}</div>
    ${jbInput(jid, jb, f, a)}
    ${f.note ? `<div class="jb-note">${ic('shield', 12)} ${esc(f.note)}</div>` : ''}
    ${f.sizeNote ? `<div class="small muted" style="margin-top:6px">${sz ? `Suggested for a ${sz.v.toLowerCase()} journey: ${esc(sz.rounds.toLowerCase())}.` : 'Pick the journey size at the top and a number of rounds is suggested.'}</div>` : ''}
    <div class="jb-fb"><span></span>
      <label class="jb-ai"><input type="checkbox" ${a.ai ? 'checked' : ''} data-act-change="jbAi" data-f="${f.id}"> AI could pre-fill this</label></div>
  </div>`;
}

function jbHead(j, jb){
  return `<div class="jb-head">
    <div class="jb-hgrid">
      <label class="field"><span class="lbl">Journey name</span><input class="in" data-act-change="jbH" data-f="name" value="${esc(jb.name || j.name)}" placeholder="Name this journey"></label>
      <label class="field"><span class="lbl">Accountable team</span><select class="sel" data-act-change="jbH" data-f="team"><option value="">Choose…</option>${JB_ACCT.map(t => `<option ${jb.team === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Go-live date</span><input class="in" type="date" data-act-change="jbH" data-f="date" value="${esc(jb.date || '')}"></label>
      <label class="field"><span class="lbl">Status</span><select class="sel" data-act-change="jbH" data-f="status">${JB_STATUS.map(t => `<option ${jb.status === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>
    <div class="jb-hgrid jb-hgrid2">
      <label class="field"><span class="lbl">Analytics review date</span><input class="in" type="date" data-act-change="jbH" data-f="review" value="${esc(jb.review || '')}"></label>
      <label class="field"><span class="lbl">Audience list link</span><input class="in" data-act-change="jbH" data-f="audLink" value="${esc(jb.audLink || '')}" placeholder="Paste a link"></label>
      <label class="field"><span class="lbl">Project link</span><input class="in" data-act-change="jbH" data-f="projLink" value="${esc(jb.projLink || '')}" placeholder="Paste a link"></label>
      <label class="field"><span class="lbl">Other experts to involve</span><input class="in" data-act-change="jbH" data-f="experts" value="${esc(jb.experts || '')}" placeholder="Names or teams"></label></div>
    <div class="lbl" style="margin-top:14px">Journey type</div>
    <div class="jb-types" role="radiogroup" aria-label="Journey type">${JB_TYPES.map(t => `<button type="button" class="jb-type ${jb.type === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.type === t.v}" data-act="jbType" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div>
    <div class="lbl" style="margin-top:14px">How big is this journey?</div>
    <div class="jb-types jb-sizes" role="radiogroup" aria-label="Journey size">${JB_SIZES.map(t => `<button type="button" class="jb-type ${jb.size === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.size === t.v}" data-act="jbSize" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div>
    <div class="small muted" style="margin-top:6px">The size suggests how many review rounds the journey needs. On a small journey, testing and stage messages are optional. Every question still shows.</div>
  </div>`;
}

function jbSection(j, x){
  const jb = jbState(j.id); const cur = Math.min(Math.max(+x.jbSec || 1, 1), 5); const sec = JB_SECS[cur - 1];
  editBase('jb');
  const tot = JB_SECS.map(s => jbSecCount(jb, s)); const answered = tot.reduce((n, c) => n + c.a, 0), all = tot.reduce((n, c) => n + c.n, 0);
  return `<div class="jb">${jbHead(j, jb)}
    <div class="sx-sum"><span>${answered} of ${all} questions answered</span><span>${Object.keys(jb.done || {}).filter(k => jb.done[k]).length} of 5 sections saved</span></div>
    <div class="sx" role="tablist" style="grid-template-columns:repeat(5,1fr)"><div class="sx-line" style="left:10%;right:10%">${JB_SECS.slice(1).map((s, i) => `<i class="${jb.done[i + 1] && jb.done[i + 2] ? 'on' : ''}"></i>`).join('')}</div>
      ${JB_SECS.map((s, i) => { const c = tot[i]; const d = jb.done[s.n]; return `<button class="sx-step ${s.n === cur ? 'on' : ''} ${d ? 'done agreed' : ''}" role="tab" aria-selected="${s.n === cur}" data-act="jbSec" data-n="${s.n}">
        <span class="sx-dot">${d ? '✓' : s.n}</span><span class="sx-t">${esc(s.t)}</span><span class="sx-d">${c.a} of ${c.n} answered</span>${d ? '<span class="sx-st">Saved</span>' : ''}</button>`; }).join('')}</div>
    <div class="card ss-body">
      <div class="row between" style="align-items:flex-start;gap:16px;margin-bottom:6px"><div><div class="lbl" style="color:#0A63B0">Section ${sec.n} of 5</div><div class="h3" style="font-size:22px;margin-top:2px">${esc(sec.t)}</div>
        <div class="sub" style="margin-top:4px;font-size:14px">Pick every answer that applies, or choose Other to add your own. A few questions take a short typed answer.</div></div>
        ${jbHowLink(jb, sec.n)}</div>
      ${JB_HOW_OPEN === sec.n ? jbHowPanel(jb, sec.n) : ''}
      <div class="jb-grid">${sec.fields.map(f => jbField(j.id, jb, f)).join('')}</div>
      <div class="row between ss-foot"><span>${cur > 1 ? `<button class="btn ghost" data-act="jbSec" data-n="${cur - 1}">← ${esc(JB_SECS[cur - 2].t)}</button>` : ''}</span>
        <div class="row" style="gap:8px">${cancelBtn(true).replace('to this step', 'to the brief')}<button class="btn lg ${jb.done[cur] ? 'agree on' : ''}" data-act="jbSave">${jb.done[cur] ? '✓ Saved' : 'Save this section'}</button>
          ${cur < 5 ? `<button class="btn ghost lg" data-act="jbSec" data-n="${cur + 1}">Next: ${esc(JB_SECS[cur].t)} →</button>` : `<button class="btn ghost lg" data-act="ssDone">Go to the journey →</button>`}</div></div></div>
    <div class="small muted" style="margin-top:10px">Alpha proposal for the Dec 14 onsite. Questions, options and who answers them are to be tested in the room, not agreed with CG.</div></div>`;
}

/* ---------- see how this gets completed, and challenges ---------- */
let JB_HOW_OPEN = null;   // the section whose panel is open
let JB_CHAL = null;       // the activity whose challenge form is open
const jbChals = (jb, k) => (jb.chal || []).filter(c => !k || c.row === k);
const jbSecChals = (jb, n) => (jb.chal || []).filter(c => JB_HOW[n].some(r => r.k === c.row) || (n === 1 && c.row === 'all'));
function jbHowLink(jb, n){
  const c = jbSecChals(jb, n).length; const open = JB_HOW_OPEN === n;
  return `<button class="lnk jb-howl" data-act="jbHow" data-n="${n}" aria-expanded="${open}">${ic('user', 13)} ${open ? 'Hide how this gets completed' : 'See how this gets completed'}${c ? ` <span class="jb-chn">${c} challenge${c === 1 ? '' : 's'}</span>` : ''}</button>`;
}
function jbHowCard(jb, r){
  const ch = jbChals(jb, r.k); const form = JB_CHAL === r.k;
  return `<div class="jb-howr"><div class="jb-howt"><b>${esc(r.t)}</b>${form ? '' : `<button class="btn ghost sm" data-act="jbChal" data-k="${r.k}">Challenge this</button>`}</div>
    <div class="jb-howg">${JB_HOW_PARTS.filter(([p]) => r[p].length).map(([p, l]) => `<span class="jb-howp">${esc(l)}</span><span>${esc(r[p].join(', '))}</span>`).join('')}</div>
    ${ch.map(c => `<div class="jb-chal"><span class="jb-chtag">Challenged</span><div><b>${esc(JB_HOW_PARTS.find(p => p[0] === c.part) ? JB_HOW_PARTS.find(p => p[0] === c.part)[1] : 'Something else')}:</b> ${esc(c.text)}${c.by ? ` <span class="muted">· raised by ${esc(c.by)}</span>` : ''}</div><button class="lnk" data-act="jbChalDel" data-id="${c.id}" aria-label="Remove this challenge">Remove</button></div>`).join('')}
    ${form ? `<div class="jb-chf">
      <label class="field"><span class="lbl">What would you change?</span><select class="sel" data-chal="part">${JB_HOW_PARTS.map(([p, l]) => `<option value="${p}">${esc(l)}</option>`).join('')}<option value="x">Something else</option></select></label>
      <label class="field"><span class="lbl">Raised by</span><select class="sel" data-chal="by"><option value="">Choose…</option>${ROLE_TEAMS.filter(t => t !== 'AI agents').map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
      <label class="field jb-chtx"><span class="lbl">What should it be, and why?</span><textarea class="ta" data-chal="text" placeholder="For example: Sales should decide when they step in, because they own the relationship."></textarea></label>
      <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost sm" data-act="jbChalX">Cancel</button><button class="btn sm" data-act="jbChalAdd" data-k="${r.k}">Save the challenge</button></div></div>` : ''}
  </div>`;
}
function jbHowPanel(jb, n){
  return `<div class="jb-how"><div class="small muted" style="margin-bottom:8px">Who does what to complete this section. A proposal to test in the room: challenge anything that doesn't fit how your team works.</div>
    ${n === 1 ? jbHowCard(jb, jbHowRow('all')) : ''}${JB_HOW[n].map(r => jbHowCard(jb, r)).join('')}</div>`;
}

/* ---------- actions ---------- */
const jbRe = () => { save(); refresh('setupboard'); };
const jbCur = () => jbState(S.cur);
const jbA = fid => { const jb = jbCur(); const f = JB_F[fid]; return jb.f[fid] = jb.f[fid] || jbBlank(f); };
ACT.jbSec = t => { jxCur().jbSec = +t.dataset.n; MS_OPEN = null; JB_OTHER = null; save(); refresh('setupboard'); };
ACT.jbType = t => { const jb = jbCur(); jb.type = jb.type === t.dataset.v ? '' : t.dataset.v; jbRe(); };
ACT.jbH = t => { const jb = jbCur(); const f = t.dataset.f; jb[f] = t.value;
  if (f === 'name') { const c = (S.custom || {})[S.cur]; if (c && t.value.trim()) c.name = t.value.trim(); jbNames(); save(); rerender(); return; }
  jbRe(); };
ACT.jbHow = t => { const n = +t.dataset.n; JB_HOW_OPEN = JB_HOW_OPEN === n ? null : n; JB_CHAL = null; refresh('setupboard'); };
ACT.jbChal = t => { JB_CHAL = t.dataset.k; refresh('setupboard'); requestAnimationFrame(() => { const a = $('[data-chal="text"]'); if (a) a.focus(); }); };
ACT.jbChalX = () => { JB_CHAL = null; refresh('setupboard'); };
ACT.jbChalAdd = t => { const v = n => ($(`[data-chal="${n}"]`) || {}).value || ''; const text = v('text').trim();
  if (!text) { const a = $('[data-chal="text"]'); if (a) a.focus(); toast('Say what should change first'); return; }
  const jb = jbCur(); const r = jbHowRow(t.dataset.k); const part = v('part'); const by = v('by');
  jb.chal = (jb.chal || []).concat({id: uid(), row: r.k, part, text, by, at: now()});
  const pl = (JB_HOW_PARTS.find(p => p[0] === part) || [0, 'Something else'])[1];
  record({screen:'Set it up', what: J(S.cur).name + ' · how the brief gets completed · ' + r.t, choice: 'Challenged (' + pl + '): ' + text + (by ? ' · raised by ' + by : ''), type:'Challenge'});
  JB_CHAL = null; jbRe(); toast('Challenge saved to What we decided'); };
ACT.jbChalDel = t => { const jb = jbCur(); jb.chal = (jb.chal || []).filter(c => c.id !== t.dataset.id); jbRe(); };
ACT.jbSize = t => { const jb = jbCur(); jb.size = jb.size === t.dataset.v ? '' : t.dataset.v;
  const z = JB_SIZES.find(s => s.v === jb.size); const r = jbA('rounds'); if (z && (!r.v.length || (r.v.length === 1 && JB_SIZES.some(s => s.rounds === r.v[0])))) r.v = [z.rounds];
  jbRe(); };
ACT.jbText = t => { jbA(t.dataset.f).t = t.value; jbRe(); };
ACT.jbRow = t => { const a = jbA(t.dataset.f); a.m = Object.assign({}, a.m || {}, {[t.dataset.k]: t.value}); jbRe(); };
ACT.jbTog = t => { const a = jbA(t.dataset.f); const v = t.dataset.v; a.v = a.v.includes(v) ? a.v.filter(y => y !== v) : a.v.concat(v); jbRe(); msKeep(t); };
ACT.jbBy = t => { const a = jbA(t.dataset.f); const v = t.dataset.v; a.by = a.by.includes(v) ? a.by.filter(y => y !== v) : a.by.concat(v); jbRe(); };
ACT.jbAi = t => { jbA(t.dataset.f).ai = t.checked; jbRe(); };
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
document.addEventListener('keydown', e => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.dataset && t.dataset.act === 'jbBy') { e.preventDefault(); t.click(); } });
ACT.jbSave = () => { const x = jxCur(); const jb = jbCur(); const n = Math.min(Math.max(+x.jbSec || 1, 1), 5); const sec = JB_SECS[n - 1];
  jb.done = jb.done || {}; jb.done[n] = jb.done[n] ? null : now();
  if (jb.done[n]) { record({screen:'Set it up', what: J(S.cur).name + ' · brief · ' + sec.t, choice: sec.fields.map(f => f.q + ' ' + (jbVal(f, jb.f[f.id] || jbBlank(f), S.cur) || 'not answered')).join(' · '), type:'Brief section'});
    editMark(); if (n < 5) { x.jbSec = n + 1; MS_OPEN = null; } toast('Section saved to What we decided'); }
  jbRe(); };

/* ---------- exports ---------- */
const jbHeadRows = (j, jb) => [['Journey name', jb.name || j.name], ['Journey type', jb.type], ['Journey size', jb.size], ['Accountable team', jb.team], ['Go-live date', jb.date], ['Status', jb.status],
  ['Analytics review date', jb.review], ['Audience list', jb.audLink], ['Project link', jb.projLink], ['Other experts to involve', jb.experts]];
function jbVal(f, a, jid){
  a = a || jbBlank(f);
  if (f.kind === 'text') return (a.t || '').trim();
  if (f.kind === 'stages') { const x = jx(jid || S.cur); return x.stages.map((g, i) => ((a.m || {})[g.id] || '').trim() ? `${i + 1}. ${g.t}: ${a.m[g.id].trim()}` : '').filter(Boolean).join('; '); }
  if (f.kind === 'grid') return JB_RUN_ROWS.map(r => (a.m || {})[r.k] ? `${r.l}: ${a.m[r.k]}` : '').filter(Boolean).join('; ');
  return a.v.map(v => v + (jbIsAdded(f, v) ? ' (added in session)' : '')).join('; ');
}
function jbHtml(jid){
  const j = J(jid); const jb = jbState(jid);
  let b = `<h3>Joint brief</h3><table>${jbHeadRows(j, jb).map(([l, v]) => `<tr><td style="width:26%;background:#EEF2F7;font-weight:bold;color:#0B2E59">${esc(l)}</td><td>${esc(v || '')}</td></tr>`).join('')}</table>`;
  JB_SECS.forEach(s => { b += `<h4>${s.n}. ${esc(s.t)}${jb.done[s.n] ? ' (saved)' : ''}</h4><table><tr><th style="width:36%">Question</th><th>Answer</th><th style="width:12%">AI could pre-fill</th></tr>${s.fields.map(f => { const a = jb.f[f.id] || jbBlank(f);
    return `<tr><td>${esc(f.q)}</td><td>${esc(jbVal(f, a, jid)) || '<i>Not answered</i>'}</td><td>${a.ai ? 'Yes' : ''}</td></tr>`; }).join('')}</table>${jbHowHtml(jb, s.n)}`; });
  return b;
}
function jbMd(jid){
  const j = J(jid); const jb = jbState(jid); const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let m = `### Joint brief (${jb.status || 'Draft'})\n\n` + jbHeadRows(j, jb).map(([l, v]) => `- ${l}: ${v || ''}`).join('\n') + '\n\n';
  JB_SECS.forEach(s => { m += `#### ${s.n}. ${s.t}\n\n| Question | Answer | AI could pre-fill |\n|---|---|---|\n` + s.fields.map(f => { const a = jb.f[f.id] || jbBlank(f); return `| ${c(f.q)} | ${c(jbVal(f, a, jid)) || '_Not answered_'} | ${a.ai ? 'Yes' : ''} |`; }).join('\n') + '\n\n' + jbHowMd(jb, s.n); });
  return m;
}
const jbHowRows = n => (n === 1 ? [jbHowRow('all')] : []).concat(JB_HOW[n]);
const jbHowLine = r => JB_HOW_PARTS.filter(([p]) => r[p].length).map(([p, l]) => l + ': ' + r[p].join(', ')).join(' · ');
const jbChalLine = c => (JB_HOW_PARTS.find(p => p[0] === c.part) || [0, 'Something else'])[1] + ': ' + c.text + (c.by ? ' (raised by ' + c.by + ')' : '');
function jbHowHtml(jb, n){
  return `<p style="margin:6px 0 2px"><b>How this section gets completed</b> <i>(proposed)</i></p><ul>${jbHowRows(n).map(r => `<li><b>${esc(r.t)}.</b> ${esc(jbHowLine(r))}${jbChals(jb, r.k).map(c => `<br><span style="color:#8A5A00">Challenged · ${esc(jbChalLine(c))}</span>`).join('')}</li>`).join('')}</ul>`;
}
function jbHowMd(jb, n){
  return `How this section gets completed (proposed):\n\n` + jbHowRows(n).map(r => `- **${r.t}.** ${jbHowLine(r)}` + jbChals(jb, r.k).map(c => `\n  - Challenged · ${jbChalLine(c)}`).join('')).join('\n') + '\n\n';
}
/* Every challenge across the journeys, for the readouts */
function jbChalAll(){ return allJourneys().map(j => ({j, c: jbChals(jbState(j.id))})).filter(r => r.c.length); }
const jbChalHtml = () => { const R0 = jbChalAll(); return R0.length ? R0.map(r => `<h3>${esc(r.j.name)}</h3><ul>${r.c.map(c => `<li><b>${esc(jbHowRow(c.row).t)}.</b> ${esc(jbChalLine(c))}</li>`).join('')}</ul>`).join('') : '<p><i>No challenges raised.</i></p>'; };
const jbChalMd = () => { const R0 = jbChalAll(); return R0.length ? R0.map(r => `### ${r.j.name}\n\n` + r.c.map(c => `- **${jbHowRow(c.row).t}.** ${jbChalLine(c)}`).join('\n')).join('\n\n') + '\n\n' : 'No challenges raised.\n\n'; };

/* Options people added in the session, across all fields */
const jbAddedAll = () => JB_FIELDS.filter(f => !f.kind).map(f => ({f, v: jbAdded(f.id).filter(v => !jbBase(f).includes(v))})).filter(r => r.v.length);
function jbMustHtml(){
  const rows = allJourneys().map(j => ({j, g: jbMustBeTrue(j.id)})).filter(r => r.g.length);
  return rows.length ? rows.map(r => `<h3>${esc(r.j.name)}</h3>` + r.g.map(g => `<h4>${g.s.n}. ${esc(g.s.t)}</h4><ul>${g.items.map(it => `<li><b>${esc(it.f.q)}</b> ${esc(it.v.join('; '))}</li>`).join('')}</ul>`).join('')).join('')
    : '<p><i>No Marketing Enablement answers of Partly, No or Not sure yet.</i></p>';
}
function jbMustMd(){
  const rows = allJourneys().map(j => ({j, g: jbMustBeTrue(j.id)})).filter(r => r.g.length);
  return rows.length ? rows.map(r => `### ${r.j.name}\n\n` + r.g.map(g => `**${g.s.n}. ${g.s.t}**\n\n` + g.items.map(it => `- ${it.f.q} ${it.v.join('; ')}`).join('\n')).join('\n\n')).join('\n\n') + '\n\n'
    : 'No Marketing Enablement answers of Partly, No or Not sure yet.\n\n';
}

/* The old separate brief page now opens the brief in Set It Up */
PAGES.brief = {w: 1600, journey: true, title: 'Set it up', render(p){ setTimeout(() => openSec('setup', J(p[0]).id), 0); return ''; }};

/* A short summary of the brief, for the flow's one-line strip and the Outputs section */
function jbSumRows(jid){
  const jb = jbState(jid); const v = id => jbVal(JB_F[id], jb.f[id], jid).replace(/; /g, ', ');
  return [['Accountable team', jb.team], ['Journey type', jb.type], ['Journey size', jb.size], ['Go-live', jb.date], ['Brief status', jb.status], ['Why now', v('why')], ['The problem it solves', v('problem')],
    ['What we want people to do', v('act')], ['How we will know it worked', v('worked')], ['What we want to test', v('test')],
    ['Who it is for', v('aud')], ['People', v('people')], ['Starts when', v('in')], ['Leaves when', v('out')],
    ['Content', v('content')], ['Key messages', v('msg')], ['Channels', v('ch')], ['How often', v('freq')], ['Rules', v('rules')], ['Sales steps in', v('sales')], ['Clients and servicing', v('client')],
    ['Approvals', v('approve')], ['Review rounds', v('rounds')], ['Runs it after launch', v('run')]].filter(a => a[1]);
}
