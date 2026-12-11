/* MAP Journey Designer · backup and restore, and a picture of the flow (Dec 9 v2, patch 8). */
'use strict';

/* ---------- backup and restore ---------- */
/* A backup is every answer saved on this laptop, as one .json file. Restoring one replaces the answers on this
   laptop (and, in a shared session, sends them to every table), after asking first. It can be undone. */
const BACKUP_KIND = 'MAP Journey Designer backup';
const fileDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');   // the laptop's own date
ACT.backup = () => {
  const d = new Date();
  download(`MAP Journey Designer backup ${fileDate(d)}.json`, JSON.stringify({kind: BACKUP_KIND, v: S.v, exported: d.toISOString(), state: S}, null, 1), 'application/json');
};
function restoreFrom(text){
  let d; try { d = JSON.parse(text); } catch (e) { d = null; }
  if (!d || d.kind !== BACKUP_KIND || !d.state || typeof d.state !== 'object') { toast('That file is not a Journey Designer backup. Choose the .json file that Back up saved.'); return; }
  if (d.state.v !== S.v) { toast('That backup is from a different version of the app, so it cannot be restored here.'); return; }
  const when = new Date(d.exported); const at = isNaN(when) ? 'an earlier session' : when.toLocaleString([], {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
  const shared = typeof SYNC !== 'undefined' && SYNC.active();
  ask(`This replaces every answer on this laptop with the backup from ${at}.${shared ? ' This laptop is in a shared session, so the restored answers go to every table.' : ''} You can undo this.`, 'Restore backup', () => {
    const keep = {aud: S.aud, cur: S.cur};
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, migrateObj(d.state));
    if (!S.cur) Object.assign(S, keep);
    save(); rerender(); toast('Backup restored', {undo: true});
  }, {title: 'Restore from backup?', label: 'restore backup'});
}
ACT.restore = () => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.style.display = 'none';
  i.addEventListener('change', () => { const f = i.files && i.files[0]; i.remove(); if (!f) return;
    const r = new FileReader(); r.onload = () => restoreFrom(String(r.result || '')); r.onerror = () => toast('The file could not be read. Try again.'); r.readAsText(f); });
  document.body.appendChild(i); i.click();
};

/* ---------- a picture of the flow ---------- */
/* Drawn from the journey's data as an SVG, then turned into a PNG. Plain fonts, so the picture looks the same on any
   computer. */
