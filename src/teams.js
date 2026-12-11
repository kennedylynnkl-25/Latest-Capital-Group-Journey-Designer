/* MAP Journey Designer · See how teams work together (Dec 11).
   Roles are not shown on the brief. Each brief section has a button that opens this view: four lanes (Owns it, Does the
   work, Gives input, Kept in the loop) holding team chips, pre-filled from the draft set-up roles. People can agree with a
   team's role (thumbs-up), flag it (a short challenge form), drag a chip to another lane to propose a change, and comment
   on the section. A moved chip shows "Proposed by <table>" with the original greyed out where it was: the default is never
   overwritten. Everything is kept in the journey's brief (x.jb.teams[section]) and syncs like the rest of the journey. */
'use strict';

const TW_TEAMS = ['Audience team', 'Content teams', 'Marketing Operations', 'TMT / MarTech', 'Marketing leadership', 'Marketing Enablement', 'Sales', 'I&A', 'EDO', 'Compliance & Legal', 'AI agents'];
const TW_GROUPS = [['own', 'Owns it'], ['does', 'Does the work'], ['input', 'Gives input'], ['loop', 'Kept in the loop']];
const TW_GL = Object.assign(Object.fromEntries(TW_GROUPS), {none: 'Not involved'});
/* The draft set-up roles, per brief section. acts: the activities that each need one owner. note: a word after the chip. */
const TW_DEF = {
  1:{acts:[''], own:[['Audience team', '']], does:['I&A', 'AI agents'], input:['Content teams', 'TMT / MarTech', 'Marketing Enablement', 'Sales', 'EDO', 'Compliance & Legal'], loop:['Marketing Operations', 'Marketing leadership']},
  2:{acts:[''], own:[['Audience team', '']], does:['Content teams'], input:['Marketing leadership', 'Marketing Enablement', 'Sales', 'I&A', 'EDO'], loop:['Marketing Operations', 'TMT / MarTech', 'Compliance & Legal']},
  3:{acts:['journey content', 'source content'], own:[['Audience team', 'journey content'], ['Content teams', 'source content']], does:['AI agents'], note:{'AI agents':'drafts'},
     input:['Marketing Operations', 'Sales', 'Compliance & Legal'], loop:['TMT / MarTech', 'Marketing leadership', 'Marketing Enablement', 'I&A']},
  4:{acts:[''], own:[['Audience team', '']], does:['Marketing Operations', 'Marketing Enablement', 'TMT / MarTech', 'Sales', 'I&A'], input:['Content teams', 'Compliance & Legal'], loop:['Marketing leadership', 'EDO']},
  5:{acts:['sign-off', 'content approval', 'AI agents'], own:[['Audience team', 'sign-off'], ['Compliance & Legal', 'content approval'], ['Marketing leadership', 'AI agents']],
     does:['Marketing Operations', 'TMT / MarTech'], input:['Content teams', 'Marketing Enablement', 'Sales'], loop:[]}};

/* Where each team sits by default: {g, act} */
function twDefault(n){
  const d = TW_DEF[n]; const out = {};
  TW_TEAMS.forEach(t => { out[t] = {g:'none', act:''}; });
  d.own.forEach(([t, a]) => { out[t] = {g:'own', act:a}; });
  ['does', 'input', 'loop'].forEach(g => d[g].forEach(t => { out[t] = {g, act:''}; }));
  return out;
}
const twState = (jb, n) => { jb.teams = jb.teams || {}; const T = jb.teams[n] = jb.teams[n] || {}; T.mv = T.mv || {}; T.ag = T.ag || {}; T.ch = T.ch || []; T.cm = T.cm || []; return T; };
/* Where each team sits now: the default, with any proposed moves */
function twNow(jb, n){ const D = twDefault(n); const T = twState(jb, n); const o = {}; TW_TEAMS.forEach(t => { o[t] = T.mv[t] ? {g: T.mv[t].g, act: T.mv[t].act || '', mv: T.mv[t]} : D[t]; }); return o; }
/* Each activity needs exactly one owner */
function twOwnerIssues(jb, n){
  const now = twNow(jb, n); const acts = TW_DEF[n].acts;
  return acts.map(a => ({a, o: TW_TEAMS.filter(t => now[t].g === 'own' && (acts.length === 1 || now[t].act === a))})).filter(r => r.o.length !== 1);
}
const twBy = () => 'the ' + AL(S.aud) + ' table';
const twAuthor = () => teamName(S.aud);
function twCounts(jb, n){ const T = twState(jb, n); return {ch: T.ch.length, cm: T.cm.length, mv: Object.keys(T.mv).length, ag: Object.keys(T.ag).length}; }
function twSummary(jb, n){ const c = twCounts(jb, n);
  return [c.ch ? c.ch + ' challenge' + (c.ch === 1 ? '' : 's') : '', c.mv ? c.mv + ' proposed move' + (c.mv === 1 ? '' : 's') : '', c.cm ? c.cm + ' comment' + (c.cm === 1 ? '' : 's') : '', c.ag ? c.ag + ' agreed' : ''].filter(Boolean).join(', '); }

