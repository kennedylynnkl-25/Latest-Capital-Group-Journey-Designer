/* MAP Journey Designer · full session readout (Dec 9 update).
   One collector, sessionData(), gathers everything the room captured. Two writers use it:
   the Word readout (What we decided > Word document, and Day 2 readout > Download as Word)
   and the Markdown for agents. Anything captured in the app should appear here. */
'use strict';

/* Every option someone typed under Other: in the brief, and in the journey editors' multi-selects */
const OPT_LABEL = {tools:'Tech & data on a step', often:'How often the team reviews', with:'Overlap with'};
const optAddedAll = () => jbAddedAll().map(r => ({q: r.f.q, v: r.v})).concat(Object.entries(S.optAdd || {}).filter(([, v]) => (v || []).length).map(([f, v]) => ({q: OPT_LABEL[f] || f, v})));
function sessionData(){
  const journeys = allJourneys().map(j => {
    const a = audOfJ(j.id); const x = jx(j.id); const t = tailor(j.id); const sp = jspec(j.id); const m = jSum(j.id); const au = audState(j.id);
    const steps = ordered(x).map(s => ({
      n: stepNum(x, s), ph: s.ph, stage: s.ph === 'setup' ? 'Set it up' : ((stageOf(x, s.st) || {}).t || ''),
      t: s.t || 'New step', ty: s.ty && JTYPES[s.ty] ? JTYPES[s.ty].n : '',
      kind: s.kind ? NODE_KINDS[s.kind].l : '', legal: !!s.legal, line: s.kind ? nodeLine(x, s) : '',
      what: s.kind ? nodeLine(x, s) : s.ph === 'setup' ? s.work : [s.person && s.person !== 'No visible step' ? s.person : '', s.work].filter(Boolean).join(' · '),
      signal: s.kind ? (s.trg ? 'Trigger: ' + s.trg : '') : [s.sin ? 'In: ' + s.sin : '', s.out ? 'Out: ' + s.out : ''].filter(Boolean).join(' · '), channels: s.ch || '',
      dec: s.dec === DECIDES_OPEN ? 'Open' : (s.dec || ''), does: s.does || [], say: s.say || [], ai: s.ai || '',
      measure: [s.mc, s.mm].filter(Boolean).join(': '), tag: s.tag || '', raci: (s.raci || []).map(rowShort).join(', '),
      status: (ST_LBL[s.status] || ST_LBL.proposed)[0], decision: branchOf(s), added: !!s.added, tools: toolsStepLine(s, j.id),
      checks: s.ph === 'setup' ? ((x.chk || {})[s.key] || []).filter(Boolean).length + ' of ' + (s.raci || []).length : ''
    }));
    const kp = (JOURNEYS[j.from || j.id] || {}).kpis || [];
    const stages = x.stages.map((g, i) => ({n: i + 1, t: g.t, goal: g.goal || '', sub: g.sub || '', kpi: g.kpi != null ? g.kpi : (g.id <= 5 ? kp[g.id] || '' : ''), dec: g.dec || '', covers: g.covers || '', added: !!g.added}));
    const ov = OVERLAPS.map(o => ({o, ans: (S.ov[a] || {})[o.id]})).filter(r => r.ans && (r.ans.q1 || r.ans.q2 || r.ans.scope || r.ans.note || r.ans.status));
    const hub = (S.hub || {})[a];
    return {j, a, pod: teamName(a), outcome: OUTCOME[j.from || j.id], audience: audSummary(j.id), people: au.people || [], known: au.known || [],
      tailor: t, sum: m, done: x.done || {}, saved: x.saved, steps, stages,
      overlaps: (x.ov || []).slice().sort((p, q) => p.n - q.n).map(o => ({n: o.n, with: o.with || '', what: o.what || '', rule: o.rule || '', at: (o.at || []).map(k => nodeName(x.steps.find(y => y.key === k))).filter(Boolean)})),
      loop: x.loop != null ? x.loop : ((aoSpec(j.id) || {}).loop || ''),
      whatifs: (sp.whatifs || []).map((w, i) => ({q: w, a: (x.wi || {})[i] || ''})), openQ: sp.openQ ? {q: sp.openQ, a: x.oq || ''} : null,
      ov, hub: hub && (hub.picks || []).length ? {picks: hub.picks.map(id => (HUB_FEATURES.find(f => f.id === id) || {t: id}).t), note: hub.note || '', saved: hub.savedAt} : null};
  });
  const cross = S.cross && (S.cross.lead || S.cross.rule || S.cross.sees) ? S.cross : null;
  return {journeys, lead: readoutData(), k: kpis(), cross,
    agents: AGENTS.map(g => ({g, level: LEVELS[agentLevel(g)], changed: S.agents && S.agents[g.id] != null && S.agents[g.id] !== g.level})),
    oq: OPEN_QUESTIONS.map(([q, d]) => ({q, st: (S.oq || {})[q] || d})),
    parking: S.parking || [], dec: (S.dec || []).filter(d => !d.sample)};
}

