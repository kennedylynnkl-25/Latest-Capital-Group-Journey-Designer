/* MAP Journey Designer · undo, redo and in-app confirmations (Dec 9 v2, patch 6).
   Undo: every save() made by a person's action (a click, a change, typing, a drop) keeps the state from before it,
   up to 50 steps. Only content is tracked: which page, section, tab or box is open is left as it is, so undo never
   just closes a panel. Typing in one field within a second counts as one change.
   ask(): a confirmation box drawn by the app. The browser's own confirm() is blocked in some viewers (hosted
   previews, some embedded browsers), which made Delete do nothing there. */
'use strict';

const UNDO = {past: [], future: [], last: null, user: null, t: 0, src: '', labels: [], flabels: []};
const UI_TOP = new Set(['indView', 'indHide', 'secs', 'homeTab', 'libTab', 'flSum', 'edMore', 'tlMore', 'hideWhy', 'jump', 'cur', 'aud']);
function undoContent(){
  const o = {}; Object.keys(S).forEach(k => { if (!UI_TOP.has(k)) o[k] = S[k]; });
  return JSON.stringify(o, (k, v) => k === 'sel' || k === 'sstep' || k === 'jbSec' || k === 'rev' ? undefined : v);   // rev: the shared-session edit stamp, not content
}
const UNDO_LBL = {jxDraft:'draft from the brief', jxDel:'delete step', jxDelK:'delete step', stDel:'delete stage', stDelK:'delete stage', jxAdd:'add step', stAdd:'add stage', dzAdd:'add decision', dzDel:'remove decision',
  jxMove:'move step', stMove:'move stage', drop:'move step', jxConfirm:'confirm roles', jxForum:'send to forum', ssSave:'save step', edCancel:'cancel', jxSave:'save journey',
  jxReset:'back to proposed', askYes:'', jxDec:'who decides', jxTog:'team change', jxPick:'step change', jxF:'step change', auSeg:'audience change', tlTog:'tailoring change', tlSel:'tailoring change',
  jbTog:'brief answer', twAgree:'agree with a role', twChalAdd:'challenge a role', twChalDel:'remove challenge', twUnmove:'undo a proposed move', twMove:'propose a move', twAct:'owner activity', twCom:'comment', twComDel:'remove comment', twSave:'save team roles', jbSt:'readiness status', jbBy:'answered by', jbChalAdd:'challenge', jbChalDel:'remove challenge', jbAi:'AI pre-fill', jbOtherAdd:'add option', jbType:'journey type', jbSize:'journey size', jbText:'brief answer', jbRow:'brief answer', jbH:'brief header', jbSave:'save section', indChalAdd:'challenge', indAgree:'agree', indChalDel:'remove challenge', indIdeaAdd:'idea', indIdeaDel:'remove idea'};
let undoAct = '';   // what the last change was, for Undo's message (a confirmed dialog names its own)
['click', 'change', 'input', 'drop'].forEach(type => window.addEventListener(type, e => {
  UNDO.user = type; const a = e.target && e.target.closest && e.target.closest('[data-act],[data-act-change]');
  undoAct = type === 'drop' ? 'drop' : a ? (a.dataset.act || a.dataset.actChange || '') : '';
  clearTimeout(UNDO.ut); UNDO.ut = setTimeout(() => { UNDO.user = null; }, 0);
}, true));
/* Journey edit stamps, for shared sessions (sync.js sends a journey only once it has a stamp). A journey whose
   content changed through a person's action gets rev = now. Journeys the app created by itself, or that arrived
   from another laptop, are only recorded, not stamped. */
const JXC = {};
const jxKey = x => JSON.stringify(x, (k, v) => k === 'sel' || k === 'sstep' || k === 'jbSec' || k === 'rev' ? undefined : v);
function jxCacheAll(){ Object.keys(JXC).forEach(j => { if (!(S.jx || {})[j]) delete JXC[j]; }); Object.entries(S.jx || {}).forEach(([j, x]) => { JXC[j] = jxKey(x); }); }
function jxStamp(){
  Object.entries(S.jx || {}).forEach(([j, x]) => { const k = jxKey(x); if (j in JXC && JXC[j] !== k) x.rev = Date.now(); JXC[j] = k; });
  Object.keys(JXC).forEach(j => { if (!(S.jx || {})[j]) delete JXC[j]; });
}
/* called by save() */
function undoTrack(){
  const c = undoContent();
  if (UNDO.last === null || UNDO.restoring) { UNDO.last = c; return; }
  if (c === UNDO.last) return;
  if (UNDO.user) jxStamp(); else jxCacheAll();
  const merge = UNDO.user === 'input' && UNDO.src === 'input' && Date.now() - UNDO.t < 1000;
  if (UNDO.user && !merge) {
    UNDO.past.push(UNDO.last); UNDO.labels.push(UNDO_LBL[undoAct] || (/ /.test(undoAct) ? undoAct : '') || (UNDO.user === 'input' ? 'typing' : 'last change'));
    if (UNDO.past.length > 50) { UNDO.past.shift(); UNDO.labels.shift(); }
    UNDO.future = []; UNDO.flabels = [];
  }
  if (UNDO.user) { UNDO.src = UNDO.user; UNDO.t = Date.now(); }
  UNDO.last = c; undoButtons();
  if (typeof updCancel === 'function') updCancel();
}
/* After a render: defaults the app fills in by itself (a journey's stages the first time it opens, and so on)
   become part of the starting point, so they never show up as a change to undo. */
