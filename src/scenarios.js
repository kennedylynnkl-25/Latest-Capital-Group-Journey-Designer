/* MAP Journey Designer · stress-test questions (patch 94; scenario cards from patch 45 before that).
   Answers sync per question, so two tables never overwrite each other. */
'use strict';

/* Patch 94: three "What happens when…?" questions per journey, each with one written answer, and a Save.
   Questions start as standard ones built from the journey (overlap with another journey, a change partway through,
   going quiet or opting out). When the site's /api/stress function is available, Claude rewrites them from the
   journey's own stages, entry points and exits, as long as no answer has been written yet.
   Stored in S.sc[audience team]['<journey>.g1'…'.g3'] = {q, ans}, and '<journey>.m' = {ai, saved}. */
const SC_N = 3;
const scStore = jid => { S.sc = S.sc || {}; const a = audOfJ(jid); return S.sc[a] = S.sc[a] || {}; };
const scKey = (jid, id) => jid + '.' + id;
const scMeta = jid => scStore(jid)[scKey(jid, 'm')] || {};
function scTemplate(jid){
  const name = J(jid).name; const others = allJourneys().filter(o => o.id !== jid).map(o => o.name);
  const other = others.length ? others.slice(0, 2).join(' or ') : 'another journey';
  return [`What happens when someone in ${name} also qualifies for ${other}? Which journey leads, and what do they see?`,
    `What happens when Sales starts a conversation with someone partway through ${name}?`,
    `What happens when someone stops responding or opts out partway through ${name}, then comes back later?`];
}
function scList(jid){
  const st = scStore(jid); const t = scTemplate(jid);
  return Array.from({length: SC_N}, (_, i) => { const id = 'g' + (i + 1); const v = st[scKey(jid, id)] || {}; return Object.assign({id, seed: true}, v, {q: v.q || t[i], ans: v.ans || ''}); });
}
const scAnswered = c => !!String(c.ans || '').trim();
const scStLbl = () => '';
function scCounts(jid){ const l = scList(jid); return {n: l.length, a: l.filter(scAnswered).length, agreed: 0, split: 0, parked: 0}; }
const scAll = () => allJourneys().flatMap(j => scList(j.id).map((c, i) => Object.assign({jid: j.id, n: i + 1, jname: j.name, aud: audOfJ(j.id)}, c)));
function scSet(jid, id, patch, quiet){
  const st = scStore(jid); const k = scKey(jid, id); st[k] = Object.assign({}, st[k] || {}, patch);
  if (!quiet) save();
}
/* ---------- Claude writes the questions from the journey ---------- */
const SC_BUSY = {}; const SC_TRIED = {};
function scJourney(jid){
  const x = jx(jid); const jb = jbState(jid); const vs = id => ((jb.f[id] || {}).v || []);
  return {name: J(jid).name, team: teamName(audOfJ(jid)), type: jb.type || '', entries: vs('in'), exits: vs('out'),
    stages: x.stages.map(g => ({name: tc(g.t), goal: g.goal || '', steps: x.steps.filter(s => s.st === g.id).map(s => (kindOf(s) + ': ' + (s.t || '')).slice(0, 120)).slice(0, 12)})),
    others: allJourneys().filter(o => o.id !== jid).map(o => o.name)};
}
async function scAsk(jid, force){
  if (SC_BUSY[jid] || !/^https?:$/.test(location.protocol)) return;
  if (scList(jid).some(scAnswered)) return;
  SC_BUSY[jid] = true; SC_TRIED[jid] = true; if (force) scRe();
  let ok = false;
  try {
    const r = await fetch('/api/stress', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({journey: scJourney(jid)})});
    const d = await r.json().catch(() => ({}));
    if (r.ok && Array.isArray(d.questions) && d.questions.length === SC_N && !scList(jid).some(scAnswered)) {
      d.questions.forEach((q, i) => scSet(jid, 'g' + (i + 1), {q}, true)); scSet(jid, 'm', {ai: 1}); ok = true; }
  } catch (e) { /* no function here: keep the standard questions */ }
  SC_BUSY[jid] = false;
  if (force && !ok) toast("Couldn't write new questions right now. The standard ones stay.");
  if (S.cur === jid) scRe();
}

