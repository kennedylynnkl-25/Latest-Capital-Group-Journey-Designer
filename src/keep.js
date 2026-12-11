/* MAP Journey Designer · a tool CG can keep (patch 49).
   - Saved journeys: a Home tab listing every journey with its team, brief status, type, last edit and checks.
     Open, Make a copy, Archive (journeys a team made; restorable behind "Show archived") and a "What changed" note.
   - The Facilitator switch (this laptop only) and Workshop mode (synced; on by default until Dec 16).
     With workshop mode off, onsite wording (dates, timings, "tables", the Alpha driver) is hidden or reworded.
   - Clear all answers sits behind the Facilitator switch and asks the person to type CLEAR, with "Back up first".
   - Approving a brief asks who approved it and when. */
'use strict';

/* ---------- Facilitator switch and workshop mode ---------- */
const FAC_KEY = 'mapjd-facilitator';
const facOn = () => { try { return localStorage.getItem(FAC_KEY) === '1'; } catch (e) { return false; } };
ACT.facTog = () => { try { localStorage.setItem(FAC_KEY, facOn() ? '0' : '1'); } catch (e) {} rerender(); toast(facOn() ? 'Facilitator switch on, on this laptop only' : 'Facilitator switch off'); };
const WS_UNTIL = new Date(2026, 11, 16);   // Dec 16: after the onsite, the tool reads as CG's own
const wsOn = () => { const c = (S.cfg || {}).workshop; return c != null ? !!c : Date.now() < WS_UNTIL.getTime(); };
ACT.wsTog = () => { S.cfg = S.cfg || {}; S.cfg.workshop = !wsOn();
  record({screen:'What we decided', aud:'All', j:'All journeys', what:'Workshop mode', choice: wsOn() ? 'On' : 'Off', type:'Setting'}); rerender(); toast(wsOn() ? 'Workshop mode on' : 'Workshop mode off: onsite wording is hidden'); };
/* Wording that only makes sense in the room */
const WS = {
  teamLine: () => wsOn() ? 'Each table is one audience team, working its own journey.' : 'Each journey belongs to one audience team.',
  eyebrow: () => wsOn() ? 'Marketing Activation Program · On-site Dec 14–15' : 'Marketing Activation Program',
};
function facBar(){
  const f = facOn();
  return `<div class="fac-bar"><label class="fac-sw"><input type="checkbox" ${f ? 'checked' : ''} data-act-change="facTog"><span class="fac-tr"><i></i></span>Facilitator</label>
    ${f ? `<label class="fac-sw"><input type="checkbox" ${wsOn() ? 'checked' : ''} data-act-change="wsTog"><span class="fac-tr"><i></i></span>Workshop mode</label>` : ''}</div>`;
}

/* ---------- Clear all answers: type CLEAR ---------- */
MODALS.Clear = {
  w: 560,
  render(){
    const shared = typeof SYNC !== 'undefined' && SYNC.active();
    return `<div style="padding:26px 28px"><div class="h3" style="font-size:20px">Clear all answers?</div>
      <p class="sub" style="margin:8px 0 14px">${shared ? 'This clears every answer, brief and decision for every team in shared session ' + esc(SYNC.conf.room) + '.' : 'This clears every answer, brief and decision saved in this browser.'} Back up first if you might need them.</p>
      <label class="field"><span class="lbl">Type CLEAR to confirm</span><input class="in" id="clearIn" autocomplete="off" aria-label="Type CLEAR to confirm"></label>
      <div class="row" style="gap:8px;margin-top:16px;justify-content:flex-end"><button class="btn ghost" data-act="backup">Back up first</button><button class="btn ghost" data-act="closeModal">Cancel</button><button class="btn danger" id="clearGo" data-act="clearGo" disabled>Clear all answers</button></div></div>`;
  },
  after(){ const i = $('#clearIn'), b = $('#clearGo'); if (i) { i.focus(); i.addEventListener('input', () => { b.disabled = i.value.trim() !== 'CLEAR'; }); i.addEventListener('keydown', e => { if (e.key === 'Enter' && !b.disabled) ACT.clearGo(); }); } }
};
ACT.resetBlank = () => { if (!facOn()) { toast('Turn on the Facilitator switch on What we decided to clear answers'); return; } openModal('Clear'); };
ACT.clearGo = () => { const i = $('#clearIn'); if (!i || i.value.trim() !== 'CLEAR') return;
  const a = S.aud; const fresh = seedState(); Object.keys(S).forEach(k => delete S[k]); Object.assign(S, fresh); S.aud = a; closeModal(); save(); rerender(); toast('All answers cleared', {undo: true}); };

