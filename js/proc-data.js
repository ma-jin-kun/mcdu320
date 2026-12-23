'use strict';
/* 地上の手順書のデータ。FlyByWire A32NX（MSFS 2024）の初心者ガイド（Starting the Aircraft、Engine Start and Taxi、After Landing、Powering Down）、
   FlyByWire の SOP とチェックリスト（2024年4月版）、flyPad のチェックリスト（checklists.json5）をもとにまとめた。
   数値は MCDU教室の計画書A（EDU320、関西06R → 新千歳19L）と、「離陸から着陸まで」の架空の値（QNH 1015、ATC 2455、FCU 7000）に合わせている。
   items：[項目, 設定, 説明, 場所, 印]。場所 o頭上 g グレアシールド m 計器盤 p ペデスタル f flyPad c MCDU s 操縦桿・足元 x シム。
   印：w 待つ / opt 必要なときだけ / c3 MCDU教室の3章へのリンク */
const PROC = (() => {
  const WHERE = { o: '頭上パネル', g: 'グレアシールド', m: '計器盤', p: 'ペデスタル', f: 'flyPad', c: 'MCDU', s: '操縦桿・足元', x: 'シム' };

  const PARTS = [
    {
      id: 'dep', name: '出発の準備', span: 'Cold & Dark → 滑走路06Rの手前',
      lead: '関西（RJBB）の駐機場で、電源が全部切れた状態から、エンジンを始動して滑走路06Rの手前の停止線まで。',
      next: { t: '滑走路06Rの手前の停止線で止まり、PARKING BRKをかけたら、ここまで。続きは「離陸から着陸まで」の「はじめの状態」から。', href: 'guide.html', a: '離陸から着陸までへ' },
      phases: [
        {
          id: 'a1', t: '始める前に', where: 'シム・flyPad',
          note: 'flyPadのPresetsには、仮想の副操縦士が自動で準備する「Powered」「Ready for Pushback」「Ready for Taxi」などがあります。この手順書は、全部を自分の手で行います。',
          items: [
            ['START', '駐機場・COLD & DARK', 'MSFSで関西（RJBB）の駐機場から始める。画面がどれも真っ暗で電源が切れていれば Cold & Dark。そうでないときは、flyPadのPresetsで「Cold & Dark」を読み込む（地上でだけ使える）。', 'x'],
            ['THROTTLE CALIBRATION', 'DONE', '推力レバー（スロットル）の位置の調整。FlyByWireでは、使う前に一度済ませておく必要がある（flyPadのSettingsの中）。', 'f'],
            ['ADIRS ALIGN TIME', 'お好みで', 'flyPadのSettings → Realismで、慣性航法装置の位置合わせの時間を選べる。Real（約8分）、Fast（約2分）、Instant（すぐ）。', 'f', 'opt']
          ]
        },
        {
          id: 'a2', t: '電源を入れる前の確認', where: 'ペデスタル・計器盤・頭上パネル',
          pre: '電源を入れる前に、スイッチが安全な位置にあるかを見て回る。',
          items: [
            ['PARKING BRK', 'ON', 'ペデスタルの下のT字のハンドル。', 'p'],
            ['SPEED BRAKE', 'RET・DISARMED', '引き上げた（ARM）状態でないこと。', 'p'],
            ['FLAPS', '0', '', 'p'],
            ['WXR SYS', 'OFF', 'ペデスタル左下の気象レーダー。', 'p'],
            ['ENG MASTER 1・2', 'OFF', '', 'p'],
            ['ENG MODE', 'NORM', '', 'p'],
            ['THRUST LEVERS', '0（IDLE）', '', 'p'],
            ['L/G LEVER', 'DOWN', '計器盤の右の脚のレバー。', 'm'],
            ['WIPER', 'OFF', '頭上パネルの左右の端のつまみ。', 'o']
          ]
        },
        {
          id: 'a3', t: '電源とAPU', where: '頭上パネル（ELEC・FIRE・APU）',
          items: [
            ['BAT 1・BAT 2', 'AUTO', '押して白いOFFを消す。チャイムが鳴る。上の窓の電圧が25 V以上か見る（ふつうは25〜31 V）。', 'o'],
            ['EXT PWR', 'ON', '緑のAVAILが点いていたら押す。青いONが点き、機体の全部に電気が来る。AVAILがないときは、flyPadのGroundで「Connect External Power」（電源車）を呼ぶ。それもないときは、APUの電気を使う。', 'o'],
            ['FWS', '約50秒 待つ', 'ECAMの「FWS FWC 1+2 FAULT」が消えるまで待つ（警報装置の立ち上がり）。消える前に火災の試験をしない。', 'm', 'w'],
            ['APU FIRE TEST', 'PRESS & HOLD', 'FIREパネルのAPUのTESTを押し続ける。APU FIREのボタンが赤く、SQUIBが白く点き、ECAMに警告が出るのを見る。離すと消える。', 'o'],
            ['APU MASTER SW', 'ON', '青いONが点く。', 'o'],
            ['APU START', 'ON', '押すと青いON。約1分で緑のAVAILが点く。ECAMのAPUのページでも回転数が見られる。', 'o', 'w'],
            ['APU BLEED', 'ON', 'AVAILから約1分たってから押す（実機の手順。APUの油のにおいが空調に入らないように）。エンジンの始動に、この空気を使う。', 'o']
          ]
        },
        {
          id: 'a4', t: '頭上パネルの準備', where: '頭上パネル（上から下へ）',
          items: [
            ['CREW SUPPLY', 'ON', 'OXYGENのパネル。操縦席の酸素。押して白いOFFを消す。', 'o'],
            ['ADIRS IR 1・2・3', 'NAV', '1、2、3の順につまみをNAVへ。位置合わせが始まり、残り時間がECAMに出る。終わるまで機体を動かさない。', 'o'],
            ['NAV & LOGO', '2（または 1）', '翼の先の灯りと尾のロゴ。電気が来ていることを外に示す。', 'o'],
            ['STROBE', 'AUTO', '', 'o'],
            ['SEAT BELTS', 'ON', '実機では、給油が終わってからONにする。', 'o'],
            ['NO SMOKING', 'AUTO', '', 'o'],
            ['EMER EXIT LT', 'ARM', '', 'o'],
            ['LDG ELEV', 'AUTO', 'CAB PRESS（与圧）のつまみ。AUTOなら、着陸する空港の高さをFMSから使う。', 'o'],
            ['温度のつまみ', 'お好みで', 'AIR CONDのCOCKPIT・FWD CABIN・AFT CABIN。', 'o', 'opt'],
            ['PACK 1・2', 'ON', '白いOFFが点いていないこと。APU BLEEDの空気で空調が動く。', 'o'],
            ['HYD', '白い灯りなし', '油圧のパネルのボタンが全部ふつうの位置。', 'o'],
            ['FUEL PUMPS', 'ON（6つ）', '燃料パネルの L TK PUMPS 1・2、CTR TK PUMP 1・2、R TK PUMPS 1・2 を押して、白いOFFを全部消す。MODE SELはAUTO。', 'o'],
            ['ENG 1・2 FIRE TEST', 'PRESS & HOLD', 'それぞれのTESTを5秒以上押し続ける。主警報と連続のチャイム、ECAMのENG FIRE、ペデスタルのENGパネルのFIREの赤い灯りを確かめる。', 'o']
          ]
        },
        {
          id: 'a5', t: '計器盤・グレアシールド・ペデスタル', where: '計器盤・グレアシールド・ペデスタル・flyPad',
          items: [
            ['画面の明るさ', '見やすく', 'PFD・NDはその左のつまみ、上下のECAMはペデスタルのECAMパネルのUPPER・LOWERのつまみ。', 'm', 'opt'],
            ['ISIS', 'QNH 1015', '計器盤のまん中の左の予備の計器。気圧を合わせる（例：関西のQNH 1015）。', 'm'],
            ['RMP 1', 'ATIS・GROUND', '管制を使うとき：使う周波数にATIS、予備にGROUND。', 'p', 'opt'],
            ['BARO', 'QNH 1015', 'EFISの気圧のつまみ。押してQNH、回して1015（hPa）。窓とPFDに同じ値が出る。', 'g'],
            ['FD', 'ON', 'EFISのFDボタンの上の線が緑。', 'g'],
            ['LS', 'OFF', '離陸ではふつう使わない。', 'g'],
            ['CSTR', 'ON', 'NDに高度・速度の制限を出す。', 'g'],
            ['ND MODE・RANGE', 'ARC・10', '', 'g'],
            ['FCU SPD・HDG', '--- ●', '速度と方位の表示が「---」と●（FMSにまかせる）。HDG V/S・TRK FPAのボタンはHDG V/S。', 'g'],
            ['FCU ALT', '7000', '最初に許可される高度（例）。', 'g'],
            ['ATC（XPDR）', 'STBY', 'ペデスタル右下のATC/TCASパネルの左上のつまみ。動き出すまではSTBY。', 'p'],
            ['ATC CODE', '2455', '管制から言われた番号（例）。テンキーで入れる。', 'p'],
            ['ALT RPTG', 'ON', '', 'p'],
            ['TCAS', 'STBY', '', 'p'],
            ['燃料と乗客', '8.2 t・ZFW 58.6 t', 'flyPadのGroundのFuelで燃料、Payloadで乗客と荷物を入れる（計画書A：燃料8.2 t、ZFW 58.6 t、重心27.2 %）。E/WDのFOBで燃料の量を確かめる。', 'f']
          ]
        },
        {
          id: 'a6', t: 'MCDUの準備', where: 'ペデスタル（MCDU）',
          pre: 'MCDU教室の章と同じ順。ADIRSの位置合わせを待つあいだに進める。',
          items: [
            ['DATA', '期限を確かめる', '航法データの有効期限。', 'c', 'c2'],
            ['INIT A', 'RJBB/RJCC', '便名 EDU320、代替 RJCH、CI 20、FL350。', 'c', 'c3'],
            ['F-PLN 出発', '06R・NANKO3', '転移 GUJYO。', 'c', 'c4'],
            ['F-PLN 航空路', 'Y13・Y139', 'SIRAO、NAVERまで。', 'c', 'c5'],
            ['F-PLN 到着', 'ILS19LZ', 'VIA KAORY、到着経路 KAORYA。', 'c', 'c6'],
            ['DISCONTINUITY', '消す', '経路の切れ目を確かめて消す。', 'c', 'c7'],
            ['SEC F-PLN', 'RWY 24L', '予備の計画（滑走路の変更に備える）。', 'c', 'c8'],
            ['RAD NAV', '確かめる', '無線標識の合わせ方。', 'c', 'c9'],
            ['INIT B', 'ZFW 58.6 / 27.2', 'BLOCK 8.2。', 'c', 'c10'],
            ['PERF TAKE OFF', 'V1 137・VR 141・V2 145', 'FLEX 58、FLAPS/THS 1/UP0.4、THR RED/ACC 1520。', 'c', 'c11']
          ],
          ck: 'COCKPIT PREPARATION'
        },
        {
          id: 'a7', t: '出発の直前', where: 'flyPad・頭上パネル・MCDU',
          pre: '乗客が乗り終わり、押し出し（プッシュバック）の準備ができたら。',
          items: [
            ['搭乗橋とドア', 'CLOSED', 'flyPadのGroundで、Jet Bridge（搭乗橋）を外し、Door Fwd・Door Aftを閉める。', 'f'],
            ['EXT PWR', 'OFF', '電源車を外す。電気はAPUに切りかわる。', 'o'],
            ['APU BLEED', 'ON', 'エンジンの始動に使うので、入っているか確かめる。', 'o'],
            ['T.O SPEEDS & THRUST', '確かめる', 'MCDUのPERF（離陸）で V1 137・VR 141・V2 145・FLEX 58。PFDの速度の目盛りにも印が出る。', 'c'],
            ['PARKING BRK', 'ON', '', 'p'],
            ['管制の許可', 'PUSH & START', '管制を使うときは、押し出しとエンジン始動の許可をもらう。', 'x', 'opt'],
            ['BEACON', 'ON', '押し出しとエンジン始動の合図。赤い衝突防止灯が点滅する。', 'o']
          ],
          ck: 'BEFORE START'
        },
        {
          id: 'a8', t: 'プッシュバック', where: 'flyPad（GroundのPushback）',
          items: [
            ['PARKING BRK', 'OFF', '押し出してもらうので外す。flyPadのPushbackのページの「Parking Brake」のボタンでも切りかえられる。', 'p'],
            ['CALL TUG', 'PRESS', '「Call Tug」でトーイングカー（押す車）がつながる。', 'f'],
            ['押し出す', '後ろへ・向きを決める', 'ページのボタン、またはラダーとエレベーターの操作で動かす。', 'f'],
            ['PARKING BRK', 'ON', '止まったらかける。', 'p'],
            ['RELEASE TUG', 'PRESS', 'ECAMの「NW STRG DISC」が消えるまで待つ（約15秒）。消えるまでは前輪で曲がれない。', 'f', 'w']
          ]
        },
        {
          id: 'a9', t: 'エンジンの始動', where: 'ペデスタル（ENG）・計器盤',
          pre: 'まわりが安全になったら。',
          note: 'FlyByWireの解説では、エアバスの手順に合わせてエンジン1から始動します（航空会社によって違うこともあります）。',
          items: [
            ['CHRONO', 'PRESS', 'グレアシールドのボタン。NDに経過時間が出る。始動の時間を測る。', 'g', 'opt'],
            ['ENG MODE', 'IGN/START', 'PACKが止まる音がして、下のECAMにエンジンのページが出る。', 'p'],
            ['ENG 1 MASTER', 'ON', 'レバーを引き上げてONへ。', 'p'],
            ['ENG 1', '約1分 待つ', 'AVAILが出て、N1 約19 %、N2 約68 %、EGT 約520 ℃、燃料流量 約290 kg/h で落ち着く（海面・標準大気のとき）。', 'm', 'w'],
            ['ENG 2 MASTER', 'ON', '', 'p'],
            ['ENG 2', '約1分 待つ', 'エンジン1と同じくらいの値になるのを確かめる。', 'm', 'w']
          ]
        },
        {
          id: 'a10', t: 'エンジン始動のあと', where: 'ペデスタル・頭上パネル',
          items: [
            ['ENG MODE', 'NORM', '', 'p'],
            ['FLAPS', '1（CONF 1+F）', 'PERFで決めた離陸のフラップ。雪や雨の中の地上走行では、停止線の手前まで0のままにする。', 'p'],
            ['GROUND SPOILERS', 'ARM', 'スピードブレーキのレバーを引き上げる。', 'p'],
            ['APU BLEED', 'OFF', '', 'o'],
            ['APU MASTER SW', 'OFF', '止まるまで少し時間がかかる。', 'o'],
            ['ANTI ICE', 'OFF（必要なら ON）', '外が10 ℃以下で、雲・雨・雪など目に見える水分があるときはON。', 'o'],
            ['PITCH TRIM', 'UP 0.4', 'ペデスタル両側の黒いトリムの輪を回し、目盛りをPERFのTHS（UP0.4）に合わせる。輪の横には重心（CG %）の目盛りもあり、MCDUのFUEL PREDのGW CGと見くらべられる。', 'p'],
            ['RUDDER TRIM', '0', 'ペデスタルのRUD TRIMの窓が0。ずれていたらRESET。', 'p'],
            ['ECAM STATUS', 'CHECK', 'ECAMパネルのSTSを押し、STATUSのページに何も残っていないか見る。', 'p']
          ],
          ck: 'AFTER START'
        },
        {
          id: 'a11', t: '地上走行', where: 'ペデスタル・頭上パネル・計器盤・足元',
          pre: '地上走行の許可をもらったら（管制を使うとき）。',
          items: [
            ['ATC（XPDR）', 'AUTO', 'ATC/TCASパネルの左上のつまみ。動き出すとき。', 'p'],
            ['AUTO BRK', 'MAX', '計器盤の右。離陸をやめたときに全力でブレーキがかかる準備。青いONが点く。', 'm'],
            ['WXR SYS・PWS', '1・AUTO', 'FlyByWireでは、雨雲の映像はまだ出ない。スイッチは手順どおりに入れる。', 'p'],
            ['NOSE', 'TAXI', '', 'o'],
            ['RWY TURN OFF', 'ON', '', 'o'],
            ['PARKING BRK', 'OFF', 'まわりに人や車がいないのを見てから。ブレーキの圧の針が0になるのを確かめる。', 'p'],
            ['推力', 'N1 25〜30 %', '動き出すのに必要なだけ出す。駐機場の近くでは強く出さない。動き出したら、ペダルを軽く踏んでブレーキが効くか確かめる。', 'p'],
            ['速さ', '30 kt以下', 'まっすぐは30 ktまで、ふつうの曲がり角は約15 kt、直角は約10 kt。曲がるのはティラー（窓ぎわの黒いハンドル）。', 's'],
            ['FLIGHT CONTROLS', 'CHECK', 'ECAMパネルのF/CTLを押す。サイドスティックを前後左右いっぱいに倒し、ラダーペダルも左右いっぱいに踏んで、舵が全部動くのを見る。', 's'],
            ['T.O CONFIG', 'PRESS', 'ECAMパネルのボタン。ECAMに「T.O CONFIG NORMAL」が緑で出る。', 'p'],
            ['CALLS ALL', 'PRESS', '頭上パネル左のCALLSのALL。客室の準備ができると、T.OメモのCABINがREADYになる。', 'o'],
            ['ECAM T.O MEMO', 'NO BLUE', 'E/WDの離陸の一覧に青い行がない。', 'm'],
            ['滑走路の変更', 'あれば直す', '滑走路が変わったら、MCDUのF-PLNとPERFを直し、flyPadの「DEPARTURE CHANGE」のチェックリストを読む。', 'c', 'opt']
          ],
          ck: 'TAXI'
        }
      ]
    },
    {
      id: 'arr', name: 'シャットダウン', span: '着陸後 → Cold & Dark',
      lead: '新千歳（RJCC）19Lに着陸して誘導路に出たところから、駐機場でエンジンを止め、電源を全部切るまで。',
      prev: { t: '「離陸から着陸まで」の最後（AFTER LANDINGのチェックリスト）まで済んでいるところから始めます。APUは動いていて（AVAIL）、APU BLEEDはOFF、TCASはSTBY、気象レーダーとPWSはOFF。', href: 'guide.html', a: '離陸から着陸までを開く' },
      next: { t: 'これで Cold & Dark に戻りました。次の飛行は「出発の準備」から。', href: '#dep', a: '出発の準備へ' },
      phases: [
        {
          id: 'b1', t: '駐機場まで走る', where: '頭上パネル・計器盤・足元',
          items: [
            ['STROBE', 'AUTO', 'ほかの滑走路を横切るときはON、渡り終えたらAUTO。', 'o'],
            ['NOSE・RWY TURN OFF', 'TAXI・ON', '', 'o'],
            ['速さ', '30 kt以下', '曲がるときは約10〜15 kt。管制の指示どおりの経路で。', 's'],
            ['BRAKE TEMP', 'CHECK', 'ECAMのWHEELのページで、ブレーキの温度に熱いという印が出たらBRK FANをON。', 'm'],
            ['NOSE・RWY TURN OFF', 'OFF', '駐機場へ曲がりこむ前に消す（地上の人をまぶしくしない）。明るさが足りないときは、止まる直前まで使ってよい。', 'o']
          ]
        },
        {
          id: 'b2', t: '駐機場で止める', where: 'ペデスタル・頭上パネル・計器盤',
          pre: '止まる位置で止まったら。',
          items: [
            ['PARKING BRK', 'ON', 'ブレーキの圧の針も見る。', 'p'],
            ['ANTI ICE', 'OFF', '', 'o'],
            ['APU BLEED', 'ON', 'エンジンを止める前に。空調をAPUの空気で続ける。', 'o'],
            ['EXT PWR', 'ON', '緑のAVAILがあれば押す。なければflyPadで電源車を呼ぶか、APUの電気のままにする。', 'o', 'opt'],
            ['ENG MASTER 1・2', 'OFF', '', 'p'],
            ['N1', '5 %より下 待つ', 'E/WDでエンジンの回転が下がるのを待つ。', 'm', 'w'],
            ['SEAT BELTS', 'OFF', '', 'o'],
            ['BEACON', 'OFF', 'エンジンが止まってから。NAV & LOGOは電気があるあいだONのまま、STROBEはAUTOのまま。', 'o'],
            ['WING', 'OFF', '使っていたとき。', 'o'],
            ['FUEL PUMPS', 'OFF（6つ）', '燃料パネルの6つのボタンを押して、白いOFFを点ける。', 'o'],
            ['Y ELEC PUMP', 'OFF', '油圧のパネル。黄色の系統の電動ポンプが動いていない（青いONが点いていない）。', 'o'],
            ['ATC（XPDR）', 'STBY', '', 'p'],
            ['BRK FAN', 'OFF', '使っていたとき。', 'm'],
            ['乗客と荷物', '降ろす', 'flyPadのGroundで、Jet Bridge（搭乗橋）をつなぎ、Baggage（荷物の車）を呼ぶ。', 'f', 'opt']
          ],
          ck: 'PARKING'
        },
        {
          id: 'b3', t: 'Cold & Dark に戻す', where: '頭上パネル',
          pre: '乗客と荷物を降ろしたら（機体の固定）。',
          items: [
            ['ADIRS IR 1・2・3', 'OFF', '', 'o'],
            ['CREW SUPPLY', 'OFF', 'OXYGENのパネル。白いOFFが点く。', 'o'],
            ['APU BLEED', 'OFF', '', 'o'],
            ['EMER EXIT LT', 'OFF', '', 'o'],
            ['NO SMOKING', 'OFF', '', 'o'],
            ['STROBE', 'OFF', '', 'o'],
            ['空調・照明・明るさ', '元に戻す', '会社によって手順が違う。', 'o', 'opt'],
            ['APU MASTER SW', 'OFF', 'APU BLEEDを使っていたので、冷やすため数分はAVAILのまま回る。', 'o'],
            ['APU FLAP', '約2分 待つ', 'APUの空気取り入れ口のふたが閉まるのを待つ。閉めるのに電気が要るので、先に電源を切らない。', 'o', 'w'],
            ['EXT PWR', 'OFF', '使っていたとき。', 'o', 'opt'],
            ['NAV & LOGO', 'OFF', '', 'o'],
            ['BAT 1・BAT 2', 'OFF', '白いOFFが点き、電気が切れると全部消える。', 'o']
          ],
          ck: 'SECURING AIRCRAFT'
        }
      ]
    }
  ];

  /* flyPad のチェックリスト。[項目, 答え, 説明, flyPadが自動で印をつけられるか] */
  const CL = {
    'COCKPIT PREPARATION': [
      ['GEAR PINS & COVERS', 'REMOVED', '脚の安全ピンと、センサーのカバーを外した。シムでは外したものとして読む。'],
      ['FUEL QUANTITY', '8,200 KG・BALANCED', '燃料の量。左右のつり合いがとれている。'],
      ['SEAT BELTS', 'ON', '', 1],
      ['ADIRS', 'NAV', '', 1],
      ['BARO REF', '1015 SET (BOTH)', '両席の気圧が出発地のQNH。']
    ],
    'BEFORE START': [
      ['PARKING BRAKE', 'ON', 'flyPadの答えの欄は「AS RQRD」（必要に応じて）。'],
      ['T.O SPEEDS & THRUST', '137 / 141 / 145・FLX 58 (BOTH)', ''],
      ['WINDOWS', 'CLOSED (BOTH)', '操縦席の横の窓。'],
      ['BEACON', 'ON', '', 1]
    ],
    'AFTER START': [
      ['ANTI ICE', 'OFF', 'flyPadの答えの欄は「AS RQRD」。'],
      ['ECAM STATUS', 'CHECKED', ''],
      ['PITCH TRIM', '___ %', 'トリムの輪の重心（CG）の目盛りの値。FUEL PREDのGW CGと同じ。'],
      ['RUDDER TRIM', 'NEUTRAL', '', 1]
    ],
    'TAXI': [
      ['FLIGHT CONTROL', 'CHECKED (BOTH)', ''],
      ['FLAPS SETTING', 'CONF 1 (BOTH)', ''],
      ['RADAR & PRED W/S', 'ON & AUTO', '', 1],
      ['ENG MODE SEL', 'NORM', 'flyPadの答えの欄は「AS RQRD」。'],
      ['ECAM MEMO', 'TO NO BLUE', 'AUTO BRK MAX、SIGNS ON、CABIN READY、SPLRS ARM、FLAPS T.O、T.O CONFIG NORMAL。'],
      ['CABIN', 'READY', '']
    ],
    'PARKING': [
      ['PARK BRK or CHOCKS', 'SET', ''],
      ['ENGINES', 'OFF', '', 1],
      ['WING LIGHTS', 'OFF', '', 1],
      ['FUEL PUMPS', 'OFF', '', 1],
      ['YELLOW ELEC PUMP', 'OFF', '', 1]
    ],
    'SECURING AIRCRAFT': [
      ['OXYGEN', 'OFF', '', 1],
      ['EMER EXIT LT', 'OFF', '', 1],
      ['BATTERIES', 'OFF', '', 1]
    ]
  };
  return { WHERE, PARTS, CL };
})();
if (typeof module !== 'undefined') module.exports = PROC;