/* ---------- the block on the journey page ---------- */
function scBlock(j){
  const l = scList(j.id); const c = scCounts(j.id); const m = scMeta(j.id);
  if (!m.ai && !SC_TRIED[j.id] && !c.a) setTimeout(() => scAsk(j.id), 0);
  const busy = SC_BUSY[j.id];
  return `<div class="card sc-wrap" id="scenarios"><div class="row between" style="align-items:flex-start;gap:16px"><div><div class="h3">Stress-test this journey</div>
      <div class="small muted" style="margin-top:4px">Three questions to talk through as a table. Write your answer under each, then save. Answers save under ${esc(teamName(audOfJ(j.id)))}.</div></div>
      <span class="sc-count">${c.a} of ${c.n} answered</span></div>
    ${busy ? '<div class="sc-busy">Writing questions for this journey…</div>' : ''}
    <div class="sc-list">${l.map((s, i) => `<div class="sc-card ${scAnswered(s) ? 'st-agreed' : ''}"><div class="sc-qrow"><span class="sc-n">${i + 1}</span><div class="sc-qt">${esc(s.q)}</div></div>
      <textarea class="ta sc-ans" data-act-change="scAns" data-j="${j.id}" data-id="${s.id}" placeholder="Your table's answer: which journey leads, who decides, what the person sees, and the rule" aria-label="Answer to question ${i + 1}">${esc(s.ans || '')}</textarea></div>`).join('')}</div>
    <div class="row between" style="gap:10px;align-items:center"><button class="btn ghost sm" data-act="scNew" data-j="${j.id}" ${c.a || busy ? 'disabled' : ''} title="${c.a ? 'Clear the answers first to get new questions' : 'Write three new questions from this journey'}">↻ New questions</button>
      <span class="row" style="gap:10px;align-items:center">${m.saved ? `<span class="small muted">Saved ${esc(m.saved)}</span>` : ''}<button class="btn" data-act="scSave" data-j="${j.id}">Save answers</button></span></div></div>`;
}
const scLabel = (jid, id) => { const c = scList(jid).find(x => x.id === id); return c ? c.q : ''; };
const scRe = () => { if ($('[data-region="scen"]')) refresh('scen'); else rerender(); };
ACT.scAns = t => { const {j, id} = t.dataset; scSet(j, id, {ans: t.value});
  const e = $('#scenarios .sc-count'); if (e) { const c = scCounts(j); e.textContent = c.a + ' of ' + c.n + ' answered'; }
  const b = $('#scenarios [data-act="scNew"]'); if (b) b.disabled = !!scCounts(j).a; };
ACT.scNew = t => scAsk(t.dataset.j, true);
ACT.scSave = t => { const j = t.dataset.j; const l = scList(j).filter(scAnswered);
  if (!l.length) { toast('Write an answer first'); return; }
  l.forEach(c => record({screen: 'Stress-test', what: 'Stress test: ' + c.q, choice: c.ans.trim(), type: 'Scenario', j: J(j).name, aud: audOfJ(j)}));
  scSet(j, 'm', {saved: now()}); scRe(); toast('Saved to What we decided'); };

/* ---------- exports ---------- */
const scLine = c => scAnswered(c) ? ['Answer: ' + c.ans.trim()] : ['Not answered'];
function scHtml(jid){
  const l = scList(jid); const c = scCounts(jid);
  return `<h3>Stress-test questions (${c.a} of ${c.n} answered)</h3><table><tr><th style="width:45%">Question</th><th>Our answer</th></tr>${l.map(s => `<tr><td>${esc(s.q)}</td><td>${esc(s.ans || '') || '<i>Not answered</i>'}</td></tr>`).join('')}</table>`;
}
function scMd(jid){
  const l = scList(jid); const c = scCounts(jid);
  return `### Stress-test questions (${c.a} of ${c.n} answered)\n\n` + l.map((s, i) => `${i + 1}. **${s.q}** ${scLine(s).join('')}`).join('\n') + '\n\n';
}
