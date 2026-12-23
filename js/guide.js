'use strict';
{
  const G = GUIDE, P = PANELS, $ = q => document.querySelector(q);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const narrow = matchMedia('(max-width:699px)');
  let mode = 'auto', steps = [], cur = 0, panelSel = '', hlSel = null, clSel = -1, ctlSel = '', full = false;
  try { const v = JSON.parse(localStorage.getItem('mcdu320-guide') || '{}'); if (v.mode === 'man') mode = 'man'; cur = +v.cur || 0; } catch (e) { /* 覚えられない環境では最初から */ }
  const save = () => { try { localStorage.setItem('mcdu320-guide', JSON.stringify({ mode, cur })); } catch (e) { /* 保存できなくても動く */ } };
  const st = () => steps[cur], sc = () => G.SC[st().sc];
  const ofScene = i => steps.filter(s => s.sc === i);
  const panelOf = id => P.CAT[id] && P.CAT[id][0];
  const hl = () => hlSel || st().hl || [];
  const curPanel = () => panelSel || st().p || (hl().map(panelOf).find(Boolean)) || 'main';
  function rebuild(keep) {
    const was = keep && steps[cur]; steps = G.build(mode);
    if (was) { const j = steps.findIndex(s => s.sc === was.sc && s.i >= was.i); cur = j < 0 ? steps.findIndex(s => s.sc === was.sc) : j; }
    cur = Math.max(0, Math.min(cur, steps.length - 1));
  }

  /* ---- 上の部分 ---- */
  function drawChips() {
    $('#chs').innerHTML = G.SC.map((s, i) => `<button data-s="${i}" aria-pressed="${i === st().sc}"><b>${i}</b>${esc(s.name)}</button>`).join('');
    const b = $('#chs [aria-pressed=true]'); if (b && b.scrollIntoView && narrow.matches) b.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  /* 飛行の流れ（縮尺は正確ではない） */
  const PTS = [[0, 44], [90, 44], [180, 44], [270, 37], [360, 27], [450, 10], [540, 10], [630, 25], [720, 38], [810, 44], [900, 44]];
  function drawProf() {
    const s = st(), list = ofScene(s.sc), k = list.indexOf(s), f = (k + .5) / list.length, i = s.sc;
    const [x0, y0] = PTS[i], [x1, y1] = PTS[i + 1], x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    let h = G.SC.map((c, j) => `<g class="seg${j === i ? ' cur' : ''}" data-s="${j}"><rect x="${j * 90}" y="0" width="90" height="60" rx="6"/></g>`).join('');
    h += `<path d="M${PTS.map(p => p.join(' ')).join('L')}" fill="none" stroke="#9fd3f5" stroke-width="2.5" stroke-linejoin="round"/><line x1="0" y1="46" x2="900" y2="46" stroke="#ffffff40"/>`;
    h += `<text x="4" y="58">関西 06R</text><text x="896" y="58" text-anchor="end">新千歳 19L</text><text x="495" y="24" text-anchor="middle">FL350</text><text x="450" y="58" text-anchor="middle" opacity=".7">図は縮尺どおりではありません</text>`;
    /* 横から見た旅客機（右が機首）。上昇・降下の傾きに合わせて回す */
    h += `<g transform="translate(${x} ${y - 5}) rotate(${ang}) scale(1.15)" fill="#ffb02e" stroke="#1c1503" stroke-width=".8" stroke-linejoin="round">` +
      `<path d="M-13.5 -2.2L-16.5 -10.5H-13.2L-7.5 -2.4Z"/><path d="M-15.5 -0.6L-19 0.6H-12Z"/>` +
      `<path d="M-15 -2.6Q-11 -2.4 -8 -2.4H10Q14 -2.4 15.6 0.2Q14.6 2.4 11 2.4H-8.5Q-12.5 2.4 -15 -2.6Z"/>` +
      `<path d="M-2.5 1.6L-7.5 5.6H-4.6L3.5 1.6Z"/><path d="M1.2 2.4H6.6Q8.4 2.4 8.4 4.1Q8.4 5.8 6.6 5.8H1.2Q0.2 5.8 0.2 4.1Q0.2 2.4 1.2 2.4Z"/>` +
      `<path d="M11.4 -1.4H13.6L14.4 -0.2H11.4Z" fill="#1c1503" stroke="none"/></g>`;
    $('#prof').innerHTML = h;
  }
  function drawStrip() {
    const s = st(), c = sc(), list = ofScene(s.sc), k = list.indexOf(s) + 1, landMode = s.sc >= 7 && s.sc <= 8;
    const link = s.link ? ' <a class="go2" href="index.html#c12">MCDU教室の12章を開く</a>' : '';
    $('#strip').innerHTML = `<div><p class="no">場面 ${s.sc}「${esc(c.name)}」　手順 ${k}／${list.length}</p><span class="when">いつ：${esc(s.t)}</span><h2>${esc(s.a)}</h2><p class="d">${esc(s.d)}${link}</p></div>` +
      `<p class="y">${esc(s.y || '')}</p>` +
      (landMode ? `<div class="lw"><span>着陸のしかた</span><div class="land" role="group" aria-label="着陸のしかた"><button data-l="auto" aria-pressed="${mode === 'auto'}">自動着陸</button><button data-l="man" aria-pressed="${mode === 'man'}">手で着陸</button></div></div>` : '') + `<div class="ctl"><button data-a="prev"${cur ? '' : ' disabled'}>前の手順</button><button class="go" data-a="next"${cur < steps.length - 1 ? '' : ' disabled'}>${cur < steps.length - 1 ? '次の手順' : 'おわり'}</button></div>`;
    $('#mini').innerHTML = `<div>手順 ${k}／${list.length}<b>${esc(s.a)}</b></div><button data-a="prev"${cur ? '' : ' disabled'} aria-label="前の手順">前へ</button><button class="go" data-a="next"${cur < steps.length - 1 ? '' : ' disabled'}>次へ</button>`;
  }

  /* ---- FMA とメモ ---- */
  const LAB = ['推力', '縦の動き', '横の動き', '進入の能力', '自動の装置'];
  function drawFma() {
    const x = st().st, F = x.fma || [];
    let h = '<div><div class="fma' + (st().fmaHl ? ' hot' : '') + '" aria-label="FMA（飛行モードの表示）">';
    F.forEach((c, i) => { if (c === '=') return; const wide = i === 1 && F[2] === '='; h += `<div${wide ? ' class="wide"' : ''}>${(c || '').split('|').filter(Boolean).map(l => { const [k, t] = l.split(/:(.*)/s); return `<span class="${k}">${esc(t)}</span>`; }).join('')}</div>`; });
    h += `</div><div class="fl">${LAB.map(l => `<span>${l}</span>`).join('')}</div></div>`;
    h += `<div class="ro">速度 <b>${x.ias ? Math.round(x.ias) + ' kt' : '0'}</b><br>高度 <b>${x.altn >= 14000 && x.baro === 'STD' ? 'FL' + Math.round(x.altn / 100) : x.altn + ' ft'}</b><br>推力 <b>${esc(P.say('thr', x.thr))}</b></div>`;
    const m = G.memo(x.memo);
    if (m) h += `<div class="memo" aria-label="ECAMのメモ"><span class="h">${m.head}</span>${m.rows.map(r => `<span class="${r.ok ? 'ok' : 'no'}">${esc(r.a + ' ' + r.b)}</span>`).join('')}</div>`;
    $('#fmab').innerHTML = h;
  }

  /* ---- パネルの図 ---- */
  function drawPanel() {
    const p = curPanel(), x = st().st, H = hl(), clName = sc().cl && st().ck ? (G.CL[sc().cl].name.split('（')[0]) : '';
    $('#ptabs').innerHTML = Object.entries(P.PN).map(([k, n]) => `<button data-p="${k}" aria-pressed="${k === p}" class="${H.some(id => panelOf(id) === k) ? 'dot' : ''}">${n}</button>`).join('');
    const svg = $('#pv'), [w, h] = P.VB[p], whole = [0, 0, w, h], fit = narrow.matches ? P.frame(p, H) : P.band(p, H), vb = full ? whole : fit;
    svg.setAttribute('viewBox', vb.join(' '));
    svg.setAttribute('aria-label', P.PN[p] + 'の図' + (H.length ? '。光っている部品：' + H.filter(id => panelOf(id) === p).map(id => P.CAT[id][2]).join('、') : ''));
    svg.innerHTML = P.draw(p, x, H, { set: hlSel ? null : st().dset, cl: clName, vb });
    if (ctlSel) svg.querySelector(`[data-c="${ctlSel}"]`)?.classList.add('sel');
    const zb = $('#zoom');
    zb.hidden = fit.join() === whole.join(); zb.textContent = full ? '光っている所を拡大' : 'パネル全体を見る';
    $('#map').innerHTML = P.map(p, H);
  }
  function drawInfo() {
    let h;
    if (ctlSel && P.CAT[ctlSel]) {
      const [p, en, ja, d, k] = P.CAT[ctlSel], v = k ? st().st[k] : '';
      h = `<h4>${esc(ja)} <span class="en">${esc(en)}</span></h4><p class="en">${esc(P.PN[p])}${v ? `<span class="st">いま：${esc(P.say(k, v))}</span>` : ''}</p><p>${esc(d)}</p>`;
    } else {
      const H = hl().filter(id => P.CAT[id]);
      const D = hlSel ? {} : st().dset || {}, to = id => { const k = P.CAT[id][4]; return k && D[k] !== undefined ? ' → ' + P.say(k, D[k]) : ''; };
      h = H.length ? `<h4>${hlSel ? 'チェックリストの項目を見る場所' : 'この手順で使う部品'}</h4><div class="chips">${H.map(id => `<button data-c="${id}">${esc(P.CAT[id][2])}（${esc(P.PN[P.CAT[id][0]])}）<b>${esc(to(id))}</b></button>`).join('')}</div><p class="en" style="margin-top:8px">図の部品を押すと、名前と働きが出ます。</p>`
        : '<h4>操縦席の5つの場所</h4><p>頭上パネル（照明・空調・APU）、グレアシールド（自動操縦のFCUと表示の切りかえ）、計器盤（PFD・ND・ECAM・脚・自動ブレーキ）、ペデスタル（推力レバー・フラップ・無線・TCAS）、操縦桿のまわり（サイドスティック・ペダル・flyPad）。上のボタンか、右の地図で切りかえられます。</p>';
    }
    $('#info').innerHTML = h;
  }

  /* ---- 手順の一覧とチェックリスト ---- */
  function drawList() {
    const s = st(), list = ofScene(s.sc), c = sc();
    $('#list').innerHTML = `<h3>場面 ${s.sc}「${esc(c.name)}」の手順</h3><p class="w">${esc(c.where)}。${esc(c.goal)}。</p><ol class="steps">` +
      list.map((x, k) => `<li><button data-g="${steps.indexOf(x)}"${x === s ? ' aria-current="step"' : ''}><span class="n">${k + 1}</span><span class="t">${esc(x.t)}</span><span class="a">${esc(x.a)}</span></button></li>`).join('') + '</ol>';
  }
  function drawCk() {
    const c = sc(), el = $('#ck');
    if (!c.cl) { el.hidden = true; return; }
    el.hidden = false; const L = G.CL[c.cl];
    el.classList.toggle('now', !!st().ck);
    el.innerHTML = `<h3>チェックリスト：${esc(L.name)}${L.done ? '<span class="done">済ませてある</span>' : ''}</h3><p class="w">${esc(L.when)}${L.none ? '' : '。flyPadのChecklistsで開く'}</p>${L.note ? `<p class="note">${esc(L.note)}</p>` : ''}` +
      `<table><tbody>${L.items.map((it, i) => `<tr class="row${i === clSel ? ' sel' : ''}" data-k="${i}" tabindex="0" role="button" aria-label="${esc(it[0] + ' ' + it[1])}。見る場所を図で光らせる"><td><span class="i">${esc(it[0])}</span><br><span class="m">${esc(it[2])}</span></td><td class="r">${esc(it[1])}</td></tr>`).join('')}</tbody></table>` +
      '<p class="note" style="margin:8px 0 0">項目を押すと、見る場所が図で光ります。</p>';
  }

  function render() { drawChips(); drawProf(); drawStrip(); drawFma(); drawPanel(); drawInfo(); drawList(); drawCk(); save(); }
  function go(i) { if (i < 0 || i >= steps.length) return; cur = i; panelSel = ''; hlSel = null; clSel = -1; ctlSel = ''; full = false; render(); }

  /* ---- 下の一覧 ---- */
  function drawAll() {
    $('#allnote').textContent = `いま表示しているのは「${mode === 'auto' ? '自動着陸' : '手で着陸'}」の手順です（場面7・8の着陸のしかたで切りかえ）。印刷して、シミュレーターの横に置いて使えます。`;
    $('#all').innerHTML = G.SC.map((c, i) => `<h3>${i}　${esc(c.name)}（${esc(c.where)}）</h3><table><thead><tr><th>いつ</th><th>すること</th><th>場所</th></tr></thead><tbody>` +
      ofScene(i).map(s => `<tr><td>${esc(s.t)}</td><td><b>${esc(s.a)}</b><br>${esc(s.d)}</td><td>${[...new Set((s.hl || []).filter(id => P.CAT[id]).map(id => P.PN[P.CAT[id][0]] + '：' + P.CAT[id][1].replace(/\s+/g, ' ')))].join('<br>') || '—'}</td></tr>`).join('') +
      (c.cl && !G.CL[c.cl].none ? `<tr><td>チェックリスト</td><td><b>${esc(G.CL[c.cl].name)}</b><br>${G.CL[c.cl].items.map(it => esc(it[0] + ' … ' + it[1])).join('<br>')}</td><td>flyPad</td></tr>` : '') + '</tbody></table>').join('');
    $('#flow').innerHTML = Object.entries(G.CL).map(([k, L]) => { const i = G.SC.findIndex(c => c.cl === k); return `<tr><td>${esc(L.name)}</td><td>${esc(L.when)}${L.done ? '（このガイドの前）' : ''}</td><td><a href="#" data-s="${i}">場面 ${i}「${esc(G.SC[i].name)}」</a></td></tr>`; }).join('');
  }

  /* ---- 操作 ---- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button,[data-s],[data-p],[data-c],[data-k],a'); if (!t) return;
    const d = t.dataset;
    if (d.a === 'next') go(cur + 1);
    else if (d.a === 'prev') go(cur - 1);
    else if (d.l) { if (d.l !== mode) { mode = d.l; rebuild(true); drawAll(); render(); } }
    else if (d.g) go(+d.g);
    else if (d.s !== undefined) { e.preventDefault(); go(steps.findIndex(s => s.sc === +d.s)); if (t.tagName === 'A') scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (d.p) { panelSel = d.p; ctlSel = ''; full = false; drawPanel(); drawInfo(); }
    else if (d.k !== undefined) { const it = G.CL[sc().cl].items[+d.k]; clSel = +d.k; hlSel = it[3]; panelSel = panelOf(it[3][0]); ctlSel = ''; full = false; drawPanel(); drawInfo(); drawCk(); }
    else if (d.c) { ctlSel = d.c; if (t.tagName === 'BUTTON') { panelSel = panelOf(d.c); } drawPanel(); drawInfo(); }
    else if (t.id === 'zoom') { full = !full; drawPanel(); }
    else if (t.id === 'print') print();
  });
  $('#ck').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.k !== undefined) { e.preventDefault(); e.target.click(); } });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  narrow.addEventListener('change', () => drawPanel());
  rebuild(false); drawAll(); render();
}
