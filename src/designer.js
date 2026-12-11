/* MAP Journey Designer · design your own journey.
   Teams pick the journey on the home page. The journey page has 1 Set it up (who it is for, tailor it, the set-up
   steps) · 2 The always-on journey (edit, add and move stages and steps) · 3 Outputs: the journey and its roles. */
'use strict';

/* ---------- what we know, as drop-down options ---------- */
const capF = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const uniq = a => [...new Set(a.filter(Boolean))];
const KNOWN = (() => {
  const k = {steps:{}, byJ:{}, person:[], work:[], sin:[], out:[], ai:[], br:[], ch:[], start:[], exits:[], setupWork:{S1:[], S2:[], S3:[], S4:[]}};
  Object.entries(JSPEC).forEach(([jid, sp]) => {
    k.byJ[jid] = [];
    sp.steps.map(mkStep).forEach(s => { if (!k.steps[s.t]) { k.steps[s.t] = s; k.byJ[jid].push(s.t); }
      ['person', 'work', 'sin', 'out', 'ai', 'br'].forEach(f => k[f].push(s[f])); s.ch.split(/,\s*/).forEach(c => k.ch.push(capF(c))); });
    k.start.push(sp.start); k.exits.push(...sp.exits); sp.channels.split(/,\s*/).forEach(c => k.ch.push(capF(c)));
    Object.keys(k.setupWork).forEach(id => k.setupWork[id].push(sp.setup[id]));
  });
  k.start.push('A person registers or subscribes', 'A person attends an event or webinar', 'A person opens or downloads content', 'The decision engine selects the person (future)');
  k.exits.push('The person books a meeting', 'The person becomes a client', 'The person opts out');
  ['person', 'work', 'sin', 'out', 'ai', 'br', 'ch', 'start', 'exits'].forEach(f => k[f] = uniq(k[f]));
  Object.keys(k.setupWork).forEach(id => k.setupWork[id] = uniq(k.setupWork[id]));
  k.stageNames = uniq([...STAGE_LIST.slice(1).map(g => g.t), 'Onboard', 'Retain and grow', 'Re-engage', 'Service and educate']);
  return k;
})();
const TOPICS = ['A product or market theme (to be decided)', 'Market outlook', 'Retirement', 'Portfolio construction', 'A flagship annual conference', 'A webinar series', 'A recent sales conversation'];
const TYPE_OPTS = ['Transactional', 'Nurture', 'Transactional, then nurture', 'Individualized (future)'];
const PICK_MEASURES = {u2k:['unknown-to-known rate', 'qualified leads accepted by Sales', 'stage progression and time to stage'], event:['engagement depth', 'meetings booked', 'client retention'], sales:['Sales follow-up time', 'meetings booked', 'flows and sales influenced']};
const STAGE_COLORS = ['#8A5A00', '#3A4352', '#A3195B', '#0F7D8C', '#5B3591'];

/* A select with "Other: write your own". Values not in the list show as their own option. */
const OTHER = new Set();
function selBox(o){
  // o: {v, opts (array, or {group: [...]}), act, txt, f, key, none, lab, attrs}
  const v = o.v || ''; const k = o.key + '|' + o.f; const other = OTHER.has(k);
  const groups = Array.isArray(o.opts) ? {'': o.opts} : o.opts; const all = Object.values(groups).flat();
  const opt = x => `<option ${x === v && !other ? 'selected' : ''}>${esc(x)}</option>`;
  return `<label class="field"><span class="lbl">${o.lab}</span><select class="sel" data-act-change="${o.act}" data-f="${o.f}" ${o.attrs || ''}>
    <option value="">${esc(o.none || 'Choose…')}</option>${v && !all.includes(v) ? `<option ${other ? '' : 'selected'}>${esc(v)}</option>` : ''}
    ${Object.entries(groups).map(([g, a]) => g ? `<optgroup label="${esc(g)}">${a.map(opt).join('')}</optgroup>` : a.map(opt).join('')).join('')}
    <option value="__other" ${other ? 'selected' : ''}>Other: write your own…</option></select>
    ${other ? `<textarea class="ta dz-other" style="min-height:46px" data-act-change="${o.txt}" data-f="${o.f}" placeholder="Write it for your audience">${esc(v)}</textarea>` : ''}</label>`;
}
const chipSet = (act, f, opts, on, extra) => `<div class="chips">${uniq([...opts, ...(on || [])]).map(x => `<span class="chip sm ${(on || []).includes(x) ? 'on' : ''}" data-act="${act}" data-f="${f}" data-v="${esc(x)}" ${extra || ''}>${esc(x)}</span>`).join('')}</div>`;

/* ---------- multi-select dropdown ----------
   For long "pick any" lists: closed, it shows only what is picked; open, a checklist (with a filter for long lists).
   It stays open while you tick, even though the step re-renders on every change. */
let MS_OPEN = null, MS_Q = '';
function msBox(act, f, opts, on, lab, id){
  on = on || []; const groups = Array.isArray(opts) ? null : opts; if (groups) opts = Object.values(groups).flat();
  const added = optAdded(f); opts = uniq([...opts, ...added]);
  const all = uniq([...opts, ...on]); const open = MS_OPEN === id; const q = open ? MS_Q.toLowerCase() : '';
  return `<div class="ms ${open ? 'open' : ''}" data-ms="${esc(id)}"><span class="lbl">${esc(lab)}</span>
    <button type="button" class="ms-btn" data-act="msTog" data-ms="${esc(id)}" aria-haspopup="true" aria-expanded="${open}">
      ${on.length ? `<span class="ms-toks">${on.map(v => `<span class="ms-tok">${esc(v)}</span>`).join('')}</span>` : '<span class="ms-ph">None picked</span>'}
      <span class="ms-n">${on.length} of ${all.length}</span><span class="ms-car" aria-hidden="true">▾</span></button>
    ${open ? `<div class="ms-pop" role="group" aria-label="${esc(lab)}">
      ${all.length > 8 ? `<input class="in ms-q" type="search" placeholder="Filter the list" value="${esc(MS_Q)}" data-ms-q aria-label="Filter ${esc(lab)}">` : ''}
      <div class="ms-list">${(() => { const opt = v => `<label class="ms-opt" ${q && !v.toLowerCase().includes(q) ? 'hidden' : ''}><input type="checkbox" ${on.includes(v) ? 'checked' : ''} data-act-change="${act}" data-f="${f}" data-v="${esc(v)}"><span>${esc(v)}${added.includes(v) ? ' <span class="as-tag">added in session</span>' : ''}</span></label>`;
        if (!groups) return all.map(opt).join('');
        const extra = uniq([...added, ...on.filter(v => !opts.includes(v))]);
        return Object.entries(groups).concat(extra.length ? [['Other', extra]] : []).map(([g, a]) => `<div class="ms-g" ${q && !a.some(v => v.toLowerCase().includes(q)) ? 'hidden' : ''}><div class="ms-gh">${esc(g)}</div>${a.map(opt).join('')}</div>`).join(''); })()}</div>
      <label class="ms-oth"><span class="small">Other</span><input class="in" data-ms-other data-oact="${act}" data-f="${f}" placeholder="Type your own and press Enter" aria-label="Other: type your own option for ${esc(lab)}"></label>
      <div class="ms-foot"><span class="small muted">${on.length} picked</span><button type="button" class="btn sm" data-act="msTog" data-ms="${esc(id)}">Done</button></div></div>` : ''}
  </div>`;
}
/* "Other" in any multi-select: what someone types becomes an option for the rest of the session, tagged "added in session", and is picked. */
const optAdded = f => ((S.optAdd || {})[f] || []);
function msOther(el){ const v = el.value.trim(); if (!v || el.dataset.busy) return; el.dataset.busy = '1'; el.value = ''; const f = el.dataset.f; const act = el.dataset.oact;
  S.optAdd = S.optAdd || {}; S.optAdd[f] = uniq([...(S.optAdd[f] || []), v]); save();
  const ms = el.closest('.ms'); const on = ms && $$('input[type=checkbox]', ms).some(c => c.dataset.v === v && c.checked);
  setTimeout(() => { if (!on && ACT[act]) ACT[act]({dataset:{f, v}, type:'checkbox', checked:true, value:v, closest: () => null}); }, 0);
  toast('Added "' + v + '" for this session'); setTimeout(() => { const i = $('.ms.open [data-ms-other]'); if (i) i.focus(); }, 30); }
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-ms-other]')) { e.preventDefault(); msOther(e.target); } });
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-ms-other]')) msOther(e.target); }, true);
function msClose(focusBtn){ if (!MS_OPEN) return; const id = MS_OPEN; MS_OPEN = null; MS_Q = '';
  $$('.ms.open').forEach(m => { m.classList.remove('open'); const p = $('.ms-pop', m); if (p) p.remove(); const b = $('.ms-btn', m); if (b) { b.setAttribute('aria-expanded', 'false'); if (focusBtn && m.dataset.ms === id) b.focus(); } }); }
ACT.msTog = t => { const id = t.dataset.ms; if (MS_OPEN === id) { msClose(true); return; } MS_OPEN = id; MS_Q = '';
  refresh('setupboard', 'editor');
  requestAnimationFrame(() => { const f = $(`.ms.open .ms-q`) || $(`.ms.open input[type=checkbox]`); if (f) f.focus(); }); };
/* after a tick re-renders the step, put focus back on the same box */
const msKeep = t => { if (t.type !== 'checkbox') return; const v = t.dataset.v;
  requestAnimationFrame(() => { const i = $$('.ms.open input[type=checkbox]').find(x => x.dataset.v === v); if (i) i.focus(); }); };
document.addEventListener('input', e => { if (!e.target.matches('[data-ms-q]')) return; MS_Q = e.target.value; const q = MS_Q.toLowerCase();
  $$('.ms.open .ms-opt').forEach(l => { l.hidden = !!q && !l.textContent.toLowerCase().includes(q); });
  $$('.ms.open .ms-g').forEach(g => { g.hidden = !$$('.ms-opt', g).some(l => !l.hidden); }); });
document.addEventListener('pointerdown', e => { if (MS_OPEN && !e.target.closest('.ms.open')) msClose(false); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && MS_OPEN) { e.stopImmediatePropagation(); msClose(true); } }, true);

/* ---------- journey state ---------- */
const jspec = jid => { const j = J(jid); return JSPEC[jid] || JSPEC[j.from] || SKELETON; };
const defaultStages = jid => { const sp = jid ? aoSpec(jid) : null; return STAGE_LIST.slice(1).map((g, i) => ({id: g.n, t: g.t, sub: g.sub, c: g.c, goal: sp ? sp.goals[i] || '' : '', rows: RUN_STAGE[g.n].rows.slice(), covers: RUN_STAGE[g.n].covers, dec: RUN_STAGE[g.n].dec})); };
function proposedSteps(jid){
  const ao = aoSpec(jid);
  if (ao) return ao.nodes.map(aoNode);
  return [];   // Dec 11: a journey a team creates starts empty; "Draft the journey from the brief" fills it
}
/* Dec 11: journeys move to the always-on model (signal + action steps, decisions, exits, bursts, team reviews).
   The three examples are reseeded from the new versions; a custom journey keeps its steps, converted as closely as possible. */
function jxUpgrade(jid, old){
  const keep = {sum: old.sum || {}, wi: old.wi || {}, oq: old.oq || '', jb: old.jb, indIdea: old.indIdea, sel:null, saved: old.saved || null};
  if (aoSpec(jid) && !(S.custom || {})[jid]) return Object.assign({v:2, steps: proposedSteps(jid), stages: defaultStages(jid), ov: aoOverlaps(jid)}, keep);
  const steps = [];
  (old.steps || []).filter(s => s.ph !== 'setup').forEach(s => {
    const n = Object.assign({}, s, {kind:'step', trg: s.sin || '', act: s.work || '', go: [], tools: [], legal: false});
    steps.push(n);
    const d = s.dz || (s.br ? parseBranch(s.br) : null);
    if (d && (d.q || d.yes || d.no)) steps.push(Object.assign(aoNode(['d' + uid(), s.st, 'decision', d.q || 'Decision?', '', '']), {go: [{l:'Yes', to:'', txt: d.yes || ''}, {l:'No', to:'', txt: d.no || ''}]}));
  });
  return Object.assign({v:2, steps, stages: (old.stages || defaultStages()).map(g => Object.assign({goal:''}, g)), ov: []}, keep);
}
/* Example maps follow the latest deck. An example nobody has touched is reseeded (new signals, the Meeting Follow-Up order,
   entry points tagged from the brief); a touched example, or a team's own journey, keeps its cards and edits. */
/* An example journey nobody has touched: every card still as proposed, none deleted, no stage edited or added */
const EX_COUNT = {u2k:13, event:14, sales:13};
const jxUntouched = (jid, x) => (x.steps || []).length === EX_COUNT[jid] && x.steps.every(s => (s.status || 'proposed') === 'proposed' && !s.saved && !s.added) && !(x.stages || []).some(g => g.added || g.edited);
function jxUp3(jid, x){
  if (aoSpec(jid) && !(S.custom || {})[jid] && jxUntouched(jid, x)) { x.steps = proposedSteps(jid); x.stages = defaultStages(jid); x.sel = null; }
  else { const ins = ((((x.jb || {}).f || {}).in || {}).v || []); x.steps.forEach(s => { if (kindOf(s) === 'entry' && !s.ep && ins.length === 1) s.ep = ins[0]; }); }
  x.v = 4;
}
function jx(jid){
  S.jx = S.jx || {};
  const old = S.jx[jid];
  if (!old || ![1, 2, 3, 4].includes(old.v)) { S.jx[jid] = {v:4, steps: proposedSteps(jid), stages: defaultStages(jid), ov: aoOverlaps(jid), sel:null, saved:null, sum:{}, wi:{}, oq:''};
    if ((S.ex65reset || []).includes(jid)) { S.jx[jid].rev = Date.now(); S.ex65reset = S.ex65reset.filter(k => k !== jid); } }   // patch 65: share the deck version once
  else if (old.v === 1) S.jx[jid] = jxUpgrade(jid, old);
  if (S.jx[jid].v === 2 || S.jx[jid].v === 3) jxUp3(jid, S.jx[jid]);
  { const y = S.jx[jid]; if (!y.inv && jid === 'event' && !(S.custom || {})[jid]) { y.inv = 1; y.steps.forEach(s => { if ((s.key === 'b1' || s.key === 'b2') && s.ep === 'Registers for an event') s.ep = 'Gets an event invite'; }); } }   // Dec 11: invite entry point
  const x = S.jx[jid]; if (!x.stages) x.stages = defaultStages(jid); if (!x.ov) x.ov = [];
  x.stages.forEach(g => { if (g.goal == null) g.goal = ''; });
  if (x.steps.some(s => s.ph === 'setup')) x.steps = x.steps.filter(s => s.ph !== 'setup');   // set-up steps from before the joint brief
  tidyBlank(x);
  return x;
}
/* A step or stage someone added and left blank (no name, nothing filled in, still marked Changed) is not kept: it goes as
   soon as another box is open, and any left from before goes when the app loads. Nothing is added by the app itself. */
