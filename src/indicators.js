/* MAP Journey Designer · technology, data and AI indicators on each stage (Dec 10, restored from the Dec 8 build).
   Each stage of The Journey shows three compact flags: Technology, Data and AI. Clicking one opens its detail in the
   right-hand panel (x.sel = 'ind:<stage id>:<tech|data|ai>').
   - Technology: every team doing the work on a step has a tool list (s.tools[team]), picked from a multi-select
     dropdown that ends with Other (options added in the session live in S.jbAdd.tool). Tools roll up per stage.
   - Data: ArchLayer, ARCH_STATUS and ARCH_NOTES from the Dec 8 build, with the stage-to-layer mapping and the
     plain-language notes in docs/data-indicators.md. Cross-cutting notes show on every stage.
   - AI: aiForActivity() and AI_PROPOSAL from the Dec 8 build: what AI can do, who checks it, and the guardrail.
   Thin pills inside the step boxes of the pre-filled stages (stages 1 to 5 of the three example journeys), shown or hidden
   with one toggle. Each pill opens a frame with the detail and who is responsible, to agree or challenge. Steps and stages
   a team adds, and journeys a team creates, stay blank. */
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

/* ---------- thin pills inside each step box, and one toggle above the journey ---------- */
/* Technology (light orange), Data (light gray) and AI (seafoam, with a sparkle) show as thin pills inside the step boxes of
   the pre-filled stages. One toggle above the journey shows or hides them (on to start; kept on each laptop). A pill opens a
   frame with the detail and who is responsible, where people can Agree or Challenge this (x.indAgree, x.indChal). Steps
   and stages a team adds stay blank. */
const IND_KINDS = [['tech', 'Technology'], ['data', 'Data'], ['ai', 'AI']];
const indKindLabel = k => IND_KINDS.find(x => x[0] === k)[1];
const indShown = () => S.indView !== false;
const indJid = x => Object.keys(S.jx || {}).find(k => S.jx[k] === x) || S.cur;
const indChals = (x, k, kind) => (x.indChal || []).filter(c => (k == null || c.k === k) && (!kind || c.kind === kind));
const indAgreed = (x, k, kind) => ((x.indAgree || {})[k + ':' + kind]);
const stepAi = s => !!(s.ai && !/^none/i.test(s.ai));
/* What each pill shows for a step, or null when the step has none */
function indStepInfo(jid, x, s){
  const g = stageOf(x, s.st); if (!g || s.added || !prefilled(jid, g)) return null;
  const tools = uniq((s.does || []).flatMap(t => stepTools(s, t, jid)));
  return {g, tech: tools.length ? tools : null, data: stageLayers(jid, g).length ? stageLayers(jid, g) : null, ai: stepAi(s) ? s.ai : null};
}
function indPills(x, s){
  if (!indShown()) return '';
  const jid = indJid(x); const I = indStepInfo(jid, x, s); if (!I) return '';
  const mark = k => { const c = indChals(x, s.key, k).length; return c ? `<span class="ind-pm ind-pc" title="${c} challenged">!</span>` : indAgreed(x, s.key, k) ? '<span class="ind-pm ind-pa" title="Agreed">✓</span>' : ''; };
  const pill = (k, txt, title) => `<span class="ind-pill ind-p-${k}" role="button" tabindex="0" data-act="indOpen" data-k="${esc(s.key)}" data-kind="${k}" title="${esc(title)}">${txt}${mark(k)}</span>`;
  const P = [];
  if (I.tech) P.push(pill('tech', `Tech · ${esc(I.tech.slice(0, 2).join(', '))}${I.tech.length > 2 ? ' +' + (I.tech.length - 2) : ''}`, 'Technology: ' + I.tech.join(', ')));
  if (I.data) P.push(pill('data', `Data · ${I.data.length}`, 'Data: ' + I.data.join(', ')));
  if (I.ai) P.push(pill('ai', `${ic('sparkle', 10)} AI`, 'AI: ' + I.ai));
  return P.length ? `<div class="ind-pills">${P.join('')}</div>` : '';
}
function indToggle(){
  return `<div class="ind-bar"><button type="button" class="ind-sw ${indShown() ? 'on' : ''}" role="switch" aria-checked="${indShown()}" data-act="indView"><span class="ind-swt" aria-hidden="true"><i></i></span>Show technology, data and AI</button>
    <span class="ind-leg"><span class="ind-pill ind-p-tech">Tech</span><span class="ind-pill ind-p-data">Data</span><span class="ind-pill ind-p-ai">${ic('sparkle', 10)} AI</span></span>
    <span class="ind-barh">On each step. Select a pill for the detail and who is responsible, then agree or challenge it.</span></div>`;
}
ACT.indView = () => { S.indView = !indShown(); save(); refresh('board'); };
document.addEventListener('keydown', e => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.classList && t.classList.contains('ind-pill') && t.dataset.act) { e.preventDefault(); e.stopPropagation(); t.click(); } }, true);

