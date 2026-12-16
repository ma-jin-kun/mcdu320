'use strict';
/* 実機にはない補助の図。重さと燃料（INIT B用）と、離陸（PERF用） */
const AID = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" fill="${o.c || '#e8edf2'}" font-size="${o.s || 13}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.b ? ' font-weight="700"' : ''}>${esc(s)}</text>`;
  const bg = '<rect width="400" height="400" fill="#05070a"/>';
  const PART = [['trip', '飛行 TRIP', '#4fd8ff'], ['rsv', '予備 RTE RSV', '#a88bff'], ['alt', '代替空港まで ALTN', '#ff9ecb'], ['fin', '上空待機30分 FINAL', '#ffe94a'], ['taxi', '地上走行 TAXI', '#9aa9b5'], ['extra', '余り EXTRA', '#2fe36b']];

  function weight() {
    const w = FMS.S.wt, f = FMS.fuel(FMS.S.act), k = f && f.tow ? f : null, M = NAV.LIM; let h = bg + tx(12, 24, '重さと上限（トン）', { s: 15, b: 1 });
    [['燃料なし ZFW', w.zfw ? +w.zfw : 0, M.zfw], ['離陸のとき TOW', k ? k.tow : 0, M.tow], ['着陸のとき LW', k ? k.lw : 0, M.lw]].forEach(([n, v, m], i) => {
      const y = 50 + i * 42, W = 376, ok = v <= m; h += tx(12, y, n) + tx(388, y, (v ? v.toFixed(1) : '---') + ' ／ 上限 ' + m.toFixed(1), { a: 'end', c: v && !ok ? '#ff8a7a' : '#e8edf2' });
      h += `<rect x="12" y="${y + 7}" width="${W}" height="12" rx="3" fill="#1c2730"/>${v ? `<rect x="12" y="${y + 7}" width="${(W * Math.min(1, v / m)).toFixed(1)}" height="12" rx="3" fill="${ok ? '#7f95a6' : '#e0523f'}"/>` : ''}`;
    });
    h += tx(12, 196, '搭載燃料 BLOCK ' + (w.block || '---') + ' の使いみち', { s: 15, b: 1 });
    if (k) {
      const T = Math.max(+w.block, k.need); let x = 12;
      PART.forEach(([q, , c]) => { const v = Math.max(0, k[q]), W = 376 * v / T; if (W > .5) h += `<rect x="${x.toFixed(1)}" y="208" width="${Math.max(1, W - 1).toFixed(1)}" height="24" fill="${c}"/>`; x += W; });
      PART.forEach(([q, n, c], i) => { const y = 258 + i * 23; h += `<rect x="12" y="${y - 11}" width="13" height="13" rx="2" fill="${c}"/>` + tx(34, y, n) + tx(388, y, k[q].toFixed(1), { a: 'end', c: q === 'extra' && k.extra < 0 ? '#ff8a7a' : '#e8edf2' }); });
    } else h += `<rect x="12" y="208" width="376" height="24" rx="3" fill="#1c2730"/>` + tx(12, 262, w.zfw ? '搭載燃料を入れると、内わけが出ます' : '重さと燃料を入れると、ここに出ます', { c: '#a9b8c4' });
    return h;
  }

  function takeoff() {
    const f = FMS.S.pf, rw = FMS.S.act && FMS.S.act.rwy, len = rw ? NAV.RWY.RJBB[rw][0].toLocaleString('ja-JP') + ' m' : ''; let h = bg + tx(12, 24, '離陸の流れ' + (rw ? `（滑走路${rw}・${len}）` : ''), { s: 15, b: 1 });
    h += '<rect x="12" y="170" width="300" height="12" fill="#59666f"/><path d="M20 176H306" stroke="#e8edf2" stroke-width="1.5" stroke-dasharray="14 10"/><path d="M312 176H388" stroke="#2c3a44" stroke-width="12"/>';
    h += '<path d="M24 162H208C262 160 300 130 372 62" fill="none" stroke="#2fe36b" stroke-width="2.2" stroke-dasharray="7 5"/>';
    h += '<g transform="translate(360 72) rotate(-40)" fill="#f2f5f7"><path d="M-16 0c0-3 4-4 8-4h14c6 0 10 2 12 4c-2 2-6 4-12 4h-14c-4 0-8-1-8-4z"/><path d="M-2 0l-8 11h4l10-11zM-14-2l-4-8h4l6 8z"/></g>';
    [['V1', f.v1, 150, 161], ['VR', f.vr, 208, 161], ['V2', f.v2, 276, 141]].forEach(([n, v, x, y]) => { h += `<path d="M${x} ${y}V112" stroke="#4fd8ff" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4" fill="#4fd8ff"/>` + tx(x, 104, n, { a: 'middle', c: '#4fd8ff', b: 1, s: 14 }) + tx(x, 88, v || '---', { a: 'middle', s: 14 }); });
    [['V1', 'ここを過ぎたら、止まらずに離陸を続ける'], ['VR', '操縦桿を引いて、機首を上げ始める'], ['V2', 'エンジンが1つ止まっても、安全に上がれる']].forEach(([n, d], i) => { h += tx(12, 218 + i * 24, n, { c: '#4fd8ff', b: 1 }) + tx(42, 218 + i * 24, d); });
    h += '<path d="M12 284H388" stroke="#2c3a44"/>' + tx(12, 310, 'フラップ') + tx(150, 310, f.flap ? f.flap + '（翼を広げて、低い速度で浮く）' : '---') + tx(12, 334, '水平尾翼 THS') + tx(150, 334, f.ths ? f.ths + '（重心に合わせた角度）' : '---') + tx(12, 358, 'FLEXの温度') + tx(150, 358, f.flex ? f.flex + '℃のつもりで、推力を控えめに' : '---');
    return h + tx(12, 386, '位置は、わかりやすくした模式図です', { c: '#a9b8c4', s: 12 });
  }
  function approach() {
    const a = FMS.S.ap, v = FMS.land(), p = FMS.S.act, g = p && NAV.APP[p.app]; let h = bg + tx(12, 24, '進入の流れ' + (g ? `（新千歳・滑走路${g.rwy}）` : ''), { s: 15, b: 1 });
    h += '<path d="M12 218H388" stroke="#2c3a44" stroke-width="2"/><rect x="322" y="212" width="66" height="9" fill="#7c8993"/><path d="M24 62L334 212" stroke="#2fe36b" stroke-width="2.2" stroke-dasharray="7 5" fill="none"/>';
    h += '<path d="M280 186C312 196 340 176 372 128" fill="none" stroke="#ffb02e" stroke-width="1.8" stroke-dasharray="5 4"/><path d="M372 128l-1 10l-8-5z" fill="#ffb02e"/><circle cx="280" cy="186" r="4.5" fill="#4fd8ff"/><path d="M280 186L246 200" stroke="#4fd8ff"/>';
    h += '<g transform="translate(84 91) rotate(26)" fill="#f2f5f7"><path d="M-16 0c0-3 4-4 8-4h14c6 0 10 2 12 4c-2 2-6 4-12 4h-14c-4 0-8-1-8-4z"/><path d="M-2 0l-8 11h4l10-11zM-14-2l-4-8h4l6 8z"/></g>';
    h += tx(242, 206, '決心高度 ' + (a.baro ? a.baro + ' ft' : '---'), { a: 'end', c: '#4fd8ff', b: 1 }) + tx(388, 118, '見えなければ上昇', { a: 'end', c: '#ffb02e' }) + tx(388, 238, '滑走路が見えれば着陸', { a: 'end' });
    if (a.wind) h += '<path d="M232 60H178M178 60l9-5v10z" stroke="#e8edf2" fill="#e8edf2" stroke-width="1.5"/>' + tx(240, 65, '風 ' + a.wind.replace('/', '°/') + ' kt');
    h += tx(12, 268, '着陸の速度 VAPP の決まり方', { s: 15, b: 1 });
    if (v) {
      const box = (x, w, n, q, c) => `<rect x="${x}" y="280" width="${w}" height="44" rx="5" fill="#1c2730" stroke="${c}"/>` + tx(x + w / 2, 297, n, { a: 'middle', s: 12 }) + tx(x + w / 2, 316, q, { a: 'middle', s: 16, b: 1, c });
      h += box(12, 104, 'VLS', v.vls, '#2fe36b') + tx(130, 308, '＋', { a: 'middle', s: 17 }) + box(144, 104, '風の分', v.add, '#ffe94a') + tx(262, 308, '＝', { a: 'middle', s: 17 }) + box(276, 112, 'VAPP', v.vls + v.add, '#4fd8ff');
      const b = Math.round(v.hw / 3); h += tx(12, 346, a.wind ? `向かい風 約${Math.round(v.hw)} ÷ 3 ＝ ${b}` + (b < 5 ? ' → 最低の5を足す' : b > 15 ? ' → 最大の15を足す' : '（最低5、最大15）') : '風を入れるまでは、最低の5だけを足している');
    }
    h += tx(12, 368, `フラップ ${a.conf || '---'}　QNH ${a.qnh || '---'}　気温 ${a.temp ? a.temp + '℃' : '---'}`);
    return h + tx(12, 390, '高さと角度は、わかりやすくした模式図です', { c: '#a9b8c4', s: 12 });
  }
  const NAME = { app: '進入の図', fuel: '重さと燃料の図', to: '離陸の図' };
  return { draw(svg, v) { svg.innerHTML = v === 'fuel' ? weight() : v === 'app' ? approach() : takeoff(); svg.setAttribute('aria-label', NAME[v]); } };
})();
