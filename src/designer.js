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
const TYPE_OPTS = ['Pull', 'Push', 'Pull, then push', 'Individualized (future)'];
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
  const all = uniq([...opts, ...on]); const open = MS_OPEN === id; const q = open ? MS_Q.toLowerCase() : '';
  return `<div class="ms ${open ? 'open' : ''}" data-ms="${esc(id)}"><span class="lbl">${esc(lab)}</span>
    <button type="button" class="ms-btn" data-act="msTog" data-ms="${esc(id)}" aria-haspopup="true" aria-expanded="${open}">
      ${on.length ? `<span class="ms-toks">${on.map(v => `<span class="ms-tok">${esc(v)}</span>`).join('')}</span>` : '<span class="ms-ph">None picked</span>'}
      <span class="ms-n">${on.length} of ${all.length}</span><span class="ms-car" aria-hidden="true">▾</span></button>
    ${open ? `<div class="ms-pop" role="group" aria-label="${esc(lab)}">
      ${all.length > 8 ? `<input class="in ms-q" type="search" placeholder="Filter the list" value="${esc(MS_Q)}" data-ms-q aria-label="Filter ${esc(lab)}">` : ''}
      <div class="ms-list">${(() => { const opt = v => `<label class="ms-opt" ${q && !v.toLowerCase().includes(q) ? 'hidden' : ''}><input type="checkbox" ${on.includes(v) ? 'checked' : ''} data-act-change="${act}" data-f="${f}" data-v="${esc(v)}"><span>${esc(v)}</span></label>`;
        if (!groups) return all.map(opt).join('');
        const extra = on.filter(v => !opts.includes(v));
        return Object.entries(groups).concat(extra.length ? [['Other', extra]] : []).map(([g, a]) => `<div class="ms-g" ${q && !a.some(v => v.toLowerCase().includes(q)) ? 'hidden' : ''}><div class="ms-gh">${esc(g)}</div>${a.map(opt).join('')}</div>`).join(''); })()}</div>
      <div class="ms-foot"><span class="small muted">${on.length} picked</span><button type="button" class="btn sm" data-act="msTog" data-ms="${esc(id)}">Done</button></div></div>` : ''}
  </div>`;
}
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
const defaultStages = () => STAGE_LIST.slice(1).map(g => ({id: g.n, t: g.t, sub: g.sub, c: g.c, rows: RUN_STAGE[g.n].rows.slice(), covers: RUN_STAGE[g.n].covers, dec: RUN_STAGE[g.n].dec}));
function proposedSteps(jid){
  const sp = jspec(jid);
  const setup = SETUP4.map(s => ({id:s.id, ph:'setup', st:0, t:s.t, ty:'', person:'', work:(sp.setup || {})[s.id] || '', sin:'', out:'', ch:'', dec:s.dec, does:s.does.slice(), say:s.say.slice(), raci:s.rows.slice(), ai:'', mc:'', mm:'', tag:'', br:''}));
  const run = sp.steps.map(mkStep);
  return [...setup, ...run].map(s => Object.assign(s, {key: s.ph === 'setup' ? s.id : 'r' + s.id, status:'proposed'}));
}
function jx(jid){
  S.jx = S.jx || {};
  if (!S.jx[jid] || S.jx[jid].v !== 1) S.jx[jid] = {v:1, steps: proposedSteps(jid), sel:null, saved:null, sum:{}, wi:{}, oq:''};
  const x = S.jx[jid]; if (!x.stages) x.stages = defaultStages();
  tidyBlank(x);
  return x;
}
/* A step or stage someone added and left blank (no name, nothing filled in, still marked Changed) is not kept: it goes as
   soon as another box is open, and any left from before goes when the app loads. Nothing is added by the app itself. */
const stepSig = s => JSON.stringify(['t', 'ty', 'person', 'work', 'sin', 'out', 'ch', 'dec', 'does', 'say', 'raci', 'ai', 'mc', 'mm', 'tag', 'br', 'dz', 'status'].map(f => s[f] === undefined ? null : s[f]));
// blank = nothing at all changed since it was added (steps from before this rule: no name, nothing filled in, no teams picked)
const blankStep = s => !!s.added && (s.pristine ? s.pristine === stepSig(s)
  : !String(s.t || '').trim() && !s.work && !s.person && !s.sin && !s.out && !s.br && !s.dz && !(s.does || []).length && !(s.say || []).length && (s.status || 'changed') === 'changed');
const blankStage = (x, g) => g.added && !g.edited && (g.t || '') === 'New stage' && !x.steps.some(s => s.st === g.id);
function tidyBlank(x, all){
  const open = all ? [] : [x.sel, x.sstep];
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
  const au = typeof audSummary === 'function' ? audSummary(jid) : '';
  return {purpose: d('purpose', sp.purpose), audience: au || d('audience', sp.audience), start: d('start', sp.start), exits: d('exits', (sp.exits || []).join('\n')),
    channels: d('channels', sp.channels), example: d('example', sp.example), type: d('type', sp.type), tags: d('tags', null), measures: d('measures', null), tagLines: sp.tags || []}; }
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
const rowTitle = k => { try { return rowShort(k) + ' ' + rowDef(k).t; } catch (e) { return k; } };
const rowChip = k => `<span class="dz-row" title="${esc(rowTitle(k))}">${esc(rowShort(k))}</span>`;

