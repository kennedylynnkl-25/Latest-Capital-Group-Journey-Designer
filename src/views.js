/* MAP Journey Designer · the three readout views (patches 51 to 54).
   1. Our journey on a page: section 3 of each journey (replaces Outputs).
   2. What we decided: Show and tell · Compare · Log (absorbs the Facilitator view; #/compare opens Compare).
   3. Leadership readout: replaces the Day 2 readout (#/readout).
   On screen, roles are the brief-section roles only (Owns it · Does the work · Gives input · Kept in the loop).
   Per-step "who decides" stays in the step editor and the Word appendix. */
'use strict';

/* ---------- shared helpers ---------- */
const VW_CHIP = {agreed:['Agreed by the teams', 'vc-ag'], forum:['Ruled by the forum', 'vc-fo'], alpha:['Alpha proposal', 'vc-al'], cg:['To confirm with CG', 'vc-cg']};
const vChip = k => `<span class="vchip ${VW_CHIP[k][1]}">${VW_CHIP[k][0]}</span>`;
const vChipMd = k => '[' + VW_CHIP[k][0] + ']';
const vEmpty = () => '<div class="vw-empty">Nothing here yet</div>';
const vJ = () => allJourneys();
const vName = j => jbState(j.id).name || j.name;
const vTeam = j => jbState(j.id).team || teamName(audOfJ(j.id));

/* Roles per brief section for one journey: agreed (👍), changed (moved), challenged */
function vRoles(jid){
  const jb = jbState(jid);
  const secs = twSets().map(s => { const T = twState(jb, s.n); return {s, ag: Object.keys(T.ag).length, mv: Object.keys(T.mv).length, ch: T.ch.length, T}; });
  return {secs, ag: secs.reduce((n, x) => n + x.ag, 0), mv: secs.reduce((n, x) => n + x.mv, 0), ch: secs.reduce((n, x) => n + x.ch, 0)};
}
/* Readiness: the Marketing Enablement answers. dot: ok (all Yes), part (some Partly), no (any No), none (not answered) */
function vReady(jid){
  const jb = jbState(jid); const fs = JB_FIELDS.filter(f => f.kind === 'me'); const st = fs.map(f => ((jb.f[f.id] || {}).st || ''));
  const dot = !st.some(Boolean) ? 'none' : st.some(s => /^No/.test(s)) ? 'no' : st.some(s => /^Partly/.test(s)) || st.some(s => !s) ? 'part' : 'ok';
  return {dot, gaps: fs.filter((f, i) => /^(Partly|No)/.test(st[i])).length, n: fs.length, label: {ok:'Ready', part:'Partly ready', no:'Not ready', none:'Not answered'}[dot]};
}
const vDot = r => `<span class="vdot ${r.dot}" aria-hidden="true"></span>${esc(r.label)}${r.gaps ? ' · ' + r.gaps + ' gap' + (r.gaps === 1 ? '' : 's') : ''}`;

/* What we changed from the example: compares the journey with its example by card key */
function jDiff(jid){
  const x = jx(jid); const sp = aoSpec(jid);
  const now = x.steps.filter(s => s.ph === 'run' && !(typeof jdBlank === 'function' && jdBlank(s)));
  if (!sp) return {blank: true, lines: [], n: now.length, st: x.stages.length};
  const seed = sp.nodes.map(aoNode); const D = defaultStages(jid);
  const nm = s => s.kind === 'exit' ? 'Exit: ' + (s.where || 'exit') : s.kind === 'decision' ? (s.q || s.t || 'Decision') : (s.t || 'New step');
  const ixNow = st => x.stages.findIndex(g => g.id === st) + 1, ixSeed = st => D.findIndex(g => g.id === st) + 1;
  const S0 = Object.fromEntries(seed.map(s => [s.key, s])); const N0 = Object.fromEntries(now.map(s => [s.key, s]));
  const lines = [];
  now.forEach(s => { const o = S0[s.key];
    if (!o) { lines.push({k:'Added', t: nm(s) + (ixNow(s.st) ? ' (stage ' + ixNow(s.st) + ')' : '')}); return; }
    const ch = [];
    if (s.kind !== 'exit' && s.kind !== 'decision' && (s.t || '') !== (o.t || '')) ch.push('title');
    if (s.kind === 'decision' && (s.q || '') !== (o.q || '')) ch.push('question');
    if ((s.trg || '') !== (o.trg || '')) ch.push('signal');
    if ((s.act || '') !== (o.act || '')) ch.push('action');
    if ((s.wait || '') !== (o.wait || '')) ch.push('wait');
    if (s.kind === 'exit' && (s.where || '') !== (o.where || '')) ch.push('exit');
    if (ch.length) lines.push({k:'Changed', t: nm(s) + ': ' + ch.join(', ')});
    if (s.st !== o.st) lines.push({k:'Moved', t: nm(s) + ': stage ' + ixSeed(o.st) + ' → ' + (ixNow(s.st) || '?'), am: true}); });
  seed.forEach(o => { if (!N0[o.key]) lines.push({k:'Removed', t: nm(o)}); });
  x.stages.forEach((g, i) => { const d = D.find(y => y.id === g.id);
    if (!d) lines.push({k:'Added', t:'Stage ' + (i + 1) + ': ' + g.t, am: true});
    else { if (tc(g.t) !== tc(d.t)) lines.push({k:'Changed', t:'Stage ' + (i + 1) + ' renamed: ' + d.t + ' → ' + g.t, am: true}); if ((g.goal || '') !== (d.goal || '')) lines.push({k:'Changed', t:'Stage ' + (i + 1) + ' ' + g.t + ': goal'}); } });
  D.forEach(d => { if (!x.stages.some(g => g.id === d.id)) lines.push({k:'Removed', t:'Stage: ' + d.t, am: true}); });
  return {blank: false, lines};
}
const jDiffTop = (jid, n) => { const d = jDiff(jid); if (d.blank) return ['Built from blank: ' + d.n + ' step' + (d.n === 1 ? '' : 's') + ' across ' + d.st + ' stage' + (d.st === 1 ? '' : 's')];
  return d.lines.length ? d.lines.slice(0, n).map(l => l.k + ': ' + l.t) : ['No changes from the example yet']; };

/* Still open, for one journey. key: what "Raise to leadership" is stored under (x.raise[key]) */
function vOpen(jid){
  const j = J(jid); const jb = jbState(jid); const x = jx(jid); const out = [];
  twSets().forEach(s => twState(jb, s.n).ch.forEach(c => out.push({key:'ch:' + c.id, row:'tw:' + s.n + ':' + (c.key || c.team), kind:'Challenged role', t: s.t + ': ' + twLbl(c.key || c.team) + (twChalLine(c) ? ' · ' + twChalLine(c) : ''), dim:'People'})));
  scList(jid).filter(c => c.st === 'split' || c.st === 'parked').forEach(c => out.push({key:'sc:' + c.id, row:'sc:' + jid + '.' + c.id, kind: c.st === 'split' ? 'Scenario split between teams' : 'Scenario parked', t: c.q + (c.rule ? ' · ' + c.rule : ''), dim:'Governance'}));
  const sp = jspec(jid); if (sp.openQ && !(x.oq || '').trim()) out.push({key:'oq', kind:'Open question', t: sp.openQ, dim:'Process'});
  (S.parking || []).filter(p => p.j === j.name || p.j === vName(j)).forEach(p => out.push({key:'pk:' + p.id, kind: p.kind === 'Question' ? 'Open question' : p.kind === 'Activation model' ? 'Activation model' : 'Parking lot', t: p.t, dim: p.kind === 'Activation model' ? 'Process' : 'Process'}));
  return out.map(o => Object.assign(o, {raised: !!((x.raise || {})[o.key])}));
}
ACT.raiseTog = t => { const x = jx(t.dataset.j); x.raise = x.raise || {}; const k = t.dataset.k; if (x.raise[k]) delete x.raise[k]; else x.raise[k] = true; x.rev = Date.now();
  if (x.raise[k]) record({screen:'Designed Journey Output', j: J(t.dataset.j).name, what:'Raised to leadership', choice: t.dataset.t || k, type:'For leadership'}); else save();
  rerender(); toast(x.raise[k] ? 'Raised to leadership' : 'No longer raised'); };

