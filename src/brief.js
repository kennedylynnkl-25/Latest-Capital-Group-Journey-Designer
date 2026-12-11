/* MAP Journey Designer · the joint brief (Dec 11, always-on journeys deck).
   Set It Up is the brief: a short header, then five sections shown one at a time, 18 questions and 2 optional ones.
   Pick-many questions use a multi-select dropdown that ends with "Other": what a person types becomes a new option for
   the rest of the session (S.jbAdd), is selected, is marked "added in session" and is exported. Marketing Enablement
   questions take a status (Yes, ready · Partly, needs work · No, needs work) and a short note. Every question has an
   "AI could pre-fill this" checkbox. Roles are not shown here: each section has "See how teams work together". */
'use strict';

const JB_TEAMS = ['Audience team', 'Content teams', 'Product marketing', 'Sales', 'I&A', 'Marketing Operations', 'Marketing Enablement'];
const JB_TYPES = [
  {v:'Transactional', d:'Starts when someone does something specific, and ends when they reach the goal'},
  {v:'Nurture', d:'Builds the relationship over time until the person is ready for a next step'}];
const JB_ACCT = ['Advisor audience team', 'Institutional audience team', 'SRG audience team'];
const JB_STATUS = ['Draft', 'In review', 'Approved'];
const JB_SIZES = [
  {v:'Small', d:'Reuses approved content in one or two channels. Hides the optional questions; lighter review.'},
  {v:'Standard', d:'Some new content, several channels or teams. Full review; optional questions shown.'},
  {v:'Large', d:'Mostly new content, paid media or many teams. Full review; optional questions shown.'}];
const JB_ME = [{v:'Yes, ready', c:'ok'}, {v:'Partly, needs work', c:'part'}, {v:'No, needs work', c:'no'}];
const JB_NOTREADY = /^(Partly|No)/;
/* Who runs it after launch: four small pickers, each its own multi-select */
const JB_RUN = [
  {id:'runWatch', l:'Who watches results', opts:['Audience team', 'I&A', 'Sales', 'Marketing Operations', 'Marketing Enablement']},
  {id:'runContent', l:'Who keeps content current', opts:['Content teams', 'Product marketing', 'Audience team', 'Sales']},
  {id:'runStop', l:'Who decides to change or stop it', opts:['Audience team lead', 'Audience team', 'Marketing leadership', 'Sales lead']},
  {id:'runOften', l:'How often it is reviewed', opts:['Weekly', 'Every two weeks', 'Monthly', 'Quarterly', 'After each event'], illus:true}];

/* The five sections and their questions, in this order. me: answered by Marketing Enablement. opt: optional, hidden on a Small journey.
   legal: shows "Confirm with Legal/Compliance". illus: options include timings, which are illustrative. */