function undoSync(){ if (UNDO.restoring || UNDO.last === null) return; const c = undoContent(); if (c !== UNDO.last) { UNDO.last = c; jxCacheAll(); } }
function undoRestore(c){
  const keep = {}; UI_TOP.forEach(k => { if (k in S) keep[k] = S[k]; });
  const open = {}; Object.entries(S.jx || {}).forEach(([j, x]) => { open[j] = {sel: x.sel, sstep: x.sstep, jbSec: x.jbSec, rev: x.rev}; });
  Object.keys(S).forEach(k => { delete S[k]; }); Object.assign(S, JSON.parse(c), keep);
  Object.entries(S.jx || {}).forEach(([j, x]) => { if (open[j]) { x.sel = open[j].sel; x.sstep = open[j].sstep; x.jbSec = open[j].jbSec; if (open[j].rev) x.rev = open[j].rev; } });
  jxStamp();   // an undo is a change people make: other laptops in a shared session get it too
  UNDO.restoring = true; save(); UNDO.restoring = false; UNDO.last = c;
  if (MODAL) rerenderModal(); rerender(); undoButtons();
}
ACT.undo = () => { if (!UNDO.past.length) { toast('Nothing to undo'); return; }
  const c = UNDO.past.pop(); const l = UNDO.labels.pop(); UNDO.future.push(UNDO.last); UNDO.flabels.push(l); undoRestore(c); toast('Undone: ' + l, {redo: true}); };
ACT.redo = () => { if (!UNDO.future.length) { toast('Nothing to redo'); return; }
  const c = UNDO.future.pop(); const l = UNDO.flabels.pop(); UNDO.past.push(UNDO.last); UNDO.labels.push(l); undoRestore(c); toast('Redone: ' + l); };
function undoButtons(){
  $$('[data-act="undo"].ub').forEach(b => { b.disabled = !UNDO.past.length; b.title = UNDO.past.length ? 'Undo ' + UNDO.labels[UNDO.labels.length - 1] + ' (Ctrl+Z / ⌘Z)' : 'Nothing to undo'; });
  $$('[data-act="redo"].ub').forEach(b => { b.disabled = !UNDO.future.length; b.title = UNDO.future.length ? 'Redo ' + UNDO.flabels[UNDO.flabels.length - 1] + ' (Ctrl+Shift+Z / ⌘⇧Z)' : 'Nothing to redo'; });
}
const undoBtns = () => `<span class="ubg"><button class="hbtn ub" data-act="undo" aria-label="Undo">${ic('undo')}Undo</button><button class="hbtn ub" data-act="redo" aria-label="Redo">${ic('redo')}</button></span>`;
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (!(e.metaKey || e.ctrlKey) || (k !== 'z' && k !== 'y')) return;
  const el = document.activeElement; if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;   // the field's own undo
  e.preventDefault(); UNDO.user = null;
  if (k === 'y' || e.shiftKey) ACT.redo(); else ACT.undo();
});
UNDO.last = undoContent(); jxCacheAll();

/* ---------- confirmations drawn by the app ---------- */
let ASK = null;
function ask(msg, yes, fn, opts){
  opts = opts || {}; closeAsk(); ASK = {fn, alt: opts.alt && opts.alt[1], label: opts.label || ''};
  const d = document.createElement('div'); d.id = 'ask'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="ask-bd" data-act="askNo"></div><div class="ask-box"><div class="ask-t">${esc(opts.title || 'Are you sure?')}</div><p>${esc(msg)}</p>
    <div class="ask-b"><button class="btn ghost" data-act="askNo">${esc(opts.no || 'Cancel')}</button>${opts.alt ? `<button class="btn ghost" data-act="askAlt">${esc(opts.alt[0])}</button>` : ''}<button class="btn ${opts.safe ? '' : 'danger'}" data-act="askYes">${esc(yes)}</button></div></div>`;
  document.body.appendChild(d); setTimeout(() => { const b = $('#ask [data-act="askYes"]'); if (b) b.focus(); }, 0);
}
function closeAsk(){ const d = $('#ask'); if (d) d.remove(); ASK = null; }
ACT.askNo = () => closeAsk();
ACT.askAlt = () => { const f = ASK && ASK.alt; if (ASK && ASK.label) undoAct = ASK.label; closeAsk(); if (f) f(); };
ACT.askYes = () => { const f = ASK && ASK.fn; if (ASK && ASK.label) undoAct = ASK.label; closeAsk(); if (f) f(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ASK) { e.stopImmediatePropagation(); closeAsk(); } }, true);

/* ---------- in-app links ---------- */
/* Links between the app's pages are written href="#/page". Some viewers (hosted previews) take over a click
   on such a link before the app sees it, so nothing happens. Each one is turned into an app link (data-go) as it
   appears: no href, so the viewer leaves it alone; still a link for keyboards and screen readers. */
function appLinks(root){
  const list = root.matches && root.matches('a[href^="#/"]') ? [root] : [];
  if (root.querySelectorAll) list.push(...root.querySelectorAll('a[href^="#/"]'));
  list.forEach(a => { a.dataset.go = a.getAttribute('href').slice(2); a.removeAttribute('href'); a.setAttribute('role', 'link'); if (!a.hasAttribute('tabindex')) a.tabIndex = 0; });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) appLinks(n); }))).observe(document.documentElement, {childList: true, subtree: true});
appLinks(document.documentElement);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('a[data-go][role="link"]')) { e.preventDefault(); e.target.click(); } });
