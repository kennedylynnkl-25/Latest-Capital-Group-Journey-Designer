/* ---------- Ask anything ----------
   A help panel at the top right. Answers come only from the Terms and FAQ
   (ASK_KB, from src/ask-kb.txt) and the text on the current page.
   On Netlify it asks /api/ask (netlify/functions/ask.mjs). Where that isn't
   switched on (no ANTHROPIC_API_KEY, or the file opened from disk) it shows
   the closest Terms and FAQ entries instead, and says so. */
const AQ = { msgs: [], busy: false, ai: null, tab: 'chat', find: '' };
const ASK_TRY = ['What is an always-on journey?', 'What is a campaign burst?', 'How is this different from how we work today?', 'What is the joint brief?'];
function askBtn(){ return `<button class="askbtn" data-act="askxOpen" aria-haspopup="dialog">${ic('help', 14)}Ask anything</button>`; }

/* Terms and FAQ as separate entries: part (Terms or FAQ), section, head (the term or the question) and full text */
const ASK_ENTRIES = (() => {
  const out = []; let part = '', sec = '';
  ASK_KB.split('\n').forEach(l => {
    let s = l.trim(); if (!s) return;
    const bullet = s.startsWith('*'); s = s.replace(/^\*\s*/, '');
    if (/^\d+\.\s/.test(s)) { part = /faq/i.test(s) ? 'FAQ' : 'Terms'; sec = ''; return; }
    if (!bullet || (!/[:?]/.test(s) && s.split(/\s+/).length <= 4)) { sec = s; return; }   // "* AI", "* Tools on the pills" are headings
    const m = part === 'FAQ' ? s.match(/^(.*?\?|.*?\.)\s+(.*)$/) : s.match(/^(.*?):\s*(.*)$/);
    out.push({part, sec, head: m ? m[1] : s, body: m ? m[2] : '', text: s});
  });
  return out;
})();
const ASK_FAQ = ASK_ENTRIES.filter(e => e.part === 'FAQ'), ASK_TERMS = ASK_ENTRIES.filter(e => e.part === 'Terms');
const askGroup = list => list.reduce((g, e) => { (g[e.sec] = g[e.sec] || []).push(e); return g; }, {});
const ASK_STOP = new Set('a an and are as at be by can do does for from how i if in is it its of on or our the this to we what when where which who why with you your me my there they them their that than then have has get go mean means'.split(' '));
const askWords = s => (s.toLowerCase().match(/[a-z0-9&]+/g) || []).map(w => w.replace(/(ing|es|s)$/, '')).filter(w => w.length > 1 && !ASK_STOP.has(w));
function askLocal(q){
  const qw = askWords(q); if (!qw.length) return null;
  const scored = ASK_ENTRIES.map(e => {
    const head = askWords(e.text.split(/[:?]/)[0]); const all = askWords(e.text);
    let sc = 0; qw.forEach(w => { if (head.includes(w)) sc += 3; else if (all.includes(w)) sc += 1; });
    return {e, sc};
  }).filter(x => x.sc >= 2).sort((a, b) => b.sc - a.sc);
  return scored.slice(0, 2).map(x => x.e);
}