const stepSig = s => JSON.stringify(['kind', 'trg', 'chan', 'who', 'act', 'q', 'wait', 'where', 'what', 'often', 'look', 'go', 'tools', 'legal', 't', 'ty', 'person', 'work', 'sin', 'out', 'ch', 'dec', 'does', 'say', 'raci', 'ai', 'mc', 'mm', 'tag', 'br', 'dz', 'status'].map(f => s[f] === undefined ? null : s[f]));
// blank = nothing at all changed since it was added (steps from before this rule: no name, nothing filled in, no teams picked)
const blankStep = s => !!s.added && (s.pristine ? s.pristine === stepSig(s)
  : !String(s.t || '').trim() && !s.trg && !s.act && !s.q && !s.where && !s.what && !s.work && !s.person && !s.sin && !s.out && !s.br && !s.dz && !(s.does || []).length && !(s.say || []).length && (s.status || 'changed') === 'changed');
const blankStage = (x, g) => g.added && !g.edited && (g.t || '') === 'New stage' && !x.steps.some(s => s.st === g.id);
function tidyBlank(x, all){
  const open = all ? [] : [x.sel, x.sstep, ...(x.sel && x.sel.startsWith('ind:') ? ['stage:' + x.sel.split(':')[1]] : [])];
  for (let i = x.steps.length - 1; i >= 0; i--) { const s = x.steps[i]; if (blankStep(s) && !open.includes(s.key)) x.steps.splice(i, 1); }
  for (let i = x.stages.length - 1; i >= 0; i--) { const g = x.stages[i]; if (x.stages.length > 1 && blankStage(x, g) && !open.includes('stage:' + g.id)) x.stages.splice(i, 1); }
}
const jxCur = () => jx(S.cur);
const ordered = x => [...x.steps.filter(s => s.ph === 'setup'), ...x.stages.flatMap(g => x.steps.filter(s => s.st === g.id))];
const jxStep = key => jxCur().steps.find(s => s.key === key);
const stageOf = (x, id) => x.stages.find(g => g.id === id);
const stageIx = (x, id) => x.stages.findIndex(g => g.id === id) + 1;
function stepNum(x, s){
  const same = x.steps.filter(y => y.st === s.st);
  return s.st === 0 ? 'Step ' + (same.indexOf(s) + 3) : stageIx(x, s.st) + '.' + (same.indexOf(s) + 1);
}
function jSum(jid){ const sp = jspec(jid); const o = jx(jid).sum || {}; const d = (f, def) => o[f] != null ? o[f] : def;
  const jb = typeof jbState === 'function' ? jbState(jid) : null; const au = jb ? ((jb.f.aud || {}).v || []).join(', ') : '';
  return {purpose: d('purpose', sp.purpose), audience: au || d('audience', sp.audience), start: d('start', sp.start), exits: d('exits', (sp.exits || []).join('\n')),
    channels: d('channels', sp.channels), example: d('example', sp.example), type: (jb && jb.type) || d('type', sp.type), tags: d('tags', null), measures: d('measures', null), tagLines: sp.tags || []}; }
function jxCounts(x, ph){
  const st = x.steps.filter(s => !ph || s.ph === ph);
  return {n: st.length, conf: st.filter(s => s.status === 'confirmed').length, changed: st.filter(s => s.status === 'changed').length,
    forum: st.filter(s => s.status === 'forum').length, open: st.filter(s => s.dec === DECIDES_OPEN).length};
}

const TYPE_C = {pull:['#E3F2EA', '#1D6B4F'], push:['#DCEBFA', '#0B4F8A'], indiv:['#EFE8F7', '#5B3591']};
const typeBadge = ty => ty && JTYPES[ty] ? `<span class="dz-type" style="background:${TYPE_C[ty][0]};color:${TYPE_C[ty][1]}">${JTYPES[ty].n}</span>` : '';
const ST_LBL = {proposed:['Proposed', 'st-notyet'], changed:['Changed', 'st-changed'], confirmed:['Roles confirmed', 'st-agreed'], forum:['To forum', 'st-challenged']};
const stBadge = st => `<span class="badge ${ST_LBL[st][1]}">${ST_LBL[st][0]}</span>`;
const decChip = d => d === DECIDES_OPEN ? `<span class="wp dz-open"><i>Decides</i> Open</span>` : d ? `<span class="wp dec"><i>Decides</i> ${esc(d)}</span>` : `<span class="wp dz-open">No one decides yet</span>`;
const rowTitle = k => { try { return rowDef(k).t; } catch (e) { return k; } };
const rowChip = k => `<span class="dz-row" title="${esc(rowTitle(k))}">${esc(rowShort(k))}</span>`;

/* ---------- the journey map: one card per node, by kind (src/journeys.js) ---------- */
const kindOf = s => s.kind || 'step';
const hasTA = s => ['step', 'entry'].includes(kindOf(s));
const isIllus = v => /\d|\b(day|days|week|weeks|month|months|hour|hours|year|years|daily|weekly|monthly|quarterly|threshold|limit)\b/i.test(String(v || ''));
const illus = () => '';   // patch 65: Illustrative tags no longer shown
const legalNote = () => `<span class="legal-n">${ic('shield', 11)} ${LEGAL_NOTE}</span>`;
/* A signal is what the person did, or how long since they last did something. Never a calendar date. */
const CAL_RE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(st|nd|rd|th)?\b|\b\d{1,2}(st|nd|rd|th)?\s+(of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\b|\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b|\b(on|every)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b|\bon the \d{1,2}(st|nd|rd|th)\b/i;
const isCalDate = v => CAL_RE.test(String(v || ''));
/* What is missing before a node can be saved */
function nodeProblems(x, s){
  const k = kindOf(s); const p = [];
  if (hasTA(s)) { if (!String(s.trg || '').trim()) p.push('a signal'); if (isCalDate(s.trg)) p.push('a signal that is not a calendar date'); }
  if (k === 'entry') { const ins = jbEntryList(x); if (!s.ep) p.push(s.epOther ? 'a name for the entry point' : 'an entry point from the brief'); }
  if (k === 'decision') { if (!String(s.q || '').trim()) p.push('a question'); if ((s.go || []).filter(l => l.to || (l.txt || '').trim()).length < 2) p.push('at least two paths'); }
  if (k === 'exit' && !String(s.where || '').trim()) p.push('where they go');
  if (k === 'burst' && !String(s.what || '').trim()) p.push('what the burst is');
  if (k === 'review') { if (!String(s.often || '').trim()) p.push('how often'); if (!String(s.look || '').trim()) p.push('what to look at'); if (stageIx(x, s.st) !== 5) p.push('to sit in stage 5'); }
  return p;
}
/* A node's name for links and exports */
const nodeName = s => !s ? '' : kindOf(s) === 'exit' ? 'Exit: ' + (s.where || 'where they go') : kindOf(s) === 'decision' ? (s.q || 'Decision?') : (s.t || NODE_KINDS[kindOf(s)].l);
const linkTxt = (x, l) => { const y = l.to && x.steps.find(z => z.key === l.to); return y ? nodeName(y) : (l.txt || '').trim(); };
function nodeLinks(x, s){
  const dec = kindOf(s) === 'decision';
  const L = (s.go || []).map(l => [l.l, linkTxt(x, l), dec ? linkKey(x, l) : '']).filter(r => r[1]); if (!L.length) return '';
  return `<div class="nd-go">${L.map(([l, t, to]) => `<span${to ? ` data-to="${esc(to)}" data-yn="${/^no|not/i.test(l || '') ? 'no' : 'yes'}"` : ''}><span class="nd-gt">${l ? `<b>${esc(l)}</b> ` : ''}→ ${esc(t)}</span></span>`).join('')}</div>`;
}
/* The card a decision path goes to: its saved target, or a card whose name matches the path's text (patch 60) */
const linkKey = (x, l) => { if (l.to && x.steps.some(z => z.key === l.to)) return l.to; const t = (l.txt || '').trim().toLowerCase(); if (!t) return '';
  const y = x.steps.find(z => z.ph === 'run' && nodeName(z).trim().toLowerCase() === t) || x.steps.find(z => z.ph === 'run' && kindOf(z) === 'exit' && ('exit: ' + (z.where || '')).toLowerCase() === t); return y ? y.key : ''; };
/* Arrows from each Yes / No on a decision to the card it goes to, drawn over the board (patch 60) */
function drawDecLinks(){
  document.querySelectorAll('.fl').forEach(fl => {
    const decs = [...fl.querySelectorAll('.nd-dec')].filter(d => d.querySelector('.nd-go [data-to]'));
    let svg = fl.querySelector(':scope > svg.fl-links');
    if (!decs.length) { if (svg) svg.remove(); const t0 = fl.querySelector(':scope > svg.fl-tags'); if (t0) t0.remove(); return; }
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'fl-links'); svg.setAttribute('aria-hidden', 'true'); fl.prepend(svg); }
    const cols = [...fl.querySelectorAll(':scope > .fl-col')];
    // Hide the Yes / No text lines that get an arrow first, so the diamond is measured at its final size
    const plan = decs.map(d => ({d, br: [...d.querySelectorAll('.nd-go [data-to]')].map(e => { const tg = fl.querySelector(`.fl-node[data-k="${CSS.escape(e.dataset.to)}"]`); const ok = !!tg && tg !== d; e.classList.toggle('fl-drawn', ok); return ok ? {e, tg} : null; }).filter(Boolean)}));
    decs.forEach(d => { const go = d.querySelector('.nd-go'); if (go) go.classList.toggle('fl-allin', ![...go.children].some(c => !c.classList.contains('fl-drawn'))); });
    const fr = fl.getBoundingClientRect(); const k = fr.width / (fl.offsetWidth || 1) || 1;
    const P = r => ({l: (r.left - fr.left) / k + fl.scrollLeft, r: (r.right - fr.left) / k + fl.scrollLeft, t: (r.top - fr.top) / k + fl.scrollTop, b: (r.bottom - fr.top) / k + fl.scrollTop});
    let out = `<defs>${['yes', 'no'].map(c => `<marker id="flm-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fl-lk-${c}"/></marker>`).join('')}</defs>`;
    let tags = '';
    const tag = (x, y, t, yn, anchor) => { const w = t.length * 6.6 + 10; const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
      tags += `<g class="fl-tag fl-tag-${yn}"><rect x="${x0}" y="${y - 8}" width="${w}" height="16" rx="3"/><text x="${x0 + w / 2}" y="${y + 3.5}" text-anchor="middle">${esc(t.toUpperCase())}</text></g>`; };
    const pth = (pts, yn) => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) d += `L${pts[i][0]} ${pts[i][1]}`; out += `<path class="fl-lk fl-lk-${yn}" d="${d}" marker-end="url(#flm-${yn})"/>`; };
    plan.forEach(({d, br}) => {
      const dia = P((d.querySelector('.nd-dia') || d).getBoundingClientRect()); const node = P(d.getBoundingClientRect());
      const cx = (dia.l + dia.r) / 2, cy = (dia.t + dia.b) / 2; const col = cols.indexOf(d.closest('.fl-col')); const cr = P(cols[col].getBoundingClientRect());
      const txt = [...d.querySelectorAll('.nd-dia b, .nd-dia i')].flatMap(e => [...e.getClientRects()]).map(P);
      // a side tag sits below its line, or above it when below would cover the diamond's text
      const sideY = (x, y, lab, anchor, up) => { const w = lab.length * 6.6 + 10; const x0 = anchor === 'end' ? x - w : x;
        const hits = yy => txt.some(r => r.l < x0 + w && r.r > x0 && r.t < yy + 8 && r.b > yy - 8);
        const o = up ? [y - 11, y + 11] : [y + 11, y - 11]; return o.find(yy => !hits(yy)) || o[0]; };
      const L = br.map(o => { const b = P(o.tg.getBoundingClientRect()); const ti = cols.indexOf(o.tg.closest('.fl-col')); const yn = o.e.dataset.yn;
        return {b, ti, yn, lab: (o.e.querySelector('b') || {}).textContent || (yn === 'no' ? 'No' : 'Yes'), ty: Math.min(Math.max(cy, b.t + 16), b.b - 16)}; });
      // a point on the diamond's edge, part way from the side corner toward the top (u) or bottom (d)
      const edge = (side, ud) => { const vx = side === 'r' ? dia.r : dia.l; const t = 0.35; const yy = ud === 'u' ? dia.t : dia.b; return [vx + (cx - vx) * t, cy + (yy - cy) * t]; };
      const sideRun = (o, side, pt, off) => { const right = side === 'r'; const gx = right ? o.b.l - off : o.b.r + off; const ex = right ? o.b.l - 1 : o.b.r + 1; const [sx, sy] = pt;
        pth(Math.abs(o.ty - sy) < 2 ? [[sx, sy], [ex, sy]] : [[sx, sy], [gx, sy], [gx, o.ty], [ex, o.ty]], o.yn);
        tag(right ? sx - 2 : sx + 2, sideY(right ? sx - 2 : sx + 2, sy, o.lab, right ? 'end' : 'start', pt.up), o.lab, o.yn, right ? 'end' : 'start'); };
      const bottomRun = (o, gxOff) => { const right = o.ti >= col; const gx = right ? o.b.l - gxOff : o.b.r + gxOff; const ex = right ? o.b.l - 1 : o.b.r + 1; const yb = node.b + 6;
        pth([[cx, dia.b], [cx, yb], [gx, yb], [gx, o.ty], [ex, o.ty]], o.yn); tag(cx + 6, dia.b - 4, o.lab, o.yn, 'start'); };
      let bot = false; const sideUsed = {};
      const below = L.filter(o => o.ti === col && o.b.t >= dia.b - 2).sort((p, q) => p.b.t - q.b.t);
      if (below.length) { const o = below.shift(); bot = true; pth([[cx, dia.b], [cx, o.b.t - 1]], o.yn); tag(cx + 6, dia.b - 4, o.lab, o.yn, 'start'); }
      ['r', 'l'].forEach(side => {
        const grp = L.filter(o => side === 'r' ? o.ti > col : o.ti < col).sort((p, q) => p.ty - q.ty); if (!grp.length) return; sideUsed[side] = 1;
        const vtx = side === 'r' ? [dia.r, cy] : [dia.l, cy];
        if (grp.length === 1) { sideRun(grp[0], side, vtx, 8); return; }
        const [a, b] = grp; const rest = grp.slice(2);
        if (b.ty <= cy + 4) { const u = edge(side, 'u'); u.up = true; sideRun(a, side, u, 12); sideRun(b, side, vtx, 5); }
        else if (a.ty >= cy - 4) { sideRun(a, side, vtx, 5); sideRun(b, side, edge(side, 'd'), 12); }
        else { const u = edge(side, 'u'); u.up = true; sideRun(a, side, u, 8); sideRun(b, side, edge(side, 'd'), 8); }
        rest.forEach(o => { if (!bot) { bot = true; bottomRun(o, 16); } });
      });
      // same column, above (or more than one below): run down the column's free side and come in from that side
      L.filter(o => o.ti === col && !(o.b.t >= dia.b - 2 && bot && !below.includes(o))).filter(o => !(o.b.t >= dia.b - 2) || below.includes(o)).forEach(o => {
        const side = !sideUsed.l ? 'l' : 'r'; sideUsed[side] = 1; const vx = side === 'l' ? dia.l : dia.r; const gx = side === 'l' ? cr.l - 8 : cr.r + 8; const ey = o.b.t + 18;
        pth([[vx, cy], [gx, cy], [gx, ey], [side === 'l' ? o.b.l - 1 : o.b.r + 1, ey]], o.yn); tag(side === 'l' ? vx + 2 : vx - 2, sideY(side === 'l' ? vx + 2 : vx - 2, cy, o.lab, side === 'l' ? 'start' : 'end'), o.lab, o.yn, side === 'l' ? 'start' : 'end'); });
    });
    out += '';
    let top = fl.querySelector(':scope > svg.fl-tags');
    if (!top) { top = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); top.setAttribute('class', 'fl-tags'); top.setAttribute('aria-hidden', 'true'); fl.append(top); }
    [svg, top].forEach(v => { v.setAttribute('width', fl.scrollWidth); v.setAttribute('height', fl.scrollHeight); });
    if (svg.innerHTML !== out) svg.innerHTML = out;
    if (top.innerHTML !== tags) top.innerHTML = tags;
  });
}
(() => { let q = 0; const go = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; drawDecLinks(); }); };
  const mo = new MutationObserver(ms => { if (ms.some(m => !(m.target.closest && m.target.closest('svg.fl-links,svg.fl-tags')) && !(m.target.nodeName === 'svg'))) go(); });
  const start = () => { mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style']}); go(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.addEventListener('resize', go); document.addEventListener('transitionend', go, true); document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('fl')) go(); }, true);
  if (document.fonts) document.fonts.ready.then(go); })();