const JB_SECS = [
  {n:1, t:'Audience and triggers', fields:[
    {id:'aud', q:'Who is this journey for?',
     opts:{'Advisor':['RIA', 'Wirehouse', 'IBD / regional BD', 'RPA', 'Home office / gatekeeper'],
       'Institutional':['Corporate pension (DB)', 'Public pension', 'DC plan sponsor', 'Endowments and foundations', 'Insurers', 'Sovereign wealth / official', 'Investment consultants and OCIOs'],
       'People within them':['Advisor or lead advisor', 'Team members and associates', 'Decision maker', 'CIO or investment staff', 'Consultant or OCIO contact', 'Plan sponsor or committee member'],
       'Known or unknown':['Known visitor', 'Unknown visitor']}},
    {id:'in', q:'What is the entry point?', opts:['Visits key web pages', 'Subscribes or downloads', 'Registers for an event', 'Attends or misses an event', 'Opens or clicks an email', 'Clicks a paid ad', 'Sales logs a meeting or request', 'Becomes a client']},
    {id:'out', q:'What is the exit point?', opts:['Reaches the goal', 'Sales takes over', 'Goes quiet for a set time', 'Opts out', 'Moves to another journey'], illus:true},
    {id:'meAud', kind:'me', me:'Marketing Enablement', q:'Can we find these people and build this audience today?'}]},
  {n:2, t:'Goals and success', fields:[
    {id:'why', kind:'text', q:'Why are we building this, and what problem does it solve for them?', ph:'For example: most readers stay anonymous, so we can\'t follow up. Advisors want practical content to use with clients.'},
    {id:'act', q:'What do we want people to do?', opts:['Subscribe', 'Read or download content', 'Register for an event', 'Book a meeting', 'Talk to Sales', 'Request research']},
    {id:'worked', q:"How will we know it's working?", opts:['People reach the goal', 'Unknown visitors become known', 'Subscribers', 'Meetings booked', 'Event attendance', 'Sales follow-ups completed', 'Opt-outs stay low']},
    {id:'learn', opt:true, q:'Optional: What do we already know, and what do we want to test?',
     opts:{'What we know':['Past results from similar journeys', 'Research or survey data', 'Sales feedback', 'Nothing yet, this is new'], 'What we want to test':['Message or subject line', 'Timing', 'Channel mix', 'Content version', 'Hold back a control group']}}]},
  {n:3, t:'Content and channels', fields:[
    {id:'content', q:'What content does it need, and who provides it?',
     opts:{'Content':['Existing approved content', 'Content that needs updating', 'New content (sets the launch date)', 'Insights and research', 'Product and fund information', 'Event materials'],
       'Provided by':['Content teams', 'Product marketing', 'Audience team', 'Sales']}},
    {id:'ch', q:'Which channels will we use, and how often?', illus:true,
     opts:{'Channels':['Email', 'Website', 'Paid media', 'Social', 'Events and webinars', 'Sales alert', 'Direct mail'], 'How often':['Only when they act', 'Up to weekly', 'Every two weeks', 'Monthly']}},
    {id:'msg', kind:'stages', opt:true, q:"Optional: What's the key message at each stage?"},
    {id:'meCh', kind:'me', me:'Marketing Enablement', q:'Can we build this in our channels today?'}]},
  {n:4, t:'Rules and partners', fields:[
    {id:'rules', q:'Which rules does it follow?', illus:true, opts:['Contact limits', 'Priority over other journeys', 'Who should never get it', 'Quiet periods', 'Clients get the client version', 'Pause when content is on hold']},
    {id:'sales', q:'When does Sales get involved, and what do they send back?', illus:true,
     opts:{'Sales gets involved when':['Asks to talk', 'High engagement', 'Key firm or account', 'Sales leads throughout'], 'Back from Sales':['Followed up', 'Meeting held', 'Next step agreed', 'Not a fit', 'Not now']}},
    {id:'meConsent', kind:'me', me:'Marketing Enablement', legal:true, q:'Do we have consent, and can the rules run automatically?'},
    {id:'meTrack', kind:'me', me:'Marketing Enablement, with I&A', q:'Can we measure success today?'}]},
  {n:5, t:'Approvals and AI', fields:[
    {id:'approve', q:'Who needs to approve it?', legal:true, opts:['Compliance review of content', 'Required disclosures', 'Legal review', 'Audience team lead', 'Marketing leadership']},
    {id:'aiHelp', q:'Where can AI help, and who checks the work?',
     opts:{'AI could':['Draft content versions', 'Suggest the next best content', 'Spot where people drop off', 'Summarize Q&A or feedback', 'Pre-fill the brief'], 'Checked by':['Audience team', 'Content teams', 'Sales', 'Compliance']}},
    {id:'run', kind:'grid', q:'Who runs it after launch?'},
    {id:'signoff', q:'Who signs off on this brief?', opts:['Advisor audience team lead', 'Institutional audience team lead', 'SRG audience team lead', 'Content lead', 'Sales lead', 'Marketing leadership']}]}
];
const JB_FIELDS = JB_SECS.flatMap(s => s.fields.map(f => Object.assign({sec: s.n}, f)));
const JB_F = Object.fromEntries(JB_FIELDS.concat(JB_RUN.map(r => Object.assign({sec: 5, q: r.l, sub: true}, r))).map(f => [f.id, f]));
const jbBase = f => !f.opts ? [] : Array.isArray(f.opts) ? f.opts : Object.values(f.opts).flat();