/* ---------- the frame: detail, who is responsible, Agree or Challenge this ---------- */
const IND_PARTS = {tech:['The tools', 'Which team uses them'], data:['The data layers', 'A status or note', 'Who is responsible'], ai:['What AI can do', 'Who checks it', 'The guardrail']};
const IND_DATA_ROLES = {d:['Audience team'], w:['TMT / MarTech', 'Marketing Enablement', 'I&A'], s:['EDO', 'Compliance & Legal']};   // confirm data readiness and consent
let IND_CHAL = false;
const indWho = rows => `<div class="lbl" style="margin-top:18px">Who is responsible</div><div class="ind-who">${rows.filter(r => r[1]).map(([l, v]) => `<span>${esc(l)}</span><div>${esc(v)}</div>`).join('')}</div>`;
function indBody(jid, x, s, kind){
  const I = indStepInfo(jid, x, s) || {};
  if (kind === 'tech') {
    const by = (s.does || []).map(t => [t, stepTools(s, t, jid)]).filter(r => r[1].length);
    return `<div class="lbl">Tools for this step</div><div class="ind-chips">${(I.tech || []).map(t => `<span class="ind-chip ind-c-tech">${esc(t)}</span>`).join('') || '<span class="muted small">None set.</span>'}</div>
      ${indWho([['Decides the step', s.dec || 'No one yet'], ...by.map(([t, a]) => [t + ' uses', a.join(', ')])])}`;
  }
  if (kind === 'data') {
    const g = stageOf(x, s.st); const L = I.data || []; const notes = g ? stageNotes(jid, g) : [];
    return `<div class="lbl">Data layers this step depends on</div>
      <div class="ind-chips">${L.map(l => `<span class="ind-chip ind-layer">${esc(l)}${layerStatuses(l).map(statusBadge).join('')}</span>`).join('') || '<span class="muted small">None set.</span>'}</div>
      ${indWho([['Decides', IND_DATA_ROLES.d.join(', ')], ['Does the work', IND_DATA_ROLES.w.join(', ')], ['Has a say', IND_DATA_ROLES.s.join(', ')]])}
      <div class="small muted" style="margin-top:4px">From "Confirm data readiness and consent" in the proposed roles for setting up a journey.</div>
      <details class="ind-more"><summary>Data status notes (${notes.length})</summary>
        ${notes.map(n => `<div class="ind-note"><div class="ind-nh"><b>${esc(n.layer)}</b>${statusBadge(n.status)}</div><div>${esc(n.text)}</div></div>`).join('')}
        <div class="ind-key">${Object.values(ARCH_STATUS).map(v => `<span><b>${esc(v.label)}</b> ${esc(v.hint.charAt(0).toLowerCase() + v.hint.slice(1))}</span>`).join(' · ')}</div></details>`;
  }
  const a = aiForActivity(s);
  return `<div class="lbl">What AI can do in this step</div><div class="ind-prop">${esc(a.task)}</div>
    ${indWho([['Checks what AI produces', a.human], ['Decides the step', s.dec || 'No one yet']])}
    <div class="ind-guard">${ic('shield', 12)} ${esc(AI_GUARDRAIL)}</div>`;
}
function indActions(x, s, kind){
  const ch = indChals(x, s.key, kind); const ag = indAgreed(x, s.key, kind); const parts = IND_PARTS[kind].concat('Something else');
  return `<div class="ind-chw">
    ${ag ? `<div class="ind-agreed">✓ Agreed${ag.by ? ' by ' + esc(ag.by) : ''} <button class="lnk" data-act="indAgree">Undo</button></div>` : ''}
    ${ch.map(c => `<div class="jb-chal"><span class="jb-chtag">Challenged</span><div><b>${esc(c.part)}:</b> ${esc(c.text)}${c.by ? ` <span class="muted">· raised by ${esc(c.by)}</span>` : ''}</div><button class="lnk" data-act="indChalDel" data-id="${c.id}" aria-label="Remove this challenge">Remove</button></div>`).join('')}
    ${IND_CHAL ? `<div class="jb-chf">
      <label class="field"><span class="lbl">What would you change?</span><select class="sel" data-chal="part">${parts.map(p => `<option>${esc(p)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Raised by</span><select class="sel" data-chal="by"><option value="">Choose…</option>${ROLE_TEAMS.filter(t => t !== 'AI agents').map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
      <label class="field jb-chtx"><span class="lbl">What should it be, and why?</span><textarea class="ta" data-chal="text" placeholder="${kind === 'tech' ? 'For example: Marketing Operations builds this in the email tool, not the journey tool.' : kind === 'data' ? 'For example: consent is already in place for this audience.' : 'For example: Compliance & Legal should check what AI drafts here.'}"></textarea></label>
      <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost sm" data-act="indChalX">Cancel</button><button class="btn sm" data-act="indChalAdd">Save the challenge</button></div></div>`
      : `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">${ag ? '' : '<button class="btn sm agree" data-act="indAgree">✓ Agree</button>'}<button class="btn ghost sm" data-act="indChal">Challenge this</button></div>`}</div>`;
}
MODALS.ind = {w: 640, render(o){
  const x = jxCur(); const s = jxStep(o.k); const g = s && stageOf(x, s.st); if (!s || !g) return '<div class="ind-fb muted">This step is no longer in the journey.</div>';
  const k = o.kind;
  return `<div class="ind-fh ind-f-${k}">${k === 'ai' ? `<span class="ind-fi">${ic('sparkle', 20)}</span>` : ''}<div><div class="lbl" style="color:inherit;opacity:.8">Stage ${x.stages.indexOf(g) + 1} · ${esc(g.t)} · Step ${esc(stepNum(x, s))}</div>
      <div class="h3" style="font-size:21px;margin-top:2px">${indKindLabel(k)} · ${esc(s.t)}</div></div></div>
    <div class="ind-fb"><div class="small muted" style="margin-bottom:14px">A proposal, for reference. Agree with it, or challenge anything that doesn't match how your team works.</div>
    ${indBody(S.cur, x, s, k)}${indActions(x, s, k)}</div>`;
}};

/* ---------- actions ---------- */
const indRe = () => { save(); refresh('board'); rerenderModal(); };
ACT.indOpen = t => { IND_CHAL = false; openModal('ind', {k: t.dataset.k, kind: t.dataset.kind}); };
ACT.indAgree = () => { const x = jxCur(); const o = MODAL.opts; const s = jxStep(o.k); if (!s) return; const key = o.k + ':' + o.kind;
  x.indAgree = Object.assign({}, x.indAgree || {}); const was = x.indAgree[key];
  if (was) delete x.indAgree[key]; else { x.indAgree[key] = {at: now()};
    record({screen:'Journey', what: J(S.cur).name + ' · step ' + stepNum(x, s) + ' ' + s.t + ' · ' + indKindLabel(o.kind), choice: 'Agreed', type:'Agreed'}); toast('Agreement saved to What we decided'); }
  indRe(); };
ACT.indChal = () => { IND_CHAL = true; rerenderModal(); requestAnimationFrame(() => { const a = $('#modal [data-chal="text"]'); if (a) a.focus(); }); };
ACT.indChalX = () => { IND_CHAL = false; rerenderModal(); };
ACT.indChalAdd = () => { const v = n => ($(`#modal [data-chal="${n}"]`) || {}).value || ''; const text = v('text').trim();
  if (!text) { const a = $('#modal [data-chal="text"]'); if (a) a.focus(); toast('Say what should change first'); return; }
  const x = jxCur(); const o = MODAL.opts; const s = jxStep(o.k); if (!s) return; const part = v('part'); const by = v('by');
  x.indChal = (x.indChal || []).concat({id: uid(), k: s.key, st: s.st, kind: o.kind, part, text, by, at: now()});
  record({screen:'Journey', what: J(S.cur).name + ' · step ' + stepNum(x, s) + ' ' + s.t + ' · ' + indKindLabel(o.kind), choice: 'Challenged (' + part + '): ' + text + (by ? ' · raised by ' + by : ''), type:'Challenge'});
  IND_CHAL = false; indRe(); toast('Challenge saved to What we decided'); };
ACT.indChalDel = t => { const x = jxCur(); x.indChal = (x.indChal || []).filter(c => c.id !== t.dataset.id); indRe(); };

/* ---------- exports ---------- */
function indRows(jid){
  const x = jx(jid);
  return x.stages.map((g, i) => { const tools = stageTools(x, g, jid); const ai = stageAi(g);
    return {n: i + 1, t: g.t, added: !prefilled(jid, g), tools: Object.keys(tools), layers: stageLayers(jid, g).map(l => ({l, st: layerStatuses(l).map(s => ARCH_STATUS[s].label)})),
      ai: [...stageAiSteps(x, g).map(s => ({what: stepNum(x, s) + ' ' + s.t + ': ' + aiForActivity(s).task + ' · checked by ' + aiForActivity(s).human})), ...(ai.can ? [{what: 'Stage: ' + ai.can + ' · checked by ' + (ai.who || 'Team to agree')}] : [])]}; });
}
function indHtml(jid){
  const R = indRows(jid);
  return `<h3>Technology, data and AI by stage</h3><table><tr><th style="width:16%">Stage</th><th style="width:20%">Technology</th><th style="width:26%">Data layers (status)</th><th>AI: what it can do · who checks it</th></tr>${R.map(r => `<tr><td>${r.n}. ${esc(r.t)}${r.added ? ' <i>(added)</i>' : ''}</td><td>${esc(r.tools.map(t => t + (TOOL_LIST.includes(t) ? '' : ' (added in session)')).join(', ')) || '<i>None</i>'}</td><td>${r.layers.map(l => esc(l.l + ' (' + l.st.join(', ') + ')')).join('<br>') || '<i>None</i>'}</td><td>${r.ai.map(a => esc(a.what)).join('<br>') || '<i>None</i>'}</td></tr>`).join('')}</table>
    <p><i>AI guardrail: ${esc(AI_GUARDRAIL)}</i></p>${indChalList(jid).length ? `<p><b>Challenged</b></p><ul>${indChalList(jid).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${indAgreeList(jid).length ? `<p><b>Agreed</b></p><ul>${indAgreeList(jid).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`;
}
function indMd(jid){
  const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  return `### Technology, data and AI by stage\n\n| Stage | Technology | Data layers (status) | AI: what it can do · who checks it |\n|---|---|---|---|\n` + indRows(jid).map(r => `| ${c(r.n + '. ' + r.t + (r.added ? ' (added)' : ''))} | ${c(r.tools.map(t => t + (TOOL_LIST.includes(t) ? '' : ' (added in session)')).join(', ')) || '_None_'} | ${c(r.layers.map(l => l.l + ' (' + l.st.join(', ') + ')').join('; ')) || '_None_'} | ${c(r.ai.map(a => a.what).join('; ')) || '_None_'} |`).join('\n') + `\n\nAI guardrail: ${AI_GUARDRAIL}\n\n` + (indChalList(jid).length ? 'Challenged:\n\n' + indChalList(jid).map(l => '- ' + l).join('\n') + '\n\n' : '') + (indAgreeList(jid).length ? 'Agreed:\n\n' + indAgreeList(jid).map(l => '- ' + l).join('\n') + '\n\n' : '');
}
const notesHtml = () => `<h2>Data status notes</h2><p>${Object.values(ARCH_STATUS).map(s => `<b>${esc(s.label)}</b> = ${esc(s.hint.charAt(0).toLowerCase() + s.hint.slice(1))}`).join(' · ')}. Each stage shows the notes for its layers; cross-cutting notes apply to every stage.</p><table><tr><th style="width:22%">Layer</th><th style="width:14%">Status</th><th>Note</th></tr>${ARCH_NOTES.map(n => `<tr><td>${esc(n.layer)}</td><td>${esc(ARCH_STATUS[n.status].label)}</td><td>${esc(n.text)}</td></tr>`).join('')}</table>`;
const notesMd = () => `## Data status notes\n\n| Layer | Status | Note |\n|---|---|---|\n` + ARCH_NOTES.map(n => `| ${n.layer} | ${ARCH_STATUS[n.status].label} | ${n.text} |`).join('\n') + '\n\n';
const toolsStepLine = (s, jid) => (s.does || []).map(t => { const a = stepTools(s, t, jid); return a.length ? t + ': ' + a.join(', ') : ''; }).filter(Boolean).join('; ');

/* Challenges and agreements on technology, data and AI, as lines for the exports */
function indChalList(jid){ const x = jx(jid);
  return (x.indChal || []).map(c => { const st = c.k ? jxStepIn(x, c.k) : null; const g = stageOf(x, st ? st.st : c.st);
    const where = st ? `Step ${stepNum(x, st)} ${st.t}` : `Stage ${g ? x.stages.indexOf(g) + 1 + ' ' + g.t : '(deleted)'}`;
    return `${where} · ${indKindLabel(c.kind)} · ${c.part}: ${c.text}${c.by ? ' (raised by ' + c.by + ')' : ''}`; }); }
function indAgreeList(jid){ const x = jx(jid);
  return Object.keys(x.indAgree || {}).map(key => { const i = key.lastIndexOf(':'); const st = jxStepIn(x, key.slice(0, i)); return st ? `Step ${stepNum(x, st)} ${st.t} · ${indKindLabel(key.slice(i + 1))}` : ''; }).filter(Boolean); }
const jxStepIn = (x, k) => x.steps.find(y => y.key === k);