/* Up to three FAQ questions related to the last question and answer, skipping ones already asked */
function askNext(){
  const norm = s => askWords(s).join(' ');
  const asked = new Set(AQ.msgs.filter(m => m.role === 'user').map(m => norm(m.text)));
  const last = AQ.msgs.filter(m => m.role === 'user').slice(-1)[0]; if (!last) return [];
  const ans = AQ.msgs.slice(-1)[0];
  const qw = askWords(last.text), aw = askWords(ans && ans.role === 'assistant' ? ans.text : '');
  const near = askLocal(last.text) || []; const secs = new Set(near.map(e => e.sec));
  const same = ASK_FAQ.findIndex(e => norm(e.head) === norm(last.text));   // a sample question: stay near it
  return ASK_FAQ.filter(e => !asked.has(norm(e.head))).map(e => {
    const w = askWords(e.text); let sc = 0; const i = ASK_FAQ.indexOf(e);
    if (same >= 0) { if (e.sec === ASK_FAQ[same].sec) sc += 6; if (i === same + 1) sc += 3; }
    qw.forEach(x => { if (w.includes(x)) sc += 3; }); aw.forEach(x => { if (w.includes(x)) sc += 1; });
    if (secs.has(e.sec)) sc += 2;
    if (ans && ans.text.includes(e.body.slice(0, 40)) && e.body) sc -= 10;   // its answer is already showing
    return {e, sc};
  }).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 3).map(x => x.e.head);
}

function askPage(){
  const parts = [];
  const m = $('#modal .mbody'); if (m && m.innerText.trim()) parts.push('[Open pop-up]\n' + m.innerText.trim());
  const d = $('#drawer.on'); if (d) parts.push('[Open side panel]\n' + d.innerText.trim());
  const app = $('#app'); if (app) parts.push(app.innerText.trim());
  return parts.join('\n\n').replace(/\n{3,}/g, '\n\n').slice(0, 20000);
}
/* Who is asking: their team and the journey on screen, so answers can be put in their terms */
function askWho(){ try { return 'Team: ' + teamName(S.aud) + (S.cur && J(S.cur) ? ' · Journey: ' + J(S.cur).name : ''); } catch (e) { return ''; } }
function askWhere(){ return (document.title || '') + ' · ' + (location.hash || '#/home'); }