/* One line per node, for exports */
function nodeLine(x, s){
  const k = kindOf(s); const go = (s.go || []).map(l => (l.l ? l.l + ' → ' : '→ ') + linkTxt(x, l)).filter(v => !/→ $/.test(v)).join('; ');
  if (hasTA(s)) return `Signal: ${s.trg || '(missing)'}.${s.chan ? ' Channel: ' + s.chan + '.' : ''}${s.who ? ' Audience: ' + s.who + '.' : ''}${go ? ' ' + go + (/[.?!]$/.test(go) ? '' : '.') : ''}`;
  if (k === 'decision') return `${s.q || 'Decision?'}${s.wait ? ' (' + s.wait + ')' : ''}. ${go}`;
  if (k === 'exit') return 'Exit: ' + (s.where || '');
  if (k === 'burst') return 'Campaign burst: ' + (s.what || '');
  if (k === 'review') return `Team review: ${s.often || ''}. Look at: ${s.look || ''}.`;
  return '';
}
/* Entry points: a step is tagged with one of the entry points picked in the brief (section 1) */
const jbEntryList = x => { const jid = (x && Object.keys(S.jx || {}).find(k => S.jx[k] === x)) || S.cur; return ((jbState(jid).f.in || {}).v) || []; };
const splitSemi = v => String(v || '').split(/;\s*/).filter(Boolean);
/* Channel options: the channels picked in this journey's brief first, then the rest of the brief's channel list */
const chanOpts = () => { const f = (jbState(S.cur).f.ch || {}).v || []; const base = JB_F.ch.opts.Channels || []; return uniq([...f.filter(v => base.includes(v)), ...base]); };
function epField(s){
  const ins = jbEntryList(); const isE = kindOf(s) === 'entry'; const cur = isE ? s.ep || '' : '';
  const other = isE && (s.epOther || (cur && !ins.includes(cur)));
  return `<label class="nd-chk nd-epchk"><input type="checkbox" ${isE ? 'checked' : ''} data-act-change="ndEpOn"> Add this as an entry point</label>
    ${isE ? `<label class="field nd-epf"><span class="lbl">Entry point <span class="muted">(from the brief)</span></span>
    <select class="sel" data-act-change="ndEp" aria-label="Which entry point"><option value="" ${!cur && !other ? 'selected' : ''} disabled>Pick an entry point…</option>${ins.map(v => `<option value="${esc(v)}" ${!other && v === cur ? 'selected' : ''}>${esc(v)}</option>`).join('')}<option value="__other" ${other ? 'selected' : ''}>Other…</option></select>
    ${other ? `<input class="in" style="margin-top:6px" data-act-change="ndEpTxt" value="${esc(cur)}" placeholder="Name the entry point" aria-label="Other entry point">` : ''}
    ${ins.length ? '' : `<span class="small muted">No entry points in the brief yet. <a class="lnk" data-act="ssSel2">Pick them in section 2</a>, or choose Other.</span>`}</label>` : ''}`;
}
ACT.ndEpOn = t => { const s = ndCur(); if (!s) return; if (t.checked) { s.kind = 'entry'; } else { s.kind = 'step'; s.ep = ''; s.epOther = false; } markEdited(s); ndRe();
  if (t.checked) requestAnimationFrame(() => { const e = $('.dz-ed [aria-label="Which entry point"]'); if (e) e.focus(); }); };
ACT.ndEp = t => { const s = ndCur(); if (!s) return; const o = t.value === '__other'; s.epOther = o; s.ep = o ? '' : t.value; s.kind = 'entry'; markEdited(s); ndRe();
  if (o) requestAnimationFrame(() => { const e = $('.dz-ed [data-act-change="ndEpTxt"]'); if (e) e.focus(); }); };
ACT.ndEpTxt = t => { const s = ndCur(); if (!s) return; s.ep = t.value.trim(); s.epOther = true; s.kind = 'entry'; markEdited(s); ndRe(); };
/* Signal: pick one already used in this journey, or Other… to type a new one */
const sigList = x => uniq(x.steps.map(y => String(y.trg || '').trim()).filter(v => v && !isCalDate(v))).sort((a, b) => a.localeCompare(b));
function sigField(x, s){
  const L = sigList(x); const cur = String(s.trg || '').trim(); const other = s.trgOther || (cur && !L.includes(cur)) || (cur && isCalDate(cur));
  return `<select class="sel ${isCalDate(cur) ? 'err' : ''}" data-act-change="ndSig" aria-label="Signal"><option value="" ${!cur && !other ? 'selected' : ''}>Pick a signal…</option>${L.map(v => `<option value="${esc(v)}" ${!other && v === cur ? 'selected' : ''}>${esc(v)}</option>`).join('')}<option value="__other" ${other ? 'selected' : ''}>Other…</option></select>
    ${other ? `<input class="in ${isCalDate(cur) ? 'err' : ''}" style="margin-top:6px" data-act-change="ndF" data-f="trg" value="${esc(cur)}" placeholder="What the person did, or how long since they last did something" aria-label="Other signal">` : ''}`;
}
ACT.ndSig = t => { const s = ndCur(); if (!s) return; const o = t.value === '__other'; s.trgOther = o; s.trg = o ? '' : t.value; markEdited(s); ndRe();
  if (o) requestAnimationFrame(() => { const e = $('.dz-ed [aria-label="Other signal"]'); if (e) e.focus(); }); };
function nodeBox(x, s){
  const on = x.sel === s.key; const k = kindOf(s); const bad = nodeProblems(x, s);
  const base = `data-act="jxSel" data-k="${esc(s.key)}" role="button" tabindex="0" data-drag="run" title="Click to edit. Drag to move it."`;
  const del = `<button class="fl-x" data-act="jxDelK" data-k="${esc(s.key)}" title="Remove" aria-label="Remove ${esc(nodeName(s))}">×</button>`;
  const warn = bad.length ? `<div class="nd-warn">Needs ${esc(bad.join(', '))}</div>` : '';
  if (k === 'decision') return `<div class="node fl-node nd-dec ${on ? 'on' : ''} ${bad.length ? 'bad' : ''}" ${base}>${del}
    <div class="nd-dia"><b>${esc(s.q || 'New decision')}</b>${s.wait ? `<i>${esc(s.wait)}</i>` : ''}</div>${s.wait && isIllus(s.wait) ? `<div class="nd-c">${illus()}</div>` : ''}${nodeLinks(x, s)}${warn}</div>`;
  if (k === 'exit') return `<div class="node fl-node nd-exit ${on ? 'on' : ''} ${bad.length ? 'bad' : ''}" ${base}>${del}<span class="nd-xl">Exit</span> ${esc(s.where || 'Where they go')}${isIllus(s.where) ? ' ' + illus() : ''}${warn}</div>`;
  if (k === 'burst') return `<div class="node fl-node nd-burst ${on ? 'on' : ''} ${bad.length ? 'bad' : ''}" ${base}>${del}<span class="nd-bl">Campaign burst</span><div>${esc(s.what || 'What the burst is')}${isIllus(s.what) ? ' ' + illus() : ''}</div>${warn}</div>`;
  const review = k === 'review';
  return `<div class="node fl-node nd-step ${review ? 'nd-review' : ''} ${on ? 'on' : ''} ${s.added ? 'added' : ''} ${bad.length ? 'bad' : ''}" ${base}>
    ${del}
    ${k === 'entry' ? `<span class="nd-etag" title="${esc(s.ep ? 'Entry point from the brief: ' + s.ep : 'Entry point')}">Entry point</span>` : ''}
    <div class="bd"><span class="fl-num">${esc(stepNum(x, s))}</span>${review ? '<span class="nd-rtag">Team review</span>' : ''}${s.status === 'changed' ? stBadge('changed') : ''}</div>
    <b>${esc(s.t || (review ? 'Team review' : 'New step'))}</b>
    ${review ? `<div class="nd-ta"><span><i>Team review:</i> ${esc(s.often || '—')}${isIllus(s.often) ? ' ' + illus() : ''}</span><span><i>Look at:</i> ${esc(s.look || '—')}</span></div>`
      : `<div class="nd-ta"><span><i>Signal:</i> ${esc(s.trg || '—')}${isIllus(s.trg) ? ' ' + illus() : ''}</span>${s.chan ? `<span><i>Channel:</i> ${esc(s.chan)}</span>` : ''}${s.who ? `<span><i>Audience:</i> ${esc(s.who)}</span>` : ''}</div>`}
    ${s.legal ? `<div class="nd-c">${legalNote()}</div>` : ''}${nodeLinks(x, s)}${warn}${indPills(x, s)}</div>`;
}
const stepCard = nodeBox;
function parseBranch(br){
  const m = String(br || '').match(/^(.*?\?)\s*Yes\s*→?\s*(.*?)\.?\s*No\s*→?\s*(.*)$/);
  return m ? {q: m[1], yes: m[2].replace(/\.$/, ''), no: m[3].replace(/\.$/, '')} : {q: br, yes: '', no: ''};
}
/* A step's decision fork. s.dz = {q, yes, no} once edited in the decision editor; otherwise parsed from the
   branch text (s.br). s.br is kept in the same "Question? Yes → X. No → Y." form so exports keep working. */
function branchOf(s){
  if (s.dz) { const q = (s.dz.q || '').trim(); return {q: q ? q.replace(/\?*$/, '?') : '', yes: s.dz.yes || '', no: s.dz.no || '', isNew: !q}; }
  return s.br ? parseBranch(s.br) : null;
}
const brText = d => { const q = (d.q || '').trim(); if (!q && !d.yes && !d.no) return '';
  return `${q ? q.replace(/\?*$/, '?') : 'Decision?'} Yes → ${(d.yes || '').trim() || 'next step'}. No → ${(d.no || '').trim() || 'next step'}.`; };