/* ---------- present mode: one screen at a time, arrow keys, Esc ---------- */
let PRES = null;
function present(slides, title){ if (!slides.length) { toast('Nothing to present yet'); return; } PRES = {slides, i: 0, title: title || ''}; presPaint(); }
function presPaint(){
  let d = $('#pres'); if (!PRES) { if (d) d.remove(); document.body.style.overflow = ''; return; }
  if (!d) { d = document.createElement('div'); d.id = 'pres'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.appendChild(d); }
  document.body.style.overflow = 'hidden';
  const {slides, i} = PRES;
  d.innerHTML = `<div class="pr-top"><span>${esc(PRES.title)}</span><span>${i + 1} of ${slides.length}</span><button class="pr-x" data-act="presX" aria-label="Close present mode">×</button></div>
    <div class="pr-slide">${slides[i]}</div>
    <div class="pr-nav"><button class="btn ghost" data-act="presGo" data-d="-1" ${i ? '' : 'disabled'}>← Back</button><span class="small muted">Arrow keys move · Esc closes</span><button class="btn" data-act="presGo" data-d="1" ${i < slides.length - 1 ? '' : 'disabled'}>Next →</button></div>`;
  if (d.requestFullscreen && !document.fullscreenElement) { try { d.requestFullscreen().catch(() => {}); } catch (e) {} }
}
ACT.presGo = t => { if (!PRES) return; PRES.i = Math.min(PRES.slides.length - 1, Math.max(0, PRES.i + +t.dataset.d)); presPaint(); };
ACT.presX = () => { PRES = null; if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); presPaint(); };
document.addEventListener('keydown', e => { if (!PRES) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); ACT.presGo({dataset:{d:1}}); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ACT.presGo({dataset:{d:-1}}); }
  else if (e.key === 'Escape') { e.preventDefault(); ACT.presX(); } });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && PRES && $('#pres')) { /* left full screen with Esc: keep the overlay until Esc or × */ } });

