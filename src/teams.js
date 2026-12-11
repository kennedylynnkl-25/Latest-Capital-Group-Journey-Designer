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
/* Patch 75: the core tasks to set up a journey, each placed in the brief section whose questions it answers.
   r: one role per team, in TW_TEAMS order. own+ = owns it and does the work; own; does; input; loop; - = not involved.
   Draft roles, to validate with CG. */
const TW_TASKS = [
  {id:'aud',    n:1, t:'Define the audience and entry and exit rules',          r:'own+ input loop input loop input input does input input does'},
  {id:'data',   n:1, t:'Confirm data readiness and consent',                    r:'own loop loop does loop does loop does input input -'},
  {id:'idea',   n:2, t:'Set the big idea, goals and success measures',          r:'own+ does loop loop input input input input input loop -'},
  {id:'brief',  n:2, t:'Write the joint brief',                                 r:'own+ does does input loop input input input loop input does'},
  {id:'intake', n:2, t:'Intake, prioritize and schedule in Workfront',          r:'own input does input input input input loop loop loop does'},
  {id:'kpi',    n:2, t:'Define KPIs and build the scorecard',                   r:'own input input does loop does input does input loop -'},
  {id:'src',    n:3, t:'Plan and create source content',                        r:'input own+ input loop loop loop input loop - input does'},
  {id:'var',    n:3, t:'Create journey content and audience variants',          r:'own+ input input loop loop loop input loop - input does'},
  {id:'flow',   n:3, t:'Design the journey flow and decision logic',            r:'own+ input input does loop input input input - input -'},
  {id:'build',  n:3, t:'Build and integrate in AEP, AJO, SFMC and so on',       r:'own loop input does loop does loop input input loop does'},
  {id:'qa',     n:3, t:'Test and QA: links, consent, suppression, rules',       r:'own loop input does loop input loop loop - input does'},
  {id:'glob',   n:4, t:'Set global rules in the platform',                      r:'input input does does own does input input input input -'},
  {id:'jrules', n:4, t:'Set journey rules: priority, exclusions, calendar',     r:'own+ input does input loop does loop loop loop input -'},
  {id:'arules', n:4, t:'Set audience rules: suppression, cross-audience entry and exit', r:'own+ input input input loop does input input input input -'},
  {id:'sales',  n:4, t:'Agree the Sales hand-off and timing',                   r:'own+ loop loop input loop loop does input - loop -'},
  {id:'review', n:5, t:'Review and approve content and disclosures',            r:'input input does loop loop loop loop loop - own+ does'},
  {id:'agents', n:5, t:'Register and approve AI agents for this journey',       r:'does loop input does own input loop input input input -'},
  {id:'live',   n:5, t:'Approve go-live',                                       r:'own+ input does does loop input loop loop loop input -'}];
/* Patch 78: running a journey, by activation stage (r1 to r5) and across all stages (r6). Proposed, to validate with CG. */
const TW_RUN = [
  {id:'rWatch',  n:'r1', t:'Watch AEP data, consent and delivery health',           r:'loop loop does does loop own+ loop loop loop loop does'},
  {id:'rHealth', n:'r1', t:'Monitor journey health, daily and weekly',              r:'own+ loop input does loop input loop input loop loop does'},
  {id:'rRules',  n:'r2', t:'Apply rules on every send: cap, priority, suppression', r:'own loop does does loop does loop loop loop loop does'},
  {id:'rDials',  n:'r2', t:'Tune the dials: entry and exit, cadence, timing',       r:'own+ input input does loop input input input loop input does'},
  {id:'rContent',n:'r3', t:'Refresh or swap content and test variants',             r:'own does input does loop loop input input - input does'},
  {id:'rReview', n:'r3', t:'Review changed content and disclosures',                r:'input input does loop loop loop loop loop - own+ does'},
  {id:'rSales',  n:'r4', t:'Follow up Sales hand-offs and return won and lost results', r:'input loop loop loop loop loop own+ input - loop does'},
  {id:'rScore',  n:'r5', t:'Read the scorecard and learn, monthly',                 r:'own+ input input loop loop loop input input loop loop does'},
  {id:'rReuse',  n:'r5', t:'Reuse and evolve a journey for a new audience',         r:'own+ input input does loop input input input input input does'},
  {id:'rScale',  n:'r5', t:'Scale, merge or retire a journey',                      r:'own input input loop input input input input loop loop does'},
  {id:'rAgents', n:'r5', t:'Review AI agent performance and autonomy',              r:'does loop input does own does loop input loop input -'},
  {id:'rSettle', n:'r6', t:'Settle disputes and exceptions; add a rule if needed',  r:'does input does loop own input input loop loop input -'}];
