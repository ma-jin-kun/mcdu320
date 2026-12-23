'use strict';
/* 離陸から着陸・停止までの手順データ。数値は計画書A（EDU320、関西06R → 新千歳19L）に合わせている。
   FMAの書き方：列ごとに「色:文字|色:文字」。g=緑（動作中） b=青（準備中） w=白 f=白の点滅。'=' は左の列とつながる */
const GUIDE = (() => {
  const S0 = {
    pack1: 'ON', pack2: 'ON', wai: 'OFF', eai1: 'OFF', eai2: 'OFF',
    strobe: 'AUTO', beacon: 'ON', wing: 'OFF', navlogo: '2', rwyto: 'ON', landL: 'RETRACT', landR: 'RETRACT', nose: 'TAXI',
    apuM: 'OFF', apuS: 'OFF', seat: 'ON', nosmk: 'AUTO', emer: 'ARM',
    baro: 'QNH 1015', fd: 'ON', ls: 'OFF', cstr: 'ON', ndmode: 'ARC', ndrange: '10',
    spd: '---', hdg: '---', alt: '7000', vs: '-----', ap1: 'OFF', ap2: 'OFF', athr: 'OFF', loc: 'OFF', appr: 'OFF',
    gear: 'DOWN', abrk: 'MAX', decel: 'OFF', brkfan: 'OFF', askid: 'ON',
    thr: 'IDLE', sb: 'ARM', flaps: '1', eng1: 'ON', eng2: 'ON', engmode: 'NORM', wxr: '1', pws: 'AUTO',
    xpdr: 'AUTO', altrpt: 'ON', tcas: 'STBY', traffic: 'ALL', pbrk: 'ON', stick: 'N', brake: 'OFF',
    fma: ['', 'g:SRS|b:CLB', 'g:RWY|b:NAV', '', 'w:1 FD 2'], ias: 0, altn: 20, n1: 'IDLE', sd: 'WHEEL', memo: 'TO:111111'
  };
  const AP = 'w:AP1|w:1 FD 2|w:A/THR', AP2 = 'w:AP1+2|w:1 FD 2|w:A/THR';

  /* 場面。steps の各項目：
     t いつ / a すること / d どう操作するか / y なぜ・注意 / hl 光らせる部品 / set 変わる状態 / only 着陸のやり方（auto・man） */
  const SC = [
    {
      id: 's0', name: 'はじめの状態', where: '滑走路06Rの手前', fly: 0,
      goal: 'MCDUの設定とタキシーを終え、停止線で離陸を待っている',
      steps: [
        { t: '出発点', a: '停止線で止まって待っている', d: 'MCDU教室の1〜11章（INITからPERFの離陸まで）と、地上走行のチェックリストが終わっている。パーキングブレーキはかかっている。Cold & Darkからここまでの手順は「地上の手順書」の「出発の準備」にある。', y: 'ここから先は、MCDUより、頭上パネル・グレアシールド・計器盤・ペデスタルのスイッチをおもに使います。右の図で、光っている部品が「いま操作する場所」です。', hl: ['pbrk'] },
        { t: '出発点', a: 'スイッチのある場所を知る', d: '操縦席のスイッチは、頭上パネル、グレアシールド、計器盤、ペデスタル（2人の席の間の台）、操縦桿のまわりの5か所にまとまっている。', y: '右下の小さな地図を押すと、そのパネルを拡大できます。部品を押すと、名前と働きが出ます。', hl: [], map: 1 },
        { t: '出発点', a: 'ECAMの「T.Oメモ」が全部緑か見る', d: '計器盤の中央上の画面（E/WD）に、離陸の準備ができたかの一覧（T.Oメモ）が出ている。青い行がなく全部緑なら準備ができている。', y: '青い行は「まだやっていないこと」です。T.O CONFIGを押すと、離陸の形（フラップ・スポイラー・ブレーキなど）に間違いがないかを機械が調べ、「T.O CONFIG NORMAL」が緑になります。', hl: ['ewd', 'toconf'], p: 'main' }
      ],
      cl: 'TAXI'
    },
    {
      id: 's1', name: 'ラインアップ', where: '滑走路に入る', fly: 0,
      goal: 'TCASを入れ、チェックリストを読んで、滑走路の中心線に乗る',
      steps: [
        { t: '停止線で待つあいだ', a: 'TCASをTA/RAにする', d: 'ペデスタルの右下、ATC/TCASパネルで、TCASのつまみをTA/RA、表示の範囲をABVにする。', y: 'TCASは、まわりの飛行機とぶつからないよう見張る装置です。TA/RAにすると、近づきすぎたとき「上昇せよ」などの指示まで出します。ABVは自分より上の飛行機を広めに表示します（これから上昇するため）。', hl: ['tcas', 'traffic'], set: { tcas: 'TA/RA', traffic: 'ABV' } },
        { t: '停止線で待つあいだ', a: '離陸の値をもう一度見る', d: 'MCDUのPERF（離陸）で、滑走路06R、V1 137・VR 141・V2 145、FLEX 58を確かめる。PFDの速度の目盛りにも、V1とV2の印が出ている。', y: '滑走路を変えたときは、ここで必ず気づけるようにします。そのときはflyPadのDEPARTURE CHANGE（出発の変更）のチェックリストで、滑走路・フラップ・速度・FCUの高度を確かめ直します。', hl: ['mcdu1', 'pfd'] },
        { t: '停止線で待つあいだ', a: 'ラインアップのチェックリストを読む', d: 'flyPadのChecklistsでLINE-UPを開き、3つの項目を確かめる（下のチェックリストを参照）。', y: 'チェックリストは、手順の一覧ではなく「大事なことが済んでいるか」の確認です。操作は先に済ませておき、読み上げで抜けがないか確かめます。', hl: ['efb'], ck: 1 },
        { t: '「滑走路に入ってよい」と言われたら', a: 'パーキングブレーキを外す', d: 'ブレーキペダルの上側を踏んでから、PARKING BRKのT字のハンドルを左へ回して戻す。', y: 'ペダルを踏まずに外すと、動き出してしまいます。', hl: ['pbrk', 'pedal'], set: { pbrk: 'OFF', brake: 'ON' } },
        { t: '滑走路に入るとき', a: 'STROBEをONにする', d: '頭上パネルのEXT LT（外の灯り）で、STROBEをAUTOからONへ。', y: '翼の先と尾の白い閃光灯です。滑走路にいることを、ほかの飛行機や管制塔から見えるようにします（AUTOのままだと、浮くまで光りません）。', hl: ['strobe'], set: { strobe: 'ON' } },
        { t: '滑走路に入るとき', a: '中心線に乗せて止まる', d: 'ティラー（前輪のハンドル）で曲がり、06Rの中心線にまっすぐ乗ったら、ブレーキで止まる。', y: 'NDとPFDで、機首の向きが滑走路の向き（059°）と合っているかも確かめます。FlyByWireの解説は、慣れるまでは一度止まることを勧めています。', hl: ['tiller', 'pedal'] }
      ],
      cl: 'LINE-UP'
    },
    {
      id: 's2', name: '離陸滑走', where: '06Rを走って浮く', fly: 1,
      goal: '推力を出し、VRで機首を上げ、浮いたら脚を上げる',
      steps: [
        { t: '「離陸してよい」と言われたら', a: '着陸灯と前輪の灯りを離陸用に', d: 'EXT LTで、LANDの左右をON、NOSEをT.O.へ。RWY TURN OFFはONのまま。', y: '前を照らし、ほかの機から見えやすくします。', hl: ['landL', 'landR', 'nose'], set: { landL: 'ON', landR: 'ON', nose: 'T.O.' } },
        { t: 'ブレーキを踏んだまま', a: '推力をN1 50%くらいまで上げる', d: '推力レバーを少し前へ出し、E/WDのN1（エンジンの回転）が2つとも約50%でそろうのを待つ。', y: '片方だけ先に回ると、まっすぐ走れません。そろえてから離陸の推力にします（FlyByWireの手順）。', hl: ['thr', 'ewd'], set: { thr: '50', n1: '50%' } },
        { t: 'ブレーキを踏んだまま', a: 'サイドスティックを半分前へ倒す', d: '操縦桿（サイドスティック）を半分ほど前へ倒しておく。', y: '前輪をしっかり地面に押しつけて、走り出しの方向を保ちやすくします。', hl: ['stick'], set: { stick: 'F' } },
        { t: '準備ができたら', a: 'ブレーキを離し、推力レバーをFLX MCTへ', d: 'ブレーキペダルを離し、推力レバーを2段目の「FLX MCT」の段まで進める。', y: 'PERFでFLEX 58を入れたので、外が58℃のつもりで推力を少し控えめに出します。エンジンが長もちします。滑走路が十分長いときだけ使えます。', hl: ['thr', 'pedal'], set: { thr: 'FLX', brake: 'OFF', n1: 'FLX', ias: 30, memo: '', fma: ['w:MAN|w:FLX +58', 'g:SRS|b:CLB', 'g:RWY|b:NAV', '', 'w:1 FD 2|b:A/THR'] } },
        { t: '推力が出たら', a: 'FMAを読み上げる', d: 'PFDのいちばん上（FMA）に、「MAN FLX +58」「SRS」「RWY」「1 FD 2」「A/THR（青）」が出ているか見る。', y: 'FMAは、自動の装置がいま何をしているかの表示です。緑は動いているもの、青はこのあと動くもの。A/THR（自動推力）が青なのは、まだ準備中という意味です。', hl: ['pfd'], fmaHl: 1 },
        { t: '80〜100 kt', a: 'サイドスティックを中立に戻す', d: '80 ktから少しずつ戻し、100 ktで真ん中にする。方向はラダーペダルで中心線に合わせる。', y: '速度が出ると、方向舵が効いてペダルで向きを保てるようになります。', hl: ['stick', 'pedal'], set: { stick: 'N', ias: 100 } },
        { t: 'V1（137 kt）', a: '推力レバーから手を離す', d: 'V1を過ぎたら、もう離陸はやめない。うっかりレバーを戻さないよう手を離す。', y: 'V1は「ここより後で止まろうとすると、滑走路が足りなくなる」速度です。', hl: ['thr'], set: { ias: 137 } },
        { t: 'VR（141 kt）', a: 'サイドスティックを引いて機首を上げる', d: '1秒に約3°のゆっくりした速さで引き、約15°まで機首を上げる。浮いたら、PFDの緑の十字（フライトディレクター）に機首を合わせる。', y: '強く引きすぎると、尾が滑走路にこすれます。', hl: ['stick', 'pfd'], set: { stick: 'A', ias: 145, altn: 40 } },
        { t: '上昇しているのを確かめたら', a: '脚を上げる（GEAR UP）', d: '高度と昇降計が増えているのを見て「ポジティブ・クライム」→ 脚のレバーをUPへ。', y: '地面を離れたことを計器で確かめてから上げます。脚の表示の赤いUNLKが消え、ECAMのWHEELページで脚が上がったのがわかります。30 ftを越えると、FMAの横の列はRWYからNAV（経路をたどる）に変わります。', hl: ['gear'], set: { gear: 'UP', stick: 'N', ias: 155, altn: 300, fma: ['w:MAN|w:FLX +58', 'g:SRS|b:CLB', 'g:NAV', '', 'w:1 FD 2|b:A/THR'] } }
      ]
    },
    {
      id: 's3', name: '離陸直後', where: '1,520 ftから約5,000 ft', fly: 2,
      goal: '推力を上昇用にし、自動操縦を入れ、翼を元の形に戻す',
      steps: [
        { t: '高度 1,520 ft', a: 'FMAに「LVR CLB」が点滅するのを見る', d: 'FMAの左上で、白いLVR CLB（レバーを上昇の位置へ）が点滅する。', y: '1,520 ftは、PERFの離陸ページにあるTHR RED/ACC（推力を下げる高さ／加速を始める高さ）。滑走路の高さに約1,500 ftを足した値です。', hl: ['pfd'], set: { altn: 1520, ias: 160, fma: ['f:LVR CLB', 'g:SRS|b:CLB', 'g:NAV', '', 'w:1 FD 2|b:A/THR'] }, fmaHl: 1 },
        { t: 'LVR CLBが出たら', a: '推力レバーをCLへ戻す', d: '推力レバーを1段目の「CL」の段まで戻す。FMAが「THR CLB」「CLB」になり、A/THRが白に変わる。', y: 'ここからは自動推力（A/THR）が推力を決めます。ふつうは着陸の直前まで、レバーはCLに置いたまま動かしません。', hl: ['thr'], set: { thr: 'CL', n1: 'CL', athr: 'ON', ias: 170, altn: 1800, fma: ['g:THR CLB', 'g:CLB|b:ALT', 'g:NAV', '', 'w:1 FD 2|w:A/THR'] }, fmaHl: 1 },
        { t: '推力を下げたら', a: '自動操縦AP1を入れる', d: 'グレアシールドのFCUで、AP1のボタンを押す。ボタンが緑に光り、FMAの右上にAP1と出る。', y: 'エアバスでは、離陸後100 ft以上で、浮いてから5秒たてば入れられます。このガイドは、FlyByWireの初心者ガイドと同じく、推力を下げたあとに入れます。', hl: ['ap1'], set: { ap1: 'ON', altn: 2200, fma: ['g:THR CLB', 'g:CLB|b:ALT', 'g:NAV', '', AP] } },
        { t: 'S速度（約198 kt）を越えたら', a: 'フラップを0にする', d: 'PFDの速度の目盛りの「S」を、速度が増えながら越えたら、フラップレバーを0へ。', y: '離陸はCONF 1+F（翼の前のスラットと、後ろのフラップを少し）。S速度より速ければ、翼を元に戻しても大丈夫です。戻し忘れても、210 ktで後ろのフラップだけは自動で上がり、CONF 1になります。', hl: ['flaps'], set: { flaps: '0', ias: 205, altn: 3500 } },
        { t: 'フラップを戻したら', a: 'スポイラーの準備を解く', d: 'スピードブレーキのレバーを押し下げて、ARM（準備）を解く。', y: '離陸をやめたとき、翼の上の板（スポイラー）が自動で立つように準備していたものです。空に上がったら要りません。', hl: ['sb'], set: { sb: 'RET' } },
        { t: 'フラップを戻したら', a: '地上用の灯りを消す', d: 'EXT LTで、RWY TURN OFFとNOSEをOFFへ。', y: 'この2つは、脚を上げると自動で消えますが、スイッチもOFFにしておきます。', hl: ['rwyto', 'nose'], set: { rwyto: 'OFF', nose: 'OFF' } },
        { t: '落ち着いたら', a: '離陸後の4点を確かめる', d: '脚がUP、フラップが0、PACK 1・2がON（空調）、気圧の設定（このあと14,000 ftでSTD）。', y: 'flyPadのチェックリストには、離陸後の項目はありません。FlyByWireの初心者ガイドに書かれている離陸後の4点（After takeoff checklist）を、目で確かめます。', hl: ['gear', 'flaps', 'pack1', 'pack2'], ck: 1 }
      ],
      cl: 'AFTER-TO'
    },
    {
      id: 's4', name: '上昇', where: 'FL350まで', fly: 3,
      goal: '許可された高度へ上がり、14,000 ftで気圧をSTDにする',
      steps: [
        { t: '高い高度の許可が出たら', a: 'FCUの高度を合わせて押す', d: 'FCUのALTのつまみを回して35000（FL350）に合わせ、つまみを押す。', y: '押す＝FMSにまかせる（CLB。経路の高度の制約を守る）。引く＝制約を気にせず上がる（OP CLB）。FlyByWireの解説では、MSFSではつまみを上向きにクリックすると押す、下向きだと引く操作になります。', hl: ['alt'], set: { alt: 'FL350', altn: 6000, ias: 250, fma: ['g:THR CLB', 'g:CLB|b:ALT', 'g:NAV', '', AP] } },
        { t: '高度 10,000 ft', a: '着陸灯をしまう', d: 'EXT LTで、LANDの左右をRETRACT（消して格納）へ。', y: '10,000 ftより上では使いません。FMSの速度の制限（10,000 ftまで250 kt）もここで終わり、自動で上昇の速度まで速くなります。', hl: ['landL', 'landR'], set: { landL: 'RETRACT', landR: 'RETRACT', altn: 10000, ias: 250 } },
        { t: '揺れがなければ', a: 'シートベルトのサインを消す', d: 'SIGNSパネルで、SEAT BELTSをOFFへ。', y: '揺れが続くときはONのままにします。', hl: ['seat'], set: { seat: 'OFF' } },
        { t: '高度 14,000 ft（転移高度）', a: '気圧をSTDにする', d: 'EFISパネルの気圧のつまみを引く。窓とPFDの表示がSTDになる。', y: '日本では14,000 ftより上は、全部の飛行機が標準の気圧（1013 hPa）を基準に高度を測ります。みんなの高度計が同じ基準になるので、高度で間隔をとれます。PERFの離陸ページのTRANS ALT 14000と同じ値です。', hl: ['baro'], set: { baro: 'STD', altn: 14000, ias: 290 } },
        { t: 'FL350に着いたら', a: '巡航に入ったのを確かめる', d: 'FMAが「MACH」「ALT CRZ」「NAV」になり、速度はマッハ数（.78）で表される。', y: '高い所では、音の速さに対する割合（マッハ数）で速度を管理します。', hl: ['pfd'], set: { altn: 35000, ias: 270, n1: 'CL', fma: ['g:MACH', 'g:ALT CRZ', 'g:NAV', '', AP] }, fmaHl: 1 }
      ]
    },
    {
      id: 's5', name: '巡航', where: '秋田の上空のあたり', fly: 4,
      goal: '手の空いているうちに、到着の準備を済ませる',
      steps: [
        { t: '巡航中', a: 'MCDUで到着の準備をする', d: '新千歳の天気、RAD NAVのILS、燃料の予測、PERFの進入ページ（QNH 1008、-1℃、風 200/24、BARO 277、FULL）を入れる。', y: 'MCDU教室の12章「到着の準備」と13章「PERF 進入」で練習した作業です。', hl: ['mcdu1'], link: 1 },
        { t: '降下の前に', a: '自動ブレーキをLOにする', d: '計器盤の右、AUTO BRKのLOを押す。青いONが点く。', y: '着陸して接地したあと、決まった強さで自動でブレーキをかけます。乾いた長い滑走路はLO、雨や雪、短い滑走路はMED（FlyByWireの解説）。新千歳の19Lは長さ3,000 mです。', hl: ['abrk'], set: { abrk: 'LO' } },
        { t: '降下の前に', a: '進入の打ち合わせ（ブリーフィング）', d: '進入の方式（ILS Z 19L）、決心高度277 ft、着陸をやめるときの手順、着陸後に出る誘導路を確かめる。', y: '実機では、2人の操縦士が声に出して確かめ合います。1人で飛ぶシミュレーターでも、口に出すと抜けに気づきやすくなります。', hl: ['nd', 'pfd'] }
      ]
    },
    {
      id: 's6', name: '降下', where: '残り約110海里から', fly: 5,
      goal: '許可された高度へ降り、FL140で気圧を新千歳に合わせる',
      steps: [
        { t: '降下開始点（F-PLNの(T/D)）の少し前', a: '高度を下げてつまみを押す', d: '管制の許可をもらい、FCUのALTを許可された高度（例：13000）に回して、押す。', y: '押す＝DES（FMSの降下の計画に沿い、経路の高度の制約を守って降りる）。引く＝OP DES（推力を絞って、制約を気にせず降りる）。FlyByWireの解説は、DESは昇降率が急に変わることがあるので、慣れないうちはOP DESを使うよう勧めています。昇降率で降りる（V/S）も、慣れるまでは使いません。', hl: ['alt'], set: { alt: '13000', altn: 34000, ias: 270, n1: 'IDLE', fma: ['g:THR IDLE', 'g:DES|b:ALT', 'g:NAV', '', AP] }, fmaHl: 1 },
        { t: 'FL140を下に通るとき', a: '気圧を新千歳のQNH 1008にする', d: 'EFISパネルの気圧のつまみを押してQNHに戻し、回して1008に合わせる。', y: 'ここより下は、空港の気圧を基準に高度を測ります。PERFの進入ページに入れたQNHと同じか見くらべます。', hl: ['baro'], set: { baro: 'QNH 1008', altn: 14000, ias: 290 } },
        { t: '高度 10,000 ft', a: '着陸灯とシートベルトのサイン', d: 'EXT LTでLANDの左右をON、SIGNSでSEAT BELTSをON。', y: 'ここから下は飛行機が多く、揺れやすい高さです。速度は自動で250 ktまで下がります。', hl: ['landL', 'landR', 'seat'], set: { landL: 'ON', landR: 'ON', seat: 'ON', altn: 10000, ias: 250 } },
        { t: '高度 10,000 ft', a: 'LSボタンでILSの目盛りを出す', d: 'EFISパネルのLSを押す（緑に点く）。PFDに、ILSの線からのずれを表す目盛りが出る。となりのCSTR（経路の高度・速度の制限をNDに出す）が点いているかも見る。', y: 'このあとILSの電波に乗るとき、ずれが目で見えるようにします。', hl: ['ls', 'cstr'], set: { ls: 'ON' } },
        { t: '設定が済んだら', a: 'アプローチのチェックリストを読む', d: 'flyPadのChecklistsでAPPROACHを開き、5つの項目を確かめる（下のチェックリストを参照）。', y: '気圧・シートベルト・決心高度・自動ブレーキ・エンジンの点火の5つです。', hl: ['efb'], ck: 1 }
      ],
      cl: 'APPROACH'
    },
    {
      id: 's7', name: '進入', where: 'ILS 19Lに乗る', fly: 6,
      goal: '減速しながらフラップと脚を出し、ILSの電波に乗って着陸の形にする',
      steps: [
        { t: 'ND上の「D」（減速点）', a: '進入の段階に入るのを確かめる', d: 'NDの経路の上の「D」を通ると、PERFが自動でAPPRに変わり、速度がグリーンドット（約211 kt）まで下がる。間に合わないときはPERFのACTIVATE APPR PHASEを押す。', y: 'FCUの速度の窓が「---」（FMSにまかせる）になっているか確かめます。数字が出ていたら、つまみを押します。', hl: ['spd', 'mcdu1'], set: { spd: '---', altn: 4000, ias: 211, fma: ['g:SPEED', 'g:DES|b:ALT', 'g:NAV', '', AP] } },
        { t: '速度がグリーンドットくらい', a: 'FLAPS 1', d: 'フラップレバーを1へ。速度がVFE（そのフラップで出してよい最大の速度、1は230 kt）より下か確かめてから。', y: '次の目標の速度がS（約193 kt）になり、さらに減速します。', hl: ['flaps'], set: { flaps: '1', ias: 193, altn: 3000, fma: ['g:SPEED', 'g:ALT', 'g:NAV', '', AP] } },
        { t: 'ILSの進入を許可されたら', a: 'APPRボタンを押す', d: 'FCUのAPPRを押す。FMAに、横のLOC（青）と縦のG/S（青）が準備として出る。', y: 'APPRは、横（LOC：滑走路の延長線）と縦（G/S：3°の降下の線）の両方を準備します。許可の前に横だけ合わせたいときはLOCボタンを使います。', hl: ['appr'], set: { appr: 'ON', fma: ['g:SPEED', 'g:ALT|b:G/S', 'g:NAV|b:LOC', 'w:CAT 3|w:SINGLE|w:BARO 277', AP] }, fmaHl: 1 },
        { t: 'APPRを押したら', a: 'AP2も入れる', d: 'FCUのAP2を押す。FMAが「AP1+2」「CAT 3 DUAL」になる。', y: '2台の自動操縦で見張り合い、片方が壊れても着陸を続けられる形です（自動着陸に必要）。', hl: ['ap2'], set: { ap2: 'ON', fma: ['g:SPEED', 'g:ALT|b:G/S', 'g:NAV|b:LOC', 'w:CAT 3|w:DUAL|w:BARO 277', AP2] }, fmaHl: 1, only: 'auto' },
        { t: 'APPRを押したら', a: 'AP2は入れない', d: 'AP1だけで進入する。FMAはAP1と「CAT 3 SINGLE」のまま。', y: '手で着陸するときは、あとで自動操縦を切るので、2台目は入れません。', hl: ['ap1'], only: 'man', fmaHl: 1 },
        { t: 'LOCが緑になったら', a: 'FLAPS 2', d: 'ILSの横の線に乗った（LOCが緑）のを見て、VFE 215 kt以下でフラップレバーを2へ。', y: 'FlyByWireの解説は、慣れるまでは3°の降下が始まる前にFLAPS 2にするよう勧めています。降り始めると減速しにくいからです。', hl: ['flaps', 'pfd'], set: { flaps: '2', ias: 175, fma: ['g:SPEED', 'g:ALT|b:G/S', 'g:LOC', 'w:CAT 3|w:DUAL|w:BARO 277', AP2] }, man: { fma: ['g:SPEED', 'g:ALT|b:G/S', 'g:LOC', 'w:CAT 3|w:SINGLE|w:BARO 277', AP] } },
        { t: 'G/Sが緑になったら', a: '3°の線で降り始めたのを確かめる', d: 'FMAの縦の列がG/S（緑）になり、自動で降下が始まる。2,500 ftより下では電波高度計の値もPFDに出る。', y: 'G/Sは「グライドスロープ」。滑走路の手前に向かって3°で降りる電波の線です。', hl: ['pfd'], set: { ias: 165, altn: 2500, fma: ['g:SPEED', 'g:G/S', 'g:LOC', 'w:CAT 3|w:DUAL|w:BARO 277', AP2] }, man: { fma: ['g:SPEED', 'g:G/S', 'g:LOC', 'w:CAT 3|w:SINGLE|w:BARO 277', AP] }, fmaHl: 1 },
        { t: '約2,000 ft（滑走路まで5〜6海里）', a: '脚を下ろす（GEAR DOWN）', d: '脚のレバーをDOWNへ。3つの緑の三角が点けば、脚が下りて固定された印。', y: '脚を下ろすと空気の抵抗が増え、減速しやすくなります。ECAMに着陸の準備の一覧（LDGメモ）が出始めます。', hl: ['gear'], set: { gear: 'DOWN', altn: 2000, memo: 'LDG:11000' } },
        { t: '脚を下ろしたら', a: '滑走路用の灯りをつける', d: 'EXT LTで、RWY TURN OFFをON、NOSEをT.O.へ。', y: '着陸後、滑走路から出るときに横も照らせるようにします。', hl: ['rwyto', 'nose'], set: { rwyto: 'ON', nose: 'T.O.' } },
        { t: '脚を下ろしたら', a: '客室に着陸を知らせる', d: '頭上パネルの左、CALLSパネルのALLを押す。客室の準備ができると、LDGメモのCABINがREADY（緑）になる。', y: 'A320neoでは、客室乗務員が準備できたことをボタンで知らせ、ECAMに表示されます（FlyByWireの解説）。', hl: ['calls'], set: { memo: 'LDG:11100' } },
        { t: '速度がVFE 185 kt以下', a: 'FLAPS 3', d: 'フラップレバーを3へ。', y: '', hl: ['flaps'], set: { flaps: '3', ias: 150 } },
        { t: '続けて（VFE 177 kt以下）', a: 'FLAPS FULL', d: 'フラップレバーをFULLへ。目標の速度がVAPP（142 kt）まで下がる。', y: 'PERFの進入ページで選んだ着陸のフラップ（FULL）と同じにします。', hl: ['flaps'], set: { flaps: 'FULL', ias: 142, altn: 1600, memo: 'LDG:11101' } },
        { t: 'FLAPS FULLにしたら', a: 'スポイラーを準備（ARM）する', d: 'スピードブレーキのレバーを引き上げる。LDGメモの「SPLRS ARM」が緑になる。', y: '接地した瞬間に翼の上の板が全部立ち、翼の揚力を消して、ブレーキが効くようにします。', hl: ['sb'], set: { sb: 'ARM', memo: 'LDG:11111' } },
        { t: '着陸の準備が済んだら', a: '着陸のチェックリストを読む', d: 'ECAMのLDGメモに青い行がないのを確かめ、flyPadのLANDINGを読む。', y: 'LDGメモの5行（脚・シートベルト・客室・スポイラー・フラップ）が、そのまま確認の中身になっています。', hl: ['ewd', 'efb'], set: { altn: 1200 }, ck: 1 },
        { t: '高度 1,000 ft', a: '安定しているか確かめる', d: 'ILSの線に乗っている、速度がVAPP、着陸の形（脚・FULL）、推力が落ち着いている。', y: 'FlyByWireの初心者ガイドは、1,000 ftで安定していることを求めています。どれかが外れていたら、着陸をやめてやり直します（ゴーアラウンド）。', hl: ['pfd'], set: { altn: 1000 } }
      ],
      cl: 'LANDING'
    },
    {
      id: 's8', name: '着陸', where: '19Lに接地して減速', fly: 7,
      goal: '自動着陸を見守り、接地したら逆推力とブレーキで減速する',
      steps: [
        { t: '高度 350 ft', a: 'FMAにLANDが出たか見る', d: 'FMAの縦と横の列がひとつになり、緑のLANDが出る。', y: 'FlyByWireの自動着陸の解説では、350 ftまでにLANDが出なければ、着陸をやめます。', hl: ['pfd'], set: { altn: 350, fma: ['g:SPEED', 'g:LAND', '=', 'w:CAT 3|w:DUAL|w:BARO 277', AP2] }, fmaHl: 1, only: 'auto' },
        { t: '高度 約500 ft', a: 'サイドスティックのボタンでAP1を切る', d: 'サイドスティックの赤いボタン（テイクオーバー）を押して自動操縦を切る。A/THRは入れたまま。', y: 'FlyByWireの初心者ガイドは、500 ft前後でFCUのAP1ボタンを押して切っています。実機では、サイドスティックの赤いボタンで切るのが基本です。こちらで切ると、自動操縦が切れた警報が短く鳴って止まります。', hl: ['tko'], set: { ap1: 'OFF', altn: 500, fma: ['g:SPEED', 'g:G/S', 'g:LOC', 'w:CAT 1|w:BARO 277', 'w:1 FD 2|w:A/THR'] }, fmaHl: 1, only: 'man' },
        { t: '決心高度 277 ft（「MINIMUM」の声）', a: '滑走路が見えていれば着陸を続ける', d: '見えていなければ、推力レバーをいちばん前のTO GAへ出して着陸をやめる（ゴーアラウンド）。', y: '277 ftはPERFの進入ページのBAROに入れた値で、新千歳19LのILS Zの決心高度（CAT I）です。実際の運航では、CAT Iの方式で自動着陸を使えるかは航空会社の決まりによります。シミュレーターでは練習として使えます。', hl: ['pfd', 'thr'], set: { altn: 277 }, man: { fma: ['g:SPEED', 'g:LAND', '=', 'w:CAT 1|w:BARO 277', 'w:1 FD 2|w:A/THR'] } },
        { t: '高度 40 ft', a: 'FLAREが出たのを見る', d: 'FMAがFLAREになり、自動操縦が機首を少し上げて、降りる速さをやわらげる。', y: 'FlyByWireの解説では、40 ftでFLAREが出なければ着陸をやめます。', hl: ['pfd'], set: { altn: 40, fma: ['g:SPEED', 'g:FLARE', '=', 'w:CAT 3|w:DUAL|w:BARO 277', AP2] }, fmaHl: 1, only: 'auto' },
        { t: '高度 50〜30 ft', a: '少しだけ機首を上げる（フレア）', d: '滑走路の端を約50 ftで越え、30 ftくらいでサイドスティックを少し引き、機首を数度だけ上げる。', y: '機首を押し下げないこと。強く引くと浮き上がってしまいます。', hl: ['stick'], set: { stick: 'A', altn: 30, fma: ['g:SPEED', 'g:FLARE', '=', 'w:CAT 1|w:BARO 277', 'w:1 FD 2|w:A/THR'] }, only: 'man' },
        { t: '10 ft（「RETARD」の声）', a: '推力レバーをIDLEへ', d: '推力レバーを、前進のいちばん手前の位置（目盛りの「0」＝IDLE）まで戻す。', y: '自動着陸では、自動推力が30 ftから推力を絞っています（FMAのIDLE）。レバーをIDLEに戻すと、接地後に逆推力が使えるようになります。', hl: ['thr'], set: { thr: 'IDLE', n1: 'IDLE', altn: 10, fma: ['g:IDLE', 'g:FLARE', '=', 'w:CAT 3|w:DUAL|w:BARO 277', AP2] }, man: { set: { thr: 'IDLE', n1: 'IDLE', altn: 10, fma: ['', 'g:FLARE', '=', 'w:CAT 1|w:BARO 277', 'w:1 FD 2'] } } },
        { t: '主脚が接地したら', a: '逆推力をかける', d: '推力レバーを、IDLEからさらに手前（REV）へ引く。スポイラーが自動で立ち、自動ブレーキが効き始める（DECELが点く）。', y: 'FMAはROLL OUTになり、自動操縦が滑走路の中心線に沿って走らせます。E/WDにはREV（逆推力）が出ます。', hl: ['thr', 'abrk'], set: { thr: 'REV', n1: 'REV', decel: 'ON', altn: 0, ias: 120, stick: 'N', fma: ['', 'g:ROLL OUT', '=', 'w:CAT 3|w:DUAL', 'w:AP1+2|w:1 FD 2'] }, fmaHl: 1, man: { set: { thr: 'REV', n1: 'REV', decel: 'ON', altn: 0, ias: 120, stick: 'N', fma: ['', '', '', '', 'w:1 FD 2'] }, d: '推力レバーをIDLEからさらに手前（REV）へ引き、機首をゆっくり下ろす。スポイラーが自動で立ち、自動ブレーキが効き始める（DECELが点く）。', y: '機首はゆっくり下ろし、ラダーペダルで中心線を保ちます。E/WDにはREV（逆推力）が出ます。' } },
        { t: '70 kt（手で降りたときは60 kt）', a: '逆推力をアイドルに戻す', d: '推力レバーを、逆推力の範囲のいちばん前（REV IDLE）まで戻す。', y: '遅くなってから強い逆推力を使うと、エンジンが地面の砂やゴミを吸い込みやすくなります。', hl: ['thr'], set: { thr: 'REVIDLE', n1: 'REV', ias: 70 } },
        { t: '20 ktになる前〜地上を走る速さ', a: 'ブレーキを踏み、レバーをIDLE、APを切る', d: '20 ktになる前にブレーキペダルを踏む（自動ブレーキが切れる）。地上を走る速さまで落ちたら、推力レバーを前進のIDLEへ戻し、サイドスティックの赤いボタンで自動操縦を切る。', y: 'FlyByWireの自動着陸の解説の順番です。自動操縦は、走りながら中心線をたどっているので、地上を走る速さになるまで切りません。', hl: ['pedal', 'thr', 'tko'], set: { brake: 'ON', abrk: 'OFF', decel: 'OFF', thr: 'IDLE', n1: 'IDLE', ap1: 'OFF', ap2: 'OFF', athr: 'OFF', ias: 20, fma: ['', '', '', '', 'w:1 FD 2'] }, only: 'auto' },
        { t: '40 kt', a: 'ブレーキを踏んで自動ブレーキを切る', d: 'ブレーキペダルを踏むと自動ブレーキが切れ、足で止める。推力レバーは前進のIDLEへ。', y: 'FlyByWireの初心者ガイドの手順です。', hl: ['pedal', 'thr'], set: { brake: 'ON', abrk: 'OFF', decel: 'OFF', thr: 'IDLE', n1: 'IDLE', athr: 'OFF', ias: 40 }, only: 'man' }
      ]
    },
    {
      id: 's9', name: '着陸後', where: '誘導路に出て止まる', fly: 8,
      goal: '滑走路を出て止まり、地上用の形に戻してチェックリストを読む',
      steps: [
        { t: '15 ktくらいまで減速したら', a: 'ティラーで誘導路へ出る', d: '機体の全部が、滑走路の外の停止線を越えるまで進む。', y: '尾が滑走路に残っていると、次の飛行機が降りられません。', hl: ['tiller'], set: { ias: 15, brake: 'OFF' } },
        { t: '滑走路を出たら', a: '止まってパーキングブレーキ', d: 'ブレーキペダルで止まり、PARKING BRKのT字のハンドルを引いて右へ回す。', y: '1人で操作するシミュレーターでは、止まってから着陸後の作業をしてよい、とFlyByWireの解説にあります。', hl: ['pedal', 'pbrk'], set: { pbrk: 'ON', ias: 0, brake: 'ON' } },
        { t: '止まったら', a: 'スポイラーの準備を解く', d: 'スピードブレーキのレバーを押し下げる。', y: '', hl: ['sb'], set: { sb: 'RET', memo: '' } },
        { t: '止まったら', a: 'フラップを0', d: 'フラップレバーを0へ。', y: '', hl: ['flaps'], set: { flaps: '0' } },
        { t: '止まったら', a: 'TCASをSTBYへ', d: 'ATC/TCASパネルでTCASをSTBYへ。トランスポンダーはAUTOのまま。', y: '地上でTCASの警報が鳴らないようにします。', hl: ['tcas'], set: { tcas: 'STBY' } },
        { t: '止まったら', a: '気象レーダーとPWSをOFF', d: 'ペデスタルの左下、WXRパネルで、レーダーとPWS（風の急変の予測）をOFFへ。', y: '地上の人や設備に電波を当てないためです。', hl: ['wxr', 'pws'], set: { wxr: 'OFF', pws: 'OFF' } },
        { t: '止まったら', a: 'APUを始動する', d: '頭上パネルのAPU MASTER SWを押し、続けてSTARTを押す。', y: 'APUは尾にある小さなエンジンです。駐機場でエンジンを止めたあとの電気と空調に使います。', hl: ['apuM', 'apuS'], set: { apuM: 'ON', apuS: 'ON' } },
        { t: '動き出す前に', a: '外の灯りを地上用に', d: 'EXT LTで、STROBEをAUTO、LANDの左右をRETRACT、NOSEをTAXI。RWY TURN OFFはON。', y: 'ほかの滑走路を横切るときは、STROBEをONに戻します。駐機場に入るときはNOSEとRWY TURN OFFを消し、地上の人をまぶしくしないようにします。', hl: ['strobe', 'landL', 'landR', 'nose'], set: { strobe: 'AUTO', landL: 'RETRACT', landR: 'RETRACT', nose: 'TAXI' } },
        { t: 'ブレーキが熱いとき', a: 'BRK FANを入れる', d: 'ECAMにブレーキが熱いという表示が出たら、計器盤のBRK FANを押す。', y: '今回は使いません。', hl: ['brkfan'] },
        { t: '作業が済んだら', a: '着陸後のチェックリストを読む', d: 'flyPadのChecklistsでAFTER LANDINGを開いて確かめる。そのあと管制に地上走行の指示をもらう。', y: 'ここでこのガイドは終わりです。駐機場まで走り、エンジンを止めて電源を切るまでは、「地上の手順書」の「シャットダウン」に続きます。', hl: ['efb'], ck: 1 }
      ],
      cl: 'AFTER LANDING'
    }
  ];

  /* チェックリスト。項目は FlyByWire の flyPad（Airbus の標準の形式）と同じ */
  const CL = {
    'TAXI': {
      name: 'TAXI（地上走行）', done: true, when: '駐機場から滑走路へ走るあいだ',
      note: 'このガイドを始める前に済ませてあるチェックリストです。',
      items: [
        ['FLIGHT CONTROL', 'CHECKED (BOTH)', '操縦桿とラダーを動かし、舵が正しく動くのをECAMで確かめた', ['stick', 'pedal']],
        ['FLAPS SETTING', 'CONF 1 (BOTH)', 'フラップが、PERFで決めた離陸の形（CONF 1+F）', ['flaps']],
        ['RADAR & PRED W/S', 'ON & AUTO', '気象レーダーが1、PWS（風の急変の予測）がAUTO', ['wxr', 'pws']],
        ['ENG MODE SEL', 'AS RQRD', 'エンジンの点火。ふつうはNORM、大雨や着氷のときはIGN', ['engmode']],
        ['ECAM MEMO', 'TO NO BLUE', 'T.Oメモに青い行（やり残し）がない', ['ewd']],
        ['CABIN', 'READY', '客室の準備ができた（ECAMのCABIN READY）', ['ewd']]
      ]
    },
    'LINE-UP': {
      name: 'LINE-UP（ラインアップ）', when: '滑走路に入る前',
      items: [
        ['T.O. RWY', '06R (BOTH)', '離陸する滑走路が、許可された滑走路と同じ。2人ともPFD・ND・MCDUで確かめる', ['pfd', 'nd', 'mcdu1']],
        ['TCAS', 'TA/RA', '必要に応じて（AS RQRD）。ふつうはTA/RA', ['tcas']],
        ['PACKS 1 & 2', 'ON', '必要に応じて。推力を最大まで使うときにOFFにする会社もある。今回はON', ['pack1', 'pack2']]
      ]
    },
    'AFTER-TO': {
      name: '離陸後（チェックリストなし）', none: true, when: '上昇中',
      note: 'flyPadのチェックリスト（エアバスのチェックリストがもと）には、離陸後の項目はありません。FlyByWireの初心者ガイドでは、離陸後に次の4点を確かめるよう書かれています。',
      items: [
        ['LDG GEAR', 'UP', '脚が上がった', ['gear']],
        ['FLAPS', 'RETRACTED', 'フラップが0', ['flaps']],
        ['PACKS', 'ON', '空調が動いている', ['pack1', 'pack2']],
        ['BARO REF', 'STD', '14,000 ftを越えたら標準の気圧', ['baro']]
      ]
    },
    'APPROACH': {
      name: 'APPROACH（進入）', when: '降下中、10,000 ftのあたり',
      items: [
        ['BARO REF', '1008 SET (BOTH)', '気圧が新千歳のQNHに合っている。2人とも', ['baro']],
        ['SEAT BELTS', 'ON', 'シートベルトのサインがON', ['seat']],
        ['MINIMUM', 'BARO 277', '決心高度。PERFの進入ページとPFDで同じ値', ['pfd', 'mcdu1']],
        ['AUTO BRAKE', 'LO', '自動ブレーキの強さ', ['abrk']],
        ['ENG MODE SEL', 'NORM', '必要に応じて。大雨や着氷のときはIGN', ['engmode']]
      ]
    },
    'LANDING': {
      name: 'LANDING（着陸）', when: '脚とフラップを出したあと',
      items: [
        ['ECAM MEMO', 'LDG NO BLUE', 'LDGメモに青い行がない（脚・シートベルト・客室・スポイラー・フラップ）', ['ewd']],
        ['CABIN', 'READY', '客室の準備ができた', ['ewd', 'calls']]
      ]
    },
    'AFTER LANDING': {
      name: 'AFTER LANDING（着陸後）', when: '滑走路を出て止まったあと',
      items: [
        ['RADAR & PRED W/S', 'OFF', '気象レーダーとPWSがOFF', ['wxr', 'pws']]
      ]
    }
  };

  /* E/WDのメモ。[文字, 緑か] */
  const TO = [['T.O AUTO BRK', 'MAX'], ['SEAT BELTS', 'ON'], ['CABIN', 'READY'], ['SPLRS', 'ARM'], ['FLAPS', 'T.O'], ['T.O CONFIG', 'NORMAL']];
  const LDG = [['LDG LDG GEAR', 'DN'], ['SEAT BELTS', 'ON'], ['CABIN', 'READY'], ['SPLRS', 'ARM'], ['FLAPS', 'FULL']];
  /* 'LDG:11100' = 行ごとに 1 なら済み（緑）、0 ならまだ（青） */
  const memo = k => {
    if (!k) return null;
    const [h, f] = k.split(':'), M = h === 'TO' ? TO : LDG;
    return { head: h === 'TO' ? 'T.O' : 'LDG', rows: M.map(([a, b], i) => ({ a: i ? a : a.replace(/^(T\.O|LDG) /, ''), b, ok: f[i] === '1' })) };
  };

  /* 手順ごとの状態を、最初から順に積み上げて作る */
  function build(mode) {
    const out = []; let st = { ...S0 };
    SC.forEach((sc, si) => sc.steps.forEach((s, i) => {
      if (s.only && s.only !== mode) return;
      const alt = mode === 'man' && s.man ? s.man : null;
      const set = alt && alt.set ? alt.set : { ...(s.set || {}), ...(alt && alt.fma ? { fma: alt.fma } : {}) };
      st = { ...st, ...set };
      out.push({ ...s, d: alt && alt.d || s.d, y: alt && alt.y || s.y, sc: si, i, st: { ...st }, dset: set });
    }));
    return out;
  }
  return { S0, SC, CL, build, memo };
})();
if (typeof module !== 'undefined') module.exports = GUIDE;
