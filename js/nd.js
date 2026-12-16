'use strict';
/* 航法画面（PLAN表示：北が上）。縮尺を選ぶと、実機と同じくMCDUの上から2行目の地点が中心になる */
const ND = (() => {
  const { W, dist } = NAV, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const V = 400, R = 168, MAIN = ['GUJYO', 'KROBE', 'BASIN', 'BENNY', 'AKITA', 'MRE', 'OHMAR', 'SIRAO', 'NAVER', 'KAORY', 'KURIS', 'KCC', 'MAIKO', 'SHTLE'];
  let range = 0, aid = true, last = [34.43, 135.23];
  const centre = () => {
    const p = FMS.plan(); if (!p) return last;
    const rows = FMS.planRows(), want = FMS.S.page === 'FPLN' ? FMS.S.off + 1 : FMS.S.page === 'LATREV' ? rows.findIndex(x => x.i === FMS.S.rev) : FMS.S.ph ? 1 : 0;
    for (const i of [want, want - 1, want + 1]) { const x = rows[i]; if (x && x.l && W[x.l.id]) return last = W[x.l.id]; }
    return last;
  };
  const lines = p => { const o = []; let c = []; p.legs.forEach(l => { if (FMS.isD(l)) { if (c.length) o.push(c); c = []; } else if (W[l.id]) c.push(l); }); if (c.length) o.push(c); return o; };

  const PLANE = '<path d="M-13 0c0-2 3-3 6-3h12c5 0 8 2 10 3c-2 1-5 3-10 3h-12c-3 0-6-1-6-3z"/><path d="M4 0l-8-12h-4l5 12l-5 12h4zM-10 0l-4-6h-3l2 6l-2 6h3z"/>';
  function draw(svg, ev) {
    const ph = FMS.S.ph, A0 = FMS.S.act, fly = ph && A0; let ac = null, nx = null;
    if (fly) { const a = W[A0.legs[ph.at].id]; nx = A0.legs.find((l, i) => i > ph.at && !FMS.isD(l)); const b = W[nx.id]; ac = W['*AC'] = [a[0] + (b[0] - a[0]) * ph.f, a[1] + (b[1] - a[1]) * ph.f]; }
    const rest = p => fly ? { legs: [{ k: 'ac', id: '*AC' }, ...p.legs.slice(ph.at + 1)] } : p;
    const all = !range, c = all ? [38.72, 138.45] : centre(), k = all ? 384 / 620 : R / range, cs = Math.cos(c[0] * Math.PI / 180);
    const P = q => [V / 2 + (q[1] - c[1]) * cs * 60 * k, V / 2 - (q[0] - c[0]) * 60 * k];
    const f = n => n.toFixed(1), path = a => a.map((q, i) => (i ? 'L' : 'M') + P(q).map(f).join(' ')).join('');
    let h = '<rect width="400" height="400" fill="#05070a"/>';
    if (aid) {
      h += '<path d="' + COAST.map(r => { const a = []; for (let i = 0; i < r.length; i += 2) a.push([r[i + 1], r[i]]); return path(a) + 'Z'; }).join('') + '" fill="#141d26" stroke="#4d6377" stroke-width="1"/>';
      if (all) h += '<g fill="#7e93a6" font-size="13" font-family="inherit"><text x="112" y="150">日本海</text><text x="300" y="300">太平洋</text></g>';
    }
    if (!all) h += `<g fill="none" stroke="#e8edf2" stroke-width="1"><circle cx="200" cy="200" r="${R}"/><circle cx="200" cy="200" r="${R / 2}" stroke-dasharray="6 6"/></g><g fill="#e8edf2" font-size="13" text-anchor="middle"><text x="200" y="27">N</text><text x="200" y="392">S</text><text x="387" y="205">E</text><text x="13" y="205">W</text></g><g fill="#4fd8ff" font-size="12"><text x="${200 + R / 2 + 3}" y="197">${range / 2}</text></g>`;
    const act = FMS.S.act, tmp = FMS.S.tmp, box = [], lab = [];
    const hit = b => box.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const label = (l, col, force) => {
      const [x, y] = P(W[l.id]); if (x < -10 || x > 410 || y < -10 || y > 410) return;
      const t = l.id, w = t.length * 8.4 + 2, apt = l.k === 'apt', al = !all && range <= 80 && l.alt, dn = al ? 16 : 3;
      const spots = [[x + 9, y + 5, x + 9], [x - 9 - w, y + 5, x - 9 - w], [x - w / 2, y - 10], [x - w / 2, y + 21], [x + 8, y - 8], [x + 8, y + 18]];
      let s = spots.find(q => q[0] > 2 && q[0] + w < 398 && !hit([q[0], q[1] - 12, q[0] + w, q[1] + dn])); if (!s) { if (!force) return; s = spots[0]; }
      box.push([s[0], s[1] - 12, s[0] + w, s[1] + dn]);
      lab.push(`<text x="${f(s[0])}" y="${f(s[1])}" fill="${apt ? '#fff' : col}">${esc(t)}</text>`);
      if (al) lab.push(`<text x="${f(s[0])}" y="${f(s[1] + 13)}" fill="#ff7bff" font-size="11">${esc(l.alt)}</text>`);
    };
    const plan = (p, col, dash, anim, quiet) => {
      const L = lines(p);
      L.forEach(a => { if (a.length > 1) h += `<path class="${anim ? 'grow' : ''}" ${anim ? 'pathLength="1"' : ''} d="${path(a.map(l => W[l.id]))}" fill="none" stroke="${col}" stroke-width="2.2" ${dash ? 'stroke-dasharray="7 5"' : ''} stroke-linejoin="round"/>`; });
      p.legs.forEach(l => { if (FMS.isD(l) || !W[l.id] || l.k === 'ac') return; const [x, y] = P(W[l.id]); if (x < -9 || x > 409 || y < -9 || y > 409) return; h += l.k === 'apt' ? `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="none" stroke="#fff" stroke-width="2"/><path d="M${f(x - 8)} ${f(y)}h16M${f(x)} ${f(y - 8)}v16" stroke="#fff" stroke-width="1.5"/>` : `<path d="M${f(x)} ${f(y - 5)}l4 5l-4 5l-4 -5z" fill="#05070a" stroke="${col}" stroke-width="1.6"/>`; });
      if (quiet) return;
      if (aid) p.legs.forEach((l, i) => { const a = p.legs[i - 1], b = p.legs[i + 1]; if (!FMS.isD(l) || !a || !b || !W[a.id] || !W[b.id]) return; const u = P(W[a.id]), v = P(W[b.id]), m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; h += `<path d="M${u.map(f).join(' ')}L${v.map(f).join(' ')}" stroke="#ffb02e" stroke-width="1.2" stroke-dasharray="2 6" fill="none"/>`; if (m[0] > 20 && m[0] < 340 && m[1] > 20 && m[1] < 390 && !hit([m[0] + 8, m[1] - 12, m[0] + 60, m[1] + 4])) { h += `<text x="${f(m[0] + 8)}" y="${f(m[1])}" fill="#ffb02e" font-size="13">切れ目</text>`; box.push([m[0] + 8, m[1] - 12, m[0] + 60, m[1] + 4]); } });
      const s = p.legs.filter(l => !FMS.isD(l) && W[l.id] && l.k !== 'ac'), key = l => l.k === 'apt' ? 0 : ['GUJYO', 'SIRAO', 'NAVER', 'KAORY'].includes(l.id) ? 1 : 2;
      s.filter(l => !all || l.k === 'apt' || MAIN.includes(l.id)).sort((a, b) => key(a) - key(b)).forEach(l => label(l, nx && l.id === nx.id && col === '#2fe36b' ? '#fff' : col, false));
    };
    const sec = FMS.S.sec, ctx = !!FMS.S.ctx;
    if (sec) plan(sec, '#f2f5f7', false, false, true);
    if (fly) h += `<path d="${path([...act.legs.slice(0, ph.at + 1).filter(l => !FMS.isD(l) && W[l.id]).map(l => W[l.id]), ac])}" fill="none" stroke="#4a5f70" stroke-width="2"/>`;
    if (act) plan(rest(act), '#2fe36b', false, ev === 'insert' || ev === 'disc', !!tmp || ctx); if (sec && ctx) plan(sec, '#f2f5f7', false, false, false); if (tmp) plan(rest(tmp), '#ffe94a', true, false, false);
    if (fly) { const [x, y] = P(ac), [u, v] = P(W[nx.id]); h += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(Math.atan2(v - y, u - x) * 180 / Math.PI)})" fill="#ffe94a" stroke="#05070a" stroke-width=".8">${PLANE}</g>`; }
    h += `<g font-size="13">${lab.join('')}</g>`;
    h += `<g font-size="13"><text x="10" y="20" fill="#e8edf2">PLAN</text><text x="390" y="20" text-anchor="end" fill="#4fd8ff">${all ? '全体' : range + ' NM'}</text></g>`;
    if (!act) h += '<text x="200" y="205" text-anchor="middle" fill="#e8edf2" font-size="14">経路はまだ入っていません</text>';
    svg.innerHTML = h; svg.setAttribute('aria-label', '航法画面。入力した経路が線で表示される');
  }
  return { draw, get range() { return range; }, set range(v) { range = v; }, get aid() { return aid; }, set aid(v) { aid = v; } };
})();
