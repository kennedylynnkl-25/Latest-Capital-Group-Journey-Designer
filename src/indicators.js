/* MAP Journey Designer · technology, data and AI indicators on each stage (Dec 10, restored from the Dec 8 build).
   Each stage of The Journey shows three compact flags: Technology, Data and AI. Clicking one opens its detail in the
   right-hand panel (x.sel = 'ind:<stage id>:<tech|data|ai>').
   - Technology: every team doing the work on a step has a tool list (s.tools[team]), picked from a multi-select
     dropdown that ends with Other (options added in the session live in S.jbAdd.tool). Tools roll up per stage.
   - Data: ArchLayer, ARCH_STATUS and ARCH_NOTES from the Dec 8 build, with the stage-to-layer mapping and the
     plain-language notes in docs/data-indicators.md. Cross-cutting notes show on every stage.
   - AI: aiForActivity() and AI_PROPOSAL from the Dec 8 build: what AI can do, who checks it, and the guardrail.
   Three switches above the journey (off to start) show each one on every stage, read only, as a proposal for reference.
   Nobody has to fill them in; anyone can challenge them (x.indChal). Pre-filled stages (stages 1 to 5 of the three example
   journeys) show the proposal. Stages a team adds, and the stages of a journey a team creates, show nothing set. */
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

/* ---------- show or hide: three switches above the journey (off to start) ---------- */
/* Technology, data and AI are shown for reference, as a proposal. Nobody has to fill them in. Anyone can challenge them. */
const IND_KINDS = [['tech', 'Technology'], ['data', 'Data'], ['ai', 'AI']];
const indOn = k => !!(S.indOn || {})[k];
function indToggles(){
  return `<div class="ind-bar"><span class="ind-barl">Show how they play a role</span>
    ${IND_KINDS.map(([k, l]) => `<button type="button" class="ind-sw ${indOn(k) ? 'on' : ''}" role="switch" aria-checked="${indOn(k)}" data-act="indShow" data-k="${k}"><span class="ind-swt" aria-hidden="true"><i></i></span>${l}</button>`).join('')}
    ${indOn('data') ? `<span class="ind-dkey">${Object.entries(ARCH_STATUS).map(([k, v]) => `<span><i class="ind-dot ind-${k}"></i>${esc(v.label)}</span>`).join('')}</span>` : ''}
    <span class="ind-barh">A proposal for reference. Nothing to fill in, but you can challenge anything.</span></div>`;
}
ACT.indShow = t => { const k = t.dataset.k; S.indOn = Object.assign({}, S.indOn || {}, {[k]: !indOn(k)});
  const x = jxCur(); if (!S.indOn[k] && x.sel && x.sel.startsWith('ind:') && x.sel.endsWith(':' + k)) x.sel = null;
  save(); refresh('board', 'editor'); rerenderGrid(); };
const rerenderGrid = () => { const g = $('.jgrid'); if (g) g.classList.toggle('open', !!jxCur().sel); };

/* What shows on each stage while a switch is on: a short read-only summary. Clicking it opens the detail. */
const indChals = (x, st, kind) => (x.indChal || []).filter(c => (st == null || c.st === st) && (!kind || c.kind === kind));
function indStrip(jid, x, g){
  const kinds = IND_KINDS.filter(([k]) => indOn(k)); if (!kinds.length) return '';
  const on = k => x.sel === 'ind:' + g.id + ':' + k;
  const body = k => {
    if (k === 'tech') { const t = Object.keys(stageTools(x, g, jid)); return t.length ? esc(t.slice(0, 4).join(', ')) + (t.length > 4 ? ` <i>+${t.length - 4}</i>` : '') : '<span class="ind-none">Not set</span>'; }
    if (k === 'data') { const L = stageLayers(jid, g); return L.length ? L.map(l => `<span class="ind-dl">${layerStatuses(l).map(s => `<i class="ind-dot ind-${s}" title="${esc(ARCH_STATUS[s].label)}"></i>`).join('')}${esc(l)}</span>`).join('') : '<span class="ind-none">Not set</span>'; }
    const A = stageAiSteps(x, g); const ai = stageAi(g); const n = A.length + (ai.can ? 1 : 0);
    const who = uniq(A.map(s => aiForActivity(s).human).concat(ai.can ? [ai.who || 'Team to agree'] : []));
    return n ? `AI helps in ${n} step${n === 1 ? '' : 's'}<span class="ind-sub">Checked by ${esc(who.join(', '))}</span>` : '<span class="ind-none">Not set</span>';
  };
  return `<div class="ind-strip">${kinds.map(([k, l]) => { const c = indChals(x, g.id, k).length;
    return `<button type="button" class="ind-blk ind-b-${k} ${on(k) ? 'on' : ''}" data-act="jxSel" data-k="ind:${g.id}:${k}" title="See the detail${c ? ' and challenges' : ', or challenge it'}"><span class="ind-bl">${l}${c ? ` <span class="ind-cn">${c} challenged</span>` : ''}</span><span class="ind-bv">${body(k)}</span></button>`; }).join('')}</div>`;
}