/* ---------- Cancel: undo what was changed in the open step since it was opened (or last saved) ---------- */
let EDIT = {};
const editObj = key => key === 'jb' ? jbState(S.cur) : key === 'aud' ? audState(S.cur) : key === 'tailor' ? tailor(S.cur) : jxCur().steps.find(y => y.key === key);
function editBase(key){ if (EDIT.jid === S.cur && EDIT.key === key) return; const o = editObj(key); EDIT = {jid: S.cur, key, json: o ? JSON.stringify(o) : null}; }
function editMark(){ if (EDIT.jid !== S.cur || !EDIT.key) return; const o = editObj(EDIT.key); EDIT.json = o ? JSON.stringify(o) : null; EDIT.isNew = false; }
function editDirty(){ if (EDIT.jid !== S.cur || !EDIT.key) return false; if (EDIT.isNew) return true; const o = editObj(EDIT.key); return !!o && JSON.stringify(o) !== EDIT.json; }
function updCancel(){ $$('[data-act="edCancel"]').forEach(b => { b.disabled = !editDirty(); }); }
const cancelBtn = (lg) => `<button class="btn ghost ${lg ? 'lg' : ''}" data-act="edCancel" ${editDirty() ? '' : 'disabled'} title="Undo the changes made to this step since you opened or last saved it">${EDIT.isNew ? 'Cancel new step' : 'Cancel'}</button>`;
ACT.edCancel = t => { const x = jxCur(); if (!EDIT.key || EDIT.jid !== S.cur) return; const k = EDIT.key;
  if (EDIT.isNew) { const s = jxStep(k); EDIT = {}; if (s) { x.sel = null;
      keepRefs(x, () => x.steps.splice(x.steps.indexOf(s), 1)); }
    save(); rerender(); PAGES.journey.after(); toast('New step cancelled', {undo: true}); return; }
  if (!editDirty()) return;
  const was = JSON.parse(EDIT.json);
  if (k === 'jb') x.jb = was; else if (k === 'aud') x.aud = was; else if (k === 'tailor') x.sum = was;
  else { const s = jxStep(k); if (!s) return; const st = s.st; Object.keys(s).forEach(f => delete s[f]); Object.assign(s, was, {st}); }
  OTHER.forEach(o => { if (o.startsWith(k + '|') || o.startsWith('tl' + S.cur + '|')) OTHER.delete(o); });
  jxRe(); toast(k === 'jb' ? 'Changes to the brief cancelled' : 'Changes to this step cancelled', {undo: true}); };

