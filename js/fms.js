'use strict';
/* MCDUの動き。状態Sはただのデータで、press()が変え、screen()が画面の文字にする */
const FMS = (() => {
  const N = typeof NAV !== 'undefined' ? NAV : require('./data.js');
  const { W, APT, RWY, SID, AWY, STAR, APP, LS, VOR, LIM, dist } = N;
  const copy = o => JSON.parse(JSON.stringify(o));
  const fresh = () => ({ page: 'MENU', pg: 0, off: 0, lo: 0, sp: '', msg: '', clr: false, co: {}, act: null, tmp: null, rev: -1, air: [], note: '', ev: '', keys: 0, ctx: '', sec: null, base: null, had: false, wt: {}, pf: {}, nav: {}, ph: null, ap: {} });
  let S = fresh();

  /* ---- 経路の組み立て ---- */
  const DISC = () => ({ k: 'disc' });
  const isD = l => !l || l.k === 'disc';
  const trim = (a, head, tail) => { a = a.slice(); while (head && a.length && isD(a[0])) a.shift(); while (tail && a.length && isD(a[a.length - 1])) a.pop(); return a; };
  const join = (a, b) => {
    if (!a.length) return b; if (!b.length) return a;
    const x = a[a.length - 1], y = b[0];
    if (x.id === y.id) return [...a.slice(0, -1), { ...x, alt: x.alt || y.alt }, ...b.slice(1)];
    return y.fr === x.id ? [...a, ...b] : [...a, DISC(), ...b];
  };
  const mk = (list, seg, via) => list.map(([id, alt], i) => ({ k: 'wpt', id, seg, via, alt: alt || '', fr: i ? list[i - 1][0] : '' }));
  const HEAD = ['ORG', 'SID', 'TRN'], TAIL = ['STAR', 'VIA', 'APP', 'DST'];
  const newPlan = (from, to) => ({ from, to, rwy: '', sid: '', trn: '', app: '', via: '', star: '', legs: [{ k: 'apt', id: from, seg: 'ORG', via: '' }, DISC(), { k: 'apt', id: to, seg: 'DST', via: '' }] });

  function setDep(p, o) {
    Object.assign(p, o);
    if (p.sid && !(SID[p.sid].trn[p.trn])) p.trn = '';
    let last = -1; p.legs.forEach((l, i) => { if (HEAD.includes(l.seg)) last = i; });
    const rest = trim(p.legs.slice(last + 1), true, false);
    let h = [{ k: 'apt', id: p.from + p.rwy, seg: 'ORG', via: '' }];
    if (p.sid && p.rwy) {
      const s = mk(SID[p.sid].rwy[p.rwy], 'SID', p.sid); s[0].fr = h[0].id; h = join(h, s);
      if (p.trn) { const t = mk(SID[p.sid].trn[p.trn], 'TRN', p.sid); t[0].fr = h[h.length - 1].id; h = join(h, t); }
    }
    p.legs = join(h, rest);
  }
  function setArr(p, o) {
    Object.assign(p, o);
    const a = APP[p.app];
    if (a) { if (!a.star.includes(p.star)) p.star = ''; if (!a.via.includes(p.via)) p.via = ''; }
    const first = p.legs.findIndex(l => TAIL.includes(l.seg));
    const pre = trim(p.legs.slice(0, first), false, true);
    let t = p.star ? mk(STAR[p.star].legs, 'STAR', p.star) : [];
    if (a) {
      if (p.via) t = join(t, mk([[p.via]], 'VIA', p.app));
      const f = mk(a.legs, 'APP', p.app); if (p.via) f[0].fr = p.via;
      t = join(t, f);
      t = [...t, { k: 'apt', id: p.to + a.rwy, seg: 'DST', via: p.app, fr: t[t.length - 1].id }];
    } else t = join(t, [{ k: 'apt', id: p.to, seg: 'DST', via: '' }]);
    p.legs = join(pre, t);
  }
  function insertAir(p, i, chain) {
    const pre = p.legs.slice(0, i + 1); let cur = pre[i].id; const add = [];
    chain.forEach(({ via, to }) => {
      const a = AWY[via]; let x = a.indexOf(cur), y = a.indexOf(to), s = y > x ? 1 : -1;
      while (x !== y) { x += s; add.push({ k: 'wpt', id: a[x], seg: 'ENR', via, alt: '', fr: cur }); cur = a[x]; }
    });
    if (!add.length) return;
    let rest = trim(p.legs.slice(i + 1), true, false);
    const j = rest.findIndex(l => l.id === cur);
    if (j >= 0) { rest = rest.slice(j + 1); if (rest[0] && !isD(rest[0])) rest[0].fr = cur; p.legs = [...pre, ...add, ...rest]; }
    else p.legs = [...pre, ...add, DISC(), ...rest];
  }
  function cutDisc(p, i) {
    const a = p.legs[i - 1], b = p.legs[i + 1];
    p.legs.splice(i, 1); if (a && b) { if (a.id === b.id) p.legs.splice(i, 1); else b.fr = a.id; }
  }
  function tidy(p) { p.legs = p.legs.filter((l, i, a) => !(isD(l) && i && isD(a[i - 1]))); }
  const legDist = (p, i) => i > 0 && !isD(p.legs[i]) && !isD(p.legs[i - 1]) ? dist(p.legs[i - 1].id, p.legs[i].id) : 0;
  const total = p => p.legs.reduce((s, l, i) => s + legDist(p, i), 0);
  // 切れ目があるときは、前後の地点を直線で結んだものとして計算する（実機と同じ考え方）
  const along = p => { let d = 0, q = null; return p.legs.map(l => { if (isD(l)) return null; if (q) d += dist(q, l.id); q = l.id; return d; }); };
  const direct = p => Math.max(0, ...along(p).filter(x => x !== null));
  const discs = p => p.legs.filter(isD).length;

  /* ---- 高さ・時間・燃料の予測（教材用の簡単な式） ---- */
  const r1 = x => Math.round(x * 10) / 10, f1 = x => x.toFixed(1), hm = m => { m = Math.round(m); return String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
  const up = d => d < 18.2 ? 550 * d : d < 44.5 ? 10000 + 380 * (d - 18.2) : 20000 + 230 * (d - 44.5);
  const gs = (a, dn) => a < 3000 && dn ? 160 : a < 10000 ? 250 + a / 250 : a < 28000 ? 300 + (a - 10000) / 18000 * 147 : 447;
  function profile(p, co) {
    co = co || S.co; if (!p || !co.fl) return null;
    const D = along(p), T = direct(p), top = +co.fl * 100; let cap = 1e9;
    const alt = p.legs.map((l, i) => {
      if (D[i] === null) return 0; if (l.seg === 'ORG') return 20; if (l.seg === 'DST') return 80;
      let a = Math.min(up(D[i]), top);
      if (TAIL.includes(l.seg) || T - D[i] < 130) {
        let dn = 318 * (T - D[i]); const m = /^([-+]?)(\d+)$/.exec(l.alt || '');
        if (m && TAIL.includes(l.seg)) dn = m[1] === '+' ? Math.max(dn, +m[2]) : m[1] === '-' ? Math.min(dn, +m[2]) : +m[2];
        dn = Math.min(dn, cap); if (TAIL.includes(l.seg)) cap = dn; a = Math.min(a, dn);
      }
      return Math.round(a / 10) * 10;
    });
    const tm = [0]; for (let x = 1; x <= Math.ceil(T) + 1; x++) { const u = up(x), v = 318 * Math.max(0, T - x); tm[x] = tm[x - 1] + 60 / gs(Math.min(u, v, top), v < u); }
    const at = d => { const i = Math.floor(d); return tm[i] + (tm[i + 1] - tm[i]) * (d - i); };
    const rows = p.legs.map((l, i) => {
      if (D[i] === null) return null; const a = alt[i], dn = D[i] > T / 2, m = /^([-+]?)(\d+)$/.exec(l.alt || '');
      const ok = !m || (m[1] === '+' ? a >= +m[2] - 250 : m[1] === '-' ? a <= +m[2] + 250 : Math.abs(a - m[2]) <= 250);
      return { t: at(D[i]), a, ok, spd: l.seg === 'ORG' ? '' : dn && a <= 2500 ? '160' : a < 10000 ? '250' : a < 28000 ? '300' : '.78' };
    });
    return { rows, dist: T, min: at(T), D, time: at };
  }
  /* 飛行中の位置。ph = { at: 最後に通った地点の番号, f: 次の地点までの割合, t0: 離陸の時刻（UTC、分） } */
  const here = p => { const D = along(p), a = D[S.ph.at], b = D.find((x, i) => i > S.ph.at && x !== null); return a + S.ph.f * (b - a); };
  const left = p => direct(p) - (S.ph ? here(p) : 0);
  const used = (p, trip) => { const T = direct(p), d = here(p), c = 1.25 + Math.max(0, T - 219) * .0047 + .3; return trip * (1.25 + Math.max(0, Math.min(d, T - 110) - 109) * .0047) / c; };
  function fuel(p, w) {
    const g = w || S.wt, co = w || S.co; if (!p || !g.zfw) return null; const f = profile(p, co); if (!f) return null;
    const burn = tow => r1((1.55 + Math.max(0, f.dist - 219) * .0047) * Math.pow(tow / 66, .8));
    const rest = tow => {
      const trip = burn(tow), lw = tow - trip, al = co.altn, da = al && W[al] && W[p.to] ? dist(p.to, al) : 100;
      const o = { taxi: .2, trip, tripT: f.min, rsv: r1(trip * .05), alt: al ? r1((.45 + da * .0055) * lw / 63) : 0, altT: al ? da / 380 * 60 + 12 : 0, fin: r1(1.1 * lw / 63), finT: 30, lw: r1(lw), tow: r1(tow) };
      o.min = r1(o.alt + o.fin); o.need = r1(o.taxi + o.trip + o.rsv + o.min); return o;
    };
    let need = 6; for (let i = 0; i < 6; i++) need = rest(+g.zfw + need - .2).need;
    if (!g.block) return { need };
    const o = rest(+g.zfw + +g.block - .2); o.extra = r1(+g.block - o.need); o.extraT = Math.max(0, o.extra) / 2.3 * 60; o.efob = r1(+g.block - .2 - o.trip); return o;
  }
  const preds = p => !S.ctx && S.wt.zfw && S.wt.block ? profile(p) : null;
  const speeds = () => { const f = !S.ctx && fuel(S.act); return f && f.tow ? { F: Math.round(152 * Math.sqrt(f.tow / 68)), S: Math.round(200 * Math.sqrt(f.tow / 68)), O: Math.round(2 * f.tow + 85) } : null; };
  /* 着陸の速度：VLS＋向かい風の1/3（最低5、最大15ノット） */
  function land() {
    const f = fuel(S.act); if (!f || !f.tow) return null; const a = S.ap, q = Math.sqrt(f.lw / 66), vls = Math.round((a.conf === 'CONF3' ? 142 : 137) * q), g = APP[S.act.app]; let hw = 0;
    if (a.wind && g) { const [d, v] = a.wind.split('/'); hw = +v * Math.cos((d - RWY.RJCC[g.rwy][1]) * Math.PI / 180); }
    const add = Math.round(Math.max(5, Math.min(15, hw / 3))), k = Math.sqrt(f.lw / 68);
    return { vls, hw, add, vapp: a.vapp ? +a.vapp : vls + add, F: Math.round(152 * k), S: Math.round(200 * k), O: Math.round(2 * f.lw + 85) };
  }

  /* ---- 画面の部品 ---- */
  const t = (c, s, col = 'w', sm = false) => [c, String(s), col, sm];
  const r = (s, col = 'w', sm = false, end = 24) => t(end - String(s).length, s, col, sm);
  const mid = (s, col = 'w', sm = false) => t(Math.floor((24 - s.length) / 2), s, col, sm);
  const say = m => { S.msg = m; };
  const note = m => { S.note = m; };
  const go = (page, o = {}) => { S.page = page; S.pg = 0; S.lo = 0; Object.assign(S, o); };
  const take = () => { const v = S.sp; S.sp = ''; return v; };
  const AMBER = ['CHECK TAKE OFF DATA', 'V1/VR/V2 DISAGREE', 'RWY/LS MISMATCH'];
  const W2 = () => S.ctx ? S.sec : S.tmp || S.act, TM = () => !S.ctx && S.tmp, CL = () => S.ctx ? 'w' : S.tmp ? 'y' : 'g';
  const draft = () => { if (S.ctx) return S.sec; if (!S.tmp) S.tmp = copy(S.act); return S.tmp; };
  const soon = 'この欄は、今回の練習では使いません。';
  const newAct = p => { if (S.act && S.act.rwy !== p.rwy && (S.pf.v1 || S.pf.vr || S.pf.v2)) say('CHECK TAKE OFF DATA'); S.act = p; if (S.nav.ls && S.nav.lsFor !== p.rwy) S.nav.ls = ''; };
  const insert = () => { newAct(S.tmp); S.tmp = null; S.air = []; S.ev = 'insert'; go('FPLN', { off: 0 }); };
  const erase = () => { S.tmp = null; S.air = []; S.ev = 'erase'; go('FPLN', { off: 0 }); };
  const planRows = () => { const p = W2(); if (!p) return []; return [...p.legs.map((l, i) => ({ l, i })).filter(x => !S.ph || S.ctx || x.i >= S.ph.at), { end: 1 }, { end: 2 }]; };
  const toW = p => { const a = S.ph ? S.ph.at : 0; return p.legs.findIndex((l, i) => i > a && !isD(l)); };

  function foot(L, hot, back) {
    if (TM()) {
      L[11] = [t(0, '←ERASE', 'a'), r('INSERT*', 'a')]; L[10] = [t(1, 'TMPY', 'a', true), r('TMPY ', 'a', true)];
      hot.L6 = { id: 'ERASE', fn: erase }; hot.R6 = { id: 'INSERT', fn: insert };
    } else { L[11] = [t(0, back.t)]; hot.L6 = { id: 'BACK', fn: back.fn }; }
  }

  const PAGES = {
    MENU() {
      const L = [], hot = {};
      L[1] = [t(0, '<FMGC', S.act ? 'g' : 'w')]; L[3] = [t(0, '<ATSU')]; L[5] = [t(0, '<AIDS')]; L[7] = [t(0, '<CFDS')];
      hot.L1 = { id: 'FMGC', fn: () => go('STATUS') };
      for (const k of ['L2', 'L3', 'L4']) hot[k] = { id: k, fn: () => note('FMGC以外は、整備や通信に使う画面です。この練習では使いません。') };
      return { title: [mid('MCDU MENU')], L, hot };
    },
    DATA() {
      const L = [], hot = {}, a = S.pg === 0 ? ['POSITION MONITOR', 'IRS MONITOR', 'GPS MONITOR', 'A/C STATUS', 'CLOSEST AIRPORTS', 'EQUITIME POINT'] : ['WAYPOINTS', 'NAVAIDS', 'RUNWAYS', 'ROUTES'];
      a.forEach((x, i) => { L[i * 2 + 1] = [t(0, '<' + x)]; hot['L' + (i + 1)] = { id: x, fn: () => x === 'A/C STATUS' ? go('STATUS') : note('「' + x + '」の画面は、この練習では使いません。4段目のA/C STATUSを開きましょう。') }; });
      return { title: [mid('DATA INDEX'), r('←→')], L, hot, pages: 2 };
    },
    STATUS() {
      const L = [], hot = {};
      L[0] = [t(1, 'ENG', 'w', true)]; L[1] = [t(0, 'LEAP-1A26', 'g')];
      L[2] = [t(1, 'ACTIVE NAV DATA BASE', 'w', true)]; L[3] = [t(1, '19FEB-19MAR', 'b'), r('EDU2602001', 'g', true)];
      L[4] = [t(1, 'SECOND NAV DATA BASE', 'w', true)]; L[5] = [t(0, '←19MAR-16APR', 'b', true)];
      L[10] = [t(1, 'IDLE/PERF', 'w', true)]; L[11] = [t(0, '+0.0/+0.0', 'g')];
      hot.L3 = { id: 'DBCHG', fn: () => note('ここを押すと、次の期間のデータに切り替わります。飛行日が19FEB-19MARに入っているので、今回は切り替えません。') };
      return { title: [mid('A320-251N')], L, hot };
    },
    INIT() {
      const L = [], hot = {}, c = S.co, on = !!c.from;
      L[0] = [t(1, 'CO RTE', 'w', true), r('FROM/TO  ', 'w', true)];
      L[1] = [on ? t(0, '----------') : t(0, '□□□□□□□□□□', 'a'), on ? r(c.from + '/' + c.to, 'b') : r('□□□□/□□□□', 'a')];
      L[2] = [t(0, 'ALTN/CO RTE', 'w', true), r('INIT ', on ? 'w' : 'a', true)];
      L[3] = [c.altn ? t(0, c.altn, 'b') : t(0, '----/----------'), on ? r('') : r('REQUEST*', 'a')];
      L[4] = [t(0, 'FLT NBR', 'w', true)]; L[5] = [c.flt ? t(0, c.flt, 'b') : t(0, '□□□□□□□□', 'a'), r('IRS INIT>')];
      L[8] = [t(0, 'COST INDEX', 'w', true)]; L[9] = [c.ci != null ? t(0, c.ci, 'b') : on ? t(0, '□□□', 'a') : t(0, '---'), r('WIND/TEMP>')];
      L[10] = [t(0, 'CRZ FL/TEMP', 'w', true), r('TROPO', 'w', true)];
      L[11] = [c.fl ? t(0, 'FL' + c.fl + ' /' + c.temp + '°', 'b') : on ? t(0, '□□□□□ /□□□°', 'a') : t(0, '----- /---°'), r('36090', 'b', true)];
      const F = (id, f) => ({ id, entry: true, fn: () => { if (S.clr) { S.clr = false; return say('NOT ALLOWED'); } if (S.sp) f(S.sp); } });
      hot.L1 = F('CORTE', () => { note('会社があらかじめ登録した経路の番号を入れる欄です。今回は登録がないので、右のFROM/TOから入れます。'); say('NOT IN DATA BASE'); });
      hot.R1 = F('FROMTO', v => {
        const m = /^([A-Z]{4})\/([A-Z]{4})$/.exec(v); if (!m) return say('FORMAT ERROR');
        if (!APT[m[1]] || !APT[m[2]]) return say('NOT IN DATA BASE');
        take(); S.co = { from: m[1], to: m[2], flt: c.flt }; S.act = newPlan(m[1], m[2]); S.tmp = null; S.sec = null; S.wt = {}; S.pf = {}; S.nav = {}; S.ev = 'fromto'; go('ROUTE', { off: 0 });
      });
      hot.L2 = F('ALTN', v => { if (!on) return say('NOT ALLOWED'); if (!/^[A-Z]{4}$/.test(v)) return say('FORMAT ERROR'); if (!APT[v]) return say('NOT IN DATA BASE'); c.altn = take(); });
      hot.L3 = F('FLT', v => { if (!/^[A-Z0-9]{1,8}$/.test(v)) return say('FORMAT ERROR'); c.flt = take(); });
      hot.L5 = F('CI', v => { if (!on) return say('NOT ALLOWED'); if (!/^\d{1,3}$/.test(v)) return say('FORMAT ERROR'); take(); c.ci = String(+v); });
      hot.L6 = F('CRZ', v => {
        if (!on) return say('NOT ALLOWED'); const m = /^(?:FL)?(\d{2,3})(?:\/([-+M]?\d{1,2}))?$/.exec(v); if (!m) return say('FORMAT ERROR');
        if (+m[1] < 10 || +m[1] > 398) return say('ENTRY OUT OF RANGE'); take(); c.fl = m[1].padStart(3, '0');
        const isa = Math.round(15 - Math.min(+m[1], 361) * 0.19812); c.temp = m[2] ? m[2].replace('M', '-') : (isa > 0 ? '+' : '') + isa;
      });
      if (!on) hot.R2 = { id: 'REQ', fn: () => note('会社から飛行計画をデータで受け取るボタンです。今回は、手で入力する練習をします。') };
      hot.R3 = { id: 'IRS', fn: () => note(soon) }; hot.R5 = { id: 'WIND', fn: () => note(soon) };
      return { title: [mid('INIT'), r('→')], L, hot, flip: () => go('INITB') };
    },
    ROUTE() {
      const L = [], hot = {};
      L[5] = [mid('NONE')]; L[11] = [t(0, '<RETURN')]; hot.L6 = { id: 'BACK', fn: () => go('INIT') };
      return { title: [mid(S.co.from + '/' + S.co.to)], L, hot };
    },
    FPLN() {
      const L = [], hot = {}, p = W2(), C = CL(), E = preds(p);
      if (!p) { L[5] = [mid('NO F-PLN')]; note('まだ出発地と目的地が入っていません。先にINITのページで入力しましょう。'); return { title: [], L, hot }; }
      const R = planRows(), n = 5, fly = S.ph && !S.ctx, lim = R.length - 4, nx = toW(p), t0 = fly ? S.ph.t0 : 0; S.off = Math.max(0, Math.min(S.off, lim));
      for (let a = 0; a < n; a++) {
        const x = R[S.off + a], y = a * 2; if (!x) continue;
        if (x.end) { L[y + 1] = [t(0, x.end === 1 ? '------END OF F-PLN------' : S.co.altn ? '-------ALTN ' + S.co.altn + '--------' : '-----NO ALTN F-PLN------')]; continue; }
        const l = x.l, i = x.i;
        if (isD(l)) {
          L[y + 1] = [t(0, '---F-PLN DISCONTINUITY--')];
          hot['L' + (a + 1)] = { id: 'DISC', entry: true, fn: () => { if (S.clr) { S.clr = false; cutDisc(p, i); S.ev = 'disc'; } else if (S.sp) put(p, i); } }; continue;
        }
        const d = legDist(p, i); L[y] = [];
        if (S.off === 0 && a === 0) L[y].push(t(1, 'FROM', 'w', true)); else if (l.via) L[y].push(t(1, l.via, 'w', true));
        if (a === 0) L[y].push(t(9, fly ? 'UTC' : 'TIME', 'w', true), r('SPD/ALT', 'w', true)); else if (d) L[y].push(r(Math.round(fly && i === nx ? d * (1 - S.ph.f) : d) + (a === 1 ? 'NM' : '  '), C, true));
        const K = C === 'g' && i === nx ? 'w' : C;
        if (E) {
          const e = E.rows[i], al = e.a >= 14000 ? 'FL' + String(Math.round(e.a / 100)).padStart(3, '0') : String(e.a);
          L[y + 1] = [t(0, l.id, K), t(9, hm(e.t + t0), C), t(14, (l.seg === 'ORG' ? (S.pf.v1 || '---') : e.spd).padStart(3) + '/', C), l.alt ? t(18, '*', e.ok ? 'm' : 'a') : t(18, ''), r(al, C)];
        } else L[y + 1] = [t(0, l.id, K), t(9, '----'), t(14, '---/'), l.alt ? r(l.alt, 'm') : r('-----')];
        hot['L' + (a + 1)] = {
          id: l.id, entry: true, fn: () => {
            if (fly && i === S.ph.at) { if (S.clr || S.sp) { S.clr = false; return say('NOT ALLOWED'); } return note('いちばん上は、もう通り過ぎた地点です。2行目が、次に向かう地点です。'); }
            if (S.clr) { S.clr = false; if (l.k === 'apt') return say('NOT ALLOWED'); p.legs.splice(i, 1, DISC()); tidy(p); S.ev = 'disc'; return; }
            if (S.sp) return l.seg === 'ORG' ? say('NOT ALLOWED') : put(p, i);
            go('LATREV', { rev: i });
          }
        };
        hot['R' + (a + 1)] = { id: 'VR' + a, fn: () => note('右側のキーは、高度や速度の制限を変えるページ（VERT REV）を開きます。今回は使いません。') };
      }
      if (TM()) foot(L, hot, {}); else {
        const z = p.legs[p.legs.length - 1]; L[10] = [t(1, 'DEST', 'w', true), t(9, fly ? 'UTC' : 'TIME', 'w', true), t(14, 'DIST', 'w', true), r('EFOB', 'w', true)];
        const fu = E && fuel(p); L[11] = [t(0, z.id), t(9, E ? hm(E.min + t0) : '----'), t(14, Math.round(fly ? left(p) : direct(p))), fu ? r(f1(fu.efob), fu.efob < fu.min ? 'a' : 'w') : r('----')];
        hot.L6 = { id: 'DEST', fn: () => go('LATREV', { rev: p.legs.length - 1 }) };
      }
      return { title: [...(S.ctx ? [t(1, 'SEC')] : S.tmp ? [t(1, 'TMPY', 'y')] : []), r((S.co.flt || '') + ' ←→')], L, hot, scroll: lim, right: 'F-PLNのBページ（風や燃料の予測）は、今回は使いません。' };
    },
    LATREV() {
      const L = [], hot = {}, p = W2(), l = p.legs[S.rev], w = W[l.id], c = (v, n, a, b) => { const d = Math.floor(v); return String(d).padStart(n, '0') + ((v - d) * 60).toFixed(1).padStart(4, '0') + a; };
      if (w) L[0] = [mid(c(w[0], 2, 'N') + '/' + c(w[1], 3, 'E'), 'g', true)];
      const org = l.seg === 'ORG', dst = l.seg === 'DST', na = k => { hot[k] = { id: k, fn: () => note(soon) }; };
      if (org) { L[1] = [t(0, '<DEPARTURE'), r('FIX INFO>')]; hot.L1 = { id: 'DEPARTURE', fn: () => SIDok(p) ? go('DEP') : note('この練習では、関西（RJBB）の出発経路だけ入っています。') }; na('R1'); }
      else if (dst) { L[1] = [r('ARRIVAL>')]; hot.R1 = { id: 'ARRIVAL', fn: () => p.to === 'RJCC' ? go('ARR') : note('この練習では、新千歳（RJCC）の到着経路だけ入っています。') }; }
      else { L[1] = [r('FIX INFO>')]; na('R1'); }
      if (!dst) { L[3] = [t(0, '<OFFSET')]; na('L2'); L[5] = [t(0, '<HOLD'), r('[     ]', 'b')]; na('L3'); L[4] = [r('NEXT WPT ', 'w', true)]; L[6] = [r('NEW DEST ', 'w', true)]; L[7] = [r('[  ]', 'b')]; na('R3'); na('R4'); }
      if (!org && !dst) { L[9] = [r('AIRWAYS>')]; hot.R5 = { id: 'AIRWAYS', fn: () => go('AIR', { air: [], base: copy(p), had: !!S.tmp }) }; }
      L[11] = [t(0, '<RETURN')]; hot.L6 = { id: 'BACK', fn: () => go('FPLN') };
      return { title: [t(2, 'LAT REV'), t(10, 'FROM', 'w', true), t(15, l.id, CL())], L, hot };
    },
    DEP() {
      const L = [], hot = {}, p = W2(), C = CL();
      L[0] = [t(1, 'RWY', 'w', true), t(10, 'SID', 'w', true), r('TRANS ', 'w', true)];
      L[1] = [p.rwy ? t(0, p.rwy, C) : t(0, '---'), p.sid ? t(9, p.sid, C) : t(9, '------'), p.trn ? r(p.trn, C) : r('------')];
      if (S.pg === 0) {
        L[2] = [mid('AVAILABLE RUNWAYS', 'w', true)];
        Object.entries(RWY[p.from]).forEach(([k, v], i) => { L[i * 2 + 3] = [t(0, '←', 'b'), t(1, k, p.rwy === k ? C : 'b'), t(8, v[0] + 'M', 'b', true), r('CRS' + v[1], 'b', true)]; hot['L' + (i + 2)] = { id: k, fn: () => { setDep(draft(), { rwy: k }); S.pg = 1; S.ev = 'tmpy'; } }; });
      } else {
        L[2] = [t(1, 'SIDS', 'w', true), mid('AVAILABLE', 'w', true), r('TRANS ', 'w', true)];
        Object.keys(SID).sort().concat('NO SID').forEach((k, i) => { const v = k === 'NO SID' ? '' : k; L[i * 2 + 3] = [t(0, '←', 'b'), t(1, k, v && p.sid === v ? C : 'b')]; hot['L' + (i + 2)] = { id: k, fn: () => { setDep(draft(), { sid: v, trn: '' }); S.ev = 'tmpy'; if (!p.rwy) note('先に滑走路を選ぶと、経路の線が出ます。←キーで滑走路のページへ戻れます。'); } }; });
        const T = p.sid ? Object.keys(SID[p.sid].trn) : [];
        T.forEach((k, i) => { (L[i * 2 + 3] = L[i * 2 + 3] || []).push(r(k, p.trn === k ? C : 'b', false, 23), r('→', 'b')); hot['R' + (i + 2)] = { id: k, fn: () => { setDep(draft(), { trn: k }); S.ev = 'tmpy'; } }; });
      }
      foot(L, hot, { t: '<RETURN', fn: () => go('FPLN') });
      return { title: [t(1, 'DEPARTURES'), t(12, 'FROM', 'w', true), t(17, p.from, 'g'), r('←→')], L, hot, pages: 2 };
    },
    AIR() {
      const L = [], hot = {}, from = (S.base.legs[S.rev] || {}).id, rows = S.air;
      for (let i = 0; i < 5; i++) {
        const prev = i ? rows[i - 1] : null; if (i && !(prev && prev.to)) break;
        const a = rows[i] || {}, cur = i ? prev.to : from;
        L[i * 2] = [t(1, 'VIA', 'w', true), r('TO ', 'w', true)]; L[i * 2 + 1] = [t(0, a.via || '[    ]', 'b'), r(a.via ? (a.to || '[    ]') : '', 'b')];
        const last = i >= rows.length - 1;
        hot['L' + (i + 1)] = { id: 'VIA' + i, entry: true, fn: () => { if (S.clr) { S.clr = false; rows.splice(i); return redo(); } if (!S.sp) return; if (!last) return say('NOT ALLOWED'); if (!AWY[S.sp]) return say('NOT IN DATA BASE'); if (!AWY[S.sp].includes(cur)) return say('AWY/WPT MISMATCH'); rows[i] = { via: take(), to: '' }; redo(); } };
        if (a.via) hot['R' + (i + 1)] = { id: 'TO' + i, entry: true, fn: () => { if (S.clr) { S.clr = false; a.to = ''; rows.splice(i + 1); return redo(); } if (!S.sp) return; if (!last) return say('NOT ALLOWED'); if (!W[S.sp]) return say('NOT IN DATA BASE'); if (!AWY[a.via].includes(S.sp) || S.sp === cur) return say('AWY/WPT MISMATCH'); a.to = take(); redo(); } };
      }
      function redo() { const ok = S.air.filter(x => x.to); const q = copy(S.base); if (ok.length) insertAir(q, S.rev, ok); if (S.ctx) S.sec = q; else S.tmp = ok.length || S.had ? q : null; S.ev = 'tmpy'; }
      if (TM()) foot(L, hot, {}); else { L[11] = [t(0, '<RETURN')]; hot.L6 = { id: 'BACK', fn: () => go('FPLN') }; }
      return { title: [t(2, 'AIRWAYS'), t(10, 'FROM', 'w', true), t(15, from, 'g')], L, hot };
    },
    ARR() {
      const L = [], hot = {}, p = W2(), C = CL(), a = APP[p.app];
      L[0] = [t(1, 'APPR', 'w', true), t(10, 'VIA', 'w', true), r('STAR ', 'w', true)];
      L[1] = [p.app ? t(0, p.app, C) : t(0, '-------'), p.via ? t(9, p.via, C) : t(9, '------'), p.star ? r(p.star, C) : r('------')];
      if (S.pg === 0) {
        L[2] = [mid('APPR  AVAILABLE', 'w', true)];
        Object.entries(APP).forEach(([k, v], i) => { L[i * 2 + 3] = [t(0, '←', 'b'), t(1, k, p.app === k ? C : 'b'), t(10, '3000M', 'b', true), r('CRS' + RWY.RJCC[v.rwy][1], 'b', true)]; L[i * 2 + 4] = [t(3, v.loc, 'b', true)]; hot['L' + (i + 2)] = { id: k, fn: () => { setArr(draft(), { app: k }); S.pg = 1; S.ev = 'tmpy'; } }; });
      } else if (S.pg === 1) {
        if (a && a.via.length) { L[2] = [t(1, 'APPR', 'w', true)]; L[3] = [t(0, '<VIAS')]; hot.L2 = { id: 'VIAS', fn: () => { S.pg = 2; } }; }
        L[4] = [t(1, 'STARS', 'w', true), mid('AVAILABLE', 'w', true)];
        const s = a ? a.star : []; s.forEach((k, i) => { L[i * 2 + 5] = [t(0, '←', 'b'), t(1, k, p.star === k ? C : 'b')]; hot['L' + (i + 3)] = { id: k, fn: () => { setArr(draft(), { star: k }); S.ev = 'tmpy'; } }; });
        if (!a) note('先に進入方式（APPR）を選びましょう。←キーで前のページへ戻れます。');
      } else {
        L[2] = [mid('APPR VIAS', 'w', true)];
        (a ? a.via : []).forEach((k, i) => { L[i * 2 + 3] = [t(0, '←', 'b'), t(1, k, p.via === k ? C : 'b')]; hot['L' + (i + 2)] = { id: k, fn: () => { setArr(draft(), { via: k }); S.pg = 1; S.ev = 'tmpy'; } }; });
      }
      foot(L, hot, { t: '<RETURN', fn: () => go('FPLN') });
      return { title: [t(1, 'ARRIVAL'), t(9, 'TO', 'w', true), t(12, p.to, 'g'), r('←→')], L, hot, pages: 2 };
    },
    SECI() {
      const L = [], hot = {}, s = S.sec;
      L[1] = [...(S.act ? [t(0, '←COPY ACTIVE', 'b')] : []), r('INIT>')]; L[3] = [t(0, '<SEC F-PLN'), r('PERF>')];
      if (S.act) hot.L1 = { id: 'COPY', fn: () => { S.sec = copy(S.act); S.ev = 'sec'; note('いまの計画を、予備の計画に写しました。'); } };
      hot.L2 = { id: 'SECF', fn: () => s ? go('FPLN', { ctx: 'SEC', off: 0 }) : note('予備の計画は、まだ空です。先に1LのCOPY ACTIVEで、いまの計画を写しましょう。') };
      if (s) {
        L[5] = [t(0, '←DELETE SEC', 'b')]; hot.L3 = { id: 'DEL', fn: () => { S.sec = null; S.ev = 'sec'; } };
        L[7] = [t(0, '*ACTIVATE SEC', 'a')]; hot.L4 = { id: 'ACT', fn: () => { S.tmp = null; newAct(copy(S.sec)); S.ev = 'insert'; go('FPLN', { off: 0 }); } };
      }
      hot.R1 = { id: 'SI', fn: () => note('予備の計画を、最初から別に作るページです。今回は、いまの計画を写して使います。') };
      hot.R2 = { id: 'SP', fn: () => note('予備の計画の離陸速度を入れるページです。本番では、滑走路が変わったときの速度もここに用意します。今回は使いません。') };
      return { title: [mid('SEC INDEX')], L, hot };
    },
    RADNAV() {
      const L = [], hot = {}, v = S.nav, rw = S.act && S.act.rwy, ga = S.ph && S.act && APP[S.act.app], au = ga ? ga.loc.split('/') : LS[rw], ls = v.ls ? [v.ls, v.lsF] : au;
      L[0] = [t(0, 'VOR1/FREQ', 'w', true), r('FREQ/VOR2', 'w', true)];
      L[1] = [v.vor1 ? t(0, v.vor1 + '/' + VOR[v.vor1], 'b') : S.ph ? t(0, '[ ]/[  . ]', 'b') : t(0, 'KIE/' + VOR.KIE, 'b', true), v.vor2 ? r(VOR[v.vor2] + '/' + v.vor2, 'b') : r('[  . ]/[ ]', 'b')];
      L[2] = [t(1, 'CRS', 'w', true), r('CRS ', 'w', true)]; L[3] = [t(0, '[  ]°', 'b'), r('[  ]°', 'b')];
      L[4] = [t(1, 'LS /FREQ', 'w', true)]; L[5] = [ls ? t(0, ls[0] + '/' + ls[1], 'b', !v.ls) : t(0, '[ ]/[  . ]', 'b')];
      L[6] = [t(1, 'CRS', 'w', true)]; L[7] = [ls ? t(0, v.ls ? v.lsC + '°' : (ga ? RWY.RJCC[ga.rwy][1] : RWY.RJBB[rw][1]) + '°', 'b', !v.ls) : t(0, '[  ]°', 'b')];
      L[8] = [t(0, 'ADF1/FREQ', 'w', true), r('FREQ/ADF2', 'w', true)]; L[9] = [t(0, '[ ]/[   ]', 'b'), r('[   ]/[ ]', 'b')];
      const pickV = x => { if (VOR[x]) return x; const k = Object.keys(VOR).find(q => /^1\d\d\.\d{1,2}$/.test(x) && +VOR[q] === +x); return k; };
      const E = (id, set, clr) => ({ id, entry: true, fn: () => {
        if (S.clr) { S.clr = false; return clr(); } if (!S.sp) return;
        if (!/^([A-Z]{2,3}|\d{3}(\.\d{1,2})?)$/.test(S.sp)) return say('FORMAT ERROR'); set(S.sp);
      } });
      for (const [k, q] of [['L1', 'vor1'], ['R1', 'vor2']]) hot[k] = E(q.toUpperCase(), x => { const g = pickV(x); if (!g) return say('NOT IN DATA BASE'); take(); v[q] = g; }, () => { v[q] = ''; });
      hot.L3 = E('LS', x => {
        if (ga) { const g = Object.values(APP).find(q => q.loc.split('/')[0] === x || +q.loc.split('/')[1] === +x); if (!g) return say('NOT IN DATA BASE'); take(); [v.ls, v.lsF] = g.loc.split('/'); v.lsC = RWY.RJCC[g.rwy][1]; v.lsFor = rw; if (g.rwy !== ga.rwy) say('RWY/LS MISMATCH'); return; }
        const k = Object.keys(LS).find(q => LS[q][0] === x || +LS[q][1] === +x); if (!k) return say('NOT IN DATA BASE'); take(); v.ls = LS[k][0]; v.lsF = LS[k][1]; v.lsC = RWY.RJBB[k][1]; v.lsFor = rw; if (rw && k !== rw) say('RWY/LS MISMATCH'); }, () => { v.ls = ''; });
      for (const k of ['L2', 'R2', 'L4', 'L5', 'R5']) hot[k] = { id: k, fn: () => note(soon) };
      return { title: [mid('RADIO NAV')], L, hot };
    },
    INITB() {
      const L = [], hot = {}, w = S.wt, p = S.act, u = fuel(p), k = u && u.tow ? u : null, al = k && S.co.altn;
      L[0] = [t(1, 'TAXI', 'w', true), r('ZFW/ZFWCG', 'w', true)];
      L[1] = [t(0, '0.2', 'b', true), ...(w.zfw || w.cg ? [w.cg ? r(w.cg, 'b') : r('□□.□', 'a'), t(19, '/', 'b'), w.zfw ? r(w.zfw, 'b', false, 19) : r('□□□.□', 'a', false, 19)] : [r('□□□.□/□□.□', 'a')])];
      L[2] = [t(1, 'TRIP/TIME', 'w', true), r('BLOCK', 'w', true)]; L[3] = [k ? t(0, f1(k.trip) + '/' + hm(k.tripT), 'g') : t(0, '---.-/----'), w.block ? r(w.block, 'b') : r('□□□.□', 'a')];
      L[4] = [t(0, 'RTE RSV/%', 'w', true)]; L[5] = [k ? t(0, f1(k.rsv) + '/5.0', 'b') : t(0, '---.-/5.0')];
      if (w.zfw && !w.block) { L[4].push(r('FUEL ', 'a', true)); L[5].push(r('PLANNING→', 'a')); hot.R3 = { id: 'PLAN', fn: () => note(u ? '「よぶんな燃料なし」で飛ぶのに最低限いる量を、機械に計算させるボタンです。この便では、およそ' + f1(u.need) + 'トンになります。今回は計画書の値を入れます。' : '経路と巡航高度が入ると、必要な燃料を計算できます。') }; }
      L[6] = [t(0, 'ALTN/TIME', 'w', true), r('TOW/   LW', 'w', true)]; L[7] = [al ? t(0, f1(k.alt) + '/' + hm(k.altT), 'g') : t(0, '---.-/----'), k ? r(f1(k.tow) + '/ ' + f1(k.lw), 'g') : r('---.-/---.-')];
      L[8] = [t(0, 'FINAL/TIME', 'w', true), r('TRIP WIND', 'w', true)]; L[9] = [k ? t(0, f1(k.fin) + '/0030', 'b') : t(0, '---.-/0030'), r('HD000', 'b', true)];
      L[10] = [t(0, 'MIN DEST FOB', 'w', true), r('EXTRA/TIME', 'w', true)]; L[11] = [k ? t(0, f1(k.min), 'b') : t(0, '---.-'), k ? r(f1(k.extra) + '/' + hm(k.extraT), k.extra < 0 ? 'a' : 'g') : r('---.-/----')];
      const warn = () => { const q = fuel(S.act); if (+w.zfw > LIM.zfw) note('燃料なしの重さが、代表的なA320neoの上限' + f1(LIM.zfw) + 'トンを超えています。'); else if (q && q.tow > LIM.tow) note('離陸の重さが、上限' + f1(LIM.tow) + 'トンを超えています。'); else if (q && q.lw > LIM.lw) note('着陸の重さが、上限' + f1(LIM.lw) + 'トンを超えています。'); else if (q && q.extra < 0) note('燃料が足りません。EXTRAがマイナスです。'); };
      hot.R1 = { id: 'ZFW', entry: true, fn: () => {
        if (S.clr) { S.clr = false; return say('NOT ALLOWED'); } if (!S.sp) return;
        const m = /^(\d{1,3}(?:\.\d)?)?(?:\/(\d{1,2}(?:\.\d)?))?$/.exec(S.sp); if (!m || !(m[1] || m[2])) return say('FORMAT ERROR');
        if (m[1] && (+m[1] < 35 || +m[1] > 80) || m[2] && (+m[2] < 8 || +m[2] > 45)) return say('ENTRY OUT OF RANGE');
        take(); if (m[1]) w.zfw = f1(+m[1]); if (m[2]) w.cg = f1(+m[2]); S.ev = 'wt'; warn();
      } };
      hot.R2 = { id: 'BLOCK', entry: true, fn: () => {
        if (S.clr) { S.clr = false; w.block = ''; return; } if (!S.sp) return; if (!/^\d{1,3}(\.\d)?$/.test(S.sp)) return say('FORMAT ERROR');
        if (+S.sp > LIM.fuel || +S.sp <= 0) return say('ENTRY OUT OF RANGE'); w.block = f1(+take()); S.ev = 'wt'; warn();
      } };
      for (const q of ['L1', 'L3', 'L4', 'L5', 'L6', 'R5']) hot[q] = { id: q, fn: () => note('会社の決めた値や、計算された値が入っています。今回は変えません。') };
      return { title: [mid(w.block ? 'INIT FUEL PREDICTION' : 'INIT'), r('←')], L, hot, flip: () => go('INIT') };
    },
    PERF() {
      const L = [], hot = {}, f = S.pf, rw = S.act && S.act.rwy, v = speeds(), D = { ta: '14000', thr: '1520', acc: '1520' }, bx = x => x ? t(0, x, 'b') : t(0, '□□□', 'a');
      L[0] = [t(1, 'V1', 'w', true), t(7, 'FLP RETR', 'w', true), r('RWY', 'w', true)]; L[1] = [bx(f.v1), t(8, 'F='), t(10, v ? v.F : '---', v ? 'g' : 'w'), rw ? r(rw, 'g') : r('---')];
      L[2] = [t(1, 'VR', 'w', true), t(7, 'SLT RETR', 'w', true), r('TO SHIFT', 'w', true)]; L[3] = [bx(f.vr), t(8, 'S='), t(10, v ? v.S : '---', v ? 'g' : 'w'), r('[M][  ]*', 'b')];
      L[4] = [t(1, 'V2', 'w', true), t(8, 'CLEAN', 'w', true), r('FLAPS/THS', 'w', true)]; L[5] = [bx(f.v2), t(8, 'O='), t(10, v ? v.O : '---', v ? 'g' : 'w'), f.flap || f.ths ? r((f.flap || '[]') + '/' + (f.ths || '[   ]'), 'b') : r('[]/[   ]', 'b')];
      L[6] = [t(0, 'TRANS ALT', 'w', true), r('FLEX TO TEMP', 'w', true)]; L[7] = [t(0, f.ta || D.ta, 'b', !f.ta), r((f.flex || '[ ]') + '°', 'b')];
      L[8] = [t(0, 'THR RED/ACC', 'w', true), r('ENG OUT ACC', 'w', true)]; L[9] = [t(0, (f.thr || D.thr) + '/' + (f.acc || D.acc), 'b', !f.thr), r('1520', 'b', true)];
      L[10] = [t(1, 'UPLINK', 'w', true), r('NEXT ', 'w', true)]; L[11] = [t(0, '<TO DATA'), r('PHASE>')];
      const X = (id, set, clr) => ({ id, entry: true, fn: () => { if (S.clr) { S.clr = false; return clr ? clr() : say('NOT ALLOWED'); } if (S.sp) set(S.sp); } });
      const spd = q => x => { if (!/^\d{3}$/.test(x)) return say('FORMAT ERROR'); if (+x < 90 || +x > 350) return say('ENTRY OUT OF RANGE'); f[q] = take(); S.ev = 'pf'; if (f.v1 && f.vr && f.v2 && !(+f.v1 <= +f.vr && +f.vr <= +f.v2)) say('V1/VR/V2 DISAGREE'); };
      hot.L1 = X('V1', spd('v1')); hot.L2 = X('VR', spd('vr')); hot.L3 = X('V2', spd('v2'));
      hot.R3 = X('FLAPS', x => {
        const m = /^([0-3])?(?:\/(?:(UP|DN)(\d(?:\.\d)?)|(\d(?:\.\d)?)(UP|DN)))?$/.exec(x); if (!m || !x || x === '/') return say('FORMAT ERROR');
        const dir = m[2] || m[5], n = m[3] || m[4]; if (dir && +n > (dir === 'UP' ? 4 : 2.5)) return say('ENTRY OUT OF RANGE'); take(); if (m[1]) f.flap = m[1]; if (dir) f.ths = dir + f1(+n); S.ev = 'pf';
      }, () => { f.flap = ''; f.ths = ''; });
      hot.R4 = X('FLEX', x => { if (!/^\d{1,2}$/.test(x)) return say('FORMAT ERROR'); f.flex = take(); S.ev = 'pf'; if (+f.flex < 45) note('FLEXの温度が低めです。低すぎると、推力を控えめにする効果が出ません。計画書の値と見くらべましょう。'); }, () => { f.flex = ''; });
      hot.L4 = X('TA', x => { if (!/^\d{3,5}$/.test(x)) return say('FORMAT ERROR'); if (+x < 1000 || +x > 39000) return say('ENTRY OUT OF RANGE'); f.ta = take(); }, () => { f.ta = ''; });
      hot.L5 = X('THR', x => { const m = /^(\d{3,5})?(?:\/(\d{3,5}))?$/.exec(x); if (!m || !(m[1] || m[2])) return say('FORMAT ERROR'); const a = m[1] || f.thr || D.thr, b = m[2] || f.acc || D.acc; if (+a < 420 || +b < +a) return say('ENTRY OUT OF RANGE'); take(); f.thr = a; f.acc = b; }, () => { f.thr = ''; f.acc = ''; });
      hot.R2 = { id: 'SHIFT', fn: () => note('滑走路の途中から離陸するときに、端からの距離を入れる欄です。今回は端から離陸するので、使いません。') };
      hot.L6 = { id: 'UPL', fn: () => note('会社から離陸の数値を受け取るボタンです。今回は手で入れます。') };
      hot.R6 = { id: 'NEXT', fn: () => go('PCRZ') };
      return { title: [t(4, 'TAKE OFF'), t(14, 'RWY', 'w', true), t(18, rw || '---', rw ? 'g' : 'w')], L, hot };
    },
    PCRZ: () => phase('CRZ', !!S.ph, S.ph ? null : 'PERF', 'PDES'),
    PDES: () => phase('DES', false, 'PCRZ', 'PAPP'),
    PAPP() {
      const L = [], hot = {}, a = S.ap, v = land(), p = S.act, g = p && APP[p.app], near = S.ph && left(p) < 180, n = (x, y) => t(8, x + '=' + (v ? v[y] : '---'), v ? 'g' : 'w'), c3 = a.conf === 'CONF3';
      L[0] = [t(1, 'QNH', 'w', true), t(7, 'FLP RETR', 'w', true), r('FINAL', 'w', true)]; L[1] = [a.qnh ? t(0, a.qnh, 'b') : near ? t(0, '□□□□', 'a') : t(0, '[  ]', 'b'), n('F', 'F'), g ? r(p.app, 'g') : r('-------')];
      L[2] = [t(1, 'TEMP', 'w', true), t(7, 'SLT RETR', 'w', true), r('BARO', 'w', true)]; L[3] = [a.temp ? t(0, a.temp + '°', 'b') : near ? t(0, '□□□°', 'a') : t(0, '[ ]°', 'b'), n('S', 'S'), r(a.baro || '[   ]', 'b')];
      L[4] = [t(0, 'MAG WIND', 'w', true), t(10, 'CLEAN', 'w', true), r('RADIO', 'w', true)]; L[5] = [a.wind ? t(0, a.wind.replace('/', '°/'), 'b') : t(0, '[ ]/[ ]', 'b'), n('O', 'O'), r(a.dh || '[   ]', 'b')];
      L[6] = [t(0, 'TRANS ALT', 'w', true), r('LDG CONF', 'w', true)]; L[7] = [t(0, a.ta || '14000', 'b', !a.ta), r('CONF3' + (c3 ? ' ' : '*'), 'b')];
      L[8] = [t(0, 'VAPP', 'w', true), t(8, 'VLS', 'w', true)]; L[9] = [v ? t(0, v.vapp, 'b', !a.vapp) : t(0, '---'), v ? t(8, v.vls, 'g') : t(8, '---'), r('FULL' + (c3 ? '*' : ' '), 'b')];
      L[10] = [t(1, 'PREV', 'w', true), r('NEXT ', 'w', true)]; L[11] = [t(0, '<PHASE'), r('PHASE>')];
      const X = (id, set, clr) => ({ id, entry: true, fn: () => { if (S.clr) { S.clr = false; return clr ? clr() : say('NOT ALLOWED'); } if (S.sp) { set(S.sp); if (!S.msg) S.ev = 'ap'; } } });
      hot.L1 = X('QNH', x => { const hp = /^\d{3,4}$/.test(x), inch = /^\d{2}(\.\d{1,2})?$/.test(x); if (!hp && !inch) return say('FORMAT ERROR'); if (hp && (+x < 745 || +x > 1050) || inch && (+x < 22 || +x > 31)) return say('ENTRY OUT OF RANGE'); a.qnh = take(); });
      hot.L2 = X('TEMP', x => { const m = /^([-+M]?)(\d{1,2})$/.exec(x); if (!m) return say('FORMAT ERROR'); if (+m[2] > 60) return say('ENTRY OUT OF RANGE'); take(); a.temp = (m[1] === '-' || m[1] === 'M' ? '-' : '') + +m[2]; }, () => { a.temp = ''; });
      hot.L3 = X('WIND', x => { const m = /^(\d{1,3})\/(\d{1,3})$/.exec(x); if (!m) return say('FORMAT ERROR'); if (+m[1] > 360 || +m[2] > 200) return say('ENTRY OUT OF RANGE'); take(); a.wind = m[1].padStart(3, '0') + '/' + +m[2]; }, () => { a.wind = ''; });
      hot.L4 = X('TA', x => { if (!/^\d{3,5}$/.test(x)) return say('FORMAT ERROR'); if (+x < 1000 || +x > 39000) return say('ENTRY OUT OF RANGE'); a.ta = take(); }, () => { a.ta = ''; });
      hot.L5 = X('VAPP', x => { if (!/^\d{3}$/.test(x)) return say('FORMAT ERROR'); if (+x < 90 || +x > 350) return say('ENTRY OUT OF RANGE'); a.vapp = take(); }, () => { a.vapp = ''; });
      hot.R1 = { id: 'FINAL', fn: () => note('F-PLNで選んだ進入方式が出ています。変えるときは、F-PLNのARRIVALから選び直します。') };
      hot.R2 = X('BARO', x => { if (!/^\d{2,5}$/.test(x)) return say('FORMAT ERROR'); if (+x > 16000) return say('ENTRY OUT OF RANGE'); a.baro = String(+take()); a.dh = ''; }, () => { a.baro = ''; });
      hot.R3 = X('RADIO', x => { if (/^NO ?(DH)?$/.test(x)) { take(); a.dh = 'NO DH'; a.baro = ''; return; } if (!/^\d{1,3}$/.test(x)) return say('FORMAT ERROR'); if (+x > 700) return say('ENTRY OUT OF RANGE'); a.dh = String(+take()); a.baro = ''; }, () => { a.dh = ''; });
      hot.R4 = { id: 'CONF3', fn: () => { a.conf = 'CONF3'; S.ev = 'ap'; } }; hot.R5 = { id: 'FULL', fn: () => { a.conf = 'FULL'; S.ev = 'ap'; } };
      hot.L6 = { id: 'PREV', fn: () => go('PDES') }; hot.R6 = { id: 'NEXT', fn: () => note('次は、着陸をやめて上昇し直すとき（GO AROUND）のページです。今回は使いません。') };
      return { title: [mid('APPR')], L, hot };
    },
    FUELP() {
      const L = [], hot = {}, p = S.act, k = fuel(p), f = profile(p), t0 = S.ph.t0, fob = k.efob + k.trip - used(p, k.trip), gw = +S.wt.zfw + fob, al = S.co.altn;
      L[0] = [t(1, 'AT', 'w', true), t(10, 'UTC', 'w', true), r('EFOB', 'w', true)]; L[1] = [t(0, p.legs[p.legs.length - 1].id, 'g'), t(10, hm(f.min + t0), 'g'), r(f1(k.efob), k.efob < k.min ? 'a' : 'g')];
      if (al) L[3] = [t(0, al, 'g'), t(10, hm(f.min + k.altT + t0), 'g'), r(f1(k.efob - k.alt), 'g')];
      L[4] = [t(0, 'RTE RSV/%', 'w', true), r('GW/   CG', 'w', true)]; L[5] = [t(0, '0.0/0.0', 'b'), r(f1(gw) + '/ ' + S.wt.cg, 'b')];
      L[6] = [t(0, 'ALTN/TIME', 'w', true), r('FOB', 'w', true)]; L[7] = [t(0, f1(k.alt) + '/' + hm(k.altT), 'b'), r(f1(fob) + '/FF+FQ', 'b')];
      L[8] = [t(0, 'FINAL/TIME', 'w', true), r('CRZTEMP/TROPO', 'w', true)]; L[9] = [t(0, f1(k.fin) + '/0030', 'b'), r(S.co.temp + '°/36090', 'b')];
      L[10] = [t(0, 'MIN DEST FOB', 'w', true), r('EXTRA/TIME', 'w', true)]; const ex = r1(k.efob - k.min); L[11] = [t(0, f1(k.min), 'b'), r(f1(ex) + '/' + hm(Math.max(0, ex) / 2.3 * 60), ex < 0 ? 'a' : 'g')];
      for (const q of ['L3', 'L4', 'L5', 'L6', 'R3', 'R4', 'R5']) hot[q] = { id: q, fn: () => note(soon) };
      return { title: [mid('FUEL PRED')], L, hot };
    }
  };
  /* 巡航と降下のページ（見るだけ） */
  function phase(name, active, prev, next) {
    const L = [], hot = {}, k = fuel(S.act), v = k && k.tow;
    L[0] = [t(0, 'ACT MODE', 'w', true), ...(S.ph ? [t(11, 'UTC', 'w', true), r('DEST EFOB', 'w', true)] : [])]; L[1] = [t(0, 'MANAGED', 'g'), ...(S.ph ? [t(11, hm(profile(S.act).min + S.ph.t0), 'g'), r(f1(k.efob), 'g')] : [])];
    L[2] = [t(1, 'CI', 'w', true)]; L[3] = [t(0, S.co.ci || '---', S.co.ci ? 'b' : 'w')];
    L[4] = [t(1, 'MANAGED', 'w', true)]; L[5] = [v ? t(0, name === 'DES' ? '.78/300' : '.78', name === 'DES' ? 'b' : 'g') : t(0, '---')];
    if (name === 'CRZ') { L[6] = [r('DES CABIN RATE', 'w', true)]; L[7] = [r('-350FT/MN', 'b', true)]; L[9] = [r('STEP ALTS>')]; for (const q of ['R4', 'R5']) hot[q] = { id: q, fn: () => note(soon) }; }
    for (const q of ['L2', 'L3']) hot[q] = { id: q, fn: () => note(soon) };
    if (active) { L[10] = [t(0, '←ACTIVATE', 'b', true), r('NEXT ', 'w', true)]; L[11] = [t(0, '←APPR PHASE', 'b'), r('PHASE>')]; hot.L6 = { id: 'ACTA', fn: () => note('進入の段階へ切り替えるボタンです。押すと飛行機が速度を落とし始めるので、巡航中のいまは使いません。') }; }
    else { L[10] = [t(1, 'PREV', 'w', true), r('NEXT ', 'w', true)]; L[11] = [t(0, '<PHASE'), r('PHASE>')]; hot.L6 = { id: 'PREV', fn: () => go(prev) }; }
    hot.R6 = { id: 'NEXT', fn: () => go(next) };
    return { title: [mid(name, active ? 'g' : 'w')], L, hot };
  }
  /* 計画書どおりに離陸して、秋田の先まで飛んだ状態を作る */
  function cruise(x) {
    const q = fresh(), isa = Math.round(15 - Math.min(+x.fl, 361) * .19812);
    q.co = { from: x.from, to: x.to, altn: x.altn, flt: x.flt, ci: x.ci, fl: x.fl, temp: String(isa) }; q.act = expected(x);
    q.wt = { zfw: x.zfw, cg: x.cg, block: x.block }; q.pf = { v1: x.v1, vr: x.vr, v2: x.v2, flap: x.flap, ths: x.ths, flex: x.flex };
    q.ap = { conf: 'FULL' }; q.ph = { at: q.act.legs.findIndex(l => l.id === 'AKITA'), f: .35, t0: 90 }; q.page = 'FPLN'; return q;
  }
  const SIDok = p => p.from === 'RJBB';
  function put(p, i) {
    const id = S.sp; if (!W[id] || /^RJ/.test(id)) return say('NOT IN DATA BASE'); take();
    const j = p.legs.findIndex((l, n) => n >= i && l.id === id);
    if (j >= 0) { p.legs.splice(i, j - i); if (p.legs[i - 1] && !isD(p.legs[i - 1])) p.legs[i].fr = p.legs[i - 1].id; }
    else { const b = p.legs[i - 1]; p.legs.splice(i, 0, { k: 'wpt', id, seg: 'ENR', via: '', alt: '', fr: b && !isD(b) ? b.id : '' }, DISC()); }
    tidy(p); S.ev = 'tmpy';
  }

  function screen() {
    const keep = S.note, q = PAGES[S.page](); S.note = keep || S.note;
    const L = []; for (let i = 0; i < 12; i++) L[i] = (q.L[i] || []).filter(x => x[1]);
    const sp = S.msg ? [[0, S.msg, AMBER.includes(S.msg) ? 'a' : 'w', false]] : S.clr ? [[0, 'CLR', 'w', false]] : S.sp ? [[0, S.sp, 'w', false]] : [];
    return { ...q, rows: [q.title, ...L, sp] };
  }
  const PK = { INIT: () => go('INIT'), DATA: () => go('DATA'), FPLN: () => go('FPLN', { off: 0 }), MENU: () => go('MENU'), SEC: () => go('SECI'), RADNAV: () => go('RADNAV'), PERF: () => go(S.ph ? 'PCRZ' : 'PERF') };
  const LATER = { DIR: 'DIR（途中の地点への直行）は飛行中に使うキーです。', PROG: 'PROG（飛行の進みぐあい）は、飛行中に見るページです。', FUEL: 'FUEL PRED（燃料の予測）は、エンジンをかけたあとに使うページです。出発前は、INITの2ページ目を使います。', ATC: 'ATC COMM（管制とのデータ通信）は、この練習では使いません。', OVFY: 'OVFYは「必ず真上を通る地点」にする印です。今回は使いません。' };

  function press(k) {
    S.note = ''; S.ev = ''; S.keys++;
    if (S.ph && k === 'INIT') { note('INITは、おもに出発前に使うページです。この教材では飛行中は開きません。燃料の予測はFUEL PREDで見ます。'); return S; }
    if (PK[k]) { S.ctx = ''; if (S.tmp && k !== 'FPLN') note('仮の計画（TMPY）が残っています。F-PLNに戻ってINSERTかERASEを選びましょう。'); PK[k](); return S; }
    if (S.ph && k === 'FUEL') { S.ctx = ''; go('FUELP'); return S; }
    if (LATER[k]) { note(LATER[k]); return S; }
    if (k === 'CLRALL') { S.msg = ''; S.sp = ''; S.clr = false; return S; }
    if (k === 'CLR') { if (S.msg) S.msg = ''; else if (S.clr) S.clr = false; else if (S.sp) S.sp = S.sp.slice(0, -1); else S.clr = true; return S; }
    if (/^[LR][1-6]$/.test(k)) {
      const h = screen().hot[k]; S.note = '';
      if (S.msg) S.msg = '';
      if (!h) { if (S.sp || S.clr) { S.clr = false; say('NOT ALLOWED'); } return S; }
      if ((S.sp || S.clr) && !h.entry) { S.clr = false; say('NOT ALLOWED'); return S; }
      h.fn(); return S;
    }
    if (k === 'UP' || k === 'DOWN') {
      const q = screen(); if (q.scroll) S.off = Math.max(0, Math.min(q.scroll, S.off + (k === 'UP' ? 1 : -1))); return S;
    }
    if (k === 'LEFT' || k === 'RIGHT') { const q = screen(); S.note = ''; if (q.flip) q.flip(); else if (q.pages) S.pg = S.pg === 2 ? 1 : (S.pg + 1) % q.pages; else if (q.right) note(q.right); return S; }
    if (k === 'AIRPORT') { const p = W2(); if (p) { if (S.page !== 'FPLN') go('FPLN', { off: 0 }); else { const n = planRows().length - 4; S.off = S.off < n ? n : 0; } } return S; }
    S.msg = ''; S.clr = false;
    if (k === 'SIGN') { const e = S.sp.slice(-1); S.sp = e === '-' ? S.sp.slice(0, -1) + '+' : e === '+' ? S.sp.slice(0, -1) + '-' : S.sp + '-'; }
    else if (S.sp.length < 22) S.sp += k === 'SP' ? ' ' : k;
    return S;
  }

  /* ---- 採点 ---- */
  function expected(x) { const p = newPlan(x.from, x.to); setDep(p, { rwy: x.rwy, sid: x.sid, trn: x.trn }); const i = p.legs.findIndex(l => l.id === x.trn); insertAir(p, i, x.air.map(([via, to]) => ({ via, to }))); setArr(p, { app: x.app, via: x.via, star: x.star }); return p; }
  function gradeArr(x) {
    const a = S.ap, o = [], add = (id, name, got, want, ok, where) => o.push({ id, name, got: got || '未入力', want, ok, where });
    add('qnh', '気圧 QNH', a.qnh, x.qnh, a.qnh === x.qnh, 'PERF APPR 1L'); add('temp', '気温', a.temp, x.temp, a.temp === x.temp, 'PERF APPR 2L');
    add('wind', '風', a.wind, x.wind, a.wind === x.wind, 'PERF APPR 3L'); add('baro', '決心高度', a.baro, x.baro, a.baro === x.baro, 'PERF APPR 2R');
    add('conf', '着陸のフラップ', S.ph ? a.conf : '', x.conf, !!S.ph && a.conf === x.conf, 'PERF APPR 4R・5R');
    add('app', '進入方式', S.act && S.act.app, x.app, !!S.act && S.act.app === x.app && !discs(S.act) && !S.tmp, 'F-PLN → ARRIVAL');
    return o;
  }
  function grade(x, all) {
    const c = S.co, p = S.act, e = expected(x), enr = q => q.legs.filter(l => l.seg === 'ENR').map(l => l.id).join(' '), o = [];
    const add = (id, name, got, want, ok, where) => o.push({ id, name, got: got || '未入力', want, ok, where });
    add('fromto', '出発地／目的地', c.from && c.from + '/' + c.to, x.from + '/' + x.to, c.from === x.from && c.to === x.to, 'INIT A 1R');
    add('altn', '代替空港', c.altn, x.altn, c.altn === x.altn, 'INIT A 2L');
    add('flt', '便名', c.flt, x.flt, c.flt === x.flt, 'INIT A 3L');
    add('ci', 'コストインデックス', c.ci, x.ci, c.ci === x.ci, 'INIT A 5L');
    add('fl', '巡航高度', c.fl && 'FL' + c.fl, 'FL' + x.fl, c.fl === x.fl, 'INIT A 6L');
    const q = p || {};
    add('rwy', '離陸する滑走路', q.rwy, x.rwy, q.rwy === x.rwy, 'F-PLN → DEPARTURE');
    add('sid', '出発経路', [q.sid, q.trn].filter(Boolean).join(' / '), x.sid + ' / ' + x.trn, q.sid === x.sid && q.trn === x.trn, 'F-PLN → DEPARTURE');
    const air = p ? p.legs.filter(l => l.seg === 'ENR' && l.via).reduce((a, l) => { if (a.length && a[a.length - 1][0] === l.via) a[a.length - 1][1] = l.id; else a.push([l.via, l.id]); return a; }, []).map(a => a.join(' ')).join(' ') : '';
    add('air', '航空路', air, x.air.map(a => a.join(' ')).join(' '), !!p && enr(p) === enr(e), 'F-PLN → AIRWAYS');
    add('app', '進入方式', [q.app, q.via && 'VIA ' + q.via].filter(Boolean).join(' '), x.app + (x.via ? ' VIA ' + x.via : ''), q.app === x.app && (q.via || '') === x.via, 'F-PLN → ARRIVAL');
    add('star', '到着経路', q.star, x.star, q.star === x.star, 'F-PLN → ARRIVAL');
    const n = p ? discs(p) : 0;
    add('disc', '経路の切れ目', !p ? '' : n ? n + 'か所' : 'なし', 'なし', !!p && !n, 'F-PLN');
    if (all) {
      const s = S.sec, w = S.wt, f = S.pf;
      add('sec', '予備の計画', s ? (s.rwy || '---') + ' / ' + (s.sid || '---') : '', x.sec + ' / ' + x.sid, !!s && s.rwy === x.sec && s.sid === x.sid && s.trn === x.trn && !discs(s), 'SEC F-PLN');
      add('vor2', 'VOR2', S.nav.vor2, x.vor2, S.nav.vor2 === x.vor2, 'RAD NAV 1R');
      add('zfw', '燃料を除いた重さと重心', [w.zfw, w.cg].filter(Boolean).join('/'), x.zfw + '/' + x.cg, w.zfw === x.zfw && w.cg === x.cg, 'INIT B 1R');
      add('block', '搭載燃料', w.block, x.block, w.block === x.block, 'INIT B 2R');
      add('v', '離陸速度 V1・VR・V2', [f.v1, f.vr, f.v2].some(Boolean) ? [f.v1, f.vr, f.v2].map(q => q || '---').join('/') : '', [x.v1, x.vr, x.v2].join('/'), f.v1 === x.v1 && f.vr === x.vr && f.v2 === x.v2, 'PERF 1L〜3L');
      add('flap', 'フラップと水平尾翼', f.flap || f.ths ? (f.flap || '-') + '/' + (f.ths || '---') : '', x.flap + '/' + x.ths, f.flap === x.flap && f.ths === x.ths, 'PERF 3R');
      add('flex', 'FLEXの温度', f.flex, x.flex, f.flex === x.flex, 'PERF 4R');
    }
    if (S.tmp) add('tmp', '仮の計画（TMPY）', '残っている', 'INSERTで確定', false, 'F-PLN 6R');
    return o;
  }
  return { get S() { return S; }, load: o => { S = copy(o); }, fresh, copy, press, screen, planRows, plan: W2, total, direct, left, here, land, cruise, gradeArr, fuel, speeds, hm, discs, legDist, expected, grade, isD };
})();
if (typeof module !== 'undefined') module.exports = FMS;
