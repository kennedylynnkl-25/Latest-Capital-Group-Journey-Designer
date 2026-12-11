/* MAP Journey Designer · scenario cards (patch 45). "Stress-test this journey" replaces the What if… boxes.
   Each card asks: which journey leads, who decides, what the person sees, what the rule is, and its status.
   Answers live in S.sc[audience team]['<journey>.<scenario id>'], one synced value per card, so two tables never
   overwrite each other's cards. A starting card that is deleted is kept as {del:true} so it does not come back.
   Saved What-if answers (x.wi) move into the matching card's "What's the rule?" on load. */
'use strict';

const SC_LEAD = ['This journey', 'The other journey', 'Both, in order', 'Neither: pause'];
const SC_ST = [['agreed', 'Agreed', 'st-agreed'], ['split', 'Split between teams', 'st-split'], ['parked', 'Parked', 'st-parked']];
const SC_SEED = {
  u2k: [
    'Someone in the content series registers for an event.',
    'Sales books a meeting with someone, or their firm, partway through the series.',
    'Someone reads every week but never subscribes. Who owns them, and when do we stop the follow-up ads?',
    'Sales says most "ready to talk" alerts aren\'t ready. Who changes the threshold?'],
  event: [
    'A consultant advises several of the plans on the invite list.',
    'A current client is on the invite list.',
    'The recording is cleared for institutional audiences but not for advisors, and an advisor attended.'],
  sales: [
    'Sales logs the meeting days late, after a general nurture email has already gone out.',
    'Others at the same firm are in the Content-to-Known series.',
    'A new product launches partway through the conversation.']
};
/* Example answers on the first card of each journey (patch 58): filled in so teams see what a good answer looks like.
   Not stored until someone changes them, and not counted as answered until the team picks a status or rewrites the rule. */
const SC_EX = {
  u2k: {lead: 'Both, in order', who: 'Audience team', sees: 'Event emails take over until the event; the content series pauses, then picks up a week after.', rule: 'An event registration pauses the content series until a week after the event.'},
  event: {lead: 'This journey', who: 'Sales', sees: 'One invitation to the consultant, not one per plan; Sales follows up in person.', rule: 'One invitation per consultant, however many plans they advise; Sales owns the follow-up.'},
  sales: {lead: 'This journey', who: 'Audience team', sees: 'The follow-up still goes out and refers to the meeting, not the earlier nurture email.', rule: 'Meeting follow-up starts when the meeting is logged and pauses nurture for two weeks.'}
};
const SC_EX_F = ['lead', 'who', 'sees', 'rule'];
/* Old What-if index -> new card. null: no close match, so the old question becomes a card the team added. */
const SC_WI_MAP = {u2k: ['s1', 's3', 's4'], event: ['s3', 's1', null], sales: ['s1', 's2', null]};
const SC_OLD_Q = {
  event: [null, null, "An attendee from a different audience (e.g., an intermediary firm) attends. Event follow-up, the other audience's nurture, or both?"],
  sales: [null, null, 'A senior client gets a sales touch and an event invitation in the same week, and two Sales contacts both want the next conversation. Who leads?']
};

