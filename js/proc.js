'use strict';
/* 地上の手順書の画面。印はこの端末のブラウザに残す */
(() => {
  const D = PROC, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const KEY = 'mcdu320-proc', CH = { 2: 'DATA', 3: 'INIT A', 4: 'F-PLN 出発', 5: 'F-PLN 航空路', 6: 'F-PLN 到着', 7: '切れ目を直す', 8: 'SEC F-PLN', 9: 'RAD NAV', 10: 'INIT B', 11: 'PERF 離陸' };
  const TICK = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9.5l3.6 3.6L14.5 5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let done = new Set(), part = 'dep';
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); done = new Set(s.done || []); if (s.part) part = s.part; } catch (e) { }
  const h = /^#(dep|arr)$/.exec(location.hash); if (h) part = h[1];
  const LAB = (l, s) => `<span class="lg">${l}</span><span class="sm">${s}</span>`;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ part, done: [...done] })); } catch (e) { } };

  /* 各段階の印の id */
  const ids = ph => [...ph.items.map((_, i) => `${ph.id}-${i}`), ...(ph.ck ? D.CL[ph.ck].map((_, i) => `${ph.id}-k${i}`) : [])];
  const partIds = p => p.phases.flatMap(ids);
  const cnt = list => list.filter(id => done.has(id)).length;

  /* ---- 組み立て ---- */
  const row = (id, k, v, extra, note) => `<label><input type="checkbox" data-id="${id}"${done.has(id) ? ' checked' : ''}><span class="bx">${TICK}</span><span><span class="r1"><span class="k">${esc(k)}</span><span class="ld"></span><span class="v">${esc(v)}</span></span><span class="r2">${extra}${esc(note || '')}</span></span></label>`;
  const item = (ph, it, i) => {
    const [k, v, n, w, f = ''] = it, id = `${ph.id}-${i}`, ch = /^c(\d+)$/.exec(f), cls = f === 'w' ? ' w' : f === 'opt' ? ' opt' : '';
    const extra = `<span class="wc">${esc(D.WHERE[w])}</span>` + (f === 'w' ? '<span class="tg">待つ</span>' : f === 'opt' ? '<span class="tg">必要なとき</span>' : '');
    return `<li class="it${cls}${done.has(id) ? ' on' : ''}">${row(id, k, v, extra, n)}${ch ? `<a class="ch" href="index.html#c${ch[1]}">MCDU教室 ${ch[1]}章「${esc(CH[ch[1]])}」で練習する</a>` : ''}</li>`;
  };
  const ckCard = ph => `<div class="ckc"><h3>${esc(ph.ck)}<small>flyPadのChecklistsで読む。答えはこの飛行の値。</small></h3><ol>` +
    D.CL[ph.ck].map(([k, v, n, au], i) => { const id = `${ph.id}-k${i}`; return `<li class="${done.has(id) ? 'on' : ''}">${row(id, k, v, au ? '<span class="au">自動で印</span>' : '', n)}</li>`; }).join('') + '</ol></div>';
  const phase = (ph, i) => `<section class="ph" id="${ph.id}" data-ph="${ph.id}"><header><span class="no">${ph.id.toUpperCase()}</span><h2>${esc(ph.t)}</h2><p class="wh">${esc(ph.where)}</p><span class="c"></span></header>` +
    (ph.pre ? `<p class="pre">${esc(ph.pre)}</p>` : '') + (ph.note ? `<p class="note">${esc(ph.note)}</p>` : '') +
    `<ol class="its">${ph.items.map((it, j) => item(ph, it, j)).join('')}</ol>${ph.ck ? ckCard(ph) : ''}</section>`;

  $('#doc').innerHTML = D.PARTS.map(p => `<div class="part" id="p-${p.id}" data-title="${esc(p.name)}（${esc(p.span)}）"><p class="lead2">${esc(p.lead)}</p>` +
    (p.prev ? `<div class="begin"><p>${esc(p.prev.t)} <a href="${p.prev.href}">${esc(p.prev.a)}</a></p></div>` : '') +
    p.phases.map(phase).join('') + `<div class="end"><p>${esc(p.next.t)}</p><a href="${p.next.href}">${esc(p.next.a)}</a></div></div>`).join('');
  $('#parts').innerHTML = D.PARTS.map(p => `<button data-p="${p.id}"><b>${esc(p.name)}</b><small>${esc(p.span)}</small><span class="c"></span></button>`).join('');

  /* ---- 表示の更新 ---- */
  function render() {
    const P = D.PARTS.find(p => p.id === part);
    $$('.part').forEach(el => el.classList.toggle('cur', el.id === 'p-' + part));
    $$('#parts button').forEach(b => { const p = D.PARTS.find(q => q.id === b.dataset.p), L = partIds(p); b.setAttribute('aria-pressed', b.dataset.p === part); b.querySelector('.c').textContent = `${cnt(L)} / ${L.length}`; });
    const L = partIds(P), n = cnt(L);
    $('#pc').innerHTML = `<span class="pn">${esc(P.name)}：</span>${n} / ${L.length}`; $('#pm').style.width = (n / L.length * 100) + '%';
    $('#toc').innerHTML = `<p class="lead">${esc(P.span)}</p><ol>` + P.phases.map(ph => { const I = ids(ph), c = cnt(I); return `<li><a href="#${ph.id}" class="${c === I.length ? 'done' : ''}"><span class="n">${ph.id.toUpperCase()}</span><span class="t">${esc(ph.t)}</span><span class="c">${c === I.length ? '✓' : c + '/' + I.length}</span></a></li>`; }).join('') + '</ol>';
    P.phases.forEach(ph => { const I = ids(ph), c = cnt(I), el = document.getElementById(ph.id); el.classList.toggle('done', c === I.length); el.querySelector('.c').textContent = `${c} / ${I.length}`; });
    save();
  }

  /* ---- 操作 ---- */
  $('#doc').addEventListener('change', e => {
    const t = e.target; if (!t.dataset.id) return;
    t.checked ? done.add(t.dataset.id) : done.delete(t.dataset.id);
    t.closest('li').classList.toggle('on', t.checked);
    render();
  });
  $('#parts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; part = b.dataset.p; history.replaceState(null, '', '#' + part); render(); window.scrollTo({ top: 0 }); });
  addEventListener('hashchange', () => { const m = /^#(dep|arr)$/.exec(location.hash); if (m) { part = m[1]; render(); window.scrollTo({ top: 0 }); } });
  $('#next').addEventListener('click', () => {
    const box = $$(`#p-${part} input[data-id]`).find(x => !x.checked);
    if (!box) { $('#next').innerHTML = LAB('全部済みました', '済み'); setTimeout(() => { $('#next').innerHTML = LAB('次の未チェックへ', '次へ'); }, 2000); return; }
    box.closest('li').scrollIntoView({ block: 'center' }); box.focus({ preventScroll: true });
  });
  $('#print').addEventListener('click', () => window.print());
  /* 2回押すと消える（うっかり押しても消えない） */
  let armT = 0;
  $('#reset').addEventListener('click', () => {
    const b = $('#reset');
    if (!b.classList.contains('warn')) { b.classList.add('warn'); b.innerHTML = LAB('もう一度押すと消えます', 'もう一度'); clearTimeout(armT); armT = setTimeout(() => { b.classList.remove('warn'); b.innerHTML = LAB('印を全部消す', '消す'); }, 3500); return; }
    clearTimeout(armT); done.clear(); $$('#doc input[data-id]').forEach(x => { x.checked = false; x.closest('li').classList.remove('on'); });
    b.classList.remove('warn'); b.innerHTML = LAB('印を全部消す', '消す'); render();
  });
  /* 画面を消さない（使えるブラウザだけ） */
  if ('wakeLock' in navigator) {
    let lock = null; const w = $('#wake'); w.hidden = false;
    const take = async () => { try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; if (document.visibilityState === 'visible') w.setAttribute('aria-pressed', 'false'); }); w.setAttribute('aria-pressed', 'true'); } catch (e) { w.setAttribute('aria-pressed', 'false'); } };
    w.addEventListener('click', async () => { if (lock) { try { await lock.release(); } catch (e) { } lock = null; w.setAttribute('aria-pressed', 'false'); } else take(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && w.getAttribute('aria-pressed') === 'true' && !lock) take(); });
  }
  render();
  if (h) window.scrollTo({ top: 0 });
})();
