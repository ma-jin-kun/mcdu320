'use strict';
/* 操縦席のパネルの図。FlyByWire の操縦席の案内図（パネルごとの写真）をもとに、色・スイッチの形・並びを実機に近づけて描いた図。
   各部品は data-c に id を持ち、押すと名前と働きが出る */
const PANELS = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  /* 色。パネルは実機と同じ青みがかった灰色、文字は白 */
  const W = '#f4f6f8', DIM = '#b4c3d0', FACE = '#566c82', FACEHI = '#7790a8', EDGE = '#1c262e', BG = '#182026', DIMF = '#33414d', DIMT = '#8a9cac';
  const BTN = '#15181b', RIM = '#8d7354', UNLIT = '#4d565d', AMB = '#ffbf57', RING = '#e2c58e', DUCT = '#45d17f';
  const LT = { g: '#2fe36b', b: '#4fd8ff', a: '#ffb02e', w: '#f2f5f7', r: '#ff4d4d' };
  const tx = (x, y, s, o = {}) => {
    const L = String(s).split('\n'), at = ` font-size="${o.s || 10}" fill="${o.c || W}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.b ? ' font-weight="700"' : ''}${o.f ? ` font-family="${o.f}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}`;
    return L.length === 1 ? `<text x="${x}" y="${y}"${at}>${esc(s)}</text>` : `<text x="${x}" y="${y}"${at}>${L.map((l, i) => `<tspan x="${x}" dy="${i ? (o.s || 10) + 1 : 0}">${esc(l)}</tspan>`).join('')}</text>`;
  };
  const tw = (s, fs) => Math.max(...String(s).split('\n').map(l => l.length)) * fs * .62;

  /* 部品の一覧：[パネル, 表示の名前, 日本語の名前, 働き, 状態のキー] */
  const CAT = {
    calls: ['ovhd', 'CALLS  ALL', '客室の呼び出し', '丸いボタンのALLを押すと、客室の前と後ろの乗務員をまとめて呼び出す。A320neoでは、客室の準備ができるとECAMにCABIN READYが出る。'],
    pack1: ['ovhd', 'PACK 1', '空調装置 1', 'エンジンから取った空気を冷やして客室へ送る装置。押すとOFFが白く点いて止まる。', 'pack1'],
    pack2: ['ovhd', 'PACK 2', '空調装置 2', 'エンジンから取った空気を冷やして客室へ送る装置。押すとOFFが白く点いて止まる。', 'pack2'],
    wai: ['ovhd', 'WING ANTI ICE', '翼の防氷', '翼の前の縁を温めて、氷がつかないようにする。入れると青いONが点く。', 'wai'],
    eai1: ['ovhd', 'ENG 1 ANTI ICE', 'エンジン1の防氷', 'エンジンの入口を温めて、氷がつかないようにする。', 'eai1'],
    eai2: ['ovhd', 'ENG 2 ANTI ICE', 'エンジン2の防氷', 'エンジンの入口を温めて、氷がつかないようにする。', 'eai2'],
    strobe: ['ovhd', 'STROBE', '閃光灯（ストロボ）', '翼の先と尾にある白い閃光灯。AUTOでは、脚が地面を離れると光る。滑走路に入るときにONにする。', 'strobe'],
    beacon: ['ovhd', 'BEACON', '衝突防止灯', '胴体の上と下の赤い点滅灯。エンジンが回っていることを地上の人に知らせる。', 'beacon'],
    wing: ['ovhd', 'WING', '翼の照明', '翼の前の縁とエンジンの入口を照らし、氷がついていないか見る。', 'wing'],
    navlogo: ['ovhd', 'NAV & LOGO', '航空灯とロゴの照明', '翼の先の赤・緑の灯りと、尾の会社のロゴを照らす灯り。1と2は使う電気の系統の違い。電源が入ったらつけておく。', 'navlogo'],
    rwyto: ['ovhd', 'RWY TURN OFF', '滑走路離脱灯', '前脚にある、斜め前を照らす灯り。曲がって滑走路から出るときに使う。脚を上げると自動で消える。', 'rwyto'],
    landL: ['ovhd', 'LAND L', '着陸灯（左）', '翼の下から出てくる強い灯り。ONで出して点ける。OFFは消すだけ、RETRACTは消してしまう。左右のスイッチの間に、ON・OFF・RETRACTの文字がある。', 'landL'],
    landR: ['ovhd', 'LAND R', '着陸灯（右）', '翼の下から出てくる強い灯り。ONで出して点ける。OFFは消すだけ、RETRACTは消してしまう。', 'landR'],
    nose: ['ovhd', 'NOSE', '前脚の灯り', 'T.Oで離陸灯とタキシー灯の両方、TAXIでタキシー灯だけが点く。', 'nose'],
    apuM: ['ovhd', 'APU MASTER SW', 'APUの主スイッチ', '尾にある小さなエンジン（APU）に電源を入れる。続けてSTARTを押すと始動する。', 'apuM'],
    apuS: ['ovhd', 'APU START', 'APUの始動', 'MASTER SWのあとに押すと、APUが回り始める。', 'apuS'],
    seat: ['ovhd', 'SEAT BELTS', 'シートベルトのサイン', '客室のシートベルトのサインを点ける。チャイムが鳴る。', 'seat'],
    nosmk: ['ovhd', 'NO SMOKING', '禁煙のサイン', 'AUTOでは、脚を下ろすと点き、上げると消える。', 'nosmk'],
    emer: ['ovhd', 'EMER EXIT LT', '非常口の灯り', 'ARMにしておくと、電気が止まったとき自動で非常口の灯りが点く。', 'emer'],
    mwarn: ['glare', 'MASTER WARN', '主警報', '危ない警告のとき赤く点滅し、音が鳴る。押すと消える。'],
    mcaut: ['glare', 'MASTER CAUT', '主注意', '注意が必要なとき黄色に点き、チャイムが鳴る。'],
    autoland: ['glare', 'AUTO LAND', '自動着陸の警告灯', '200 ftより下の自動着陸で、自動操縦が切れたり電波の線から外れたりすると赤く点滅する。'],
    chrono: ['glare', 'CHRONO', 'ストップウォッチ', '押すとNDに経過時間が出る。2回目で止まり、3回目で消える。'],
    baro: ['glare', 'BARO', '高度計の気圧のつまみ', '左上の窓に気圧が出る。回すと値が変わる。引くとSTD（標準の気圧）、押すとQNH（空港の気圧）に戻る。', 'baro'],
    fd: ['glare', 'FD', 'フライトディレクター', 'PFDに、機首をどこへ向ければよいかの目印（緑の十字）を出す。入っていると、ボタンの上の3本の線が緑に光る。', 'fd'],
    ls: ['glare', 'LS', 'ILSの目盛り', 'PFDに、ILSの線からのずれを表す目盛りを出す。入っていると、上の線が緑に光る。', 'ls'],
    cstr: ['glare', 'CSTR', '制限の表示', 'NDの地点の横に、高度や速度の制限（コンストレイント）を出す。', 'cstr'],
    ndmode: ['glare', 'ND MODE', 'NDの表示の形', 'ROSE（LS・VOR・NAV：まわり全部）、ARC（前だけ扇形）、PLAN（北が上の地図）を選ぶ。', 'ndmode'],
    ndrange: ['glare', 'ND RANGE', 'NDの縮尺', 'NDに表示する距離（10〜320海里）を選ぶ。', 'ndrange'],
    spd: ['glare', 'SPD', '速度のつまみと表示', '押すとFMSが速度を決める（表示が---と●）。引くと、表示の数字の速度で飛ぶ。', 'spd'],
    hdg: ['glare', 'HDG', '機首の方位のつまみと表示', '押すとFMSの経路をたどる（NAV）。引くと、表示の方位へ向く。つまみに三角の印がある。', 'hdg'],
    alt: ['glare', 'ALT', '高度のつまみと表示', '回して目標の高度を合わせる（外の輪で100 ftずつか1000 ftずつかを選ぶ）。押すとFMSにまかせて上昇・降下（制約を守る）、引くと制約を気にせず上昇・降下。', 'alt'],
    vs: ['glare', 'V/S', '昇降率のつまみ', '1分間に何フィート上昇・降下するかを決める。UPとDNの向きに回す。押すと水平飛行になる。', 'vs'],
    loc: ['glare', 'LOC', 'ローカライザー', 'ILSの横の線（滑走路の延長線）だけをとらえる。', 'loc'],
    ap1: ['glare', 'AP1', '自動操縦 1', '押すと自動操縦が入り、上の線が緑に光る。もう一度押すと切れる。', 'ap1'],
    ap2: ['glare', 'AP2', '自動操縦 2', '自動着陸では、AP1とAP2の両方を入れる。', 'ap2'],
    athr: ['glare', 'A/THR', '自動推力', '推力を自動で調整する装置。離陸で推力レバーを進めると準備され、CLに戻すと働き始める。', 'athr'],
    appr: ['glare', 'APPR', '進入', 'ILSの横（LOC）と縦（G/S）の両方をとらえる準備をする。', 'appr'],
    exped: ['glare', 'EXPED', '急いで上昇・降下', 'いちばん急な角度で目標の高度へ向かう。'],
    pfd: ['main', 'PFD', '主飛行表示', 'いちばん上がFMA（自動の装置がいま何をしているか）。左に速度、まん中に姿勢、右に高度。'],
    nd: ['main', 'ND', '航法表示', '経路、地点、まわりの飛行機（TCAS）、雨雲などを地図のように出す。'],
    ewd: ['main', 'E/WD', 'エンジンと警告の表示', 'ECAMの上の画面。エンジンの回転（N1）と、離陸・着陸の準備の一覧（T.O・LDGメモ）、警告が出る。'],
    sd: ['main', 'SD', 'システムの表示', 'ECAMの下の画面。脚・ブレーキ（WHEEL）、燃料などの図を出す。'],
    askid: ['main', 'A/SKID & N/W STRG', 'アンチスキッドと前輪の操向', 'ブレーキで車輪が止まって滑らないようにする装置と、前輪のハンドル。ふつうはON。', 'askid'],
    abrk: ['main', 'AUTO BRK', '自動ブレーキ', 'LO・MED・MAXで強さを選ぶ。選ぶと青いONが点き、効き始めると緑のDECELが点く。MAXは離陸をやめたときだけに使う。', 'abrk'],
    brkfan: ['main', 'BRK FAN', 'ブレーキの冷却ファン', 'ブレーキが熱くなったとき、ファンで冷やす。', 'brkfan'],
    gear: ['main', 'L/G LEVER', '脚のレバー', 'UPで脚を上げ、DOWNで下ろす。脚が下りて固定されると、上のLDG GEARの表示に緑の三角が3つ点く。', 'gear'],
    mcdu1: ['ped', 'MCDU', '飛行計画の入力装置', 'MCDU教室で練習した装置。FMSに経路や離陸・着陸の値を入れる。'],
    toconf: ['ped', 'T.O CONFIG', '離陸の形の点検', '押すと、離陸の推力を出したつもりで、フラップ・スポイラー・ブレーキなどが正しいかを調べる。'],
    wheel: ['ped', 'WHEEL', 'WHEELのページ', 'SDに脚とブレーキのページを出す。'],
    thr: ['ped', 'THRUST LEVERS', '推力レバー', '段（ノッチ）は前からTO GA・FLX MCT・CL・0（IDLE）。0より手前へ引くと逆推力（REV）。外側の赤いボタンは自動推力を切る。両側の黒い輪は、機首の上げ下げの釣り合いを取るトリムの輪。', 'thr'],
    sb: ['ped', 'SPEED BRAKE', 'スピードブレーキ', '空中では押し下げて手前に引くと、翼の上の板が立って減速する。RETの位置で引き上げるとARM（接地や離陸の中止で自動で全部立つ準備）。', 'sb'],
    flaps: ['ped', 'FLAPS', 'フラップレバー', '0・1・2・3・FULLの5段。数字が大きいほど翼が広がり、遅い速度で飛べる。', 'flaps'],
    eng1: ['ped', 'ENG 1 MASTER', 'エンジン1の主スイッチ', 'ONでエンジンに燃料が送られ、始動する。OFFで止まる。引き上げてから動かすレバー。', 'eng1'],
    eng2: ['ped', 'ENG 2 MASTER', 'エンジン2の主スイッチ', 'ONでエンジンに燃料が送られ、始動する。OFFで止まる。引き上げてから動かすレバー。', 'eng2'],
    engmode: ['ped', 'ENG MODE', 'エンジンの点火', 'ふつうはNORM。始動のときと、大雨や着氷のときはIGN START。', 'engmode'],
    wxr: ['ped', 'WXR SYS', '気象レーダー', '雨雲をNDに出す。SYSのスイッチで、1か2の系統を選ぶ（OFFで止まる）。FlyByWireでは、雨雲の映像はまだ出ない。', 'wxr'],
    pws: ['ped', 'PWS', '風の急変の予測', '離陸・着陸の近くで、急な風の変化（ウィンドシア）を前もって知らせる。', 'pws'],
    xpdr: ['ped', 'XPDR', 'トランスポンダー', '左上のつまみ（STBY・AUTO・ON）。管制のレーダーに、自分の識別番号（右の窓の数字）と高度を知らせる装置。ふつうはAUTO。', 'xpdr'],
    altrpt: ['ped', 'ALT RPTG', '高度の送信', 'ONで高度を管制とまわりの飛行機に送る。', 'altrpt'],
    tcas: ['ped', 'TCAS', '衝突防止装置', 'まわりの飛行機を見張る。STBYは止める、TAは注意だけ、TA/RAは「上昇せよ」などの回避の指示まで出す。', 'tcas'],
    traffic: ['ped', 'TCAS 表示の範囲', 'TCASの表示', 'THRT（危ない機だけ）、ALL、ABV（上を広く）、BLW（下を広く）。', 'traffic'],
    pbrk: ['ped', 'PARKING BRK', 'パーキングブレーキ', 'T字のハンドルを引いて右へ回すとかかり、左へ戻すと外れる（PULL & TURN）。', 'pbrk'],
    efb: ['side', 'flyPad', '電子のフライトバッグ', 'FlyByWireのタブレット。左の窓ぎわにある。Checklistsのページで、チェックリストを開ける。'],
    stick: ['side', 'SIDESTICK', 'サイドスティック（操縦桿）', '前へ倒すと機首が下がり、引くと上がる。手を離すと真ん中に戻る。', 'stick'],
    tko: ['side', 'TAKEOVER', '自動操縦を切るボタン', 'サイドスティックの頭の赤いボタン。押すと自動操縦が切れる。'],
    tiller: ['side', 'TILLER', 'ティラー（前輪のハンドル）', '窓ぎわの台にある黒いハンドル。地上で大きく曲がるときに回す。'],
    pedal: ['side', 'RUDDER PEDALS', 'ラダーペダル', '下の方を踏むと方向舵（向き）、上の方を踏むとブレーキ。', 'brake']
  };
  const PN = { ovhd: '頭上パネル', glare: 'グレアシールド', main: '計器盤', ped: 'ペデスタル', side: '操縦桿・足元・flyPad' };
  const VB = { ovhd: [760, 480], glare: [760, 210], main: [760, 360], ped: [760, 560], side: [760, 340] };

  /* ---- 部品の形 ---- */
  const BB = {}, DEF = { ovhd: [], glare: [], main: [], ped: [], side: [] };
  const add = (p, o) => { DEF[p].push(o); if (o.id) BB[o.id] = o.bb; return o; };
  const face = (p, x, y, w, h, t, o = {}) => add(p, { k: 'face', x, y, w, h, t, o });
  const dim = (p, x, y, w, h, t) => add(p, { k: 'dim', x, y, w, h, t });
  const deco = (p, draw) => add(p, { k: 'fn', id: null, bb: [0, 0, 0, 0], draw });
  const fn = (p, id, bb, draw) => add(p, { k: 'fn', id, bb, draw });
  const R2 = a => a.map(Math.round);

  /* 縦に動くトグルスイッチ（黒い輪の中のレバー）。lab：std＝上下の文字＋まん中は右 / right＝文字を全部右 / none＝文字なし */
  const tog = (p, id, cx, y, t, pos, o = {}) => {
    const lab = o.lab || 'std', fs = o.fs || 8.2, show = o.show || pos, cy = y + (t || lab === 'none' ? 33 : 22);
    const T = t ? tw(t, fs) : 0;
    let L = Math.min(cx - 14, cx - T / 2), R = Math.max(cx + 14, cx + T / 2);
    if (lab === 'std') { L = Math.min(L, cx - tw(show[0], 8) / 2, cx - tw(show[pos.length - 1], 8) / 2); if (pos.length === 3) R = Math.max(R, cx + 16 + tw(show[1], 8)); }
    if (lab === 'right') R = Math.max(R, cx + 16 + Math.max(...show.map(s => tw(s, 8))));
    const bb = o.bb || (lab === 'none' ? [cx - 15, y + 10, 30, 44] : [L - 2, y - 1, R - L + 4, (lab === 'std' ? 58 : cy - y + 24)]);
    return add(p, { k: 'tog', id, cx, cy, y, t, pos, show, lab, fs, key: o.key || id, wide: o.wide, bb: R2(bb) });
  };
  /* 横に動く小さなトグルスイッチ。左・まん中・右 */
  const htog = (p, id, cx, cy, t, pos, o = {}) => {
    const show = o.show || pos, Lw = tw(show[0], 7.6), Rw = tw(show[pos.length - 1], 7.6), tp = o.tp || 'above';
    const top = cy - (t && tp === 'above' ? 24 : pos.length === 3 ? 20 : 11), bot = cy + (t && tp === 'below' ? 22 : 11);
    const bb = [cx - 13 - Lw, top, Lw + Rw + 26, bot - top];
    return add(p, { k: 'htog', id, cx, cy, t, pos, show, tp, key: o.key || id, def: o.def, num: o.num, midb: o.midb, bb: R2(bb) });
  };
  /* 押しボタン。lt(st) で [上の文字, 色|null, 下の文字, 色|null]。sty：leg＝上下の表示 / bar＝上に3本の線 / lab＝文字だけ */
  const pb = (p, id, x, y, w, h, t, lt, o = {}) => add(p, { k: 'pb', id, x, y, w, h, t, lt, o, bb: [x - 5, y - (t ? 14 : 4), w + 10, h + (t ? 18 : 8)] });
  /* 丸い押しボタン */
  const rb = (p, id, cx, cy, r, t, o = {}) => add(p, { k: 'rb', id, cx, cy, r, t, o, bb: R2([cx - Math.max(r + 3, tw(t, 7.6) / 2 + 2), cy - r - 13, 2 * Math.max(r + 3, tw(t, 7.6) / 2 + 2), 2 * r + 17]) });
  /* まわすつまみ。ang：位置ごとの角度（度、右が0で左回り） */
  const rot = (p, id, cx, cy, r, pos, ang, o = {}) => {
    const lr = r + (o.lr || 9), fs = o.fs || 7.6, show = o.show || pos;
    let x0 = cx - r - 4, x1 = cx + r + 4, y0 = cy - r - 4, y1 = cy + r + 4;
    show.forEach((s, j) => { const a = ang[j] * Math.PI / 180, lx = cx + lr * Math.cos(a), ly = cy - lr * Math.sin(a), w = tw(s, fs), c = Math.cos(a); const xa = c > .3 ? lx : c < -.3 ? lx - w : lx - w / 2; x0 = Math.min(x0, xa); x1 = Math.max(x1, xa + w); y0 = Math.min(y0, ly - fs); y1 = Math.max(y1, ly + fs * (String(s).split('\n').length)); });
    return add(p, { k: 'rot', id, cx, cy, r, pos, ang, show, lr, fs, sty: o.sty || 'light', key: o.key || id, def: o.def, noarc: o.noarc, bb: R2(o.bb || [x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4]) });
  };
  const knob0 = (p, cx, cy, r, t, o = {}) => add(p, { k: 'knob0', cx, cy, r, t, o });
  const line = (p, d, c = '#dfe6ea', w = 1.2) => add(p, { k: 'ln', d, c, w });

  /* ===== 頭上パネル ===== */
  {
    const P = 'ovhd';
    dim(P, 8, 8, 132, 64, 'ADIRS'); dim(P, 8, 76, 132, 70, 'F/CTL・EVAC・EMER ELEC'); dim(P, 8, 150, 132, 80, 'GPWS・RCDR・OXYGEN');
    face(P, 8, 234, 132, 100, 'CALLS', { ty: 248 });
    [['MECH', 26], ['ALL', 58], ['FWD', 90], ['AFT', 122]].forEach(([s, x]) => rb(P, s === 'ALL' ? 'calls' : null, x, 284, 11, s));
    pb(P, null, 100, 304, 32, 22, '', () => ['EMER', null, '', null], { sty: 'lab', guard: 1 });
    dim(P, 8, 338, 132, 134, 'WIPER');
    dim(P, 620, 8, 132, 150, '3rd ACP・F/CTL'); dim(P, 620, 162, 132, 130, 'CARGO・VENT・ENG MAN START'); dim(P, 620, 296, 132, 176, 'WIPER');
    dim(P, 148, 8, 464, 30, 'FIRE'); dim(P, 148, 42, 464, 28, 'HYD'); dim(P, 148, 74, 464, 28, 'FUEL'); dim(P, 148, 106, 464, 32, 'ELEC');

    /* AIR COND：温度のつまみ、緑の空気の通り道、PACKとBLEEDのボタン */
    face(P, 148, 142, 464, 110, '', { noscrew: 1 });
    deco(P, () => {
      let h = tx(159, 158, 'A\nI\nR', { s: 7, a: 'middle', b: 1 }) + tx(159, 196, 'C\nO\nN\nD', { s: 7, a: 'middle', b: 1 }) + tx(601, 158, 'A\nI\nR', { s: 7, a: 'middle', b: 1 }) + tx(601, 196, 'C\nO\nN\nD', { s: 7, a: 'middle', b: 1 });
      h += `<path d="M192 200H568M192 210V200M568 210V200M300 184V200M380 184V200M460 184V200M238 214V200M422 214V200M468 216V200M524 214V200" stroke="${DUCT}" stroke-width="1.4" fill="none"/>`;
      [[300, 'COCKPIT'], [380, 'FWD CABIN'], [460, 'AFT CABIN']].forEach(([x, s]) => {
        const w = tw(s, 6.6) + 8;
        h += `<rect x="${x - w / 2}" y="148" width="${w}" height="10" fill="none" stroke="#dfe6ea" stroke-width=".9"/>` + tx(x, 156, s, { s: 6.6, a: 'middle', b: 1 }) + tx(x - 13, 191, 'COLD', { s: 6, a: 'end' }) + tx(x + 13, 191, 'HOT', { s: 6 });
      });
      h += tx(192, 153, 'PACK FLOW', { s: 6.2, a: 'middle', b: 1 }) + tx(192, 161, 'NORM', { s: 6, a: 'middle' }) + tx(180, 178, 'LO', { s: 6, a: 'end' }) + tx(204, 178, 'HI', { s: 6 });
      [[238, 'ENG 1 BLEED'], [422, 'APU BLEED'], [524, 'ENG 2 BLEED'], [468, 'X BLEED']].forEach(([x, s]) => { h += tx(x, 248, s, { s: 6.4, a: 'middle', b: 1 }); });
      return h;
    });
    [300, 380, 460].forEach(x => knob0(P, x, 174, 10, '', { sty: 'light' }));
    knob0(P, 192, 172, 8, '', { sty: 'light' });
    pb(P, null, 548, 156, 26, 18, 'HOT AIR', () => ['FAULT', null, 'OFF', null], { tfs: 6.2 });
    const off = k => st => ['FAULT', null, 'OFF', st[k] === 'OFF' ? 'w' : null];
    pb(P, 'pack1', 176, 214, 32, 24, 'PACK 1', off('pack1')); pb(P, 'pack2', 552, 214, 32, 24, 'PACK 2', off('pack2'));
    pb(P, null, 226, 216, 24, 20, '', () => ['FAULT', null, 'OFF', null]); pb(P, null, 410, 216, 24, 20, '', () => ['FAULT', null, 'ON', null]); pb(P, null, 512, 216, 24, 20, '', () => ['FAULT', null, 'OFF', null]);
    rot(P, null, 468, 228, 7, ['SHUT', 'AUTO', 'OPEN'], [160, 90, 20], { lr: 8, fs: 6, def: 'AUTO', noarc: 1 });

    /* ANTI ICE */
    face(P, 148, 256, 270, 44, 'ANTI ICE', { tx: 236, ty: 268, fs: 8.6 });
    line(P, 'M204 262V296M350 262V296');
    const on = k => st => ['FAULT', null, 'ON', st[k] === 'ON' ? 'b' : null];
    pb(P, 'wai', 162, 275, 30, 21, 'WING', on('wai'), { tfs: 7.4 });
    pb(P, 'eai1', 270, 275, 30, 21, 'ENG 1', on('eai1'), { tfs: 7.4 }); pb(P, 'eai2', 310, 275, 30, 21, 'ENG 2', on('eai2'), { tfs: 7.4 });
    pb(P, null, 376, 275, 30, 21, 'PROBE/WINDOW\nHEAT', () => ['', null, 'ON', null], { tfs: 6, tdy: -6 });
    dim(P, 422, 256, 190, 44, 'CAB PRESS');

    /* EXT LT：上の段 STROBE・BEACON・WING・NAV & LOGO、下の段 RWY TURN OFF・LAND L/R・NOSE */
    face(P, 148, 304, 248, 168, 'EXT LT', { tx: 268, ty: 318, fs: 9 });
    tog(P, 'strobe', 182, 320, 'STROBE', ['ON', 'AUTO', 'OFF']); tog(P, 'beacon', 238, 320, 'BEACON', ['ON', 'OFF']);
    tog(P, 'wing', 294, 320, 'WING', ['ON', 'OFF']); tog(P, 'navlogo', 352, 320, 'NAV & LOGO', ['2', '1', 'OFF'], { fs: 7.6 });
    tog(P, 'rwyto', 182, 388, 'RWY TURN OFF', ['ON', 'OFF'], { fs: 7.2 });
    tog(P, 'landL', 238, 390, '', ['ON', 'OFF', 'RETRACT'], { lab: 'none', wide: 1 }); tog(P, 'landR', 298, 390, '', ['ON', 'OFF', 'RETRACT'], { lab: 'none', wide: 1 });
    deco(P, () => tx(268, 395, 'LAND', { s: 8.4, a: 'middle', b: 1 }) + `<path d="M222 405V399H232M244 399H252M284 399H292M304 399H314V405" stroke="#dfe6ea" stroke-width="1.2" fill="none"/>` + tx(238, 402.5, 'L', { s: 8, a: 'middle', b: 1 }) + tx(298, 402.5, 'R', { s: 8, a: 'middle', b: 1 }) +
      tx(268, 416, 'ON', { s: 7.6, a: 'middle', b: 1 }) + tx(268, 428, 'OFF', { s: 7.6, a: 'middle', b: 1 }) + tx(268, 444, 'RETRACT', { s: 7.2, a: 'middle', b: 1 }));
    tog(P, 'nose', 352, 388, 'NOSE', ['T.O.', 'TAXI', 'OFF'], { lab: 'right', show: ['T.O', 'TAXI', 'OFF'] });
    face(P, 400, 304, 40, 168, 'APU', { ty: 320, fs: 9 });
    pb(P, 'apuM', 406, 342, 28, 26, 'MASTER SW', st => ['FAULT', null, 'ON', st.apuM === 'ON' ? 'b' : null], { tfs: 6.2 });
    pb(P, 'apuS', 406, 406, 28, 26, 'START', st => ['AVAIL', null, 'ON', st.apuS === 'ON' ? 'b' : null], { tfs: 7.2 });
    dim(P, 444, 304, 168, 36, 'INT LT');
    face(P, 444, 344, 168, 128, 'SIGNS', { ty: 358, fs: 9 });
    tog(P, 'seat', 470, 362, 'SEAT BELTS', ['ON', 'OFF'], { fs: 7.2 }); tog(P, 'nosmk', 528, 362, 'NO SMOKING', ['ON', 'AUTO', 'OFF'], { fs: 7.2 });
    tog(P, 'emer', 580, 362, 'EMER EXIT LT', ['ON', 'ARM', 'OFF'], { lab: 'right', fs: 6.8 });
  }

  /* ===== グレアシールド ===== */
  {
    const P = 'glare';
    /* 警告の灯り */
    face(P, 8, 10, 100, 190, '');
    pb(P, 'mwarn', 18, 22, 38, 32, '', () => ['MASTER\nWARN', null, '', null], { sty: 'lab', col: 'r' });
    pb(P, 'mcaut', 60, 22, 38, 32, '', () => ['MASTER\nCAUT', null, '', null], { sty: 'lab', col: 'a' });
    pb(P, 'autoland', 18, 66, 38, 24, '', () => ['AUTO\nLAND', null, '', null], { sty: 'lab', col: 'r', fs: 6.8 });
    pb(P, null, 60, 66, 38, 24, '', () => ['SIDE STICK\nPRIORITY', null, '', null], { sty: 'lab', fs: 5.6 });
    rb(P, 'chrono', 37, 130, 9, 'CHRONO');
    knob0(P, 79, 130, 11, 'LOUD SPKR', { tp: 'above', fs: 6.4 });

    /* EFIS：左に気圧、FD・LS、右にNDのつまみ */
    face(P, 114, 10, 250, 190, '');
    fn(P, 'baro', [120, 22, 76, 118], st => {
      const s = st.baro || 'QNH 1013', std = s === 'STD';
      return `<rect x="128" y="28" width="62" height="32" rx="3" fill="#0b0c0c"/>` + (std ? '' : tx(178, 37, 'QNH', { s: 7.2, c: AMB, a: 'middle', b: 1 })) + tx(159, 56, std ? 'Std' : s.replace('QNH ', ''), { s: 17, c: AMB, a: 'middle', f: 'B612 Mono' }) +
        `<path d="M142 100A21 21 0 0 1 176 100" fill="none" stroke="${RING}" stroke-width="1.5"/>` + tx(140, 95, 'in Hg', { s: 6.6, a: 'end' }) + tx(179, 95, 'hPa', { s: 6.6 }) +
        `<circle cx="159" cy="116" r="19" fill="#121518"/><circle cx="159" cy="116" r="14" fill="#cfd5d9" stroke="#7d878e"/>` + tx(159, 114, 'PULL', { s: 6.4, c: '#55606a', a: 'middle', b: 1 }) + tx(159, 122, 'STD', { s: 6.4, c: '#55606a', a: 'middle', b: 1 });
    });
    pb(P, 'fd', 124, 166, 30, 24, '', () => ['', null, 'FD', null], { sty: 'bar', bar: st => st.fd === 'ON' });
    pb(P, 'ls', 160, 166, 30, 24, '', () => ['', null, 'LS', null], { sty: 'bar', bar: st => st.ls === 'ON' });
    line(P, 'M198 22V196');
    ['CSTR', 'WPT', 'VOR D', 'NDB', 'ARPT'].forEach((s, i) => pb(P, i ? null : 'cstr', 206 + i * 31, 24, 26, 20, '', () => ['', null, s, null], { sty: 'bar', fs: 6.8, bar: st => !i && st.cstr === 'ON' }));
    rot(P, 'ndmode', 244, 112, 16, ['LS', 'VOR', 'NAV', 'ARC', 'PLAN'], [180, 140, 95, 45, 0], { lr: 9, fs: 7.4 });
    deco(P, () => tx(222, 84, 'ROSE', { s: 7.2, a: 'end', b: 1 }) + `<path d="M206 88V106" stroke="#dfe6ea" stroke-width=".9"/>`);
    rot(P, 'ndrange', 326, 112, 16, ['10', '20', '40', '80', '160', '320'], [180, 135, 95, 50, 5, -35], { lr: 9, fs: 7.2 });
    [[244, '1'], [326, '2']].forEach(([x, n]) => htog(P, null, x, 172, '', ['ADF', 'OFF', 'VOR'], { def: 'OFF', num: n, midb: 1 }));

    /* FCU：上に1本の表示の帯、下につまみとボタン */
    face(P, 370, 10, 382, 190, '');
    deco(P, () => `<rect x="380" y="17" width="364" height="32" rx="4" fill="#0b0c0c" stroke="#000"/><line x1="560" y1="19" x2="560" y2="47" stroke="#2b2e31" stroke-width="3"/>` +
      tx(404, 27, 'SPD', { s: 7.4, c: AMB, a: 'middle', b: 1 }) + tx(468, 27, 'HDG', { s: 7.4, c: AMB, a: 'middle', b: 1 }) + tx(496, 27, 'LAT', { s: 7.4, c: AMB, a: 'middle', b: 1 }) + tx(538, 42, 'HDG', { s: 7.4, c: AMB, a: 'middle', b: 1 }) +
      tx(578, 42, 'V/S', { s: 7.4, c: AMB, a: 'middle', b: 1 }) + tx(620, 27, 'ALT', { s: 7.4, c: AMB, a: 'middle', b: 1 }) + tx(668, 27, 'LVL/CH', { s: 7.4, c: AMB, a: 'middle', b: 1 }) + tx(718, 27, 'V/S', { s: 7.4, c: AMB, a: 'middle', b: 1 }) +
      `<path d="M632 24.5h12v3M694 24.5h12v3" stroke="${AMB}" stroke-width="1" fill="none"/>` + `<path d="M518 58V194M610 58V194" stroke="#dfe6ea" stroke-width="1.2"/>`);
    const val = (x, y, s, dot) => tx(x, y, s, { s: 15, c: AMB, a: 'middle', f: 'B612 Mono' }) + (dot ? `<circle cx="${dot}" cy="${y - 5}" r="3.6" fill="${AMB}"/>` : '');
    const fk = (cx, cy, r, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#161a1d"/><circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${RING}" stroke-width="1.3"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#cfd5d9" stroke="#7d878e"/><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="#a9b2b8" stroke-dasharray="2 2.2"/>` + extra;
    rb(P, null, 386, 74, 8, '', { rim: RING });
    deco(P, () => tx(386, 92, 'SPD\nMACH', { s: 6.4, a: 'middle', b: 1 }));
    fn(P, 'spd', [396, 16, 50, 108], st => (st.spd === '---' ? val(410, 43, '---', 432) : val(416, 43, st.spd)) + fk(420, 98, 17));
    fn(P, 'hdg', [456, 16, 52, 108], () => val(474, 43, '---', 496) + fk(482, 98, 17, `<path d="M482 90l7 12h-14z" fill="none" stroke="#2d518f" stroke-width="1.7" stroke-linejoin="round"/>`));
    pb(P, 'loc', 466, 156, 32, 20, '', () => ['', null, 'LOC', null], { sty: 'bar', bar: st => st.loc === 'ON' });
    rb(P, null, 564, 72, 9, '', { rim: RING });
    deco(P, () => tx(551, 70, 'HDG\nTRK', { s: 6.2, a: 'end', b: 1 }) + tx(577, 70, 'V/S\nFPA', { s: 6.2, b: 1 }));
    pb(P, 'ap1', 530, 96, 28, 24, '', () => ['', null, 'AP 1', null], { sty: 'bar', fs: 7.6, bar: st => st.ap1 === 'ON' });
    pb(P, 'ap2', 570, 96, 28, 24, '', () => ['', null, 'AP 2', null], { sty: 'bar', fs: 7.6, bar: st => st.ap2 === 'ON' });
    pb(P, 'athr', 545, 152, 38, 24, '', () => ['', null, 'A/THR', null], { sty: 'bar', fs: 7.6, bar: st => st.athr === 'ON' });
    fn(P, 'alt', [600, 16, 68, 108], st => val(628, 43, /^FL/.test(st.alt) ? String(+st.alt.slice(2) * 100) : String(st.alt), 660) +
      tx(625, 76, '100', { s: 6.4, a: 'end', b: 1 }) + tx(658, 76, '1000', { s: 6.4, b: 1 }) + `<path d="M626 82l3 3M658 82l-3 3" stroke="#dfe6ea"/>` + fk(642, 100, 16));
    rb(P, null, 682, 70, 8, '', { rim: RING });
    deco(P, () => tx(682, 87, 'METRIC\nALT', { s: 6, a: 'middle', b: 1 }));
    fn(P, 'vs', [680, 16, 66, 128], () => val(712, 43, '-----') + fk(722, 106, 15) +
      `<path d="M703 92A20 20 0 0 0 703 120" fill="none" stroke="#dfe6ea" stroke-width="1.3"/><path d="M703 92l5 -1M703 92l1 5M703 120l5 1M703 120l1 -5" stroke="#dfe6ea" stroke-width="1.3"/>` + tx(724, 82, 'UP', { s: 7.4, a: 'middle', b: 1 }) + tx(724, 137, 'DN', { s: 7.4, a: 'middle', b: 1 }));
    pb(P, 'exped', 626, 156, 32, 20, '', () => ['', null, 'EXPED', null], { sty: 'bar', fs: 7 });
    pb(P, 'appr', 704, 156, 32, 20, '', () => ['', null, 'APPR', null], { sty: 'bar', fs: 7.4, bar: st => st.appr === 'ON' });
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
    /* LDG GEAR の表示と BRK FAN */
    face(P, 604, 8, 148, 62, '');
    deco(P, st => {
      const dn = st.gear === 'DOWN';
      let h = tx(652, 23, 'LDG GEAR', { s: 8.6, a: 'middle', b: 1 }) + `<line x1="702" y1="14" x2="702" y2="64" stroke="#dfe6ea" stroke-width="1.2"/>`;
      [612, 640, 668].forEach(x => { h += `<rect x="${x}" y="30" width="26" height="26" rx="2" fill="${BTN}" stroke="${RIM}"/><path d="M${x + 6} 39h14l-7 9z" fill="${dn ? LT.g : 'none'}" stroke="${dn ? LT.g : UNLIT}" stroke-width="1.4" stroke-linejoin="round"/>`; });
      return h;
    });
    pb(P, 'brkfan', 712, 32, 30, 24, 'BRK FAN', st => ['HOT', null, 'ON', st.brkfan === 'ON' ? 'b' : null], { tfs: 7.2 });
    /* AUTO BRK と A/SKID */
    face(P, 604, 74, 148, 104, '');
    fn(P, 'abrk', [606, 78, 116, 58], st => {
      let h = tx(664, 88, 'AUTO BRK', { s: 8.6, a: 'middle', b: 1 }) + `<rect x="608" y="92" width="72" height="42" fill="none" stroke="#dfe6ea" stroke-width="1.1"/><rect x="684" y="92" width="36" height="42" fill="none" stroke="#dfe6ea" stroke-width="1.1"/>`;
      ['LO', 'MED', 'MAX'].forEach((s, i) => {
        const x = [612, 646, 688][i], on = st.abrk === s, dc = on && st.decel === 'ON';
        h += tx(x + 14, 101, s, { s: 7.6, a: 'middle', b: 1 }) + `<rect x="${x}" y="104" width="28" height="26" rx="2" fill="${BTN}" stroke="${RIM}"/>` + tx(x + 14, 114, 'DECEL', { s: 6.4, a: 'middle', c: dc ? LT.g : UNLIT, b: dc }) +
          `<rect x="${x + 5}" y="118" width="18" height="9" fill="none" stroke="${on ? LT.b : '#3a4248'}"/>` + tx(x + 14, 125.5, 'ON', { s: 7, a: 'middle', c: on ? LT.b : UNLIT, b: on });
      });
      return h;
    });
    deco(P, () => tx(612, 152, 'A/SKID &\nN/W STRG', { s: 7.4, b: 1 }));
    tog(P, 'askid', 694, 136, '', ['ON', 'OFF'], { lab: 'right', bb: [608, 140, 128, 36] });
    /* 脚のレバー */
    face(P, 604, 184, 148, 170, '');
    fn(P, 'gear', [638, 188, 106, 164], st => {
      const dn = st.gear === 'DOWN', hy = dn ? 318 : 222;
      return tx(716, 199, 'UP', { s: 8.4, a: 'middle', b: 1, c: dn ? DIM : W }) + `<path d="M716 204l12 14h-7v20h-10v-20h-7z" fill="none" stroke="${dn ? DIM : W}" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<path d="M716 334l12 -14h-7v-20h-10v20h-7z" fill="none" stroke="${dn ? W : DIM}" stroke-width="1.5" stroke-linejoin="round"/>` + tx(716, 346, 'DOWN', { s: 8.4, a: 'middle', b: 1, c: dn ? W : DIM }) +
        `<rect x="654" y="204" width="16" height="134" rx="7" fill="#0f1215"/><rect x="644" y="${hy - 13}" width="36" height="26" rx="12" fill="#e6eaec" stroke="#5c676f" stroke-width="1.6"/>` +
        [0, 1, 2, 3, 4].map(i => `<line x1="${650 + i * 6}" y1="${hy - 9}" x2="${650 + i * 6}" y2="${hy + 9}" stroke="#a6b0b6" stroke-width="1.2"/>`).join('');
    });
  }

  /* ===== ペデスタル ===== */
  {
    const P = 'ped';
    fn(P, 'mcdu1', [6, 6, 192, 184], () => `<rect x="8" y="8" width="188" height="180" rx="8" fill="${FACE}" stroke="${EDGE}"/><rect x="30" y="18" width="144" height="74" rx="3" fill="#04060a"/>` +
      [0, 1, 2, 3, 4].map(i => `<rect x="${40 + (i % 2) * 40}" y="${28 + i * 12}" width="${i % 2 ? 80 : 54}" height="4" fill="${['#fff', '#4fd8ff', '#2fe36b', '#4fd8ff', '#fff'][i]}" opacity=".75"/>`).join('') +
      Array.from({ length: 24 }, (_, i) => `<rect x="${24 + (i % 8) * 20}" y="${104 + Math.floor(i / 8) * 24}" width="16" height="16" rx="3" fill="#20262b" stroke="#0c0f11"/>`).join('') + tx(102, 184, 'MCDU', { s: 10, a: 'middle', c: DIM }));
    dim(P, 8, 196, 188, 110, 'RMP・ACP（無線）');
    /* 気象レーダー */
    face(P, 8, 314, 188, 148, 'WXR', { tx: 18, ta: 'start', ty: 328, fs: 8 });
    knob0(P, 36, 364, 10, 'GAIN', { tp: 'above', sty: 'dark' });
    htog(P, null, 100, 362, 'MULTISCAN', ['MAN', 'AUTO'], { def: 'AUTO' });
    knob0(P, 164, 364, 10, 'TILT', { tp: 'above', sty: 'dark' });
    knob0(P, 36, 408, 9, 'MODE', { tp: 'above', sty: 'dark' });
    htog(P, null, 100, 406, 'GCS', ['OFF', 'AUTO'], { def: 'AUTO' });
    htog(P, 'wxr', 52, 438, 'SYS', ['1', 'OFF', '2'], { tp: 'below' });
    htog(P, 'pws', 140, 438, 'PWS', ['OFF', 'AUTO'], { tp: 'below' });
    dim(P, 8, 468, 188, 86, 'ACP・照明');
    dim(P, 564, 8, 188, 180, 'MCDU 2（副操縦士）'); dim(P, 564, 196, 188, 110, 'RMP・ACP（無線）');
    /* ATC / TCAS */
    face(P, 564, 314, 188, 244, 'ATC / TCAS', { tx: 574, ta: 'start', ty: 328, fs: 8 });
    rot(P, 'xpdr', 606, 362, 10, ['STBY', 'AUTO', 'ON'], [160, 90, 20], { sty: 'dark' });
    deco(P, () => tx(606, 386, 'XPDR', { s: 6.6, a: 'middle', c: DIM, b: 1 }));
    rot(P, null, 606, 406, 7, ['1', '2'], [150, 30], { sty: 'dark', fs: 7, lr: 7, def: '1', noarc: 1 });
    rot(P, 'altrpt', 606, 440, 10, ['OFF', 'ON'], [160, 20], { sty: 'dark' });
    deco(P, () => tx(606, 462, 'ALT RPTG', { s: 6.6, a: 'middle', b: 1 }) + `<rect x="642" y="334" width="98" height="28" rx="3" fill="#0b0c0c"/>` + tx(691, 355, '2455', { s: 18, c: '#ff8a3d', a: 'middle', f: 'B612 Mono' }) +
      ['1', '2', '3', '4', '5', '6', '7', '0', 'CLR'].map((s, i) => { const x = 640 + (i % 3) * 24, y = 370 + Math.floor(i / 3) * 22; return `<rect x="${x}" y="${y}" width="22" height="18" rx="2" fill="${BTN}" stroke="#30373c"/>` + tx(x + 11, y + 13, s, { s: s.length > 1 ? 7 : 9, a: 'middle', b: 1 }); }).join('') +
      `<line x1="572" y1="474" x2="744" y2="474" stroke="#dfe6ea" stroke-width="1"/>`);
    rb(P, null, 733, 406, 9, 'IDENT');
    rot(P, 'traffic', 612, 512, 11, ['THRT', 'ALL', 'ABV', 'BLW'], [165, 115, 65, 15], { sty: 'dark' });
    rot(P, 'tcas', 706, 512, 11, ['STBY', 'TA', 'TA/RA'], [165, 90, 15], { sty: 'dark' });
    deco(P, () => tx(612, 546, 'TRAFFIC', { s: 6.6, a: 'middle', c: DIM, b: 1 }) + tx(706, 546, 'TCAS', { s: 7.6, a: 'middle', b: 1 }));
    /* ECAM の操作パネル */
    face(P, 204, 8, 352, 96, 'ECAM', { tx: 214, ta: 'start', ty: 21, fs: 8.6 });
    deco(P, () => tx(232, 32, 'UPPER', { s: 6.2, a: 'middle', b: 1 }) + tx(232, 70, 'LOWER', { s: 6.2, a: 'middle', b: 1 }) + `<rect x="504" y="13" width="42" height="22" rx="2" fill="#1d1416" stroke="#4d2a2e"/>` + tx(525, 22, 'EMER\nCANC', { s: 6.2, a: 'middle', c: '#b85a5a', b: 1 }) + `<path d="M506 15l38 18M544 15l-38 18" stroke="#3b2427" stroke-width="1"/>`);
    knob0(P, 232, 46, 8, '', { sty: 'light' }); knob0(P, 232, 84, 8, '', { sty: 'light' });
    pb(P, 'toconf', 278, 13, 40, 22, '', () => ['T.O\nCONFIG', null, '', null], { sty: 'lab', fs: 6.4 });
    [['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL'], ['APU', 'COND', 'DOOR', 'WHEEL', 'F CTL', 'ALL'], ['CLR', '', 'STS', 'RCL', '', 'CLR']].forEach((row, r) => row.forEach((s, i) => {
      if (s) pb(P, s === 'WHEEL' ? 'wheel' : null, 268 + i * 48, 42 + r * 20, 40, 16, '', () => ['', null, s, null], { sty: 'bar', fs: 6.6, one: 1, bar: st => s === 'WHEEL' && st.sd === 'WHEEL' });
    }));
    /* 推力レバー：両側に黒いトリムの輪、まん中に段の目盛り */
    fn(P, 'thr', [206, 112, 348, 220], st => {
      const Y = { TOGA: 138, FLX: 164, CL: 190, '50': 224, IDLE: 252, REVIDLE: 270, REV: 306 }, y = Y[st.thr] || 252, rev = /REV/.test(st.thr);
      let h = `<rect x="204" y="110" width="352" height="224" rx="8" fill="#262c31" stroke="${EDGE}"/>`;
      [212, 520].forEach(x => { h += `<rect x="${x}" y="120" width="28" height="204" rx="13" fill="#0f1215" stroke="#3a4248"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="${x + 5}" y1="${132 + i * 16}" x2="${x + 23}" y2="${132 + i * 16}" stroke="#d9dde0" stroke-width="2.4" opacity=".5"/>`).join(''); });
      h += `<rect x="248" y="120" width="264" height="204" rx="4" fill="#1d2226"/>`;
      [['TO GA', 138], ['FLX MCT', 164], ['CL', 190], ['0', 252], ['FULL', 312]].forEach(([s, yy]) => { h += `<line x1="300" y1="${yy}" x2="508" y2="${yy}" stroke="#aab4bb" stroke-width=".8" opacity=".55"/>` + tx(296, yy + 3, s, { s: 8.4, a: 'end', b: 1 }); });
      h += tx(280, 256, 'IDLE', { s: 7, a: 'end', c: DIM }) + tx(270, 222, 'A/THR', { s: 8, a: 'middle', b: 1, rot: -90 }) + `<path d="M280 196v52" stroke="#dfe6ea" stroke-width="1"/>`;
      h += `<rect x="286" y="272" width="12" height="32" fill="none" stroke="#ff7a2e" stroke-width="1"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M286 ${280 + i * 5}l12 -8" stroke="#ff7a2e" stroke-width="1.6"/>`).join('') + tx(282, 292, 'REV', { s: 8.4, a: 'end', b: 1, c: '#ff8a3d' });
      [360, 452].forEach(x => {
        h += `<rect x="${x - 5}" y="126" width="10" height="196" rx="5" fill="#0b0d0f"/><line x1="${x}" y1="330" x2="${x}" y2="${y}" stroke="#4f585e" stroke-width="7"/><rect x="${x - 32}" y="${y - 11}" width="64" height="22" rx="5" fill="#2b3237" stroke="#9aa4ab" stroke-width="1.4"/><rect x="${x - 26}" y="${y - 5}" width="52" height="7" rx="3" fill="#59636a"/><circle cx="${x + (x < 400 ? -38 : 38)}" cy="${y}" r="6.5" fill="#d93434" stroke="#5c1111"/>` +
          (rev ? `<rect x="${x - 14}" y="${y + 11}" width="28" height="9" rx="3" fill="#ffb02e"/>` : '');
      });
      return h;
    });
    /* スピードブレーキ */
    face(P, 206, 338, 90, 218, '');
    fn(P, 'sb', [208, 340, 86, 214], st => {
      const arm = st.sb === 'ARM', y = arm ? 375 : 384;
      let h = `<rect x="214" y="346" width="76" height="14" rx="1" fill="${arm ? W : 'none'}" stroke="${W}" stroke-width="1.2"/>` + tx(252, 356, 'GND SPLRS ARMED', { s: 6.2, a: 'middle', b: 1, c: arm ? '#1c2a35' : W }) +
        `<path d="M258 374v-11M255 366l3 -4 3 4M286 374v-11M283 366l3 -4 3 4" stroke="${W}" stroke-width="1.2" fill="none"/><rect x="266" y="370" width="12" height="172" rx="6" fill="#0f1215"/>`;
      [['RET', 384], ['1/2', 460], ['FULL', 536]].forEach(([s, yy]) => { h += `<line x1="256" y1="${yy}" x2="264" y2="${yy}" stroke="#dfe6ea"/>` + tx(254, yy + 3, s, { s: 8, a: 'end', b: 1, c: s === 'RET' ? W : DIM }); });
      h += tx(214, 486, 'SPEED\nBRAKE', { s: 8.4, b: 1 });
      return h + `<rect x="259" y="${y - 11}" width="26" height="22" rx="4" fill="#15181b" stroke="#5a636a" stroke-width="1.4"/>`;
    });
    /* ENG：MASTER 1・2 のレバーと MODE のつまみ */
    face(P, 300, 338, 160, 104, 'ENG', { ty: 352, fs: 9 });
    const master = (id, cx, n) => fn(P, id, [cx - 17, 354, 34, 86], st => {
      const on = st[id] === 'ON', cy = on ? 392 : 410;
      return tx(cx, 362, 'MASTER ' + n, { s: 6.8, a: 'middle', b: 1 }) + tx(cx, 374, 'ON', { s: 7.4, a: 'middle', c: on ? W : DIM, b: on }) + tx(cx, 437, 'OFF', { s: 7.4, a: 'middle', c: on ? DIM : W, b: !on }) +
        `<circle cx="${cx}" cy="401" r="15" fill="#101315" stroke="${RING}" stroke-width="1.4"/><rect x="${cx - 13}" y="${cy - 12}" width="26" height="24" rx="3" fill="#15181b" stroke="#4b545b"/>` + tx(cx, cy - 2, 'ENG', { s: 7.2, a: 'middle', b: 1 }) + tx(cx, cy + 9, n, { s: 9, a: 'middle', b: 1 });
    });
    master('eng1', 323, '1'); master('eng2', 437, '2');
    deco(P, () => tx(380, 384, 'MODE', { s: 7.2, a: 'middle', b: 1 }));
    rot(P, 'engmode', 380, 414, 12, ['CRANK', 'NORM', 'IGN'], [160, 90, 20], { show: ['CRANK', 'NORM', 'IGN\nSTART'], lr: 8, fs: 6.8 });
    dim(P, 300, 448, 160, 20, 'RUD TRIM');
    /* パーキングブレーキ：T字のハンドルを引いて右へ回す */
    face(P, 300, 474, 160, 82, '');
    fn(P, 'pbrk', [302, 476, 156, 78], st => {
      const on = st.pbrk === 'ON';
      return tx(310, 496, 'PARKING BRK', { s: 8.8, b: 1 }) + tx(316, 508, 'PULL & TURN', { s: 7.2 }) +
        `<path d="M420 484A32 32 0 0 1 452 516" fill="none" stroke="${RING}" stroke-width="1.4"/>` + tx(408, 488, 'OFF', { s: 7.6, a: 'end', c: on ? DIM : W, b: !on }) + tx(456, 532, 'ON', { s: 7.6, a: 'end', c: on ? W : DIM, b: on }) +
        `<g transform="rotate(${on ? 90 : 0} 420 516)"><path d="M428 504l14 12l-14 12z" fill="#cdd3d7" stroke="#6c767d"/><rect x="411" y="484" width="18" height="64" rx="3" fill="#121518" stroke="#3b4349"/>${tx(420, 516, 'PARK BRK', { s: 6.6, a: 'middle', b: 1, rot: 90 })}</g>`;
    });
    /* フラップ */
    face(P, 466, 338, 90, 218, '');
    fn(P, 'flaps', [468, 340, 86, 214], st => {
      const L = ['0', '1', '2', '3', 'FULL'], i = Math.max(0, L.indexOf(st.flaps)), Y = [378, 416, 456, 496, 534], y = Y[i];
      return `<rect x="482" y="366" width="12" height="178" rx="6" fill="#0f1215"/>` + L.map((s, j) => `<line x1="497" y1="${Y[j]}" x2="503" y2="${Y[j]}" stroke="#dfe6ea"/>` + tx(506, Y[j] + 3, s, { s: 8.4, c: j === i ? W : DIM, b: j === i })).join('') +
        tx(538, 452, 'FLAPS', { s: 9, a: 'middle', b: 1 }) + `<rect x="473" y="${y - 11}" width="30" height="22" rx="4" fill="#15181b" stroke="#5a636a" stroke-width="1.4"/>`;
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
    const tilt = st => st.stick === 'F' ? -12 : st.stick === 'A' ? 12 : 0;
    fn(P, 'stick', [330, 20, 150, 284], st => {
      const d = tilt(st);
      return `<rect x="345" y="244" width="120" height="42" rx="7" fill="#9eabb4"/><rect x="357" y="236" width="96" height="38" rx="6" fill="#b8c3ca"/><rect x="369" y="228" width="72" height="32" rx="5" fill="#cbd4d9"/><rect x="384" y="226" width="42" height="20" rx="3" fill="#121518"/>` +
        `<g transform="rotate(${d} 405 236)"><path d="M394 236L391 156Q386 118 391 100Q398 82 414 84Q432 88 431 108Q429 126 421 142L418 236Z" fill="#191d20" stroke="#000" stroke-width="1.5"/><path d="M396 100Q403 90 415 92" stroke="#3c454a" stroke-width="3" fill="none"/><path d="M388 150q-8 4 -7 16" stroke="#2c3337" stroke-width="5" fill="none" stroke-linecap="round"/></g>` +
        (d ? `<path d="M${d < 0 ? 380 : 432} 70 h${d < 0 ? -34 : 34}" stroke="#ffb02e" stroke-width="3"/><path d="M${d < 0 ? 346 : 466} 70 l${d < 0 ? 8 : -8} -6 v12z" fill="#ffb02e"/>${tx(405, 60, d < 0 ? '前へ' : '手前へ', { s: 10, a: 'middle', c: '#ffb02e', b: 1 })}` : '') + tx(405, 300, 'SIDESTICK', { s: 10, a: 'middle', c: DIM });
    });
    fn(P, 'tko', [413, 93, 24, 24], st => `<g transform="rotate(${tilt(st)} 405 236)"><circle cx="425" cy="105" r="7" fill="#d93434" stroke="#5c1111" stroke-width="2"/></g>`);
    fn(P, 'tiller', [510, 20, 132, 156], () => {
      let h = `<circle cx="575" cy="104" r="50" fill="#1b2024" stroke="#2f383e" stroke-width="2"/>`;
      for (let i = 0; i <= 14; i++) { const a = (200 + i * 10) * Math.PI / 180; h += `<line x1="${575 + 42 * Math.cos(a)}" y1="${104 - 42 * Math.sin(a)}" x2="${575 + 47 * Math.cos(a)}" y2="${104 - 47 * Math.sin(a)}" stroke="#d9dde0" stroke-width="${i % 7 ? 1 : 2}"/>`; }
      return h + `<path d="M531 86Q575 30 619 86L607 96Q575 58 543 96Z" fill="#0f1214" stroke="#363e44" stroke-width="1.5"/><circle cx="575" cy="104" r="17" fill="#0f1214" stroke="#4a5359"/>` + tx(575, 102, 'PEDAL', { s: 6, a: 'middle', b: 1 }) + tx(575, 110, 'DISC', { s: 6, a: 'middle', b: 1 }) + tx(575, 172, 'TILLER', { s: 10, a: 'middle', c: DIM });
    });
    fn(P, 'pedal', [490, 182, 264, 154], st => {
      const b = st.brake === 'ON', ped = x => `<path d="M${x} 196 h70 l-8 130 h-54 z" fill="#2b3339" stroke="#12171a" stroke-width="2"/><rect x="${x + 6}" y="202" width="58" height="34" rx="4" fill="${b ? '#ffb02e' : '#3c464d'}"/>${tx(x + 35, 224, 'BRAKE', { s: 9.4, a: 'middle', c: b ? '#1c1503' : DIM, b: 1 })}${tx(x + 35, 290, 'RUDDER', { s: 9, a: 'middle', c: DIM })}`;
      return ped(520) + ped(640) + (b ? tx(625, 194, 'ブレーキを踏んでいる', { s: 10, a: 'middle', c: '#ffb02e', b: 1 }) : '');
    });
  }

  /* ---- 描く ---- */
  const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#2e3a45" stroke="#93a3b2" stroke-width=".7"/><path d="M${x - 1.7} ${y + 1.1}l3.4 -2.2" stroke="#93a3b2" stroke-width=".8"/>`;
  const collar = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0e1113" stroke="#7d5f3f" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="${r * .62}" fill="#1e2428"/>`;
  /* レバー。d：-1 上（左）、0 まん中（こちら向き）、1 下（右）。h：横向き */
  const lever = (cx, cy, d, len, h, wide) => {
    if (!d) return `<circle cx="${cx}" cy="${cy}" r="${len * .3}" fill="#dfe4e7" stroke="#5b666e"/><circle cx="${cx}" cy="${cy}" r="${len * .13}" fill="#a7b1b8"/>`;
    const tip = wide ? `<rect x="-11" y="${len - 2}" width="22" height="7" rx="3.5" fill="#1b1f22" stroke="#69737a"/>${[-5.5, 0, 5.5].map(v => `<circle cx="${v}" cy="${len + 1.5}" r="1.4" fill="#b8c0c5"/>`).join('')}` : '';
    return `<g transform="translate(${cx} ${cy}) rotate(${h ? (d < 0 ? 90 : -90) : (d < 0 ? 180 : 0)})"><path d="M-2.6 0L-4 ${len}Q0 ${len + 3} 4 ${len}L2.6 0Z" fill="#dfe4e7" stroke="#5b666e"/>${tip}<circle r="${len * .22}" fill="#8e989f"/></g>`;
  };
  function el(o, st, opt) {
    switch (o.k) {
      case 'face': {
        const { x, y, w, h } = o;
        let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${FACE}" stroke="${EDGE}" stroke-width="1.5"/><path d="M${x + 3} ${y + 1.5}h${w - 6}" stroke="${FACEHI}" stroke-width="1.2" opacity=".8"/>`;
        if (!o.o.noscrew && h > 40) s += screw(x + 6, y + 6) + screw(x + w - 6, y + 6) + screw(x + 6, y + h - 6) + screw(x + w - 6, y + h - 6);
        return s + (o.t ? tx(o.o.tx ?? x + w / 2, o.o.ty ?? y + 13, o.t, { s: o.o.fs || 9.6, a: o.o.ta || 'middle', b: 1 }) : '');
      }
      case 'dim': return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="4" fill="${DIMF}" stroke="${EDGE}"/>${tx(o.x + o.w / 2, o.y + o.h / 2 + 4, o.t, { s: Math.min(9.4, (o.w - 10) / ([...o.t].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 1 : .62), 0))), a: 'middle', c: DIMT })}`;
      case 'note': return o.t.map((s, i) => tx(o.x, o.y + i * 15, s, { s: 10, c: DIM })).join('');
      case 'ln': return `<path d="${o.d}" stroke="${o.c}" stroke-width="${o.w}" fill="none"/>`;
      case 'knob0': {
        const { cx, cy, r } = o, lt = o.o.sty === 'light';
        const k = lt ? `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="#161a1d"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#cdd3d7" stroke="#6c767d"/><rect x="${cx - r * .28}" y="${cy - r}" width="${r * .56}" height="${r * 2}" rx="2" fill="#e2e6e9" stroke="#8a949a"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 1}" stroke="#56606a" stroke-width="1.2"/>`
          : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1c2124" stroke="#050607" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${r * .6}" fill="#2b3135"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 1}" stroke="#e8ecee" stroke-width="1.6"/>`;
        return k + (o.t ? tx(cx, o.o.tp === 'above' ? cy - r - 6 : cy + r + 11, o.t, { s: o.o.fs || 7.6, a: 'middle', b: 1 }) : '');
      }
      case 'tog': {
        const { cx, cy, y, pos, show } = o, n = pos.length, v = st[o.key], i = Math.max(0, pos.indexOf(v)), d = n === 2 ? (i ? 1 : -1) : i - 1, f = 8;
        let s = o.t ? tx(cx, y + 7, o.t, { s: o.fs, a: 'middle', b: 1 }) : '';
        const lab = (j, x, yy, a) => tx(x, yy, show[j], { s: f, a, c: j === i ? W : DIM, b: 1 });
        if (o.lab === 'std') { s += lab(0, cx, y + 17, 'middle') + lab(n - 1, cx, y + 56, 'middle'); if (n === 3) s += lab(1, cx + 16, cy + 3, 'start'); }
        if (o.lab === 'right') s += pos.map((_, j) => lab(j, cx + 16, n === 3 ? cy - 9 + j * 12 : (j ? cy + 13 : cy - 7), 'start')).join('');
        return s + collar(cx, cy, 11) + lever(cx, cy, d, 11, 0, o.wide);
      }
      case 'htog': {
        const { cx, cy, pos, show } = o, n = pos.length, v = st[o.key] ?? o.def, i = Math.max(0, pos.indexOf(v)), d = n === 2 ? (i ? 1 : -1) : i - 1;
        const c = j => j === i ? W : DIM;
        let s = tx(cx - 12, cy + 3, show[0], { s: 7.6, a: 'end', c: c(0), b: 1 }) + tx(cx + 12, cy + 3, show[n - 1], { s: 7.6, c: c(n - 1), b: 1 });
        if (n === 3) s += tx(cx, o.midb ? cy + 17 : cy - 11, show[1], { s: 7.6, a: 'middle', c: c(1), b: 1 });
        if (o.t) s += tx(cx, o.tp === 'below' ? cy + 20 : cy - 15, o.t, { s: 7.2, a: 'middle', b: 1 });
        if (o.num) s += tx(cx, cy - 11, o.num, { s: 7.6, a: 'middle', b: 1 });
        return s + collar(cx, cy, 7.5) + lever(cx, cy, d, 10, 1);
      }
      case 'pb': {
        const l = o.lt(st), { x, y, w, h } = o, q = o.o, sty = q.sty || 'leg';
        let s = o.t ? tx(x + w / 2, y - 4 + (q.tdy || 0), o.t, { s: q.tfs || 8, a: 'middle', b: 1 }) : '';
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${BTN}" stroke="${sty === 'leg' ? RIM : '#30373c'}" stroke-width="1.2"/>`;
        if (q.guard) s += `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" rx="2" fill="none" stroke="#5d666d" stroke-width="1.4"/><path d="M${x + w / 3} ${y - 2}V${y + h + 2}M${x + 2 * w / 3} ${y - 2}V${y + h + 2}" stroke="#3a4248"/>`;
        if (sty === 'lab') {
          const fs = q.fs || 7.4, L = String(l[0]).split('\n').length;
          s += tx(x + w / 2, y + h / 2 + fs * .36 - (L - 1) * (fs + 1) / 2, l[0], { s: fs, a: 'middle', c: q.col ? LT[q.col] + '88' : '#d4dade', b: 1 });
        } else if (sty === 'bar') {
          const on = q.bar && q.bar(st), lc = on ? LT.g : '#454d53';
          s += (q.one ? [y + 3.5] : [y + 3.5, y + 6, y + 8.5]).map(yy => `<line x1="${x + 6}" y1="${yy}" x2="${x + w - 6}" y2="${yy}" stroke="${lc}" stroke-width="1.3"/>`).join('') + tx(x + w / 2, y + h - (q.one ? 3.5 : 5), l[2], { s: q.fs || 8, a: 'middle', c: '#eef1f3', b: 1 });
        } else {
          const fs = Math.min(7.4, h * .34);
          if (l[1]) s += tx(x + w / 2, y + h * .38, l[0], { s: fs - .6, a: 'middle', c: LT[l[1]], b: 1 });
          const bw = Math.min(w - 6, tw(l[2], fs) + 6), by = y + h * .55;
          s += `<rect x="${x + w / 2 - bw / 2}" y="${by}" width="${bw}" height="${h * .34}" fill="none" stroke="${l[3] ? LT[l[3]] : '#3a4248'}"/>` + tx(x + w / 2, by + h * .34 - 1.6, l[2], { s: fs, a: 'middle', c: l[3] ? LT[l[3]] : UNLIT, b: 1 });
        }
        return s;
      }
      case 'rb': {
        const { cx, cy, r } = o;
        return (o.t ? tx(cx, cy - r - 4, o.t, { s: 7.6, a: 'middle', b: 1 }) : '') + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#111416" stroke="${o.o.rim || '#2a3034'}" stroke-width="${o.o.rim ? 1.3 : 2}"/><circle cx="${cx}" cy="${cy}" r="${r * .55}" fill="none" stroke="#2c3236"/><circle cx="${cx}" cy="${cy}" r="1.2" fill="#3a4248"/>`;
      }
      case 'rot': {
        const { cx, cy, r, pos, ang, show, lr, fs } = o, v = st[o.key] ?? o.def, i = Math.max(0, pos.indexOf(v)), rad = a => a * Math.PI / 180;
        let s = '';
        if (!o.noarc) { const a0 = rad(ang[0]), a1 = rad(ang[ang.length - 1]), rr = r + 3.5; s += `<path d="M${cx + rr * Math.cos(a0)} ${cy - rr * Math.sin(a0)}A${rr} ${rr} 0 ${ang[0] - ang[ang.length - 1] > 180 ? 1 : 0} 1 ${cx + rr * Math.cos(a1)} ${cy - rr * Math.sin(a1)}" fill="none" stroke="${RING}" stroke-width="1.4"/>`; }
        show.forEach((p, j) => { const a = rad(ang[j]), c = Math.cos(a), lines = String(p).split('\n').length; s += tx(cx + lr * Math.cos(a), cy - lr * Math.sin(a) + fs * .36 - (lines - 1) * (fs + 1) / 2, p, { s: fs, a: c > .3 ? 'start' : c < -.3 ? 'end' : 'middle', c: j === i ? W : DIM, b: 1 }); });
        const turn = 90 - ang[i];
        if (o.sty === 'dark') return s + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1c2124" stroke="#050607" stroke-width="1.5"/><g transform="rotate(${turn} ${cx} ${cy})"><path d="M${cx - r * .32} ${cy + r * .5}L${cx} ${cy - r - 2}L${cx + r * .32} ${cy + r * .5}Z" fill="#c9d0d4" stroke="#59636a"/></g>`;
        return s + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#161a1d"/><g transform="rotate(${turn} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r * .78}" fill="#c7ced3" stroke="#6c767d"/><rect x="${cx - r * .3}" y="${cy - r * .98}" width="${r * .6}" height="${r * 1.96}" rx="${r * .25}" fill="#e3e7ea" stroke="#7d878e"/><line x1="${cx}" y1="${cy - r * .1}" x2="${cx}" y2="${cy - r * .9}" stroke="#55606a" stroke-width="1.4"/></g>`;
      }
      case 'fn': return o.draw(st, opt);
    }
    return '';
  }
  /* 状態の値を、表示用の言葉にする */
  const SAY = { thr: { IDLE: 'IDLE（0）', '50': 'N1 50%', FLX: 'FLX MCT', CL: 'CL', REV: 'REV', REVIDLE: 'REV IDLE' }, gear: { UP: 'UP', DOWN: 'DOWN' }, stick: { N: '中立', F: '前へ', A: '手前へ' }, brake: { ON: '踏む', OFF: '離す' } };
  const say = (k, v) => (SAY[k] && SAY[k][v]) || v;

  function draw(p, st, hl = [], opt = {}) {
    const [w, h] = VB[p], ids = hl.filter(id => CAT[id] && CAT[id][0] === p), [bx, by, bw0, bh0] = opt.vb || [0, 0, w, h];
    let s = `<rect width="${w}" height="${h}" fill="${BG}"/>`;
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
    glare: { r: [2, 23.4, 96, 4.4], x: [[0, 112, 2, 31], [112, 366, 31, 41.5], [366, 760, 41.5, 58.5]] },
    main: { r: [2, 28.6, 96, 10.4], x: [[0, 400, 4, 36], [400, 600, 41, 57], [600, 760, 57, 65]] },
    ped: { r: [28.9, 39.8, 42.2, 34], x: [[0, 200, 28.9, 41.2], [200, 560, 41.2, 58.8], [560, 760, 58.8, 71.1]] }
  };
  const SIDE = { efb: [3, 4, 14, 17], stick: [8, 44, 9, 10], tko: [8, 44, 9, 10], tiller: [17, 46, 8, 8], pedal: [5, 60, 22, 11] };
  const mapPt = (p, id) => {
    if (p === 'side') return SIDE[id];
    const m = MAPR[p], [x, y, w, h] = BB[id], H = VB[p][1];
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