/* ---------- a step box, in the original journey-flow style ---------- */
function nodeBox(x, s){
  const on = x.sel === s.key;
  const dec = s.dec === DECIDES_OPEN ? '<span class="fl-open">Open</span>' : esc(s.dec || 'No one yet');
  const line = s.ph === 'setup' ? s.work : (s.person && s.person !== 'No visible step' ? s.person : s.work);
  return `<div class="node fl-node ${on ? 'on' : ''} ${s.added ? 'added' : ''}" data-act="jxSel" data-k="${esc(s.key)}" role="button" tabindex="0" data-drag="run" title="Click to edit. Drag to move it.">
    <button class="fl-x" data-act="jxDelK" data-k="${esc(s.key)}" title="Delete this step" aria-label="Delete this step">×</button>
    <div class="bd"><span class="fl-num">${esc(stepNum(x, s))}</span>${typeBadge(s.ty)}${s.status !== 'proposed' ? stBadge(s.status) : ''}</div>
    <b>${esc(s.t || 'New step')}</b>${line ? `<div class="fl-p">${esc(line)}</div>` : ''}
    <div class="fl-dec">Decides: ${dec}</div></div>`;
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
const editObj = key => key === 'aud' ? audState(S.cur) : key === 'tailor' ? tailor(S.cur) : jxCur().steps.find(y => y.key === key);
function editBase(key){ if (EDIT.jid === S.cur && EDIT.key === key) return; const o = editObj(key); EDIT = {jid: S.cur, key, json: o ? JSON.stringify(o) : null}; }
function editMark(){ if (EDIT.jid !== S.cur || !EDIT.key) return; const o = editObj(EDIT.key); EDIT.json = o ? JSON.stringify(o) : null; EDIT.isNew = false; }
function editDirty(){ if (EDIT.jid !== S.cur || !EDIT.key) return false; if (EDIT.isNew) return true; const o = editObj(EDIT.key); return !!o && JSON.stringify(o) !== EDIT.json; }
function updCancel(){ $$('[data-act="edCancel"]').forEach(b => { b.disabled = !editDirty(); }); }
const cancelBtn = (lg) => `<button class="btn ghost ${lg ? 'lg' : ''}" data-act="edCancel" ${editDirty() ? '' : 'disabled'} title="Undo the changes made to this step since you opened or last saved it">${EDIT.isNew ? 'Cancel new step' : 'Cancel'}</button>`;
ACT.edCancel = t => { const x = jxCur(); if (!EDIT.key || EDIT.jid !== S.cur) return; const k = EDIT.key;
  if (EDIT.isNew) { const s = jxStep(k); EDIT = {}; if (s) { if (s.ph === 'setup') { const L = ssList(x); const i = L.findIndex(o => o.k === k); x.sstep = (L[i - 1] || L[0]).k; } else x.sel = null;
      keepRefs(x, () => x.steps.splice(x.steps.indexOf(s), 1)); }
    save(); rerender(); PAGES.journey.after(); toast('New step cancelled', {undo: true}); return; }
  if (!editDirty()) return;
  const was = JSON.parse(EDIT.json);
  if (k === 'aud') x.aud = was; else if (k === 'tailor') x.sum = was;
  else { const s = jxStep(k); if (!s) return; const st = s.st; Object.keys(s).forEach(f => delete s[f]); Object.assign(s, was, {st}); }
  OTHER.forEach(o => { if (o.startsWith(k + '|') || o.startsWith('tl' + S.cur + '|')) OTHER.delete(o); });
  jxRe(); toast('Changes to this step cancelled', {undo: true}); };

/* ---------- the editor panel ---------- */
function teamChips(field, s, list){
  return `<div class="chips">${list.map(t => `<span class="chip sm round ${(s[field] || []).includes(t) ? 'on' : ''}" data-act="jxTog" data-f="${field}" data-v="${esc(t)}" title="${esc(TEAM_NOTE[t] || '')}">${esc(t)}</span>`).join('')}</div>`;
}
const stepSel = (s, f, lab, opts, none) => selBox({v: s[f], opts, act:'jxPick', txt:'jxF', f, key: s.key, lab, none});
function stepEditorPanel(x){
  if (x.sel && x.sel.startsWith('stage:')) return stageEditorPanel(x, +x.sel.slice(6));
  const s = x.steps.find(y => y.key === x.sel);
  if (s) editBase(s.key);
  if (!s) return `<div class="card dz-ed"><div class="h3">Pick a step or a stage</div><div class="sub" style="margin-top:6px">Click any box in the journey to change it with the drop-downs and confirm who decides, who does the work and who has a say. Click a stage heading to rename, move or delete it. Use <b>+ Add a step</b> or <b>+ Add a stage</b> to grow the journey.</div>
    <div class="dz-key"><div class="lbl" style="margin-bottom:6px">How roles read</div>
    <div><span class="wp dec">Decides</span> One team is accountable (RACI A). Or <span class="wp dz-open">Open</span> while the room settles it.</div>
    <div><span class="wp does">Does the work</span> Responsible (R). A team that is A/R both decides and does the work.</div>
    <div><span class="wp say">Has a say</span> Consulted (C). Kept informed (I) is not shown on step cards.</div>
    <div class="small muted" style="margin-top:6px">AI agents are assistive only. A person approves. IT sits in RACI 3, not in journey set-up or running.</div></div></div>`;
  const setup = s.ph === 'setup';
  const proposed = proposedSteps(S.cur).find(p => p.key === s.key);
  const decList = [...ROLE_TEAMS.filter(t => t !== 'AI agents' && !(setup && t === 'Marketing Enablement')), DECIDES_OPEN];
  const rowsFor = setup ? RACI.r1.rows.map((r, i) => 'r1-' + (i + 1)) : RACI.r2.rows.map((r, i) => 'r2-' + (i + 1));
  const other = setup ? RACI.r2.rows.map((r, i) => 'r2-' + (i + 1)) : RACI.r1.rows.map((r, i) => 'r1-' + (i + 1));
  const sameStage = x.steps.filter(y => y.st === s.st); const si = sameStage.indexOf(s);
  const sp = jspec(S.cur); const note = s.id && ((sp.sayNote || {})[s.id] || (sp.openNote || {})[s.id]);
  const nameOpts = setup ? SETUP4.map(g => g.t) : Object.fromEntries(Object.entries(KNOWN.byJ).map(([jid, a]) => ['From ' + JOURNEYS[jid].name, a]));
  const chs = (s.ch || '').split(/,\s*/).filter(Boolean).map(capF);
  const metricOpts = s.mc && MEASURE_LIB[s.mc] ? MEASURE_LIB[s.mc] : Object.values(MEASURE_LIB).flat();
  const tagOpts = Object.fromEntries(Object.entries(OUTCOME_LIB).map(([c, a]) => [c, a.map(i => c + ': ' + i)]));
  const st = stageOf(x, s.st);
  return `<div class="card dz-ed">
    <div class="row between" style="align-items:flex-start;gap:10px"><div><div class="lbl" style="color:${setup ? STAGE_LIST[0].c : st.c}">${setup ? 'Set it up' : 'Stage ' + stageIx(x, s.st) + ' · ' + esc(st.t)} · ${esc(stepNum(x, s))}</div>
      <div class="h3" style="font-size:19px;margin-top:4px">${esc(s.t || 'Untitled step')}</div></div>${stBadge(s.status)}</div>
    <div class="dz-form">
      ${stepSel(s, 't', setup ? 'Step' : 'Step · picking a known step fills in its details', nameOpts)}
      <div class="dz-roles">
        <div class="lbl">Decides <span class="dz-h">exactly one team, or Open</span></div>
        <div class="chips">${decList.map(t => `<span class="chip sm round ${s.dec === t ? 'on' : ''} ${t === DECIDES_OPEN ? 'dz-openchip' : ''}" data-act="jxDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>
        ${setup ? '<div class="small muted" style="margin-top:4px">Marketing Enablement is never accountable for a journey.</div>' : ''}
        ${note ? `<div class="dz-note" style="margin-top:8px">${esc(note)}</div>` : ''}
        <div class="lbl" style="margin-top:12px">Does the work <span class="dz-h">R</span></div>${teamChips('does', s, ROLE_TEAMS)}
        <div class="lbl" style="margin-top:12px">Has a say <span class="dz-h">C</span></div>${teamChips('say', s, ROLE_TEAMS.filter(t => t !== 'AI agents'))}
        <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">
          ${s.dec === DECIDES_OPEN ? `<button class="btn chal ${s.status === 'forum' ? 'on' : ''}" data-act="jxForum">${s.status === 'forum' ? '✓ Sent to the forum' : 'Send to the leadership forum'}</button>`
            : `<button class="btn agree ${s.status === 'confirmed' ? 'on' : ''}" data-act="jxConfirm" ${s.dec ? '' : 'disabled'}>${ic('check', 13)} ${s.status === 'confirmed' ? 'Roles confirmed' : 'Confirm roles'}</button>`}
          ${cancelBtn()}
        </div></div>
      ${setup ? '' : decisionBlock(x, s)}
      <button class="dz-more" data-act="edMore">${S.edMore ? '▾' : '▸'} Step details: what the person sees, signals, channels, RACI rows, AI, measure</button>
      <div class="dz-moreb" ${S.edMore ? '' : 'hidden'}>      ${setup ? '' : `<div class="dz-2"><label class="field"><span class="lbl">Stage</span><select class="sel" data-act-change="jxStage">${x.stages.map((g, i) => `<option value="${g.id}" ${g.id === s.st ? 'selected' : ''}>${i + 1} ${esc(g.t)}</option>`).join('')}</select></label>
        <label class="field"><span class="lbl">Type</span><select class="sel" data-act-change="jxF" data-f="ty">${Object.keys(JTYPES).map(k => `<option value="${k}" ${s.ty === k ? 'selected' : ''}>${JTYPES[k].n}${k === 'indiv' ? ' (future)' : ''}</option>`).join('')}</select></label></div>
      ${stepSel(s, 'person', 'What the person experiences', KNOWN.person)}`}
      ${stepSel(s, 'work', setup ? 'What this journey needs here' : 'The work', setup ? uniq([...(KNOWN.setupWork[s.id] || []), ...Object.values(KNOWN.setupWork).flat()]) : KNOWN.work)}
      ${setup ? '' : `${stepSel(s, 'sin', 'Signal in', KNOWN.sin)}${stepSel(s, 'out', 'Output', KNOWN.out)}
        <div class="field">${msBox('jxCh', 'ch', KNOWN.ch, chs, 'Channels', 'st-ch')}</div>`}
      <div class="field"><span class="lbl">RACI rows</span><div class="dz-rowpick">${rowsFor.map(k => `<span class="dz-row pick ${s.raci.includes(k) ? 'on' : ''}" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        <div class="dz-rowpick" style="margin-top:4px">${other.filter(k => s.raci.includes(k)).map(k => `<span class="dz-row pick on" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        ${s.raci.length ? `<div class="small muted">${s.raci.map(k => esc(rowTitle(k))).join(' · ')}</div>` : ''}</div>
      ${stepSel(s, 'ai', 'AI assist (assistive only, a person approves)', KNOWN.ai, 'No AI assist')}
      ${setup ? '' : `<label class="field"><span class="lbl">Measure: KPI category</span><select class="sel" data-act-change="jxF" data-f="mc"><option value="">Pick a category</option>${Object.keys(MEASURE_LIB).map(k => `<option ${s.mc === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
        ${stepSel(s, 'mm', 'Metric', metricOpts)}
        ${stepSel(s, 'tag', 'Outcome tag', tagOpts)}
`}
</div>
    </div>
    <div class="row between dz-foot">
      <div class="row" style="gap:6px">${setup ? '' : (() => { const run = ordered(x).filter(y => y.ph === 'run'); const ri = run.indexOf(s);
        return `<button class="btn ghost sm" data-act="jxMove" data-d="-1" ${ri > 0 || stageIx(x, s.st) > 1 ? '' : 'disabled'} title="Move earlier (into the stage before, from the top of a stage)">↑</button><button class="btn ghost sm" data-act="jxMove" data-d="1" ${ri < run.length - 1 || stageIx(x, s.st) < x.stages.length ? '' : 'disabled'} title="Move later (into the next stage, from the bottom of a stage)">↓</button><button class="btn ghost sm" data-act="jxAdd" data-st="${s.st}" data-at="${si + 1}" title="Insert a new step after this one">${ic('plus', 12)} Step after</button>`; })()}</div>
      <div class="row" style="gap:6px">${proposed ? `<button class="btn ghost sm" data-act="jxReset">${ic('refresh', 12)} Back to proposed</button>` : ''}<button class="btn ghost sm" data-act="jxDel">${ic('trash', 12)} Delete step</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div>
    </div></div>`;
}
function stageEditorPanel(x, id){
  const g = stageOf(x, id); if (!g) return '';
  const i = x.stages.indexOf(g); const n = x.steps.filter(s => s.st === id).length;
  const decOpts = uniq([...ROLE_TEAMS.filter(t => t !== 'AI agents'), DECIDES_OPEN]);
  return `<div class="card dz-ed"><div class="lbl" style="color:${g.c}">Stage ${i + 1} · ${n} step${n === 1 ? '' : 's'}</div><div class="h3" style="font-size:19px;margin-top:4px">${esc(g.t)}</div>
    <div class="dz-form">
      ${selBox({v: g.t, opts: KNOWN.stageNames, act:'stPick', txt:'stF', f:'t', key:'stage' + id, lab:'Stage name'})}
      <label class="field"><span class="lbl">Short description</span><input class="in" data-act-change="stF" data-f="sub" value="${esc(g.sub || '')}"></label>
      <label class="field"><span class="lbl">Measure for this stage</span><input class="in" data-act-change="stF" data-f="kpi" value="${esc(g.kpi != null ? g.kpi : (g.id <= 5 ? ((JOURNEYS[J(S.cur).from || S.cur] || {}).kpis || [])[g.id] || '' : ''))}" placeholder="e.g., Entries, time to first touch"></label>
      <label class="field"><span class="lbl">What happens in this stage</span><textarea class="ta" style="min-height:56px" data-act-change="stF" data-f="covers">${esc(g.covers || '')}</textarea></label>
      ${selBox({v: g.dec, opts: decOpts, act:'stPick', txt:'stF', f:'dec', key:'stage' + id, lab:'Who decides in this stage'})}
      <div class="field"><span class="lbl">RACI rows</span><div class="dz-rowpick">${RACI.r2.rows.map((r, k) => 'r2-' + (k + 1)).map(k => `<span class="dz-row pick ${g.rows.includes(k) ? 'on' : ''}" data-act="stRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div></div>
    </div>
    <div class="row between dz-foot"><div class="row" style="gap:6px"><button class="btn ghost sm" data-act="stMove" data-d="-1" ${i > 0 ? '' : 'disabled'} title="Move left">←</button><button class="btn ghost sm" data-act="stMove" data-d="1" ${i < x.stages.length - 1 ? '' : 'disabled'} title="Move right">→</button></div>
      <div class="row" style="gap:6px"><button class="btn ghost sm" data-act="stAdd" data-after="${id}">${ic('plus', 12)} Add a stage after</button><button class="btn ghost sm" data-act="stDel" ${x.stages.length > 1 ? '' : 'disabled'}>${ic('trash', 12)} Delete stage</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div></div></div>`;
}

function progressLine(x, ph){
  const c = jxCounts(x, ph);
  return `<div class="dz-prog"><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${c.changed ? `<span><b>${c.changed}</b> changed, not confirmed yet</span>` : ''}${c.open ? `<span class="dz-o"><b>${c.open}</b> with Decides still Open</span>` : ''}${c.forum ? `<span><b>${c.forum}</b> sent to the forum</span>` : ''}<span class="muted">${x.saved ? 'Saved ' + esc(x.saved) : 'Not saved yet'}</span></div>`;
}
/* =================== THE JOURNEY PAGE: set it up · journey · outputs =================== */
const secs = () => { S.secs = S.secs || {setup:true, flow:false, out:false}; if (S.secs.setup && S.secs.flow) S.secs.flow = false; return S.secs; };
function section(id, n, title, sub, body, extra){
  const open = secs()[id];
  return `<section class="sec ${open ? 'open' : ''}" id="sec-${id}"><div class="sec-h"><button class="sec-btn" data-act="secTog" data-s="${id}" aria-expanded="${open}">
      <span class="sec-burger">${ic('menu', 18)}</span><span class="sec-n">${n}</span><span class="sec-t">${title}</span><span class="sec-sub">${sub}</span><span class="sec-chev">${open ? '▾' : '▸'}</span></button>${extra || ''}</div>
    ${open ? `<div class="sec-b">${body()}</div>` : ''}</section>`;
}
/* Sections open one at a time (opening one closes the others), so the page stays short. */
const onlySec = id => { const o = secs(); Object.keys(o).forEach(k => o[k] = k === id); };
ACT.secTog = t => { const o = secs(); const id = t.dataset.s; if (o[id]) o[id] = false; else { onlySec(id); S.jump = 'sec-' + id; } save(); rerender(); PAGES.journey.after(); };
const openSec = (id, jid) => { onlySec(id); S.jump = 'sec-' + id; save(); go('journey/' + jid); };

PAGES.journey = {
  w: 1600, maxW: Infinity, journey: true, title: p => 'Journey · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id);
    if (x.sel && !x.sel.startsWith('stage:') && !jxStep(x.sel)) x.sel = null;
    const o = OUTCOME[j.from || j.id];
    return header('journey') + `<div class="jw">
      <div class="row between" style="align-items:center;gap:16px"><div style="font-size:26px;font-weight:700;color:#0B2E59">${o ? `<span class="jout">Outcome ${o.n}${j.custom ? ' pattern' : ''}</span>` : ''}${esc(tc(j.name))}<span class="alwayson">● Always on</span></div>
        <div class="row" style="gap:8px"><span class="podpill">${ic('users', 13)} Owned by the ${esc(teamName(S.aud))}</span><button class="btn ghost" data-modal="Libs">${ic('book', 13)} Libraries</button><button class="btn" data-act="jxSave">Save the journey</button></div></div>
      ${region('prog', () => progressLine(jxCur()))}
      <div class="jsecs">
        ${section('setup', 1, 'Set It Up', 'Once per journey · who it is for, how you tailor it, then four set-up steps', () => region('setupboard', () => setupSection(j, jxCur())))}
        ${section('flow', 2, 'The Journey', 'Always on · click a box to change it and confirm who decides', () => flowSection(j, jxCur()))}
        ${section('out', 3, 'Outputs', 'The journey we designed and the roles we decided', () => outputSection(j, jxCur()), `<span class="sec-x row" style="gap:6px"><button class="btn ghost sm" data-act="outDoc">${ic('download', 12)} Word</button><button class="btn ghost sm" data-act="outMd" title="Markdown file for AI agents">${ic('download', 12)} Markdown for agents</button><button class="btn ghost sm" data-act="flowPng" title="A picture of the whole flow, as a PNG">${ic('download', 12)} Picture of the flow</button></span>`)}
      </div>
      <div class="row" style="gap:14px;justify-content:flex-end;margin-top:14px"><a class="lnk" href="#/across">Where the journeys meet</a><a class="lnk" data-act="jxResetAll">Start this journey again</a></div></div>`;
  },
  after(){ if (S.jump) { const e = document.getElementById(S.jump); S.jump = null; if (e) setTimeout(() => e.scrollIntoView({block:'start'}), 30); } }
};
PAGES.setup = {w: 1600, journey: true, title: 'Set it up', render(p){ setTimeout(() => openSec('setup', J(p[0]).id), 0); return ''; }};
PAGES.output = {w: 1600, journey: true, title: 'Outputs', render(p){ setTimeout(() => openSec('out', J(p[0]).id), 0); return ''; }};

/* ---------- 1 Set it up: steps across the top, the open step below ---------- */
function audState(jid){
  const x = jx(jid); if (x.aud) return x.aud;
  const j = J(jid); const key = JSPEC[jid] ? jid : j.from || '';
  x.aud = clone(AUD_DEFAULT[key] || {segs:[], people:[], known:[]}); return x.aud;
}
function audSummary(jid){
  const a = audState(jid); if (!a.segs.length) return '';
  return a.segs.map(id => AUD_SEG[id].n).join(', ') + (a.people.length && a.segs.some(id => AUD_SEG[id].g === 'advisor') ? '. People: ' + a.people.join(', ').toLowerCase() : '') + (a.known.length ? '. ' + (a.known.length > 1 ? 'Known and unknown visitors' : a.known[0] + 's') : '');
}
function audienceBody(j){
  const a = audState(j.id); const adv = a.segs.some(id => AUD_SEG[id].g === 'advisor');
  return `${Object.entries(AUD_GROUPS).map(([g, G]) => `<div class="au-g"><div class="au-gh"><b>${esc(G.n)}</b><span>${esc(G.d)}</span></div>
      <div class="au-segs">${G.segs.map(s => { const on = a.segs.includes(s.id); return `<button class="au-seg ${on ? 'on' : ''}" data-act="auSeg" data-v="${s.id}" aria-pressed="${on}"><span class="au-ck">${on ? '✓' : ''}</span><b>${esc(s.n)}</b><span class="au-who">${esc(s.who)}</span><span class="au-how"><i>How they buy</i> ${esc(s.how)}</span></button>`; }).join('')}</div></div>`).join('')}
    ${adv ? `<div class="au-row"><div><span class="lbl">People within the advisor segments</span>${chipSet('auTog', 'people', AUD_GROUPS.advisor.people, a.people)}</div>
      <div><span class="lbl">Known or unknown</span>${chipSet('auTog', 'known', AUD_GROUPS.advisor.known, a.known)}</div></div>` : ''}`;
}
const ssRe = () => { save(); refresh('setupboard', 'prog'); };
ACT.auSeg = t => { const a = audState(S.cur); const v = t.dataset.v; a.segs = a.segs.includes(v) ? a.segs.filter(y => y !== v) : a.segs.concat(v); a.changed = true; ssRe(); };
ACT.auTog = t => { const a = audState(S.cur); const f = t.dataset.f, v = t.dataset.v; a[f] = a[f].includes(v) ? a[f].filter(y => y !== v) : a[f].concat(v); a.changed = true; ssRe(); };

/* tailoring: options drawn from the three journeys */
const CONTENT_OPTS = ['Gated guide', 'Tool or calculator', 'Subscription', 'Topic articles and insights', 'Market outlook', 'Webinar or event invitation', 'Session recordings', 'Session takeaways', 'Meeting recap', 'Pre-approved topic modules'];
const SALES_OPTS = ['A Sales alert when engagement passes an agreed level', 'Sales takes over named accounts; marketing supports', 'Sales activity starts the journey', 'No Sales hand-off'];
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
function tailorBody(j){
  const o = tailor(j.id); const key = 'tl' + j.id;
  const sel = (f, lab, opts) => selBox({v: o[f], opts, act:'tlSel', txt:'tlTxt', f, key, lab});
  const arr = f => f === 'channels' ? o.channels.split(/,\s*/).filter(Boolean).map(capF) : f === 'exits' ? o.exits.split('\n').filter(Boolean) : o[f];
  const ms = (f, lab, opts) => msBox('tlTog', f, opts, arr(f), lab, 'tl-' + f);
  return `<div class="tl-grid">
      ${j.custom ? `<label class="field"><span class="lbl">Journey name</span><input class="in" data-act-change="tlName" value="${esc(j.name)}"></label>` : ''}
      ${sel('example', 'Topic or theme', uniq([...TOPICS, ...Object.values(JSPEC).map(sp => sp.example)]))}
      ${sel('type', 'Journey type', TYPE_OPTS)}
      ${sel('follow', 'How long the follow-up runs', FOLLOW_OPTS)}
      <div class="tl-wide">${sel('start', 'What starts it', KNOWN.start)}</div>
      <div class="tl-wide">${sel('sales', 'How Sales connects', SALES_OPTS)}</div></div>
    <div class="tl-ms">${ms('content', 'Content we offer', CONTENT_OPTS)}${ms('channels', 'Channels', KNOWN.ch)}
      ${ms('exits', 'When people leave', KNOWN.exits)}${ms('rules', 'Rules that matter most', RULE_OPTS)}
      ${msBox('tlTog', 'tags', OUTCOME_LIB, o.tags, 'Journey outcomes', 'tl-tags')}${msBox('tlTog', 'measures', MEASURE_LIB, o.measures, 'Success measures', 'tl-measures')}</div>`;
}
const tlMark = () => { const x = jxCur(); x.done = x.done || {}; if (x.done.tailor) x.done.tailor = null; };
ACT.tlSel = t => { const o = tailor(S.cur); const f = t.dataset.f; const k = 'tl' + S.cur + '|' + f;
  if (t.value === '__other') { OTHER.add(k); ssRe(); const a = $(`.ss-body textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); o[f] = t.value; tlMark(); ssRe(); };
ACT.tlTxt = t => { tailor(S.cur)[t.dataset.f] = t.value; tlMark(); save(); };
ACT.tlName = t => { const j = S.custom && S.custom[S.cur]; if (j && t.value.trim()) { j.name = t.value.trim(); save(); rerender(); } };
ACT.tlTog = t => { const o = tailor(S.cur); const f = t.dataset.f, v = t.dataset.v;
  const tog = a => a.includes(v) ? a.filter(y => y !== v) : a.concat(v);
  if (f === 'channels') o.channels = tog(o.channels.split(/,\s*/).filter(Boolean).map(capF)).join(', ');
  else if (f === 'exits') o.exits = tog(o.exits.split('\n').filter(Boolean)).join('\n');
  else o[f] = tog(o[f]);
  tlMark(); ssRe(); msKeep(t); };

/* the set-up steps */
function ssList(x){
  const j = J(S.cur); const a = audState(S.cur); const o = tailor(S.cur); const done = x.done || {};
  const stOf = s => s.status === 'confirmed' ? 'agreed' : s.status === 'forum' ? 'challenged' : s.status === 'changed' ? 'changed' : 'notyet';
  return [{k:'aud', t:'Who it is for', d: a.segs.length ? a.segs.length + ' segment' + (a.segs.length === 1 ? '' : 's') : 'Pick the audiences', st: done.aud ? 'agreed' : a.changed ? 'changed' : 'notyet'},
    {k:'tailor', t:'Tailor the journey', d: [o.type, o.follow].filter(Boolean).join(' · ') || 'Fit it to your use case', st: done.tailor ? 'agreed' : 'notyet'},
    ...x.steps.filter(s => s.ph === 'setup').map(s => ({k: s.key, t: s.t || 'New set-up step', d: s.dec === DECIDES_OPEN ? 'Decides: Open' : (s.dec || 'No one') + ' decides', st: stOf(s), s}))];
}
const SS_LBL = {agreed:'Saved', changed:'Changed', challenged:'To forum', notyet:''};
function setupSection(j, x){
  const L = ssList(x); if (!L.find(i => i.k === x.sstep)) x.sstep = L[0].k;
  const n = L.length; const cur = L.find(i => i.k === x.sstep); const ix = L.indexOf(cur);
  const saved = L.filter(i => i.st === 'agreed').length;
  return `<div class="sx-sum"><span>${saved} of ${n} steps saved</span></div>
    <div class="sx" role="tablist" style="grid-template-columns:repeat(${n},1fr) 120px"><div class="sx-line" style="left:calc(100%/${2 * n + 2});right:calc(120px + (100% - 120px)/${2 * n})">${L.slice(1).map((s, i) => `<i class="${L[i].st !== 'notyet' && s.st !== 'notyet' ? 'on' : ''}"></i>`).join('')}</div>
      ${L.map((s, i) => `<button class="sx-step ${s.k === x.sstep ? 'on' : ''} ${s.st !== 'notyet' ? 'done ' + s.st : ''}" role="tab" aria-selected="${s.k === x.sstep}" data-act="ssSel" data-k="${esc(s.k)}" ${s.s ? 'data-drag="setup" title="Drag to move this step"' : ''}>
        <span class="sx-dot">${s.st === 'agreed' ? '✓' : i + 1}</span><span class="sx-t">${esc(s.t)}</span><span class="sx-d">${esc(s.d)}</span>${SS_LBL[s.st] ? `<span class="sx-st">${SS_LBL[s.st]}</span>` : ''}</button>`).join('')}
      <button class="sx-step sx-addb" data-act="jxAdd" data-st="0" data-after="${cur.s ? esc(cur.k) : ''}" title="${cur.s ? 'Adds a step after ' + esc(cur.t) : 'Adds a step at the end'}"><span class="sx-dot">+</span><span class="sx-t">Add a step</span><span class="sx-d">${cur.s ? 'after this one' : 'at the end'}</span></button></div>
    <div class="card ss-body">${ssBody(j, x, cur, ix + 1)}
      <div class="row between ss-foot"><span class="row ss-acts">${cur.s ? (() => { const sp = x.steps.filter(y => y.ph === 'setup'); const k = sp.indexOf(cur.s);
          return `<button class="btn sm" data-act="jxDel">${ic('trash', 12)} Delete this step</button><button class="btn ghost sm" data-act="jxMove" data-d="-1" ${k > 0 ? '' : 'disabled'} title="Move this step one place earlier">← Move earlier</button><button class="btn ghost sm" data-act="jxMove" data-d="1" ${k < sp.length - 1 ? '' : 'disabled'} title="Move this step one place later">Move later →</button>`; })()
          : ix ? `<button class="btn ghost" data-act="ssSel" data-k="${esc(L[ix - 1].k)}">← ${esc(L[ix - 1].t)}</button>` : ''}</span>
        <div class="row" style="gap:8px">${cancelBtn(true)}${cur.s && cur.s.dec === DECIDES_OPEN ? `<button class="btn chal ${cur.s.status === 'forum' ? 'on' : ''}" data-act="ssSave">${cur.s.status === 'forum' ? '✓ Sent to the forum' : 'Send who decides to the forum'}</button>`
          : `<button class="btn lg ${cur.st === 'agreed' ? 'agree on' : ''}" data-act="ssSave" ${cur.s && !cur.s.dec ? 'disabled' : ''}>${cur.st === 'agreed' ? '✓ Saved' : 'Save this step'}</button>`}
          ${L[ix + 1] ? `<button class="btn ghost lg" data-act="ssSel" data-k="${esc(L[ix + 1].k)}">Next: ${esc(L[ix + 1].t)} →</button>` : `<button class="btn ghost lg" data-act="ssDone">Go to the journey →</button>`}</div></div></div>`;
}
function ssHead(n, t, sub, right){
  return `<div class="row between" style="align-items:flex-start;gap:16px;margin-bottom:16px"><div><div class="lbl" style="color:#0A63B0">Step ${n}</div><div class="h3" style="font-size:22px;margin-top:2px">${esc(t)}</div><div class="sub" style="margin-top:4px;font-size:14px">${sub}</div></div>${right || ''}</div>`;
}
function ssBody(j, x, cur, n){
  editBase(cur.k);
  if (cur.k === 'aud') return ssHead(n, 'Who This Journey Is For', `The ${esc(teamName(S.aud))} owns this journey. Pick the audiences it reaches, then the people within them.`) + audienceBody(j);
  if (cur.k === 'tailor') return ssHead(n, 'Tailor the Journey', `Proposed answers come from the ${esc(JOURNEYS[j.from || j.id] ? JOURNEYS[j.from || j.id].name : 'blank')} pattern. Change any of them for what your team wants this journey to do.`) + tailorBody(j);
  const s = cur.s; const sp = jspec(j.id); const def = SETUP4.find(g => g.id === s.id) || {};
  const chk = (x.chk = x.chk || {})[s.key] = (x.chk[s.key] || []);
  const decList = [...ROLE_TEAMS.filter(t => t !== 'AI agents' && t !== 'Marketing Enablement'), DECIDES_OPEN];
  const note = s.id && ((sp.sayNote || {})[s.id] || (sp.openNote || {})[s.id]);
  const extra = s.id === 'S1' ? `<div class="lbl" style="margin-top:16px">What the brief must settle</div><div class="dz-settle">${(sp.settle || []).map(([h, t], i) => `<div><span class="dz-pn">${i + 1}</span><div><b>${esc(h)}</b><div class="small" style="font-size:13px;line-height:19px;margin-top:2px">${esc(t)}</div></div></div>`).join('') || '<div class="muted small">Set in the brief.</div>'}</div>
      ${sp.openQ ? `<label class="field" style="margin-top:14px"><span class="lbl">Open question: ${esc(sp.openQ)}</span><textarea class="ta" style="min-height:50px" placeholder="Your answer, or who settles it and by when" data-act-change="jxOq">${esc(x.oq || '')}</textarea></label>` : ''}
      <a class="btn ghost sm" style="margin-top:12px" href="#/brief/${j.id}">Open the joint brief →</a>`
    : s.id === 'S3' ? `<div class="dz-note" style="margin-top:14px">${esc(def.note || '')}</div>${(sp.hardest || []).length ? `<div class="lbl" style="margin-top:14px">Where the room will debate</div>${sp.hardest.map(k => `<div class="dz-hr">${rowChip(k)} ${esc(rowDef(k).t)}</div>`).join('')}` : ''}` : '';
  return ssHead(n, s.t || 'New set-up step', s.id === 'S1' ? esc(SETUP_RULE) : 'Complete what this journey needs here, confirm who decides, then save the step.', stBadge(s.status)) + `<div class="ss-cols">
    <div><div class="h3" style="font-size:16px">What You Complete</div>
      ${s.id ? '' : selBox({v: s.t, opts: SETUP4.map(g => g.t), act:'jxPick', txt:'jxF', f:'t', key: s.key, lab:'Step name'})}
      ${selBox({v: s.work, opts: uniq([...(KNOWN.setupWork[s.id] || []), ...Object.values(KNOWN.setupWork).flat()]), act:'jxPick', txt:'jxF', f:'work', key: s.key, lab:'What this journey needs here'})}
      ${s.raci.length ? `<div class="lbl" style="margin-top:14px">Checklist</div>${s.raci.map((k, i) => `<label class="check ${chk[i] ? 'done' : ''}" style="margin:4px 0"><input type="checkbox" ${chk[i] ? 'checked' : ''} data-act-change="ssChk" data-i="${i}"><span>${esc(rowDef(k).t)} <span class="muted small">${rowShort(k)}</span></span></label>`).join('')}` : ''}
      ${extra}</div>
    <div class="ss-roles"><div class="h3" style="font-size:16px">Who Does It</div>
      <div class="lbl" style="margin-top:10px">Decides <span class="dz-h">exactly one team, or Open</span></div>
      <div class="chips">${decList.map(t => `<span class="chip sm round ${s.dec === t ? 'on' : ''} ${t === DECIDES_OPEN ? 'dz-openchip' : ''}" data-act="jxDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>
      ${note ? `<div class="dz-note" style="margin-top:8px">${esc(note)}</div>` : ''}
      <div class="lbl" style="margin-top:12px">Does the work</div>${teamChips('does', s, ROLE_TEAMS)}
      <div class="lbl" style="margin-top:12px">Has a say</div>${teamChips('say', s, ROLE_TEAMS.filter(t => t !== 'AI agents'))}
      <div class="small muted" style="margin-top:10px">Marketing Enablement is never accountable for a journey. AI agents assist; a person approves.</div>
      </div></div>`;
}
const inSS = t => !!(t && t.closest && t.closest('.ss-body'));
ACT.ssSel = t => { jxCur().sstep = t.dataset.k; ssRe(); };
ACT.ssChk = t => { const x = jxCur(); x.chk[x.sstep][+t.dataset.i] = t.checked; save(); };
ACT.ssSave = t => { const x = jxCur(); const L = ssList(x); const cur = L.find(i => i.k === x.sstep); const j = J(S.cur); x.done = x.done || {};
  if (cur.k === 'aud') { x.done.aud = x.done.aud ? null : now(); if (x.done.aud) record({screen:'Set it up', what: j.name + ' · who it is for', choice: audSummary(S.cur) || 'No audiences picked', type:'Set-up step'}); }
  else if (cur.k === 'tailor') { const o = tailor(S.cur); x.done.tailor = x.done.tailor ? null : now();
    if (x.done.tailor) record({screen:'Set it up', what: j.name + ' · tailored', choice: [o.type, o.example, 'Starts: ' + o.start, 'Sales: ' + o.sales, 'Follow-up: ' + o.follow, o.content.length ? 'Content: ' + o.content.join(', ') : ''].filter(Boolean).join(' · '), type:'Set-up step'}); }
  else { const s = cur.s; if (s.dec === DECIDES_OPEN) ACT.jxForum(t); else ACT.jxConfirm(t);
    const next = L[L.indexOf(cur) + 1]; if ((s.status === 'confirmed' || s.status === 'forum') && next) { x.sstep = next.k; ssRe(); } return; }
  editMark(); const next = L[L.indexOf(cur) + 1]; if (x.done[cur.k] && next) x.sstep = next.k;
  if (x.done[cur.k]) toast('Step saved to What we decided'); ssRe(); };
ACT.ssDone = () => { onlySec('flow'); S.jump = 'sec-flow'; save(); rerender(); PAGES.journey.after(); };

/* ---------- 2 The journey ---------- */
function flowStrip(j){
  const m = jSum(j.id); const o = tailor(j.id);
  const items = [['For', m.audience], ['Type', m.type], ['Topic', m.example], ['Content', o.content.join(', ')], ['Sales', o.sales], ['Follow-up', o.follow]].filter(a => a[1]);
  // One line by default; the full tailoring opens on demand, to save vertical space.
  return `<details class="fl-sumw" ${S.flSum ? 'open' : ''}><summary class="fl-sum" data-act="flSumTog"><span class="lbl" style="margin:0">Tailored</span><span class="fl-sumt">${esc([m.type, m.example, o.follow].filter(Boolean).join(' · '))}</span><span class="fl-sumc">${S.flSum ? 'Hide details' : 'Show details'}</span><button class="lnk" data-act="ssSel2" data-k="tailor">${ic('edit', 12)} Tailor it</button></summary>
    <div class="fl-strip">${items.map(([l, v]) => `<div><span class="lbl">${l}</span><span>${esc(v)}</span></div>`).join('')}</div></details>`;
}
ACT.flSumTog = (t, e) => { if (e && e.target.closest('[data-act="ssSel2"]')) return; S.flSum = !S.flSum; save(); rerender(); };
ACT.ssSel2 = t => { jxCur().sstep = t.dataset.k; onlySec('setup'); S.jump = 'sec-setup'; save(); rerender(); PAGES.journey.after(); };
function flowSection(j, x){
  const sp = jspec(j.id); const rules = tailor(j.id).rules;
  return `${flowStrip(j)}<div class="jgrid ${x.sel ? 'open' : ''}"><div class="jleft">
    ${region('board', () => runBoard(j, jxCur()))}
    <div class="dz-all"><span class="lbl" style="color:#fff">All stages · RACI 2.12</span> ${esc(ALL_STAGES_ROW.covers)}. <b>Decides:</b> ${esc(ALL_STAGES_ROW.dec)} · <b>Does the work:</b> ${esc(ALL_STAGES_ROW.does)}</div>
    <div class="dz-two">
      <div class="card"><div class="h3">Rules That Matter Most</div><ul class="dz-ul" style="margin-top:10px">${rules.map(r => `<li>${esc(r)}</li>`).join('') || '<li class="muted">None picked yet. Pick them in Tailor the journey.</li>'}</ul>
        <div class="small muted" style="margin-top:8px">Global rules (frequency, priority, suppression) are set once for the platform: RACI 1.6, marketing leadership decides.</div></div>
      <div class="card"><div class="h3">What If…</div><div class="small muted" style="margin:4px 0 10px">Answer each in a line. The answers save with the journey.</div>
        ${(sp.whatifs || []).map((w, i) => `<div style="margin-bottom:12px"><div style="font-weight:600;color:#0B2E59;font-size:14px;line-height:20px">${esc(w)}</div><textarea class="ta" style="min-height:44px;margin-top:6px" placeholder="Who decides, and what happens" data-act-change="jxWi" data-i="${i}">${esc((x.wi || {})[i] || '')}</textarea></div>`).join('') || '<div class="muted">None yet</div>'}</div></div>
  </div><div class="jright" role="complementary" aria-label="Edit the selected box"><button class="jp-x" data-act="jxSel" data-k="" title="Close (Esc)" aria-label="Close the panel">×</button>${region('editor', () => stepEditorPanel(jxCur()))}</div></div>`;
}
/* A slot between steps: hover shows "+" to insert a step there; while dragging, the nearest slot lights up. */
const flGap = (st, at, top, end) => `<span class="fl-v fl-gap ${top ? 'top' : ''} ${end ? 'short end' : ''}" data-st="${st}" data-at="${at}">${end ? '' : `<button class="fl-ins" data-act="jxAdd" data-st="${st}" data-at="${at}" title="Insert a step here" aria-label="Insert a step here">+</button>`}</span>`;
function runBoard(j, x){
  const m = jSum(j.id); const n = x.stages.length; const kp = (JOURNEYS[j.from || j.id] || {}).kpis || [];
  return `<div class="fl-in"><span>${ic('arrow', 13)} Starts when</span>${esc(m.start || 'Set the starting signal')}</div>
    <div class="fl" style="grid-template-columns:repeat(${n},minmax(var(--colmin,176px),1fr)) 96px">${x.stages.map((g, i) => {
      const steps = x.steps.filter(s => s.st === g.id); const sel = x.sel === 'stage:' + g.id;
      const kpi = g.kpi != null ? g.kpi : (g.id <= 5 ? kp[g.id] || '' : '');
      return `<div class="fl-col"><div class="fl-shw">${n > 1 ? `<button class="fl-sx" data-act="stDelK" data-id="${g.id}" title="Delete this stage" aria-label="Delete stage ${esc(g.t)}">×</button>` : ''}<button class="stagehd fl-sh ${sel ? 'on' : ''}" style="background:${g.c}" data-act="jxSel" data-k="stage:${g.id}" title="Click to rename, move or delete this stage">${i + 1} ${esc(tc(g.t))}<span class="fl-ed">${ic('edit', 11)}</span></button></div>
        <div class="kpi fl-kpi">${esc(kpi || 'Add a measure for this stage')}</div>
        <div class="fl-steps" data-st="${g.id}">${i ? '<span class="fl-carr">→</span>' : ''}${steps.length ? flGap(g.id, 0, true) : ''}${steps.map((s, k) => { const b = branchOf(s);
          return `${k ? flGap(g.id, k) : ''}${nodeBox(x, s)}${b ? `<span class="fl-v"></span><div class="diamond fl-dia ${b.q ? '' : 'fl-dia-new'}" data-act="jxSel" data-k="${esc(s.key)}" role="button" tabindex="0" title="Edit this decision">${esc(b.q || 'New decision: write the question')}</div>${b.yes ? `<div class="fl-yes">Yes · ${esc(b.yes)}</div>` : ''}${b.no ? `<div class="fl-no"><span>→ NO</span>${esc(b.no)}</div>` : ''}` : ''}`; }).join('')}
          ${steps.length ? flGap(g.id, steps.length, false, true) : flGap(g.id, 0, false, true)}<div class="fl-adds"><button class="node fl-add" data-act="jxAdd" data-st="${g.id}">${ic('plus', 13)} Add a step</button><button class="node fl-add fl-adddz" data-act="dzAdd" data-st="${g.id}" title="Add a Yes/No fork to this stage">◆ Add a decision</button></div></div></div>`; }).join('')}
      <button class="node fl-add fl-addst" data-act="stAdd" data-after="${x.stages[n - 1] ? x.stages[n - 1].id : ''}">${ic('plus', 14)} Add a stage</button></div>
    <div class="fl-out"><span>Leaves when</span>${esc(m.exits.split('\n').filter(Boolean).join(' · ') || 'Set the exits')}</div>
    <div class="fl-loop">${ic('refresh', 14)} ${RUN_LOOP.map(esc).join(' → ')}</div>`;
}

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
const FAB_PAGES = new Set(['journey', 'brief', 'across', 'overlaps', 'decided', 'compare', 'run']);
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
  s.status = 'forum'; editMark(); record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Open: who decides goes to the leadership forum' + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), type:'To forum', step: s.key});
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
/* Moving steps. Numbers come from the order, so they update on their own. Decision targets saved as
   "2.3 Step name" are re-pointed to the step's new number after any move, insert or delete. */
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
ACT.jxAdd = t => { const x = jxCur(); const n = +t.dataset.st; const g = stageOf(x, n);
  const s = {key: 'n' + uid(), id:'', ph: n ? 'run' : 'setup', st: n, t:'', ty: n ? 'push' : '', person:'', work:'', sin:'', out:'', ch:'', dec:'Audience pod', does:[], say:[], raci: g ? g.rows.slice() : [], ai:'', mc:'', mm:'', tag:'', br:'', status:'changed', added:true};
  const same = x.steps.filter(y => y.st === n);
  let at = t.dataset.at != null && t.dataset.at !== '' ? +t.dataset.at : same.length;
  if (!n && t.dataset.after) { const a = same.findIndex(y => y.key === t.dataset.after); if (a >= 0) at = a + 1; }
  if (!n) s.t = ''; s.pristine = stepSig(s);
  x.steps.push(s); keepRefs(x, () => placeStep(x, s, n, at)); EDIT = {jid: S.cur, key: s.key, json: null, isNew: true};
  if (n) x.sel = s.key; else { x.sstep = s.key; s.t = ''; } save(); refresh('board', 'setupboard', 'prog', 'editor');
  if (!n) { const e = $('.ss-body select[data-f="t"]'); if (e) e.focus(); toast('Step added. Name it, then confirm who decides. Drag it in the steps above to move it.'); return; }
  const sel = $('.dz-ed select[data-f="t"]'); if (sel) sel.focus(); toast('Step ' + stepNum(x, s) + ' added. Pick a known step to fill it in, or choose Other to write your own.'); };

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
  const g = {id, t:'New stage', sub:'', c: STAGE_COLORS[(id - 6) % STAGE_COLORS.length], rows:[], covers:'', dec:'Audience pod', added:true};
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
ACT.jxWi = t => { const x = jxCur(); x.wi[t.dataset.i] = t.value; save(); };
ACT.jxOq = t => { jxCur().oq = t.value; save(); };
ACT.jxResetAll = () => ask('Your edits and confirmations for this journey are cleared. Saved decisions stay in What we decided. You can undo this.', 'Start again', () => {
  const keep = (S.jx[S.cur] || {}).sum; delete S.jx[S.cur]; if (keep && S.custom && S.custom[S.cur]) jx(S.cur).sum = keep; save(); rerender(); toast('Back to the proposed journey', {undo: true}); }, {title: 'Start this journey again?', label: 'start again'});
function jxSaveNow(){
  const j = J(S.cur); const x = jxCur(); x.saved = now(); jv(j.id).saved = x.saved;
  const a = jxCounts(x, 'setup'), b = jxCounts(x, 'run'); const added = x.steps.filter(s => s.added).length; const ns = x.stages.filter(g => g.added).length;
  record({screen:'Journey', what:'Journey saved · ' + j.name, choice:`${x.stages.length} stages · Set-up: ${a.conf} of ${a.n} steps confirmed · Flow: ${b.conf} of ${b.n} steps confirmed${added ? ' · ' + added + ' step' + (added === 1 ? '' : 's') + ' added' : ''}${ns ? ' · ' + ns + ' stage' + (ns === 1 ? '' : 's') + ' added' : ''}${a.open + b.open ? ' · ' + (a.open + b.open) + ' still Open' : ''}`, type:'Journey saved'});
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
function outputSection(j, x){
  const m = jSum(j.id); const sp = jspec(j.id); const c = jxCounts(x); const o = tailor(j.id);
  const open = ordered(x).filter(s => s.dec === DECIDES_OPEN); const notyet = ordered(x).filter(s => s.status !== 'confirmed' && s.dec !== DECIDES_OPEN);
  const wis = (sp.whatifs || []).map((w, i) => [w, (x.wi || {})[i]]).filter(a => a[1]);
  return `<div class="of-sum">${[['Audience pod', teamName(S.aud)], ['Audiences', m.audience], ['Type', m.type], ['Purpose', m.purpose], ['Topic', m.example], ['Starts when', m.start], ['Leaves when', m.exits.split('\n').filter(Boolean).join(' · ')], ['Content we offer', o.content.join(', ')], ['Channels', m.channels], ['How Sales connects', o.sales], ['Follow-up runs', o.follow], ['Rules that matter', o.rules.join(' · ')], ['Outcomes', m.tags ? m.tags.join(' · ') : m.tagLines.join(' · ')], ['Success measures', m.measures ? m.measures.join(' · ') : '']].filter(a => a[1]).map(([l, v]) => `<div><span class="lbl">${l}</span><div>${esc(v)}</div></div>`).join('')}</div>
    <div class="of-stats"><span><b>${x.stages.length}</b> stages</span><span><b>${x.steps.filter(s => s.ph === 'run').length}</b> steps in the journey</span><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${open.length ? `<span class="dz-o"><b>${open.length}</b> still Open</span>` : ''}<span class="muted">${x.saved ? 'Saved ' + esc(x.saved) : 'Not saved yet'}</span></div>
    <div class="of-flowmini">${x.stages.map((g, i) => `<div><span style="background:${g.c}">${i + 1} ${esc(g.t)}</span>${x.steps.filter(s => s.st === g.id).map(s => `<i>${esc(stepNum(x, s))} ${esc(s.t)}</i>`).join('')}</div>`).join('')}</div>
    <div class="h3" style="font-size:18px;margin:20px 0 10px">Roles and Responsibilities We Decided</div>
    <div class="lbl" style="margin-bottom:6px">Set it up</div>${rolesTable(x, 'setup')}
    <div class="lbl" style="margin:16px 0 6px">The journey</div>${rolesTable(x, 'run')}
    <div class="dz-two" style="margin-top:16px">
      <div class="card"><div class="h3">Still to Settle</div>
        ${open.length ? `<div class="lbl" style="margin-top:10px">Decides is Open</div>${open.map(s => `<div class="dz-hr">${esc(stepNum(x, s))} ${esc(s.t)}${s.status === 'forum' ? ' <span class="badge st-challenged">To forum</span>' : ''}</div>`).join('')}` : ''}
        ${notyet.length ? `<div class="lbl" style="margin-top:10px">Roles not confirmed yet</div><div class="small" style="font-size:13px;line-height:20px">${notyet.map(s => esc(stepNum(x, s) + ' ' + s.t)).join(' · ')}</div>` : ''}
        ${!open.length && !notyet.length ? '<div class="sub" style="margin-top:8px">Every step has its roles confirmed.</div>' : ''}
        ${sp.openQ ? `<div class="lbl" style="margin-top:12px">Open question</div><div style="font-size:14px;line-height:20px"><b>${esc(sp.openQ)}</b><br>${esc(x.oq || 'No answer yet')}</div>` : ''}</div>
      <div class="card"><div class="h3">What-Ifs We Answered</div>${wis.length ? wis.map(([q, a]) => `<div style="margin-top:10px;font-size:14px;line-height:20px"><b style="color:#0B2E59">${esc(q)}</b><br>${esc(a)}</div>`).join('') : '<div class="sub" style="margin-top:8px">None answered yet. Answer them in The Journey.</div>'}</div></div>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button class="btn ghost lg" data-act="outDoc">${ic('download', 14)} Download (Word)</button><button class="btn ghost lg" data-act="outMd">${ic('download', 14)} Markdown for agents</button><button class="btn ghost lg" data-act="flowPng">${ic('download', 14)} Picture of the flow</button><button class="btn lg" data-act="jxSave">Save the journey</button></div>`;
}
ACT.outDoc = () => {
  const j = J(S.cur); const x = jx(j.id); const m = jSum(j.id); const sp = jspec(j.id); const o = tailor(j.id);
  const tbl = ph => `<table><tr><th>${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th>Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th>AI assist</th><th>Measure</th>' : ''}<th>Status</th></tr>${ordered(x).filter(s => s.ph === ph).map(s => `<tr><td>${esc(stepNum(x, s))} ${esc(s.t)}${ph === 'run' ? '<br><i>' + esc((stageOf(x, s.st) || {}).t || '') + '</i>' : ''}</td><td>${esc(s.dec || '—')}</td><td>${esc(s.does.join(', '))}</td><td>${esc(s.say.join(', '))}</td>${ph === 'run' ? `<td>${esc(s.ai)}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': '))}</td>` : ''}<td>${ST_LBL[s.status][0]}</td></tr>`).join('')}</table>`;
  let b = `<h1>${esc(j.name)}</h1><p>${esc(teamName(audOfJ(j.id)))} · exported ${esc(now())}. Illustrative journey on a proposed operating model. Owners are proposed, not approved.</p>
    <table>${[['Audience', m.audience], ['Type', m.type], ['Purpose', m.purpose], ['Topic', m.example], ['Starts when', m.start], ['Leaves when', m.exits.split('\n').join('; ')], ['Content we offer', o.content.join(', ')], ['Channels', m.channels], ['How Sales connects', o.sales], ['Follow-up runs', o.follow], ['Rules that matter', o.rules.join('; ')], ['Outcomes', m.tags ? m.tags.join(', ') : m.tagLines.join('; ')], ['Success measures', m.measures ? m.measures.join(', ') : '']].filter(a => a[1]).map(([l, v]) => `<tr><th style="width:22%">${l}</th><td>${esc(v)}</td></tr>`).join('')}</table>
    <h2>The always-on flow</h2><table><tr>${x.stages.map((g, i) => `<th>${i + 1} ${esc(g.t)}</th>`).join('')}</tr><tr>${x.stages.map(g => `<td>${x.steps.filter(s => s.st === g.id).map(s => `<p><b>${esc(stepNum(x, s))} ${esc(s.t)}</b>${s.ty ? ' (' + JTYPES[s.ty].n + ')' : ''}<br>${esc(s.person && s.person !== 'No visible step' ? s.person : s.work)}<br><i>Decides: ${esc(s.dec || '—')}</i>${s.br ? '<br>◆ ' + esc(s.br) : ''}</p>`).join('')}</td>`).join('')}</tr></table>
    <p>Always on: people enter whenever they act or qualify, results are measured as they happen, and the team tunes message, timing or audience before it loops back to the start.</p>
    <h2>Roles and responsibilities</h2><h3>Set it up</h3>${tbl('setup')}<h3>The flow</h3>${tbl('run')}`;
  const wis = (sp.whatifs || []).map((w, i) => [w, (x.wi || {})[i]]).filter(a => a[1]);
  if (wis.length || x.oq) b += `<h2>Answers</h2><ul>${sp.openQ && x.oq ? `<li><b>${esc(sp.openQ)}</b> ${esc(x.oq)}</li>` : ''}${wis.map(([q, a]) => `<li><b>${esc(q)}</b> ${esc(a)}</li>`).join('')}</ul>`;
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
          <dl><dt>What starts it</dt><dd>${esc(t.d)}</dd><dt>Intent</dt><dd>${esc(t.intent)}</dd><dt>Rules that matter</dt><dd>${esc(t.rules)}</dd><dt>Brief</dt><dd>${esc(t.brief)}</dd></dl></div>`).join('')}</div>
        <div class="lib-note">One journey can move from pull to push.</div>`,
      outcomes: () => groups(OUTCOME_LIB),
      measures: () => groups(MEASURE_LIB),
      teams: () => `<div class="lib-teams"><div><div class="lib-gh">Marketing</div><div class="lib-chips">${ROLE_TEAMS.filter(t => TEAM_GROUP[t]).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
          <div><div class="lib-gh">Outside Marketing</div><dl class="lib-out">${ROLE_TEAMS.filter(t => !TEAM_GROUP[t]).map(t => `<dt>${esc(t)}</dt><dd>${TEAM_NOTE[t] ? esc(TEAM_NOTE[t]) : '<span class="muted">—</span>'}</dd>`).join('')}</dl></div></div>
        <div class="lib-key"><span class="wp dec">Decides = A</span><span class="wp does">Does the work = R</span><span class="wp say">Has a say = C</span><span>I is not shown on step cards. A/R counts as both Decides and Does the work. IT appears only in RACI 3 (platform support), not in journey set-up or running.</span></div>`
    }[tab]();
    return `<div class="lib"><div class="lib-hd"><div class="eyebrow">The shared frame</div><h2>Libraries</h2></div>
      <div class="lib-tabs" role="tablist">${LIB_TABS.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-act="libTab" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="lib-body">${body}</div></div>`;
  }
};
ACT.libTab = t => { S.libTab = t.dataset.v; save(); rerenderModal(); };

/* ---------- Across all three journeys (Part E) ---------- */
function openSteps(){
  const out = [];
  allJourneys().forEach(j => { const x = jx(j.id); x.steps.filter(s => s.dec === DECIDES_OPEN).forEach(s => out.push([j.name, stepNum(x, s) + ' ' + s.t + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), s.status === 'forum'])); });
  return out;
}
function acrossHTML(){
  const c = S.cross = S.cross || {lead:'', sees:'', rule:'', note:'', saved:null};
  const js = ['u2k', 'event', 'sales'].map(J);
  return `<div class="dz-two" style="grid-template-columns:1.25fr 1fr">
    <div class="card" style="border:2px solid #0A63B0"><div class="eyebrow">WHEN JOURNEYS OVERLAP</div><div class="h3" style="font-size:19px;margin-top:4px">One Advisor, Three Journeys, One Week</div>
      <div style="margin-top:8px;font-size:15px;line-height:22px">${esc(CROSS.scenario)}</div>
      <div class="dz-wk">${js.map((j, i) => `<div><span class="lbl">Journey ${i + 1}</span><b>${esc(j.name)}</b><span class="small muted">${esc(['Registers after reading topic content', 'Registers for the event', 'Meets a sales rep'][i])}</span></div>`).join('')}</div>
      <div class="lbl" style="margin-top:14px">Which journey leads?</div>
      <div class="chips" style="margin-top:6px">${js.map(j => `<span class="chip ${c.lead === j.name ? 'on' : ''}" data-act="crPick" data-f="lead" data-v="${esc(j.name)}">${esc(j.name)}</span>`).join('')}</div>
      <label class="field" style="margin-top:12px"><span class="lbl">What does the person see?</span><textarea class="ta" style="min-height:56px" data-act-change="crText" data-f="sees" placeholder="e.g., The event confirmation sends. The sales follow-up leads that week. The topic nurture pauses.">${esc(c.sees)}</textarea></label>
      <div class="lbl" style="margin-top:12px">Which rule settles it?</div>
      <div class="chips" style="margin-top:6px">${CROSS.settle.map(r => `<span class="chip sm ${c.rule === r ? 'on' : ''}" data-act="crPick" data-f="rule" data-v="${esc(r)}">${esc(r)}</span>`).join('')}</div>
      <div class="row" style="margin-top:14px;gap:10px"><button class="btn lg" data-act="crSave" ${c.lead && c.rule ? '' : 'disabled'}>Save the answer</button><span class="small muted">${c.saved ? 'Saved ' + esc(c.saved) : 'Pick who leads and the rule to save.'}</span></div></div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <div class="card"><div class="h3">Patterns Across the Three</div><ul class="dz-ul" style="margin-top:8px">${CROSS.patterns.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="card"><div class="h3">Still Open</div><div class="small muted" style="margin:4px 0 8px">Steps where Decides is Open, live from each team's journey, and questions the room still has to settle.</div>
        ${[...openSteps(), ...CROSS.opens.map(o => [o[0], o[1], false])].map(([jn, t, f]) => `<div class="dz-hr"><span class="wp dz-open">${esc(jn)}</span> ${esc(t)}${f ? ' <span class="badge st-challenged">To forum</span>' : ''}</div>`).join('')}</div></div></div>`;
}
PAGES.across = {
  w: 1440, title: 'Across all three journeys',
  render(){
    return header('journey') + `<div class="wrap" style="padding-top:24px"><div class="eyebrow">ACROSS ALL THREE JOURNEYS</div><h1 class="title" style="margin:4px 0 6px">Where the Journeys Meet</h1>
      <div class="sub" style="font-size:16px;margin-bottom:18px">The same person can qualify for more than one journey. Settle who leads, what the person sees, and which rule decides it.</div>${acrossHTML()}
      <div class="row" style="margin-top:18px;gap:10px"><a class="btn ghost" href="#/journey/${S.cur}">← Back to the flow</a><a class="btn ghost" href="#/overlaps">More overlap scenarios</a></div></div>`;
  }
};
ACT.crPick = t => { const c = S.cross; c[t.dataset.f] = c[t.dataset.f] === t.dataset.v ? '' : t.dataset.v; c.saved = null; save(); rerender(); };
ACT.crText = t => { S.cross[t.dataset.f] = t.value; save(); };
ACT.crSave = () => { const c = S.cross; c.saved = now();
  record({screen:'Across journeys', what:'One advisor, three journeys, one week', choice:`${c.lead} leads · settled by ${c.rule}${c.sees ? ' · The person sees: ' + c.sees : ''}`, type: /forum/i.test(c.rule) ? 'To forum' : 'Overlap decided'});
  toast('Saved to What we decided'); rerender(); };

/* facilitator compare page: add the cross-journey view under the splits */
(() => { const base = PAGES.compare.render; PAGES.compare.render = function(p){ return base.call(this, p) + `<div class="wrap" style="padding-top:0"><div class="h3" style="font-size:20px;margin-bottom:12px">Across All Three Journeys</div>${acrossHTML()}</div>`; }; })();

/* home is where teams pick the journey: the cards open it (setAud), "Create your own" starts a blank one (newBlank). */
ACT.newBlank = () => {
  const id = 'c' + uid(); const base = clone(JOURNEYS.u2k);
  const def = Object.assign(base, {id, custom:true, from:null, name:'Our new journey', team: S.aud, badge:'Your own', blurb:'A journey your team designed.'});
  S.custom = S.custom || {}; S.custom[id] = def; S.cur = id; const x = jx(id); x.sstep = 'aud';
  record({screen:'Home', j: def.name, what:'New journey started', choice:'Blank journey · ' + teamName(S.aud), type:'Journey created'});
  onlySec('setup'); S.jump = 'sec-setup'; save(); toast('New journey. Start with who it is for, then name it in Tailor the journey.'); go('journey/' + id); };
PAGES.pick = {w: 1440, title: 'Pick a journey', render(p){ setTimeout(() => go(p[0] && JSPEC[p[0]] ? 'journey/' + p[0] : 'home'), 0); return ''; }};
PAGES.create = {w: 1440, title: 'Pick a journey', render(){ setTimeout(() => go('home'), 0); return ''; }};

/* exports: every stage and step with its roles and status */
function stepsExport(jid){
  const x = jx(jid);
  return ordered(x).map(s => ({n: stepNum(x, s), ph: s.ph, st: s.ph === 'setup' ? 'Set it up' : (stageOf(x, s.st) || {}).t, t: s.t, ty: s.ty ? JTYPES[s.ty].n : '', roles: rolesLine(s), status: ST_LBL[s.status][0], raci: s.raci.map(rowShort).join(', ')}));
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
