/* MAP Journey Designer · technology, data and AI indicators on each stage (Dec 10, restored from the Dec 8 build).
   Each stage of The Journey shows three compact flags: Technology, Data and AI. Clicking one opens its detail in the
   right-hand panel (x.sel = 'ind:<stage id>:<tech|data|ai>').
   - Technology: every team doing the work on a step has a tool list (s.tools[team]), picked from a multi-select
     dropdown that ends with Other (options added in the session live in S.jbAdd.tool). Tools roll up per stage.
   - Data: ArchLayer, ARCH_STATUS and ARCH_NOTES from the Dec 8 build, with the stage-to-layer mapping and the
     plain-language notes in docs/data-indicators.md. Cross-cutting notes show on every stage.
   - AI: aiForActivity() and AI_PROPOSAL from the Dec 8 build: what AI can do, who checks it, and the guardrail.
   Pre-filled stages (stages 1 to 5 of the three example journeys) start filled in. Stages a team adds, and the stages of
   a journey a team creates, start empty and editable. */
'use strict';

/* ---------- Technology ---------- */
const TOOL_LIST = ['AEP', 'AJO', 'CJA', 'AEM', 'Workfront', 'Salesforce', 'SFMC', 'Paid social', 'Event platform', 'Email', 'Manual / offline'];
const toolAdded = () => ((S.jbAdd || {}).tool || []).filter(v => !TOOL_LIST.includes(v));
const toolOpts = () => uniq([...TOOL_LIST, ...toolAdded()]);
/* Starting picks for the example journeys' steps: the tool each team most likely works in, plus the channel tools for the team that builds the journey. */
const TEAM_TOOL = {'Audience team':['AJO'], 'Content teams':['AEM', 'Workfront'], 'Marketing Operations':['AJO'], 'TMT / MarTech':['AEP'], 'Marketing Enablement':['AEP'],
  'I&A':['CJA'], 'Sales':['Salesforce'], 'Compliance & Legal':['Workfront'], 'EDO':['AEP'], 'Marketing leadership':['Manual / offline'], 'AI agents':[]};
function chanTools(ch){ const c = (ch || '').toLowerCase(); const o = [];
  if (/paid|social|search|retarget/.test(c)) o.push('Paid social'); if (/event|webinar|summit|conference/.test(c)) o.push('Event platform'); if (/email/.test(c)) o.push('Email');
  if (/crm|sales alert|phone|meeting/.test(c)) o.push('Salesforce'); return o; }
const isPrefilledJourney = jid => !!JSPEC[jid];
function stepTools(s, team, jid){
  if (s.tools && s.tools[team]) return s.tools[team];
  if (s.added || !isPrefilledJourney(jid || S.cur)) return [];
  const base = (TEAM_TOOL[team] || []).slice();
  const builder = (s.does || []).find(t => t === 'Marketing Operations' || t === 'TMT / MarTech');
  return uniq(team === builder ? [...base, ...chanTools(s.ch)] : team === 'Sales' ? base : base);
}
function stageTools(x, g, jid){
  const m = {};
  const add = (tool, who) => { (m[tool] = m[tool] || []).push(who); };
  x.steps.filter(s => s.st === g.id).forEach(s => (s.does || []).forEach(t => stepTools(s, t, jid).forEach(tool => add(tool, (stepNum(x, s) + ' ' + (s.t || 'New step')) + ' · ' + t))));
  (g.tools || []).forEach(tool => add(tool, 'Whole stage'));
  return m;   // tool -> where it is used
}

/* ---------- Data: from the Dec 8 build (src/lib/map/data.ts), notes in plain language ---------- */
const ARCH_LAYERS = ['Signal / trigger', 'Identity & profile', 'Consent & preferences', 'Audience & decisions', 'Content & activation', 'Sales return', 'Measurement', 'Cross-cutting'];   // ArchLayer
const ARCH_STATUS = {
  proposed:{label:'Proposed', hint:'Alpha view, not a CG decision'},
  planned:{label:'Planned', hint:'Not live yet'},
  constraint:{label:'Current gap', hint:'Reported in discovery, not yet checked with CG'},
  open:{label:'Open', hint:'Still to agree'}};