const TW_TASK = Object.fromEntries(TW_TASKS.concat(TW_RUN).map(k => [k.id, k]));
const twTasks = n => TW_TASKS.concat(TW_RUN).filter(k => k.n === n);
const twIsRun = n => /^r\d$/.test(String(n));
const twNorm = n => twIsRun(n) ? String(n) : (+n || 1);
const twStageName = i => { const x = typeof jxCur === 'function' ? jxCur() : null; const g = x && x.stages[i - 1]; return g ? tc(g.t) : ['Identify and segment', 'Qualify and classify', 'Activate and execute', 'Engage and deepen', 'Measure and learn'][i - 1] || 'Stage ' + i; };
const TW_RUN_SETS = [1, 2, 3, 4, 5].map(i => ({n: 'r' + i, i})).concat([{n: 'r6', i: 0}]);
/* Every group of tasks: the five brief sections, then running the journey by stage */
const twSets = () => JB_SECS.map(s => ({n: s.n, t: s.t})).concat(TW_RUN_SETS.map(s => ({n: s.n, t: 'Run and refine · ' + (s.i ? 'stage ' + s.i + ', ' + twStageName(s.i) : 'all stages')})));
const twSetLbl = s => typeof s.n === 'number' ? s.n + '. ' + s.t : s.t;
/* What each section's tasks need to know: the brief questions in that section */
const twQs = n => twIsRun(n) ? [] : ((JB_SECS[n - 1] || {}).fields || []).map(f => f.q.replace(/^Optional:\s*/, ''));
/* Keys are "task|team" */
const twK = (task, team) => task + '|' + team;
const twSplit = k => { const i = k.indexOf('|'); return i < 0 ? {task: '', team: k} : {task: k.slice(0, i), team: k.slice(i + 1)}; };
const twLbl = k => { const s = twSplit(k); const tk = TW_TASK[s.task]; return (tk ? tk.t + ' · ' : '') + s.team; };

/* Where each team sits by default for each task in section n: {g, plus} keyed "task|team" */
function twDefault(n){
  const out = {};
  twTasks(n).forEach(tk => { const r = tk.r.split(' '); TW_TEAMS.forEach((team, i) => { const c = r[i] || '-';
    out[twK(tk.id, team)] = {g: c === '-' ? 'none' : c.replace('+', ''), plus: c === 'own+', act: ''}; }); });
  return out;
}
const twState = (jb, n) => { jb.teams = jb.teams || {}; const T = jb.teams[n] = jb.teams[n] || {}; T.mv = T.mv || {}; T.ag = T.ag || {}; T.ch = T.ch || []; T.cm = T.cm || []; return T; };
/* Where each team sits now: the default, with any proposed moves */
function twNow(jb, n){ const D = twDefault(n); const T = twState(jb, n); const o = {}; Object.keys(D).forEach(k => { o[k] = T.mv[k] ? {g: T.mv[k].g, act: '', plus: false, mv: T.mv[k]} : D[k]; }); return o; }
/* Each task needs exactly one owner */
function twOwnerIssues(jb, n){
  const now = twNow(jb, n);
  return twTasks(n).map(tk => ({a: tk.t, o: TW_TEAMS.filter(team => now[twK(tk.id, team)].g === 'own')})).filter(r => r.o.length !== 1);
}
const twBy = () => 'the ' + AL(S.aud) + ' table';
const twAuthor = () => teamName(S.aud);
function twCounts(jb, n){ const T = twState(jb, n); const D = twDefault(n); const k = o => Object.keys(o).filter(x => D[x]).length;
  return {ch: T.ch.filter(c => D[c.key || '']).length, cm: T.cm.length, mv: k(T.mv), ag: k(T.ag)}; }
function twSummary(jb, n){ const c = twCounts(jb, n);
  return [c.ch ? c.ch + ' challenge' + (c.ch === 1 ? '' : 's') : '', c.mv ? c.mv + ' proposed move' + (c.mv === 1 ? '' : 's') : '', c.cm ? c.cm + ' comment' + (c.cm === 1 ? '' : 's') : '', c.ag ? c.ag + ' agreed' : ''].filter(Boolean).join(', '); }

/* ---------- the button on each brief section header ---------- */
function jbTeamsLink(jb, n){
  const T = twState(jb, n); const s = twSummary(jb, n);
  return `<div class="tw-link"><button class="btn ghost sm" data-act="twOpen" data-n="${n}">${ic('users', 14)} See how teams work together</button>
    ${T.saved ? `<div class="tw-sum">${esc(s || 'Saved, no changes proposed')} <span class="muted">· saved ${esc(T.saved)}</span></div>` : ''}</div>`;
}