/* ---------- the detail panel: read only, with Challenge this ---------- */
const IND_PARTS = {tech:['Tools', 'Which team uses them'], data:['Data layers', 'A status or note'], ai:['What AI can do', 'Who checks it', 'The guardrail']};
let IND_CHAL = null;   // 'stageId:kind' while the challenge form is open
function indChalBlock(x, g, kind){
  const ch = indChals(x, g.id, kind); const form = IND_CHAL === g.id + ':' + kind; const parts = IND_PARTS[kind].concat('Something else');
  return `<div class="ind-chw">
    ${ch.map(c => `<div class="jb-chal"><span class="jb-chtag">Challenged</span><div><b>${esc(c.part)}:</b> ${esc(c.text)}${c.by ? ` <span class="muted">· raised by ${esc(c.by)}</span>` : ''}</div><button class="lnk" data-act="indChalDel" data-id="${c.id}" aria-label="Remove this challenge">Remove</button></div>`).join('')}
    ${form ? `<div class="jb-chf">
      <label class="field"><span class="lbl">What would you change?</span><select class="sel" data-chal="part">${parts.map(p => `<option>${esc(p)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Raised by</span><select class="sel" data-chal="by"><option value="">Choose…</option>${ROLE_TEAMS.filter(t => t !== 'AI agents').map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
      <label class="field jb-chtx"><span class="lbl">What should it be, and why?</span><textarea class="ta" data-chal="text" placeholder="${kind === 'tech' ? 'For example: this stage also needs the event platform.' : kind === 'data' ? 'For example: consent is already in place for this audience.' : 'For example: Compliance & Legal should check what AI drafts here.'}"></textarea></label>
      <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost sm" data-act="indChalX">Cancel</button><button class="btn sm" data-act="indChalAdd" data-st="${g.id}" data-kind="${kind}">Save the challenge</button></div></div>`
      : `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost sm" data-act="indChal" data-st="${g.id}" data-kind="${kind}">Challenge this</button></div>`}</div>`;
}
function indPanel(x, sel){
  const [, sid, kind] = sel.split(':'); const g = stageOf(x, +sid); if (!g) return '';
  const jid = S.cur; const i = x.stages.indexOf(g); const steps = x.steps.filter(s => s.st === g.id); const pre = prefilled(jid, g);
  const tabs = IND_KINDS.map(([k, l]) => `<button class="ind-tab ${k === kind ? 'on' : ''}" data-act="jxSel" data-k="ind:${g.id}:${k}">${l}</button>`).join('');
  const none = msg => `<div class="small muted" style="margin-top:6px">${msg}</div>`;
  let body = '';
  if (kind === 'tech') {
    const roll = stageTools(x, g, jid); const S0 = steps.filter(s => (s.does || []).some(t => stepTools(s, t, jid).length));
    body = `<div class="lbl">Tools in this stage</div>
      <div class="ind-chips">${Object.keys(roll).length ? Object.entries(roll).map(([t, w]) => `<span class="ind-chip" title="${esc(w.join('\n'))}">${esc(t)}<i>${w.length}</i></span>`).join('') : '<span class="muted small">None set for this stage.</span>'}</div>
      ${S0.length ? `<div class="lbl" style="margin-top:16px">By step and team</div>${S0.map(s => `<div class="ind-step"><div class="ind-sh">${esc(stepNum(x, s))} ${esc(s.t || 'New step')}</div>
        <div class="ind-kv">${s.does.map(t => { const a = stepTools(s, t, jid); return a.length ? `<span>${esc(t)}</span><div>${esc(a.join(', '))}</div>` : ''; }).join('')}</div></div>`).join('')}` : ''}
      ${pre ? '<div class="small muted" style="margin-top:10px">Likely tools for each team, as a starting point.</div>' : ''}`;
  } else if (kind === 'data') {
    const L = stageLayers(jid, g); const notes = stageNotes(jid, g);
    body = `<div class="lbl">Data layers this stage depends on</div>
      <div class="ind-chips">${L.length ? L.map(l => `<span class="ind-chip ind-layer">${esc(l)}${layerStatuses(l).map(statusBadge).join('')}</span>`).join('') : '<span class="muted small">None set for this stage.</span>'}</div>
      <div class="lbl" style="margin-top:16px">Data status notes</div>
      ${notes.map(n => `<div class="ind-note"><div class="ind-nh"><b>${esc(n.layer)}</b>${statusBadge(n.status)}</div><div>${esc(n.text)}</div></div>`).join('')}
      <div class="ind-key">${Object.values(ARCH_STATUS).map(s => `<span><b>${esc(s.label)}</b> ${esc(s.hint.toLowerCase())}</span>`).join(' · ')}</div>
      <div class="small muted" style="margin-top:6px">Cross-cutting notes show on every stage.</div>`;
  } else {
    const ai = stageAi(g); const A = stageAiSteps(x, g);
    body = `<div class="ind-prop">${esc(AI_PROPOSAL)}</div>
      ${A.map(s => { const a = aiForActivity(s); return `<div class="ind-step"><div class="ind-sh">${esc(stepNum(x, s))} ${esc(s.t)}</div>
        <div class="ind-kv"><span>What AI can do</span><div>${esc(a.task)}</div><span>Who checks it</span><div>${esc(a.human)}</div></div></div>`; }).join('')}
      ${ai.can ? `<div class="ind-step"><div class="ind-sh">The whole stage</div><div class="ind-kv"><span>What AI can do</span><div>${esc(ai.can)}</div><span>Who checks it</span><div>${esc(ai.who || 'Team to agree')}</div></div></div>` : ''}
      ${!A.length && !ai.can ? none('No AI help set for this stage.') : ''}
      <div class="ind-guard">${ic('shield', 12)} ${esc(AI_GUARDRAIL)}</div>`;
  }
  return `<div class="card dz-ed"><div class="lbl" style="color:${g.c}">Stage ${i + 1} · ${esc(g.t)}${pre ? '' : ' · added stage'}</div>
    <div class="h3" style="font-size:19px;margin-top:4px">${kind === 'tech' ? 'Technology' : kind === 'data' ? 'Data' : 'AI'}</div>
    <div class="small muted" style="margin-top:4px">${pre ? 'A proposal, for reference. Nothing to fill in. Challenge it if it doesn\'t match how your team works.' : 'Nothing is set for a stage you added. Challenge this to suggest what it needs.'}</div>
    <div class="ind-tabs">${tabs}</div><div class="dz-form">${body}${indChalBlock(x, g, kind)}</div>
    <div class="row between dz-foot"><button class="btn ghost sm" data-act="jxSel" data-k="stage:${g.id}">Edit the stage</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div></div>`;
}

/* ---------- actions ---------- */
const indRe = () => { save(); refresh('board', 'editor'); };
ACT.indChal = t => { IND_CHAL = t.dataset.st + ':' + t.dataset.kind; refresh('editor'); requestAnimationFrame(() => { const a = $('.dz-ed [data-chal="text"]'); if (a) a.focus(); }); };
ACT.indChalX = () => { IND_CHAL = null; refresh('editor'); };
ACT.indChalAdd = t => { const v = n => ($(`.dz-ed [data-chal="${n}"]`) || {}).value || ''; const text = v('text').trim();
  if (!text) { const a = $('.dz-ed [data-chal="text"]'); if (a) a.focus(); toast('Say what should change first'); return; }
  const x = jxCur(); const g = stageOf(x, +t.dataset.st); if (!g) return; const kind = t.dataset.kind; const part = v('part'); const by = v('by');
  x.indChal = (x.indChal || []).concat({id: uid(), st: g.id, kind, part, text, by, at: now()});
  const kl = IND_KINDS.find(k => k[0] === kind)[1];
  record({screen:'Journey', what: J(S.cur).name + ' · stage ' + (x.stages.indexOf(g) + 1) + ' ' + g.t + ' · ' + kl, choice: 'Challenged (' + part + '): ' + text + (by ? ' · raised by ' + by : ''), type:'Challenge'});
  IND_CHAL = null; indRe(); toast('Challenge saved to What we decided'); };
ACT.indChalDel = t => { const x = jxCur(); x.indChal = (x.indChal || []).filter(c => c.id !== t.dataset.id); indRe(); };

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
    <p><i>AI guardrail: ${esc(AI_GUARDRAIL)}</i></p>${indChalList(jid).length ? `<p><b>Challenged</b></p><ul>${indChalList(jid).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`;
}
function indMd(jid){
  const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  return `### Technology, data and AI by stage\n\n| Stage | Technology | Data layers (status) | AI: what it can do · who checks it |\n|---|---|---|---|\n` + indRows(jid).map(r => `| ${c(r.n + '. ' + r.t + (r.added ? ' (added)' : ''))} | ${c(r.tools.map(t => t + (TOOL_LIST.includes(t) ? '' : ' (added in session)')).join(', ')) || '_None_'} | ${c(r.layers.map(l => l.l + ' (' + l.st.join(', ') + ')').join('; ')) || '_None_'} | ${c(r.ai.map(a => a.what + ' · checked by ' + a.who).join('; ')) || '_None_'} |`).join('\n') + `\n\nAI guardrail: ${AI_GUARDRAIL}\n\n` + (indChalList(jid).length ? 'Challenged:\n\n' + indChalList(jid).map(l => '- ' + l).join('\n') + '\n\n' : '');
}
const notesHtml = () => `<h2>Data status notes</h2><p>${Object.values(ARCH_STATUS).map(s => `<b>${esc(s.label)}</b> = ${esc(s.hint.toLowerCase())}`).join(' · ')}. Each stage shows the notes for its layers; cross-cutting notes apply to every stage.</p><table><tr><th style="width:22%">Layer</th><th style="width:14%">Status</th><th>Note</th></tr>${ARCH_NOTES.map(n => `<tr><td>${esc(n.layer)}</td><td>${esc(ARCH_STATUS[n.status].label)}</td><td>${esc(n.text)}</td></tr>`).join('')}</table>`;
const notesMd = () => `## Data status notes\n\n| Layer | Status | Note |\n|---|---|---|\n` + ARCH_NOTES.map(n => `| ${n.layer} | ${ARCH_STATUS[n.status].label} | ${n.text} |`).join('\n') + '\n\n';
const toolsStepLine = (s, jid) => (s.does || []).map(t => { const a = stepTools(s, t, jid); return a.length ? t + ': ' + a.join(', ') : ''; }).filter(Boolean).join('; ');

/* Challenges to technology, data and AI, as lines for the exports */
function indChalList(jid){ const x = jx(jid);
  return (x.indChal || []).map(c => { const g = stageOf(x, c.st); const i = g ? x.stages.indexOf(g) + 1 : '';
    return `Stage ${i} ${g ? g.t : '(deleted)'} · ${IND_KINDS.find(k => k[0] === c.kind)[1]} · ${c.part}: ${c.text}${c.by ? ' (raised by ' + c.by + ')' : ''}`; }); }