/* The three example briefs, as filled in on the deck (fictional, generic; answers are illustrative) */
const JB_START = {
  u2k:{type:'Nurture', size:'Standard', team:'Advisor audience team', f:{
    aud:['RIA', 'IBD / regional BD', 'Wirehouse', 'Advisor or lead advisor', 'Team members and associates', 'Unknown visitor', 'Known visitor'],
    in:['Clicks a paid ad', 'Visits key web pages'], out:['Sales takes over', 'Goes quiet for a set time', 'Opts out'],
    meAud:{st:'Partly, needs work', t:'Anonymous visits join the profile once they subscribe'},
    why:"Most readers stay anonymous, so we can't follow up. Advisors want practical content to use with clients.",
    act:['Subscribe', 'Talk to Sales'], worked:['Subscribers', 'Meetings booked', 'Opt-outs stay low'],
    content:['Existing approved content', 'Insights and research', 'Content teams'], ch:['Email', 'Website', 'Paid media', 'Sales alert', 'Every two weeks'],
    meCh:{st:'Partly, needs work', t:'Email and web ready; paid audiences need set-up'},
    rules:['Contact limits', 'Priority over other journeys', 'Who should never get it'], sales:['Asks to talk', 'High engagement', 'Followed up', 'Meeting held', 'Not a fit'],
    meConsent:{st:'Partly, needs work', t:'Web tracking consent still being set up'}, meTrack:{st:'No, needs work', t:'Ready-to-talk signals not tracked yet'},
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Suggest the next best content', 'Draft content versions', 'Content teams', 'Compliance'],
    runWatch:['Audience team', 'I&A'], runContent:['Content teams'], runStop:['Audience team lead'], runOften:['Monthly'], signoff:['Advisor audience team lead']}},
  event:{type:'Transactional', size:'Standard', team:'Institutional audience team', f:{
    aud:['Corporate pension (DB)', 'Public pension', 'Endowments and foundations', 'Investment consultants and OCIOs', 'CIO or investment staff', 'Consultant or OCIO contact', 'Known visitor'],
    in:['Registers for an event', 'Attends or misses an event'], out:['Sales takes over', 'Goes quiet for a set time', 'Opts out'],
    meAud:{st:'Partly, needs work', t:'Known contacts ready; event platform IDs need matching'},
    why:'Attendees rarely hear from us after events, so interest goes cold. They want the materials and a way to ask questions.',
    act:['Register for an event', 'Talk to Sales'], worked:['Event attendance', 'Meetings booked', 'Opt-outs stay low'],
    content:['Event materials', 'New content (sets the launch date)', 'Product marketing', 'Content teams'], ch:['Email', 'Events and webinars', 'Website', 'Social', 'Only when they act'],
    meCh:{st:'Partly, needs work', t:"Attendance doesn't reach the profile yet"},
    rules:['Priority over other journeys', 'Contact limits', 'Clients get the client version'], sales:['Asks to talk', 'Key firm or account', 'Meeting held', 'Not a fit'],
    meConsent:{st:'Partly, needs work', t:'Email consent in place; rules set by hand today'}, meTrack:{st:'Yes, ready', t:'Registrations and attendance by person'},
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft content versions', 'Summarize Q&A or feedback', 'Content teams', 'Compliance'],
    runWatch:['Audience team', 'I&A'], runContent:['Content teams'], runStop:['Audience team lead'], runOften:['After each event'], signoff:['Institutional audience team lead']}},
  sales:{type:'Transactional', size:'Small', team:'SRG audience team', f:{
    aud:['Home office / gatekeeper', 'Decision maker', 'Team members and associates', 'Known visitor'],
    in:['Sales logs a meeting or request'], out:['Reaches the goal', 'Moves to another journey'],
    meAud:{st:'Yes, ready', t:'Contacts come from CRM'},
    why:'Follow-up depends on who remembers to send it. Contacts should get the right materials before and after every meeting.',
    act:['Book a meeting', 'Talk to Sales'], worked:['Sales follow-ups completed', 'Meetings booked', 'Opt-outs stay low'],
    content:['Existing approved content', 'Sales', 'Product marketing'], ch:['Email', 'Sales alert', 'Website', 'Only when they act', 'Monthly'],
    meCh:{st:'Partly, needs work', t:'Email ready; Sales alerts need set-up'},
    rules:['Priority over other journeys'], sales:['Sales leads throughout', 'Meeting held', 'Next step agreed', 'Not now'],
    meConsent:{st:'Partly, needs work', t:'CRM contacts; hold rule set by hand'}, meTrack:{st:'No, needs work', t:'Outcome not recorded in CRM yet'},
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft content versions', 'Sales', 'Compliance'],
    runWatch:['Sales', 'I&A'], runContent:['Product marketing'], runStop:['Audience team lead'], runOften:['Monthly'], signoff:['SRG audience team lead', 'Sales lead']}}
};