const archNote = (layer, status, text) => ({layer, status, text});
const ARCH_NOTES = [
  archNote('Content & activation', 'planned', 'AEP is planned, not live yet. Timing is to be confirmed with CG.'),
  archNote('Identity & profile', 'proposed', 'Party ID is the proposed identity anchor. Some audiences and websites still use older system IDs, and some current processes rely on workaround IDs. These carry over into the new platform so nothing breaks at switch-over.'),
  archNote('Identity & profile', 'proposed', 'When an unknown visitor becomes known (for example, by filling in a form for gated content), their recent anonymous activity can be joined to their profile.'),
  archNote('Identity & profile', 'open', "Who owns identity, matching rules and the move from today's setup is still to agree."),
  archNote('Consent & preferences', 'planned', 'Consent is foundational. A central consent tool is in progress. Consent and subscription preferences are kept separate.'),
  archNote('Consent & preferences', 'open', "Until the central consent tool is ready, a light interim approach (for example, global opt-outs) is being discussed. The link between each person's consent and their existing identity must be kept during the move."),
  archNote('Audience & decisions', 'proposed', 'Journey-level decisions run in the journey tool. Firm-wide decisions sit with a central decisioning capability. How the two work together, and who settles conflicts, is still to agree.'),
  archNote('Audience & decisions', 'open', 'Who owns segments and journey rules, and how conflicts are handled, is still open.'),
  archNote('Signal / trigger', 'constraint', 'Discovery found no shared list of triggers and no single contact policy yet. To check with CG.'),
  archNote('Sales return', 'open', 'What Sales sends back, who owns it and how it connects to the journey are still to agree.'),
  archNote('Measurement', 'planned', "Retention: 30 days of anonymous activity for journeys, and 13 months of web activity for reporting. History can be brought across so profiles and reports don't start from zero."),
  archNote('Measurement', 'constraint', "Discovery found that journey data doesn't yet reach reporting, that metrics are defined differently across teams, and that readouts lag. To check with CG."),
  archNote('Measurement', 'proposed', "Agree a minimum signal from Sales and one shared set of journey metrics. Marketers use the analytics tool for quick self-serve views; long-term reporting stays in the firm's data platform. Exact fields and owners are still open."),
  archNote('Cross-cutting', 'constraint', 'During the move to new tools, two email systems may both send. Shared contact limits and suppression across them are not in place yet.'),
  archNote('Cross-cutting', 'proposed', "Buy standard platform capabilities and build distinctive decision logic and AI on top. CRM and master data stay the systems of record, and AEP doesn't replace them or the consent record. This is a recommendation, not a CG decision."),
  archNote('Cross-cutting', 'proposed', "The target design connects content, approval, delivery and measurement. It's a direction, not live connections.")];
/* Stage-to-layer mapping, by the five activation stages (stage ids 1 to 5) */
const STAGE_LAYERS = {
  u2k:{1:['Identity & profile', 'Signal / trigger', 'Measurement'], 2:['Content & activation'], 3:['Consent & preferences', 'Audience & decisions', 'Content & activation'], 4:['Sales return', 'Identity & profile'], 5:['Measurement', 'Sales return']},
  event:{1:['Signal / trigger', 'Content & activation'], 2:['Consent & preferences', 'Content & activation'], 3:['Identity & profile', 'Signal / trigger', 'Measurement'], 4:['Audience & decisions', 'Consent & preferences', 'Content & activation'], 5:['Measurement', 'Sales return']},
  sales:{1:['Signal / trigger', 'Sales return'], 2:['Identity & profile', 'Consent & preferences'], 3:['Audience & decisions'], 4:['Sales return', 'Identity & profile'], 5:['Measurement', 'Sales return']}};
const prefilled = (jid, g) => !!(STAGE_LAYERS[jid] && !g.added && STAGE_LAYERS[jid][g.id]);
const stageLayers = (jid, g) => g.layers || (prefilled(jid, g) ? STAGE_LAYERS[jid][g.id].slice() : []);
const layerStatuses = layer => uniq(ARCH_NOTES.filter(n => n.layer === layer).map(n => n.status));
/* A stage's notes: those whose layer is one of the stage's layers, plus the cross-cutting notes on every stage */
const stageNotes = (jid, g) => { const L = stageLayers(jid, g); return ARCH_NOTES.filter(n => L.includes(n.layer) || n.layer === 'Cross-cutting'); };
const statusBadge = st => `<span class="ind-st ind-${st}" title="${esc(ARCH_STATUS[st].hint)}">${esc(ARCH_STATUS[st].label)}</span>`;