const shareNote = () => (typeof SYNC !== 'undefined' && SYNC.active())
  ? `Shared session "${SYNC.conf.room}": every table's answers are included: journey designs, role answers, overlaps, briefs, AI agent levels, open questions, the parking lot and the decision log.`
  : 'Everything below was captured in this browser.';
const decText2 = d => d ? `${d.q || 'Decision?'} Yes → ${d.yes || 'next step'}. No → ${d.no || 'next step'}.` : '';
const ovLine = r => [r.ans.q1 ? 'Approach: ' + r.ans.q1 : '', r.ans.q2 ? 'Makes the call: ' + r.ans.q2 : '', r.ans.scope ? 'Standing rule: ' + r.ans.scope : '', r.ans.status === 'forum' ? 'Sent to the forum' : r.ans.status === 'saved' ? 'Saved' : '', r.ans.note ? 'Note: ' + r.ans.note : ''].filter(Boolean);

/* ---------- Word ---------- */
function fullReadoutHtml(title){
  const D = sessionData(); const L = D.lead;
  const kv = rows => `<table>${rows.filter(r => r[1]).map(([l, v]) => `<tr><td style="width:26%;background:#EEF2F7;font-weight:bold;color:#0B2E59">${esc(l)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`;
  const list = (a, empty) => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p><i>${esc(empty)}</i></p>`;
  let b = `<h1>${esc(title)}</h1><p>Exported ${esc(now())}. Illustrative content on a proposed operating model. Owners are proposed, not CG-approved.</p><p><i>${esc(shareNote())}</i></p>`;

  b += `<h2>Summary</h2>` + kv([['roles agreed by every audience team', String(D.k.agreedAll)], ['Decisions for leadership', String(L.lead.length)],
    ['Journeys saved by their audience team', D.journeys.filter(x => x.saved).length + ' of ' + D.journeys.length], ['Decisions logged', String(D.dec.length)], ['Parking lot items', String(D.parking.length)]]);

  b += `<h2>Decisions for leadership</h2>` + (L.lead.length ? `<table><tr><th>#</th><th>Decision needed</th><th>What the tables said</th><th>Alpha starting view, for discussion</th><th>Owner (proposed)</th><th>By when</th></tr>${L.lead.map((l, i) => `<tr><td>${i + 1}</td><td><b>${esc(l.t)}</b><br><i>${esc(l.st)}</i></td><td>${esc(l.said)}</td><td>${esc((S.rview || {})[l.t] || l.view || '')}</td><td>${esc(l.owner)}</td><td>${esc(l.when)}</td></tr>`).join('')}</table>` : '<p><i>Nothing is split or parked. Every table agreed, or the forum ruled.</i></p>');
  b += `<h2>What must be true</h2><p>Every Marketing Enablement answer of Partly or No, by journey and section.</p>` + jbMustHtml();
  if (typeof teamsHtml === 'function') b += teamsHtml();
  b += `<h3>Agreed by the room</h3>${list(L.agreed, 'Nothing agreed by all three audiences yet.')}<h3>Ruled by the forum</h3>${list(L.ruled, 'No rulings yet.')}`;

  D.journeys.forEach(J0 => {
    b += `<h2>${J0.outcome ? 'Outcome ' + J0.outcome.n + ' · ' : ''}${esc(J0.j.name)} · ${esc(J0.pod)}</h2>`;
    b += `<p>${J0.saved ? 'Journey saved ' + esc(J0.saved) : 'Journey not saved yet'}</p>`;
    b += jbHtml(J0.j.id);
    b += indHtml(J0.j.id);
    b += `<h3>Stages</h3><table><tr><th>Stage</th><th>Goal</th><th>Measure</th></tr>${J0.stages.map(g => `<tr><td>${g.n}. ${esc(tc(g.t))}${g.added ? ' <i>(added)</i>' : ''}</td><td>${esc(g.goal || g.covers || g.sub)}</td><td>${esc(g.kpi)}</td></tr>`).join('')}</table>`;
    b += `<h3>The journey: steps, decisions, exits</h3><p><i>Timings, thresholds and rules are illustrative.</i></p><table><tr><th style="width:18%">Card</th><th style="width:11%">Type</th><th>Trigger, action and where it leads</th><th style="width:16%">Tech &amp; data</th><th style="width:16%">AI could assist</th></tr>${J0.steps.map(s => `<tr><td><b>${esc(s.n)} ${esc(s.t)}</b><br><i>${esc(tc(s.stage))}</i></td><td>${esc(s.kind || 'Step')}</td><td>${esc(s.what)}${s.legal ? '<br><i>' + esc(LEGAL_NOTE) + '</i>' : ''}</td><td>${esc(s.tools)}</td><td>${esc(s.ai)}</td></tr>`).join('')}</table>`;
    if (J0.loop) b += `<p><b>Always on:</b> ${esc(J0.loop)}</p>`;
    b += `<h3>Journey overlaps (illustrative, to confirm)</h3>${J0.overlaps.length ? `<table><tr><th>#</th><th>With</th><th>What happens</th><th>Proposed rule</th><th>Marked on</th></tr>${J0.overlaps.map(o => `<tr><td>${o.n}</td><td>${esc(o.with)}</td><td>${esc(o.what)}</td><td>${esc(o.rule)}</td><td>${esc(o.at.join('; '))}</td></tr>`).join('')}</table>` : '<p><i>None.</i></p>'}`;
    const wis = J0.whatifs.filter(w => w.a);
    b += `<h3>What-ifs</h3>${J0.whatifs.length ? `<table><tr><th style="width:45%">Question</th><th>The team's answer</th></tr>${J0.whatifs.map(w => `<tr><td>${esc(w.q)}</td><td>${esc(w.a || 'Not answered')}</td></tr>`).join('')}</table>` : '<p><i>None for this journey.</i></p>'}`;
    if (J0.openQ) b += `<h3>Open question</h3><p><b>${esc(J0.openQ.q)}</b><br>${esc(J0.openQ.a || 'No answer yet')}</p>`;
    if (J0.ov.length) b += `<h3>Overlaps this audience team decided</h3>${J0.ov.length ? `<table><tr><th style="width:35%">Overlap</th><th>Answer</th></tr>${J0.ov.map(r => `<tr><td>${r.o.id}. ${esc(r.o.t)}</td><td>${ovLine(r).map(esc).join('<br>')}</td></tr>`).join('')}</table>` : '<p><i>None answered.</i></p>'}`;
    if (J0.hub) b += `<h3>Marketing Hub: who acts on which signals</h3><p>Picked: ${esc(J0.hub.picks.join(', '))}${J0.hub.note ? '<br>Note: ' + esc(J0.hub.note) : ''}</p>`;
  });

  { const ad = optAddedAll(); b += `<h2>Options added in the session</h2>` + (ad.length ? `<ul>${ad.map(r => `<li><b>${esc(r.q)}</b> ${esc(r.v.join('; '))}</li>`).join('')}</ul>` : '<p><i>None.</i></p>'); }
  { const L = allJourneys().map(j => ({j, l: indChalList(j.id)})).filter(r => r.l.length); b += `<h2>Ideas added for technology, data and AI</h2>` + (L.length ? L.map(r => `<h3>${esc(r.j.name)}</h3><ul>${r.l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('') : '<p><i>No ideas added.</i></p>'); }
  b += `<h2>Across the journeys</h2>` + (D.cross ? kv([['Which journey leads', D.cross.lead], ['What the person sees', D.cross.sees], ['Rule that settles it', D.cross.rule], ['Saved', D.cross.saved || 'Not saved yet']]) : '<p><i>Not answered yet.</i></p>');
  b += `<h2>AI agents</h2><table><tr><th>Agent</th><th>What it does</th><th>Accountable team</th><th>Level</th></tr>${D.agents.map(a => `<tr><td>${esc(a.g.name)}</td><td>${esc(a.g.does)}</td><td>${esc(a.g.owner)}</td><td>${esc(a.level)}${a.changed ? ' <i>(changed by the room)</i>' : ''}</td></tr>`).join('')}</table>`;
  b += `<h2>Open questions</h2><table><tr><th>Question</th><th>Status</th></tr>${D.oq.map(o => `<tr><td>${esc(o.q)}</td><td>${esc(o.st)}</td></tr>`).join('')}</table>`;
  b += `<h2>Parking lot and open questions</h2>${D.parking.length ? `<table><tr><th>Point</th><th>Type</th><th>Audience</th><th>Journey</th><th>Raise at</th></tr>${D.parking.map(p => `<tr><td>${esc(p.t)}</td><td>${esc(p.kind || '')}</td><td>${esc(p.aud)}</td><td>${esc(p.j)}</td><td>${esc(p.at)}</td></tr>`).join('')}</table>` : '<p><i>Empty.</i></p>'}`;
  b += `<h2>Decision log</h2>${D.dec.length ? `<table><tr><th>When</th><th>Audience</th><th>Journey</th><th>Screen</th><th>About</th><th>Decision</th><th>Note</th></tr>${D.dec.map(d => `<tr><td>${esc(d.at)}</td><td>${esc(d.aud)}</td><td>${esc(d.j)}</td><td>${esc(d.screen)}</td><td>${esc(d.what)}</td><td>${esc(d.choice)}</td><td>${esc(d.note || '')}</td></tr>`).join('')}</table>` : '<p><i>Nothing logged yet.</i></p>'}`;
  return b;
}

/* ---------- Markdown for agents ---------- */
/* One journey's section of the Markdown readout (also the journey page's own Markdown export). */
function journeyMd(J0, noRaci){   // noRaci: the Outputs download leaves out the role row column
  const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' '); let m = '';
    m += `## ${J0.j.name} · ${J0.pod}\n\n`;
    m += jbMd(J0.j.id);
    m += indMd(J0.j.id);
    m += `### Stages\n\n` + J0.stages.map(g => `${g.n}. **${tc(g.t)}**${g.goal ? ' · goal: ' + g.goal : ''}${g.kpi ? ' · measure: ' + g.kpi : ''}`).join('\n') + '\n\n';
    m += `### The journey\n\nTimings, thresholds and rules are illustrative.\n\n| Card | Stage | Type | Trigger, action and where it leads | Tech & data | AI could assist |\n|---|---|---|---|---|---|\n`;
    m += J0.steps.map(s => `| ${c(s.n + ' ' + s.t)} | ${c(tc(s.stage))} | ${c(s.kind || 'Step')} | ${c(s.what)}${s.legal ? ' ' + c(LEGAL_NOTE) + '.' : ''} | ${c(s.tools)} | ${c(s.ai)} |`).join('\n') + '\n\n';
    if (J0.loop) m += `Always on: ${J0.loop}\n\n`;
    m += `### Journey overlaps (illustrative, to confirm)\n\n` + (J0.overlaps.map(o => `${o.n}. With ${o.with}: ${o.what} Proposed rule: ${o.rule}${o.at.length ? ' (marked on: ' + o.at.join('; ') + ')' : ''}`).join('\n') || 'None.') + '\n\n';
    m += `### What-ifs\n\n` + (J0.whatifs.map(w => `- **${w.q}** ${w.a || '_Not answered_'}`).join('\n') || 'None.') + '\n\n';
    if (J0.openQ) m += `### Open question\n\n**${J0.openQ.q}** ${J0.openQ.a || '_No answer yet_'}\n\n`;
    if (J0.ov.length) m += `### Overlaps decided\n\n` + (J0.ov.map(r => `- Overlap ${r.o.id}, ${r.o.t}: ${ovLine(r).join('; ')}`).join('\n') || 'None.') + '\n\n';
    if (J0.hub) m += `### Marketing Hub picks\n\n${J0.hub.picks.join(', ')}${J0.hub.note ? '. Note: ' + J0.hub.note : ''}\n\n`;
  return m;
}
function fullReadoutMd(){
  const D = sessionData(); const L = D.lead; const c = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let m = `# MAP Journey Designer · session readout\n\nExported ${now()}. Illustrative, proposed owners. Nothing here is CG-validated.\n\n_${shareNote()}_\n\n`;
  m += `## Decisions for leadership\n\n` + (L.lead.length ? L.lead.map((l, i) => `${i + 1}. **${l.t}** (${l.st}). Tables said: ${l.said}. Starting view: ${(S.rview || {})[l.t] || l.view || 'none'}. Owner (proposed): ${l.owner}. By: ${l.when}.`).join('\n') : 'None.') + '\n\n';
  m += `Agreed by the room: ${L.agreed.join('; ') || 'none'}\n\nRuled by the forum: ${L.ruled.join('; ') || 'none'}\n\n`;
  m += `## What must be true\n\nEvery Marketing Enablement answer of Partly or No, by journey and section.\n\n` + jbMustMd();
  if (typeof teamsMd === 'function') m += teamsMd();
  D.journeys.forEach(J0 => { m += journeyMd(J0); });
  { const ad = optAddedAll(); m += `## Options added in the session\n\n` + (ad.length ? ad.map(r => `- ${r.q} ${r.v.join('; ')} (added in session)`).join('\n') : 'None.') + '\n\n'; }
  { const L = allJourneys().map(j => ({j, l: indChalList(j.id)})).filter(r => r.l.length); m += `## Ideas added for technology, data and AI\n\n` + (L.length ? L.map(r => `### ${r.j.name}\n\n` + r.l.map(t => '- ' + t).join('\n')).join('\n\n') + '\n\n' : 'No ideas added.\n\n'); }
  if (D.cross) m += `## Across the journeys\n\n- Leads: ${D.cross.lead}\n- The person sees: ${D.cross.sees || ''}\n- Settled by: ${D.cross.rule}\n\n`;
  m += `## AI agents\n\n` + D.agents.map(a => `- ${a.g.name}: ${a.g.does} · ${a.g.owner} · ${a.level}${a.changed ? ' (changed by the room)' : ''}`).join('\n') + '\n\n';
  m += `## Open questions\n\n` + D.oq.map(o => `- ${o.q}: ${o.st}`).join('\n') + '\n\n';
  m += `\n## Parking lot\n\n` + (D.parking.map(p => `- ${p.t} (${p.kind || 'Point'}, ${p.aud}, ${p.j}, raise at ${p.at})`).join('\n') || 'Empty.') + '\n\n';
  m += `## Decision log\n\n` + (D.dec.map(d => `- ${d.at} · ${d.aud} · ${d.j} · ${d.what}: **${d.choice}**${d.note ? ' (' + d.note + ')' : ''}`).join('\n') || 'Nothing logged yet.') + '\n';
  return m;
}

/* The exports now all draw on the collector above. */
ACT.expWord = () => download('MAP session readout.doc', wordDoc('MAP session readout', fullReadoutHtml('MAP Journey Designer · Session readout')), 'application/msword');
ACT.roWord = () => download('MAP Day 2 leadership readout.doc', wordDoc('Day 2 leadership readout', fullReadoutHtml('Day 2 leadership readout')), 'application/msword');
ACT.expMd = () => download('MAP session readout for agents.md', fullReadoutMd(), 'text/markdown');
ACT.outMd = () => { const D = sessionData(); const J0 = D.journeys.find(o => o.j.id === S.cur); if (!J0) { toast('Nothing to export yet'); return; }
  download(J0.j.name + ' for agents.md', `# ${J0.j.name} · journey for agents\n\nExported ${now()}. Illustrative, proposed owners. Nothing here is CG-validated.\n\n` + journeyMd(J0, true), 'text/markdown'); };