const scBase = jid => SC_SEED[jid] ? jid : null;   // a journey the team builds starts with no cards; Make a copy copies them
const scStore = jid => { S.sc = S.sc || {}; const a = audOfJ(jid); return S.sc[a] = S.sc[a] || {}; };
const scKey = (jid, id) => jid + '.' + id;
/* All live cards for a journey, starting cards first, then the team's own in the order added */
function scList(jid){
  scMigrate(jid);
  const st = scStore(jid); const base = scBase(jid); const out = [];
  (SC_SEED[base] || []).forEach((q, i) => { const id = 's' + (i + 1); const v = st[scKey(jid, id)] || {}; if (!v.del) out.push(Object.assign({id, q, seed: true}, i === 0 && SC_EX[base] ? Object.assign({ex: SC_EX[base]}, SC_EX[base]) : {}, v, {q: v.q || q})); });
  Object.keys(st).filter(k => k.startsWith(jid + '.c')).map(k => Object.assign({id: k.slice(jid.length + 1)}, st[k])).filter(v => !v.del).sort((p, q) => (p.o || 0) - (q.o || 0)).forEach(v => out.push(v));
  return out;
}
const scIsEx = c => !!c.ex && !c.st && SC_EX_F.every(f => (c[f] || '') === (c.ex[f] || ''));   // still the untouched example
const scAnswered = c => !!(c.st || ((c.rule || '').trim() && !(c.ex && c.rule === c.ex.rule)));
const scStLbl = st => (SC_ST.find(s => s[0] === st) || [, ''])[1];
const scLead = c => c.lead === 'Other' ? (c.leadO || 'Other') : (c.lead || '');
function scCounts(jid){ const l = scList(jid); return {n: l.length, a: l.filter(scAnswered).length, agreed: l.filter(c => c.st === 'agreed').length, split: l.filter(c => c.st === 'split').length, parked: l.filter(c => c.st === 'parked').length}; }
/* Every card across journeys: for Compare, What we decided and the readout */
const scAll = () => allJourneys().flatMap(j => scList(j.id).map((c, i) => Object.assign({jid: j.id, n: i + 1, jname: j.name, aud: audOfJ(j.id)}, c)));
function scMigrate(jid){
  const x = (S.jx || {})[jid]; if (!x || !x.wi || x.wiMoved) return;
  const base = scBase(jid) || jid; const st = scStore(jid); const map = SC_WI_MAP[base] || [];
  Object.keys(x.wi).forEach(i => {
    const a = String(x.wi[i] || '').trim(); if (!a) return;
    const id = map[i];
    if (id) { const k = scKey(jid, id); const v = st[k] || {}; if (!(v.rule || '').trim()) st[k] = Object.assign({}, v, {rule: a}); }
    else { const q = ((SC_OLD_Q[base] || [])[i]) || ((jspec(jid).whatifs || [])[i]) || 'A question from the earlier What if… box'; st[scKey(jid, 'cw' + i)] = Object.assign({q, rule: a, o: 1 + +i}, st[scKey(jid, 'cw' + i)] || {}); }
  });
  x.wiMoved = 1;
}
function scSet(jid, id, patch, quiet){
  const st = scStore(jid); const k = scKey(jid, id); st[k] = Object.assign({}, st[k] || {}, patch);
  if (!quiet) save();
}