/* ---------- the editor panel ---------- */
function teamChips(field, s, list){
  return `<div class="chips">${list.map(t => `<span class="chip sm round ${(s[field] || []).includes(t) ? 'on' : ''}" data-act="jxTog" data-f="${field}" data-v="${esc(t)}" title="${esc(TEAM_NOTE[t] || '')}">${esc(t)}</span>`).join('')}</div>`;
}
const stepSel = (s, f, lab, opts, none) => selBox({v: s[f], opts, act:'jxPick', txt:'jxF', f, key: s.key, lab, none});
/* ---------- the editor panel: fields by kind ---------- */
const REVIEW_OFTEN = ['Weekly', 'Every two weeks', 'Monthly', 'Quarterly', 'After each event'];
const linkTargets = (x, s) => ordered(x).filter(y => y.key !== s.key).map(y => [y.key, (kindOf(y) === 'decision' ? '◆ ' : '') + nodeName(y)]);
function linkRows(x, s, decision){
  const L = s.go || []; const T = linkTargets(x, s);
  const row = (l, i) => `<div class="nd-lrow">${decision ? `<input class="in nd-ll" value="${esc(l.l || '')}" data-act-change="ndLink" data-i="${i}" data-f="l" placeholder="Path label" aria-label="Path label">` : ''}
    <select class="sel" data-act-change="ndLink" data-i="${i}" data-f="to" aria-label="Goes to"><option value="">${decision ? 'Goes to…' : 'Leads to…'}</option>${T.map(([k, n]) => `<option value="${esc(k)}" ${l.to === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="__other" ${!l.to && l.txt != null && l.otherOpen ? 'selected' : ''}>Other…</option></select>
    ${!l.to && (l.txt || l.otherOpen) ? `<input class="in" value="${esc(l.txt || '')}" data-act-change="ndLink" data-i="${i}" data-f="txt" placeholder="Where it goes" aria-label="Where it goes">` : ''}
    <button class="lnk" data-act="ndLinkDel" data-i="${i}" ${decision && L.length <= 2 ? 'disabled title="A decision needs at least two paths"' : ''} aria-label="Remove this link">${ic('trash', 12)}</button></div>`;
  return `<div class="field"><span class="lbl">${decision ? 'Paths (at least two)' : 'Leads to'}</span>${L.map(row).join('') || '<div class="small muted">Nothing yet.</div>'}
    <button class="lnk" data-act="ndLinkAdd" style="margin-top:6px">${ic('plus', 11)} ${decision ? 'Add a path' : 'Add a link'}</button></div>`;
}
const ndIn = (s, f, lab, ph, ta) => ta ? `<label class="field"><span class="lbl">${lab}</span><textarea class="ta" style="min-height:56px" data-act-change="ndF" data-f="${f}" placeholder="${esc(ph || '')}">${esc(s[f] || '')}</textarea></label>`
  : `<label class="field"><span class="lbl">${lab}</span><input class="in" data-act-change="ndF" data-f="${f}" value="${esc(s[f] || '')}" placeholder="${esc(ph || '')}"></label>`;
function stepEditorPanel(x){
  if (x.sel && x.sel.startsWith('stage:')) return stageEditorPanel(x, +x.sel.slice(6));
  if (x.sel && x.sel.startsWith('ov:')) x.sel = null;   // Dec 11: journey overlaps removed
  if (x.sel === 'loop') return loopEditorPanel(x);
  if (x.sel && x.sel.startsWith('ind:')) x.sel = null;
  const s = x.steps.find(y => y.key === x.sel);
  if (s) editBase(s.key);
  if (!s) return `<div class="card dz-ed"><div class="h3">Pick a box</div><div class="sub" style="margin-top:6px">Click any card in the journey to change it. Click a stage heading to change its name or goal. Use the add buttons under each stage to add a step, a decision, an exit or a campaign burst, and a team review in stage 5. To make a step an entry point, open it and pick one of the brief's entry points. Drag a card to move it within or across stages.</div>
    <div class="dz-key" style="margin-top:12px"><div class="small">${esc(SIGNAL_HELP)}</div></div></div>`;
  const k = kindOf(s); const st = stageOf(x, s.st); const si = stageIx(x, s.st); const bad = nodeProblems(x, s);
  const kinds = Object.keys(NODE_KINDS).filter(v => v !== 'entry' && (v !== 'review' || si === 5 || k === 'review'));   // an entry point is a step with the entry tag
  const chs = (s.tools || []);
  let body = '';
  if (hasTA(s)) body = `${ndIn(s, 't', 'Title', 'What this step is called')}
      ${epField(s)}
      <label class="field"><span class="lbl">Signal <span class="req">required</span></span><span class="fhint">What the person does, or what changes, that starts this step</span>${sigField(x, s)}</label>
      ${isCalDate(s.trg) ? '<div class="nd-err">A signal is never a calendar date. Say what the person did, or how long since they last did something.</div>' : ''}
      ${isIllus(s.trg) ? `<div class="small">${illus()} Timings and thresholds are placeholders.</div>` : ''}
      ${linkRows(x, s, false)}
      <label class="nd-chk"><input type="checkbox" ${s.legal ? 'checked' : ''} data-act-change="ndLegal"> A consent or approval point (shows "${LEGAL_NOTE}")</label>`;
  else if (k === 'decision') body = `${ndIn(s, 'q', 'Question', 'e.g., Registered?')}
      ${ndIn(s, 'wait', 'Signal or wait', 'e.g., watch for 14 days')}${s.wait && isIllus(s.wait) ? `<div class="small">${illus()} Timings are placeholders.</div>` : ''}
      ${linkRows(x, s, true)}`;
  else if (k === 'exit') body = ndIn(s, 'where', 'Exit: where they go', 'e.g., Back to their usual nurture');
  else if (k === 'burst') body = `${ndIn(s, 'what', 'What the burst is', 'A time-bound campaign that plugs into the journey, then out', true)}<div class="small muted">A campaign burst needs no signal or action.</div>`;
  else if (k === 'review') body = `${ndIn(s, 't', 'Title', 'e.g., Journey readout')}<div class="small muted" style="margin-bottom:8px">The team's step, not the person's.</div>
      <div class="field">${msBox('ndMs', 'often', REVIEW_OFTEN, s.often ? s.often.split(/;\s*/) : [], 'Team review (how often)', 'nd-often')}</div>
      ${ndIn(s, 'look', 'Look at (what to review)', 'e.g., What worked, what to change')}`;
  const ca = ['step', 'entry'].includes(k) ? `<div class="field">${msBox('ndMs', 'chan', chanOpts(), splitSemi(s.chan), 'Channel', 'nd-chan')}</div><div class="field">${msBox('ndMs', 'who', JB_F.aud.opts, splitSemi(s.who), 'Audience', 'nd-who')}</div>` : '';
  const pills = ['step', 'entry', 'review'].includes(k) ? `${ca}<div class="field">${msBox('ndMs', 'tools', toolOpts(), chs, 'Technology & data', 'nd-tools')}</div>${ndIn(s, 'ai', 'How AI could assist (optional)', 'e.g., Suggests the next best content')}` : '';
  return `<div class="card dz-ed">
    <div class="row between" style="align-items:flex-start;gap:10px"><div><div class="lbl" style="color:${st ? st.c : '#5B6472'}">Stage ${si} · ${esc(st ? tc(st.t) : '')}${hasTA(s) || k === 'review' ? ' · ' + esc(stepNum(x, s)) : ''}</div>
      <div class="h3" style="font-size:19px;margin-top:4px">${esc(nodeName(s))}</div></div>${s.status === 'changed' ? stBadge('changed') : ''}</div>
    <div class="dz-form">
      <label class="field"><span class="lbl">Kind</span><select class="sel" data-act-change="ndKind">${kinds.map(v => `<option value="${v}" ${v === (k === 'entry' ? 'step' : k) ? 'selected' : ''}>${NODE_KINDS[v].l}</option>`).join('')}</select></label>
      ${body}
      ${pills}
      ${bad.length ? `<div class="nd-err" role="alert">Can't be saved yet. It needs ${esc(bad.join(', '))}.</div>` : ''}
    </div>
    <div class="row between dz-foot">
      <div class="row" style="gap:6px"><button class="btn ghost sm" data-act="jxMove" data-d="-1" title="Move earlier">↑</button><button class="btn ghost sm" data-act="jxMove" data-d="1" title="Move later">↓</button>${cancelBtn()}</div>
      <div class="row" style="gap:6px"><button class="btn danger sm" data-act="jxDel">${ic('trash', 12)} Delete</button><button class="btn agree sm" data-act="ndSave" ${bad.length ? 'aria-disabled="true"' : ''}>${ic('check', 12)} Save</button></div>
    </div></div>`;
}
function loopEditorPanel(x){
  const sp = aoSpec(S.cur) || {};
  return `<div class="card dz-ed"><div class="lbl" style="color:#0F7D8C">Always on</div><div class="h3" style="font-size:19px;margin-top:4px">The loop from stage 5 back to stage 1</div>
    <div class="dz-form"><label class="field"><span class="lbl">One-line note</span><input class="in" data-act-change="jxLoop" value="${esc(x.loop != null ? x.loop : sp.loop || '')}" placeholder="e.g., Runs every day for anyone. Results reshape audience and rules."></label></div>
    <div class="row dz-foot" style="justify-content:flex-end"><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div></div>`;
}
function stageEditorPanel(x, id){
  const g = stageOf(x, id); if (!g) return '';
  const i = x.stages.indexOf(g); const n = x.steps.filter(s => s.st === id).length;
  const decOpts = uniq([...ROLE_TEAMS.filter(t => t !== 'AI agents'), DECIDES_OPEN]);
  return `<div class="card dz-ed"><div class="lbl" style="color:${g.c}">Stage ${i + 1} · ${n} step${n === 1 ? '' : 's'}</div><div class="h3" style="font-size:19px;margin-top:4px">${esc(tc(g.t))}</div>
    <div class="dz-form">
      ${selBox({v: g.t, opts: KNOWN.stageNames, act:'stPick', txt:'stF', f:'t', key:'stage' + id, lab:'Stage name'})}
      <label class="field"><span class="lbl">Goal for this stage <span class="muted">(this journey)</span></span><input class="in" data-act-change="stF" data-f="goal" value="${esc(g.goal || '')}" placeholder="One line: what this stage is for"></label>
      <label class="field"><span class="lbl">Short description</span><input class="in" data-act-change="stF" data-f="sub" value="${esc(g.sub || '')}"></label>
      <label class="field"><span class="lbl">Measure for this stage</span><input class="in" data-act-change="stF" data-f="kpi" value="${esc(g.kpi != null ? g.kpi : (g.id <= 5 ? ((JOURNEYS[J(S.cur).from || S.cur] || {}).kpis || [])[g.id] || '' : ''))}" placeholder="e.g., Entries, time to first touch"></label>
      <label class="field"><span class="lbl">What happens in this stage</span><textarea class="ta" style="min-height:56px" data-act-change="stF" data-f="covers">${esc(g.covers || '')}</textarea></label>
    </div>
    <div class="row between dz-foot"><div class="row" style="gap:6px"><button class="btn ghost sm" data-act="stMove" data-d="-1" ${i > 0 ? '' : 'disabled'} title="Move left">←</button><button class="btn ghost sm" data-act="stMove" data-d="1" ${i < x.stages.length - 1 ? '' : 'disabled'} title="Move right">→</button></div>
      <div class="row" style="gap:6px"><button class="btn ghost sm" data-act="stAdd" data-after="${id}">${ic('plus', 12)} Add a stage after</button><button class="btn ghost sm" data-act="stDel" ${x.stages.length > 1 ? '' : 'disabled'}>${ic('trash', 12)} Delete stage</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div></div></div>`;
}

/* Journey checks: at least one entry point and one exit, no "END", a team review in stage 5, every step complete */
function journeyChecks(x){
  const N = x.steps; const out = [];
  if (!N.some(s => kindOf(s) === 'entry')) out.push('Tag at least one card as an entry point (pick it from the brief).');
  if (!N.some(s => kindOf(s) === 'exit')) out.push('Add at least one exit.');
  if (N.some(s => /^\s*end\s*$/i.test(s.t || '') || /^\s*end\s*$/i.test(s.where || ''))) out.push('Replace "END" with an exit that says where people go.');
  const last = x.stages[x.stages.length - 1];
  if (!N.some(s => kindOf(s) === 'review' && stageIx(x, s.st) === 5)) out.push('Add a team review in stage 5.');
  const bad = N.filter(s => nodeProblems(x, s).length); if (bad.length) out.push(bad.length + ' card' + (bad.length === 1 ? '' : 's') + ' still need' + (bad.length === 1 ? 's' : '') + ' details: ' + bad.map(nodeName).join(', ') + '.');
  return out;
}
function progressLine(x){
  const c = journeyChecks(x);
  return `<div class="dz-prog ${c.length ? 'warn' : 'ok'}">${c.length ? `<span class="dz-o"><b>Journey checks</b></span>${c.map(t => `<span>${esc(t)}</span>`).join('')}` : `<span><b>✓ Journey checks pass</b> · entry point, exit, team review in stage 5, and every step has a signal and an action</span>`}<span class="muted">${x.saved ? 'Saved ' + esc(x.saved) : 'Not saved yet'}</span></div>`;
}
const ADD_KINDS = [['step', 'Step'], ['decision', 'Decision'], ['exit', 'Exit'], ['burst', 'Campaign burst']];
function runBoard(j, x){
  const n = x.stages.length; const sp = aoSpec(j.id) || {};
  return `${indToggle()}
    <div class="fl" style="grid-template-columns:repeat(${n},minmax(var(--colmin,176px),1fr)) 96px">${x.stages.map((g, i) => {
      const steps = x.steps.filter(s => s.st === g.id); const sel = x.sel === 'stage:' + g.id; const five = i + 1 === 5;
      return `<div class="fl-col"><div class="fl-shw">${n > 1 ? `<button class="fl-sx" data-act="stDelK" data-id="${g.id}" title="Delete this stage" aria-label="Delete stage ${esc(g.t)}">×</button>` : ''}<button class="stagehd fl-sh ${sel ? 'on' : ''}" style="background:${g.c}" data-act="jxSel" data-k="stage:${g.id}" title="Click to change the name or goal">${i + 1} ${esc(tc(g.t))}<span class="fl-ed">${ic('edit', 11)}</span></button></div>
        <button class="kpi fl-kpi fl-goal" data-act="jxSel" data-k="stage:${g.id}" title="Goal for this stage. Click to edit it."><span class="lbl">Goal</span> ${esc(g.goal || 'Add a goal for this stage')}</button>
        <div class="fl-steps" data-st="${g.id}">${steps.length ? flGap(g.id, 0, true) : ''}${steps.map((s, k) => `${k ? flGap(g.id, k) : ''}${nodeBox(x, s)}`).join('')}
          ${steps.length ? flGap(g.id, steps.length, false, true) : flGap(g.id, 0, false, true)}
          <div class="fl-adds nd-adds"><span class="lbl">Add</span>${ADD_KINDS.map(([kd, l]) => `<button class="chip sm" data-act="jxAdd" data-st="${g.id}" data-kind="${kd}">+ ${l}</button>`).join('')}${five ? '<button class="chip sm nd-addrev" data-act="jxAdd" data-st="' + g.id + '" data-kind="review">+ Team review</button>' : ''}</div></div></div>`; }).join('')}
      <button class="node fl-add fl-addst" data-act="stAdd" data-after="${x.stages[n - 1] ? x.stages[n - 1].id : ''}">${ic('plus', 14)} Add a stage</button></div>
    <button class="fl-loop ao-loop" data-act="jxSel" data-k="loop" title="The always-on loop: click to edit its note"><span class="ao-arr" aria-hidden="true">↺</span><b>Always on</b> ${esc(x.loop != null ? x.loop : sp.loop || 'Results from stage 5 feed back into stage 1.')}<span class="ao-to">stage 5 → stage 1</span></button>`;
}
/* =================== THE JOURNEY PAGE: set it up · journey · outputs =================== */
const secs = () => { S.secs = S.secs || {setup:true, flow:false, out:false}; if (S.secs.setup && S.secs.flow) S.secs.flow = false; return S.secs; };
/* Patch 82: how complete each section is, and where the person left off */
const pctOf = (a, n) => n ? Math.round(100 * a / n) : 100;
function secProg(id, jid){
  const x = jx(jid); const jb = jbState(jid);
  // team roles sit with the section they belong to: brief-section roles in Set It Up, run-and-refine roles in The Journey
  const roles = run => { const ss = twSets().filter(t => twIsRun(t.n) === run); const sv = ss.filter(t => twState(jb, t.n).saved).length; return {a: sv, n: ss.length, chip: {l: run ? 'Run roles reviewed' : 'Team roles reviewed', v: sv + ' of ' + ss.length, ok: sv >= ss.length}}; };
  if (id === 'setup') { const parts = JB_SECS.map(s => { const fs = jbShown(jb, s).filter(f => !f.opt); const a = fs.filter(f => jbAnswered(jb, f)).length; return {l: s.n + ' ' + s.t, a, n: fs.length}; });   // patch 89: counts, no percentages
    const r = roles(false); const a = parts.reduce((k, p) => k + p.a, 0) + r.a, n = parts.reduce((k, p) => k + p.n, 0) + r.n;
    return {pct: pctOf(a, n), parts: parts.map(p => ({l: p.l, v: p.a + ' of ' + p.n, ok: p.a >= p.n})).concat([r.chip])}; }
  if (id === 'flow') { const N = x.steps; const cards = N.filter(s => !nodeProblems(x, s).length).length; const r = roles(true);
    const checks = [['Entry point', N.some(s => kindOf(s) === 'entry')], ['Exit', N.some(s => kindOf(s) === 'exit')], ['Exits say where people go', !N.some(s => /^\s*end\s*$/i.test(s.t || '') || /^\s*end\s*$/i.test(s.where || ''))], ['Team review in stage 5', N.some(s => kindOf(s) === 'review' && stageIx(x, s.st) === 5)]];
    const a = checks.filter(c => c[1]).length + cards + r.a, n = checks.length + N.length + r.n;
    return {pct: pctOf(a, n), parts: checks.map(([l, ok]) => ({l, v: ok ? 'Done' : 'To do', ok})).concat([{l: 'Cards with details', v: cards + ' of ' + N.length, ok: cards >= N.length}, r.chip])}; }
  return null;   // Our journey on a page is the output, so it has nothing to complete (patch 84)
}
function leftOff(id, jid){
  const x = jx(jid); if (!x.leftSec) return id === 'setup' ? '<span class="sec-left start">Start here</span>' : '';
  if (x.leftSec !== id) return '';
  const b = id === 'setup' && JB_SECS[(+x.jbSec || 1) - 1];
  return `<span class="sec-left">⚑ Where you left off${b ? ' · ' + esc(b.n + '. ' + b.t) : ''}</span>`;
}
function section(id, n, title, sub, body, extra){
  const open = secs()[id]; const jid = S.cur;   // patch 90: no progress pills (secProg kept for reuse)
  return `<section class="sec ${open ? 'open' : ''} ${!open && jx(jid).leftSec === id ? 'sec-isleft' : ''}" id="sec-${id}"><div class="sec-h"><button class="sec-btn" data-act="secTog" data-s="${id}" aria-expanded="${open}">
      <span class="sec-burger">${ic('menu', 18)}</span><span class="sec-n">${n}</span><span class="sec-t">${title}</span>${open ? '<span class="sec-here">You are here</span>' : leftOff(id, jid)}<span class="sec-sub">${sub}</span>
      <span class="sec-chev sec-chev-r">${open ? 'Close ▾' : 'Open ▸'}</span></button>${extra || ''}</div>
    ${open ? `<div class="sec-b">${body()}</div>` : ''}</section>`;
}
/* Sections open one at a time (opening one closes the others), so the page stays short. */
const onlySec = id => { const o = secs(); Object.keys(o).forEach(k => o[k] = k === id); };
/* Opening Set It Up always starts at section 1 of the brief (patch 58) */
const setupFirst = jid => { const x = jx(jid || S.cur); if (x) { x.jbSec = 1; MS_OPEN = null; JB_OTHER = null; } };
ACT.secTog = t => { const o = secs(); const id = t.dataset.s; if (o[id]) o[id] = false; else { onlySec(id); if (id === 'setup' && jxCur().leftSec !== 'setup') setupFirst(); else MS_OPEN = JB_OTHER = null; S.jump = 'sec-' + id; } save(); rerender(); PAGES.journey.after(); };
const openSec = (id, jid) => { onlySec(id); if (id === 'setup') setupFirst(jid); S.jump = 'sec-' + id; save(); go('journey/' + jid); };

PAGES.journey = {
  w: 1600, maxW: Infinity, journey: true, title: p => 'Journey · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id);
    if (x.sel && !x.sel.startsWith('stage:') && !x.sel.startsWith('ind:') && !jxStep(x.sel)) x.sel = null;
    if (x.sel && x.sel.startsWith('ind:') && !stageOf(x, +x.sel.split(':')[1])) x.sel = null;
    const op = Object.keys(secs()).find(k => secs()[k]); if (op && x.leftSec !== op) { x.leftSec = op; save(); }
    return header('journey') + `<div class="jw">
      <div class="row between" style="align-items:center;gap:16px"><div style="font-size:26px;font-weight:700;color:#0B2E59"><span class="jname-l">Journey Name:</span> ${esc(tc(j.name))}<span class="alwayson">● Always on</span></div>
        <div class="row" style="gap:8px"><button class="btn" data-act="jxSave">Save the journey</button></div></div>
      ${region('prog', () => '')}
      <div class="jsecs">
        ${section('setup', 1, 'Set It Up', 'Once per journey · the joint brief, in five sections', () => region('setupboard', () => jbSection(j, jxCur())))}
        ${section('flow', 2, 'The Journey', 'Always on · click a card to edit it, drag to move it', () => flowSection(j, jxCur()))}
        ${section('out', 3, 'Designed Journey Output', 'What we built and decided, ready to share', () => outputSection(j, jxCur()), opButtons())}
      </div>
      <div class="row" style="gap:14px;justify-content:flex-end;margin-top:14px"><a class="lnk" data-act="jxResetAll">Start this journey again</a></div></div>`;
  },
  after(){ if (S.jump) { const e = document.getElementById(S.jump); S.jump = null; if (e) setTimeout(() => e.scrollIntoView({block:'start'}), 30); } }
};
PAGES.setup = {w: 1600, journey: true, title: 'Set it up', render(p){ setTimeout(() => openSec('setup', J(p[0]).id), 0); return ''; }};
PAGES.output = {w: 1600, journey: true, title: 'Designed Journey Output', render(p){ setTimeout(() => openSec('out', J(p[0]).id), 0); return ''; }};

/* ---------- 1 Set it up: the joint brief (src/brief.js). The audience and tailoring data below feed the exports of older answers. ---------- */
function audState(jid){
  const x = jx(jid); if (x.aud) return x.aud;
  const j = J(jid); const key = JSPEC[jid] ? jid : j.from || '';
  x.aud = clone(AUD_DEFAULT[key] || {segs:[], people:[], known:[]}); return x.aud;
}
function audSummary(jid){
  const a = audState(jid); if (!a.segs.length) return '';
  return a.segs.map(id => AUD_SEG[id].n).join(', ') + (a.people.length && a.segs.some(id => AUD_SEG[id].g === 'advisor') ? '. People: ' + a.people.join(', ').toLowerCase() : '') + (a.known.length ? '. ' + (a.known.length > 1 ? 'Known and unknown visitors' : a.known[0] + 's') : '');
}
/* tailoring: options drawn from the three journeys */
const CONTENT_OPTS = ['Gated guide', 'Tool or calculator', 'Subscription', 'Topic articles and insights', 'Market outlook', 'Webinar or event invitation', 'Session recordings', 'Session takeaways', 'Meeting recap', 'Pre-approved topic modules'];
const SALES_OPTS = ['A Sales alert when engagement passes an agreed level', 'Sales takes over named accounts; marketing supports', 'Sales activity starts the journey', 'Sales does not step in'];
const FOLLOW_OPTS = ['30 days', '60 days', '90 days', '6 months', 'Until Sales takes over', 'No end date'];
const RULE_OPTS = uniq(Object.values(JSPEC).flatMap(sp => sp.rules || []));
const TAILOR_DEF = {
  u2k:{content:['Gated guide', 'Subscription', 'Topic articles and insights'], sales: SALES_OPTS[0], follow:'60 days'},
  event:{content:['Webinar or event invitation', 'Session recordings', 'Session takeaways'], sales: SALES_OPTS[1], follow:'6 months'},
  sales:{content:['Meeting recap', 'Pre-approved topic modules', 'Market outlook'], sales: SALES_OPTS[2], follow:'30 days'}
};
function tailor(jid){
  const x = jx(jid); const o = x.sum = x.sum || {}; const sp = jspec(jid); const j = J(jid); const d = TAILOR_DEF[JSPEC[jid] ? jid : j.from] || {content:[], sales:'', follow:''};
  const lib = Object.values(OUTCOME_LIB).flat();
  const def = {example: sp.example || '', type: sp.type || '', start: sp.start || '', exits: (sp.exits || []).join('\n'), channels: sp.channels || '',
    tags: lib.filter(it => (sp.tags || []).some(t => t.includes(it.split(' (')[0]))), measures: (PICK_MEASURES[JSPEC[jid] ? jid : j.from] || []).slice(),
    content: d.content.slice(), sales: d.sales, follow: d.follow, rules: (sp.rules || []).slice()};
  Object.keys(def).forEach(k => { if (o[k] == null) o[k] = clone(def[k]); });
  return o;
}
ACT.ssDone = () => { onlySec('flow'); S.jump = 'sec-flow'; save(); rerender(); PAGES.journey.after(); };

/* ---------- 2 The journey ---------- */
function flowStrip(j){
  const jb = jbState(j.id); const items = jbSumRows(j.id).slice(0, 12);
  // One line by default; the brief summary opens on demand, to save vertical space.
  return `<details class="fl-sumw" ${S.flSum ? 'open' : ''}><summary class="fl-sum" data-act="flSumTog"><span class="lbl" style="margin:0">Brief</span><span class="fl-sumt">${esc([jb.type, jb.team, ((jb.f.act || {}).v || []).join(', ')].filter(Boolean).join(' · '))}</span><span class="fl-sumc">${S.flSum ? 'Hide details' : 'Show details'}</span><button class="lnk" data-act="ssSel2">${ic('edit', 12)} Edit the brief</button></summary>
    <div class="fl-strip">${items.map(([l, v]) => `<div><span class="lbl">${esc(l)}</span><span>${esc(v)}</span></div>`).join('')}</div></details>`;
}
ACT.flSumTog = (t, e) => { if (e && e.target.closest('[data-act="ssSel2"]')) return; S.flSum = !S.flSum; save(); rerender(); };
ACT.ssSel2 = t => { onlySec('setup'); S.jump = 'sec-setup'; save(); rerender(); PAGES.journey.after(); };
/* Dec 11: the draft bar above the map. An empty journey gets a bigger prompt. */
function jdBar(x){
  const empty = !x.steps.filter(s => !jdBlank(s)).length;
  return `<div class="jd-bar ${empty ? 'empty' : ''}"><div><b>${empty ? 'This journey has no cards yet.' : 'Start from the brief'}</b><span>${empty ? 'Fill in the brief, then draft the journey from it. Or add cards to any stage below.' : 'Draft cards from the brief\'s answers: entry points, the ask, follow-up, Sales, exits and the team review.'}${x.drafted ? ' Last drafted ' + esc(x.drafted) + '.' : ''}</span></div>${jbDraftBtn(empty)}</div>`;
}
function flowSection(j, x){
  const sp = jspec(j.id);
  return `${flowStrip(j)}<div class="jgrid ${x.sel ? 'open' : ''}"><div class="jleft">
    ${jdBar(x)}
    <div class="tw-runlink"><div><b>Who does what while it runs</b><span>Proposed roles for watching, tuning and learning, stage by stage. Agree or challenge each one.</span></div><button class="btn ghost sm" data-act="twOpen" data-n="r1">${ic('users', 14)} See who does what</button></div>
    ${region('board', () => runBoard(j, jxCur()))}
  </div><div class="jright" role="complementary" aria-label="Edit the selected box"><button class="jp-x" data-act="jxSel" data-k="" title="Close (Esc)" aria-label="Close the panel">×</button>${region('editor', () => stepEditorPanel(jxCur()))}</div></div>`;
}
/* A slot between steps: hover shows "+" to insert a step there; while dragging, the nearest slot lights up. */
const flGap = (st, at, top, end) => `<span class="fl-v fl-gap ${top ? 'top' : ''} ${end ? 'short end' : ''}" data-st="${st}" data-at="${at}">${end ? '' : `<button class="fl-ins" data-act="jxAdd" data-st="${st}" data-at="${at}" title="Insert a step here" aria-label="Insert a step here">+</button>`}</span>`;
/* ---------- decisions: a Yes/No fork after a step ---------- */
const DZ_COMMON = ['Continue to the next step', 'Stay in nurture', 'Back to the start', 'Hold until a person reviews it', 'Exit the journey'];
function decisionBlock(x, s){
  const b = branchOf(s);
  if (!b) return `<div class="dz-dec"><button class="btn ghost sm" data-act="dzOn">◆ Add a decision after this step</button><span class="small muted">A Yes/No question with where each answer goes.</span></div>`;
  const targets = [...ordered(x).filter(y => y.ph === 'run' && y.key !== s.key).map(y => stepNum(x, y) + ' ' + (y.t || 'New step')), ...DZ_COMMON];
  return `<div class="dz-dec on"><div class="row between"><span class="lbl" style="color:#0A63B0">◆ Decision after this step</span><button class="lnk" data-act="dzDel">${ic('trash', 11)} Remove decision</button></div>
    <datalist id="dz-targets">${targets.map(t => `<option value="${esc(t)}">`).join('')}</datalist>
    <label class="field"><span class="lbl">Question</span><input class="in" data-act-change="dzF" data-f="q" value="${esc(b.q)}" placeholder="e.g., Registered?"></label>
    <div class="dz-2"><label class="field"><span class="lbl">If yes, goes to</span><input class="in" list="dz-targets" data-act-change="dzF" data-f="yes" value="${esc(b.yes)}" placeholder="Pick a step or write it"></label>
      <label class="field"><span class="lbl">If no, goes to</span><input class="in" list="dz-targets" data-act-change="dzF" data-f="no" value="${esc(b.no)}" placeholder="Pick a step or write it"></label></div>
    <label class="field"><span class="lbl">Or start from a known decision</span><select class="sel" data-act-change="dzKnown"><option value="">Choose…</option>${KNOWN.br.map(v => `<option>${esc(v)}</option>`).join('')}</select></label></div>`;
}
const dzSet = (s, d) => { s.dz = {q: d.q || '', yes: d.yes || '', no: d.no || ''}; s.br = brText(s.dz); markEdited(s); };
ACT.dzOn = () => { const s = jxStep(jxCur().sel); if (!s) return; dzSet(s, {}); jxRe(); const e = $('.dz-ed .dz-dec input[data-f="q"]'); if (e) e.focus(); };
ACT.dzF = t => { const s = jxStep(jxCur().sel); if (!s) return; const d = branchOf(s) || {}; d[t.dataset.f] = t.value; dzSet(s, d); jxRe('board', 'prog'); };
ACT.dzKnown = t => { const s = jxStep(jxCur().sel); if (!s || !t.value) return; dzSet(s, parseBranch(t.value)); jxRe(); };
ACT.dzDel = () => { const s = jxStep(jxCur().sel); if (!s) return; s.dz = null; s.br = ''; markEdited(s); jxRe(); toast('Decision removed'); };
/* From the board: fork after the last step in the stage that has no decision yet, or a new step if all have one. */
ACT.dzAdd = t => { const x = jxCur(); const n = +t.dataset.st; const steps = x.steps.filter(y => y.st === n);
  let s = [...steps].reverse().find(y => !branchOf(y));
  if (!s) { ACT.jxAdd(t); s = jxStep(x.sel); if (!s) return; }
  dzSet(s, {}); x.sel = s.key; save(); refresh('board', 'setupboard', 'prog', 'editor');
  const e = $('.dz-ed .dz-dec input[data-f="q"]'); if (e) { e.scrollIntoView({block:'center'}); e.focus(); }
  toast('Decision added after "' + (s.t || 'the new step') + '". Write the question and where each answer goes.'); };

/* ---------- floating "See the flow" button: the canvas from anywhere ---------- */
const FAB_PAGES = new Set(['journey', 'brief', 'decided', 'compare', 'run']);
function updateFab(){
  let b = document.getElementById('flowfab');
  if (!b) { b = document.createElement('button'); b.id = 'flowfab'; b.type = 'button'; b.dataset.act = 'fabOpen'; document.body.appendChild(b); }
  const show = FAB_PAGES.has(R.name);
  b.innerHTML = ic('eye', 24) + '<span class="fab-l">See the flow · ' + esc(tc(J(S.cur).name)) + '</span>';
  b.setAttribute('aria-label', 'See the flow of ' + J(S.cur).name);
  b.classList.toggle('on', show);
}
MODALS.Flow = {
  w: 1560,
  render(){
    const j = J(S.cur); const x = jx(j.id);
    const board = runBoard(j, x).replace(/data-act="jxSel"/g, 'data-act="fabSel"');
    return `<div style="padding:28px 32px 32px"><div class="row between" style="align-items:flex-end;gap:16px;margin-bottom:10px;padding-right:48px"><div><div class="eyebrow">THE JOURNEY</div>
      <h2 class="title" style="font-size:26px;margin:4px 0 0">${esc(tc(j.name))}</h2><div class="sub" style="margin-top:4px">${esc(teamName(audOfJ(j.id)))} · select any box to open it in the journey and edit it</div></div>
      <span class="row" style="gap:8px"><button class="btn ghost" data-act="flowPng">${ic('download', 14)} Picture (PNG)</button><button class="btn" data-act="fabSel" data-k="">Open the journey to edit</button></span></div><div class="fmodal">${board}</div></div>`;
  }
};
ACT.fabOpen = () => openModal('Flow');
ACT.fabSel = t => {
  const k = t.dataset.k || null; closeModal(); const x = jxCur(); const st = k && !k.startsWith('stage:') && jxStep(k);
  if (st && st.ph === 'setup') { x.sstep = k; onlySec('setup'); S.jump = 'sec-setup'; } else { if (k) x.sel = k; onlySec('flow'); S.jump = 'sec-flow'; }
  save(); go('journey/' + S.cur);
};

/* ---------- actions: steps ---------- */
ACT.edMore = () => { S.edMore = !S.edMore; save(); refresh('editor'); };
const markEdited = s => { if (s.status !== 'forum' || s.dec !== DECIDES_OPEN) s.status = 'changed'; };
const tgtKey = t => inSS(t) ? jxCur().sstep : jxCur().sel;
const jxRe = (...r) => { save(); refresh(...(r.length ? r : ['board', 'setupboard', 'prog', 'editor'])); };
ACT.jxSel = t => { const x = jxCur(); const k = t.dataset.k || null; const st = k && jxStep(k);
  if (st && st.ph === 'setup') { x.sstep = k; onlySec('setup'); S.jump = 'sec-setup'; save(); rerender(); PAGES.journey.after(); return; }
  x.sel = k; save(); refresh('board', 'setupboard', 'editor'); };
ACT.jxF = t => { const s = jxStep(tgtKey(t)); if (!s) return; s[t.dataset.f] = t.value; markEdited(s); jxRe('board', 'setupboard', 'prog'); const h = $('.dz-ed .h3'); if (h && t.dataset.f === 't') h.textContent = t.value || 'Untitled step'; };
const FILL = ['ty', 'person', 'work', 'sin', 'out', 'ch', 'dec', 'does', 'say', 'raci', 'ai', 'mc', 'mm', 'tag', 'br', 'dz'];
ACT.jxPick = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return; const f = t.dataset.f; const k = s.key + '|' + f;
  if (t.value === '__other') { OTHER.add(k); refresh('editor', 'setupboard'); const a = $(`${inSS(t) ? '.ss-body' : '.dz-ed'} textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); s[f] = t.value; markEdited(s);
  const tpl = f === 't' && s.ph === 'run' && KNOWN.steps[t.value];
  const fill = () => { FILL.forEach(g => s[g] = tpl[g] === undefined ? undefined : clone(tpl[g])); jxRe(); toast('Filled in from the known step. Change anything that differs for your audience.', {undo: true}); };
  if (tpl && s.added) { fill(); return; }
  jxRe();
  if (tpl) ask('Fill in this step with the details of the known step "' + t.value + '"? Its roles are replaced. Keep mine changes only the name.', 'Fill it in', fill, {title: 'Use the known step?', no: 'Keep mine', safe: true, label: 'fill in from a known step'}); };
