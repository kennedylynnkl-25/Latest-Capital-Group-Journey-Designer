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
const JB_READY = ['Yes, ready', 'Partly, needs work'];
const JB_NOTREADY = /^(Partly|No|Not sure)/;

/* by: who answers it (editable). byNote: the spec's own wording, shown under the picker. me: a Marketing Enablement question. */
const JB_SECS = [
  {n:1, t:'Goals and success', fields:[
    {id:'why', q:'Why are we building this journey now?', by:['Audience team', 'Content teams'], byNote:'Audience team, with Content teams',
     opts:['New audience or segment', 'Product or strategy launch', 'Event or webinar', 'Gap in current results', 'Sales request', 'Replacing an existing campaign']},
    {id:'act', q:'What do we want people to do?', by:['Audience team'],
     opts:['Register for an event', 'Read or download content', 'Create a login or sign up', 'Book a meeting', 'Talk to Sales', 'Request research or a DDQ', 'Subscribe to updates']},
    {id:'worked', q:'How will we know it worked?', by:['Audience team', 'I&A'], byNote:'Audience team, with I&A',
     opts:['People reach the goal', 'Unknown visitors become known', 'Meetings booked', 'Sales follow-ups completed', 'Engagement (opens, clicks, time on page)', 'Event attendance', 'Flows or pipeline influenced', 'Opt-outs stay low']}]},
  {n:2, t:'Audience and triggers', fields:[
    {id:'aud', q:'Who is this journey for?', by:['Audience team', 'I&A'], byNote:'Audience team, with I&A',
     opts:{'Advisor (intermediary)':['RIA', 'Wirehouse', 'IBD / regional BD', 'Retirement plan advisor (RPA)', 'Home office / gatekeeper'],
       'Institutional':['Corporate pension (DB)', 'Public pension', 'DC plan sponsor', 'Endowments and foundations', 'Insurers', 'Sovereign wealth / official institutions', 'Investment consultants and OCIOs']}},
    {id:'people', q:'Which people within those audiences?', by:['Audience team'],
     opts:['Advisor or lead advisor', 'Team members and associates', 'Decision maker for the practice or firm', 'CIO or investment staff', 'Consultant or OCIO contact', 'Plan sponsor or committee member']},
    {id:'known', q:'Do we know them yet?', by:['Audience team'], opts:['Known visitor', 'Unknown visitor']},
    {id:'in', q:'What puts someone into the journey?', by:['Audience team'],
     opts:['Visits key web pages', 'Downloads content', 'Registers for an event', 'Attends or misses an event', 'Opens or clicks an email', 'Clicks a paid ad', 'Sales logs a meeting or request', 'Becomes a client']},
    {id:'out', q:'What takes someone out?', by:['Audience team'], opts:['Reaches the goal', 'Sales takes over', 'Stops responding', 'Opts out', 'Enters a higher-priority journey']},
    {id:'also', q:'What other journeys could they be in at the same time?', by:['Audience team', 'Marketing Operations'], byNote:'Audience team, flagged by Marketing Operations',
     opts:['None known', 'Onboarding', 'Event', 'Product launch', 'Servicing']},
    {id:'meAud', me:true, q:'Can we recognize these people and build this audience today?', by:['Marketing Enablement'],
     opts:['Yes, ready', 'Partly, needs work', 'No, needs new data', 'Not sure yet']}]},
  {n:3, t:'Content and channels', fields:[
    {id:'content', q:'What content does this journey need?', by:['Content teams'],
     opts:['Existing approved content', 'Content that needs updating', 'New content', 'Insights and research', 'Product and fund information', 'Practice management', 'Event materials']},
    {id:'supply', q:'Who supplies the content?', by:['Content teams'], opts:['Content teams', 'Product marketing', 'Audience team', 'Sales']},
    {id:'vary', q:'Does the content change for different people?', by:['Content teams'], opts:['Same for everyone', 'By audience', 'By role', 'By firm type', 'By where they are in the journey']},
    {id:'ch', q:'Which channels should we use?', by:['Audience team'], opts:['Email', 'Website', 'Paid media', 'Social', 'Events and webinars', 'Sales alert', 'Direct mail']},
    {id:'freq', q:'How often should people hear from us?', by:['Audience team'], opts:['Only when they act', 'Up to once a week', 'Every two weeks', 'Monthly']},
    {id:'meCh', me:true, q:'Are these channels ready to use, and can the decision points be built?', by:['Marketing Enablement'],
     opts:['Yes, ready', 'Partly, needs work', 'No, new capability needed', 'Not sure yet']}]},
  {n:4, t:'Rules and partners', fields:[
    {id:'rules', q:'Which rules apply to this journey?', by:['Audience team', 'Marketing Operations'], byNote:'Audience team; Marketing Operations for global rules',
     opts:['Contact limits', 'Priority over other journeys', 'Who should never get it', 'Quiet periods', 'Regional rules', 'Pause when content is on hold']},
    {id:'sales', q:'When should Sales step in?', by:['Audience team', 'Sales'], byNote:'Audience team, with Sales',
     opts:['Meeting booked', 'High engagement', 'Asks to talk', 'Key firm or account', "Sales doesn't step in"]},
    {id:'back', q:'What should come back from Sales?', by:['Sales'], opts:['Followed up', 'Meeting held', 'Won', 'Lost', 'Not a fit']},
    {id:'meConsent', me:true, q:'Do we have consent, and will the rules apply automatically?', by:['Marketing Enablement'],
     opts:['Yes, ready', 'Partly, needs work', 'No, needs work before launch', 'Not sure yet'], note:'Consent points: confirm with CG Legal/Compliance.'},
    {id:'meTrack', me:true, q:'Can we track the success measures from section 1?', by:['Marketing Enablement', 'I&A'], byNote:'Marketing Enablement, with I&A',
     opts:['Yes, ready', 'Partly, needs work', 'No, needs new tracking', 'Not sure yet']}]},
  {n:5, t:'Approvals and AI', fields:[
    {id:'approve', q:'What approvals does this journey need?', by:['Marketing Operations'], byNote:'Marketing Operations, gathering from Compliance (to confirm)',
     opts:['Compliance review of content', 'Required disclosures', 'Legal review', 'Audience team lead sign-off', 'Marketing leadership sign-off'], note:'Confirm with CG Legal/Compliance.'},
    {id:'aiHelp', q:'Where could AI help?', by:['Audience team'],
     opts:['Draft content versions', 'Suggest audiences', 'Pre-fill the brief', 'Spot where people drop off', 'Suggest the next best content', 'Tag content']},
    {id:'aiApprove', q:'Who approves what AI produces?', by:['Audience team'], opts:['Audience team', 'Content teams', 'Compliance', 'Marketing Operations']},
    {id:'signoff', q:'Who signs off on the brief?', by:['Audience team'], opts:['Audience team lead', 'Content lead', 'Sales lead', 'Marketing Operations']}]}
];
const JB_FIELDS = JB_SECS.flatMap(s => s.fields.map(f => Object.assign({sec: s.n}, f)));
const JB_F = Object.fromEntries(JB_FIELDS.map(f => [f.id, f]));
const jbBase = f => Array.isArray(f.opts) ? f.opts : Object.values(f.opts).flat();