/* ---------- the button on each brief section header ---------- */
function jbTeamsLink(jb, n){
  const T = twState(jb, n); const s = twSummary(jb, n);
  return `<div class="tw-link"><button class="btn ghost sm" data-act="twOpen" data-n="${n}">${ic('users', 14)} See how teams work together</button>
    ${T.saved ? `<div class="tw-sum">${esc(s || 'Saved, no changes proposed')} <span class="muted">· saved ${esc(T.saved)}</span></div>` : ''}</div>`;
}

/* ---------- the view ---------- */
let TW_CHAL = null;   // the team whose challenge form is open
function twChip(jb, n, t, p){
  const T = twState(jb, n); const ag = T.ag[t]; const ch = T.ch.filter(c => c.team === t); const D = twDefault(n)[t];
  const acts = TW_DEF[n].acts; const note = (TW_DEF[n].note || {})[t];
  const actSel = p.g === 'own' && acts.length > 1 ? (p.mv
    ? `<select class="tw-act" data-act-change="twAct" data-t="${esc(t)}" aria-label="Which activity ${esc(t)} owns">${acts.map(a => `<option ${p.act === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>`
    : `<span class="tw-note">${esc(p.act)}</span>`) : note && p.g === D.g ? `<span class="tw-note">${esc(note)}</span>` : '';
  return `<div class="tw-chip ${ag ? 'ag' : ''} ${ch.length ? 'chal' : ''} ${p.mv ? 'moved' : ''} ${t === 'AI agents' ? 'ai' : ''}" data-tw-team="${esc(t)}" tabindex="0" title="Drag to another lane to propose a change">
    <span class="tw-name">${esc(t)}</span>${actSel}
    ${p.mv ? `<span class="tw-prop">Proposed by ${esc(p.mv.by || 'a table')}</span>` : ''}
    <span class="tw-btns"><button class="tw-b ${ag ? 'on' : ''}" data-act="twAgree" data-t="${esc(t)}" title="${ag ? 'Agreed. Click to undo' : 'Agree with this role'}" aria-label="Agree with ${esc(t)}'s role" aria-pressed="${!!ag}">👍</button><button class="tw-b ${ch.length ? 'on' : ''}" data-act="twChal" data-t="${esc(t)}" title="Challenge this role" aria-label="Challenge ${esc(t)}'s role">⚑${ch.length ? ' ' + ch.length : ''}</button>${p.mv ? `<button class="tw-b" data-act="twUnmove" data-t="${esc(t)}" title="Put it back where the draft has it" aria-label="Undo the move of ${esc(t)}">↺</button>` : ''}</span></div>`;
}
const twGhost = (t, D) => `<div class="tw-chip ghost" aria-label="${esc(t)}, in the draft here">${esc(t)}${D.act ? ` <span class="tw-note">${esc(D.act)}</span>` : ''}<span class="tw-prop">Draft</span></div>`;
function twLane(jb, n, g, l, now, D){
  const here = TW_TEAMS.filter(t => now[t].g === g); const ghosts = TW_TEAMS.filter(t => D[t].g === g && now[t].g !== g);
  return `<div class="tw-lane tw-l-${g}" data-g="${g}"><div class="tw-lh">${esc(l)}${g === 'own' ? '<span class="tw-lsub">one team per activity</span>' : ''}</div>
    <div class="tw-chips">${here.map(t => twChip(jb, n, t, now[t])).join('')}${ghosts.map(t => twGhost(t, D[t])).join('')}${here.length || ghosts.length ? '' : '<div class="tw-empty">No teams</div>'}</div></div>`;
}
function twChalForm(jb, n, t){
  const now = twNow(jb, n)[t]; const acts = TW_DEF[n].acts;
  return `<div class="tw-form"><div class="h3" style="font-size:15px">Challenge: ${esc(t)} · ${esc(TW_GL[now.g])}</div>
    <div class="tw-fgrid">
      <label class="field"><span class="lbl">What should it be? Move ${esc(t)} to</span><select class="sel" data-tw="to"><option value="">Keep it where it is</option>${[...TW_GROUPS, ['none', 'Not involved']].filter(([g]) => g !== now.g).map(([g, l]) => `<option value="${g}">${esc(l)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Or pick a different owner${acts.length > 1 ? ' for' : ''}</span><div class="row" style="gap:6px">${acts.length > 1 ? `<select class="sel" data-tw="act">${acts.map(a => `<option ${now.act === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>` : ''}<select class="sel" data-tw="owner"><option value="">No change of owner</option>${TW_TEAMS.filter(x => x !== t || now.g !== 'own').map(x => `<option>${esc(x)}</option>`).join('')}</select></div></label>
      <label class="field tw-why"><span class="lbl">Why?</span><textarea class="ta" data-tw="why" placeholder="For example: Sales owns the relationship, so they should decide when they step in."></textarea></label></div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost sm" data-act="twChalX">Cancel</button><button class="btn sm" data-act="twChalAdd" data-t="${esc(t)}">Save the challenge</button></div></div>`;
}
MODALS.Teams = {w: 1180, render(o){
  const n = TW_DEF[+o.n] ? +o.n : (o.n = 1); const jb = jbCur(); const sec = JB_SECS[n - 1]; const T = twState(jb, n); const now = twNow(jb, n); const D = twDefault(n);
  const iss = twOwnerIssues(jb, n);
  return `<div class="tw">
    <div class="row between" style="align-items:flex-start;gap:12px"><div><div class="lbl" style="color:#0A63B0">${esc(J(S.cur).name)} · Section ${n} of 5 · ${esc(sec.t)}</div>
      <div class="h3" style="font-size:22px;margin-top:2px">How teams work together <span class="illus tw-draft">Draft, to validate</span></div>
      <div class="sub" style="font-size:14px;margin-top:4px">Agree with a role (👍) or flag it (⚑). Drag a team to another lane to propose a change; the draft stays greyed out where it was.</div></div></div>
    ${iss.length ? `<div class="tw-warn" role="alert">${ic('bell', 14)} Each activity needs exactly one owner. ${esc(iss.map(r => (r.a ? r.a + ': ' : '') + (r.o.length ? r.o.length + ' owners (' + r.o.join(', ') + ')' : 'no owner')).join(' · '))}</div>` : ''}
    <div class="tw-lanes">${TW_GROUPS.map(([g, l]) => twLane(jb, n, g, l, now, D)).join('')}</div>
    ${twLane(jb, n, 'none', 'Not involved in this section', now, D).replace('tw-lane ', 'tw-lane tw-tray ')}
    ${TW_CHAL ? twChalForm(jb, n, TW_CHAL) : ''}
    ${T.ch.length ? `<div class="tw-sec"><div class="lbl">Challenges</div>${T.ch.map(c => `<div class="tw-ci"><span class="tw-ctag">⚑ ${esc(c.team)}</span><div>${esc(twChalLine(c))}<div class="small muted">${esc(c.by || '')} · ${esc(c.at || '')}</div></div><button class="lnk" data-act="twChalDel" data-id="${c.id}">Remove</button></div>`).join('')}</div>` : ''}
    <div class="tw-sec"><div class="lbl">Comments on this section</div>
      ${T.cm.map(c => `<div class="tw-ci"><div>${esc(c.text)}<div class="small muted">${esc(c.by || '')} · ${esc(c.at || '')}</div></div><button class="lnk" data-act="twComDel" data-id="${c.id}">Remove</button></div>`).join('')}
      <div class="row" style="gap:8px;align-items:flex-start;margin-top:6px"><textarea class="ta" style="min-height:44px;flex:1" data-tw="com" placeholder="A comment on how teams work together in this section"></textarea><button class="btn ghost sm" data-act="twCom">Add comment</button></div>
      <div class="small muted" style="margin-top:4px">Comments are signed ${esc(twAuthor())}, with the time.</div></div>
    <div class="row between tw-foot"><span class="small muted">${esc(twSummary(jb, n) || 'Nothing changed yet')}${T.saved ? ' · saved ' + esc(T.saved) : ''}</span>
      <div class="row" style="gap:8px"><button class="btn ghost" data-act="closeModal">Close</button><button class="btn agree" data-act="twSave" data-n="${n}">${ic('check', 14)} Save</button></div></div></div>`;
}};
const twChalLine = c => [c.to ? 'Move to ' + TW_GL[c.to] : '', c.owner ? 'Owner' + (c.act ? ' of ' + c.act : '') + ': ' + c.owner : ''].filter(Boolean).join('; ') + (c.why ? (c.to || c.owner ? '. ' : '') + 'Why: ' + c.why : '');

/* ---------- actions ---------- */
const twN = () => MODAL && MODAL.name === 'Teams' ? +MODAL.opts.n : 0;
const twRe = () => { save(); rerenderModal(); refresh('setupboard'); };
function twMove(t, g, act){
  const n = twN(); if (!n) return; const jb = jbCur(); const T = twState(jb, n); const D = twDefault(n)[t];
  if (g === 'own' && !act) { const acts = TW_DEF[n].acts; const now = twNow(jb, n); act = acts.length === 1 ? '' : (acts.find(a => !TW_TEAMS.some(x => x !== t && now[x].g === 'own' && now[x].act === a)) || acts[0]); }
  if (g !== 'own') act = '';
  if (g === D.g && (act || '') === (D.act || '')) delete T.mv[t]; else T.mv[t] = {g, act: act || '', by: twBy(), at: now()};
  delete T.ag[t]; twRe();
}
ACT.twOpen = t => { TW_CHAL = null; openModal('Teams', {n: +t.dataset.n}); };
ACT.twAgree = t => { const n = twN(); const T = twState(jbCur(), n); const k = t.dataset.t; if (T.ag[k]) delete T.ag[k]; else T.ag[k] = {by: twBy(), at: now()}; twRe(); };
ACT.twChal = t => { TW_CHAL = t.dataset.t; rerenderModal(); requestAnimationFrame(() => { const a = $('[data-tw="why"]'); if (a) a.focus(); }); };
ACT.twChalX = () => { TW_CHAL = null; rerenderModal(); };
ACT.twChalAdd = t => {
  const v = k => ($(`[data-tw="${k}"]`) || {}).value || ''; const why = v('why').trim(); const to = v('to'); const owner = v('owner'); const team = t.dataset.t;
  if (!why) { const a = $('[data-tw="why"]'); if (a) a.focus(); toast('Say why first'); return; }
  const n = twN(); const jb = jbCur(); const T = twState(jb, n); const acts = TW_DEF[n].acts; const act = acts.length > 1 ? (v('act') || twNow(jb, n)[team].act || acts[0]) : '';
  const c = {id: uid(), team, to, owner, act: owner ? act : '', why, by: twBy(), at: now()};
  T.ch.push(c); delete T.ag[team];
  if (to) twMove(team, to);
  if (owner) { const now0 = twNow(jb, n); TW_TEAMS.filter(x => now0[x].g === 'own' && (acts.length === 1 || now0[x].act === act) && x !== owner).forEach(x => { T.mv[x] = {g:'input', act:'', by: twBy(), at: now()}; }); T.mv[owner] = {g:'own', act, by: twBy(), at: now()}; }
  record({screen:'Set it up', what: J(S.cur).name + ' · how teams work together · ' + JB_SECS[n - 1].t + ' · ' + team, choice: 'Challenged: ' + twChalLine(c), type:'Challenge'});
  TW_CHAL = null; twRe(); toast('Challenge saved to What we decided'); };
ACT.twChalDel = t => { const T = twState(jbCur(), twN()); T.ch = T.ch.filter(c => c.id !== t.dataset.id); twRe(); };
ACT.twUnmove = t => { const T = twState(jbCur(), twN()); delete T.mv[t.dataset.t]; twRe(); };
ACT.twAct = t => { const n = twN(); const jb = jbCur(); const T = twState(jb, n); const m = T.mv[t.dataset.t]; if (m) { m.act = t.value; twRe(); } };
ACT.twCom = () => { const a = $('[data-tw="com"]'); const text = (a ? a.value : '').trim(); if (!text) { if (a) a.focus(); return; }
  const T = twState(jbCur(), twN()); T.cm.push({id: uid(), text, by: twAuthor(), at: now()}); twRe(); toast('Comment added'); };
ACT.twComDel = t => { const T = twState(jbCur(), twN()); T.cm = T.cm.filter(c => c.id !== t.dataset.id); twRe(); };
ACT.twSave = t => { const n = +t.dataset.n; const jb = jbCur(); const T = twState(jb, n);
  const iss = twOwnerIssues(jb, n); T.saved = now();
  record({screen:'Set it up', what: J(S.cur).name + ' · how teams work together · ' + JB_SECS[n - 1].t, choice: twSummary(jb, n) || 'Saved with no changes to the draft roles', type:'Teams'});
  twRe(); toast(iss.length ? 'Saved. Each activity needs exactly one owner: check the warning.' : 'Saved to What we decided'); };

/* Drag a chip to another lane (pointer events, so it works on touch screens and in hosted previews) */
let TWD = null;
document.addEventListener('pointerdown', e => {
  if (e.button !== 0 || !MODAL || MODAL.name !== 'Teams') return; const c = e.target.closest && e.target.closest('.tw-chip[data-tw-team]');
  if (!c || e.target.closest('button,select,input,textarea')) return;
  TWD = {t: c.dataset.twTeam, el: c, x: e.clientX, y: e.clientY, on: false};
});
document.addEventListener('pointermove', e => {
  if (!TWD) return;
  if (!TWD.on) { if (Math.hypot(e.clientX - TWD.x, e.clientY - TWD.y) < 6) return; TWD.on = true;
    const r = TWD.el.getBoundingClientRect(); const g = TWD.el.cloneNode(true); g.id = 'twghost'; TWD.dx = TWD.x - r.left; TWD.dy = TWD.y - r.top;
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;pointer-events:none;z-index:1000;opacity:.92;box-shadow:0 10px 24px rgba(0,0,0,.25)`; document.body.appendChild(g); TWD.el.classList.add('dragging'); }
  const g = $('#twghost'); if (g) { g.style.left = (e.clientX - TWD.dx) + 'px'; g.style.top = (e.clientY - TWD.dy) + 'px'; }
  $$('.tw-lane.drop-on').forEach(l => l.classList.remove('drop-on')); const u = document.elementFromPoint(e.clientX, e.clientY); const l = u && u.closest('.tw-lane'); if (l) l.classList.add('drop-on');
  e.preventDefault();
});
document.addEventListener('pointerup', e => {
  if (!TWD) return; const d = TWD; TWD = null; $$('#twghost').forEach(g => g.remove()); $$('.tw-lane.drop-on').forEach(l => l.classList.remove('drop-on'));
  if (!d.on) return; d.el.classList.remove('dragging');
  const u = document.elementFromPoint(e.clientX, e.clientY); const l = u && u.closest('.tw-lane'); if (!l) return;
  const now0 = twNow(jbCur(), twN())[d.t]; if (l.dataset.g === now0.g) return;
  UNDO.user = 'click'; undoAct = 'twMove'; twMove(d.t, l.dataset.g); UNDO.user = null;
  toast(d.t + ' proposed for ' + TW_GL[l.dataset.g]);
});

/* ---------- Day 2 readout and exports: contested roles first ---------- */
function teamsData(){
  return allJourneys().map(j => { const jb = jbState(j.id);
    const secs = JB_SECS.map(s => { const n = s.n; const T = twState(jb, n); const now = twNow(jb, n); const D = twDefault(n);
      const rows = TW_TEAMS.filter(t => now[t].g !== 'none' || D[t].g !== 'none').map(t => ({t, g: now[t].g, act: now[t].act, def: D[t], mv: T.mv[t] || null, ag: T.ag[t] || null, ch: T.ch.filter(c => c.team === t)}));
      const contested = rows.filter(r => r.mv || r.ch.length); const agreed = rows.filter(r => !r.mv && !r.ch.length);
      return {s, contested, agreed, cm: T.cm, saved: T.saved, issues: twOwnerIssues(jb, n)}; });
    return {j, secs, n: secs.reduce((k, x) => k + x.contested.length + x.cm.length, 0)}; }).sort((a, b) => b.n - a.n);
}
const twRoleLine = r => `${r.t}: ${TW_GL[r.g]}${r.act ? ' (' + r.act + ')' : ''}`;
const twContLine = r => `${r.t}: ${r.mv ? `proposed for ${TW_GL[r.g]}${r.act ? ' (' + r.act + ')' : ''} by ${r.mv.by || 'a table'}, draft has ${TW_GL[r.def.g]}${r.def.act ? ' (' + r.def.act + ')' : ''}` : 'stays in ' + TW_GL[r.g]}` + r.ch.map(c => `. Challenge (${c.by || 'a table'}): ${twChalLine(c)}`).join('');
const twAgreedBy = (rows, g) => rows.filter(r => r.g === g).map(r => r.t + (r.act ? ' (' + r.act + ')' : '') + (r.ag ? ' 👍' : '')).join(', ');
function teamsHtml(){
  const D = teamsData();
  return `<h2>How teams work together</h2><p>Draft set-up roles, to validate. For each journey and brief section: contested roles first (challenges and proposed moves, with the reason), then the agreed roles, then comments. 👍 marks a role a table agreed with.</p>` +
    D.map(J0 => `<h3>${esc(J0.j.name)}</h3>` + J0.secs.slice().sort((a, b) => (b.contested.length + b.cm.length) - (a.contested.length + a.cm.length)).map(x => `<h4>${x.s.n}. ${esc(x.s.t)}${x.saved ? ' (saved ' + esc(x.saved) + ')' : ''}</h4>
      ${x.issues.length ? '<p style="color:#B42318"><b>Each activity needs exactly one owner.</b></p>' : ''}
      ${x.contested.length ? `<p><b>Contested</b></p><ul>${x.contested.map(r => `<li>${esc(twContLine(r))}</li>`).join('')}</ul>` : ''}
      <table><tr>${TW_GROUPS.map(([, l]) => `<th>${esc(l)}</th>`).join('')}</tr><tr>${TW_GROUPS.map(([g]) => `<td>${esc(twAgreedBy(x.agreed, g)) || '—'}</td>`).join('')}</tr></table>
      ${x.cm.length ? `<p><b>Comments</b></p><ul>${x.cm.map(c => `<li>${esc(c.text)} <i>(${esc(c.by)}, ${esc(c.at)})</i></li>`).join('')}</ul>` : ''}`).join('')).join('');
}
function teamsMd(){
  const D = teamsData();
  return `## How teams work together\n\nDraft set-up roles, to validate. Contested roles first, then agreed roles, then comments.\n\n` +
    D.map(J0 => `### ${J0.j.name}\n\n` + J0.secs.slice().sort((a, b) => (b.contested.length + b.cm.length) - (a.contested.length + a.cm.length)).map(x => `**${x.s.n}. ${x.s.t}**${x.saved ? ' (saved ' + x.saved + ')' : ''}\n\n` +
      (x.issues.length ? '- Each activity needs exactly one owner.\n' : '') +
      x.contested.map(r => `- Contested · ${twContLine(r)}`).join('\n') + (x.contested.length ? '\n' : '') +
      TW_GROUPS.map(([g, l]) => `- ${l}: ${twAgreedBy(x.agreed, g) || 'none'}`).join('\n') + '\n' +
      x.cm.map(c => `- Comment · ${c.text} (${c.by}, ${c.at})`).join('\n')).join('\n\n')).join('\n\n') + '\n\n';
}
function teamsDay2(){
  const D = teamsData(); const any = D.some(J0 => J0.n);
  return `<h2 class="h3" style="font-size:18px;margin:26px 0 4px">How Teams Work Together</h2>
    <div class="sub" style="margin-bottom:12px">Draft set-up roles, to validate. Contested roles first: challenges and proposed moves with the reason, then comments.</div>
    ${any ? `<div style="display:grid;grid-template-columns:repeat(${Math.min(D.length, 3)},1fr);gap:14px">${D.map(J0 => `<div class="card"><div class="h3" style="font-size:15px">${esc(J0.j.name)}</div>
      ${J0.secs.filter(x => x.contested.length || x.cm.length).map(x => `<div class="lbl" style="margin-top:10px">${x.s.n}. ${esc(x.s.t)}</div><ul style="font-size:13px;line-height:20px;padding-left:18px;margin:4px 0 0">
        ${x.contested.map(r => `<li>${esc(twContLine(r))}</li>`).join('')}${x.cm.map(c => `<li><i>Comment:</i> ${esc(c.text)} <span class="muted">(${esc(c.by)})</span></li>`).join('')}</ul>`).join('') || '<div class="small muted" style="margin-top:8px">Draft roles agreed as they are.</div>'}</div>`).join('')}</div>`
      : '<div class="card muted small">No challenges, proposed moves or comments yet. Open "See how teams work together" on any brief section.</div>'}`;
}
