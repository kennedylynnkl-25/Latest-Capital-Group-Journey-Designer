/* MAP Journey Designer · From → To (patch 48). The Home tab that replaces "Where This Goes".
   Eight rows: where CG is today (from discovery and leadership sessions) and Alpha's proposed target, for your teams to confirm.
   Each audience team agrees or challenges each row, with a comment. Answers live in S.ft[team][row id] and sync. */
'use strict';

const FT_ROWS = [
  ['p1', 'People', 'Several teams touch each journey, and no one team owns the result', 'One audience team owns each journey and its result, with shared teams supporting it'],
  ['r1', 'Process', 'Campaigns are planned one at a time, with a send date', 'Always-on journeys run on signals; campaigns become time-bound bursts inside them'],
  ['r2', 'Process', 'Briefs are optional and look different every time', 'One joint brief, agreed before anything is built, sized to the work'],
  ['t1', 'Technology', 'Work is spread across many separate platforms', 'Journeys run in one journey platform, with Sales in CRM'],
  ['d1', 'Data', 'Contact data and IDs sit in separate systems; consent is checked by hand', 'One profile and one consent record that journeys read from'],
  ['g1', 'Governance', "It isn't always clear who decides, so decisions wait", 'Clear decision rights at each stage, with shared rules for contact limits and priority'],
  ['m1', 'Measurement', 'Success is counted in sends and opens', 'Success is measured in people and outcomes, with Sales results coming back'],
  ['a1', 'AI', 'AI use is ad hoc', 'Governed AI that drafts and recommends; people decide and approve']
].map(([id, dim, from, to]) => ({id, dim, from, to}));
const FT_NOTE = "From: what we heard in discovery and leadership sessions. To: Alpha's proposed target, for your teams to confirm.";

const ftAns = (a, id) => (((S.ft || {})[a] || {})[id]) || {};
const ftSet = (a, id, patch) => { S.ft = S.ft || {}; S.ft[a] = S.ft[a] || {}; S.ft[a][id] = Object.assign({}, S.ft[a][id] || {}, patch); };
/* Per row: what each team said, and whether teams disagree */
function ftRowState(r){
  const by = AUDS.map(a => ({a, ...ftAns(a, r.id)})).filter(x => x.v);
  const ch = by.filter(x => x.v === 'challenge');
  return {by, ch, agree: by.filter(x => x.v === 'agree'), disagree: ch.length > 0};
}
const ftChallenged = () => FT_ROWS.map(r => Object.assign({r}, ftRowState(r))).filter(x => x.disagree);

function homeFromTo(){
  const a = S.aud;
  return `<div class="hm-h2row"><h2>From → To</h2><span class="ft-tag">Target state: proposed, for validation</span></div>
    <div class="ft-team"><span>Answering for</span>${AUDS.map(x => `<button class="chip sm ${x === a ? 'on' : ''}" data-act="ftAud" data-v="${x}">${esc(teamName(x))}</button>`).join('')}</div>
    <div class="ft-rows" role="table" aria-label="From and to">
      ${FT_ROWS.map(r => { const v = ftAns(a, r.id); const s = ftRowState(r);
        return `<div class="ft-row" role="row"><span class="ft-dim">${esc(r.dim)}</span><span class="ft-from">${esc(r.from)}</span><span class="ft-arr" aria-hidden="true">→</span><span class="ft-to">${esc(r.to)}</span>
          <div class="ft-ans"><div class="chips"><button class="chip sm ${v.v === 'agree' ? 'on' : ''}" data-act="ftV" data-id="${r.id}" data-v="agree">Agree</button><button class="chip sm ${v.v === 'challenge' ? 'on ch' : ''}" data-act="ftV" data-id="${r.id}" data-v="challenge">Challenge</button></div>
            <input class="in" placeholder="${v.v === 'challenge' ? 'What would you change?' : 'Comment (optional)'}" aria-label="Comment on ${esc(r.dim)}: ${esc(r.to)}" data-act-change="ftNote" data-id="${r.id}" value="${esc(v.note || '')}">
            ${s.by.length ? `<div class="ft-others">${s.by.map(x => `<span class="${x.v === 'challenge' ? 'c' : ''}">${esc(AL(x.a))}: ${x.v === 'agree' ? 'Agree' : 'Challenge'}</span>`).join('')}</div>` : ''}</div></div>`; }).join('')}
    </div>
    <div class="hm-src">${esc(FT_NOTE)}</div>`;
}
ACT.ftAud = t => { S.aud = t.dataset.v; save(); rerender(); };
ACT.ftV = t => { const r = FT_ROWS.find(x => x.id === t.dataset.id); const cur = ftAns(S.aud, r.id).v; const v = cur === t.dataset.v ? '' : t.dataset.v;
  ftSet(S.aud, r.id, {v});
  if (v) record({screen:'From → To', j:'All journeys', what:'From → To · ' + r.dim + ': ' + r.to, choice: (v === 'agree' ? 'Agree' : 'Challenge') + (ftAns(S.aud, r.id).note ? ' · ' + ftAns(S.aud, r.id).note : ''), type:'From → To'}); else save();
  rerender(); };