/* ---------- the card block on the journey page ---------- */
function scBlock(j){
  const l = scList(j.id); const c = scCounts(j.id);
  const others = allJourneys().filter(o => o.id !== j.id).map(o => o.name).join(' or ');
  return `<div class="card sc-wrap" id="scenarios"><div class="row between" style="align-items:flex-start;gap:16px"><div><div class="h3">Stress-test this journey</div>
      <div class="small muted" style="margin-top:4px">Work through each scenario: which journey leads, who decides, what the person sees and the rule. Answers save under ${esc(teamName(audOfJ(j.id)))}.${others ? ' "The other journey" means ' + esc(others) + '.' : ''}</div></div>
      <span class="sc-count">${c.a} of ${c.n} answered</span></div>
    <div class="sc-list">${l.map((s, i) => scCard(j.id, s, i + 1)).join('') || '<div class="muted" style="padding:12px 0">No scenarios yet. Add the first one.</div>'}</div>
    <button class="btn ghost" data-act="scAdd" data-j="${j.id}">+ Add a scenario</button></div>`;
}
function scCard(jid, s, n){
  const D = `data-j="${jid}" data-id="${esc(s.id)}"`;
  const lead = SC_LEAD.concat('Other');
  return `<div class="sc-card ${s.st ? 'st-' + s.st : ''}" data-sc="${esc(s.id)}">
    <div class="row between" style="gap:10px;align-items:flex-start"><span class="sc-n">${n}</span>
      <textarea class="sc-q" rows="1" aria-label="Scenario ${n}" placeholder="Describe the scenario" data-act-change="scF" data-f="q" ${D}>${esc(s.q || '')}</textarea>
      ${!s.seed && !s.copied ? '<span class="sc-tag">' + esc(addedTag()) + '</span>' : ''}${scIsEx(s) ? '<span class="sc-ex">Example answer</span>' : ''}
      <button class="lnk" data-act="scDel" ${D} title="Delete this scenario" aria-label="Delete scenario ${n}">${ic('trash', 12)}</button></div>
    ${scIsEx(s) ? '<div class="sc-exn">Filled in as an example. Change any answer, or pick a status to keep it.</div>' : ''}
    <div class="sc-grid">
      <div class="field"><span class="lbl">Which journey leads?</span><div class="chips">${lead.map(v => `<span class="chip sm ${s.lead === v ? 'on' : ''}" role="button" tabindex="0" data-act="scLead" data-v="${esc(v)}" ${D}>${esc(v)}</span>`).join('')}</div>
        ${s.lead === 'Other' ? `<input class="in" style="margin-top:6px" placeholder="Which journey leads, in a few words" data-act-change="scF" data-f="leadO" ${D} value="${esc(s.leadO || '')}">` : ''}</div>
      <label class="field"><span class="lbl">Who decides?</span><select class="sel" data-act-change="scF" data-f="who" ${D}><option value="">Pick a team…</option>${TEAMS.map(t => `<option ${s.who === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">What does the person see?</span><textarea class="ta" placeholder="What reaches them, and when" data-act-change="scF" data-f="sees" ${D}>${esc(s.sees || '')}</textarea></label>
      <label class="field"><span class="lbl">What's the rule?</span><textarea class="ta" placeholder="The rule, in one line" data-act-change="scF" data-f="rule" ${D}>${esc(s.rule || '')}</textarea></label>
    </div>
    <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><span class="lbl" style="margin:0">Status</span>${SC_ST.map(([k, l]) => `<span class="chip sm ${s.st === k ? 'on' : ''}" role="button" tabindex="0" data-act="scSt" data-v="${k}" ${D}>${l}</span>`).join('')}</div>
  </div>`;
}
const scLabel = (jid, id) => { const c = scList(jid).find(x => x.id === id); return c ? c.q : ''; };
const scRe = () => { if ($('[data-region="scen"]')) refresh('scen'); else rerender(); };
ACT.scF = t => { const {j, id, f} = t.dataset; scSet(j, id, {[f]: t.value}); if (f === 'q' || f === 'sees' || f === 'rule' || f === 'leadO') { const e = $('#scenarios .sc-count'); if (e) { const c = scCounts(j); e.textContent = c.a + ' of ' + c.n + ' answered'; } return; } scRe(); };
ACT.scLead = t => { const {j, id, v} = t.dataset; const c = scList(j).find(x => x.id === id) || {}; scSet(j, id, {lead: c.lead === v ? '' : v}); scRe(); };
ACT.scSt = t => { const {j, id, v} = t.dataset; const c = scList(j).find(x => x.id === id) || {}; const st = c.st === v ? '' : v;
  scSet(j, id, {st}, true);
  if (st) record({screen: 'Stress-test', what: 'Scenario: ' + c.q, choice: scStLbl(st) + (c.rule ? ' · ' + c.rule : ''), type: 'Scenario', j: J(j).name, aud: audOfJ(j)}); else save();
  scRe(); };
ACT.scAdd = t => { const j = t.dataset.j; const id = 'c' + uid(); const n = scList(j).length; scSet(j, id, {q: '', add: 1, o: Date.now()}); scRe();
  setTimeout(() => { const e = $$('.sc-card .sc-q')[n]; if (e) e.focus(); }, 30); };
ACT.scDel = t => { const {j, id} = t.dataset; const c = scList(j).find(x => x.id === id); if (!c) return;
  const st = scStore(j); const k = scKey(j, id); const was = st[k];
  st[k] = {del: true}; save(); scRe();
  toast('Scenario deleted', {undo: () => { if (was) st[k] = was; else delete st[k]; save(); scRe(); }}); };

/* ---------- exports ---------- */
const scLine = c => [scIsEx(c) ? 'Example answer, not yet confirmed' : '', scLead(c) ? 'Leads: ' + scLead(c) : '', c.who ? 'Decides: ' + c.who : '', c.sees ? 'Sees: ' + c.sees : '', c.rule ? 'Rule: ' + c.rule : '', c.st ? 'Status: ' + scStLbl(c.st) : ''].filter(Boolean).concat(scAnswered(c) || c.lead || c.who || c.sees ? [] : ['Not answered']);
function scHtml(jid){
  const l = scList(jid); const c = scCounts(jid);
  return `<h3>Stress-test scenarios (${c.a} of ${c.n} answered)</h3>` + (l.length ? `<table><tr><th style="width:36%">Scenario</th><th>Which journey leads</th><th>Who decides</th><th>What the person sees</th><th>The rule</th><th>Status</th></tr>${l.map(s => `<tr><td>${esc(s.q)}${s.seed || s.copied ? '' : ' <i>(' + esc(addedTag()) + ')</i>'}</td><td>${esc(scLead(s))}</td><td>${esc(s.who || '')}</td><td>${esc(s.sees || '')}</td><td>${esc(s.rule || '')}</td><td>${esc(scStLbl(s.st) || 'Not answered')}</td></tr>`).join('')}</table>` : '<p><i>None.</i></p>');
}
function scMd(jid){
  const l = scList(jid); const c = scCounts(jid);
  return `### Stress-test scenarios (${c.a} of ${c.n} answered)\n\n` + (l.map((s, i) => `${i + 1}. **${s.q || 'Untitled scenario'}**${s.seed || s.copied ? '' : ' (' + addedTag() + ')'} ${scLine(s).join(' · ')}`).join('\n') || 'None.') + '\n\n';
}
