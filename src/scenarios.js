/* MAP Journey Designer · stress-test questions (patch 94; scenario cards from patch 45 before that).
   Answers sync per question, so two tables never overwrite each other. */
'use strict';

/* Patch 94: three "What happens when…?" questions per journey, each with one written answer, and a Save.
   Stored in S.sc[audience team]['<journey>.g1'…'.g3'] = {ans}, and '<journey>.m' = {saved}. */
const SC_N = 3;
const scStore = jid => { S.sc = S.sc || {}; const a = audOfJ(jid); return S.sc[a] = S.sc[a] || {}; };
const scKey = (jid, id) => jid + '.' + id;
const scMeta = jid => scStore(jid)[scKey(jid, 'm')] || {};
/* Patch 96: three short, fixed questions, the same for every journey (the AI-written ones read badly) */
const SC_QS = ['What happens when someone is in this journey and another journey at the same time?',
  'What happens when Sales starts talking to someone in this journey?',
  'What happens when someone stops responding, then comes back later?'];
function scList(jid){
  const st = scStore(jid);
  return Array.from({length: SC_N}, (_, i) => { const id = 'g' + (i + 1); const v = st[scKey(jid, id)] || {}; return Object.assign({id, seed: true}, v, {q: SC_QS[i], ans: v.ans || ''}); });
}
const scAnswered = c => !!String(c.ans || '').trim();
const scStLbl = () => '';
function scCounts(jid){ const l = scList(jid); return {n: l.length, a: l.filter(scAnswered).length, agreed: 0, split: 0, parked: 0}; }
const scAll = () => allJourneys().flatMap(j => scList(j.id).map((c, i) => Object.assign({jid: j.id, n: i + 1, jname: j.name, aud: audOfJ(j.id)}, c)));
function scSet(jid, id, patch, quiet){
  const st = scStore(jid); const k = scKey(jid, id); st[k] = Object.assign({}, st[k] || {}, patch);
  if (!quiet) save();
}
/* ---------- the block on the journey page ---------- */
function scBlock(j){
  const l = scList(j.id); const c = scCounts(j.id); const m = scMeta(j.id);
  return `<div class="card sc-wrap" id="scenarios"><div class="row between" style="align-items:flex-start;gap:16px"><div><div class="h3">Stress-test this journey</div>
      <div class="small muted" style="margin-top:4px">Three questions to talk through as a table. Write your answer under each, then save. Answers save under ${esc(teamName(audOfJ(j.id)))}.</div></div>
      <span class="sc-count">${c.a} of ${c.n} answered</span></div>
    <div class="sc-list">${l.map((s, i) => `<div class="sc-card ${scAnswered(s) ? 'st-agreed' : ''}"><div class="sc-qrow"><span class="sc-n">${i + 1}</span><div class="sc-qt">${esc(s.q)}</div></div>
      <textarea class="ta sc-ans" data-act-change="scAns" data-j="${j.id}" data-id="${s.id}" placeholder="Your table's answer: which journey leads, who decides, what the person sees, and the rule" aria-label="Answer to question ${i + 1}">${esc(s.ans || '')}</textarea></div>`).join('')}</div>
    <div class="row" style="gap:10px;align-items:center;justify-content:flex-end"><span class="row" style="gap:10px;align-items:center">${m.saved ? `<span class="small muted">Saved ${esc(m.saved)}</span>` : ''}<button class="btn" data-act="scSave" data-j="${j.id}">Save answers</button></span></div></div>`;
}
const scLabel = (jid, id) => { const c = scList(jid).find(x => x.id === id); return c ? c.q : ''; };
const scRe = () => { if ($('[data-region="scen"]')) refresh('scen'); else rerender(); };
ACT.scAns = t => { const {j, id} = t.dataset; scSet(j, id, {ans: t.value});
  const e = $('#scenarios .sc-count'); if (e) { const c = scCounts(j); e.textContent = c.a + ' of ' + c.n + ' answered'; } };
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
