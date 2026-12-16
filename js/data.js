'use strict';
/* 航法データ（学習用）
   空港・出発経路・到着経路・進入方式の地点: AIP Japan（2026年3月1日時点の写し）
   航空路Y13の途中の地点とSIRAO: Flight Plan Database
   名前の略し方（NANKO3、KAORYAなど）は、このアプリで決めた表記 */
const NAV = (() => {
  const dms = (a, b) => {
    const p = (s, n) => { const d = +s.slice(0, n), m = +s.slice(n, n + 2), x = parseFloat(s.slice(n + 2)); return d + m / 60 + x / 3600; };
    return [p(a, 2), p(b, 3)];
  };
  const W = {
    // 関西の出発経路
    B6R10: dms('342759.6', '1351746.0'), B6R11: dms('343140.8', '1351845.1'), B6L01: dms('343258.4', '1351708.1'),
    B4L10: dms('342136.9', '1350734.5'), B6R14: dms('343320.1', '1351229.1'), NANKO: dms('343638.7', '1352121.0'),
    NIKEX: dms('344758.7', '1353424.9'), KYOTO: dms('344949.7', '1354448.8'), SIGAK: dms('345307.7', '1360252.7'),
    GUJYO: dms('352150.5', '1363438.5'), KCC: dms('351555.0', '1365453.7'),
    KIE: dms('342532.7', '1351227.8'), MIMIG: dms('342607.4', '1351707.8'), MUMSU: dms('342656.2', '1351432.3'),
    SOVRI: dms('342622.9', '1351913.4'), UPRAL: dms('342958.8', '1354102.9'), YAGYU: dms('343239.3', '1355738.1'), SHTLE: dms('344951.0', '1365653.8'),
    LELUS: dms('342436.6', '1350309.3'), BB400: dms('343002.3', '1350507.5'), PUNIB: dms('343539.8', '1350337.8'), MAIKO: dms('343639.7', '1345949.1'),
    // 航空路
    GOHEI: [36.1977, 137.358], KROBE: [36.5536, 137.698], BASIN: [38.121, 138.942], BENNY: [39.029, 139.692],
    AKITA: [39.7116, 140.062], MRE: [40.7388, 140.705], OHMAR: dms('411834.0', '1405915.6'), TIKYU: dms('414102.5', '1411021.5'),
    SIRAO: [41.9661, 141.316], NAVER: dms('420744.2', '1413128.9'),
    // 新千歳の到着経路と進入方式
    FUJIM: dms('422422.6', '1414815.6'), MKE: dms('423318.0', '1415720.3'), C9R52: dms('424608.6', '1415432.5'), C9R53: dms('425351.4', '1415251.2'),
    C9R54: dms('425759.9', '1415156.7'), C9R55: dms('430634.7', '1415003.3'), KAORY: dms('430302.3', '1414406.7'), CHE: dms('424159.7', '1414110.2'),
    KURIS: dms('430918.8', '1414221.6'), GUFFI: dms('424917.5', '1415043.5'), YOSHA: dms('423515.3', '1415204.4'), HOKKI: dms('423145.7', '1415224.4'),
    BAMBI: dms('423058.8', '1414408.7'), YOTEI: dms('423100.0', '1414421.5'), TENSI: dms('423957.26', '1414234.94'), YOSEI: dms('423957.33', '1414248.27'),
    BANSU: dms('430358.8', '1413832.7'), YUNEY: dms('425848.3', '1414742.8'), ASIRI: dms('425714.7', '1413130.5'),
    PUNCH: dms('425801.7', '1413936.6'), NESIC: dms('425303.52', '1414029.62'),
    // 空港・滑走路の端
    RJBB: [34.4336, 135.234], RJCC: [42.7753, 141.693],
    RJCH: [41.77, 140.822], RJSA: [40.7347, 140.6909], RJSS: [38.1397, 140.9169],
    RJBB06R: dms('342502.56', '1351345.40'), RJBB24L: dms('342614.04', '1351531.92'), RJBB06L: dms('342542.86', '1351222.33'), RJBB24R: dms('342704.58', '1351424.08'),
    RJCC01L: dms('424541.90', '1414134.17'), RJCC19R: dms('424718.36', '1414117.18'), RJCC01R: dms('424543.15', '1414147.25'), RJCC19L: dms('424719.56', '1414130.28')
  };
  const APT = { RJBB: '関西国際', RJCC: '新千歳', RJCH: '函館', RJSS: '仙台', RJSA: '青森', RJOO: '大阪国際（伊丹）', RJTT: '東京国際（羽田）', RJAA: '成田国際', RJGG: '中部国際', RJBE: '神戸', RJSK: '秋田', RJSN: '新潟', RJFF: '福岡', RJEC: '旭川', RJSI: '花巻', RJNK: '小松' };
  const RWY = { RJBB: { '06L': [4000, '059'], '06R': [3500, '059'], '24L': [3500, '239'], '24R': [4000, '239'] }, RJCC: { '01L': [3000, '002'], '01R': [3000, '002'], '19L': [3000, '182'], '19R': [3000, '182'] } };
  // [地点, 高度の制約]
  const SID = {
    NANKO3: {
      name: 'NANKO THREE', dir: '北・東北・北海道へ',
      rwy: { '06R': [['B6R10'], ['B6R11', '+2500'], ['NANKO', '+5000']], '06L': [['B6L01'], ['NANKO', '+5000']], '24R': [['NANKO', '+5000']], '24L': [['B4L10'], ['NANKO', '+5000']] },
      trn: { GUJYO: [['NIKEX'], ['KYOTO'], ['SIGAK'], ['GUJYO']], NAGOYA: [['NIKEX'], ['KYOTO'], ['SIGAK', '+7000'], ['KCC']] }
    },
    RINKU1: {
      name: 'RINKU ONE', dir: '西へ',
      rwy: { '06R': [['B6R10'], ['B6R11', '+2500'], ['PUNIB', '+5000'], ['MAIKO']], '06L': [['BB400'], ['PUNIB', '+5000'], ['MAIKO']], '24R': [['LELUS'], ['BB400'], ['PUNIB', '+5000'], ['MAIKO']], '24L': [['B4L10'], ['LELUS'], ['BB400'], ['PUNIB', '+5000'], ['MAIKO']] },
      trn: {}
    },
    SOVRI1: {
      name: 'SOVRI ONE', dir: '東へ',
      rwy: { '06R': [['B6R10'], ['B6R11', '+2500'], ['B6R14'], ['KIE', '+5000'], ['MIMIG'], ['SOVRI']], '06L': [['KIE', '+5000'], ['MIMIG'], ['SOVRI']], '24R': [['MUMSU', '+5000'], ['MIMIG'], ['SOVRI']], '24L': [['B4L10'], ['KIE', '+5000'], ['MIMIG'], ['SOVRI']] },
      trn: { SHTLE: [['UPRAL'], ['YAGYU'], ['SHTLE']] }
    }
  };
  const AWY = { Y13: ['GUJYO', 'GOHEI', 'KROBE', 'BASIN', 'BENNY', 'AKITA', 'MRE', 'OHMAR', 'TIKYU', 'SIRAO'], Y139: ['SIRAO', 'NAVER'] };
  const C9 = [['C9R53'], ['C9R54', '-7000'], ['C9R55', '+5000'], ['KAORY', '+3000']];
  const N1 = [['KURIS'], ['GUFFI'], ['YOSHA', '+6000'], ['HOKKI']];
  const STAR = {
    KAORYA: { name: 'KAORY ALFA', legs: [['NAVER'], ['FUJIM', '+13000'], ['MKE'], ['C9R52', '+12000'], ...C9] },
    KAORYB: { name: 'KAORY BRAVO', legs: [['CHE'], ...C9] },
    KAORYN: { name: 'KAORY NORTH', legs: [['KURIS'], ['KAORY', '+3000']] },
    BAMBIS: { name: 'BAMBI SOUTH', legs: [['NAVER'], ['BAMBI', '+2000']] },
    BAMBIN: { name: 'BAMBI NORTH', legs: [...N1, ['BAMBI', '+2000']] },
    YOTEIS: { name: 'YOTEI SOUTH', legs: [['NAVER'], ['YOTEI', '+2000']] },
    YOTEIN: { name: 'YOTEI NORTH', legs: [...N1, ['YOTEI', '+2000']] }
  };
  const APP = {
    ILS01LZ: { rwy: '01L', da: 262, elev: 62, loc: 'ICN/110.90', legs: [['BAMBI', '+2000'], ['TENSI', '2000']], star: ['BAMBIN', 'BAMBIS'], via: [] },
    ILS01RZ: { rwy: '01R', da: 257, elev: 57, loc: 'ICH/110.75', legs: [['YOTEI', '+2000'], ['YOSEI', '2000']], star: ['YOTEIN', 'YOTEIS'], via: [] },
    ILS19LZ: { rwy: '19L', da: 277, elev: 77, loc: 'ICM/109.35', legs: [['PUNCH', '+2000'], ['NESIC', '2000']], star: ['KAORYA', 'KAORYB', 'KAORYN'], via: ['ASIRI', 'BANSU', 'KAORY', 'YUNEY'] }
  };
  // 離陸する滑走路のILS（名前、周波数）と、近くのVOR。AIP Japanの値
  const LS = { '06R': ['IKD', '108.10'], '24L': ['IKN', '110.70'], '06L': ['IKJ', '108.70'], '24R': ['IKW', '108.50'] };
  const VOR = { KIE: '111.60', ITE: '114.75', KCE: '111.25', KCC: '114.20', KMC: '112.00', YOE: '114.60', TSC: '114.90', CBE: '117.80' };
  // 代表的なA320neoの上限（トン）
  const LIM = { zfw: 64.3, tow: 79.0, lw: 67.4, fuel: 18.7 };
  const base = { from: 'RJBB', to: 'RJCC', sid: 'NANKO3', trn: 'GUJYO', air: [['Y13', 'SIRAO'], ['Y139', 'NAVER']] };
  const SHEET = {
    A: { ...base, flt: 'EDU320', altn: 'RJCH', ci: '20', fl: '350', rwy: '06R', app: 'ILS19LZ', via: 'KAORY', star: 'KAORYA', sec: '24L', vor2: 'ITE', zfw: '58.6', cg: '27.2', block: '8.2', v1: '137', vr: '141', v2: '145', flap: '1', ths: 'UP0.4', flex: '58', oat: 8, qnh: '1008', temp: '-1', wind: '200/24', baro: '277', conf: 'FULL' },
    B: { ...base, flt: 'EDU118', altn: 'RJSS', ci: '15', fl: '370', rwy: '24L', app: 'ILS01RZ', via: '', star: 'YOTEIS', sec: '06R', vor2: 'KCC', zfw: '61.4', cg: '25.8', block: '9.0', v1: '143', vr: '146', v2: '149', flap: '1', ths: 'UP0.7', flex: '52', oat: 11, qnh: '1021', temp: '-6', wind: '340/12', baro: '257', conf: 'CONF3' },
    C: { ...base, flt: 'EDU652', altn: 'RJSA', ci: '30', fl: '330', rwy: '06L', app: 'ILS01LZ', via: '', star: 'BAMBIS', sec: '24R', vor2: 'KCE', zfw: '55.2', cg: '30.5', block: '8.0', v1: '129', vr: '132', v2: '136', flap: '2', ths: 'DN0.3', flex: '60', oat: 5, qnh: '1016', temp: '3', wind: '010/18', baro: '262', conf: 'FULL' }
  };
  const dist = (a, b) => {
    const p = W[a], q = W[b]; if (!p || !q) return 0;
    const r = Math.PI / 180, s = Math.sin((q[0] - p[0]) * r / 2) ** 2 + Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin((q[1] - p[1]) * r / 2) ** 2;
    return 2 * 3440.065 * Math.asin(Math.sqrt(s));
  };
  return { W, APT, RWY, SID, AWY, STAR, APP, SHEET, LS, VOR, LIM, dist };
})();
if (typeof module !== 'undefined') module.exports = NAV;