/* ---------- state: S.jx[jid].jb (v3), and options added in the session in S.jbAdd[fieldId] ---------- */
const jbBlank = f => f.kind === 'text' ? {t:'', ai:false} : f.kind === 'me' ? {st:'', t:'', ai:false} : f.kind ? {m:{}, ai:false} : {v:[], ai:false};
const jbSeed = (f, v) => { const a = jbBlank(f); if (v == null) return a; if (f.kind === 'text') a.t = v; else if (f.kind === 'me') Object.assign(a, v); else if (!f.kind) a.v = v.slice(); return a; };
function jbState(jid){
  const x = jx(jid); if (x.jb && x.jb.v === 3) return x.jb;
  const j = J(jid); const ex = !(S.custom || {})[jid]; const st = (ex && JB_START[JB_START[jid] ? jid : j.from]) || {f:{}};
  const old = x.jb;
  const acct = {Advisor:'Advisor audience team', Institutional:'Institutional audience team', SRG:'SRG audience team'}[audOfJ(jid)] || '';
  x.jb = {v:3, name: old ? old.name || '' : '', type: st.type || (old && old.type) || '', size: st.size || (old && old.size) || '', team: st.team || (old && old.team) || acct,
    date: old ? old.date || '' : '', status: old ? old.status || 'Draft' : 'Draft', done:{}, teams: old && old.teams || {},
    f: Object.fromEntries(Object.values(JB_F).map(f => [f.id, jbSeed(f, st.f[f.id])]))};
  if (old && !st.type) jbCarry(x.jb, old);
  return x.jb;
}
/* A brief a table wrote before Dec 11 on its own journey: answers carry over where the question is still asked */
function jbCarry(jb, old){
  const O = old.f || {}; const V = id => (O[id] && O[id].v) || []; const F = jb.f;
  const keep = (id, ...from) => { const f = JB_F[id]; const ok = jbBase(f); F[id].v = uniq(from.flatMap(V).filter(v => ok.includes(v) || jbAdded(id).includes(v))); };
  keep('aud', 'aud', 'people'); keep('in', 'in'); keep('out', 'out'); keep('act', 'act'); keep('worked', 'worked'); keep('learn', 'learn', 'test');
  keep('content', 'content'); keep('ch', 'ch', 'freq'); keep('rules', 'rules'); keep('sales', 'sales', 'back'); keep('approve', 'approve'); keep('aiHelp', 'aiHelp', 'aiApprove'); keep('signoff', 'signoff');
  F.why.t = [(O.problem || {}).t, V('why').join('; ')].filter(Boolean).join(' ');
  [['meAud', 'meAud'], ['meCh', 'meCh'], ['meConsent', 'meConsent'], ['meTrack', 'meTrack']].forEach(([n, o]) => { const v = V(o)[0] || ''; F[n].st = /^Yes/.test(v) ? 'Yes, ready' : /^Partly/.test(v) ? 'Partly, needs work' : /^No/.test(v) ? 'No, needs work' : ''; });
  const m = (O.run || {}).m || {}; [['runWatch', 'watch'], ['runContent', 'content'], ['runStop', 'stop'], ['runOften', 'often']].forEach(([n, k]) => { if (m[k]) F[n].v = [m[k]]; });
  if (O.msg && O.msg.m) F.msg.m = Object.assign({}, O.msg.m);
}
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
  if (f.kind) return Object.values(a.m || {}).some(v => String(v || '').trim());
  return (a.v || []).length > 0; }