ACT.jxCh = t => { const s = jxStep(tgtKey(t)); if (!s) return; const a = (s.ch || '').split(/,\s*/).filter(Boolean).map(capF); const v = t.dataset.v;
  s.ch = (a.includes(v) ? a.filter(y => y !== v) : a.concat(v)).join(', '); markEdited(s); jxRe(); msKeep(t); };
ACT.jxStage = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return; const n = +t.value; x.steps.splice(x.steps.indexOf(s), 1); const last = x.steps.map(y => y.st).lastIndexOf(n);
  x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); s.st = n; markEdited(s); jxRe(); };
ACT.jxDec = t => { const s = jxStep(tgtKey(t)); if (!s) return; s.dec = s.dec === t.dataset.v ? '' : t.dataset.v; s.say = s.say.filter(y => y !== s.dec); markEdited(s); jxRe(); };
ACT.jxTog = t => { const s = jxStep(tgtKey(t)); if (!s) return; const f = t.dataset.f, v = t.dataset.v; if (f === 'say' && v === s.dec) { toast(v + ' decides this step, so it already has more than a say'); return; } s[f] = s[f].includes(v) ? s[f].filter(y => y !== v) : s[f].concat(v); markEdited(s); jxRe(); };
ACT.jxRow = t => { const s = jxStep(tgtKey(t)); if (!s) return; const v = t.dataset.v; s.raci = s.raci.includes(v) ? s.raci.filter(y => y !== v) : s.raci.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); markEdited(s); jxRe(); };
const rolesLine = s => `${s.dec === DECIDES_OPEN ? 'Decides: Open' : (s.dec || 'No one') + ' decides'}${s.does.length ? ' · Does the work: ' + s.does.join(', ') : ''}${s.say.length ? ' · Has a say: ' + s.say.join(', ') : ''}`;
ACT.jxConfirm = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s || !s.dec) return;
  if (s.status === 'confirmed') { s.status = 'changed'; jxRe(); return; }
  s.status = 'confirmed'; editMark(); record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Roles confirmed: ' + rolesLine(s), type:'Roles confirmed', step: s.key});
  toast('Roles confirmed and saved to What we decided'); jxRe(); };
ACT.jxForum = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return;
  if (s.status === 'forum') { s.status = 'changed'; jxRe(); return; }
  s.status = 'forum'; editMark(); record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Open: who decides goes to the leadership forum' + '', type:'To forum', step: s.key});
  toast('Sent to the leadership forum'); jxRe(); };
ACT.jxReset = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); const p = proposedSteps(S.cur).find(y => y.key === s.key); if (!p) return;
  if (!stageOf(x, p.st) && p.st) p.st = s.st; x.steps.splice(x.steps.indexOf(s), 1, p); save(); rerender(); toast('Back to the proposed step'); };
function delStep(s, fromSS){ const x = jxCur(); const name = s.t || (s.ph === 'setup' ? 'New set-up step' : 'New step');
  if (fromSS) { const L = ssList(x); const i = L.findIndex(o => o.k === s.key); x.sstep = (L[i + 1] && L[i + 1].k !== s.key ? L[i + 1] : L[i - 1] || L[0]).k; }
  if (x.sel === s.key) x.sel = null;
  keepRefs(x, () => x.steps.splice(x.steps.indexOf(s), 1));
  if (typeof EDIT !== 'undefined' && EDIT.key === s.key) EDIT = {};
  save(); rerender(); PAGES.journey.after(); toast('Deleted "' + name + '"', {undo: true}); }