/* ---------- approving a brief ---------- */
MODALS.Approve = {
  w: 520,
  render(){ const jb = jbCur(); const d = S.apDraft = S.apDraft || {by: jb.apBy || '', at: jb.apAt || fileDate(new Date())};
    return `<div style="padding:26px 28px"><div class="h3" style="font-size:20px">Approve this brief</div><p class="sub" style="margin:6px 0 14px">Who approved it, and when? Both show on the brief and in the exports. You can change the status back later.</p>
      <label class="field"><span class="lbl">Approved by (team)</span><select class="sel" data-act-change="apF" data-f="by"><option value="">Pick a team…</option>${uniq(JB_ACCT.concat(TEAMS)).map(t => `<option ${d.by === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label class="field" style="margin-top:10px"><span class="lbl">Date</span><input class="in" type="date" data-act-change="apF" data-f="at" value="${esc(d.at)}"></label>
      <div class="row" style="gap:8px;margin-top:16px;justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Cancel</button><button class="btn" data-act="apSave" ${d.by && d.at ? '' : 'disabled'}>Approve</button></div></div>`; }
};
ACT.apF = t => { S.apDraft[t.dataset.f] = t.value; rerenderModal(); };
ACT.apSave = () => { const d = S.apDraft; if (!d || !d.by || !d.at) return; const jb = jbCur(); jb.status = 'Approved'; jb.apBy = d.by; jb.apAt = d.at; S.apDraft = null;
  record({screen:'Set it up', what: J(S.cur).name + ' · brief status', choice:'Approved by ' + d.by + ' on ' + d.at, type:'Brief saved'});
  closeModal(); jbRe(); rerender(); toast('Brief approved'); };
const jbApproval = jb => jb.status === 'Approved' && jb.apBy ? 'Approved by ' + jb.apBy + (jb.apAt ? ' on ' + jb.apAt : '') : (jb.status || 'Draft');

/* ---------- Saved journeys ---------- */
const jxEdited = jid => { const x = (S.jx || {})[jid]; const t = x && (x.rev || 0); return t ? new Date(t).toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}) : (x && x.saved) || 'Not edited yet'; };
function homeSaved(){
  const show = !!S.showArch; const all = [...Object.values(JOURNEYS), ...Object.values(S.custom || {})];
  const rows = all.filter(j => show || !j.archived);
  const nArch = all.filter(j => j.archived).length;
  return `<div class="hm-h2row"><h2>Saved journeys</h2><label class="hm-arch"><input type="checkbox" ${show ? 'checked' : ''} data-act-change="archTog"> Show archived${nArch ? ' (' + nArch + ')' : ''}</label></div>
    <div class="sv-wrap"><table class="tbl sv-tbl"><thead><tr><th>Journey</th><th>Accountable team</th><th>Brief</th><th>Type</th><th>Last edited</th><th>Checks</th><th style="width:22%">What changed</th><th></th></tr></thead><tbody>
      ${rows.map(j => { const x = jx(j.id); const jb = jbState(j.id); const ch = journeyChecks(x).length;
        return `<tr class="${j.archived ? 'sv-arch' : ''}"><td><b>${esc(jb.name || j.name)}</b>${j.archived ? ' <span class="badge">Archived</span>' : ''}${j.custom && j.copyOf ? `<div class="small muted">Copy of ${esc(j.copyOf)}</div>` : ''}</td>
          <td>${esc(jb.team || teamName(audOfJ(j.id)))}</td><td>${esc(jbApproval(jb))}</td><td>${esc(jb.type || '—')}</td><td>${esc(jxEdited(j.id))}</td>
          <td>${ch ? `<span class="sv-bad">${ch} to fix</span>` : '<span class="sv-ok">All pass</span>'}</td>
          <td><input class="in" style="font-size:13px;padding:5px 8px" placeholder="What changed" aria-label="What changed in ${esc(j.name)}" data-act-change="vNote" data-j="${j.id}" value="${esc(x.vnote || '')}"></td>
          <td class="sv-acts"><a class="lnk" href="#/journey/${j.id}" data-act="setAud" data-aud="${esc(audOfJ(j.id))}" data-to="journey/${j.id}">Open</a><button class="lnk" data-act="jCopy" data-j="${j.id}">Make a copy</button>${j.custom ? `<button class="lnk" data-act="jArch" data-j="${j.id}">${j.archived ? 'Restore' : 'Archive'}</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="hm-src">Every journey saved in this ${typeof SYNC !== 'undefined' && SYNC.active() ? 'shared session' : 'browser'}. The three examples can be copied but not archived.</div>`;
}
ACT.archTog = () => { S.showArch = !S.showArch; save(); rerender(); };
ACT.vNote = t => { const x = jx(t.dataset.j); x.vnote = t.value; x.rev = Date.now(); save(); };
ACT.jArch = t => { const c = (S.custom || {})[t.dataset.j]; if (!c) return; c.archived = !c.archived; if (c.archived && S.cur === c.id) S.cur = 'u2k';
  record({screen:'Home', j: c.name, what:'Journey ' + (c.archived ? 'archived' : 'restored'), choice: c.name, type:'Journey version'}); rerender(); toast(c.archived ? 'Archived. Show archived to restore it.' : 'Restored', {undo: true}); };
ACT.jCopy = t => {
  const src = t.dataset.j; const j = J(src); const id = 'c' + uid(); const jb0 = jbState(src);
  const def = Object.assign(clone(j), {id, custom:true, from: j.from || (JOURNEYS[src] ? src : null), name: 'Copy of ' + (jb0.name || j.name), team: audOfJ(src), badge:'Your own', copyOf: jb0.name || j.name, archived:false});
  S.custom = S.custom || {}; S.custom[id] = def;
  const x = clone(jx(src)); x.sel = null; x.rev = Date.now(); x.vnote = ''; if (x.jb) x.jb.name = def.name; S.jx[id] = x;
  scList(src).forEach((c, i) => scSet(id, 'c' + uid() + i, {q: c.q, lead: c.lead || '', leadO: c.leadO || '', who: c.who || '', sees: c.sees || '', rule: c.rule || '', st: c.st || '', o: i + 1, copied: 1}, true));
  record({screen:'Home', j: def.name, what:'Journey copied', choice:'From ' + (jb0.name || j.name), type:'Journey created'});
  save(); toast('Copy made: ' + def.name); rerender(); };