/* On a Small journey the optional questions are hidden */
const jbHidden = (jb, f) => !!f.opt && jb.size === 'Small';
const jbShown = (jb, sec) => sec.fields.filter(f => !jbHidden(jb, f));
function jbSecCount(jb, sec){ const fs = jbShown(jb, sec).filter(f => !f.opt || jbAnswered(jb, f)); return {n: fs.length, a: fs.filter(f => jbAnswered(jb, f)).length}; }
/* Day 2: every Marketing Enablement answer of Partly or No, grouped by section */
function jbMustBeTrue(jid){
  const jb = jbState(jid);
  return JB_SECS.map(s => ({s, items: s.fields.filter(f => f.kind === 'me').map(f => { const a = jb.f[f.id] || jbBlank(f); return {f, v: JB_NOTREADY.test(a.st || '') ? [a.st + (a.t ? ': ' + a.t : '')] : []}; })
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
  if (f.kind === 'me') return `<div class="jb-st" role="radiogroup" aria-label="${esc(f.q)}">${JB_ME.map(o => `<button type="button" class="jb-stb jb-st-${o.c} ${a.st === o.v ? 'on' : ''}" role="radio" aria-checked="${a.st === o.v}" data-act="jbSt" data-f="${f.id}" data-v="${esc(o.v)}"><span class="jb-dot"></span>${esc(o.v)}</button>`).join('')}</div>
    <input class="in jb-stn" data-act-change="jbText" data-f="${f.id}" value="${esc(a.t || '')}" placeholder="A short note: what is ready, what needs work" aria-label="Note for: ${esc(f.q)}">`;
  if (f.kind === 'stages') { const x = jx(jid); return `<div class="jb-rows">${x.stages.map((g, i) => `<label class="jb-row"><span style="color:${g.c}">${i + 1}. ${esc(tc(g.t))}</span>
    <input class="in" data-act-change="jbRow" data-f="${f.id}" data-k="${g.id}" value="${esc((a.m || {})[g.id] || '')}" placeholder="The one thing they should take away" aria-label="Key message for stage ${i + 1}, ${esc(g.t)}"></label>`).join('')}</div>`; }
  if (f.kind === 'grid') return `<div class="jb-run">${JB_RUN.map(r => `<div class="jb-runp">${jbMs(jid, JB_F[r.id], jb.f[r.id] = jb.f[r.id] || jbBlank(JB_F[r.id]), r.l)}${r.illus ? '<div class="jb-runi">' + illus() + '</div>' : ''}</div>`).join('')}</div>`;
  return jbMs(jid, f, a);
}
function jbField(jid, jb, f){
  const a = jb.f[f.id] = jb.f[f.id] || jbBlank(f);
  return `<div class="jb-f ${f.kind === 'me' ? 'jb-me' : ''} ${f.kind && !['text', 'me'].includes(f.kind) ? 'jb-wide' : ''} ${f.opt ? 'jb-opt' : ''}">
    <div class="jb-fq"><span>${esc(f.q)}</span>${f.kind === 'me' ? `<span class="jb-mtag">${esc(f.me)}</span>` : ''}${f.illus ? illus() : ''}</div>
    ${jbInput(jid, jb, f, a)}
    ${f.legal ? `<div class="jb-note">${legalNote()}</div>` : ''}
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
    <div class="jb-h2">
      <div><div class="lbl">Journey type</div>
        <div class="jb-types" role="radiogroup" aria-label="Journey type">${JB_TYPES.map(t => `<button type="button" class="jb-type ${jb.type === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.type === t.v}" data-act="jbType" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div></div>
      <div><div class="lbl">Size</div>
        <div class="jb-types jb-sizes" role="radiogroup" aria-label="Journey size">${JB_SIZES.map(t => `<button type="button" class="jb-type ${jb.size === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.size === t.v}" data-act="jbSize" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div></div></div>
  </div>`;
}

function jbSection(j, x){
  const jb = jbState(j.id); const cur = Math.min(Math.max(+x.jbSec || 1, 1), 5); const sec = JB_SECS[cur - 1];
  editBase('jb');
  const tot = JB_SECS.map(s => jbSecCount(jb, s)); const answered = tot.reduce((n, c) => n + c.a, 0), all = tot.reduce((n, c) => n + c.n, 0);
  const hid = sec.fields.filter(f => jbHidden(jb, f)).length;
  return `<div class="jb">${jbHead(j, jb)}
    <div class="sx-sum"><span>${answered} of ${all} questions answered</span><span>${Object.keys(jb.done || {}).filter(k => jb.done[k]).length} of 5 sections saved</span></div>
    <div class="sx" role="tablist" style="grid-template-columns:repeat(5,1fr)"><div class="sx-line" style="left:10%;right:10%">${JB_SECS.slice(1).map((s, i) => `<i class="${jb.done[i + 1] && jb.done[i + 2] ? 'on' : ''}"></i>`).join('')}</div>
      ${JB_SECS.map((s, i) => { const c = tot[i]; const d = jb.done[s.n]; return `<button class="sx-step ${s.n === cur ? 'on' : ''} ${d ? 'done agreed' : ''}" role="tab" aria-selected="${s.n === cur}" data-act="jbSec" data-n="${s.n}">
        <span class="sx-dot">${d ? '✓' : s.n}</span><span class="sx-t">${esc(s.t)}</span><span class="sx-d">${c.a} of ${c.n} answered</span>${d ? '<span class="sx-st">Saved</span>' : ''}</button>`; }).join('')}</div>
    <div class="card ss-body">
      <div class="row between" style="align-items:flex-start;gap:16px;margin-bottom:6px"><div><div class="lbl" style="color:#0A63B0">Section ${sec.n} of 5</div><div class="h3" style="font-size:22px;margin-top:2px">${esc(sec.t)}</div>
        <div class="sub" style="margin-top:4px;font-size:14px">Pick every answer that applies, or choose Other to add your own.${hid ? ' The optional question is hidden for a small journey.' : ''}</div></div>
        ${typeof jbTeamsLink === 'function' ? jbTeamsLink(jb, sec.n) : ''}</div>
      <div class="jb-grid">${jbShown(jb, sec).map(f => jbField(j.id, jb, f)).join('')}</div>
      <div class="row between ss-foot"><span>${cur > 1 ? `<button class="btn ghost" data-act="jbSec" data-n="${cur - 1}">← ${esc(JB_SECS[cur - 2].t)}</button>` : ''}</span>
        <div class="row" style="gap:8px">${cancelBtn(true).replace('to this step', 'to the brief')}<button class="btn lg ${jb.done[cur] ? 'agree on' : ''}" data-act="jbSave">${jb.done[cur] ? '✓ Saved' : 'Save this section'}</button>
          ${cur < 5 ? `<button class="btn ghost lg" data-act="jbSec" data-n="${cur + 1}">Next: ${esc(JB_SECS[cur].t)} →</button>` : `<button class="btn ghost lg" data-act="ssDone">Go to the journey →</button>`}</div></div></div>
    <div class="small muted" style="margin-top:10px">Example answers are fictional and illustrative. Timings and rules are placeholders.</div></div>`;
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
ACT.jbSize = t => { const jb = jbCur(); jb.size = jb.size === t.dataset.v ? '' : t.dataset.v; jbRe(); };
ACT.jbText = t => { jbA(t.dataset.f).t = t.value; jbRe(); };
ACT.jbSt = t => { const a = jbA(t.dataset.f); a.st = a.st === t.dataset.v ? '' : t.dataset.v; jbRe(); };
ACT.jbRow = t => { const a = jbA(t.dataset.f); a.m = Object.assign({}, a.m || {}, {[t.dataset.k]: t.value}); jbRe(); };
ACT.jbTog = t => { const a = jbA(t.dataset.f); const v = t.dataset.v; a.v = a.v.includes(v) ? a.v.filter(y => y !== v) : a.v.concat(v); jbRe(); msKeep(t); };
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
ACT.jbSave = () => { const x = jxCur(); const jb = jbCur(); const n = Math.min(Math.max(+x.jbSec || 1, 1), 5); const sec = JB_SECS[n - 1];
  jb.done = jb.done || {}; jb.done[n] = jb.done[n] ? null : now();
  if (jb.done[n]) { record({screen:'Set it up', what: J(S.cur).name + ' · brief · ' + sec.t, choice: jbShown(jb, sec).map(f => f.q + ' ' + (jbVal(f, jb.f[f.id], S.cur) || 'not answered')).join(' · '), type:'Brief section'});
    editMark(); if (n < 5) { x.jbSec = n + 1; MS_OPEN = null; } toast('Section saved to What we decided'); }
  jbRe(); };

/* ---------- exports ---------- */
const jbHeadRows = (j, jb) => [['Journey name', jb.name || j.name], ['Journey type', jb.type], ['Size', jb.size], ['Accountable team', jb.team], ['Go-live date', jb.date], ['Status', jb.status]];
function jbVal(f, a, jid){
  a = a || jbBlank(f);
  if (f.kind === 'text') return (a.t || '').trim();
  if (f.kind === 'me') return a.st ? a.st + (a.t ? ' · ' + a.t.trim() : '') : '';
  if (f.kind === 'stages') { const x = jx(jid || S.cur); return x.stages.map((g, i) => ((a.m || {})[g.id] || '').trim() ? `${i + 1}. ${tc(g.t)}: ${a.m[g.id].trim()}` : '').filter(Boolean).join('; '); }
  if (f.kind === 'grid') { const jb = jbState(jid || S.cur); return JB_RUN.map(r => { const v = jbVal(JB_F[r.id], jb.f[r.id], jid); return v ? `${r.l}: ${v}` : ''; }).filter(Boolean).join(' · '); }
  return (a.v || []).map(v => v + (jbIsAdded(f, v) ? ' (added in session)' : '')).join('; ');
}
const jbFNote = f => [f.kind === 'me' ? f.me : '', f.legal ? LEGAL_NOTE : '', f.illus ? 'Illustrative' : ''].filter(Boolean).join(' · ');
function jbHtml(jid){
  const j = J(jid); const jb = jbState(jid);
  let b = `<h3>Joint brief</h3><table>${jbHeadRows(j, jb).map(([l, v]) => `<tr><td style="width:26%;background:#EEF2F7;font-weight:bold;color:#0B2E59">${esc(l)}</td><td>${esc(v || '')}</td></tr>`).join('')}</table>`;
  JB_SECS.forEach(s => { b += `<h4>${s.n}. ${esc(s.t)}${jb.done[s.n] ? ' (saved)' : ''}</h4><table><tr><th style="width:36%">Question</th><th>Answer</th><th style="width:12%">AI could pre-fill</th></tr>${jbShown(jb, s).map(f => { const a = jb.f[f.id] || jbBlank(f);
    return `<tr><td>${esc(f.q)}${jbFNote(f) ? `<br><i>${esc(jbFNote(f))}</i>` : ''}</td><td>${esc(jbVal(f, a, jid)) || '<i>Not answered</i>'}</td><td>${a.ai ? 'Yes' : ''}</td></tr>`; }).join('')}</table>`; });
  return b;
}
function jbMd(jid){
  const j = J(jid); const jb = jbState(jid); const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let m = `### Joint brief (${jb.status || 'Draft'})\n\n` + jbHeadRows(j, jb).map(([l, v]) => `- ${l}: ${v || ''}`).join('\n') + '\n\n';
  JB_SECS.forEach(s => { m += `#### ${s.n}. ${s.t}\n\n| Question | Answer | AI could pre-fill |\n|---|---|---|\n` + jbShown(jb, s).map(f => { const a = jb.f[f.id] || jbBlank(f); return `| ${c(f.q)}${jbFNote(f) ? ' (' + c(jbFNote(f)) + ')' : ''} | ${c(jbVal(f, a, jid)) || '_Not answered_'} | ${a.ai ? 'Yes' : ''} |`; }).join('\n') + '\n\n'; });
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
  return [['Accountable team', jb.team], ['Journey type', jb.type], ['Size', jb.size], ['Go-live', jb.date], ['Brief status', jb.status],
    ['Who it is for', v('aud')], ['Entry point', v('in')], ['Exit point', v('out')], ['Why, and the problem it solves', v('why')],
    ['What we want people to do', v('act')], ['How we will know it is working', v('worked')], ['Content', v('content')], ['Channels and how often', v('ch')],
    ['Rules', v('rules')], ['Sales', v('sales')], ['Approvals', v('approve')], ['AI help and who checks', v('aiHelp')], ['Runs it after launch', v('run')], ['Signs off', v('signoff')]].filter(a => a[1]);
}