ACT.jxDel = t => { const s = jxStep(tgtKey(t)); if (s) delStep(s, inSS(t)); };
ACT.jxDelK = t => { const s = jxStep(t.dataset.k); if (s) delStep(s, s.ph === 'setup'); };
/* ---------- actions: nodes, links, the loop ---------- */
const ndCur = () => jxStep(jxCur().sel);
const ndRe = () => jxRe('board', 'prog', 'editor');
ACT.ndF = t => { const s = ndCur(); if (!s) return; s[t.dataset.f] = t.value; markEdited(s); jxRe('board', 'prog');
  if (['trg', 'q', 'wait', 'where'].includes(t.dataset.f)) refresh('editor'); };
ACT.ndLegal = t => { const s = ndCur(); if (!s) return; s.legal = t.checked; markEdited(s); ndRe(); };
ACT.ndMs = t => { const s = ndCur(); if (!s) return; const f = t.dataset.f; const v = t.dataset.v;
  if (f === 'tools') { s.tools = (s.tools || []).includes(v) ? s.tools.filter(y => y !== v) : (s.tools || []).concat(v); }
  else { const a = String(s[f] || '').split(/;\s*/).filter(Boolean); s[f] = (a.includes(v) ? a.filter(y => y !== v) : a.concat(v)).join('; '); }
  markEdited(s); ndRe(); msKeep(t); };
ACT.ndKind = t => { const x = jxCur(); const s = ndCur(); if (!s) return; const k = t.value;
  if (k === 'review' && stageIx(x, s.st) !== 5) { toast('A team review sits in stage 5 only'); refresh('editor'); return; }
  const was = kindOf(s); s.kind = k;
  if (k === 'decision') { if (!s.q) s.q = was === 'step' || was === 'entry' ? '' : ''; s.go = s.go || []; while (s.go.length < 2) s.go.push({l: s.go.length ? 'No' : 'Yes', to:''}); }
  if (k === 'exit' && !s.where) s.where = was === 'step' || was === 'entry' ? (s.t || '') : '';
  if (k === 'exit' || k === 'burst') s.go = [];
  markEdited(s); ndRe(); };
ACT.ndLink = t => { const s = ndCur(); if (!s) return; const i = +t.dataset.i; const f = t.dataset.f; const l = (s.go = s.go || [])[i]; if (!l) return;
  if (f === 'to') { if (t.value === '__other') { l.to = ''; l.otherOpen = true; l.txt = l.txt || ''; } else { l.to = t.value; l.otherOpen = false; l.txt = ''; } }
  else l[f] = t.value;
  markEdited(s); ndRe(); if (f === 'to' && t.value === '__other') requestAnimationFrame(() => { const e = $(`.dz-ed input[data-i="${i}"][data-f="txt"]`); if (e) e.focus(); }); };
ACT.ndLinkAdd = () => { const s = ndCur(); if (!s) return; s.go = (s.go || []).concat({l: kindOf(s) === 'decision' ? '' : '', to:''}); markEdited(s); ndRe(); };
ACT.ndLinkDel = t => { const s = ndCur(); if (!s) return; const i = +t.dataset.i; if (kindOf(s) === 'decision' && (s.go || []).length <= 2) { toast('A decision needs at least two paths'); return; } s.go.splice(i, 1); markEdited(s); ndRe(); };
ACT.ndSave = () => { const x = jxCur(); const s = ndCur(); if (!s) return; const bad = nodeProblems(x, s);
  if (bad.length) { toast("Can't save yet: it needs " + bad.join(', ')); const f = $(`.dz-ed [data-f="${hasTA(s) ? 'trg' : kindOf(s) === 'decision' ? 'q' : kindOf(s) === 'exit' ? 'where' : 'what'}"]`) || $('.dz-ed [aria-label="Signal"]'); if (f) f.focus(); return; }
  s.saved = now(); delete s.pristine; editMark();
  record({screen:'Journey', what: `${J(S.cur).name} · ${NODE_KINDS[kindOf(s)].l} · ${nodeName(s)}`, choice: nodeLine(x, s), type:'Step saved', step: s.key});
  x.sel = null; save(); refresh('board', 'prog', 'editor'); toast('Saved'); };
ACT.jxLoop = t => { const x = jxCur(); x.loop = t.value; save(); refresh('board'); };
function keepRefs(x, fn){
  const run = x.steps.filter(y => y.ph === 'run');
  const before = new Map(run.map(y => [stepNum(x, y) + ' ' + (y.t || 'New step'), y.key])); const byNum = new Map(run.map(y => [stepNum(x, y), y.key]));
  const r = fn();
  const fix = v => { const t = String(v || '').trim(); const num = /^\d+\.\d+$/.test(t);
    const k = num ? byNum.get(t) : before.get(t); const y = k && x.steps.find(z => z.key === k);
    return y ? stepNum(x, y) + (num ? '' : ' ' + (y.t || 'New step')) : v; };
  x.steps.forEach(y => { if (!y.dz && !y.br) return; const d = branchOf(y); if (!d) return; const yes = fix(d.yes), no = fix(d.no);
    if (yes !== d.yes || no !== d.no) { y.dz = {q: d.q || '', yes, no}; y.br = brText(y.dz); } });
  return r;
}
/* Put step s into stage st at position at (0 = first). Set-up steps use st 0. */
function placeStep(x, s, st, at){
  x.steps.splice(x.steps.indexOf(s), 1);
  const same = x.steps.filter(y => y.st === st);
  if (at < same.length) x.steps.splice(x.steps.indexOf(same[at]), 0, s);
  else { const last = same.length ? x.steps.indexOf(same[same.length - 1]) : -1; x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); }
  s.st = st;
}
function moveStep(s, st, at){
  const x = jxCur(); const from = s.st; const was = x.steps.filter(y => y.st === from).indexOf(s);
  if (st === from && (at === was || at === was + 1)) return false;
  if (kindOf(s) === 'review' && stageIx(x, st) !== 5) { toast('A team review stays in stage 5'); return false; }
  if (st === from && at > was) at--;
  keepRefs(x, () => placeStep(x, s, st, at)); markEdited(s); return true;
}
ACT.jxMove = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return; const d = +t.dataset.d;
  const same = x.steps.filter(y => y.st === s.st); const i = same.indexOf(s);
  if (s.ph === 'setup') { if (same[i + d]) moveStep(s, 0, d < 0 ? i - 1 : i + 2); jxRe(); return; }
  const gi = x.stages.findIndex(g => g.id === s.st);
  if (same[i + d]) moveStep(s, s.st, d < 0 ? i - 1 : i + 2);
  else if (x.stages[gi + d]) { const g = x.stages[gi + d]; moveStep(s, g.id, d < 0 ? x.steps.filter(y => y.st === g.id).length : 0); toast('Moved to stage ' + (gi + d + 1) + ' · ' + g.t); }
  jxRe(); };
ACT.jxAdd = t => { const x = jxCur(); const n = +t.dataset.st; const kind = t.dataset.kind || 'step';
  if (kind === 'review' && stageIx(x, n) !== 5) { toast('A team review goes in stage 5'); return; }
  const s = Object.assign(aoNode(['n' + uid(), n, kind, kind === 'decision' ? '' : '', '', '']), {key: 'n' + uid(), t: '', status:'changed', added:true});
  if (kind === 'decision') s.go = [{l:'Yes', to:''}, {l:'No', to:''}];
  if (kind === 'review') s.t = 'Team review';
  const same = x.steps.filter(y => y.st === n);
  const at = t.dataset.at != null && t.dataset.at !== '' ? +t.dataset.at : same.length;
  s.pristine = stepSig(s);
  x.steps.push(s); keepRefs(x, () => placeStep(x, s, n, at)); EDIT = {jid: S.cur, key: s.key, json: null, isNew: true};
  x.sel = s.key; save(); refresh('board', 'prog', 'editor');
  const e = $('.dz-ed [data-f]'); if (e) e.focus();
  toast(NODE_KINDS[kind].l + ' added to stage ' + stageIx(x, n) + '. Fill it in, then Save.'); };

/* Drag and drop: step boxes on the board (into any stage, any position) and set-up steps in the stepper.
   Built on pointer events rather than the browser's drag and drop, which some viewers (hosted
   previews) and touch screens do not pass on. A press that moves less than 6px is an ordinary click. */
let DRAG = null;
const dropMark = el => { $$('.drop-on').forEach(e => { if (e !== el) e.classList.remove('drop-on', 'drop-l', 'drop-r'); }); if (el) el.classList.add('drop-on'); };
function dragSlot(e){
  if (!DRAG) return null;
  const under = document.elementFromPoint(e.clientX, e.clientY); if (!under) return null;
  if (DRAG.kind === 'run') {
    const col = under.closest('.jleft .fl-col'); if (!col) return null;
    const gaps = $$('.fl-gap', col); if (!gaps.length) return null;
    let best = null, bd = Infinity; gaps.forEach(g => { const r = g.getBoundingClientRect(); const d = Math.abs(e.clientY - (r.top + r.height / 2)); if (d < bd) { bd = d; best = g; } });
    return best && {el: best, st: +best.dataset.st, at: +best.dataset.at};
  }
  const bar = under.closest('.sx'); if (!bar) return null;
  const btns = $$('.sx-step[data-drag="setup"]', bar); if (!btns.length) return null;
  let at = btns.findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; });
  const el = at < 0 ? btns[btns.length - 1] : btns[at]; if (at < 0) at = btns.length;
  return {el, st: 0, at, side: at === btns.length ? 'r' : 'l'};
}
document.addEventListener('pointerdown', e => {
  if (e.button !== 0) return; const n = e.target.closest && e.target.closest('[data-drag]');
  if (!n || n.closest('#modal') || e.target.closest('.fl-x,.fl-ins,input,select,textarea')) return;
  DRAG = {k: n.dataset.k, kind: n.dataset.drag, el: n, x: e.clientX, y: e.clientY, on: false, id: e.pointerId};
});
document.addEventListener('pointermove', e => {
  if (!DRAG) return;
  if (e.pointerType === 'mouse' && !(e.buttons & 1)) { dragEnd(); return; }   // the button was let go where we could not see it
  if (!DRAG.on) { if (Math.hypot(e.clientX - DRAG.x, e.clientY - DRAG.y) < 6) return;
    DRAG.on = true; try { document.documentElement.setPointerCapture(DRAG.id); } catch (err) {}   // keep getting the release, even outside the window
    DRAG.el.classList.add('dragging'); document.body.classList.add('is-dragging', 'drag-' + DRAG.kind);
    const r = DRAG.el.getBoundingClientRect(); const g = DRAG.el.cloneNode(true); g.id = 'dragghost'; g.removeAttribute('data-act');
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:400;opacity:.9;box-shadow:0 12px 30px rgba(0,0,0,.25);transform:rotate(1.5deg)`;
    DRAG.dx = DRAG.x - r.left; DRAG.dy = DRAG.y - r.top; document.body.appendChild(g); }
  const g = $('#dragghost'); if (g) { g.style.left = (e.clientX - DRAG.dx) + 'px'; g.style.top = (e.clientY - DRAG.dy) + 'px'; }
  const sl = dragSlot(e); dropMark(sl ? sl.el : null);
  if (sl && sl.side) { sl.el.classList.toggle('drop-l', sl.side === 'l'); sl.el.classList.toggle('drop-r', sl.side === 'r'); }
  e.preventDefault();
});
function dragEnd(){ try { if (DRAG) document.documentElement.releasePointerCapture(DRAG.id); } catch (err) {} $$('#dragghost').forEach(g => g.remove()); dropMark(null); $$('.dragging').forEach(x => x.classList.remove('dragging')); document.body.classList.remove('is-dragging', 'drag-run', 'drag-setup'); DRAG = null; }
document.addEventListener('pointerup', e => {
  if (!DRAG) return; if (!DRAG.on) { DRAG = null; return; }
  const sl = dragSlot(e); const k = DRAG.k; dragEnd();
  // the click that follows this release must not also open the step
  const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click', stop, {capture: true, once: true}); setTimeout(() => window.removeEventListener('click', stop, true), 50);
  const s = jxStep(k); if (!sl || !s) return; const x = jxCur();
  UNDO.user = 'drop'; undoAct = 'drop'; clearTimeout(UNDO.ut); UNDO.ut = setTimeout(() => { UNDO.user = null; }, 0);
  if (moveStep(s, sl.st, sl.at)) { if (s.ph === 'run') x.sel = s.key; jxRe(); toast(s.ph === 'run' ? 'Moved. It is now step ' + stepNum(x, s) + ', and the steps after it are renumbered.' : 'Moved. Steps renumbered.', {undo: true}); }
});
document.addEventListener('pointercancel', () => { if (DRAG) dragEnd(); });
window.addEventListener('blur', () => { if (DRAG) dragEnd(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && DRAG) { dragEnd(); toast('Move cancelled'); } });

/* ---------- actions: stages ---------- */
const curStage = () => { const x = jxCur(); return x.sel && x.sel.startsWith('stage:') ? stageOf(x, +x.sel.slice(6)) : null; };
ACT.stF = t => { const g = curStage(); if (!g) return; g[t.dataset.f] = t.value; g.edited = true; save(); refresh('board', 'setupboard'); };
ACT.stPick = t => { const g = curStage(); if (!g) return; const f = t.dataset.f; const k = 'stage' + g.id + '|' + f;
  if (t.value === '__other') { OTHER.add(k); refresh('editor'); const a = $(`.dz-ed textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); g[f] = t.value; g.edited = true; save(); refresh('board', 'setupboard', 'editor'); };
ACT.stRow = t => { const g = curStage(); if (!g) return; const v = t.dataset.v; g.rows = g.rows.includes(v) ? g.rows.filter(y => y !== v) : g.rows.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); save(); refresh('board', 'setupboard', 'editor'); };
ACT.stMove = t => { const x = jxCur(); const g = curStage(); const i = x.stages.indexOf(g); const k = i + +t.dataset.d; if (k < 0 || k >= x.stages.length) return; keepRefs(x, () => { [x.stages[i], x.stages[k]] = [x.stages[k], x.stages[i]]; }); save(); refresh('board', 'setupboard', 'editor'); };
ACT.stAdd = t => { const x = jxCur(); const id = Math.max(5, ...x.stages.map(g => g.id)) + 1; const after = x.stages.findIndex(g => g.id === +t.dataset.after);
  const g = {id, t:'New stage', sub:'', c: STAGE_COLORS[(id - 6) % STAGE_COLORS.length], rows:[], covers:'', dec:'Audience team', added:true};
  keepRefs(x, () => x.stages.splice(after < 0 ? x.stages.length : after + 1, 0, g)); x.sel = 'stage:' + id; OTHER.delete('stage' + id + '|t');
  record({screen:'Journey', what: J(S.cur).name + ' · new stage', choice:'Stage added after ' + (x.stages[after] ? x.stages[after].t : 'the last stage'), type:'Stage added'});
  save(); refresh('board', 'setupboard', 'editor'); toast('Stage added. Name it, then add steps to it.'); };