/* Generic starting answers for the three example journeys. Marketing Enablement questions start blank: the room answers them. */
const JB_START = {
  u2k:{type:'Nurture', f:{why:['New audience or segment', 'Gap in current results'], act:['Create a login or sign up', 'Subscribe to updates'],
    worked:['Unknown visitors become known', 'Engagement (opens, clicks, time on page)', 'Sales follow-ups completed'],
    aud:['RIA', 'Wirehouse', 'IBD / regional BD'], people:['Advisor or lead advisor', 'Team members and associates'], known:['Known visitor', 'Unknown visitor'],
    in:['Visits key web pages', 'Downloads content', 'Clicks a paid ad'], out:['Reaches the goal', 'Sales takes over', 'Stops responding', 'Opts out'], also:['None known'],
    content:['Insights and research', 'Existing approved content'], supply:['Content teams'], vary:['By audience'], ch:['Email', 'Website', 'Paid media', 'Sales alert'], freq:['Up to once a week'],
    rules:['Contact limits', 'Priority over other journeys'], sales:['High engagement', 'Asks to talk'], back:['Followed up', 'Meeting held'],
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft content versions', 'Suggest audiences'], aiApprove:['Audience team', 'Compliance'], signoff:['Audience team lead']}},
  event:{type:'Transactional', f:{why:['Event or webinar'], act:['Register for an event', 'Book a meeting'], worked:['Event attendance', 'Meetings booked'],
    aud:['Corporate pension (DB)', 'DC plan sponsor', 'Endowments and foundations', 'Investment consultants and OCIOs'], people:['CIO or investment staff', 'Consultant or OCIO contact', 'Plan sponsor or committee member'], known:['Known visitor'],
    in:['Registers for an event', 'Attends or misses an event'], out:['Reaches the goal', 'Sales takes over', 'Opts out'], also:['None known'],
    content:['Event materials', 'Insights and research'], supply:['Content teams'], vary:['By where they are in the journey'], ch:['Email', 'Events and webinars', 'Sales alert'], freq:['Every two weeks'],
    rules:['Contact limits', 'Who should never get it'], sales:['Key firm or account', 'Meeting booked'], back:['Followed up', 'Meeting held'],
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Draft content versions', 'Spot where people drop off'], aiApprove:['Audience team', 'Compliance'], signoff:['Audience team lead']}},
  sales:{type:'Nurture', f:{why:['Sales request'], act:['Book a meeting', 'Read or download content'], worked:['Sales follow-ups completed', 'Meetings booked', 'Flows or pipeline influenced'],
    aud:['Wirehouse', 'IBD / regional BD', 'Home office / gatekeeper'], people:['Advisor or lead advisor', 'Decision maker for the practice or firm'], known:['Known visitor'],
    in:['Sales logs a meeting or request'], out:['Reaches the goal', 'Stops responding', 'Opts out'], also:['None known'],
    content:['Existing approved content', 'Product and fund information'], supply:['Content teams', 'Sales'], vary:['By role'], ch:['Email', 'Sales alert'], freq:['Only when they act'],
    rules:['Contact limits', 'Priority over other journeys'], sales:['Asks to talk', 'Meeting booked'], back:['Followed up', 'Won', 'Lost'],
    approve:['Compliance review of content', 'Required disclosures'], aiHelp:['Suggest the next best content', 'Draft content versions'], aiApprove:['Audience team', 'Compliance'], signoff:['Audience team lead']}}
};

/* ---------- state: S.jx[jid].jb, and options added in the session in S.jbAdd[fieldId] ---------- */
function jbState(jid){
  const x = jx(jid); if (x.jb && x.jb.v === 1) return x.jb;
  const j = J(jid); const st = JB_START[JSPEC[jid] ? jid : j.from] || {f:{}};
  const acct = {Advisor:'Advisor audience team', Institutional:'Institutional audience team', SRG:'SRG audience team'}[audOfJ(jid)] || '';
  x.jb = {v:1, name:'', type: st.type || '', team: acct, date:'', status:'Draft', done:{},
    f: Object.fromEntries(JB_FIELDS.map(f => [f.id, {v: (st.f[f.id] || []).slice(), by: f.by.slice(), ai:false}]))};
  return x.jb;
}
const jbAdded = fid => ((S.jbAdd || {})[fid] || []);
const jbOpts = f => uniq([...jbBase(f), ...jbAdded(f.id)]);
const jbIsAdded = (f, v) => !jbBase(f).includes(v);
/* A journey's display name: the name typed in the brief, if any */
function jbNames(){
  Object.keys(JOURNEYS).forEach(id => { const J0 = JOURNEYS[id]; if (J0.name0 == null) J0.name0 = J0.name; const x = (S.jx || {})[id]; const n = x && x.jb && x.jb.name; J0.name = n && n.trim() ? n.trim() : J0.name0; });
}
function jbAnswered(jb, f){ return (jb.f[f.id] || {v:[]}).v.length > 0; }
function jbSecCount(jb, sec){ const fs = sec.fields; return {n: fs.length, a: fs.filter(f => jbAnswered(jb, f)).length}; }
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

function jbField(jid, jb, f){
  const a = jb.f[f.id] = jb.f[f.id] || {v:[], by: f.by.slice(), ai:false};
  const sameBy = JSON.stringify([...a.by].sort()) === JSON.stringify([...f.by].sort());
  return `<div class="jb-f ${f.me ? 'jb-me' : ''}">
    <div class="jb-fq"><span>${esc(f.q)}</span>${f.me ? '<span class="jb-mtag">Marketing Enablement</span>' : ''}</div>
    ${jbMs(jid, f, a)}
    ${f.note ? `<div class="jb-note">${ic('shield', 12)} ${esc(f.note)}</div>` : ''}
    <div class="jb-fb"><div class="jb-by"><span class="jb-byl">Answered by</span>${JB_TEAMS.map(t => `<span class="chip xs round ${a.by.includes(t) ? 'on' : ''}" data-act="jbBy" data-f="${f.id}" data-v="${esc(t)}" role="checkbox" aria-checked="${a.by.includes(t)}" tabindex="0">${esc(t)}</span>`).join('')}
        ${sameBy && f.byNote ? `<span class="jb-byn">${esc(f.byNote)}</span>` : ''}</div>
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
    <div class="lbl" style="margin-top:14px">Journey type</div>
    <div class="jb-types" role="radiogroup" aria-label="Journey type">${JB_TYPES.map(t => `<button type="button" class="jb-type ${jb.type === t.v ? 'on' : ''}" role="radio" aria-checked="${jb.type === t.v}" data-act="jbType" data-v="${esc(t.v)}"><span class="jb-rad"></span><span><b>${esc(t.v)}</b><span>${esc(t.d)}</span></span></button>`).join('')}</div>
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
        <div class="sub" style="margin-top:4px;font-size:14px">Pick every answer that applies. Choose Other to add your own.</div></div></div>
      <div class="jb-grid">${sec.fields.map(f => jbField(j.id, jb, f)).join('')}</div>
      <div class="row between ss-foot"><span>${cur > 1 ? `<button class="btn ghost" data-act="jbSec" data-n="${cur - 1}">← ${esc(JB_SECS[cur - 2].t)}</button>` : ''}</span>
        <div class="row" style="gap:8px">${cancelBtn(true).replace('to this step', 'to the brief')}<button class="btn lg ${jb.done[cur] ? 'agree on' : ''}" data-act="jbSave">${jb.done[cur] ? '✓ Saved' : 'Save this section'}</button>
          ${cur < 5 ? `<button class="btn ghost lg" data-act="jbSec" data-n="${cur + 1}">Next: ${esc(JB_SECS[cur].t)} →</button>` : `<button class="btn ghost lg" data-act="ssDone">Go to the journey →</button>`}</div></div></div>
    <div class="small muted" style="margin-top:10px">Alpha proposal for the Dec 14 onsite. Questions, options and who answers them are to be tested in the room, not agreed with CG.</div></div>`;
}

/* ---------- actions ---------- */
const jbRe = () => { save(); refresh('setupboard'); };
const jbCur = () => jbState(S.cur);
const jbA = fid => { const jb = jbCur(); const f = JB_F[fid]; return jb.f[fid] = jb.f[fid] || {v:[], by: f.by.slice(), ai:false}; };
ACT.jbSec = t => { jxCur().jbSec = +t.dataset.n; MS_OPEN = null; JB_OTHER = null; save(); refresh('setupboard'); };
ACT.jbType = t => { const jb = jbCur(); jb.type = jb.type === t.dataset.v ? '' : t.dataset.v; jbRe(); };
ACT.jbH = t => { const jb = jbCur(); const f = t.dataset.f; jb[f] = t.value;
  if (f === 'name') { const c = (S.custom || {})[S.cur]; if (c && t.value.trim()) c.name = t.value.trim(); jbNames(); save(); rerender(); return; }
  jbRe(); };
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
  if (jb.done[n]) { record({screen:'Set it up', what: J(S.cur).name + ' · brief · ' + sec.t, choice: sec.fields.map(f => f.q + ' ' + ((jb.f[f.id] || {v:[]}).v.join(', ') || 'not answered')).join(' · '), type:'Brief section'});
    editMark(); if (n < 5) { x.jbSec = n + 1; MS_OPEN = null; } toast('Section saved to What we decided'); }
  jbRe(); };

/* ---------- exports ---------- */
const jbHeadRows = (j, jb) => [['Journey name', jb.name || j.name], ['Journey type', jb.type], ['Accountable team', jb.team], ['Go-live date', jb.date], ['Status', jb.status]];
const jbVal = (f, a) => a.v.map(v => v + (jbIsAdded(f, v) ? ' (added in session)' : '')).join('; ');
function jbHtml(jid){
  const j = J(jid); const jb = jbState(jid);
  let b = `<h3>Joint brief</h3><table>${jbHeadRows(j, jb).map(([l, v]) => `<tr><td style="width:26%;background:#EEF2F7;font-weight:bold;color:#0B2E59">${esc(l)}</td><td>${esc(v || '')}</td></tr>`).join('')}</table>`;
  JB_SECS.forEach(s => { b += `<h4>${s.n}. ${esc(s.t)}${jb.done[s.n] ? ' (saved)' : ''}</h4><table><tr><th style="width:34%">Question</th><th>Answer</th><th style="width:20%">Answered by</th><th style="width:10%">AI could pre-fill</th></tr>${s.fields.map(f => { const a = jb.f[f.id] || {v:[], by:[], ai:false};
    return `<tr><td>${esc(f.q)}</td><td>${esc(jbVal(f, a)) || '<i>Not answered</i>'}</td><td>${esc(a.by.join(', '))}</td><td>${a.ai ? 'Yes' : ''}</td></tr>`; }).join('')}</table>`; });
  return b;
}
function jbMd(jid){
  const j = J(jid); const jb = jbState(jid); const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let m = `### Joint brief (${jb.status || 'Draft'})\n\n` + jbHeadRows(j, jb).map(([l, v]) => `- ${l}: ${v || ''}`).join('\n') + '\n\n';
  JB_SECS.forEach(s => { m += `#### ${s.n}. ${s.t}\n\n| Question | Answer | Answered by | AI could pre-fill |\n|---|---|---|---|\n` + s.fields.map(f => { const a = jb.f[f.id] || {v:[], by:[], ai:false}; return `| ${c(f.q)} | ${c(jbVal(f, a)) || '_Not answered_'} | ${c(a.by.join(', '))} | ${a.ai ? 'Yes' : ''} |`; }).join('\n') + '\n\n'; });
  return m;
}
/* Options people added in the session, across all fields */
const jbAddedAll = () => JB_FIELDS.map(f => ({f, v: jbAdded(f.id).filter(v => !jbBase(f).includes(v))})).filter(r => r.v.length);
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
  const jb = jbState(jid); const v = id => ((jb.f[id] || {}).v || []).join(', ');
  return [['Accountable team', jb.team], ['Journey type', jb.type], ['Go-live', jb.date], ['Brief status', jb.status], ['Why now', v('why')], ['What we want people to do', v('act')], ['How we will know it worked', v('worked')],
    ['Who it is for', v('aud')], ['People', v('people')], ['Known or unknown', v('known')], ['Starts when', v('in')], ['Leaves when', v('out')],
    ['Content', v('content')], ['Channels', v('ch')], ['How often', v('freq')], ['Rules', v('rules')], ['Sales steps in', v('sales')], ['Approvals', v('approve')]].filter(a => a[1]);
}