/* =================== 1. OUR JOURNEY ON A PAGE =================== */
function opBlocks(j){
  const x = jx(j.id); const jb = jbState(j.id); const d = jDiff(j.id); const R = vRoles(j.id); const open = vOpen(j.id);
  const all = !!S.opAll;
  const C = d.blank ? `<p class="op-p">Built from blank: ${d.n} step${d.n === 1 ? '' : 's'} across ${d.st} stage${d.st === 1 ? '' : 's'}</p>`
    : d.lines.length ? `<ul class="op-diff">${(all ? d.lines : d.lines.slice(0, 8)).map(l => `<li><span class="op-k k-${l.k.toLowerCase()}">${l.k}</span>${esc(l.t)}</li>`).join('')}</ul>${d.lines.length > 8 ? `<button class="lnk" data-act="opAll">${all ? 'Show fewer' : 'Show all ' + d.lines.length}</button>` : ''}` : vEmpty();
  const scAg = scList(j.id).filter(scAnswered);
  const ft = FT_ROWS.map(r => ({r, v: ftAns(audOfJ(j.id), r.id)})).filter(o => o.v.v === 'agree');
  const rolesAg = R.secs.filter(s => s.ag || s.mv);
  const D = (rolesAg.length || scAg.length || ft.length) ? `
    ${rolesAg.length ? `<div class="op-sub">Roles</div><ul class="op-ul">${rolesAg.map(s => `<li>${esc(twSetLbl(s.s))}: ${s.ag ? s.ag + ' agreed' : ''}${s.ag && s.mv ? ', ' : ''}${s.mv ? s.mv + ' changed' : ''}</li>`).join('')}</ul>` : ''}
    ${scAg.length ? `<div class="op-sub">Stress-test answers</div><ul class="op-ul">${scAg.map(c => `<li><b>${esc(c.q)}</b> ${esc(scLine(c).filter(l => !/^Status/.test(l)).join(' · '))}</li>`).join('')}</ul>` : ''}
    ${ft.length ? `<div class="op-sub">From → To</div><ul class="op-ul">${ft.map(o => `<li>${esc(o.r.dim)}: ${esc(o.r.to)}${o.v.note ? ' · ' + esc(o.v.note) : ''}</li>`).join('')}</ul>` : ''}` : vEmpty();
  const must = jbMustBeTrue(j.id);
  const E = must.length ? must.map(g => `<div class="op-sub">${g.s.n}. ${esc(g.s.t)}</div><ul class="op-ul">${g.items.map(r => `<li><b>${esc(r.f.q)}</b> ${esc(r.v.join('; '))}</li>`).join('')}</ul>`).join('') : vEmpty();
  const F = open.length ? `<ul class="op-open">${open.map(o => `<li><div><span class="op-k">${esc(o.kind)}</span>${esc(o.t)}</div><label class="fac-sw sm"><input type="checkbox" ${o.raised ? 'checked' : ''} data-act-change="raiseTog" data-j="${j.id}" data-k="${esc(o.key)}" data-t="${esc(o.kind + ': ' + o.t)}"><span class="fac-tr"><i></i></span>Raise to leadership</label></li>`).join('')}</ul>` : vEmpty();
  // The same board as The Journey, read-only: no add, remove, edit or drag controls
  const B = `<div class="op-board" style="--n:${x.stages.length}">${runBoard(j, Object.assign({}, x, {sel: null}))}</div>`;
  // Plain-text version of C to F, the starting point when a team edits a block
  const T = {
    C: d.blank ? ['Built from blank: ' + d.n + ' steps across ' + d.st + ' stages'] : d.lines.map(l => l.k + ': ' + l.t),
    D: rolesAg.map(s => 'Roles · ' + twSetLbl(s.s) + ': ' + [s.ag ? s.ag + ' agreed' : '', s.mv ? s.mv + ' changed' : ''].filter(Boolean).join(', '))
      .concat(scAg.map(c => 'Stress test · ' + c.q + ' ' + scLine(c).filter(l => !/^Status/.test(l)).join(' · ')))
      .concat(ft.map(o => 'From → To · ' + o.r.dim + ': ' + o.r.to + (o.v.note ? ' · ' + o.v.note : ''))),
    E: [].concat(...must.map(g => g.items.map(r => r.f.q + ' ' + r.v.join('; ')))),
    F: open.map(o => o.kind + ': ' + o.t)};
  const ed = x.opEd || {};
  const blk = (id, t, h) => {
    if (S.opEditing === j.id + ':' + id) return {id, t, h: `<textarea class="ta op-ta" data-op-ta="${id}" aria-label="Edit ${esc(t)}, one point per line">${esc(ed[id] != null ? ed[id] : T[id].join('\n'))}</textarea>
      <div class="row op-edb"><span class="small muted">One point per line.</span><button class="btn ghost sm" data-act="opEdX">Cancel</button><button class="btn sm" data-act="opEdSave" data-j="${j.id}" data-id="${id}">Save</button></div>`, editing: true};
    if (ed[id] != null) { const ls = ed[id].split('\n').map(s => s.trim()).filter(Boolean);
      return {id, t, h: (ls.length ? `<ul class="op-ul">${ls.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : vEmpty()) + `<div class="op-edn noprint">Edited by the team · <button class="lnk" data-act="opEdReset" data-j="${j.id}" data-id="${id}">Go back to the generated version</button></div>`, edited: true}; }
    return {id, t, h};
  };
  return [{id:'B', t:'The flow', h: B}, blk('C', 'What we changed from the example', C), blk('D', 'What we agreed', D), blk('E', 'What must be true', E), blk('F', 'Still open', F)];
}
ACT.opEd = t => { S.opEditing = S.cur + ':' + t.dataset.id; rerender(); setTimeout(() => { const a = $(`[data-op-ta="${t.dataset.id}"]`); if (a) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); } }, 30); };
ACT.opEdX = () => { S.opEditing = null; rerender(); };
ACT.opEdSave = t => { const x = jx(t.dataset.j); const a = $(`[data-op-ta="${t.dataset.id}"]`); if (!a) return;
  x.opEd = Object.assign({}, x.opEd || {}, {[t.dataset.id]: a.value}); x.rev = Date.now(); S.opEditing = null;
  save(); rerender(); toast('Saved'); };
ACT.opEdReset = t => { const x = jx(t.dataset.j); if (!x.opEd) return; const was = x.opEd[t.dataset.id];
  ask('Go back to the generated version? Your edits to this block are removed.', 'Go back', () => { x.opEd = Object.assign({}, x.opEd); delete x.opEd[t.dataset.id]; x.rev = Date.now(); save(); rerender(); toast('Back to the generated version', {undo: true}); }, {label: 'reset block'}); };
ACT.opAll = () => { S.opAll = !S.opAll; save(); rerender(); };
function opHeader(j){
  const x = jx(j.id); const jb = jbState(j.id); const ch = journeyChecks(x).length;
  return `<div class="op-strip">${[['Journey', vName(j)], ['Accountable team', vTeam(j)], ['Type', jb.type || '—'], ['Size', jb.size || '—'], ['Brief', jbApproval(jb)], ['Checks', ch ? ch + ' to fix' : 'All pass'], ['Last saved', x.saved || 'Not saved yet']].map(([l, v]) => `<div><span class="lbl">${l}</span><b class="${l === 'Checks' ? (ch ? 'sv-bad' : 'sv-ok') : ''}">${esc(v)}</b></div>`).join('')}</div>`;
}
function outputSection(j, x){
  const bl = opBlocks(j);
  return `${opHeader(j)}
    <div class="op-grid">${bl.map(b => `<div class="op-card op-${b.id}"><div class="op-h"><span class="op-l">${b.id}</span>${esc(b.t)}${b.id !== 'B' && !b.editing ? `<button class="btn ghost sm op-edbtn noprint" data-act="opEd" data-id="${b.id}">${ic('edit', 12)} Edit</button>` : ''}</div>${b.h}</div>`).join('')}</div>
    <details class="op-brief"><summary>Show the full brief</summary><div class="op-bwrap">${jbHtml(j.id)}</div></details>`;
}
const opButtons = () => `<span class="sec-x row" style="gap:6px"><button class="btn ghost sm" data-act="opPresent">Present</button><button class="btn ghost sm" data-act="outDoc">${ic('download', 12)} Word</button><button class="btn ghost sm" data-act="outMd">${ic('download', 12)} Markdown for agents</button><button class="btn ghost sm" data-act="flowPng">${ic('download', 12)} Picture of the flow</button></span>`;
ACT.opPresent = () => { const j = J(S.cur); present(opBlocks(j).map(b => `<div class="pr-h">${esc(vName(j))}</div><h2 class="pr-t">${esc(b.t)}</h2><div class="pr-b">${b.h}</div>`), vName(j) + ' · Designed Journey Output'); };

/* =================== 2. WHAT WE DECIDED =================== */
/* Compare rows. Columns are the journeys (each owned by one audience team). */
function vCols(){ return vJ().map(j => ({j, a: audOfJ(j.id)})); }
function vSt(key, base){ const f = S.forum[key];
  if (f && f.mode === 'rule') return {t:'Ruled by the forum', c:'st-forum', fo: true};
  if (f && f.mode === 'park') return {t:'Parked by the forum', c:'st-parked'};
  if (f && f.mode === 'sent') return {t:'Sent to leadership', c:'st-split', lead: true};
  return base; }
function compareRows(){
  const cols = vCols(); const rows = [];
  // roles by brief section and task: a row for each team whose role any journey changed or challenged
  twSets().forEach(s => Object.keys(twDefault(s.n)).forEach(t => {
    const D = twDefault(s.n)[t];
    const cells = cols.map(c => { const jb = jbState(c.j.id); const T = twState(jb, s.n); const mv = T.mv[t]; const ch = T.ch.filter(z => z.key === t);
      if (ch.length) return {t:'Challenged: ' + ch.map(twChalLine).join('; '), v:'ch:' + ch.map(twChalLine).join(';'), hl: true};
      if (mv) return {t: TW_GL[mv.g] + (mv.reason ? '. Reason: ' + mv.reason : '') + (mv.why ? '. Why: ' + mv.why : ''), v: mv.g + ':' + (mv.act || ''), hl: true};
      if (T.ag[t]) return {t:'Agree', v: D.g + ':' + (D.act || '')};
      return {t:'—', m: true}; });
    if (!cells.some(c => c.hl)) return;
    const got = cells.filter(c => !c.m); const kinds = new Set(got.map(c => c.v));
    const base = kinds.size > 1 || got.some(c => /^ch:/.test(c.v)) ? {t:'Split · to forum', c:'st-split', split: true} : got.length >= cols.length ? {t:'Agreed by the teams', c:'st-agreed', agreed: true} : {t: got.length + ' of ' + cols.length + ' answered', c:'st-notyet'};
    rows.push({key:'tw:' + s.n + ':' + t, kind:'role', dim:'People', t: twSetLbl(s) + ' · ' + twLbl(t), prop: TW_GL[D.g] + (D.act ? ' (' + D.act + ')' : ''), cells, st: vSt('tw:' + s.n + ':' + t, base)});
  }));
  // scenarios: one row per answered card, in its journey's column
  scAll().filter(scAnswered).forEach(c => { const key = 'sc:' + c.jid + '.' + c.id;
    const base = c.st === 'split' ? {t:'Split · to forum', c:'st-split', split: true} : c.st === 'parked' ? {t:'Parked by the team', c:'st-parked', parked: true} : c.st === 'agreed' ? {t:'Agreed by the team', c:'st-agreed', agreed: true} : {t:'Answered by the team', c:'st-agreed', agreed: true};
    const txt = scLine(c).filter(l => !/^Status:/.test(l)).join(' · ') || 'Answered';
    rows.push({key, kind:'scenario', dim:'Governance', t:'Stress test: ' + c.q, prop:'No proposal', cells: cols.map(o => o.j.id === c.jid ? {t: txt, hl: c.st === 'split'} : {t:'—', m: true}), st: vSt(key, base), c}); });
  // From → To: each team's answer, in its journey's column
  FT_ROWS.forEach(r => { const x = ftRowState(r); if (!x.by.length) return; const key = 'ft:' + r.id; const kinds = new Set(x.by.map(b => b.v));
    const base = kinds.size > 1 ? {t:'Split · to forum', c:'st-split', split: true} : kinds.has('challenge') ? {t:'Challenged', c:'st-split', split: true} : x.by.length >= AUDS.length ? {t:'Agreed by the teams', c:'st-agreed', agreed: true} : {t: x.by.length + ' of 3 answered', c:'st-notyet'};
    rows.push({key, kind:'fromto', dim: r.dim === 'Measurement' ? 'Data' : r.dim, t:'From → To · ' + r.dim + ': ' + r.to, prop:'Alpha proposal', cells: cols.map(o => { const v = ftAns(o.a, r.id); return !JAUD[o.j.id] || !v.v ? {t:'—', m: true} : {t:(v.v === 'agree' ? 'Agree' : 'Challenge') + (v.note ? ' · ' + v.note : ''), hl: v.v === 'challenge'}; }), st: vSt(key, base), r}); });
  // AI levels raised to acts with approval
  AGENTS.filter(g => agentLevel(g) === 2).forEach(g => { const key = 'ai:' + g.id;
    rows.push({key, kind:'ai', dim:'AI', t:'AI: ' + g.name + ' agent acts with approval', prop: LEVELS[g.level], cells: cols.map(() => ({t:'—', m: true})), st: vSt(key, {t:'Raised for leadership', c:'st-split', split: true, lead: true}), g}); });
  return rows;
}
function compareName(k){ return (compareRows().find(r => r.key === k) || {t: k}).t; }

/* Leadership items: splits nobody has ruled on, items sent or parked, raised Still-open items, AI autonomy */
function leadItems(){
  const out = [];
  compareRows().forEach(r => { const f = S.forum[r.key];
    if ((f && (f.mode === 'sent' || f.mode === 'park')) || (!f && (r.st.split || r.st.parked))) {
      const said = (r.cells.map((c, i) => c.m ? null : vName(vCols()[i].j) + ': ' + c.t).filter(Boolean).join('; ') || (r.kind === 'ai' ? (S.agents && S.agents[r.g.id] === 2 && r.g.level !== 2 ? 'A table raised it' : 'Alpha proposal') : '')) + (f && f.text ? ' · Forum: ' + f.text : '');
      out.push({key: r.key, t: r.t, said, dim: r.dim, kind: r.kind, view: r.kind === 'ai' ? AI_RAISE_NOTE : '', owner: r.kind === 'ai' ? 'Marketing leadership with Compliance' : r.kind === 'role' && /Sales/.test(r.t) ? 'Marketing leadership with Sales' : 'Marketing leadership', when:'TBC', st: f && f.mode === 'park' ? 'Parked by the forum' : f && f.mode === 'sent' ? 'Sent by the forum' : r.st.t});
    } });
  vJ().forEach(j => vOpen(j.id).filter(o => o.raised).forEach(o => { const key = 'op:' + j.id + ':' + o.key; if (out.some(x => x.key === key || (o.row && x.key === o.row))) return;
    out.push({key, t: o.kind + ': ' + o.t, said: vName(j) + ' raised it', dim: o.dim, kind:'open', view:'', owner:'Marketing leadership', when:'TBC', st:'Raised by the team'}); }));
  return out;
}
function readoutData(){
  const lead = leadItems();
  const rows = compareRows();
  const agreed = rows.filter(r => r.st.agreed).map(r => r.t);
  const ruled = rows.filter(r => r.st.fo).map(r => r.t + ': ' + (S.forum[r.key].decides || S.forum[r.key].text || 'ruled'));
  return {lead, agreed, ruled};
}
function vReporting(){ const saved = S.dec.filter(d => !d.sample);
  return AUDS.filter(a => saved.some(d => d.aud === a) || Object.keys(((S.sc || {})[a]) || {}).length || Object.keys(((S.ft || {})[a]) || {}).length); }

/* ---- Show and tell ---- */
function vTile(j){
  const R = vRoles(j.id); const c = scCounts(j.id); const rd = vReady(j.id);
  return `<div class="st-tile"><div class="st-pic" role="button" tabindex="0" data-act="stOpen" data-j="${j.id}" title="Open the journey">${flowSvg(j.id).svg}</div>
    <div class="st-b"><div class="st-n">${esc(vName(j))}</div><div class="small muted">${esc(vTeam(j))}</div>
      <div class="op-sub">Top changes</div><ul class="op-ul">${jDiffTop(j.id, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="st-k"><span><b>${R.ag}</b> roles agreed · <b>${R.mv}</b> changed · <b>${R.ch}</b> challenged</span><span><b>${c.a}</b> of ${c.n} stress-test questions answered${c.split ? ' · ' + c.split + ' split' : ''}</span><span>${vDot(rd)}</span></div>
      <a class="btn ghost sm" href="#/journey/${j.id}" data-act="stOpen" data-j="${j.id}">Open</a></div></div>`;
}
ACT.stOpen = t => { const j = t.dataset.j; S.aud = audOfJ(j); onlySec('out'); S.jump = 'sec-out'; save(); go('journey/' + j); };
function vAcross(){
  const js = vJ(); const rows = compareRows(); const splits = rows.filter(r => r.st.split && !r.st.fo);
  const rc = {}; js.forEach(j => ((jbState(j.id).f.rules || {}).v || []).forEach(r => { rc[r] = (rc[r] || 0) + 1; }));
  const shared = Object.keys(rc).filter(r => rc[r] >= 2).map(r => r + ' (' + rc[r] + ' journeys)');
  scAll().filter(scAnswered).slice(0, 4).forEach(c => shared.push('Stress test · ' + c.jname + ': ' + c.ans.trim()));
  const gaps = JB_FIELDS.filter(f => f.kind === 'me').map(f => ({f, js: js.filter(j => /^(Partly|No)/.test(((jbState(j.id).f[f.id] || {}).st || '')))})).filter(g => g.js.length >= 2);
  const ftc = ftChallenged();
  return `<div class="card vx"><div class="h3">Across the journeys</div><div class="vx-g">
    <div><div class="op-sub">Candidates for shared rules</div>${shared.length ? `<ul class="op-ul">${shared.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : vEmpty()}</div>
    <div><div class="op-sub">Where teams split · ${splits.length}</div>${splits.length ? `<ul class="op-ul">${splits.slice(0, 5).map(r => `<li>${esc(r.t)}</li>`).join('')}</ul>` : vEmpty()}</div>
    <div><div class="op-sub">Readiness gaps in 2+ journeys</div>${gaps.length ? `<ul class="op-ul">${gaps.map(g => `<li><b>${esc(g.f.q)}</b> ${esc(g.js.map(vName).join(', '))}</li>`).join('')}</ul>` : vEmpty()}</div>
    <div><div class="op-sub">From → To rows challenged</div>${ftc.length ? `<ul class="op-ul">${ftc.map(x => `<li>${esc(x.r.dim)}: ${esc(x.r.to)} · ${esc(ftLine(x))}</li>`).join('')}</ul>` : vEmpty()}</div></div></div>`;
}
function vShow(){
  return `<div class="row between" style="margin:4px 0 12px"><div class="sub">One tile per journey. Open one to see its page.</div><button class="btn" data-act="stPresent">Present the journeys</button></div>
    <div class="st-grid">${vJ().map(vTile).join('')}</div>
    <div class="rt-wrap"><div class="h3" style="font-size:18px">Defined roles and responsibilities (RACI)</div><div class="sub" style="margin:2px 0 10px">Every activity to set up and run a journey, mapped across the RACI, with the changes the tables proposed.</div>${twRolesHtml()}</div>`;
}
ACT.stPresent = () => present(vJ().map(j => { const bl = opBlocks(j); return `<div class="pr-h">${esc(vTeam(j))}</div><h2 class="pr-t">${esc(vName(j))}</h2><div class="pr-two"><div>${bl[0].h}</div><div>${bl.slice(1).map(b => `<div class="op-sub">${esc(b.t)}</div>${b.h}`).join('')}</div></div>`; }), 'Show and tell');

/* ---- Compare ---- */
function vCompare(){
  const rows = compareRows(); const only = S.cmpAll ? false : true; const shown = only ? rows.filter(r => r.st.split || r.st.lead) : rows;
  const cols = vCols(); const fac = facOn(); const sel = fac ? shown.find(r => r.key === S.selCmp) : null;
  const reasons = {}; REASONS.forEach(r => reasons[r] = 0); AUDS.forEach(a => Object.values(S.raci[a] || {}).forEach(e => { if (e.state === 'challenged' && e.reason) reasons[e.reason]++; }));
  vJ().forEach(j => { const jb = jbState(j.id); twSets().forEach(s => twState(jb, s.n).ch.forEach(c => { const k = REASONS.find(r => new RegExp(r.split(' ')[0], 'i').test(c.why || '')); if (k) reasons[k]++; })); });
  const f = sel ? (S.forum[sel.key] || {}) : {};
  const draft = sel ? (S.forumDraft && S.forumDraft.key === sel.key ? S.forumDraft : (S.forumDraft = {key: sel.key, mode: f.mode || 'rule', text: f.text || '', decides: f.decides || ''})) : null;
  const opts = sel ? [...new Set(sel.cells.filter(c => !c.m).map(c => c.t))] : [];
  return `<div class="row between" style="margin:4px 0 10px;gap:12px"><div class="sub">Each column is one journey and the audience team that owns it. Where teams split is the decision-rights conversation.${fac ? ' Click a split to rule on it, park it or send it to leadership.' : ' Turn on the Facilitator switch to rule on splits.'}</div>
      <label class="fac-sw"><input type="checkbox" ${only ? 'checked' : ''} data-act-change="cmpOnly"><span class="fac-tr"><i></i></span>Splits only</label></div>
    <table class="tbl vc-tbl"><thead><tr><th style="width:26%">Decision</th><th>Proposed</th>${cols.map(c => `<th>${esc(vName(c.j))}<div class="small" style="font-weight:500;color:rgba(255,255,255,.78)">${esc(vTeam(c.j))}</div></th>`).join('')}<th>Status</th></tr></thead><tbody>
      ${shown.length ? shown.map(r => `<tr class="${fac && (r.st.split || r.st.lead) ? 'click' : ''} ${sel && sel.key === r.key ? 'selrow' : ''}" ${fac ? `data-act="selCmp" data-k="${esc(r.key)}"` : ''}><td style="font-weight:600;color:#0B2E59">${esc(r.t)}</td><td>${esc(r.prop)}</td>${r.cells.map(c => `<td class="${c.hl ? 'hl' : ''}" style="${c.m ? 'color:#9AA3B2' : ''}">${esc(c.t)}</td>`).join('')}<td><span class="badge ${r.st.c}">${esc(r.st.t)}</span></td></tr>`).join('')
        : `<tr><td colspan="${cols.length + 3}" class="rp-empty">${only ? 'No splits yet. Turn off Splits only to see every answer.' : 'As teams agree, challenge and answer scenarios, they appear here.'}</td></tr>`}</tbody></table>
    <div style="display:grid;grid-template-columns:${sel ? '1fr 400px' : '1fr'};gap:16px;margin-top:18px;align-items:start">
      ${sel ? `<div class="card" style="border:2px solid #A3195B"><div class="h3">Forum · ${esc(sel.t)}</div>
        <div class="chips" style="margin:12px 0">${[['rule', 'Rule'], ['park', 'Park'], ['sent', 'Send to leadership']].map(([m, l]) => `<span class="chip ${draft.mode === m ? 'on' : ''}" role="button" tabindex="0" data-act="fMode" data-m="${m}">${l}</span>`).join('')}</div>
        ${draft.mode === 'rule' && opts.length ? `<div class="lbl" style="margin-bottom:6px">Pick a team's answer</div><div class="chips" style="margin-bottom:10px">${opts.map(t => `<span class="chip sm ${draft.decides === t ? 'on' : ''}" role="button" tabindex="0" data-act="fDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>` : ''}
        <textarea class="ta" style="min-height:60px;background:#F4F6F9" placeholder="${draft.mode === 'rule' ? 'Or type the ruling, one line' : draft.mode === 'park' ? 'Why it is parked' : 'What leadership needs to decide'}" data-act-change="fText">${esc(draft.text)}</textarea>
        <div class="row" style="margin-top:12px;gap:8px"><button class="btn lg" data-act="fSave">${draft.mode === 'rule' ? 'Save ruling' : draft.mode === 'park' ? 'Park it' : 'Send to leadership'}</button>${S.forum[sel.key] ? '<button class="btn ghost lg" data-act="fClear">Reopen</button>' : ''}</div></div>` : ''}
      <div class="card"><div class="h3">Why Teams Challenged</div><div style="margin-top:10px;font-size:14px;line-height:24px">${REASONS.map(r => `<div class="row between"><span>${r}</span><b>${reasons[r]}</b></div>`).join('')}</div>
        <div class="small muted" style="margin-top:8px">Challenges to who decides go to What we decided. Skills and capacity go to the workforce plan.</div></div></div>`;
}
ACT.cmpOnly = () => { S.cmpAll = !S.cmpAll; save(); rerender(); };
ACT.selCmp = t => { if (!facOn()) return; S.selCmp = S.selCmp === t.dataset.k ? null : t.dataset.k; S.forumDraft = null; save(); rerender(); };
ACT.fMode = t => { S.forumDraft.mode = t.dataset.m; rerender(); };
ACT.fDec = t => { S.forumDraft.decides = S.forumDraft.decides === t.dataset.v ? '' : t.dataset.v; rerender(); };
ACT.fText = t => { S.forumDraft.text = t.value; };
ACT.fSave = () => { if (!facOn()) return; const d = S.forumDraft; const r = compareRows().find(x => x.key === d.key); if (!r) return;
  if (d.mode === 'rule' && !d.decides && !d.text.trim()) { toast('Pick a team\'s answer or type the ruling'); return; }
  S.forum[d.key] = {mode: d.mode, text: d.text.trim(), decides: d.mode === 'rule' ? d.decides : ''};
  record({screen:'What we decided · Compare', aud:'All', j:'All journeys', what: r.t, choice: d.mode === 'rule' ? 'Ruled by the forum: ' + [d.decides, d.text.trim()].filter(Boolean).join(' · ') : d.mode === 'park' ? 'Parked by the forum' + (d.text.trim() ? ': ' + d.text.trim() : '') : 'Sent to leadership' + (d.text.trim() ? ': ' + d.text.trim() : ''), type:'Forum · ' + r.kind});
  S.forumDraft = null; S.selCmp = null; save(); toast(d.mode === 'rule' ? 'Ruled by the forum' : d.mode === 'park' ? 'Parked' : 'Sent to leadership'); rerender(); };
ACT.fClear = () => { const d = S.forumDraft; delete S.forum[d.key]; S.forumDraft = null; save(); toast('Reopened'); rerender(); };

/* ---- Log ---- */
const LOG_TYPES = ['role', 'scenario', 'brief', 'From → To', 'AI', 'step change'];
const LOG_ST = ['agreed', 'changed', 'ruled by the forum', 'parked', 'for leadership'];
function logRow(d){
  const ty = d.type || ''; const ch = d.choice || '';
  const type = /^(Role|Set-up|Challenge|Teams)/.test(ty) ? 'role' : ty === 'Scenario' || ty === 'Forum · scenario' ? 'scenario' : /^Brief/.test(ty) ? 'brief' : /From → To/.test(ty) || ty === 'Forum · fromto' ? 'From → To' : /^AI/.test(ty) || ty === 'Forum · ai' ? 'AI' : ty === 'Forum · role' ? 'role' : ty === 'For leadership' ? (/^Challenged role/.test(ch) ? 'role' : /^Scenario/.test(ch) ? 'scenario' : 'step change') : 'step change';
  const st = /^Ruled by the forum|^Forum ruling/.test(ch) ? 'ruled by the forum' : /Parked/i.test(ch) ? 'parked' : /^Sent to leadership|Raised for leadership|^Split/.test(ch) || ty === 'For leadership' ? 'for leadership' : /^(Agree|Agreed)\b/.test(ch) || ty === 'Role agreed' || ty === 'Brief saved' || ty === 'Brief section' ? 'agreed' : 'changed';
  const jid = (vJ().find(j => j.name === d.j || vName(j) === d.j) || {}).id;
  const link = type === 'AI' ? '#/ai' : jid ? '#/journey/' + jid : '';
  return {d, type, st, link, jid};
}
function vLog(){
  const f = S.logF = S.logF || {type:'All', st:'All', j:'All'};
  const rows = S.dec.filter(d => !d.sample && d.type !== 'Setting' && d.type !== 'Parking lot').map(logRow).filter(r => (f.type === 'All' || r.type === f.type) && (f.st === 'All' || r.st === f.st) && (f.j === 'All' || r.d.j === f.j));
  const k = kpis(); const total = allRows().length; const inDisc = Math.max(0, total - k.agreedAll - k.forum - k.parked - k.notyet);
  const sel = (id, v, list) => `<select class="sel sm" data-act-change="logF" data-f="${id}"><option ${v === 'All' ? 'selected' : ''}>All</option>${list.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  return `<div class="row" style="gap:10px;margin:4px 0 12px;flex-wrap:wrap"><span class="small muted">Filter</span>${sel('type', f.type, LOG_TYPES)}${sel('st', f.st, LOG_ST)}${sel('j', f.j, uniq(S.dec.filter(d => !d.sample).map(d => d.j)))}<span class="small muted">${rows.length} item${rows.length === 1 ? '' : 's'}</span></div>
    <table class="rp-tbl"><thead><tr><th style="width:34%">Item</th><th>Journey · team</th><th>Type</th><th>Status</th><th>Answer</th><th></th></tr></thead><tbody>
      ${rows.length ? rows.slice(0, 200).map(r => `<tr><td class="rp-item">${esc(r.d.what)}<div class="rp-sub" style="font-weight:400">${esc(r.d.at)}</div></td><td>${esc(r.d.j || '')}${r.d.aud && r.d.aud !== 'All' ? ' · ' + esc(AL(r.d.aud)) : ''}</td><td>${esc(r.type)}</td><td><span class="rp-tag ${r.st === 'agreed' ? '' : r.st === 'for leadership' ? 'warn' : 'part'}">${esc(r.st)}</span></td><td>${esc(r.d.choice)}</td><td>${r.link ? `<a class="lnk" href="${r.link}">Open</a>` : ''}</td></tr>`).join('') : '<tr><td colspan="6" class="rp-empty">Nothing logged yet.</td></tr>'}</tbody></table>
    <div class="rp-sec"><span class="rp-st">Parking Lot</span><span class="rp-sr"><a data-modal="Parking">Add a question or point</a></span></div>
    <table class="rp-tbl"><thead><tr><th style="width:50%">Item</th><th>Tag</th><th>Journey</th><th>Raise at</th></tr></thead><tbody>
      ${(S.parking || []).length ? S.parking.map(p => `<tr><td class="rp-item">${esc(p.t)}</td><td><span class="rp-tag part">${esc(p.kind || 'Parked')}</span></td><td>${esc(p.j || '')}${p.aud ? ' · ' + esc(AL(p.aud)) : ''}</td><td>${esc(p.at === 'Day 2' ? (wsOn() ? 'Day 2 leadership' : 'Leadership') : p.at)}</td></tr>`).join('') : '<tr><td colspan="4" class="rp-empty">No open questions or parked points.</td></tr>'}</tbody></table>
    <div class="rp-sec"><span class="rp-st">Roles Status</span></div>
    <div class="rp-raci"><div style="flex:1"><div class="rp-bar">${[[k.agreedAll, '#0B2E59'], [k.forum, '#3B6EA8'], [inDisc, '#8FB0D4'], [k.parked, '#C9A35B'], [k.notyet, '#E3E7ED']].map(([n, c]) => n ? `<span style="flex:${n};background:${c}"></span>` : '').join('')}</div>
      <div class="rp-legend">${[['#0B2E59', 'Agreed by every team', k.agreedAll], ['#3B6EA8', 'Changed or ruled by the forum', k.forum], ['#8FB0D4', 'In discussion', inDisc], ['#C9A35B', 'Parked', k.parked], ['#E3E7ED', 'Not yet discussed', k.notyet]].map(([c, l, n]) => `<span><i style="background:${c}"></i>${l} <b>${n}</b></span>`).join('')}</div>
      <div class="rp-sub" style="margin-top:8px">${total} activities across setting up and running a journey. Owners stay proposed until CG validates them.</div></div></div>
    <div class="rp-foot"><span>Export</span><button class="rp-link" data-act="expWord">Full readout (Word)</button><button class="rp-link" data-act="expMd">Markdown</button><button class="rp-link" data-act="backup" title="Every answer on this laptop, as one file">Back up</button><button class="rp-link" data-act="restore">Restore</button>
      ${facOn() ? '<button class="rp-link danger" style="margin-left:auto" data-act="resetBlank">Clear all answers</button>' : ''}</div>`;
}
ACT.logF = t => { S.logF[t.dataset.f] = t.value; save(); rerender(); };
ACT.openLog = () => { S.dTab = 'log'; save(); go('decided'); rerender(); };

const D_TABS = [['show', 'Show and tell']];   // patch 76: Compare and Log tabs removed; old links open Show and tell
PAGES.decided = {
  w: 1440, title: 'What we decided',
  render(p){
    const want = (p || [])[0]; if (D_TABS.some(t => t[0] === want)) S.dTab = want;
    const tab = D_TABS.some(t => t[0] === S.dTab) ? S.dTab : 'show';
    const rep = vReporting();
    return header('decided') + `<div class="rp-wrap"><div class="rp-sheet vw-sheet">
      <div class="rp-top"><div><div class="rp-kicker">MAP Journey Designer</div><h1 class="rp-h1">What We Decided</h1>
          <div class="rp-meta">${esc(new Date().toLocaleDateString([], {month:'short', day:'numeric', year:'numeric'}))}<span>·</span>${rep.length} of 3 audience teams reporting<span>·</span><span class="vchip vc-cg">Draft for discussion</span></div></div>
        <div class="rp-actions">${facBar()}<button class="rp-btn primary" data-go="readout">Build the leadership readout →</button></div></div>
      <div class="vw-body">${vShow()}</div></div></div>`;
  }
};
ACT.dTab = t => { S.dTab = t.dataset.v; if (R.p && R.p.length) { R.p = []; history.replaceState(null, '', '#/decided'); } save(); if (R.name !== 'decided') go('decided'); else rerender(); };
/* Old links: #/compare opens What we decided */
PAGES.compare = {w: 1440, title: 'What we decided', render(){ setTimeout(() => location.replace('#/decided'), 0); return ''; }};

/* =================== 3. LEADERSHIP READOUT =================== */
const LR_DIMS = ['People', 'Process', 'Technology', 'Data', 'Governance', 'AI'];
const LR_ME = {meAud: 'Data', meCh: 'Technology', meConsent: 'Data · confirm with CG Legal/Compliance', meTrack: 'Data'};
const LR_NEXT = [['Validate the agreed roles with each team\'s leadership', 'Audience team leads'], ['Confirm the stage names and activities', 'Marketing leadership'], ['Close the readiness gaps before build', 'Marketing Enablement']];
const lrS = () => { S.lr = S.lr || {}; return S.lr; };
const lrEd = () => { const L = lrS(); L.d = L.d || {}; return L.d; };
const lrNext = () => { const L = lrS(); if (!L.next) L.next = LR_NEXT.map(([t, o], i) => ({id: 'n' + (i + 1), t, owner: o, when: 'TBC'})); return L.next; };
const lrReviewed = () => !!(lrS().rev && lrS().rev.at);
function lrData(){
  const js = vJ(); const lead = leadItems().map(l => Object.assign({}, l, lrEd()[l.key] || {}));
  const rolesAg = js.reduce((n, j) => n + vRoles(j.id).ag, 0); const scs = scAll(); const scA = scs.filter(scAnswered).length;
  // what held and what didn't
  const roles = [];
  twSets().forEach(s => Object.keys(twDefault(s.n)).forEach(t => { const D = twDefault(s.n)[t];
    js.forEach(j => { const T = twState(jbState(j.id), s.n); const mv = T.mv[t]; const ch = T.ch.filter(c => c.key === t); const key = 'tw:' + s.n + ':' + t; const fo = S.forum[key] && S.forum[key].mode === 'rule';
      if (mv || ch.length) roles.push({c: true, chip: fo ? 'forum' : 'cg', t: `${twSetLbl(s)} · ${twLbl(t)}: ` + (mv ? `${vName(j)} moved it to ${TW_GL[mv.g]} (proposed: ${TW_GL[D.g]})${mv.reason ? '. Reason: ' + mv.reason : ''}${mv.why ? '. Why: ' + mv.why : ''}` : '') + (ch.length ? (mv ? '; ' : '') + vName(j) + ' challenged: ' + ch.map(twChalLine).join('; ') : '')});
      else if (T.ag[t]) roles.push({c: false, chip:'agreed', t: `${twSetLbl(s)} · ${twLbl(t)}: ${TW_GL[D.g]} (${vName(j)} agreed)`}); }); }));
  roles.sort((a, b) => (b.c ? 1 : 0) - (a.c ? 1 : 0));
  const am = [];
  js.forEach(j => jDiff(j.id).lines.filter(l => l.am).forEach(l => am.push(vName(j) + ' · ' + l.k + ': ' + l.t)));
  (S.parking || []).filter(p => p.kind === 'Activation model').forEach(p => am.push('Parking lot · ' + p.t + (p.j ? ' (' + p.j + ')' : '')));
  const ftc = ftChallenged();
  // what must be true before build, merged across journeys
  const must = {};
  js.forEach(j => jbMustBeTrue(j.id).forEach(g => g.items.forEach(r => { const m = must[r.f.id] = must[r.f.id] || {f: r.f, dim: LR_ME[r.f.id] || 'Data', js: []}; m.js.push(vName(j) + ': ' + r.v.join('; ')); })));
  const built = js.map(j => { const d = jDiff(j.id); const c = scCounts(j.id); const x = jx(j.id);
    return {j, chip: x.saved ? 'agreed' : 'cg', t: `${vName(j)} (${vTeam(j)}): ` + (d.blank ? `built from blank, ${d.n} steps across ${d.st} stages` : d.lines.length ? ['Added', 'Removed', 'Changed', 'Moved'].map(k => { const n = d.lines.filter(l => l.k === k).length; return n ? n + ' ' + k.toLowerCase() : ''; }).filter(Boolean).join(', ') + ' from the example' : 'the example as proposed') + `; ${c.a} of ${c.n} stress-test questions answered; brief ${jbApproval(jbState(j.id)).toLowerCase()}${x.saved ? '; saved by the team' : ''}`}; });
  const head = lrS().head || `${vReporting().length || 'The'} audience team${vReporting().length === 1 ? '' : 's'} stress-tested ${js.length} always-on journeys. ${rolesAg} role${rolesAg === 1 ? '' : 's'} agreed, ${scA} of ${scs.length} stress-test questions answered, and ${lead.length} decision${lead.length === 1 ? '' : 's'} for leadership.`;
  return {js, lead, rolesAg, scA, scN: scs.length, roles, am, ftc, must: Object.values(must), built, head, next: lrNext()};
}
function lrSections(D, edit){
  const E = (key, f, v, ph) => edit ? `<div class="lr-ed" contenteditable="true" role="textbox" aria-label="${esc(ph)}" data-lr="${esc(key)}" data-f="${f}" data-ph="${esc(ph)}">${esc(v || '')}</div>` : esc(v || '');
  const out = [];
  out.push({id:'head', t:'Headline', h: `<div class="lr-head">${edit ? `<div class="lr-ed lr-big" contenteditable="true" role="textbox" aria-label="Headline" data-lrh="1">${esc(D.head)}</div>` : esc(D.head)}</div>
    <div class="lr-tiles">${[[D.rolesAg, 'Roles agreed', 'agreed'], [D.scA + ' of ' + D.scN, 'Scenarios answered', 'agreed'], [D.lead.length, 'Decisions for leadership', 'cg']].map(([n, l]) => `<div class="lr-tile"><b>${n}</b><span>${l}</span></div>`).join('')}</div>`});
  if (D.lead.length) out.push({id:'lead', t:'Decisions for leadership', h: LR_DIMS.map(dim => { const L = D.lead.filter(l => (l.dim || 'Governance').split(' ')[0] === dim); if (!L.length) return '';
    return `<div class="lr-dim">${dim}</div><table class="tbl lr-tbl"><thead><tr><th>#</th><th style="width:22%">Decision</th><th>What teams said</th><th>Options</th><th>Alpha starting view</th><th>Owner</th><th>By when</th></tr></thead><tbody>${L.map(l => `<tr><td>${D.lead.indexOf(l) + 1}</td><td>${vChip('cg')}<div class="lr-strong">${E(l.key, 't', l.t, 'Decision')}</div></td><td>${esc(l.said || '—')}</td><td>${E(l.key, 'opts', l.opts, 'Options')}</td><td>${vChip('alpha')}${E(l.key, 'view', l.view, 'Alpha starting view')}</td><td>${E(l.key, 'owner', l.owner, 'Owner')}</td><td>${E(l.key, 'when', l.when || 'TBC', 'By when')}</td></tr>`).join('')}</tbody></table>`; }).join('')});
  out.push({id:'built', t:'What the teams built', h: `<ul class="lr-ul">${D.built.map(b => `<li>${vChip(b.chip)} ${esc(b.t)}</li>`).join('')}</ul>`});
  const held = [D.roles.length ? `<div class="op-sub">Roles · contested first</div><ul class="lr-ul">${D.roles.slice(0, 40).map(r => `<li>${vChip(r.chip)} ${esc(r.t)}</li>`).join('')}</ul>` : '',
    D.am.length ? `<div class="op-sub">Activation model</div><div class="small muted">Where the five stages and their activities didn't fit what teams built.</div><ul class="lr-ul">${D.am.map(t => `<li>${vChip('cg')} ${esc(t)}</li>`).join('')}</ul>` : '',
    D.ftc.length ? `<div class="op-sub">From → To</div><ul class="lr-ul">${D.ftc.map(x => `<li>${vChip('cg')} ${esc(x.r.dim)}: ${esc(x.r.from)} → ${esc(x.r.to)} · ${esc(ftLine(x))}</li>`).join('')}</ul>` : ''].join('');
  if (held) out.push({id:'held', t:'What held and what didn\'t', h: held});
  if (D.must.length) out.push({id:'must', t:'What must be true before build', h: `<table class="tbl lr-tbl"><thead><tr><th style="width:28%">What must be true</th><th>Dimension</th><th>Where it stands</th><th>Owner</th><th>By when</th></tr></thead><tbody>${D.must.map(m => { const ed = lrEd()['me:' + m.f.id] || {};
    return `<tr><td>${vChip('cg')}<div class="lr-strong">${esc(m.f.q)}</div></td><td>${esc(m.dim)}</td><td>${esc(m.js.join(' · '))}</td><td>${E('me:' + m.f.id, 'owner', ed.owner || 'Marketing Enablement', 'Owner')}</td><td>${E('me:' + m.f.id, 'when', ed.when || 'TBC', 'By when')}</td></tr>`; }).join('')}</tbody></table>`});
  out.push({id:'roles', t:'Defined roles and responsibilities (RACI)', h: twRolesHtml()});
  // patch 76: every parking lot item
  const pk = S.parking || [];
  if (pk.length) out.push({id:'park', t:'Parking lot', h: `<table class="tbl lr-tbl"><thead><tr><th style="width:50%">Item</th><th>Audience team</th><th>Journey</th></tr></thead><tbody>${pk.map(p => `<tr><td><div class="lr-strong">${esc(p.t)}</div></td><td>${esc(AL(p.aud) || p.aud || '')}</td><td>${esc(p.j || '')}</td></tr>`).join('')}</tbody></table>`});
  out.push({id:'next', t:'Next steps', h: `<table class="tbl lr-tbl"><thead><tr><th>Step</th><th>Owner</th><th>By when</th>${edit ? '<th></th>' : ''}</tr></thead><tbody>${D.next.map(n => `<tr><td>${vChip('alpha')}<div class="lr-strong">${E('next:' + n.id, 't', n.t, 'Next step')}</div></td><td>${E('next:' + n.id, 'owner', n.owner, 'Owner')}</td><td>${E('next:' + n.id, 'when', n.when, 'By when')}</td>${edit ? `<td><button class="lnk" data-act="lrNextDel" data-id="${n.id}" aria-label="Delete this step">${ic('trash', 12)}</button></td>` : ''}</tr>`).join('')}</tbody></table>${edit ? '<button class="btn ghost sm noprint" style="margin-top:8px" data-act="lrNextAdd">+ Add a next step</button>' : ''}`});
  return out;
}
PAGES.readout = {
  w: 1440, title: 'Leadership readout',
  render(){
    const D = lrData(); const rv = lrReviewed(); const secs = lrSections(D, true);
    return `<div class="hdr noprint"><span class="brand" data-go="home"><span class="logo"><img data-logo alt="Capital Group logo"></span><b>MAP Journey Designer</b></span><span style="font-size:15px;font-weight:600">Leadership readout</span>
      <div class="hright">${SYNC.pill()}<a class="hbtn" href="#/decided">${ic('back')} Back to What we decided</a>${askBtn()}</div></div>
      <div class="wrap lr" id="readout">
      <div class="row between" style="align-items:flex-start;gap:16px"><div>${wsOn() ? '<div class="eyebrow">Day 2 · For Tuesday\'s leadership session</div>' : ''}<h1 class="title">Leadership readout</h1>
        <div class="lr-cover">${esc(lrCover())}</div>
        <div class="lr-legend noprint">${Object.keys(VW_CHIP).map(vChip).join('')}</div></div>
        <div class="row noprint" style="gap:8px;flex-wrap:wrap;justify-content:flex-end"><span class="vchip ${rv ? 'vc-ag' : 'vc-cg'}">${rv ? 'Reviewed · ready to share' : 'Draft · Alpha review'}</span><button class="btn ghost" data-act="lrRev">${rv ? 'Back to draft' : 'Mark as reviewed'}</button>
          <button class="btn ghost" data-act="lrPresent">Present</button><button class="btn ghost" data-act="roWord">${ic('download', 13)} Word</button><button class="btn ghost" data-act="lrPdf">${ic('download', 13)} PDF</button><button class="btn ghost" data-act="lrMd">${ic('download', 13)} Markdown</button></div></div>
      ${rv ? '' : '<div class="lr-wm">Draft · not reviewed</div>'}
      ${secs.map((s, i) => `<section class="lr-sec"><h2 class="lr-h"><span>${i + 1}</span>${esc(s.t)}</h2>${s.h}</section>`).join('')}
      <div class="small muted" style="margin-top:20px">Teams only, no named individuals. Owners and dates are proposed until CG confirms them.</div></div>`;
  },
  after(){
    $$('#readout [data-lr]').forEach(e => e.addEventListener('blur', () => { const k = e.dataset.lr, f = e.dataset.f, v = e.innerText.trim();
      if (k.startsWith('next:')) { const n = lrNext().find(x => x.id === k.slice(5)); if (n && n[f] !== v) { n[f] = v; save(); } return; }
      const d = lrEd(); d[k] = d[k] || {}; if (d[k][f] !== v) { d[k][f] = v; lrS().d = d; save(); } }));
    const h = $('#readout [data-lrh]'); if (h) h.addEventListener('blur', () => { const v = h.innerText.trim(); if (v !== lrData().head) { lrS().head = v; save(); } });
  }
};
ACT.lrRev = () => { const L = lrS(); if (lrReviewed()) L.rev = null; else L.rev = {at: new Date().toLocaleDateString([], {month:'short', day:'numeric', year:'numeric'})};
  record({screen:'Leadership readout', aud:'All', j:'All journeys', what:'Leadership readout', choice: L.rev ? 'Marked as reviewed' : 'Back to draft', type:'Setting'}); rerender(); };
ACT.lrNextAdd = () => { lrNext().push({id: 'n' + uid(), t: 'New step', owner: 'TBC', when: 'TBC'}); save(); rerender(); };
ACT.lrNextDel = t => { const L = lrS(); L.next = lrNext().filter(n => n.id !== t.dataset.id); save(); rerender(); };
ACT.lrPresent = () => { const D = lrData(); present(lrSections(D, false).map(s => `<h2 class="pr-t">${esc(s.t)}</h2><div class="pr-b">${s.h}</div>`), 'Leadership readout'); };
ACT.lrPdf = () => { document.body.classList.add('print-lr'); setTimeout(() => { window.print(); document.body.classList.remove('print-lr'); }, 50); };
const lrCover = () => `Prepared for Capital Group by Alpha FMC · ${lrReviewed() ? 'Reviewed · ' + lrS().rev.at : 'Draft · ' + new Date().toLocaleDateString([], {month:'short', day:'numeric', year:'numeric'})}`;
function lrWordHtml(){
  const D = lrData(); let b = `<h1>Leadership readout</h1><p><b>${esc(lrCover())}</b></p>${lrReviewed() ? '' : '<p style="color:#A3195B"><b>Draft · not reviewed</b></p>'}`;
  b += lrSections(D, false).map((s, i) => `<h2>${i + 1}. ${esc(s.t)}</h2>${s.h.replace(/<span class="vchip [^"]*">([^<]*)<\/span>/g, '<i>[$1]</i> ')}`).join('');
  return b + '<p><i>Teams only, no named individuals. Owners and dates are proposed until CG confirms them.</i></p>';
}
function lrMd(){
  const D = lrData(); const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let m = `# Leadership readout\n\n${lrCover()}\n\n${lrReviewed() ? '' : '**Draft · not reviewed**\n\n'}## 1. Headline\n\n${D.head}\n\n- Roles agreed: ${D.rolesAg}\n- Scenarios answered: ${D.scA} of ${D.scN}\n- Decisions for leadership: ${D.lead.length}\n\n`;
  let n = 2;
  if (D.lead.length) { m += `## ${n++}. Decisions for leadership\n\n`; LR_DIMS.forEach(dim => { const L = D.lead.filter(l => (l.dim || 'Governance').split(' ')[0] === dim); if (!L.length) return;
    m += `### ${dim}\n\n| # | Decision | What teams said | Options | Alpha starting view | Owner | By when |\n|---|---|---|---|---|---|---|\n` + L.map(l => `| ${D.lead.indexOf(l) + 1} | ${vChipMd('cg')} ${c(l.t)} | ${c(l.said)} | ${c(l.opts)} | ${vChipMd('alpha')} ${c(l.view)} | ${c(l.owner)} | ${c(l.when || 'TBC')} |`).join('\n') + '\n\n'; }); }
  m += `## ${n++}. What the teams built\n\n` + D.built.map(b => `- ${vChipMd(b.chip)} ${b.t}`).join('\n') + '\n\n';
  if (D.roles.length || D.am.length || D.ftc.length) { m += `## ${n++}. What held and what didn't\n\n`;
    if (D.roles.length) m += `### Roles, contested first\n\n` + D.roles.map(r => `- ${vChipMd(r.chip)} ${r.t}`).join('\n') + '\n\n';
    if (D.am.length) m += `### Activation model\n\nWhere the five stages and their activities didn't fit what teams built.\n\n` + D.am.map(t => `- ${vChipMd('cg')} ${t}`).join('\n') + '\n\n';
    if (D.ftc.length) m += `### From → To\n\n` + D.ftc.map(x => `- ${vChipMd('cg')} ${x.r.dim}: ${x.r.from} → ${x.r.to}. ${ftLine(x)}`).join('\n') + '\n\n'; }
  if (D.must.length) m += `## ${n++}. What must be true before build\n\n` + D.must.map(x => { const ed = lrEd()['me:' + x.f.id] || {}; return `- ${vChipMd('cg')} **${x.f.q}** (${x.dim}) ${x.js.join(' · ')}. Owner: ${ed.owner || 'Marketing Enablement'}. By: ${ed.when || 'TBC'}.`; }).join('\n') + '\n\n';
  m += `## ${n++}. Defined roles and responsibilities (RACI)\n\nA = Accountable, R = Responsible, C = Consulted, I = Informed. Proposed, to validate with CG.\n\n` + twRolesMd();
  if ((S.parking || []).length) m += `## ${n++}. Parking lot\n\n` + S.parking.map(p => `- ${p.t} (${AL(p.aud) || p.aud || ''}${p.j ? ', ' + p.j : ''})`).join('\n') + '\n\n';
  m += `## ${n++}. Next steps\n\n` + D.next.map(x => `- ${vChipMd('alpha')} ${x.t}. Owner: ${x.owner}. By: ${x.when}.`).join('\n') + '\n';
  return m;
}
ACT.lrMd = () => download('MAP leadership readout.md', lrMd(), 'text/markdown');
ACT.roWord = () => download('MAP leadership readout.doc', wordDoc('Leadership readout', lrWordHtml()), 'application/msword');