/* ---------- the view ---------- */
let TW_CHAL = null;   // the "task|team" whose challenge form is open (patch 79: no longer opened)
let TW_MOVED = null;  // the "task|team" just moved: its comment box is open
function twChip(jb, n, k, p){
  const T = twState(jb, n); const ag = T.ag[k]; const ch = T.ch.filter(c => c.key === k); const team = twSplit(k).team;
  return `<div class="tw-chip ${ag ? 'ag' : ''} ${ch.length ? 'chal' : ''} ${p.mv ? 'moved' : ''} ${team === 'AI agents' ? 'ai' : ''} ${TW_CHAL === k ? 'open' : ''}" data-tw-team="${esc(k)}" tabindex="0" title="Drag to another column to propose a change">
    <span class="tw-name">${esc(team)}</span>${p.plus ? '<span class="tw-note">and does the work</span>' : ''}
    ${p.mv ? `<span class="tw-prop">Moved by ${esc(p.mv.by || 'a table')}</span>${p.mv.reason || p.mv.why ? `<span class="tw-why">${esc([p.mv.reason, p.mv.why].filter(Boolean).join(': '))}</span>` : ''}` : ''}
    <span class="tw-btns"><button class="tw-b ${ag ? 'on' : ''}" data-act="twAgree" data-t="${esc(k)}" title="${ag ? 'Agreed. Click to undo' : 'Agree with this role'}" aria-label="Agree with ${esc(team)}'s role" aria-pressed="${!!ag}">👍</button>${p.mv ? `<button class="tw-b ${p.mv.why || p.mv.reason ? 'on' : ''}" data-act="twMvEdit" data-t="${esc(k)}" title="${p.mv.why || p.mv.reason ? 'Edit the comment' : 'Add a comment'}" aria-label="Comment on the move of ${esc(team)}">💬</button>` : ''}${p.mv ? `<button class="tw-b" data-act="twUnmove" data-t="${esc(k)}" title="Put it back where it was proposed" aria-label="Undo the move of ${esc(team)}">↺</button>` : ''}</span></div>`;
}
const twGhost = (k, D) => `<div class="tw-chip ghost" aria-label="${esc(twSplit(k).team)}, proposed here">${esc(twSplit(k).team)}<span class="tw-prop">Proposed</span></div>`;
function twCell(jb, n, tk, g, now, D){
  const ks = TW_TEAMS.map(team => twK(tk.id, team));
  const here = ks.filter(k => now[k].g === g); const ghosts = ks.filter(k => D[k].g === g && now[k].g !== g);
  return `<div class="tw-lane tw-l-${g}" data-g="${g}" data-task="${tk.id}"><div class="tw-chips">${here.map(k => twChip(jb, n, k, now[k])).join('')}${ghosts.map(k => twGhost(k, D[k])).join('')}${here.length || ghosts.length ? '' : '<div class="tw-empty">—</div>'}</div></div>`;
}
function twChalForm(jb, n, k){
  const now = twNow(jb, n)[k]; const s = twSplit(k); const tk = TW_TASK[s.task];
  return `<div class="tw-form"><div class="h3" style="font-size:15px">Challenge: ${esc(s.team)} · ${esc(TW_GL[now.g])}</div><div class="small muted">${esc(tk ? tk.t : '')}</div>
    <div class="tw-fgrid">
      <label class="field"><span class="lbl">What should it be? Move ${esc(s.team)} to</span><select class="sel" data-tw="to"><option value="">Keep it where it is</option>${[...TW_GROUPS, ['none', 'Not involved']].filter(([g]) => g !== now.g).map(([g, l]) => `<option value="${g}">${esc(l)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Or pick a different owner for this task</span><select class="sel" data-tw="owner"><option value="">Keep the owner</option>${TW_TEAMS.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Reason</span><select class="sel" data-tw="reason"><option value="">Pick a reason</option>${REASONS.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
      <label class="field tw-why"><span class="lbl">Why?</span><textarea class="ta" data-tw="why" placeholder="For example: Sales owns the relationship, so they should decide when they step in."></textarea></label></div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost sm" data-act="twChalX">Cancel</button><button class="btn sm" data-act="twChalAdd" data-t="${esc(k)}">Save the challenge</button></div></div>`;
}
/* After a move: say why (optional) */
function twMvForm(jb, n, k){
  const m = twState(jb, n).mv[k]; const s = twSplit(k); const was = twDefault(n)[k];
  return `<div class="tw-form tw-mvform"><div class="h3" style="font-size:15px">You moved ${esc(s.team)} from ${esc(TW_GL[was.g])} to ${esc(TW_GL[m.g])}</div><div class="small muted">Add a comment so the other tables and the leadership forum know why. Optional.</div>
    <div class="tw-fgrid" style="grid-template-columns:240px 1fr">
      <label class="field"><span class="lbl">Reason</span><select class="sel" data-tw="reason"><option value="">Pick a reason</option>${REASONS.map(r => `<option ${m.reason === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Comment</span><textarea class="ta" data-tw="why" style="min-height:44px" placeholder="For example: Sales owns the relationship, so they should decide when they step in.">${esc(m.why || '')}</textarea></label></div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost sm" data-act="twMvSkip">Skip</button><button class="btn sm" data-act="twMvSave" data-t="${esc(k)}">Save the comment</button></div></div>`;
}
/* The joint brief at the top: one brief, five sections, every team putting in */
function twBriefBand(jb, n){
  return `<div class="tw-jb"><div class="tw-jb-in"><div class="tw-jb-eye">One joint brief · ${esc(vName ? vName(J(S.cur)) : J(S.cur).name)}</div>
      <div class="tw-jb-t">Every team works from the same brief</div>
      <div class="tw-jb-secs">${JB_SECS.map(s => { const c = twSummary(jb, s.n); return `<button type="button" class="tw-jb-s ${s.n === n ? 'on' : ''}" data-act="twOpen" data-n="${s.n}" aria-pressed="${s.n === n}"><b>${s.n}</b> ${esc(s.t)}<span>${twTasks(s.n).length} tasks${c ? ' · ' + esc(c) : ''}</span></button>`; }).join('')}</div></div></div>`;
}
/* The running journey at the top: one always-on journey, its stages as tabs */
function twRunBand(jb, n){
  return `<div class="tw-jb"><div class="tw-jb-in"><div class="tw-jb-eye">Run and refine · ${esc(vName ? vName(J(S.cur)) : J(S.cur).name)}</div>
      <div class="tw-jb-t">One always-on journey, every team keeping it running</div>
      <div class="tw-jb-secs tw-jb-run">${TW_RUN_SETS.map(s => { const c = twSummary(jb, s.n); return `<button type="button" class="tw-jb-s ${s.n === n ? 'on' : ''}" data-act="twOpen" data-n="${s.n}" aria-pressed="${s.n === n}"><b>${s.i || '∞'}</b> ${esc(s.i ? twStageName(s.i) : 'All stages')}<span>${twTasks(s.n).length} task${twTasks(s.n).length === 1 ? '' : 's'}${c ? ' · ' + esc(c) : ''}</span></button>`; }).join('')}</div></div></div>`;
}
MODALS.Teams = {w: 1280, render(o){
  const n = o.n = twNorm(o.n); const run = twIsRun(n); const jb = jbCur(); const T = twState(jb, n); const now = twNow(jb, n); const D = twDefault(n);
  const iss = twOwnerIssues(jb, n); const sec = run ? null : JB_SECS[n - 1]; const ri = run ? +String(n).slice(1) : 0;
  const goal = run && ri <= 5 ? ((jxCur().stages[ri - 1] || {}).goal || '') : '';
  return `<div class="tw">
    ${run ? twRunBand(jb, n) : twBriefBand(jb, n)}
    <div class="row between" style="align-items:flex-start;gap:12px;margin-top:16px"><div><div class="lbl" style="color:#0A63B0">${run ? (ri <= 5 ? 'Stage ' + ri + ' of 5 · ' + esc(twStageName(ri)) : 'All stages') : 'Section ' + n + ' of 5 · ' + esc(sec.t)}</div>
      <div class="h3" style="font-size:22px;margin-top:2px">${run ? 'Who does what while the journey runs' : 'How teams work together on this section'} <span class="illus tw-draft">Proposed, to validate</span></div>
      <div class="sub" style="font-size:14px;margin-top:4px">${run ? 'Running a journey is continuous monitoring and tuning, owned by the audience team.' : 'The tasks below fill in this part of the brief.'} Agree with a role (👍), or drag a team to another column to challenge it and add a comment. The proposed role stays greyed out where it was.</div></div></div>
    ${run ? (goal ? `<div class="tw-qs"><span class="lbl">Stage goal in this journey</span><div style="margin-top:4px;font-size:14px">${esc(goal)}</div></div>` : '') : `<div class="tw-qs"><span class="lbl">What this section needs to know</span><ul>${twQs(n).map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>`}
    ${iss.length ? `<div class="tw-warn" role="alert">${ic('bell', 14)} Each task needs exactly one owner. ${esc(iss.map(r => r.a + ': ' + (r.o.length ? r.o.length + ' owners (' + r.o.join(', ') + ')' : 'no owner')).join(' · '))}</div>` : ''}
    <div class="tw-grid">
      <div class="tw-gh"><span>Task</span>${TW_GROUPS.map(([, l]) => `<span>${esc(l)}${l === 'Owns it' ? '<i>one team per task</i>' : ''}</span>`).join('')}<span>Not involved</span></div>
      ${twTasks(n).map(tk => `<div class="tw-row"><div class="tw-task">${esc(tk.t)}</div>${TW_GROUPS.map(([g]) => twCell(jb, n, tk, g, now, D)).join('')}${twCell(jb, n, tk, 'none', now, D).replace('tw-lane ', 'tw-lane tw-tray ')}</div>
        ${TW_MOVED && twSplit(TW_MOVED).task === tk.id && T.mv[TW_MOVED] ? twMvForm(jb, n, TW_MOVED) : ''}`).join('')}</div>
    ${T.ch.length ? `<div class="tw-sec"><div class="lbl">Challenges</div>${T.ch.map(c => `<div class="tw-ci"><span class="tw-ctag">⚑ ${esc(twSplit(c.key || c.team).team)}</span><div><b>${esc((TW_TASK[twSplit(c.key || '').task] || {}).t || '')}</b> ${esc(twChalLine(c))}<div class="small muted">${esc(c.by || '')} · ${esc(c.at || '')}</div></div><button class="lnk" data-act="twChalDel" data-id="${c.id}">Remove</button></div>`).join('')}</div>` : ''}
    <div class="tw-sec"><div class="lbl">Comments on this section</div>
      ${T.cm.map(c => `<div class="tw-ci"><div>${esc(c.text)}<div class="small muted">${esc(c.by || '')} · ${esc(c.at || '')}</div></div><button class="lnk" data-act="twComDel" data-id="${c.id}">Remove</button></div>`).join('')}
      <div class="row" style="gap:8px;align-items:flex-start;margin-top:6px"><textarea class="ta" style="min-height:44px;flex:1" data-tw="com" placeholder="A comment on how teams work together in this section"></textarea><button class="btn ghost sm" data-act="twCom">Add comment</button></div>
      <div class="small muted" style="margin-top:4px">Comments are signed ${esc(twAuthor())}, with the time.</div></div>
    <div class="row between tw-foot"><span class="small muted">${esc(twSummary(jb, n) || 'Nothing changed yet')}${T.saved ? ' · saved ' + esc(T.saved) : ''}</span>
      <div class="row" style="gap:8px"><button class="btn ghost" data-act="closeModal">Close</button><button class="btn agree" data-act="twSave" data-n="${n}">${ic('check', 14)} Save</button></div></div></div>`;
}};
const twChalLine = c => [c.to ? 'Move to ' + TW_GL[c.to] : '', c.owner ? 'Owner: ' + c.owner : ''].filter(Boolean).join('; ') + (c.reason ? (c.to || c.owner ? '. ' : '') + 'Reason: ' + c.reason : '') + (c.why ? (c.to || c.owner || c.reason ? '. ' : '') + 'Why: ' + c.why : '');

/* ---------- actions ---------- */
const twN = () => MODAL && MODAL.name === 'Teams' ? twNorm(MODAL.opts.n) : 0;
const twRe = () => { save(); rerenderModal(); refresh('setupboard'); };
function twMove(k, g){
  const n = twN(); if (!n) return; const jb = jbCur(); const T = twState(jb, n); const D = twDefault(n)[k]; if (!D) return;
  if (g === D.g) delete T.mv[k]; else T.mv[k] = {g, act: '', by: twBy(), at: now()};
  delete T.ag[k]; twRe();
}
ACT.twOpen = t => { TW_CHAL = null; TW_MOVED = null; if (MODAL && MODAL.name === 'Teams') { MODAL.opts.n = twNorm(t.dataset.n); rerenderModal(); const m = $('#modal .mscroll'); if (m) m.scrollTop = 0; } else openModal('Teams', {n: twNorm(t.dataset.n)}); };
ACT.twAgree = t => { const n = twN(); const T = twState(jbCur(), n); const k = t.dataset.t; if (T.ag[k]) delete T.ag[k]; else T.ag[k] = {by: twBy(), at: now()}; twRe(); };
ACT.twChal = t => { TW_CHAL = t.dataset.t; rerenderModal(); requestAnimationFrame(() => { const a = $('[data-tw="why"]'); if (a) { a.scrollIntoView({block: 'center'}); a.focus(); } }); };
ACT.twMvEdit = t => { TW_MOVED = t.dataset.t; rerenderModal(); requestAnimationFrame(() => { const a = $('[data-tw="why"]'); if (a) { a.scrollIntoView({block: 'center'}); a.focus(); } }); };
ACT.twMvSkip = () => { TW_MOVED = null; rerenderModal(); };
ACT.twMvSave = t => { const k = t.dataset.t; const n = twN(); const jb = jbCur(); const m = twState(jb, n).mv[k]; if (!m) { TW_MOVED = null; rerenderModal(); return; }
  const v = x => ($(`[data-tw="${x}"]`) || {}).value || ''; m.reason = v('reason'); m.why = v('why').trim();
  if (m.reason || m.why) record({screen:'Set it up', what: J(S.cur).name + ' · how teams work together · ' + twLbl(k), choice: 'Moved to ' + TW_GL[m.g] + (m.reason ? '. Reason: ' + m.reason : '') + (m.why ? '. Why: ' + m.why : ''), type:'Challenge'});
  TW_MOVED = null; twRe(); toast('Comment saved'); };
ACT.twChalX = () => { TW_CHAL = null; rerenderModal(); };
ACT.twChalAdd = t => {
  const v = x => ($(`[data-tw="${x}"]`) || {}).value || ''; const why = v('why').trim(); const to = v('to'); const owner = v('owner'); const reason = v('reason'); const k = t.dataset.t; const s = twSplit(k);
  if (!why && !reason) { const a = $('[data-tw="why"]'); if (a) a.focus(); toast('Pick a reason or say why first'); return; }
  const n = twN(); const jb = jbCur(); const T = twState(jb, n);
  const c = {id: uid(), key: k, team: s.team, task: s.task, to, owner, reason, why, by: twBy(), at: now()};
  T.ch.push(c); delete T.ag[k];
  if (to) twMove(k, to);
  if (owner) { const D = twDefault(n); const now0 = twNow(jb, n); const set = (x, g) => { const kk = twK(s.task, x); if (D[kk].g === g) delete T.mv[kk]; else T.mv[kk] = {g, act:'', by: twBy(), at: now()}; delete T.ag[kk]; };
    TW_TEAMS.filter(x => x !== owner && now0[twK(s.task, x)].g === 'own').forEach(x => set(x, 'input')); set(owner, 'own'); }
  record({screen:'Set it up', what: J(S.cur).name + ' · how teams work together · ' + twLbl(k), choice: 'Challenged: ' + twChalLine(c), type:'Challenge'});
  TW_CHAL = null; twRe(); toast('Challenge saved to What we decided'); };
ACT.twChalDel = t => { const T = twState(jbCur(), twN()); T.ch = T.ch.filter(c => c.id !== t.dataset.id); twRe(); };
ACT.twUnmove = t => { const T = twState(jbCur(), twN()); delete T.mv[t.dataset.t]; twRe(); };
ACT.twCom = () => { const a = $('[data-tw="com"]'); const text = (a ? a.value : '').trim(); if (!text) { if (a) a.focus(); return; }
  const T = twState(jbCur(), twN()); T.cm.push({id: uid(), text, by: twAuthor(), at: now()}); twRe(); toast('Comment added'); };
ACT.twComDel = t => { const T = twState(jbCur(), twN()); T.cm = T.cm.filter(c => c.id !== t.dataset.id); twRe(); };
ACT.twSave = t => { const n = +t.dataset.n; const jb = jbCur(); const T = twState(jb, n);
  const iss = twOwnerIssues(jb, n); T.saved = now();
  record({screen:'Set it up', what: J(S.cur).name + ' · how teams work together · ' + twSetLbl(twSets().find(s => s.n === n) || {n, t: ''}), choice: twSummary(jb, n) || 'Saved with no changes to the proposed roles', type:'Teams'});
  twRe(); toast(iss.length ? 'Saved. Each task needs exactly one owner: check the warning.' : 'Saved to What we decided'); };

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
  if (l.dataset.task !== twSplit(d.t).task) { toast('Drag it within the same task'); return; }
  const now0 = twNow(jbCur(), twN())[d.t]; if (!now0 || l.dataset.g === now0.g) return;
  TW_MOVED = d.t; UNDO.user = 'click'; undoAct = 'twMove'; twMove(d.t, l.dataset.g); UNDO.user = null;
  requestAnimationFrame(() => { const a = $('.tw-mvform [data-tw="why"]'); if (a) { a.scrollIntoView({block: 'center'}); a.focus(); } });
});

/* ---------- Day 2 readout and exports: contested roles first ---------- */
function teamsData(){
  return allJourneys().map(j => { const jb = jbState(j.id);
    const secs = twSets().map(s => { const n = s.n; const T = twState(jb, n); const now = twNow(jb, n); const D = twDefault(n);
      const rows = Object.keys(D).filter(k => now[k].g !== 'none' || D[k].g !== 'none').map(k => ({t: twLbl(k), g: now[k].g, act: '', def: D[k], mv: T.mv[k] || null, ag: T.ag[k] || null, ch: T.ch.filter(c => c.key === k)}));
      const contested = rows.filter(r => r.mv || r.ch.length); const agreed = rows.filter(r => !r.mv && !r.ch.length);
      return {s, contested, agreed, cm: T.cm, saved: T.saved, issues: twOwnerIssues(jb, n)}; });
    return {j, secs, n: secs.reduce((k, x) => k + x.contested.length + x.cm.length, 0)}; }).sort((a, b) => b.n - a.n);
}
const twRoleLine = r => `${r.t}: ${TW_GL[r.g]}${r.act ? ' (' + r.act + ')' : ''}`;
const twContLine = r => `${r.t}: ${r.mv ? `proposed for ${TW_GL[r.g]}${r.act ? ' (' + r.act + ')' : ''} by ${r.mv.by || 'a table'}, proposed role was ${TW_GL[r.def.g]}${r.mv.reason ? '. Reason: ' + r.mv.reason : ''}${r.mv.why ? '. Why: ' + r.mv.why : ''}` : 'stays in ' + TW_GL[r.g]}` + r.ch.map(c => `. Challenge (${c.by || 'a table'}): ${twChalLine(c)}`).join('');
const twAgreedBy = (rows, g) => rows.filter(r => r.g === g).map(r => r.t + (r.act ? ' (' + r.act + ')' : '') + (r.ag ? ' 👍' : '')).join(', ');
function teamsHtml(){
  const D = teamsData();
  return `<h2>How teams work together</h2><p>Proposed set-up roles, to validate. For each journey and brief section: contested roles first (challenges and proposed moves, with the reason), then the agreed roles, then comments. 👍 marks a role a table agreed with.</p>` +
    D.map(J0 => `<h3>${esc(J0.j.name)}</h3>` + J0.secs.slice().sort((a, b) => (b.contested.length + b.cm.length) - (a.contested.length + a.cm.length)).map(x => `<h4>${esc(twSetLbl(x.s))}${x.saved ? ' (saved ' + esc(x.saved) + ')' : ''}</h4>
      ${x.issues.length ? '<p style="color:#B42318"><b>Each task needs exactly one owner.</b></p>' : ''}
      ${x.contested.length ? `<p><b>Contested</b></p><ul>${x.contested.map(r => `<li>${esc(twContLine(r))}</li>`).join('')}</ul>` : ''}
      <table><tr>${TW_GROUPS.map(([, l]) => `<th>${esc(l)}</th>`).join('')}</tr><tr>${TW_GROUPS.map(([g]) => `<td>${esc(twAgreedBy(x.agreed, g)) || '—'}</td>`).join('')}</tr></table>
      ${x.cm.length ? `<p><b>Comments</b></p><ul>${x.cm.map(c => `<li>${esc(c.text)} <i>(${esc(c.by)}, ${esc(c.at)})</i></li>`).join('')}</ul>` : ''}`).join('')).join('');
}
function teamsMd(){
  const D = teamsData();
  return `## How teams work together\n\nProposed set-up roles, to validate. Contested roles first, then agreed roles, then comments.\n\n` +
    D.map(J0 => `### ${J0.j.name}\n\n` + J0.secs.slice().sort((a, b) => (b.contested.length + b.cm.length) - (a.contested.length + a.cm.length)).map(x => `**${twSetLbl(x.s)}**${x.saved ? ' (saved ' + x.saved + ')' : ''}\n\n` +
      (x.issues.length ? '- Each task needs exactly one owner.\n' : '') +
      x.contested.map(r => `- Contested · ${twContLine(r)}`).join('\n') + (x.contested.length ? '\n' : '') +
      TW_GROUPS.map(([g, l]) => `- ${l}: ${twAgreedBy(x.agreed, g) || 'none'}`).join('\n') + '\n' +
      x.cm.map(c => `- Comment · ${c.text} (${c.by}, ${c.at})`).join('\n')).join('\n\n')).join('\n\n') + '\n\n';
}
function teamsDay2(){
  const D = teamsData(); const any = D.some(J0 => J0.n);
  return `<h2 class="h3" style="font-size:18px;margin:26px 0 4px">How Teams Work Together</h2>
    <div class="sub" style="margin-bottom:12px">Proposed set-up roles, to validate. Contested roles first: challenges and proposed moves with the reason, then comments.</div>
    ${any ? `<div style="display:grid;grid-template-columns:repeat(${Math.min(D.length, 3)},1fr);gap:14px">${D.map(J0 => `<div class="card"><div class="h3" style="font-size:15px">${esc(J0.j.name)}</div>
      ${J0.secs.filter(x => x.contested.length || x.cm.length).map(x => `<div class="lbl" style="margin-top:10px">${esc(twSetLbl(x.s))}</div><ul style="font-size:13px;line-height:20px;padding-left:18px;margin:4px 0 0">
        ${x.contested.map(r => `<li>${esc(twContLine(r))}</li>`).join('')}${x.cm.map(c => `<li><i>Comment:</i> ${esc(c.text)} <span class="muted">(${esc(c.by)})</span></li>`).join('')}</ul>`).join('') || '<div class="small muted" style="margin-top:8px">Proposed roles agreed as they are.</div>'}</div>`).join('')}</div>`
      : '<div class="card muted small">No challenges, proposed moves or comments yet. Open "See how teams work together" on any brief section.</div>'}`;
}

/* ---------- Patch 80: Who does what, compact, for What we decided and the leadership readout ----------
   One row per task, grouped by brief section (setting up) and by stage (running it). Shows the proposed roles and,
   per task, what each table changed (moves with their reason and comment). */
function twRoleRows(){
  const js = allJourneys();
  return twSets().map(s => ({s, run: twIsRun(s.n), tasks: twTasks(s.n).map(tk => {
    const D = twDefault(s.n); const by = g => TW_TEAMS.filter(team => D[twK(tk.id, team)].g === g);
    const changes = [];
    js.forEach(j => { const T = twState(jbState(j.id), s.n); TW_TEAMS.forEach(team => { const k = twK(tk.id, team); const m = T.mv[k]; if (!m) return;
      changes.push({j, team, from: D[k].g, to: m.g, reason: m.reason || '', why: m.why || ''}); }); });
    const agreed = js.filter(j => { const T = twState(jbState(j.id), s.n); return TW_TEAMS.some(team => T.ag[twK(tk.id, team)]); }).length;
    return {tk, own: by('own'), plus: TW_TEAMS.filter(team => D[twK(tk.id, team)].plus), does: by('does'), input: by('input'), loop: by('loop'), changes, agreed}; })}));
}
/* Readouts only (patch 81): the roles mapped to RACI letters */
const TW_RACI = {own: 'A', does: 'R', input: 'C', loop: 'I', none: 'no role'};
const TW_RACI_L = {own: 'Accountable', does: 'Responsible', input: 'Consulted', loop: 'Informed', none: 'No role'};
const twChgLine = c => `${vName(c.j)}: ${c.team} from ${TW_RACI[c.from]} to ${TW_RACI[c.to]}${c.reason ? ' · ' + c.reason : ''}${c.why ? ' · ' + c.why : ''}`;
function twRolesHtml(o){
  o = o || {}; const R = twRoleRows(); const n = R.reduce((a, g) => a + g.tasks.reduce((b, t) => b + t.changes.length, 0), 0);
  const L = a => esc(a.join(', ') || '—');
  const part = (run, title) => { const G = R.filter(g => g.run === run);
    return `<tr class="rt-part"><td colspan="6">${esc(title)}</td></tr>` + G.map(g => `<tr class="rt-grp"><td colspan="6">${esc(run ? g.s.t.replace('Run and refine · ', '') : g.s.n + '. ' + g.s.t)}</td></tr>` + g.tasks.map(r => `<tr class="${r.changes.length ? 'rt-chg' : ''}">
      <td class="rt-task">${esc(r.tk.t)}</td><td class="rt-own">${L(r.own)}${r.plus.length ? ' <span class="rt-plus">(A/R)</span>' : ''}</td><td>${L(r.does)}</td><td class="rt-in">${L(r.input)}</td><td class="rt-loop">${L(r.loop)}</td>
      <td class="rt-c">${r.changes.length ? r.changes.map(c => `<div>${esc(twChgLine(c))}</div>`).join('') : r.agreed ? `<span class="rt-ok">Agreed by ${r.agreed} table${r.agreed === 1 ? '' : 's'}</span>` : '<span class="rt-none">—</span>'}</td></tr>`).join('')).join(''); };
  return `<div class="rt-note">RACI: A = Accountable (one per task), R = Responsible, C = Consulted, I = Informed. A/R = accountable and responsible. Proposed, to validate with CG. ${n ? n + ' change' + (n === 1 ? '' : 's') + ' proposed by the tables, highlighted.' : 'No changes proposed yet.'}</div>
    <table class="tbl rt"><thead><tr><th class="rt-th-task">Activity</th><th>A · Accountable</th><th>R · Responsible</th><th>C · Consulted</th><th>I · Informed</th><th class="rt-th-c">Changes proposed by the tables</th></tr></thead><tbody>
    ${part(false, 'Set up a journey · by brief section')}${part(true, 'Run and refine · by stage')}</tbody></table>`;
}
function twRolesMd(){
  return twRoleRows().map(g => `### ${twSetLbl(g.s)}\n\n| Activity | A | R | C | I | Changes |\n|---|---|---|---|---|---|\n` + g.tasks.map(r => `| ${r.tk.t} | ${r.own.join(', ')}${r.plus.length ? ' (A/R)' : ''} | ${r.does.join(', ') || '—'} | ${r.input.join(', ') || '—'} | ${r.loop.join(', ') || '—'} | ${r.changes.map(twChgLine).join('; ').replace(/\|/g, '/') || '—'} |`).join('\n')).join('\n\n') + '\n\n';
}