/* ---------- AI: from the Dec 8 build ---------- */
const AI_PROPOSAL = 'AI can summarize the inputs, draft an output and flag missing information for the team to check. People verify accuracy and choose the next action; AI does not send, publish, approve content or determine consent or suitability.';
const AI_GUARDRAIL = 'Use supplied evidence only; protect client data and verify accuracy. People decide, with independent Compliance & Legal approval for changed content. No automatic sending, publishing, permission or suitability decisions.';
function aiForActivity(s){
  return {task: s.ai || 'AI can prepare a working draft for the activity.', input: s.sin || '', output: s.out ? 'Working draft supporting: ' + s.out : '',
    human: s.dec && s.dec !== DECIDES_OPEN ? s.dec : 'Team to agree', control: AI_GUARDRAIL};
}
const stageAiSteps = (x, g) => x.steps.filter(s => s.st === g.id && s.ai && !/^none/i.test(s.ai));
const stageAi = g => g.ai || {can:'', who:''};

/* ---------- the flags on each stage ---------- */
function indCounts(jid, x, g){ return {tech: Object.keys(stageTools(x, g, jid)).length, data: stageLayers(jid, g).length, ai: stageAiSteps(x, g).length + (stageAi(g).can ? 1 : 0)}; }
function indFlags(jid, x, g){
  const c = indCounts(jid, x, g); const on = k => x.sel === 'ind:' + g.id + ':' + k;
  const f = (k, label, icon, n) => `<button class="ind-flag ${n ? '' : 'empty'} ${on(k) ? 'on' : ''}" data-act="jxSel" data-k="ind:${g.id}:${k}" title="${esc(label)} for this stage${n ? '' : ': empty, click to add'}" aria-label="${esc(label)}: ${n || 'none'}"><span>${label === 'Technology' ? 'Tech' : label}</span><b>${n || '+'}</b></button>`;
  return `<div class="ind-flags">${f('tech', 'Technology', '⚙', c.tech)}${f('data', 'Data', '▤', c.data)}${f('ai', 'AI', '✦', c.ai)}</div>`;
}