const PF = 'Arial, Helvetica, sans-serif';
let pfCtx = null;
function pfWrap(text, size, weight, width, max){
  pfCtx = pfCtx || document.createElement('canvas').getContext('2d');
  pfCtx.font = `${weight} ${size}px ${PF}`;
  const words = String(text == null ? '' : text).split(/\s+/).filter(Boolean); const lines = []; let cur = '';
  words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (pfCtx.measureText(t).width > width && cur) { lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur);
  if (max && lines.length > max) { const keep = lines.slice(0, max); keep[max - 1] = keep[max - 1].replace(/\s*\S*$/, '') + '…'; return keep; }
  return lines;
}
const pfText = (x, y, lines, size, weight, fill, anchor, lh) => lines.map((l, i) => `<text x="${x}" y="${y + i * (lh || size * 1.3)}" font-family="${PF}" font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(l)}</text>`).join('');
function flowSvg(jid){
  const j = J(jid), x = jx(jid), m = jSum(jid); const kp = (JOURNEYS[j.from || j.id] || {}).kpis || [];
  const CW = 250, GAP = 34, PAD = 40, n = x.stages.length;
  const W = PAD * 2 + n * CW + (n - 1) * GAP; const inner = W - PAD * 2;
  let out = ''; let y = PAD;
  // title
  out += pfText(PAD, y + 22, [tc(j.name)], 26, 700, '#0B2E59'); y += 34;
  out += pfText(PAD, y + 14, [[teamName(audOfJ(jid)), 'Always on', x.saved ? 'Saved ' + x.saved : 'Not saved yet'].join('  ·  ')], 13, 400, '#5B6472'); y += 30;
  // starts when
  const st = pfWrap('Starts when: ' + (m.start || 'not set'), 13, 400, inner - 28);
  out += `<rect x="${PAD}" y="${y}" width="${inner}" height="${st.length * 17 + 18}" rx="8" fill="#E3F2EA"/>` + pfText(PAD + 14, y + 22, st, 13, 400, '#1D4D3F', '', 17);
  y += st.length * 17 + 18 + 18;
  const top = y; let bottom = y;
  x.stages.forEach((g, i) => {
    const cx = PAD + i * (CW + GAP); let cy = top;
    const hd = pfWrap((i + 1) + ' ' + tc(g.t), 14, 700, CW - 20, 2);
    const hh = hd.length * 18 + 16;
    out += `<rect x="${cx}" y="${cy}" width="${CW}" height="${hh}" rx="6" fill="${g.c}"/>` + pfText(cx + CW / 2, cy + 23, hd, 14, 700, '#FFFFFF', 'middle', 18);
    cy += hh + 6;
    const kpi = g.kpi != null ? g.kpi : (g.id <= 5 ? kp[g.id] || '' : '');
    if (kpi) { const kl = pfWrap(kpi, 11.5, 400, CW - 20, 3); out += `<rect x="${cx}" y="${cy}" width="${CW}" height="${kl.length * 15 + 12}" rx="6" fill="#F4F6F9"/>` + pfText(cx + CW / 2, cy + 18, kl, 11.5, 400, '#5B6472', 'middle', 15); cy += kl.length * 15 + 12; }
    cy += 14;
    if (i) out += `<text x="${cx - GAP / 2}" y="${cy + 30}" font-family="${PF}" font-size="16" fill="#5B6472" text-anchor="middle">→</text>`;
    const steps = x.steps.filter(s => s.st === g.id);
    steps.forEach((s, k) => {
      if (k) { out += `<line x1="${cx + CW / 2}" y1="${cy}" x2="${cx + CW / 2}" y2="${cy + 16}" stroke="#5B6472" stroke-width="2"/><path d="M${cx + CW / 2 - 5} ${cy + 12} L${cx + CW / 2} ${cy + 18} L${cx + CW / 2 + 5} ${cy + 12}" fill="#5B6472"/>`; cy += 20; }
      const meta = [s.kind ? (hasTA(s) || s.kind === 'review' ? stepNum(x, s) + '  ' : '') + NODE_KINDS[s.kind].l : stepNum(x, s), s.ty && JTYPES[s.ty] ? JTYPES[s.ty].n : '', s.status !== 'proposed' ? ST_LBL[s.status][0] : ''].filter(Boolean).join('  ');
      const tl = pfWrap(s.t || 'New step', 14, 700, CW - 24, 3);
      const line = s.kind ? nodeLine(x, s) : s.ph === 'setup' ? s.work : (s.person && s.person !== 'No visible step' ? s.person : s.work);
      const pl = line ? pfWrap(line, 11.5, 400, CW - 24, s.kind ? 6 : 3) : [];
      const dl = s.kind ? [] : pfWrap('Decides: ' + (s.dec === DECIDES_OPEN ? 'Open' : s.dec || 'No one yet'), 11.5, 600, CW - 24, 2);
      const h = 12 + 14 + tl.length * 18 + (pl.length ? pl.length * 15 + 4 : 0) + dl.length * 15 + 10;
      out += `<rect x="${cx}" y="${cy}" width="${CW}" height="${h}" rx="8" fill="#FFFFFF" stroke="${s.status === 'confirmed' ? '#1D6B4F' : '#C9D1DC'}" stroke-width="${s.status === 'confirmed' ? 2 : 1}"/>`;
      let ty = cy + 20; out += pfText(cx + 12, ty, [meta], 11, 600, '#5B6472'); ty += 18;
      out += pfText(cx + 12, ty, tl, 14, 700, '#0B2E59', '', 18); ty += tl.length * 18;
      if (pl.length) { out += pfText(cx + 12, ty, pl, 11.5, 400, '#4B5563', '', 15); ty += pl.length * 15 + 4; }
      out += pfText(cx + 12, ty, dl, 11.5, 600, s.dec === DECIDES_OPEN ? '#7A4F00' : '#0B2E59', '', 15);
      cy += h;
      const b = branchOf(s);
      if (b) {
        out += `<line x1="${cx + CW / 2}" y1="${cy}" x2="${cx + CW / 2}" y2="${cy + 14}" stroke="#5B6472" stroke-width="2"/>`; cy += 14;
        const q = pfWrap(b.q || 'Decision', 12, 700, 130, 3); const dh = Math.max(76, q.length * 15 + 40);
        out += `<path d="M${cx + CW / 2} ${cy} L${cx + CW - 20} ${cy + dh / 2} L${cx + CW / 2} ${cy + dh} L${cx + 20} ${cy + dh / 2} Z" fill="#DCEBFA" stroke="#0A63B0" stroke-width="1"/>`;
        out += pfText(cx + CW / 2, cy + dh / 2 - (q.length - 1) * 7.5 + 4, q, 12, 700, '#0B2E59', 'middle', 15); cy += dh + 4;
        if (b.yes) { const yl = pfWrap('Yes → ' + b.yes, 11.5, 600, CW - 16, 2); out += pfText(cx + CW / 2, cy + 13, yl, 11.5, 600, '#1D6B4F', 'middle', 15); cy += yl.length * 15 + 4; }
        if (b.no) { const nl = pfWrap('No → ' + b.no, 11.5, 600, CW - 16, 2); out += pfText(cx + CW / 2, cy + 13, nl, 11.5, 600, '#7A3FA0', 'middle', 15); cy += nl.length * 15 + 4; }
      }
    });
    if (!steps.length) { out += `<rect x="${cx}" y="${cy}" width="${CW}" height="44" rx="8" fill="none" stroke="#C9D1DC" stroke-dasharray="4 4"/>` + pfText(cx + CW / 2, cy + 27, ['No steps yet'], 12, 400, '#8A94A6', 'middle'); cy += 44; }
    bottom = Math.max(bottom, cy);
  });
  y = bottom + 24;
  const exN = x.steps.filter(s => s.kind === 'exit').map(s => s.where);
  const lv = pfWrap(exN.length ? 'Always on: ' + (x.loop != null ? x.loop : ((aoSpec(jid) || {}).loop || '')) + '   Exits: ' + exN.join('; ') : 'Leaves when: ' + ((m.exits || '').split('\n').filter(Boolean).join('; ') || 'not set'), 13, 400, inner - 28);
  out += `<rect x="${PAD}" y="${y}" width="${inner}" height="${lv.length * 17 + 18}" rx="8" fill="#FBEFF3"/>` + pfText(PAD + 14, y + 22, lv, 13, 400, '#6D1F5F', '', 17);
  y += lv.length * 17 + 18 + 22;
  out += pfText(PAD, y + 12, ['MAP Journey Designer  ·  ' + now() + '  ·  Illustrative, proposed owners. Not yet validated.'], 11.5, 400, '#8A94A6');
  const H = y + 12 + PAD;
  return {w: W, h: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#FFFFFF"/>${out}</svg>`};
}
function svgToPng(p, scale){
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(p.w * scale); c.height = Math.round(p.h * scale);
      const g = c.getContext('2d'); g.scale(scale, scale); g.drawImage(img, 0, 0); c.toBlob(b => b ? res(b) : rej(new Error('no picture')), 'image/png'); };
    img.onerror = () => rej(new Error('no picture'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p.svg);
  });
}
ACT.flowPng = t => {
  const j = J(S.cur); const p = flowSvg(j.id);
  setBusy(t, true);
  svgToPng(p, 2).then(b => download(j.name + ' flow.png', b, 'image/png'), () => toast('The picture could not be made in this browser. Try Chrome or Edge.')).finally(() => setBusy(t, false));
};
function setBusy(b, on){ if (!b || !b.tagName || b.tagName !== 'BUTTON') return; b.disabled = on; }
