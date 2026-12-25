'use strict';
{
  const F = FMS, L = LESSON, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const rich = s => esc(s).replace(/\{([^}]+)\}/g, '<button class="term" data-term="$1">$1</button>').replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');
  const COL = { w: '#f2f5f7', b: '#4fd8ff', g: '#2fe36b', a: '#ffa02e', m: '#ff7bff', y: '#ffe94a' };
  let mode = 'demo', ci = 0, si = 0, snaps = [], timer = 0, playing = false, speed = 1, sheet = 'A', say = '', result = null, bright = 1, whyOpen = innerWidth >= 700, scope = 'all', vSel = '', vAuto = '', flown = false, pSel = 0, pAuto = 0;
  const wide = matchMedia('(min-width:1100px)');
  let done = {}; try { done = JSON.parse(localStorage.getItem('mcdu320-done') || '{}') || {}; } catch (e) { done = {}; }
  /* 章の終わりで、続けて次の章へ進む（cont・はじめの設定）か、章ごとに止まる（stop）か */
  let flow = 'cont'; try { if (localStorage.getItem('mcdu320-flow') === 'stop') flow = 'stop'; } catch (e) { /* 覚えられないときは連続のまま */ }
  let auto = 0, pend = false, resume = false;
  const save = () => { try { localStorage.setItem('mcdu320-done', JSON.stringify(done)); } catch (e) { /* 保存できない環境では覚えないだけ */ } };
  const ch = () => L.CH[ci], step = () => ch().steps[si], X = () => NAV.SHEET[mode === 'self' ? sheet : 'A'];
  /* 右の図と計画書のページは、いまの作業に合わせて自動で変わる。手で選んだらそれを優先 */
  const VN = { nd: '航法画面', fuel: '重さと燃料', to: '離陸の図', app: '進入の図' };
  const autoV = () => mode === 'self' ? (['INITB', 'FUELP'].includes(F.S.page) ? 'fuel' : F.S.page === 'PERF' ? 'to' : F.S.page === 'PAPP' ? 'app' : 'nd') : (!over() && step().nd) ? 'nd' : ch().view || 'nd';
  const autoP = () => mode === 'self' ? (F.S.ph ? 3 : F.S.ctx || ['SECI', 'RADNAV', 'INITB', 'PERF'].includes(F.S.page) ? 2 : 1) : ch().pg || 1;
  const view = () => { const a = autoV(); if (a !== vAuto || flown !== !!F.S.ph) { vAuto = a; vSel = ''; flown = !!F.S.ph; } return vSel || a; };
  const pageNo = () => { const a = autoP(); if (a !== pAuto) { pAuto = a; pSel = 0; } return pSel || a; };
  const over = () => mode !== 'self' && si >= ch().steps.length;

  /* ---- キーを並べる ---- */
  const key = (k, t, c = '', label = '') => `<button class="k ${c}" data-k="${esc(k)}"${label ? ` aria-label="${label}"` : ''}>${t}</button>`;
  const row = i => (6 + (i * 2 + .5) * 24) / 350 * 100;
  for (const s of ['L', 'R']) $('#lk' + s).innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<button class="k" style="--t:${row(i).toFixed(2)}" data-k="${s}${i}" aria-label="行選択キー ${i}${s}">–</button>`).join('');
  $('#pk').innerHTML = [['DIR', 'DIR'], ['PROG', 'PROG'], ['PERF', 'PERF'], ['INIT', 'INIT'], ['DATA', 'DATA'], ['', ''], ['BRT', 'BRT'], ['FPLN', 'F-PLN'], ['RADNAV', 'RAD<br>NAV'], ['FUEL', 'FUEL<br>PRED'], ['SEC', 'SEC<br>F-PLN'], ['ATC', 'ATC<br>COMM'], ['MENU', 'MCDU<br>MENU'], ['DIM', 'DIM']].map(([k, t]) => k ? key(k, t, /BRT|DIM/.test(k) ? 'br' : '', k === 'BRT' ? '画面を明るく' : k === 'DIM' ? '画面を暗く' : '') : '<span></span>').join('');
  $('#kl').innerHTML = key('AIRPORT', 'AIR<br>PORT', 'w3') + '<span class="w3" style="grid-column:span 3"></span>' + key('LEFT', '←', 'w3 arw', '左のページ') + key('UP', '↑', 'w3 arw', '上へ送る') + key('RIGHT', '→', 'w3 arw', '右のページ') + key('DOWN', '↓', 'w3 arw', '下へ送る') + '123456789'.split('').map(n => key(n, n, 'n')).join('') + key('.', '.', 'n', '小数点') + key('0', '0', 'n') + key('SIGN', '+/-', 'n', 'プラスとマイナス');
  $('#kr').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => key(c, c)).join('') + key('/', '/', '', 'スラッシュ') + key('SP', 'SP', 's', '空白') + key('OVFY', 'OVFY', 's') + key('CLR', 'CLR', 's', 'クリア');
  $('#kl').querySelectorAll('.n').forEach(b => { if (b.dataset.k === 'SIGN') b.style.fontSize = '3.8cqw'; });
  $('#rng').innerHTML = [0, 320, 160, 80, 40, 20, 10].map(r => `<button data-r="${r}">${r || '全体'}</button>`).join('');
  $('#tl').innerHTML = Object.entries(L.TERM).map(([k, [e, d]]) => `<div><dt>${esc(k)}<span lang="en">${esc(e)}</span></dt><dd>${esc(d)}${L.SRC[k] ? ` <a href="${L.SRC[k]}">原典</a>` : ''}</dd></div>`).join('');

  /* ---- 描く ---- */
  function drawScreen() {
    const q = F.screen(); let h = '';
    q.rows.forEach((rw, y) => rw.forEach(([c, s, col, sm]) => {
      const Y = 6 + y * 24 + 18, fs = sm ? 16 : 21; let xs = '', t = '';
      [...s].forEach((g, i) => { const x = 8 + (c + i) * 17; if (g === '□') h += `<rect x="${x + 1.5}" y="${Y - 15}" width="13" height="16" fill="none" stroke="${COL[col]}" stroke-width="1.6"/>`; else if (g !== ' ') { xs += x + 8.5 + ' '; t += g; } });
      if (t) h += `<text y="${Y}" x="${xs.trim()}" text-anchor="middle" font-size="${fs}" fill="${COL[col]}">${esc(t)}</text>`;
    }));
    const el = $('#scr'); el.innerHTML = h; el.style.opacity = bright;
    const sp = q.rows[13].map(x => x[1]).join(''); const now = q.rows[0].map(x => x[1]).join(' ') + '。' + (sp ? '入力中 ' + sp : ''); if ($('#srs').textContent !== now) $('#srs').textContent = now;
  }
  function drawPlan() {
    const x = X(), ok = {}, e = F.expected(x), u = F.fuel(e, x), m = F.fuel(F.S.act), pn = pageNo(), A = F.S.act; F.grade(x, true).forEach(g => ok[g.id] = g.ok);
    const tot = Math.round(F.total(e)); ok.ls = !!A && A.rwy === x.rwy && !F.S.nav.ls; ok.trip = !!m && m.trip === u.trip && F.hm(m.tripT) === F.hm(u.tripT); ok.extra = !!m && m.extra === u.extra;
    const g = NAV.APP[x.app], la = F.S.ph ? F.land() : null; if (F.S.ph) { F.gradeArr(x).forEach(q => { if (q.id !== 'app') ok[q.id] = q.ok; }); ok.atis = A.app === x.app; ok.ls2 = A.app === x.app && !F.S.nav.ls; ok.efob = !!m && m.efob === u.efob; }
    const hw = (() => { const [d, v] = x.wind.split('/'); return v * Math.cos((d - NAV.RWY.RJCC[g.rwy][1]) * Math.PI / 180); })(), vt = Math.round((x.conf === 'CONF3' ? 142 : 137) * Math.sqrt(u.lw / 66)) + Math.round(Math.max(5, Math.min(15, hw / 3))); ok.vapp = !!la && la.vapp === vt && !!F.S.ap.wind; ok.dist = !!F.S.act && !F.discs(F.S.act) && Math.round(F.total(F.S.act)) === tot;
    const st = !over() && mode !== 'self' ? step().ref : '', rw = (id, n, v, sub) => `<div class="${st === id ? 'now' : ''}"><dt>${n}</dt><dd>${v}${sub ? `<small>${sub}</small>` : ''}</dd><i>${mode !== 'self' && ok[id] ? '✓' : ''}</i></div>`;
    $('#plan').innerHTML = `<h2>飛行計画書<span>${x.flt}</span></h2><div class="pgs" role="group" aria-label="計画書のページ"><button data-p="1" aria-pressed="${pn === 1}">1 経路</button><button data-p="2" aria-pressed="${pn === 2}">2 離陸</button><button data-p="3" aria-pressed="${pn === 3}">3 到着</button></div><dl>` + (pn === 1 ? rw('date', '日付', '<span style="white-space:nowrap">2026-03-02</span>') +
      '<h3>INITで入れるもの</h3>' + rw('fromto', '出発／目的地', x.from + '/' + x.to, '関西国際 → 新千歳') + rw('altn', '代替空港', x.altn, NAV.APT[x.altn]) + rw('flt', '便名', x.flt) + rw('ci', 'コスト<br>インデックス', x.ci) + rw('fl', '巡航高度', 'FL' + x.fl) +
      '<h3>F-PLNで入れるもの</h3>' + rw('rwy', '離陸滑走路', x.rwy) + rw('sid', '出発経路', x.sid, '転移 ' + x.trn) + rw('air', '航空路', x.air.map(a => a[0] + ' → ' + a[1]).join('<br>')) + rw('app', '進入方式', x.app, x.via ? 'VIA ' + x.via : '') + rw('star', '到着経路', x.star) + rw('dist', '総距離', tot + ' NM')
        : pn === 3 ? '<h3>新千歳の天気（ATIS）</h3>' + rw('atis', '使用滑走路', g.rwy, x.app) + rw('wind', '風', x.wind, '風向／ノット') + rw('temp', '気温', x.temp, '℃') + rw('qnh', 'QNH', x.qnh, 'hPa') +
        '<h3>見くらべる値</h3>' + rw('ls2', 'ILS（自動）', g.loc, 'CRS ' + NAV.RWY.RJCC[g.rwy][1] + '°') + rw('efob', '着陸時の燃料', u.efob.toFixed(1), 'EFOB、トン') +
        '<h3>PERFの進入ページで入れるもの</h3>' + rw('baro', '決心高度', x.baro, 'フィート（BARO）') + rw('conf', 'フラップ', x.conf) + rw('vapp', 'VAPP', vt, '見くらべる値')
        : '<h3>SEC F-PLNで入れるもの</h3>' + rw('sec', '予備の滑走路', x.sec, '出発経路は ' + x.sid + '、' + x.trn) +
        '<h3>RAD NAVで確かめるもの</h3>' + rw('ls', 'ILS（自動）', NAV.LS[x.rwy].join('/')) + rw('vor2', 'VOR2', x.vor2) +
        '<h3>INIT Bで入れるもの</h3>' + rw('zfw', 'ZFW/CG', x.zfw + '/' + x.cg, 'トン／％') + rw('block', 'BLOCK', x.block, 'トン') + rw('trip', 'TRIP/TIME', u.trip.toFixed(1) + '/' + F.hm(u.tripT), '見くらべる値') + rw('extra', 'EXTRA', u.extra.toFixed(1), '見くらべる値') +
        '<h3>PERFで入れるもの</h3>' + rw('v', 'V1・VR・V2', [x.v1, x.vr, x.v2].join('・')) + rw('flap', 'FLAPS/THS', x.flap + '/' + x.ths) + rw('flex', 'FLEX', x.flex, '外気温 ' + x.oat + '℃')) +
      '</dl><p class="foot">便名と数値は練習用の架空のものです。</p>';
  }
  function drawStrip() {
    const el = $('#strip'); let h = '';
    if (mode === 'self') {
      h = `<div><p class="no">計画書 ${sheet}　押したキー ${F.S.keys}回</p><h2>計画書だけを見て、${scope === 'all' ? '出発前の設定を全部入れる' : scope === 'arr' ? '到着前の設定を入れる' : '経路まで入れる'}</h2><p class="d">${scope === 'arr' ? 'いまは巡航中。計画書の3ページ目を見て、PERFの進入ページを入れよう。' : scope === 'all' ? 'INIT A、F-PLN、SEC F-PLN、RAD NAV、INIT B、PERFの順に進めよう。' : 'INIT AとF-PLNを入れ、切れ目がなくなったら採点しよう。'}</p></div><div class="ctl"><select id="scp" aria-label="練習の範囲"><option value="all">範囲：出発前を全部</option><option value="route">範囲：経路まで</option><option value="arr">範囲：到着前</option></select><button data-a="reset">最初から</button><button class="go" data-a="grade">採点する</button></div>`;
    } else if (over() && pend) {
      h = `<div><p class="no">${esc(ch().name)}</p><h2>この章はここまで</h2><p class="d">${mode === 'guide' ? 'できるようになったこと：' + esc(ch().goal) + '<br>' : ''}<span class="nx">まもなく次の章「${esc(L.CH[ci + 1].name)}」へ進みます。</span></p></div><div class="ctl"><button data-a="hold">ここで止まる</button><button class="go" data-a="nextch">次の章へ</button></div>`;
    } else if (over()) {
      const last = ci === L.CH.length - 1;
      h = `<div><p class="no">${esc(ch().name)}</p><h2>この章はここまで</h2><p class="d">${mode === 'demo' ? '今度は自分の手で入れてみよう。' : last ? '出発から到着までの設定が、全部終わりました。次は、計画書だけを見て全部入れる自力チャレンジへ。' : 'できるようになったこと：' + esc(ch().goal)}</p></div><div class="ctl"><button data-a="reset">もう一度</button>${mode === 'demo' ? '<button class="go" data-a="toguide">ガイドつきで練習</button>' : ''}${last ? (mode === 'guide' ? '<button class="go" data-a="toself">自力チャレンジへ</button>' : '') : `<button class="${mode === 'guide' ? 'go' : ''}" data-a="nextch">次の章へ</button>`}</div>`;
    } else {
      const s = step();
      h = `<div><p class="no">${esc(ch().name)}　${si + 1}／${ch().steps.length}</p><h2>${esc(s.t)}</h2><p class="d">${rich(s.d)}</p></div><div class="ctl">` +
        (mode === 'demo' ? `<button data-a="back">前の手順</button><button class="go" data-a="play">${playing ? '止める' : '再生する'}</button><button data-a="one">1手進む</button><select id="spd" aria-label="再生の速さ"><option value="1.8">ゆっくり</option><option value="1">ふつう</option><option value="0.5">速い</option></select>`
          : `<button data-a="back">前の手順</button><button data-a="reset">章の最初から</button>${s.ack ? `<button class="go" data-a="ack">${s.ack}</button>` : ''}`) +
        `</div><details${whyOpen || wide.matches ? ' open' : ''}><summary>なぜ？</summary><p>${rich(s.y)}</p></details>`;
    }
    const m = F.S.msg && L.MSG[F.S.msg] ? F.S.msg + '：' + L.MSG[F.S.msg] : '', txt = say || F.S.note || m;
    h += `<p class="say" role="status">${txt ? rich(txt) : ''}</p>`;
    if (result) h += drawResult();
    el.innerHTML = h; el.classList.toggle('end', over()); drawMini(txt);
    const d = el.querySelector('details'); if (d) d.addEventListener('toggle', () => { if (!wide.matches) whyOpen = d.open; });
    const sc = $('#scp'); if (sc) { sc.value = scope; sc.addEventListener('change', () => { const was = scope; scope = sc.value; result = null; if (was === 'arr' || scope === 'arr') setMode('self'); else render(true); }); }
    const sp = $('#spd'); if (sp) { sp.value = String(speed); sp.addEventListener('change', () => { speed = +sp.value; }); }
  }
  function drawMini(txt) {
    const b = (a, t) => `<button class="go" data-a="${a}">${t}</button>`, s = over() ? null : mode === 'self' ? {} : step();
    const bt = mode === 'self' ? b('grade', '採点する') : !s ? (pend ? b('nextch', '次の章へ') : mode === 'demo' ? b('toguide', '自分で練習') : ci < L.CH.length - 1 ? b('nextch', '次の章へ') : b('toself', '自力へ')) : mode === 'demo' ? b('play', playing ? '止める' : '再生する') : s.ack ? b('ack', s.ack) : '';
    const m = $('#mini'); m.classList.toggle('bad', !!txt);
    m.innerHTML = `<span>${txt ? rich(txt) : mode === 'self' ? '計画書を見て入力しよう' : !s ? (pend ? `まもなく次の章「${esc(L.CH[ci + 1].name)}」へ` : 'この章はここまで') : rich(s.d)}</span>${bt}`;
  }
  function drawResult() {
    const n = result.filter(g => g.ok).length, all = n === result.length;
    return `<div class="res"><h2>${all ? (scope === 'all' ? '全問正解。このまま出発できる計画です' : scope === 'arr' ? '全問正解。降下を始める準備ができました' : '全問正解。経路がつながりました') : `${result.length}項目のうち${n}項目が正解`}</h2>${all ? `<p>押したキーは${F.S.keys}回。別の計画書にも挑戦してみよう。</p>` : '<p>×の項目を直して、もう一度採点できます。</p>'}<ul>${result.map(g => `<li class="${g.ok ? 'o' : 'x'}"><b aria-label="${g.ok ? '正解' : '不正解'}">${g.ok ? '○' : '×'}</b><span>${g.name}<br><code>${esc(g.got)}</code>${g.ok ? '' : `<br>計画書は <code>${esc(g.want)}</code><br>直す場所：${g.where}`}</span></li>`).join('')}</ul></div>`;
  }
  function drawChs() {
    $('#chs').innerHTML = mode === 'self' ? ['A', 'B', 'C'].map(k => `<button data-s="${k}" aria-pressed="${k === sheet}" class="${done[(scope === 'route' ? 'self' : scope) + k] ? 'ok' : ''}">計画書 ${k}　${NAV.SHEET[k].flt}</button>`).join('')
      : L.CH.map((c, i) => `<button data-c="${i}" aria-pressed="${i === ci}" class="${done[c.id] ? 'ok' : ''}">${esc(c.name)}</button>`).join('');
    const on = $('#chs [aria-pressed=true]'), b = $('#chs'); if (on) b.scrollLeft = Math.max(0, on.offsetLeft - b.offsetLeft - 40);
  }
  const want = () => mode === 'self' || over() || !step().n ? null : step().n();
  function drawNext() {
    $$('.k.next').forEach(b => b.classList.remove('next')); if (mode === 'self') return;
    const k = want(); if (k) { const b = document.querySelector(`.k[data-k="${CSS.escape(k)}"]`); if (b) b.classList.add('next'); }
  }
  function drawTabs() {
    const nd = mode !== 'self' && !over() && step().nd;
    $('.tabs [data-t=nd]').textContent = VN[view()];
    $$('.tabs button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.t === document.body.dataset.tab); b.classList.toggle('dot', (b.dataset.t === 'nd' && !!nd && document.body.dataset.tab !== 'nd') || (b.dataset.t === 'mcdu' && !!want() && document.body.dataset.tab !== 'mcdu')); });
  }
  function render(chs) {
    document.body.dataset.mode = mode; $$('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); $$('.flow button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === flow));
    drawScreen(); if (chs) drawChs(); drawStrip(); drawPlan(); const v = view(); if (v === 'nd') ND.draw($('#nd'), F.S.ev); else AID.draw($('#nd'), v); $('#ndw').dataset.v = v; const set = ['nd', 'fuel', F.S.ph ? 'app' : 'to'], vw = $('#vw'); if (vw.dataset.s !== set.join()) { vw.dataset.s = set.join(); vw.innerHTML = set.map(k => `<button data-v="${k}">${VN[k]}</button>`).join(''); } $$('#vw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); drawNext(); drawTabs();
    $$('#rng button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === ND.range));
  }

  /* ---- 進める ---- */
  function settle() {
    let g = 0;
    while (!over() && step().n && step().n() === null && g++ < 30) { si++; snaps[si] = F.copy(F.S); }
    if (over() && mode === 'guide' && !done[ch().id]) { done[ch().id] = 1; save(); drawChs(); }
    if (over() && goOn() && !pend && !playing) startAuto(false);
  }
  /* 連続のとき、章の終わりで少し待ってから次の章へ。見本の再生中なら、次の章も続けて再生する */
  const goOn = () => flow === 'cont' && mode !== 'self' && ci < L.CH.length - 1;
  function cancelAuto() { clearTimeout(auto); pend = false; }
  function startAuto(play) { clearTimeout(auto); pend = true; resume = play; auto = setTimeout(next, play ? 2600 * speed : 3200); }
  function next() { const r = pend && resume; setCh(ci + 1); if (r) { playing = true; render(); tick(); } }
  function setCh(i) { stop(); ci = i; si = 0; say = ''; result = null; vAuto = ''; pAuto = 0; F.load(L.start(i)); snaps = [F.copy(F.S)]; settle(); render(true); }
  function setMode(m) { stop(); mode = m; say = ''; result = null; if (m === 'self') { F.load(scope === 'arr' ? F.cruise(NAV.SHEET[sheet]) : F.fresh()); render(true); } else setCh(ci); }
  function flash(k) { const b = document.querySelector(`.k[data-k="${CSS.escape(k)}"]`); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 160); } }
  function ack() { si++; snaps[si] = F.copy(F.S); say = ''; settle(); render(); }
  function back() { stop(); if (over()) si = ch().steps.length; si = Math.max(0, si - 1); F.load(snaps[si] || L.start(ci)); F.S.ev = ''; say = ''; render(); }
  function hit(k) {
    if (k === 'BRT' || k === 'DIM') { bright = Math.max(.35, Math.min(1, bright + (k === 'BRT' ? .15 : -.15))); return drawScreen(); }
    say = '';
    if (mode === 'self') { flash(k); F.press(k); if (F.S.ev !== '') result = null; return render(); }
    if (mode === 'demo') { say = playing ? '見本の再生を止めました。自分で押すときは、上の「ガイドつき練習」を選びましょう。' : '見本は「再生する」か「1手進む」で進みます。自分で押すときは「ガイドつき練習」へ。'; stop(); return render(); }
    if (over()) { say = 'この章は終わっています。次の章へ進みましょう。'; return render(); }
    const w = want(), look = ['UP', 'DOWN', 'AIRPORT'].includes(k) && F.S.page === 'FPLN';
    if (k === 'CLRALL') k = step().all ? 'CLRALL' : 'CLR';
    if (k === w || (k === 'CLRALL' && w === 'CLR') || (step().ack && look)) { flash(k); F.press(k); const was = si; settle(); if (si !== was) say = ''; return render(); }
    say = step().ack ? `見くらべ終わったら「${step().ack}」を押しましょう。` : `次に押すのは [${L.keyName(w)}] です。`;
    const m = $('#mcdu'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); render();
  }

  /* ---- 見本の再生 ---- */
  function stop() { playing = false; clearTimeout(timer); cancelAuto(); }
  function one() { if (over()) return false; const s = step(); say = ''; if (s.ack) { ack(); return true; } const k = s.n(); if (!k) { settle(); render(); return true; } flash(k); F.press(k); settle(); render(); return true; }
  function wait() {
    const s = step(), k = s.n && s.n(), fresh = JSON.stringify(snaps[si]) === JSON.stringify(F.S);
    if (s.ack) return 1800 + (s.d.length + s.y.length) * 45;
    return fresh ? 1500 + s.d.length * 60 : k === 'UP' ? 280 : k && k.length === 1 ? 420 : 950;
  }
  function finish() { if (goOn()) { playing = false; clearTimeout(timer); startAuto(true); } else stop(); render(); }
  function tick() { clearTimeout(timer); if (!playing) return; if (over()) return finish(); timer = setTimeout(() => { one(); if (over()) finish(); else tick(); }, wait() * speed); }

  /* ---- 操作 ---- */
  let hold = 0, rep = 0, held = false;
  $('#mcdu').addEventListener('pointerdown', e => {
    const b = e.target.closest('.k'); held = false; clearTimeout(hold); clearInterval(rep); if (!b) return; const k = b.dataset.k;
    if (k === 'CLR') hold = setTimeout(() => { held = true; hit('CLRALL'); }, 600);
    if (k === 'UP' || k === 'DOWN') hold = setTimeout(() => { held = true; rep = setInterval(() => { if (mode === 'guide' && !step()?.ack && want() !== k) return clearInterval(rep); hit(k); }, 110); }, 380);
  });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { clearTimeout(hold); clearInterval(rep); });
  $('#mcdu').addEventListener('contextmenu', e => e.preventDefault());
  $('#mcdu').addEventListener('click', e => { const b = e.target.closest('.k'); if (!b) return; if (held) { held = false; return; } hit(b.dataset.k); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-term],[data-a],[data-m],[data-c],[data-s],[data-r],[data-t],[data-p],[data-f],button[data-v]'); if (!t) return; const d = t.dataset;
    if (d.term) { const x = L.TERM[d.term]; if (!x) return; if (playing) { stop(); render(); } $('#dt').textContent = d.term; $('#de').textContent = x[0]; $('#dd').textContent = x[1]; const u = L.SRC[d.term], a = $('#dl'); a.hidden = !u; if (u) a.href = u; $('#dlg').showModal(); }
    else if (d.m) setMode(d.m);
    else if (d.c) setCh(+d.c);
    else if (d.s) { sheet = d.s; setMode('self'); }
    else if (d.p) { pSel = +d.p; F.S.ev = ''; render(); }
    else if (d.v) { vSel = d.v; F.S.ev = ''; render(); }
    else if (d.r) { ND.range = +d.r; F.S.ev = ''; render(); }
    else if (d.t) { document.body.dataset.tab = d.t; F.S.ev = d.t === 'nd' && step() && step().nd ? 'insert' : ''; render(); }
    else if (d.a === 'play') { if (playing) { stop(); render(); } else { playing = true; say = ''; render(); tick(); } }
    else if (d.a === 'one') { stop(); one(); }
    else if (d.a === 'back') back();
    else if (d.a === 'ack') ack();
    else if (d.a === 'reset') mode === 'self' ? setMode('self') : setCh(ci);
    else if (d.a === 'nextch') next();
    else if (d.a === 'hold') { cancelAuto(); render(); }
    else if (d.f) { flow = d.f; try { localStorage.setItem('mcdu320-flow', flow); } catch (er) { /* 覚えられないだけ */ } if (flow === 'stop' && pend) cancelAuto(); render(); }
    else if (d.a === 'toguide') setMode('guide');
    else if (d.a === 'toself') setMode('self');
    else if (d.a === 'grade') { result = scope === 'arr' ? F.gradeArr(X()) : F.grade(X(), scope === 'all'); setTimeout(() => { if (innerWidth < 700) $('#strip').scrollIntoView({ block: 'start' }); }, 0); if (result.every(g => g.ok)) { done[(scope === 'route' ? 'self' : scope) + sheet] = 1; save(); } F.S.ev = ''; render(true); }
  });
  $('#dlg').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $('#aid').addEventListener('change', e => { ND.aid = e.target.checked; F.S.ev = ''; render(); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $('#dlg').open || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const k = e.key, inM = !!e.target.closest?.('#mcdu'); let m = '';
    if (/^[a-z0-9\/.]$/i.test(k)) m = k.toUpperCase(); else if (k === '-' || k === '+') m = 'SIGN'; else if (k === 'Backspace') m = 'CLR'; else if (k === 'Delete') m = 'CLRALL';
    else if (inM && /^Arrow/.test(k)) m = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' }[k];
    if (!m) return; e.preventDefault(); if (mode === 'demo') return; hit(m);
  });
  { const m = /^#c(\d+)$/.exec(location.hash), n = m ? +m[1] : 0; setCh(n >= 1 && n <= L.CH.length ? n - 1 : 0); }
}