function askEl(){
  let p = $('#askp'); if (p) return p;
  p = document.createElement('div'); p.id = 'askp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Ask anything');
  p.innerHTML = `<div class="ask-hd"><b>${ic('help', 15)}Ask anything</b><button class="ask-x" data-act="askxClose" aria-label="Close">×</button></div>
    <div class="ask-tabs" role="tablist">${[['chat', 'Chat'], ['questions', 'Sample questions'], ['terms', 'All terms']].map(([k, l]) => `<button type="button" role="tab" data-act="askxTab" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="ask-note">Answers come only from the Terms and the FAQ and may not be perfect.</div>
    <div class="ask-find"><input type="search" placeholder="Search the terms…" aria-label="Search the terms"></div>
    <div class="ask-log" aria-live="polite"></div>
    <form class="ask-f"><textarea rows="2" placeholder="Type a question…" aria-label="Your question" maxlength="1000"></textarea><button class="btn" type="submit">Ask</button></form>`;
  document.body.appendChild(p);
  const f = $('.ask-f', p), ta = $('textarea', p), fi = $('.ask-find input', p);
  fi.addEventListener('input', () => { AQ.find = fi.value; askDraw(); });
  f.addEventListener('submit', e => { e.preventDefault(); askSend(ta.value); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askSend(ta.value); } if (e.key === 'Escape') ACT.askxClose(); });
  return p;
}
function askChips(qs){ return `<div class="ask-try">${qs.map(q => `<button type="button" data-act="askxTry" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>`; }
function askDraw(){
  const p = $('#askp'), log = $('#askp .ask-log'); if (!log) return;
  const tab = AQ.tab;
  $$('.ask-tabs button', p).forEach(b => { const on = b.dataset.v === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  p.classList.toggle('t-chat', tab === 'chat'); p.classList.toggle('t-terms', tab === 'terms');
  if (tab === 'questions') {
    const g = askGroup(ASK_FAQ);
    log.innerHTML = `<div class="ask-empty">Pick a question to ask it.</div>` + Object.keys(g).map(s => `<div class="ask-sec"><div class="ask-sech">${esc(s)}</div>${askChips(g[s].map(e => e.head))}</div>`).join('');
    log.scrollTop = 0; return;
  }
  if (tab === 'terms') {
    const fw = AQ.find.trim().toLowerCase();
    const list = fw ? ASK_TERMS.filter(e => e.text.toLowerCase().includes(fw) || e.sec.toLowerCase().includes(fw)) : ASK_TERMS;
    const g = askGroup(list);
    log.innerHTML = (list.length ? '' : `<div class="ask-empty">No term matches "${esc(AQ.find)}".</div>`) + Object.keys(g).map(s => `<div class="ask-sec"><div class="ask-sech">${esc(s)}</div><dl class="ask-dl">${g[s].map(e => `<dt>${esc(e.head)}</dt><dd>${esc(e.body)}</dd>`).join('')}</dl></div>`).join('');
    return;
  }
  const next = !AQ.busy && AQ.msgs.length ? askNext() : [];
  log.innerHTML = (AQ.msgs.length ? '' : `<div class="ask-empty">Ask about a term, a button, or what to do next. For example:<div class="ask-try">${ASK_TRY.map(q => `<button type="button" data-act="askxTry" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div><div class="ask-more">See every <button type="button" class="ask-link" data-act="askxTab" data-v="questions">sample question</button> or the <button type="button" class="ask-link" data-act="askxTab" data-v="terms">full list of terms</button>.</div></div>`)
    + AQ.msgs.map(m => `<div class="ask-m ${m.role}${m.local ? ' local' : ''}">${m.local ? '<div class="ask-tag">From the Terms and FAQ</div>' : ''}${esc(m.text).replace(/\n/g, '<br>')}</div>`).join('')
    + (AQ.busy ? '<div class="ask-m assistant ask-wait">Thinking…</div>' : '')
    + (next.length ? `<div class="ask-next"><div class="ask-sech">You could also ask</div>${askChips(next)}</div>` : '');
  log.scrollTop = log.scrollHeight;
}
async function askSend(q){
  q = String(q || '').trim(); if (!q || AQ.busy) return;
  const ta = $('#askp textarea'); if (ta) ta.value = '';
  const history = AQ.msgs.filter(m => !m.local).map(m => ({role: m.role, text: m.text}));
  AQ.msgs.push({role: 'user', text: q}); AQ.busy = true; askDraw();
  let answer = null;
  if (AQ.ai !== false && /^https?:$/.test(location.protocol)) {
    try {
      const r = await fetch('/api/ask', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({question: q, page: askPage(), where: askWhere(), who: askWho(), history})});
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.answer) { answer = d.answer; AQ.ai = true; }
      else if (r.status === 404 || d.error === 'not_configured') AQ.ai = false;
      else if (d.error === 'busy') answer = 'Lots of questions at once. Try again in a moment.';
    } catch (e) { /* offline or no function: fall back below */ }
  } else AQ.ai = false;
  AQ.busy = false;
  if (answer) AQ.msgs.push({role: 'assistant', text: answer});
  else {
    const hits = askLocal(q);
    AQ.msgs.push({role: 'assistant', local: true, text: hits && hits.length
      ? hits.map(e => e.text).join('\n\n')
      : "I couldn't find that in the Terms or the FAQ. Try other words, or add it to the Parking lot (top bar)."});
  }
  askDraw();
}
ACT.askxOpen = () => { const p = askEl(); p.classList.add('on'); askDraw(); setTimeout(() => { const t = $('textarea', p); if (t) t.focus(); }, 30); };
ACT.askxClose = () => { const p = $('#askp'); if (p) p.classList.remove('on'); };
ACT.askxTry = t => { AQ.tab = 'chat'; askSend(t.dataset.v); askDraw(); };
ACT.askxTab = t => { AQ.tab = t.dataset.v; askDraw(); const el = AQ.tab === 'terms' ? $('#askp .ask-find input') : AQ.tab === 'chat' ? $('#askp textarea') : null; if (el) el.focus(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#askp.on') && !e.defaultPrevented) ACT.askxClose(); });