/* ---------- the detail panel ---------- */
let IND_OTHER = null;
function toolMs(id, on, attrs, lab){
  const open = MS_OPEN === id; const q = open ? MS_Q.toLowerCase() : ''; const all = uniq([...toolOpts(), ...on]);
  const tag = v => TOOL_LIST.includes(v) ? '' : ' <span class="jb-new" title="Added in this session">added in session</span>';
  return `<div class="ms ind-ms ${open ? 'open' : ''}" data-ms="${esc(id)}">${lab ? `<span class="lbl">${esc(lab)}</span>` : ''}
    <button type="button" class="ms-btn" data-act="msTog" data-ms="${esc(id)}" aria-haspopup="true" aria-expanded="${open}" aria-label="Tools${lab ? ': ' + esc(lab) : ''}">
      ${on.length ? `<span class="ms-toks">${on.map(v => `<span class="ms-tok ${TOOL_LIST.includes(v) ? '' : 'jb-tnew'}">${esc(v)}</span>`).join('')}</span>` : '<span class="ms-ph">Pick the tools</span>'}
      <span class="ms-car" aria-hidden="true">▾</span></button>
    ${open ? `<div class="ms-pop" role="group" aria-label="Tools">
      ${all.length > 8 ? `<input class="in ms-q" type="search" placeholder="Filter the list" value="${esc(MS_Q)}" data-ms-q aria-label="Filter the tools">` : ''}
      <div class="ms-list">${all.map(v => `<label class="ms-opt" ${q && !v.toLowerCase().includes(q) ? 'hidden' : ''}><input type="checkbox" ${on.includes(v) ? 'checked' : ''} data-act-change="indTool" ${attrs} data-v="${esc(v)}"><span>${esc(v)}${tag(v)}</span></label>`).join('')}
        <div class="jb-other">${IND_OTHER === id ? `<div class="row" style="gap:6px"><input class="in jb-oin" data-ind-other="${esc(id)}" ${attrs} placeholder="Type the tool, then Add" aria-label="Your own tool"><button type="button" class="btn sm" data-act="indOtherAdd" data-ms="${esc(id)}" ${attrs}>Add</button></div>
          <div class="small muted" style="margin-top:4px">It is added to the tool list for the rest of the session and selected.</div>`
          : `<button type="button" class="ms-opt jb-otherb" data-act="indOther" data-ms="${esc(id)}">+ Other…</button>`}</div></div>
      <div class="ms-foot"><span class="small muted">${on.length} picked</span><button type="button" class="btn sm" data-act="msTog" data-ms="${esc(id)}">Done</button></div></div>` : ''}</div>`;
}
function indPanel(x, sel){
  const [, sid, kind] = sel.split(':'); const g = stageOf(x, +sid); if (!g) return '';
  const jid = S.cur; const i = x.stages.indexOf(g); const steps = x.steps.filter(s => s.st === g.id); const pre = prefilled(jid, g);
  const tabs = [['tech', 'Technology'], ['data', 'Data'], ['ai', 'AI']].map(([k, l]) => `<button class="ind-tab ${k === kind ? 'on' : ''}" data-act="jxSel" data-k="ind:${g.id}:${k}">${l}</button>`).join('');
  let body = '';
  if (kind === 'tech') {
    const roll = stageTools(x, g, jid);
    body = `<div class="lbl">Tools in this stage</div>
      <div class="ind-chips">${Object.keys(roll).length ? Object.entries(roll).map(([t, w]) => `<span class="ind-chip" title="${esc(w.join('\n'))}">${esc(t)}<i>${w.length}</i></span>`).join('') : '<span class="muted small">None yet. Pick the tools each team uses below.</span>'}</div>
      <div class="lbl" style="margin-top:16px">By step and team</div>
      ${steps.length ? steps.map(s => `<div class="ind-step"><div class="ind-sh">${esc(stepNum(x, s))} ${esc(s.t || 'New step')}</div>
        ${(s.does || []).length ? s.does.map(t => `<div class="ind-team"><span>${esc(t)}</span>${toolMs('tl-' + s.key + '-' + t, stepTools(s, t, jid), `data-k="${esc(s.key)}" data-team="${esc(t)}"`)}</div>`).join('')
          : '<div class="small muted">No team does the work yet. Pick one in the step to add its tools.</div>'}</div>`).join('')
        : '<div class="small muted">No steps in this stage yet.</div>'}
      ${toolMs('tl-stage-' + g.id, g.tools || [], `data-stage="${g.id}"`, 'Other tools for the whole stage')}`;
  } else if (kind === 'data') {
    const L = stageLayers(jid, g); const notes = stageNotes(jid, g);
    body = `<div class="lbl">Data layers this stage depends on</div>
      <div class="ind-chips">${L.length ? L.map(l => `<span class="ind-chip ind-layer">${esc(l)}${layerStatuses(l).map(statusBadge).join('')}</span>`).join('') : '<span class="muted small">None picked yet.</span>'}</div>
      ${msBox('indLayer', 'layers', ARCH_LAYERS, L, 'Change the layers', 'ind-layers-' + g.id)}
      <div class="lbl" style="margin-top:16px">Data status notes</div>
      ${notes.map(n => `<div class="ind-note"><div class="ind-nh"><b>${esc(n.layer)}</b>${statusBadge(n.status)}</div><div>${esc(n.text)}</div></div>`).join('')}
      <div class="ind-key">${Object.values(ARCH_STATUS).map(s => `<span><b>${esc(s.label)}</b> ${esc(s.hint.toLowerCase())}</span>`).join(' · ')}</div>
      <div class="small muted" style="margin-top:6px">Cross-cutting notes show on every stage.</div>`;
  } else {
    const ai = stageAi(g); const A = stageAiSteps(x, g);
    body = `<div class="ind-prop">${esc(AI_PROPOSAL)}</div>
      ${A.map(s => { const a = aiForActivity(s); return `<div class="ind-step"><div class="ind-sh">${esc(stepNum(x, s))} ${esc(s.t)}</div>
        <div class="ind-kv"><span>What AI can do</span><div>${esc(a.task)}</div><span>Who checks it</span><div>${esc(a.human)}</div></div></div>`; }).join('')}
      ${!A.length && pre ? '<div class="small muted">No step in this stage has AI help yet. Add it in a step\'s details, or below.</div>' : ''}
      <div class="lbl" style="margin-top:14px">${A.length ? 'More for this stage' : 'For this stage'}</div>
      <label class="field"><span class="lbl">What AI can do</span><textarea class="ta" style="min-height:50px" data-act-change="indAi" data-f="can" placeholder="For example: draft versions for each audience">${esc(ai.can)}</textarea></label>
      <label class="field"><span class="lbl">Who checks it</span><select class="sel" data-act-change="indAi" data-f="who"><option value="">Choose…</option>${ROLE_TEAMS.filter(t => t !== 'AI agents').map(t => `<option ${ai.who === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="ind-guard">${ic('shield', 12)} ${esc(AI_GUARDRAIL)}</div>`;
  }
  return `<div class="card dz-ed"><div class="lbl" style="color:${g.c}">Stage ${i + 1} · ${esc(g.t)}${pre ? '' : ' · added stage'}</div>
    <div class="h3" style="font-size:19px;margin-top:4px">${kind === 'tech' ? 'Technology' : kind === 'data' ? 'Data' : 'AI'}</div>
    <div class="ind-tabs">${tabs}</div><div class="dz-form">${body}</div>
    <div class="row between dz-foot"><button class="btn ghost sm" data-act="jxSel" data-k="stage:${g.id}">Edit the stage</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div></div>`;
}

/* ---------- actions ---------- */
const indStage = () => { const x = jxCur(); const p = (x.sel || '').split(':'); return p[0] === 'ind' ? stageOf(x, +p[1]) : null; };
const indRe = () => { save(); refresh('board', 'editor'); };
ACT.indTool = t => { const x = jxCur(); const v = t.dataset.v; const tog = a => a.includes(v) ? a.filter(y => y !== v) : a.concat(v);
  if (t.dataset.stage) { const g = stageOf(x, +t.dataset.stage); if (!g) return; g.tools = tog(g.tools || []); g.edited = true; }
  else { const s = jxStep(t.dataset.k); if (!s) return; s.tools = s.tools || {}; s.tools[t.dataset.team] = tog(stepTools(s, t.dataset.team)); markEdited(s); }
  indRe(); msKeep(t); };
ACT.indOther = t => { IND_OTHER = t.dataset.ms; refresh('editor'); requestAnimationFrame(() => { const i = $(`[data-ind-other="${t.dataset.ms}"]`); if (i) i.focus(); }); };
function indAddOther(el){
  const id = el.dataset.ms || el.dataset.indOther; const inp = $(`[data-ind-other="${id}"]`); const v = (inp ? inp.value : '').trim().replace(/\s+/g, ' ');
  if (!v) { if (inp) inp.focus(); return; }
  const hit = toolOpts().find(o => o.toLowerCase() === v.toLowerCase()); const val = hit || v;
  if (!hit) { S.jbAdd = S.jbAdd || {}; S.jbAdd.tool = (S.jbAdd.tool || []).concat(val); }
  const x = jxCur();
  if (el.dataset.stage) { const g = stageOf(x, +el.dataset.stage); if (g && !(g.tools || []).includes(val)) { g.tools = (g.tools || []).concat(val); g.edited = true; } }
  else { const s = jxStep(el.dataset.k); if (s) { const cur = stepTools(s, el.dataset.team); if (!cur.includes(val)) { s.tools = s.tools || {}; s.tools[el.dataset.team] = cur.concat(val); markEdited(s); } } }
  IND_OTHER = null; indRe(); toast(hit ? `"${val}" was already in the list, so it is selected` : `"${val}" added to the tool list and selected`);
}
ACT.indOtherAdd = t => indAddOther(t);
document.addEventListener('keydown', e => { const t = e.target; if (!t.dataset || !t.dataset.indOther) return;
  if (e.key === 'Enter') { e.preventDefault(); UNDO.user = 'click'; undoAct = 'indOtherAdd'; indAddOther(t); UNDO.user = null; }
  else if (e.key === 'Escape') { e.stopImmediatePropagation(); IND_OTHER = null; refresh('editor'); } }, true);
ACT.indLayer = t => { const g = indStage(); if (!g) return; const v = t.dataset.v; const L = stageLayers(S.cur, g);
  g.layers = L.includes(v) ? L.filter(y => y !== v) : ARCH_LAYERS.filter(l => L.includes(l) || l === v); g.edited = true; indRe(); msKeep(t); };
ACT.indAi = t => { const g = indStage(); if (!g) return; g.ai = Object.assign({can:'', who:''}, g.ai || {}, {[t.dataset.f]: t.value}); g.edited = true; indRe(); };

/* ---------- exports ---------- */
function indRows(jid){
  const x = jx(jid);
  return x.stages.map((g, i) => { const tools = stageTools(x, g, jid); const ai = stageAi(g);
    return {n: i + 1, t: g.t, added: !prefilled(jid, g), tools: Object.keys(tools), layers: stageLayers(jid, g).map(l => ({l, st: layerStatuses(l).map(s => ARCH_STATUS[s].label)})),
      ai: [...stageAiSteps(x, g).map(s => { const a = aiForActivity(s); return {what: stepNum(x, s) + ' ' + s.t + ': ' + a.task, who: a.human}; }), ...(ai.can ? [{what: 'Stage: ' + ai.can, who: ai.who || 'Team to agree'}] : [])]}; });
}
function indHtml(jid){
  const R = indRows(jid);
  return `<h3>Technology, data and AI by stage</h3><table><tr><th style="width:16%">Stage</th><th style="width:20%">Technology</th><th style="width:26%">Data layers (status)</th><th>AI: what it can do · who checks it</th></tr>${R.map(r => `<tr><td>${r.n}. ${esc(r.t)}${r.added ? ' <i>(added)</i>' : ''}</td><td>${esc(r.tools.map(t => t + (TOOL_LIST.includes(t) ? '' : ' (added in session)')).join(', ')) || '<i>None</i>'}</td><td>${r.layers.map(l => esc(l.l + ' (' + l.st.join(', ') + ')')).join('<br>') || '<i>None</i>'}</td><td>${r.ai.map(a => esc(a.what + ' · checked by ' + a.who)).join('<br>') || '<i>None</i>'}</td></tr>`).join('')}</table>
    <p><i>AI guardrail: ${esc(AI_GUARDRAIL)}</i></p>`;
}
function indMd(jid){
  const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  return `### Technology, data and AI by stage\n\n| Stage | Technology | Data layers (status) | AI: what it can do · who checks it |\n|---|---|---|---|\n` + indRows(jid).map(r => `| ${c(r.n + '. ' + r.t + (r.added ? ' (added)' : ''))} | ${c(r.tools.map(t => t + (TOOL_LIST.includes(t) ? '' : ' (added in session)')).join(', ')) || '_None_'} | ${c(r.layers.map(l => l.l + ' (' + l.st.join(', ') + ')').join('; ')) || '_None_'} | ${c(r.ai.map(a => a.what + ' · checked by ' + a.who).join('; ')) || '_None_'} |`).join('\n') + `\n\nAI guardrail: ${AI_GUARDRAIL}\n\n`;
}
const notesHtml = () => `<h2>Data status notes</h2><p>${Object.values(ARCH_STATUS).map(s => `<b>${esc(s.label)}</b> = ${esc(s.hint.toLowerCase())}`).join(' · ')}. Each stage shows the notes for its layers; cross-cutting notes apply to every stage.</p><table><tr><th style="width:22%">Layer</th><th style="width:14%">Status</th><th>Note</th></tr>${ARCH_NOTES.map(n => `<tr><td>${esc(n.layer)}</td><td>${esc(ARCH_STATUS[n.status].label)}</td><td>${esc(n.text)}</td></tr>`).join('')}</table>`;
const notesMd = () => `## Data status notes\n\n| Layer | Status | Note |\n|---|---|---|\n` + ARCH_NOTES.map(n => `| ${n.layer} | ${ARCH_STATUS[n.status].label} | ${n.text} |`).join('\n') + '\n\n';
const toolsStepLine = (s, jid) => (s.does || []).map(t => { const a = stepTools(s, t, jid); return a.length ? t + ': ' + a.join(', ') : ''; }).filter(Boolean).join('; ');