function delStage(g){ const x = jxCur(); if (!g || x.stages.length < 2) { toast('A journey needs at least one stage'); return; }
  const i = x.stages.indexOf(g); const to = x.stages[i ? i - 1 : 1]; const n = x.steps.filter(s => s.st === g.id).length;
  const go = keepSteps => { keepRefs(x, () => { if (keepSteps) x.steps.forEach(s => { if (s.st === g.id) { s.st = to.id; markEdited(s); } }); else x.steps = x.steps.filter(s => s.st !== g.id); x.stages.splice(i, 1); });
    if (x.sel === 'stage:' + g.id || (x.sel && !jxStep(x.sel))) x.sel = null;
    record({screen:'Journey', what: J(S.cur).name + ' · stage: ' + g.t, choice:'Stage deleted' + (n ? (keepSteps ? ', steps moved to ' + to.t : ', with its ' + n + ' step' + (n === 1 ? '' : 's')) : ''), type:'Stage deleted'});
    save(); rerender(); PAGES.journey.after(); toast('Deleted the stage "' + g.t + '"', {undo: true}); };
  if (!n) { go(false); return; }
  ask(`"${g.t}" has ${n} step${n === 1 ? '' : 's'}. Delete them with the stage, or keep them and move them to "${to.t}"?`, `Delete stage and ${n} step${n === 1 ? '' : 's'}`, () => go(false),
    {title: 'Delete this stage?', label: 'delete stage', alt: ['Keep the steps', () => go(true)]});
}
ACT.stDel = () => delStage(curStage());
ACT.stDelK = t => delStage(stageOf(jxCur(), +t.dataset.id));

/* ---------- actions: summary and saving ---------- */
ACT.jxSum = t => { const x = jxCur(); x.sum[t.dataset.f] = t.value; save(); };
ACT.jxOq = t => { jxCur().oq = t.value; save(); };
ACT.jxResetAll = () => ask('Your edits and confirmations for this journey are cleared. Saved decisions stay in What we decided. You can undo this.', 'Start again', () => {
  const keep = (S.jx[S.cur] || {}).sum; delete S.jx[S.cur]; if (keep && S.custom && S.custom[S.cur]) jx(S.cur).sum = keep; save(); rerender(); toast('Back to the proposed journey', {undo: true}); }, {title: 'Start this journey again?', label: 'start again'});
function jxSaveNow(){
  const j = J(S.cur); const x = jxCur(); x.saved = now(); jv(j.id).saved = x.saved;
  const b = jxCounts(x, 'run'); const jb = jbState(j.id); const bs = Object.keys(jb.done || {}).filter(k => jb.done[k]).length; const added = x.steps.filter(s => s.added).length; const ns = x.stages.filter(g => g.added).length;
  record({screen:'Journey', what:'Journey saved · ' + j.name, choice:`${x.stages.length} stages · Brief: ${bs} of 5 sections saved · Flow: ${b.conf} of ${b.n} steps confirmed${added ? ' · ' + added + ' step' + (added === 1 ? '' : 's') + ' added' : ''}${ns ? ' · ' + ns + ' stage' + (ns === 1 ? '' : 's') + ' added' : ''}${b.open ? ' · ' + b.open + ' still Open' : ''}`, type:'Journey saved'});
}
ACT.jxSave = () => { jxSaveNow(); toast('Journey saved. Your outputs are below.'); onlySec('out'); S.jump = 'sec-out'; save(); rerender(); PAGES.journey.after(); };
ACT.jxSaveGo = () => { jxSaveNow(); toast('Set-up saved. Now design the flow.'); go('journey/' + S.cur); };

/* ---------- 3 Outputs: the journey we designed and the roles we decided ---------- */
function rolesTable(x, ph){
  const steps = ordered(x).filter(s => s.ph === ph);
  return `<table class="tbl"><thead><tr><th style="width:17%">${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th style="width:13%">Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th style="width:14%">AI assist</th><th style="width:13%">Measure</th>' : ''}<th style="width:9%">Status</th></tr></thead><tbody>
    ${steps.map(s => `<tr class="click" data-act="jxSel" data-k="${esc(s.key)}"><td><b style="color:#0B2E59">${esc(stepNum(x, s))} ${esc(s.t)}</b>${ph === 'run' ? `<div class="small muted">${esc((stageOf(x, s.st) || {}).t || '')}</div>` : ''}</td><td>${s.dec === DECIDES_OPEN ? '<span class="wp dz-open">Open</span>' : esc(s.dec || '—')}</td><td>${esc(s.does.join(', ') || '—')}</td><td>${esc(s.say.join(', ') || '—')}</td>
      ${ph === 'run' ? `<td>${esc(s.ai || '—')}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': ') || '—')}</td>` : ''}<td>${stBadge(s.status)}</td></tr>`).join('')}</tbody></table>`;
}
/* Section 3, Our journey on a page, is in src/views.js (patch 51). */
ACT.outDoc = () => {
  const j = J(S.cur); const x = jx(j.id); const m = jSum(j.id); const sp = jspec(j.id); const o = tailor(j.id);
  const tbl = ph => `<table><tr><th>${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th>Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th>AI assist</th><th>Measure</th>' : ''}<th>Status</th></tr>${ordered(x).filter(s => s.ph === ph).map(s => `<tr><td>${esc(stepNum(x, s))} ${esc(s.t)}${ph === 'run' ? '<br><i>' + esc((stageOf(x, s.st) || {}).t || '') + '</i>' : ''}</td><td>${esc(s.dec || '—')}</td><td>${esc(s.does.join(', '))}</td><td>${esc(s.say.join(', '))}</td>${ph === 'run' ? `<td>${esc(s.ai)}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': '))}</td>` : ''}<td>${ST_LBL[s.status][0]}</td></tr>`).join('')}</table>`;
  let b = `<h1>${esc(j.name)}</h1><p>${esc(teamName(audOfJ(j.id)))} · exported ${esc(now())}. Illustrative journey on a proposed operating model. Owners are proposed, not approved.</p>
    ${jbHtml(j.id)}
    ${indHtml(j.id)}
    <h2>The always-on flow</h2><table><tr>${x.stages.map((g, i) => `<th>${i + 1} ${esc(g.t)}</th>`).join('')}</tr><tr>${x.stages.map(g => `<td>${x.steps.filter(s => s.st === g.id).map(s => `<p><b>${esc(s.kind ? (hasTA(s) || s.kind === 'review' ? stepNum(x, s) + ' ' + (s.t || '') : NODE_KINDS[s.kind].l) : stepNum(x, s) + ' ' + s.t)}</b>${!s.kind && s.ty ? ' (' + JTYPES[s.ty].n + ')' : ''}<br>${esc(s.kind ? nodeLine(x, s) : (s.person && s.person !== 'No visible step' ? s.person : s.work))}${s.kind ? '' : '<br><i>Decides: ' + esc(s.dec || '—') + '</i>'}${s.br ? '<br>◆ ' + esc(s.br) : ''}</p>`).join('')}</td>`).join('')}</tr></table>
    <p><b>Always on:</b> ${esc(x.loop != null ? x.loop : ((aoSpec(j.id) || {}).loop || 'Results from stage 5 feed back into stage 1.'))}</p>
    <h2>Appendix: who decides at each step</h2>${tbl('run')}`;
  b += scHtml(j.id).replace('<h3>', '<h2>').replace('</h3>', '</h2>');
  if (sp.openQ && x.oq) b += `<h2>Open question</h2><p><b>${esc(sp.openQ)}</b> ${esc(x.oq)}</p>`;
  download(j.name + '.doc', wordDoc(j.name, b), 'application/msword');
};

/* ---------- Libraries ---------- */
/* Dec 9 v2: one tab per library instead of one long sheet, with padding and a proper header. Content unchanged. */
const LIB_TABS = [['types', 'Journey Types'], ['outcomes', 'Journey Outcomes'], ['measures', 'Measures'], ['teams', 'Teams']];
MODALS.Libs = {
  w: 1080,
  render(){
    const tab = LIB_TABS.some(t => t[0] === S.libTab) ? S.libTab : 'types';
    const groups = L => `<div class="lib-groups">${Object.entries(L).map(([c, a]) => `<div class="lib-g"><div class="lib-gh">${esc(c)}</div><div class="lib-chips">${a.map(i => `<span>${esc(i)}</span>`).join('')}</div></div>`).join('')}</div>`;
    const body = {
      types: () => `<div class="lib-types">${Object.entries(JTYPES).map(([k, t]) => `<div class="lib-type"><div class="lib-th">${typeBadge(k)}<span>${esc(t.sub)}</span></div>
          <dl><dt>What starts it</dt><dd>${esc(t.d)}</dd><dt>Intent</dt><dd>${esc(t.intent)}</dd><dt>Rules that matter</dt><dd>${esc(t.rules)}</dd></dl></div>`).join('')}</div>
        <div class="lib-note">One journey can move from transactional to nurture.</div>`,
      outcomes: () => groups(OUTCOME_LIB),
      measures: () => groups(MEASURE_LIB),
      teams: () => `<div class="lib-teams"><div><div class="lib-gh">Marketing</div><div class="lib-chips">${ROLE_TEAMS.filter(t => TEAM_GROUP[t]).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
          <div><div class="lib-gh">Outside Marketing</div><dl class="lib-out">${ROLE_TEAMS.filter(t => !TEAM_GROUP[t]).map(t => `<dt>${esc(t)}</dt><dd>${TEAM_NOTE[t] ? esc(TEAM_NOTE[t]) : '<span class="muted">—</span>'}</dd>`).join('')}</dl></div></div>
        <div class="lib-key"><span class="wp dec">Decides</span><span class="wp does">Does the work</span><span class="wp say">Has a say</span><span>Teams that are only kept informed are not shown on step cards. A team can both decide and do the work. IT supports the platform and is not part of setting up or running a journey.</span></div>`
    }[tab]();
    return `<div class="lib"><div class="lib-hd"><div class="eyebrow">The shared frame</div><h2>Libraries</h2></div>
      <div class="lib-tabs" role="tablist">${LIB_TABS.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-act="libTab" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="lib-body">${body}</div></div>`;
  }
};
ACT.libTab = t => { S.libTab = t.dataset.v; save(); rerenderModal(); };

/* Dec 11: "Where the journeys meet" was removed; old links open the journey. */
PAGES.across = {w: 1440, title: 'Journey', render(){ setTimeout(() => location.replace('#/journey/' + S.cur), 0); return ''; }};

/* home is where teams pick the journey: the cards open it (setAud), "Create your own" starts a blank one (newBlank). */
ACT.newBlank = () => {
  const id = 'c' + uid(); const base = clone(JOURNEYS.u2k);
  const def = Object.assign(base, {id, custom:true, from:null, name:'Our new journey', team: S.aud, badge:'Your own', blurb:'A journey your team designed.'});
  S.custom = S.custom || {}; S.custom[id] = def; S.cur = id; const x = jx(id); x.jbSec = 1;
  record({screen:'Home', j: def.name, what:'New journey started', choice:'Blank journey · ' + teamName(S.aud), type:'Journey created'});
  onlySec('setup'); S.jump = 'sec-setup'; save(); toast('New journey. Start with the brief: name it, then work through the five sections.'); go('journey/' + id); };
PAGES.pick = {w: 1440, title: 'Pick a journey', render(p){ setTimeout(() => go(p[0] && JSPEC[p[0]] ? 'journey/' + p[0] : 'home'), 0); return ''; }};
PAGES.create = {w: 1440, title: 'Pick a journey', render(){ setTimeout(() => go('home'), 0); return ''; }};

/* exports: every stage and step with its roles and status */
function stepsExport(jid){
  const x = jx(jid);
  return ordered(x).map(s => ({n: stepNum(x, s), ph: s.ph, st: s.ph === 'setup' ? 'Set it up' : (stageOf(x, s.st) || {}).t, t: s.kind ? (hasTA(s) || s.kind === 'review' ? s.t : NODE_KINDS[s.kind].l) : s.t, line: s.kind ? nodeLine(x, s) : '', ty: s.ty && JTYPES[s.ty] ? JTYPES[s.ty].n : '', roles: rolesLine(s), status: ST_LBL[s.status][0], raci: s.raci.map(rowShort).join(', ')}));
}

/* leftovers from earlier sessions: blank added steps and stages go when the app loads */
Object.values(S.jx || {}).forEach(x => { if (x && Array.isArray(x.steps) && Array.isArray(x.stages)) tidyBlank(x, true); });

/* The editing panel beside the flow: closed (the flow fills the width) until a box is selected; then it slides in from
   the right. Esc closes it. */
function syncPanel(){
  const g = $('.jgrid'); if (!g || typeof jxCur !== 'function') return; const x = jxCur(); if (!x) return;
  const open = !!x.sel; if (g.classList.contains('open') !== open) g.classList.toggle('open', open);
  // the panel takes about 30% of the width (the flow keeps about 70%), never narrower than 380px
  const w = Math.max(380, Math.round(g.clientWidth * .3)) + 'px'; if (g.style.getPropertyValue('--pw') !== w) g.style.setProperty('--pw', w);
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || DRAG || MODAL || $('#drawer.on') || $('#ask.on') || !$('.jgrid.open')) return;
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  const x = jxCur(); if (x && x.sel) { x.sel = null; save(); refresh('board', 'editor'); }
});
