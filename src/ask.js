/* ---------- Ask anything ----------
   A help panel at the top right. Answers come only from the Terms and FAQ
   (ASK_KB, from src/ask-kb.txt) and the text on the current page.
   On Netlify it asks /api/ask (netlify/functions/ask.mjs). Where that isn't
   switched on (no ANTHROPIC_API_KEY, or the file opened from disk) it shows
   the closest Terms and FAQ entries instead, and says so. */
const AQ = { msgs: [], busy: false, ai: null };
const ASK_TRY = ['What is a signal?', 'How do I add a step?', 'What does Split mean?', 'Is any of this decided?'];
function askBtn(){ return `<button class="askbtn" data-act="askxOpen" aria-haspopup="dialog">${ic('help', 14)}Ask anything</button>`; }

/* Terms and FAQ as separate entries, for the fallback search */
const ASK_ENTRIES = (() => {
  const out = []; let sec = '';
  ASK_KB.split('\n').forEach(l => {
    const s = l.trim(); if (!s) return;
    if (!s.startsWith('*')) { sec = s.replace(/^\d+\.\s*/, ''); return; }
    const x = s.replace(/^\*\s*/, '');
    if (!/[:?.]/.test(x.slice(0, -1))) { sec = x; return; }   // "* AI", "* Tools on the pills" are headings
    out.push({sec, text: x});
  });
  return out;
})();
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

function askPage(){
  const parts = [];
  const m = $('#modal .mbody'); if (m && m.innerText.trim()) parts.push('[Open pop-up]\n' + m.innerText.trim());
  const d = $('#drawer.on'); if (d) parts.push('[Open side panel]\n' + d.innerText.trim());
  const app = $('#app'); if (app) parts.push(app.innerText.trim());
  return parts.join('\n\n').replace(/\n{3,}/g, '\n\n').slice(0, 20000);
}
function askWhere(){ return (document.title || '') + ' · ' + (location.hash || '#/home'); }

function askEl(){
  let p = $('#askp'); if (p) return p;
  p = document.createElement('div'); p.id = 'askp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Ask anything');
  p.innerHTML = `<div class="ask-hd"><b>${ic('help', 15)}Ask anything</b><button class="ask-x" data-act="askxClose" aria-label="Close">×</button></div>
    <div class="ask-note">Answers come only from the Terms, the FAQ and what's on this page.</div>
    <div class="ask-log" aria-live="polite"></div>
    <form class="ask-f"><textarea rows="2" placeholder="Type a question…" aria-label="Your question" maxlength="1000"></textarea><button class="btn" type="submit">Ask</button></form>`;
  document.body.appendChild(p);
  const f = $('.ask-f', p), ta = $('textarea', p);
  f.addEventListener('submit', e => { e.preventDefault(); askSend(ta.value); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askSend(ta.value); } if (e.key === 'Escape') ACT.askxClose(); });
  return p;
}
function askDraw(){
  const log = $('#askp .ask-log'); if (!log) return;
  log.innerHTML = (AQ.msgs.length ? '' : `<div class="ask-empty">Ask about a term, a button, or what to do next. For example:<div class="ask-try">${ASK_TRY.map(q => `<button type="button" data-act="askxTry" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`)
    + AQ.msgs.map(m => `<div class="ask-m ${m.role}${m.local ? ' local' : ''}">${m.local ? '<div class="ask-tag">From the Terms and FAQ</div>' : ''}${esc(m.text).replace(/\n/g, '<br>')}</div>`).join('')
    + (AQ.busy ? '<div class="ask-m assistant ask-wait">Thinking…</div>' : '');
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
      const r = await fetch('/api/ask', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({question: q, page: askPage(), where: askWhere(), history})});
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
ACT.askxTry = t => askSend(t.dataset.v);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#askp.on') && !e.defaultPrevented) ACT.askxClose(); });
