'use strict';
/* 操縦席のパネルの図。配置は FlyByWire の操縦席の案内図をもとに簡略化した模式図。
   各部品は data-c に id を持ち、押すと名前と働きが出る */
const PANELS = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const W = '#f2f5f7', DIM = '#a9b7c1', FACE = '#5b6f7c', EDGE = '#34434d', BTN = '#1b2126', OFFC = '#3a464e';
  const LT = { g: '#2fe36b', b: '#4fd8ff', a: '#ffb02e', w: '#f2f5f7', r: '#ff4d4d' };
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 10}" fill="${o.c || W}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.b ? ' font-weight="700"' : ''}${o.f ? ` font-family="${o.f}"` : ''}>${esc(s)}</text>`;

  /* 部品の一覧：[パネル, 表示の名前, 日本語の名前, 働き, 状態のキー] */
  const CAT = {
    calls: ['ovhd', 'CALLS  ALL', '客室の呼び出し', '押すと、客室の前と後ろの乗務員をまとめて呼び出す。A320neoでは、客室の準備ができるとECAMにCABIN READYが出る。'],
    pack1: ['ovhd', 'PACK 1', '空調装置 1', 'エンジンから取った空気を冷やして客室へ送る装置。押すとOFFが点いて止まる。', 'pack1'],
    pack2: ['ovhd', 'PACK 2', '空調装置 2', 'エンジンから取った空気を冷やして客室へ送る装置。押すとOFFが点いて止まる。', 'pack2'],
    wai: ['ovhd', 'WING ANTI ICE', '翼の防氷', '翼の前の縁を温めて、氷がつかないようにする。', 'wai'],
    eai1: ['ovhd', 'ENG 1 ANTI ICE', 'エンジン1の防氷', 'エンジンの入口を温めて、氷がつかないようにする。', 'eai1'],
    eai2: ['ovhd', 'ENG 2 ANTI ICE', 'エンジン2の防氷', 'エンジンの入口を温めて、氷がつかないようにする。', 'eai2'],
    strobe: ['ovhd', 'STROBE', '閃光灯（ストロボ）', '翼の先と尾にある白い閃光灯。AUTOでは、脚が地面を離れると光る。滑走路に入るときにONにする。', 'strobe'],
    beacon: ['ovhd', 'BEACON', '衝突防止灯', '胴体の上と下の赤い点滅灯。エンジンが回っていることを地上の人に知らせる。', 'beacon'],
    wing: ['ovhd', 'WING', '翼の照明', '翼の前の縁とエンジンの入口を照らし、氷がついていないか見る。', 'wing'],
    navlogo: ['ovhd', 'NAV & LOGO', '航空灯とロゴの照明', '翼の先の赤・緑の灯りと、尾の会社のロゴを照らす灯り。電源が入ったらつけておく。', 'navlogo'],
    rwyto: ['ovhd', 'RWY TURN OFF', '滑走路離脱灯', '前脚にある、斜め前を照らす灯り。曲がって滑走路から出るときに使う。脚を上げると自動で消える。', 'rwyto'],
    landL: ['ovhd', 'LAND L', '着陸灯（左）', '翼の下から出てくる強い灯り。ONで出して点ける。OFFは消すだけ、RETRACTは消してしまう。', 'landL'],
    landR: ['ovhd', 'LAND R', '着陸灯（右）', '翼の下から出てくる強い灯り。ONで出して点ける。OFFは消すだけ、RETRACTは消してしまう。', 'landR'],
    nose: ['ovhd', 'NOSE', '前脚の灯り', 'T.O.で離陸灯とタキシー灯の両方、TAXIでタキシー灯だけが点く。', 'nose'],
    apuM: ['ovhd', 'APU MASTER SW', 'APUの主スイッチ', '尾にある小さなエンジン（APU）に電源を入れる。続けてSTARTを押すと始動する。', 'apuM'],
    apuS: ['ovhd', 'APU START', 'APUの始動', 'MASTER SWのあとに押すと、APUが回り始める。', 'apuS'],
    seat: ['ovhd', 'SEAT BELTS', 'シートベルトのサイン', '客室のシートベルトのサインを点ける。チャイムが鳴る。', 'seat'],
    nosmk: ['ovhd', 'NO SMOKING', '禁煙のサイン', 'AUTOでは、脚を下ろすと点き、上げると消える。', 'nosmk'],
    emer: ['ovhd', 'EMER EXIT LT', '非常口の灯り', 'ARMにしておくと、電気が止まったとき自動で非常口の灯りが点く。', 'emer'],
    mwarn: ['glare', 'MASTER WARN', '主警報', '危ない警告のとき赤く点滅し、音が鳴る。押すと消える。'],
    mcaut: ['glare', 'MASTER CAUT', '主注意', '注意が必要なとき黄色に点き、チャイムが鳴る。'],
    autoland: ['glare', 'AUTO LAND', '自動着陸の警告灯', '200 ftより下の自動着陸で、自動操縦が切れたり電波の線から外れたりすると赤く点滅する。'],
    chrono: ['glare', 'CHRONO', 'ストップウォッチ', '押すとNDに経過時間が出る。2回目で止まり、3回目で消える。'],
    baro: ['glare', 'BARO', '高度計の気圧のつまみ', '回すと気圧の値が変わる。引くとSTD（標準の気圧）、押すとQNH（空港の気圧）に戻る。', 'baro'],
    fd: ['glare', 'FD', 'フライトディレクター', 'PFDに、機首をどこへ向ければよいかの目印（緑の十字）を出す。', 'fd'],
    ls: ['glare', 'LS', 'ILSの目盛り', 'PFDに、ILSの線からのずれを表す目盛りを出す。', 'ls'],
    cstr: ['glare', 'CSTR', '高度の制約の表示', 'NDの地点の横に、高度の制約を出す。', 'cstr'],
    ndmode: ['glare', 'ND MODE', 'NDの表示の形', 'ARC（前だけ扇形）、PLAN（北が上の地図）などを選ぶ。', 'ndmode'],
    ndrange: ['glare', 'ND RANGE', 'NDの縮尺', 'NDに表示する距離（海里）を選ぶ。', 'ndrange'],
    spd: ['glare', 'SPD', '速度のつまみと窓', '押すとFMSが速度を決める（窓が---と点）。引くと、窓の数字の速度で飛ぶ。', 'spd'],
    hdg: ['glare', 'HDG', '機首の方位のつまみと窓', '押すとFMSの経路をたどる（NAV）。引くと、窓の方位へ向く。', 'hdg'],
    alt: ['glare', 'ALT', '高度のつまみと窓', '回して目標の高度を合わせる。押すとFMSにまかせて上昇・降下（制約を守る）、引くと制約を気にせず上昇・降下。', 'alt'],
    vs: ['glare', 'V/S', '昇降率のつまみ', '1分間に何フィート上昇・降下するかを決める。', 'vs'],
    loc: ['glare', 'LOC', 'ローカライザー', 'ILSの横の線（滑走路の延長線）だけをとらえる。', 'loc'],
    ap1: ['glare', 'AP1', '自動操縦 1', '押すと自動操縦が入り、緑の線が点く。もう一度押すと切れる。', 'ap1'],
    ap2: ['glare', 'AP2', '自動操縦 2', '自動着陸では、AP1とAP2の両方を入れる。', 'ap2'],
    athr: ['glare', 'A/THR', '自動推力', '推力を自動で調整する装置。離陸で推力レバーを進めると準備され、CLに戻すと働き始める。', 'athr'],
    appr: ['glare', 'APPR', '進入', 'ILSの横（LOC）と縦（G/S）の両方をとらえる準備をする。', 'appr'],
    exped: ['glare', 'EXPED', '急いで上昇・降下', 'いちばん急な角度で目標の高度へ向かう。'],
    pfd: ['main', 'PFD', '主飛行表示', 'いちばん上がFMA（自動の装置がいま何をしているか）。左に速度、まん中に姿勢、右に高度。'],
    nd: ['main', 'ND', '航法表示', '経路、地点、まわりの飛行機（TCAS）、雨雲などを地図のように出す。'],
    ewd: ['main', 'E/WD', 'エンジンと警告の表示', 'ECAMの上の画面。エンジンの回転（N1）と、離陸・着陸の準備の一覧（T.O・LDGメモ）、警告が出る。'],
    sd: ['main', 'SD', 'システムの表示', 'ECAMの下の画面。脚・ブレーキ（WHEEL）、燃料などの図を出す。'],
    askid: ['main', 'A/SKID & N/W STRG', 'アンチスキッドと前輪の操向', 'ブレーキで車輪が止まって滑らないようにする装置と、前輪のハンドル。ふつうはON。', 'askid'],
    abrk: ['main', 'AUTO/BRK', '自動ブレーキ', 'LO・MED・MAXで強さを選ぶ。選ぶと青いONが点き、効き始めると緑のDECELが点く。MAXは離陸をやめたときだけに使う。', 'abrk'],
    brkfan: ['main', 'BRK FAN', 'ブレーキの冷却ファン', 'ブレーキが熱くなったとき、ファンで冷やす。', 'brkfan'],
    gear: ['main', 'L/G LEVER', '脚のレバー', 'UPで脚を上げ、DOWNで下ろす。脚が下りて固定されると、緑の三角が点く。', 'gear'],
    mcdu1: ['ped', 'MCDU', '飛行計画の入力装置', 'MCDU教室で練習した装置。FMSに経路や離陸・着陸の値を入れる。'],
    toconf: ['ped', 'T.O CONFIG', '離陸の形の点検', '押すと、離陸の推力を出したつもりで、フラップ・スポイラー・ブレーキなどが正しいかを調べる。'],
    wheel: ['ped', 'WHEEL', 'WHEELのページ', 'SDに脚とブレーキのページを出す。'],
    thr: ['ped', 'THRUST LEVERS', '推力レバー', '段（ノッチ）は前からTOGA・FLX/MCT・CL・IDLE。IDLEより手前へ引くと逆推力。赤いボタンは自動推力を切る。', 'thr'],
    sb: ['ped', 'SPEED BRAKE', 'スピードブレーキ', '空中では押し下げて手前に引くと、翼の上の板が立って減速する。RETの位置で引き上げるとARM（接地や離陸の中止で自動で全部立つ準備）。', 'sb'],
    flaps: ['ped', 'FLAPS', 'フラップレバー', '0・1・2・3・FULLの5段。数字が大きいほど翼が広がり、遅い速度で飛べる。', 'flaps'],
    eng1: ['ped', 'ENG 1 MASTER', 'エンジン1の主スイッチ', 'ONでエンジンに燃料が送られ、始動する。OFFで止まる。', 'eng1'],
    eng2: ['ped', 'ENG 2 MASTER', 'エンジン2の主スイッチ', 'ONでエンジンに燃料が送られ、始動する。OFFで止まる。', 'eng2'],
    engmode: ['ped', 'ENG MODE', 'エンジンの点火', 'ふつうはNORM。始動のときと、大雨や着氷のときはIGN START。', 'engmode'],
    wxr: ['ped', 'WXR SYS', '気象レーダー', '雨雲をNDに出す。1か2で使う系統を選ぶ。', 'wxr'],
    pws: ['ped', 'PWS', '風の急変の予測', '離陸・着陸の近くで、急な風の変化（ウィンドシア）を前もって知らせる。', 'pws'],
    xpdr: ['ped', 'XPDR', 'トランスポンダー', '管制のレーダーに、自分の識別番号と高度を知らせる装置。ふつうはAUTO。', 'xpdr'],
    altrpt: ['ped', 'ALT RPTG', '高度の送信', 'ONで高度を管制とまわりの飛行機に送る。', 'altrpt'],
    tcas: ['ped', 'TCAS', '衝突防止装置', 'まわりの飛行機を見張る。TAは注意だけ、TA/RAは「上昇せよ」などの回避の指示まで出す。', 'tcas'],
    traffic: ['ped', 'TCAS 表示の範囲', 'TCASの表示', 'THRT（危ない機だけ）、ALL、ABV（上を広く）、BLW（下を広く）。', 'traffic'],
    pbrk: ['ped', 'PARK BRK', 'パーキングブレーキ', 'ハンドルを引いて右へ回すとかかり、左へ戻すと外れる。', 'pbrk'],
    efb: ['side', 'flyPad', '電子のフライトバッグ', 'FlyByWireのタブレット。左の窓ぎわにある。Checklistsのページで、チェックリストを開ける。'],
    stick: ['side', 'SIDESTICK', 'サイドスティック（操縦桿）', '前へ倒すと機首が下がり、引くと上がる。手を離すと真ん中に戻る。', 'stick'],
    tko: ['side', 'TAKEOVER', '自動操縦を切るボタン', 'サイドスティックの赤いボタン。押すと自動操縦が切れる。'],
    tiller: ['side', 'TILLER', 'ティラー（前輪のハンドル）', '地上で大きく曲がるときに回す。'],
    pedal: ['side', 'RUDDER PEDALS', 'ラダーペダル', '下の方を踏むと方向舵（向き）、上の方を踏むとブレーキ。', 'brake']
  };
  const PN = { ovhd: '頭上パネル', glare: 'グレアシールド', main: '計器盤', ped: 'ペデスタル', side: '操縦桿・足元・flyPad' };
  const VB = { ovhd: [760, 480], glare: [760, 210], main: [760, 360], ped: [760, 560], side: [760, 340] };

  /* ---- 部品の形 ---- */
  const BB = {}, DEF = { ovhd: [], glare: [], main: [], ped: [], side: [] };
  const add = (p, o) => { DEF[p].push(o); if (o.id) BB[o.id] = o.bb; return o; };
  const face = (p, x, y, w, h, t) => add(p, { k: 'face', x, y, w, h, t });
  const dim = (p, x, y, w, h, t) => add(p, { k: 'dim', x, y, w, h, t });
  /* 縦に動くトグルスイッチ */
  const tog = (p, id, cx, y, t, pos, key = id) => {
    const n = pos.length, step = n === 2 ? 32 : n === 3 ? 20 : 17, h = 16 + step * (n - 1) + 16, fs = t.length > 10 ? 8 : t.length > 7 ? 8.6 : 9.4;
    const L = Math.min(cx - 16, cx + 12 - t.length * fs * .3), R = Math.max(cx + 30, cx + 12 + t.length * fs * .3);
    return add(p, { k: 'tog', id, cx, y, t, pos, key, step, h, bb: [Math.round(L), y - 2, Math.round(R - L), h + 6] });
  };
  /* 押しボタン。lt(st) で [上の文字, 色|null, 下の文字, 色|null] */
  const pb = (p, id, x, y, w, h, t, lt, o = {}) => add(p, { k: 'pb', id, x, y, w, h, t, lt, o, bb: [x - 6, y - (t ? 16 : 4), w + 12, h + (t ? 20 : 8)] });
  const knob = (p, id, cx, cy, r, t) => add(p, { k: 'knob', id, cx, cy, r, t, bb: [cx - r - 4, cy - r - 4, 2 * r + 8, 2 * r + 20] });
  const fn = (p, id, bb, draw) => add(p, { k: 'fn', id, bb, draw });

  /* ===== 頭上パネル ===== */
  {
    const P = 'ovhd';
    dim(P, 8, 8, 132, 64, 'ADIRS'); dim(P, 8, 76, 132, 70, 'F/CTL・EVAC・EMER ELEC'); dim(P, 8, 150, 132, 80, 'GPWS・RCDR・OXYGEN');
    face(P, 8, 234, 132, 100, 'CALLS');
    ['MECH', 'FWD', 'AFT'].forEach((s, i) => pb(P, null, 18 + i * 40, 258, 32, 22, '', () => [s, null, '', null], { inner: 1 }));
    pb(P, 'calls', 22, 296, 52, 28, '', () => ['ALL', null, '', null], { inner: 1, big: 1 });
    pb(P, null, 86, 296, 42, 28, '', () => ['EMER', null, '', null], { inner: 1 });
    dim(P, 8, 338, 132, 134, 'WIPER');
    dim(P, 620, 8, 132, 150, '3rd ACP・F/CTL'); dim(P, 620, 162, 132, 130, 'CARGO・VENT・ENG MAN START'); dim(P, 620, 296, 132, 176, 'WIPER');
    dim(P, 148, 8, 464, 40, 'FIRE'); dim(P, 148, 52, 464, 36, 'HYD'); dim(P, 148, 92, 464, 36, 'FUEL'); dim(P, 148, 132, 464, 50, 'ELEC');
    face(P, 148, 186, 464, 66, 'AIR COND');
    const off = k => st => ['FAULT', null, 'OFF', st[k] === 'OFF' ? 'w' : null];
    pb(P, 'pack1', 196, 210, 42, 32, 'PACK 1', off('pack1')); pb(P, 'pack2', 522, 210, 42, 32, 'PACK 2', off('pack2'));
    [300, 380, 460].forEach((x, i) => add(P, { k: 'knob0', cx: x, cy: 226, r: 13, t: ['CKPT', 'FWD CABIN', 'AFT CABIN'][i] }));
    face(P, 148, 256, 270, 40, 'ANTI ICE');
    const on = k => st => ['FAULT', null, 'ON', st[k] === 'ON' ? 'b' : null];
    pb(P, 'wai', 232, 268, 38, 24, '', st => ['WING', null, 'ON', st.wai === 'ON' ? 'b' : null], { inner: 2 });
    pb(P, 'eai1', 288, 268, 38, 24, '', st => ['ENG 1', null, 'ON', st.eai1 === 'ON' ? 'b' : null], { inner: 2 });
    pb(P, 'eai2', 344, 268, 38, 24, '', st => ['ENG 2', null, 'ON', st.eai2 === 'ON' ? 'b' : null], { inner: 2 });
    dim(P, 422, 256, 190, 40, 'CAB PRESS');
    face(P, 148, 300, 248, 172, 'EXT LT');
    tog(P, 'strobe', 178, 318, 'STROBE', ['ON', 'AUTO', 'OFF']); tog(P, 'beacon', 236, 318, 'BEACON', ['ON', 'OFF']);
    tog(P, 'wing', 294, 318, 'WING', ['ON', 'OFF']); tog(P, 'navlogo', 352, 318, 'NAV&LOGO', ['2', '1', 'OFF']);
    tog(P, 'rwyto', 178, 398, 'RWY T/OFF', ['ON', 'OFF']); tog(P, 'landL', 236, 398, 'LAND L', ['ON', 'OFF', 'RETRACT']);
    tog(P, 'landR', 294, 398, 'LAND R', ['ON', 'OFF', 'RETRACT']); tog(P, 'nose', 352, 398, 'NOSE', ['T.O.', 'TAXI', 'OFF']);
    face(P, 400, 300, 40, 172, 'APU');
    pb(P, 'apuM', 404, 334, 32, 30, 'MASTER', st => ['FAULT', null, 'ON', st.apuM === 'ON' ? 'b' : null]);
    pb(P, 'apuS', 404, 398, 32, 30, 'START', st => ['', null, 'ON', st.apuS === 'ON' ? 'b' : null]);
    dim(P, 444, 300, 168, 40, 'INT LT');
    face(P, 444, 344, 168, 128, 'SIGNS');
    tog(P, 'seat', 468, 366, 'SEAT BELTS', ['ON', 'OFF']); tog(P, 'nosmk', 526, 366, 'NO SMOKING', ['ON', 'AUTO', 'OFF']);
    tog(P, 'emer', 580, 366, 'EMER EXIT', ['ON', 'ARM', 'OFF']);
  }

  /* ===== グレアシールド ===== */
  {
    const P = 'glare';
    face(P, 8, 10, 150, 190, '');
    pb(P, 'mwarn', 20, 24, 58, 40, '', () => ['MASTER', null, 'WARN', null], { inner: 1, col: 'r' });
    pb(P, 'mcaut', 86, 24, 58, 40, '', () => ['MASTER', null, 'CAUT', null], { inner: 1, col: 'a' });
    pb(P, 'autoland', 20, 76, 58, 30, '', () => ['AUTO', null, 'LAND', null], { inner: 1, col: 'r' });
    pb(P, null, 86, 76, 58, 30, '', () => ['SIDE STICK', null, 'PRIORITY', null], { inner: 1 });
    pb(P, 'chrono', 20, 132, 58, 30, '', () => ['CHRONO', null, '', null], { inner: 1 });
    add(P, { k: 'knob0', cx: 115, cy: 150, r: 14, t: 'LOUD SPKR' });
    face(P, 166, 10, 186, 190, '');
    fn(P, 'baro', [172, 14, 170, 50], st => {
      const s = st.baro || 'QNH 1013';
      return `<rect x="176" y="22" width="104" height="30" rx="3" fill="#0d0f10"/>${tx(228, 43, s === 'STD' ? 'Std' : s.replace('QNH ', ''), { s: 19, c: '#ffb02e', a: 'middle', f: 'B612 Mono' })}${tx(180, 18, s === 'STD' ? 'BARO' : 'QNH', { s: 9 })}` +
        `<circle cx="314" cy="38" r="22" fill="#2b3339" stroke="#111"/><circle cx="314" cy="38" r="14" fill="#9aa7b0" stroke="#3d474e"/>${tx(296, 64, 'PULL STD', { s: 8.5, c: DIM })}`;
    });
    pb(P, 'fd', 180, 82, 40, 30, 'FD', st => ['', null, '', null], { bar: st => st.fd === 'ON' });
    pb(P, 'ls', 230, 82, 40, 30, 'LS', st => ['', null, '', null], { bar: st => st.ls === 'ON' });
    ['CSTR', 'WPT', 'VOR.D', 'NDB', 'ARPT'].forEach((s, i) => pb(P, i ? null : 'cstr', 174 + i * 35, 128, 30, 20, '', () => [s, null, '', null], { inner: 1, small: 1, bar: st => !i && st.cstr === 'ON' }));
    add(P, { k: 'rot', id: 'ndmode', cx: 214, cy: 176, r: 13, pos: ['LS', 'VOR', 'NAV', 'ARC', 'PLAN'], key: 'ndmode', bb: [180, 152, 70, 46] }); BB.ndmode = [180, 152, 70, 46];
    add(P, { k: 'rot', id: 'ndrange', cx: 306, cy: 176, r: 13, pos: ['10', '20', '40', '80', '160', '320'], key: 'ndrange', bb: [268, 152, 78, 46] }); BB.ndrange = [268, 152, 78, 46];
    face(P, 360, 10, 392, 190, '');
    const win = (id, x, w, lab, f) => fn(P, id, [x - 4, 14, w + 8, 112], st => {
      const v = f(st);
      return tx(x, 22, lab, { s: 9 }) + `<rect x="${x}" y="28" width="${w}" height="30" rx="3" fill="#0d0f10"/>${tx(x + w / 2, 50, v.t, { s: 18, c: '#ffb02e', a: 'middle', f: 'B612 Mono' })}${v.dot ? `<circle cx="${x + w - 7}" cy="43" r="3.4" fill="#ffb02e"/>` : ''}` +
        `<circle cx="${x + w / 2}" cy="88" r="17" fill="#2b3339" stroke="#111"/><circle cx="${x + w / 2}" cy="88" r="11" fill="#9aa7b0" stroke="#3d474e"/>${tx(x + w / 2, 120, 'PUSH / PULL', { s: 7.5, c: DIM, a: 'middle' })}`;
    });
    win('spd', 368, 64, 'SPD', st => st.spd === '---' ? { t: '---', dot: 1 } : { t: st.spd });
    win('hdg', 452, 64, 'HDG', st => ({ t: '---', dot: 1 }));
    win('alt', 596, 72, 'ALT', st => ({ t: /^FL/.test(st.alt) ? String(+st.alt.slice(2) * 100) : String(st.alt), dot: 1 }));
    win('vs', 684, 60, 'V/S', st => ({ t: '-----' }));
    pb(P, 'ap1', 528, 28, 28, 30, '', () => ['', null, 'AP1', null], { bar: st => st.ap1 === 'ON', inner: 3 });
    pb(P, 'ap2', 562, 28, 28, 30, '', () => ['', null, 'AP2', null], { bar: st => st.ap2 === 'ON', inner: 3 });
    pb(P, 'athr', 532, 68, 54, 28, '', () => ['', null, 'A/THR', null], { bar: st => st.athr === 'ON', inner: 3 });
    pb(P, 'loc', 462, 146, 44, 28, '', () => ['', null, 'LOC', null], { bar: st => st.loc === 'ON', inner: 3 });
    pb(P, 'exped', 610, 146, 44, 28, '', () => ['', null, 'EXPED', null], { inner: 3 });
    pb(P, 'appr', 692, 146, 44, 28, '', () => ['', null, 'APPR', null], { bar: st => st.appr === 'ON', inner: 3 });
    pb(P, null, 372, 146, 40, 28, '', () => ['SPD', null, 'MACH', null], { inner: 1, small: 1 });
  }

  /* ===== 計器盤 ===== */
  const FMA = (st, x, y, cw) => {
    let h = `<rect x="${x}" y="${y}" width="${cw * 5}" height="40" fill="#000"/>`;
    (st.fma || []).forEach((c, i) => {
      if (i && c !== '=' && !(i === 2 && st.fma[2] === '=')) h += `<line x1="${x + cw * i}" y1="${y + 2}" x2="${x + cw * i}" y2="${y + 38}" stroke="#6b757c"/>`;
      if (!c || c === '=') return;
      const wide = i === 1 && st.fma[2] === '=', cx = x + cw * i + (wide ? cw : cw / 2);
      c.split('|').forEach((l, j) => { const [k, s] = l.split(/:(.*)/s); if (!s) return; const fs = Math.min(9.4, ((wide ? 2 : 1) * cw - 4) / (0.62 * s.length)); h += tx(cx, y + 12 + j * 12, s, { s: fs, c: k === 'f' ? '#fff' : LT[k], a: 'middle', f: 'B612 Mono', b: k === 'g' }) + (k === 'f' ? `<rect class="fl" x="${cx - 26}" y="${y + 3 + j * 12}" width="52" height="12" fill="none" stroke="#fff"/>` : ''); });
    });
    return h;
  };
  {
    const P = 'main';
    fn(P, 'pfd', [6, 6, 194, 216], st => {
      const x = 8, y = 8, a = st.altn || 0;
      return `<rect x="${x}" y="${y}" width="190" height="196" rx="4" fill="#000" stroke="#222"/>` + FMA(st, x + 1, y + 1, 37.6) +
        `<clipPath id="ah"><rect x="${x + 42}" y="${y + 48}" width="106" height="140" rx="8"/></clipPath><g clip-path="url(#ah)"><rect x="${x + 42}" y="${y + 48}" width="106" height="72" fill="#1a6fc4"/><rect x="${x + 42}" y="${y + 120}" width="106" height="70" fill="#8a5a2e"/><line x1="${x + 42}" y1="${y + 120}" x2="${x + 148}" y2="${y + 120}" stroke="#fff" stroke-width="1.5"/></g>` +
        `<path d="M${x + 70} ${y + 118}h14v6M${x + 120} ${y + 118}h-14v6" stroke="#ffe94a" stroke-width="3" fill="none"/><rect x="${x + 92}" y="${y + 116}" width="6" height="6" fill="#ffe94a"/>` +
        (st.fd === 'ON' ? `<path d="M${x + 95} ${y + 92}v52M${x + 69} ${y + 116}h52" stroke="#2fe36b" stroke-width="2"/>` : '') +
        `<rect x="${x + 4}" y="${y + 50}" width="34" height="136" fill="#4e575e"/><rect x="${x + 4}" y="${y + 108}" width="34" height="22" fill="#000" stroke="#ffe94a"/>${tx(x + 21, y + 124, st.ias ? Math.round(st.ias) : '--', { s: 12, a: 'middle', f: 'B612 Mono', c: '#fff' })}` +
        `<rect x="${x + 152}" y="${y + 50}" width="34" height="136" fill="#4e575e"/><rect x="${x + 150}" y="${y + 108}" width="38" height="22" fill="#000" stroke="#ffe94a"/>${tx(x + 169, y + 124, a >= 14000 && st.baro === 'STD' ? 'FL' + Math.round(a / 100) : a, { s: a >= 10000 ? 9.6 : 11, a: 'middle', f: 'B612 Mono', c: '#2fe36b' })}` +
        tx(x + 169, y + 182, st.baro === 'STD' ? 'STD' : (st.baro || '').replace('QNH ', 'QNH'), { s: 8.6, a: 'middle', c: '#4fd8ff', f: 'B612 Mono' }) +
        (st.ls === 'ON' ? `<path d="M${x + 75} ${y + 180}h40M${x + 144} ${y + 88}v64" stroke="#fff" stroke-dasharray="2 6" stroke-width="2"/><path d="M${x + 95} ${y + 175}l4 5-4 5-4-5z M${x + 144} ${y + 115}l4 5-4 5-4-5z" fill="#ff7bff"/>` : '') +
        tx(x + 95, y + 214, 'PFD', { s: 10, a: 'middle', c: DIM });
    });
    fn(P, 'nd', [204, 6, 194, 216], st => {
      const x = 206, y = 8;
      return `<rect x="${x}" y="${y}" width="190" height="196" rx="4" fill="#000" stroke="#222"/><path d="M${x + 25} ${y + 160}a70 70 0 0 1 140 0" fill="none" stroke="#fff"/><path d="M${x + 95} ${y + 172}v-120" stroke="#2fe36b" stroke-width="2"/><path d="M${x + 88} ${y + 176}h14M${x + 95} ${y + 168}v16" stroke="#ffe94a" stroke-width="3"/>` +
        tx(x + 8, y + 18, 'GS', { s: 9 }) + tx(x + 182, y + 18, `${st.ndmode || 'ARC'} ${st.ndrange || 10}`, { s: 9, a: 'end', c: '#4fd8ff' }) + tx(x + 95, y + 214, 'ND', { s: 10, a: 'middle', c: DIM });
    });
    fn(P, 'ewd', [402, 6, 194, 216], st => {
      const x = 404, y = 8, n = { IDLE: 22, 50: 50, FLX: 86, CL: 80, REV: 68, REVIDLE: 26 }[st.thr] || 22, rev = /REV/.test(st.thr), lim = { FLX: 'FLX 58', CL: 'CLB', '50': '' }[st.thr] || '';
      const dial = cx => { const r = 26, a = Math.PI * (1.15 - n / 100 * 1.3), ex = cx + r * Math.cos(a), ey = y + 46 - r * Math.sin(a); return `<path d="M${cx - 24} ${y + 58}A26 26 0 1 1 ${cx + 25} ${y + 54}" fill="none" stroke="#fff" stroke-width="1.5"/><line x1="${cx}" y1="${y + 46}" x2="${ex}" y2="${ey}" stroke="#2fe36b" stroke-width="2.2"/>` + (rev ? `<rect x="${cx - 14}" y="${y + 28}" width="28" height="12" fill="#000" stroke="#2fe36b"/>${tx(cx, y + 38, 'REV', { s: 8.6, a: 'middle', c: '#2fe36b' })}` : tx(cx, y + 76, String(Math.round(n * 1.0)) + '.0', { s: 10, a: 'middle', c: '#2fe36b', f: 'B612 Mono' })); };
      let h = `<rect x="${x}" y="${y}" width="190" height="196" rx="4" fill="#000" stroke="#222"/>` + dial(x + 48) + dial(x + 140) + tx(x + 94, y + 30, 'N1', { s: 9, a: 'middle' }) + tx(x + 94, y + 16, lim, { s: 9, a: 'middle', c: '#4fd8ff' });
      h += `<line x1="${x + 6}" y1="${y + 100}" x2="${x + 184}" y2="${y + 100}" stroke="#6b757c"/>`;
      const m = GUIDE.memo(st.memo);
      if (m) {
        h += tx(x + 10, y + 118, m.head, { s: 10, f: 'B612 Mono' }) + `<line x1="${x + 10}" y1="${y + 121}" x2="${x + 10 + m.head.length * 7}" y2="${y + 121}" stroke="#fff"/>`;
        m.rows.forEach((r, i) => { const yy = y + 118 + i * 13; h += r.ok ? tx(x + 50, yy, `${r.a} ${r.b}`, { s: 9.4, c: '#2fe36b', f: 'B612 Mono' }) : tx(x + 50, yy, r.a, { s: 9.4, f: 'B612 Mono' }) + tx(x + 184, yy, '…' + r.b, { s: 9.4, a: 'end', c: '#4fd8ff', f: 'B612 Mono' }); });
      }
      return h + tx(x + 95, y + 214, 'E/WD（上のECAM）', { s: 10, a: 'middle', c: DIM });
    });
    fn(P, 'sd', [416, 226, 166, 130], st => {
      const x = 418, y = 228, dn = st.gear === 'DOWN', tri = (cx, cy) => `<path d="M${cx - 9} ${cy}h18l-9 -13z" fill="${dn ? '#2fe36b' : 'none'}" stroke="${dn ? '#2fe36b' : '#555'}"/>`;
      return `<rect x="${x}" y="${y}" width="162" height="108" rx="4" fill="#000" stroke="#222"/>${tx(x + 8, y + 16, 'WHEEL', { s: 9.6 })}` + tri(x + 50, y + 70) + tri(x + 81, y + 52) + tri(x + 112, y + 70) + (dn ? '' : tx(x + 81, y + 94, 'GEAR UP', { s: 8.6, a: 'middle', c: DIM })) + tx(x + 81, y + 124, 'SD（下のECAM）', { s: 10, a: 'middle', c: DIM });
    });
    dim(P, 230, 236, 150, 52, 'ISIS（予備の計器）'); dim(P, 230, 294, 150, 52, 'CLOCK');
    add(P, { k: 'note', x: 14, y: 248, t: ['副操縦士の側にも、', '同じPFDとNDがある。', 'このガイドは左席（機長）', 'の側で説明する。'] });
    face(P, 604, 8, 148, 346, '');
    tog(P, 'askid', 668, 22, 'A/SKID & N/W STRG', ['ON', 'OFF']);
    fn(P, 'abrk', [606, 96, 144, 66], st => {
      let h = tx(678, 104, 'AUTO/BRK', { s: 9.5, a: 'middle', b: 1 });
      ['LO', 'MED', 'MAX'].forEach((s, i) => {
        const x = 612 + i * 46, on = st.abrk === s, dc = on && st.decel === 'ON';
        h += tx(x + 20, 118, s, { s: 9, a: 'middle' }) + `<rect x="${x}" y="122" width="40" height="34" rx="3" fill="${BTN}" stroke="#0d1013"/>${tx(x + 20, 136, 'DECEL', { s: 8.4, a: 'middle', c: dc ? LT.g : OFFC, b: dc })}${tx(x + 20, 151, 'ON', { s: 9, a: 'middle', c: on ? LT.b : OFFC, b: on })}`;
      });
      return h;
    });
    pb(P, 'brkfan', 612, 186, 48, 30, 'BRK FAN', st => ['HOT', null, 'ON', st.brkfan === 'ON' ? 'b' : null]);
    fn(P, 'gear', [606, 224, 144, 128], st => {
      const dn = st.gear === 'DOWN', y = dn ? 322 : 244, tri = (cx, cy) => `<path d="M${cx - 8} ${cy}h16l-8 -12z" fill="${dn ? '#2fe36b' : '#1c2226'}" stroke="#0d1013"/>`;
      return `<rect x="612" y="236" width="46" height="62" rx="3" fill="${BTN}"/>${tri(626, 262) + tri(635, 248) + tri(644, 262)}${tx(635, 286, dn ? 'DOWN' : '', { s: 8, a: 'middle', c: LT.g })}` +
        `<rect x="694" y="232" width="12" height="104" rx="5" fill="#20282e"/><line x1="700" y1="${y}" x2="700" y2="${dn ? 236 : 330}" stroke="#7d8a93" stroke-width="3"/><circle cx="700" cy="${y}" r="13" fill="#e7ecef" stroke="#56636c" stroke-width="2"/><circle cx="700" cy="${y}" r="5" fill="#9aa7b0"/>` +
        tx(720, 248, 'UP', { s: 10, b: !dn, c: dn ? DIM : W }) + tx(720, 328, 'DOWN', { s: 10, b: dn, c: dn ? W : DIM }) + tx(700, 350, 'L/G', { s: 9, a: 'middle', c: DIM });
    });
  }

  /* ===== ペデスタル ===== */
  {
    const P = 'ped';
    fn(P, 'mcdu1', [6, 6, 192, 184], () => `<rect x="8" y="8" width="188" height="180" rx="8" fill="${FACE}" stroke="${EDGE}"/><rect x="30" y="18" width="144" height="74" rx="3" fill="#04060a"/>` +
      [0, 1, 2, 3, 4].map(i => `<rect x="${40 + (i % 2) * 40}" y="${28 + i * 12}" width="${i % 2 ? 80 : 54}" height="4" fill="${['#fff', '#4fd8ff', '#2fe36b', '#4fd8ff', '#fff'][i]}" opacity=".75"/>`).join('') +
      Array.from({ length: 24 }, (_, i) => `<rect x="${24 + (i % 8) * 20}" y="${104 + Math.floor(i / 8) * 24}" width="16" height="16" rx="3" fill="#2a3238"/>`).join('') + tx(102, 184, 'MCDU', { s: 10, a: 'middle', c: DIM }));
    dim(P, 8, 196, 188, 110, 'RMP・ACP（無線）');
    face(P, 8, 314, 188, 124, 'WXR');
    tog(P, 'wxr', 40, 336, 'SYS', ['1', 'OFF', '2']); tog(P, 'pws', 100, 336, 'PWS', ['AUTO', 'OFF']);
    add(P, { k: 'knob0', cx: 160, cy: 360, r: 13, t: 'GAIN' }); add(P, { k: 'knob0', cx: 160, cy: 408, r: 13, t: 'MODE' });
    dim(P, 564, 8, 188, 180, 'MCDU 2（副操縦士）'); dim(P, 564, 196, 188, 110, 'RMP・ACP（無線）');
    face(P, 564, 314, 188, 244, 'ATC / TCAS');
    fn(P, null, [0, 0, 0, 0], () => `<rect x="578" y="346" width="80" height="26" rx="3" fill="#0d0f10"/>${tx(618, 365, '2455', { s: 16, a: 'middle', c: '#ffb02e', f: 'B612 Mono' })}${tx(578, 341, 'XPDR 1', { s: 8.6, c: DIM })}`);
    pb(P, null, 672, 346, 40, 26, '', () => ['IDENT', null, '', null], { inner: 1, small: 1 });
    tog(P, 'xpdr', 596, 388, 'XPDR', ['ON', 'AUTO', 'STBY']); tog(P, 'altrpt', 664, 388, 'ALT RPTG', ['ON', 'OFF']);
    tog(P, 'tcas', 596, 470, 'TCAS', ['TA/RA', 'TA', 'STBY']); tog(P, 'traffic', 664, 470, 'TRAFFIC', ['THRT', 'ALL', 'ABV', 'BLW']);
    face(P, 204, 8, 352, 96, 'ECAM CONTROL PANEL');
    ['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'ALL'].forEach((s, i) => pb(P, s === 'WHEEL' ? 'wheel' : null, 214 + (i % 6) * 46, 34 + Math.floor(i / 6) * 32, 40, 24, '', st => [s, null, '', null], { inner: 1, small: 1 }));
    pb(P, 'toconf', 498, 40, 50, 24, 'T.O CONFIG', () => ['', null, '', null], { small: 1 });
    pb(P, null, 498, 72, 50, 24, '', () => ['CLR', null, '', null], { inner: 1, small: 1 });
    fn(P, 'thr', [212, 110, 336, 256], st => {
      const Y = { TOGA: 138, FLX: 168, CL: 200, '50': 236, IDLE: 268, REVIDLE: 296, REV: 326 }, y = Y[st.thr] || 268;
      let h = `<rect x="204" y="112" width="352" height="252" rx="8" fill="#3d4a53" stroke="${EDGE}"/><rect x="210" y="128" width="26" height="220" rx="10" fill="#22292e"/><rect x="524" y="128" width="26" height="220" rx="10" fill="#22292e"/>` + tx(223, 124, 'TRIM', { s: 8, a: 'middle', c: DIM }) +
        `<rect x="250" y="204" width="54" height="64" fill="#2fe36b22"/>`;
      [['TOGA', 138], ['FLX MCT', 168], ['CL', 200], ['IDLE', 268], ['REV', 326]].forEach(([s, yy]) => { h += `<line x1="250" y1="${yy}" x2="310" y2="${yy}" stroke="#cfd8de"/>` + tx(246, yy + 3.5, s, { s: 9.4, a: 'end', b: 1 }); });
      h += tx(277, 240, 'A/THR', { s: 8.6, a: 'middle', c: '#2fe36b' }) + tx(277, 251, 'の範囲', { s: 8.6, a: 'middle', c: '#2fe36b' });
      [360, 452].forEach(x => {
        h += `<rect x="${x - 6}" y="128" width="12" height="214" rx="6" fill="#1a2025"/><line x1="${x}" y1="356" x2="${x}" y2="${y}" stroke="#8d99a2" stroke-width="7"/><rect x="${x - 34}" y="${y - 10}" width="68" height="20" rx="8" fill="#e3e8eb" stroke="#56636c"/><circle cx="${x + (x < 400 ? -38 : 38)}" cy="${y}" r="7" fill="#d93434" stroke="#5c1111"/>` +
          (/REV/.test(st.thr) ? `<rect x="${x - 14}" y="${y + 10}" width="28" height="10" rx="3" fill="#ffb02e"/>` : '');
      });
      return h;
    });
    fn(P, 'sb', [206, 370, 90, 124], st => {
      const arm = st.sb === 'ARM', y = 402;
      return `<rect x="206" y="372" width="86" height="120" rx="6" fill="${FACE}" stroke="${EDGE}"/>${tx(249, 386, 'SPEED BRAKE', { s: 8.6, a: 'middle', b: 1 })}<rect x="232" y="396" width="8" height="86" rx="4" fill="#20282e"/>` +
        [['RET', 402], ['1/2', 440], ['FULL', 478]].map(([s, yy]) => tx(246, yy + 3, s, { s: 9, c: s === 'RET' ? W : DIM })).join('') +
        `<rect x="${arm ? 226 : 228}" y="${arm ? y - 14 : y - 6}" width="${arm ? 20 : 16}" height="12" rx="4" fill="#e3e8eb" stroke="#56636c"/>` + (arm ? tx(270, 400, 'ARM', { s: 10, c: LT.b, b: 1 }) + `<path d="M236 ${y - 16}v-6m-4 4l4-4 4 4" stroke="${LT.b}" fill="none"/>` : '');
    });
    face(P, 300, 372, 160, 82, 'ENG');
    tog(P, 'eng1', 326, 392, 'MASTER 1', ['ON', 'OFF']); tog(P, 'eng2', 380, 392, 'MASTER 2', ['ON', 'OFF']);
    add(P, { k: 'rot', id: 'engmode', cx: 432, cy: 428, r: 11, pos: ['CRANK', 'NORM', 'IGN'], key: 'engmode', bb: [404, 396, 56, 56], sm: 1 }); BB.engmode = [404, 396, 56, 56];
    fn(P, 'flaps', [464, 370, 90, 124], st => {
      const P5 = ['0', '1', '2', '3', 'FULL'], i = Math.max(0, P5.indexOf(st.flaps)), y = 404 + i * 19;
      return `<rect x="466" y="372" width="86" height="120" rx="6" fill="${FACE}" stroke="${EDGE}"/>${tx(509, 386, 'FLAPS', { s: 9, a: 'middle', b: 1 })}<rect x="490" y="396" width="8" height="88" rx="4" fill="#20282e"/>` +
        P5.map((s, j) => tx(512, 407 + j * 19, s, { s: 9.6, c: j === i ? W : DIM, b: j === i })).join('') + `<rect x="482" y="${y - 6}" width="24" height="12" rx="4" fill="#e3e8eb" stroke="#56636c"/>`;
    });
    dim(P, 300, 458, 160, 26, 'RUD TRIM');
    fn(P, 'pbrk', [298, 488, 164, 66], st => {
      const on = st.pbrk === 'ON';
      return `<rect x="300" y="490" width="160" height="62" rx="6" fill="${FACE}" stroke="${EDGE}"/>${tx(380, 504, 'PARK BRK', { s: 9.4, a: 'middle', b: 1 })}<circle cx="380" cy="528" r="14" fill="#2b3339"/>` +
        `<rect x="${on ? 380 : 342}" y="523" width="38" height="10" rx="5" fill="#e3e8eb" stroke="#56636c"/>` + tx(326, 532, 'OFF', { s: 9.4, a: 'end', c: on ? DIM : W, b: !on }) + tx(434, 532, 'ON', { s: 9.4, c: on ? W : DIM, b: on });
    });
  }

  /* ===== 操縦桿・足元・flyPad ===== */
  {
    const P = 'side';
    fn(P, 'efb', [6, 6, 304, 234], (st, o) => {
      const L = ['COCKPIT PREP', 'BEFORE START', 'AFTER START', 'TAXI', 'LINE-UP', 'APPROACH', 'LANDING', 'AFTER LANDING', 'PARKING'];
      return `<rect x="8" y="8" width="300" height="228" rx="14" fill="#15191c" stroke="#3a444b" stroke-width="2"/><rect x="20" y="20" width="276" height="204" rx="4" fill="#0f1720"/><rect x="20" y="20" width="276" height="22" fill="#18222c"/>` +
        ['Dashboard', 'Ground', 'Performance', 'Checklists'].map((s, i) => tx(28 + i * 64, 35, s, { s: 8.4, c: i === 3 ? '#4fd8ff' : '#7f93a3', b: i === 3 })).join('') + `<line x1="220" y1="40" x2="270" y2="40" stroke="#4fd8ff" stroke-width="2"/>` +
        L.map((s, i) => { const on = o && o.cl === s; return `<rect x="30" y="${50 + i * 19}" width="256" height="16" rx="3" fill="${on ? '#4fd8ff' : '#1c2834'}"/>${tx(38, 62 + i * 19, s, { s: 9.4, c: on ? '#06222d' : '#cfe0ea', b: on })}`; }).join('');
    });
    fn(P, 'stick', [330, 20, 150, 250], st => {
      const d = st.stick === 'F' ? -12 : st.stick === 'A' ? 12 : 0;
      return `<ellipse cx="405" cy="250" rx="58" ry="16" fill="#2b3339"/><g transform="rotate(${d} 405 248)"><path d="M392 248 L388 120 Q388 86 410 84 Q430 86 428 120 L422 248 Z" fill="#46525a" stroke="#12171a" stroke-width="2"/><rect x="396" y="128" width="26" height="40" rx="6" fill="#262e33"/></g>` +
        (d ? `<path d="M${d < 0 ? 380 : 432} 70 h${d < 0 ? -34 : 34}" stroke="#ffb02e" stroke-width="3"/><path d="M${d < 0 ? 346 : 466} 70 l${d < 0 ? 8 : -8} -6 v12z" fill="#ffb02e"/>${tx(405, 60, d < 0 ? '前へ' : '手前へ', { s: 10, a: 'middle', c: '#ffb02e', b: 1 })}` : '') + tx(405, 288, 'SIDESTICK', { s: 10, a: 'middle', c: DIM });
    });
    fn(P, 'tko', [380, 86, 34, 34], st => { const d = st.stick === 'F' ? -12 : st.stick === 'A' ? 12 : 0; return `<g transform="rotate(${d} 405 248)"><circle cx="397" cy="102" r="9" fill="#d93434" stroke="#5c1111" stroke-width="2"/></g>`; });
    fn(P, 'tiller', [500, 20, 150, 150], () => `<circle cx="575" cy="95" r="52" fill="none" stroke="#56636c" stroke-width="12"/><circle cx="575" cy="95" r="14" fill="#56636c"/><path d="M575 95 L575 43" stroke="#56636c" stroke-width="8"/><circle cx="575" cy="43" r="10" fill="#8996a0"/>${tx(575, 166, 'TILLER', { s: 10, a: 'middle', c: DIM })}`);
    fn(P, 'pedal', [490, 182, 264, 154], st => {
      const b = st.brake === 'ON', ped = x => `<path d="M${x} 196 h70 l-8 130 h-54 z" fill="#2b3339" stroke="#12171a" stroke-width="2"/><rect x="${x + 6}" y="202" width="58" height="34" rx="4" fill="${b ? '#ffb02e' : '#3c464d'}"/>${tx(x + 35, 224, 'BRAKE', { s: 9.4, a: 'middle', c: b ? '#1c1503' : DIM, b: 1 })}${tx(x + 35, 290, 'RUDDER', { s: 9, a: 'middle', c: DIM })}`;
      return ped(520) + ped(640) + (b ? tx(625, 194, 'ブレーキを踏んでいる', { s: 10, a: 'middle', c: '#ffb02e', b: 1 }) : '');
    });
  }

  /* ---- 描く ---- */
  function el(o, st, opt) {
    switch (o.k) {
      case 'face': return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="5" fill="${FACE}" stroke="${EDGE}"/>${o.t ? tx(o.x + 8, o.y + 13, o.t, { s: 9.6, b: 1 }) : ''}`;
      case 'dim': return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="5" fill="#49596455" stroke="${EDGE}"/>${tx(o.x + o.w / 2, o.y + o.h / 2 + 4, o.t, { s: 9.4, a: 'middle', c: '#9fb0bb' })}`;
      case 'note': return o.t.map((s, i) => tx(o.x, o.y + i * 15, s, { s: 10, c: DIM })).join('');
      case 'knob0': return `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="#2b3339" stroke="#111"/><circle cx="${o.cx}" cy="${o.cy}" r="${o.r * .6}" fill="#8996a0"/>${tx(o.cx, o.cy + o.r + 11, o.t, { s: 8.4, a: 'middle', c: DIM })}`;
      case 'tog': {
        const v = st[o.key], i = Math.max(0, o.pos.indexOf(v)), ys = o.pos.map((_, j) => o.y + 22 + j * o.step);
        return tx(o.cx + 12, o.y + 9, o.t, { s: o.t.length > 10 ? 8 : o.t.length > 7 ? 8.6 : 9.4, a: 'middle', b: 1 }) + `<rect x="${o.cx - 11}" y="${o.y + 15}" width="8" height="${o.h - 14}" rx="4" fill="#20282e"/>` +
          o.pos.map((s, j) => tx(o.cx + 4, ys[j] + 3.5, s, { s: 9, c: j === i ? W : DIM, b: j === i })).join('') + `<rect x="${o.cx - 15}" y="${ys[i] - 5}" width="16" height="10" rx="4" fill="#e3e8eb" stroke="#56636c"/>`;
      }
      case 'pb': {
        const l = o.lt(st), x = o.x, y = o.y, w = o.w, h = o.h, bar = o.o.bar && o.o.bar(st);
        let s = o.t ? tx(x + w / 2, y - 5, o.t, { s: 9, a: 'middle', b: 1 }) : '';
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${BTN}" stroke="#0d1013"/>`;
        if (o.o.inner === 1) s += tx(x + w / 2, y + h / 2 + (l[2] ? -1 : 3.5), l[0], { s: o.o.small ? 8 : 8.8, a: 'middle', c: o.o.col ? LT[o.o.col] + '99' : '#cfd8de' }) + (l[2] ? tx(x + w / 2, y + h / 2 + 10, l[2], { s: 8.8, a: 'middle', c: o.o.col ? LT[o.o.col] + '99' : '#cfd8de' }) : '');
        else if (o.o.inner === 2) s += tx(x + w / 2, y + 10, l[0], { s: 7.6, a: 'middle', c: '#cfd8de' }) + tx(x + w / 2, y + h - 4, l[2], { s: 8.6, a: 'middle', c: l[3] ? LT[l[3]] : OFFC, b: !!l[3] });
        else if (o.o.inner === 3) s += tx(x + w / 2, y + h - 6, l[2], { s: 9.4, a: 'middle', c: '#e6ecf0', b: 1 });
        else s += tx(x + w / 2, y + h * .42, l[0], { s: 8, a: 'middle', c: l[1] ? LT[l[1]] : OFFC }) + tx(x + w / 2, y + h * .86, l[2], { s: 9, a: 'middle', c: l[3] ? LT[l[3]] : OFFC, b: !!l[3] });
        if (o.o.bar) s += `<rect x="${x + 5}" y="${y + 4}" width="${w - 10}" height="4" rx="1" fill="${bar ? LT.g : OFFC}"/>`;
        return s;
      }
      case 'rot': {
        const v = st[o.key], n = o.pos.length, i = Math.max(0, o.pos.indexOf(v)), ang = j => Math.PI * (0.92 - j / (n - 1) * 0.84), R = o.r + (o.sm ? 9 : 10);
        let s = `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="#2b3339" stroke="#111"/>`;
        o.pos.forEach((p, j) => { const a = ang(j); s += tx(o.cx + R * Math.cos(a), o.cy - R * Math.sin(a) + 3, p, { s: o.sm ? 7.6 : 8, a: Math.cos(a) > .3 ? 'start' : Math.cos(a) < -.3 ? 'end' : 'middle', c: j === i ? W : DIM, b: j === i }); });
        const a = ang(i);
        return s + `<line x1="${o.cx}" y1="${o.cy}" x2="${o.cx + o.r * .9 * Math.cos(a)}" y2="${o.cy - o.r * .9 * Math.sin(a)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
      }
      case 'fn': return o.draw(st, opt);
    }
    return '';
  }
  /* 状態の値を、表示用の言葉にする */
  const SAY = { thr: { IDLE: 'IDLE', '50': 'N1 50%', FLX: 'FLX/MCT', CL: 'CL', REV: 'REV', REVIDLE: 'REV IDLE' }, gear: { UP: 'UP', DOWN: 'DOWN' }, stick: { N: '中立', F: '前へ', A: '手前へ' }, brake: { ON: '踏む', OFF: '離す' } };
  const say = (k, v) => (SAY[k] && SAY[k][v]) || v;

  function draw(p, st, hl = [], opt = {}) {
    const [w, h] = VB[p], ids = hl.filter(id => CAT[id] && CAT[id][0] === p), [bx, by, bw0, bh0] = opt.vb || [0, 0, w, h];
    let s = `<rect width="${w}" height="${h}" fill="#2c3840"/>`;
    for (const o of DEF[p]) {
      const inner = el(o, st, opt);
      s += o.id ? `<g class="c${ids.includes(o.id) ? ' on' : ''}" data-c="${o.id}" tabindex="-1">${inner}<rect class="hit" x="${o.bb[0]}" y="${o.bb[1]}" width="${o.bb[2]}" height="${o.bb[3]}" fill="transparent"/></g>` : inner;
    }
    /* 目標の状態の札。光らせた枠やほかの札と重ならない場所を、上・下・右・左の順に探す */
    const used = ids.map(id => BB[id]), others = DEF[p].filter(o => o.id && o.bb && !ids.includes(o.id)).map(o => o.bb);
    const ov = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    const cost = c => used.reduce((n, u) => n + 20 * ov(c, u), 0) + others.reduce((n, u) => n + ov(c, u), 0);
    /* 同じ値になる、横に並んだ部品（着陸灯の左右など）は札をひとつにまとめる */
    const G = [];
    for (const id of ids) {
      const b = BB[id], k = CAT[id][4], tgt = opt.set && k && opt.set[k] !== undefined ? '→ ' + say(k, opt.set[k]) : '';
      s += `<rect class="hl" x="${b[0] - 4}" y="${b[1] - 4}" width="${b[2] + 8}" height="${b[3] + 8}" rx="8" fill="none"/>`;
      if (!tgt) continue;
      const g = G.find(q => q.t === tgt && Math.abs(q.b[1] - b[1]) < 8 && b[0] - (q.b[0] + q.b[2]) < 30);
      if (g) { const x1 = Math.max(g.b[0] + g.b[2], b[0] + b[2]); g.b = [Math.min(g.b[0], b[0]), g.b[1], x1 - Math.min(g.b[0], b[0]), Math.max(g.b[3], b[3])]; } else G.push({ t: tgt, b: [...b] });
    }
    for (const { t: tgt, b: [x, y, bw, bh] } of G) {
      const tw = tgt.length * 7.4 + 14, cx = x + bw / 2 - tw / 2;
      const C = [[cx, y - 28], [cx, y + bh + 8], [x + bw + 8, y + bh / 2 - 10], [x - tw - 8, y + bh / 2 - 10]].map(([a, b]) => [Math.min(Math.max(bx + 2, a), bx + bw0 - tw - 2), Math.min(Math.max(by + 2, b), by + bh0 - 22), tw, 20]);
      const r = C.reduce((a, c) => cost(c) < cost(a) ? c : a);
      if (cost(r) > tw * 20 * .35) continue; /* 部品を大きく隠すなら図には出さない（下の一覧に出る） */
      used.push(r);
      s += `<g class="tag"><rect x="${r[0]}" y="${r[1]}" width="${tw}" height="20" rx="10" fill="#ffb02e" stroke="#1c1503" stroke-width="1"/>${tx(r[0] + tw / 2, r[1] + 14, tgt, { s: 11, a: 'middle', c: '#1c1503', b: 1 })}</g>`;
    }
    return s;
  }
  /* 光らせる部品のまわりだけを切り出す（狭い画面用） */
  function frame(p, hl, minW = 380) {
    const [w, h] = VB[p], ids = hl.filter(id => CAT[id] && CAT[id][0] === p);
    if (!ids.length) return [0, 0, w, h];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ids.forEach(id => { const [x, y, bw, bh] = BB[id]; x0 = Math.min(x0, x); y0 = Math.min(y0, y - 30); x1 = Math.max(x1, x + bw); y1 = Math.max(y1, y + bh); });
    let fw = Math.max(minW, x1 - x0 + 60), fh = Math.max(fw * 0.62, y1 - y0 + 50);
    fw = Math.min(fw, w); fh = Math.min(fh, h);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return [Math.min(Math.max(0, cx - fw / 2), w - fw), Math.min(Math.max(0, cy - fh / 2), h - fh), fw, fh];
  }

  /* 広い画面：縦に長いパネルだけ、光らせる部品のある高さに合わせて上下を切る */
  function band(p, hl, maxH = 340) {
    const [w, h] = VB[p], ids = hl.filter(id => CAT[id] && CAT[id][0] === p);
    if (h <= maxH || !ids.length) return [0, 0, w, h];
    let y0 = 1e9, y1 = -1e9; ids.forEach(id => { const [, y, , bh] = BB[id]; y0 = Math.min(y0, y - 30); y1 = Math.max(y1, y + bh); });
    if (y1 - y0 > maxH) return [0, 0, w, h];
    return [0, Math.min(Math.max(0, (y0 + y1) / 2 - maxH / 2), h - maxH), w, maxH];
  }
  /* ---- 操縦席の地図 ---- */
  const MAPR = {
    ovhd: { r: [22.5, 0, 55.2, 22.4], x: [[0, 148, 22.5, 35.1], [148, 612, 35.1, 65.1], [612, 760, 65.1, 77.7]] },
    glare: { r: [2, 23.4, 96, 4.4], x: [[0, 162, 2, 31], [162, 356, 31, 41.5], [356, 760, 41.5, 58.5]] },
    main: { r: [2, 28.6, 96, 10.4], x: [[0, 400, 4, 36], [400, 600, 41, 57], [600, 760, 57, 65]] },
    ped: { r: [28.9, 39.8, 42.2, 34], x: [[0, 200, 28.9, 41.2], [200, 560, 41.2, 58.8], [560, 760, 58.8, 71.1]] }
  };
  const SIDE = { efb: [3, 4, 14, 17], stick: [8, 44, 9, 10], tko: [8, 44, 9, 10], tiller: [17, 46, 8, 8], pedal: [5, 60, 22, 11] };
  const mapPt = (p, id) => {
    if (p === 'side') return SIDE[id];
    const m = MAPR[p], [x, y, w, h] = BB[id], [, , H] = [0, 0, VB[p][1]];
    const fx = v => { for (const [a, b, c, d] of m.x) if (v <= b) return c + (Math.max(v, a) - a) / (b - a) * (d - c); return m.x[m.x.length - 1][3]; };
    const fy = v => m.r[1] + v / H * m.r[3];
    return [fx(x), fy(y), Math.max(1.6, fx(x + w) - fx(x)), Math.max(1.4, fy(y + h) - fy(y))];
  };
  function map(cur, hl = []) {
    const R = (p, r, lab, ly, lx) => `<g class="mp${cur === p ? ' cur' : ''}" data-p="${p}"><rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="1.2"/>${lab ? `<text x="${lx || r[0] + r[2] / 2}" y="${ly || r[1] + r[3] / 2 + 1.2}" text-anchor="middle">${lab}</text>` : ''}</g>`;
    let s = `<path d="M0 0H100V76H0Z" fill="#1d262d"/><path d="M14 2 L22 2 L22 22 L2 22 Z M78 2 L86 2 L98 22 L78 22 Z" fill="#33424d"/>`;
    s += R('ovhd', MAPR.ovhd.r, '頭上パネル') + R('glare', MAPR.glare.r, 'グレアシールド', 26.6) + R('main', MAPR.main.r, '計器盤', 35, 63) + R('ped', MAPR.ped.r, 'ペデスタル', 72);
    s += [[6, 30], [19, 30], [44, 30], [70, 30], [83, 30]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="${i === 2 ? 12 : 11}" height="7" fill="#05080b" pointer-events="none"/>`).join('');
    s += R('side', [2, 44, 25, 10], '操縦桿', 52.4) + R('side', SIDE.pedal, 'ペダル') + R('side', SIDE.efb, 'flyPad') + `<rect x="73" y="44" width="25" height="10" rx="1.2" fill="#2a353d"/>`;
    for (const id of hl) { if (!CAT[id]) continue; const r = mapPt(CAT[id][0], id); if (r) s += `<rect class="dot" x="${r[0] - .6}" y="${r[1] - .6}" width="${r[2] + 1.2}" height="${r[3] + 1.2}" rx=".8"/>`; }
    return s;
  }
  return { CAT, PN, VB, BB, draw, frame, band, map, say };
})();
if (typeof module !== 'undefined') module.exports = PANELS;