ACT.ftNote = t => { const r = FT_ROWS.find(x => x.id === t.dataset.id); ftSet(S.aud, r.id, {note: t.value});
  if (ftAns(S.aud, r.id).v === 'challenge' && t.value.trim()) record({screen:'From → To', j:'All journeys', what:'From → To · ' + r.dim + ': ' + r.to, choice:'Challenge · ' + t.value.trim(), type:'From → To'}); else save(); };

/* ---------- readouts and exports ---------- */
const ftLine = x => x.by.map(b => AL(b.a) + ': ' + (b.v === 'agree' ? 'agree' : 'challenge') + (b.note ? ' (' + b.note + ')' : '')).join('; ');
function ftHtml(){
  const L = ftChallenged();
  return `<h2>From → To: where teams disagree</h2><p><i>${esc(FT_NOTE)}</i></p>` + (L.length ? `<table><tr><th>Dimension</th><th>From</th><th>To (proposed)</th><th>What the teams said</th></tr>${L.map(x => `<tr><td>${esc(x.r.dim)}</td><td>${esc(x.r.from)}</td><td>${esc(x.r.to)}</td><td>${esc(ftLine(x))}</td></tr>`).join('')}</table>` : '<p><i>No team has challenged a row.</i></p>')
    + `<h3>Every row</h3><table><tr><th>Dimension</th><th>From</th><th>To (proposed)</th><th>Answers</th></tr>${FT_ROWS.map(r => { const x = ftRowState(r); return `<tr><td>${esc(r.dim)}</td><td>${esc(r.from)}</td><td>${esc(r.to)}</td><td>${esc(ftLine(x) || 'Not answered')}</td></tr>`; }).join('')}</table>`;
}
function ftMd(){
  const L = ftChallenged();
  return `## From → To: where teams disagree\n\n_${FT_NOTE}_\n\n` + (L.length ? L.map(x => `- **${x.r.dim}:** ${x.r.from} → ${x.r.to}. ${ftLine(x)}`).join('\n') : 'No team has challenged a row.') + '\n\n'
    + `### Every row\n\n` + FT_ROWS.map(r => `- ${r.dim}: ${r.from} → ${r.to} · ${ftLine(ftRowState(r)) || 'not answered'}`).join('\n') + '\n\n';
}
/* On screen: What we decided and the readout */
function ftBlock(){
  const L = ftChallenged();
  return `<div class="card ft-dis"><div class="h3">From → To: where teams disagree</div>${L.length ? L.map(x => `<div class="ft-dr"><span class="ft-dim">${esc(x.r.dim)}</span><div><div class="small muted">${esc(x.r.from)} → <b style="color:#0B2E59">${esc(x.r.to)}</b></div><div style="font-size:14px;margin-top:3px">${esc(ftLine(x))}</div></div></div>`).join('') : '<div class="small muted" style="margin-top:8px">Nothing here yet. Challenges on the From → To tab appear here.</div>'}</div>`;
}
