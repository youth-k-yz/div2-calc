window.DIV2_DB = {
  wpns: [
    {id:"ar",n:"AR"},{id:"rifle",n:"ライフル"},{id:"mmr",n:"MMR"},
    {id:"smg",n:"SMG"},{id:"lmg",n:"LMG"},{id:"shotgun",n:"ショットガン"},{id:"pistol",n:"ピストル"}
  ],
  slots: [
    {k:"mask",j:"顔",n:"マスク",m:1},{k:"backpack",j:"背",n:"バックパック",m:1},
    {k:"chest",j:"胴",n:"ボディ",m:1},{k:"gloves",j:"手",n:"グローブ",m:0},
    {k:"holster",j:"腰",n:"ホルスター",m:0},{k:"kneepads",j:"膝",n:"ニーパッド",m:0}
  ],
  minors: [
    {id:"chc",n:"クリ率",max:6,s:.1},{id:"chd",n:"クリダメ",max:12,s:.1},
    {id:"hsd",n:"ヘッドショットダメ",max:10,s:.1},{id:"wh",n:"武器ハンドリング",max:8,s:.1},
    {id:"haz_pro",n:"状態耐性",max:10,s:.1},{id:"skill_dmg",n:"スキルダメ",max:10,s:.1},
    {id:"skill_haste",n:"スキルヘイスト",max:12,s:.1}
  ],
  mods: [
    {id:"none",n:"なし",max:0,s:.1},{id:"chc",n:"クリ率",max:6,s:.1},
    {id:"chd",n:"クリダメ",max:12,s:.1},{id:"hsd",n:"ヘッドショットダメ",max:10,s:.1},
    {id:"pfe",n:"エリート防御",max:13,s:.1},{id:"skill_haste",n:"スキルヘイスト",max:12,s:.1}
  ],
  cTal: ["なし","オブリテレイト","グラスキャノン","スポットオン","アンブレイカブル","ブレース"],
  cTalDesc: {
    "なし":"",
    "オブリテレイト":"クリティカルヒットで武器ダメ上昇（最大スタック時+25%目安）",
    "グラスキャノン":"与ダメ+25%（パーフェクト+30%）、被ダメ+50%（同+60%）",
    "スポットオン":"パルス中の敵への武器/スキルダメ+15%",
    "アンブレイカブル":"アーマー破損時にアーマー95%回復（クールダウンあり）",
    "ブレース":"カバー中に武器ハンドリング最大+45%"
  },
  bTal: ["なし","ビジランス","コンポージャー","アンストッパブル","テクサポート","コンビネーション"],
  bTalDesc: {
    "なし":"",
    "ビジランス":"総武器ダメ+25%（被弾で4秒間無効）",
    "コンポージャー":"カバー中に総武器ダメ+15%",
    "アンストッパブル":"キルごとに武器ダメ上昇（最大スタック時+35%目安）",
    "テクサポート":"スキルキルでスキルダメ/回復+25%",
    "コンビネーション":"銃撃命中とキルで武器ダメ＆スキルダメ上昇"
  },
  items: {
    providence:{n:"プロビデンス",t:"brand",c:"red",b:[[1,"ヘッドショットダメ+15%",{hsd:15}],[2,"クリ率+10%",{chc:10}],[3,"クリダメ+15%",{chd:15}]]},
    ceska:{n:"チェスカ",t:"brand",c:"red",b:[[1,"クリ率+10%",{chc:10}],[2,"状態耐性+10%",{haz_pro:10}]]},
    grupo:{n:"グルーポ",t:"brand",c:"red",b:[[1,"クリダメ+15%",{chd:15}],[3,"ヘッドショットダメ+15%",{hsd:15}]]},
    fenris:{n:"フェンリス",t:"brand",c:"red",b:[[1,"ARダメ+10%",{ar_dmg:10},["ar"]]]},
    overlord:{n:"オーバーロード",t:"brand",c:"red",b:[[1,"ライフルダメ+10%",{rifle_dmg:10},["rifle"]],[3,"武器ハンドリング+30%",{wh:30}]]},
    petrov:{n:"ペトロフ",t:"brand",c:"red",b:[[1,"LMGダメ+10%",{lmg_dmg:10},["lmg"]],[2,"武器ハンドリング+15%",{wh:15}]]},
    palisade:{n:"パリセイド",t:"brand",c:"blue",b:[[2,"エリート防御+24%",{pfe:24}],[3,"黄コア+1",{bonus_yellow:1}]]},
    brazos:{n:"ブラゾス",t:"brand",c:"blue",b:[[1,"スキルヘイスト+10%",{skill_haste:10}],[2,"黄コア+1",{bonus_yellow:1}]]},
    gila:{n:"ギラ",t:"brand",c:"blue",b:[[2,"最大アーマー/ライフ+60%",{}]]},
    hanau:{n:"ハナウ",t:"brand",c:"yellow",b:[[1,"スキルヘイスト+10%",{skill_haste:10}],[2,"スキルダメ+10%",{skill_dmg:10}],[3,"武器ダメ+5%",{wpn_dmg:5}]]},
    aces:{n:"エース＆エイト",t:"gearset",c:"red",ct:"ノーリミット",bt:"エース・イン・ザ・ホール",b:[[2,"MMR/ライフルダメ+15%",{mmr_dmg:15,rifle_dmg:15},["mmr","rifle"]],[3,"ヘッドショットダメ+30%",{hsd:30}]]},
    breaking_point:{n:"ブレイキングポイント",t:"gearset",c:"red",ct:"ポイントオブノーリターン",bt:"フュエル・トゥ・ザ・ファイア",b:[[2,"ライフル/MMRダメ+25%",{rifle_dmg:25,mmr_dmg:25},["rifle","mmr"]],[3,"ヘッドショットダメ+30% / 武器ハンドリング+15%",{hsd:30,wh:15}]]},
    striker:{n:"ストライカー",t:"gearset",c:"red",ct:"プレス・ザ・アドバンテージ",bt:"リスクマネジメント",b:[[2,"武器ハンドリング+15%",{wh:15}]]},
    heartbreaker:{n:"ハートブレイカー",t:"gearset",c:"blue",ct:"マックスBPM",bt:"コールド",b:[[2,"AR/LMGダメ+15%",{ar_dmg:15,lmg_dmg:15},["ar","lmg"]],[3,"武器ハンドリング+15%",{wh:15}]]},
    exo_ninja:{n:"【エキゾ】ニンジャバイク",t:"exotic",slots:["backpack"],c:"all",lock:1,tl:"リソースフル（全セット+1）",td:"装備中のブランド/ギアセットのカウントを+1"},
    exo_memento:{n:"【エキゾ】メメント",t:"exotic",slots:["backpack"],c:"all",lock:1,tl:"キル確認",td:"トロフィー取得で武器ダメ/ボーナスアーマー/スキル効率がスタック"},
    exo_coyote:{n:"【エキゾ】コヨーテ",t:"exotic",slots:["mask"],c:"red",st:{chc:6,chd:12},tl:"パックインスティンクト",td:"交戦距離に応じて味方全体にクリ率・クリダメバフを付与"},
    exo_vile:{n:"【エキゾ】ヴァイル",t:"exotic",slots:["mask"],c:"yellow",tl:"毒物学",td:"状態異常付与時に追加の継続ダメージを発生"},
    exo_tardi:{n:"【エキゾ】ターディグレイド",t:"exotic",slots:["chest"],c:"blue",tl:"プロテクト",td:"アーマー破損時に味方へボーナスアーマーを付与"},
    exo_dodge:{n:"【エキゾ】ドッジシティ",t:"exotic",slots:["holster"],c:"red",tl:"クイックドロー",td:"ホルスター収納中にピストルのチャージが蓄積し高威力射撃"},
    exo_sawyer:{n:"【エキゾ】ソーヤーズ",t:"exotic",slots:["kneepads"],c:"blue",tl:"短気",td:"カバー待機で武器ダメ上昇＆爆発ノックバック耐性"},
    named_fox:{n:"【ネームド】フォックス",t:"named",ref:"overlord",slots:["kneepads"],c:"red",fix:"カバー外ダメ+8%",tl:"カバー外ダメ+8%",td:"カバー外の敵へのダメージ+8%（固有属性）"},
    named_contr:{n:"【ネームド】コントラクターズ",t:"named",ref:"petrov",slots:["gloves"],c:"red",fix:"アーマーダメ+8%",st:{dta:8},tl:"アーマーダメ+8%",td:"アーマーへのダメージ+8%（固有属性）"},
    named_picaro:{n:"【ネームド】ピカロズ",t:"named",ref:"brazos",slots:["holster"],c:"blue",fix:"武器ダメ+15%",st:{wpn_dmg:15},tl:"武器ダメ+15%",td:"武器ダメージ+15%（固有属性）"},
    named_night:{n:"【ネームド】ナイトウォッチャー",t:"named",ref:"gila",slots:["mask"],c:"blue",fix:"パルス範囲/速度+100%",tl:"パーフェクト・スキャナー",td:"パルス範囲とクールダウン短縮が強化"},
    named_zeros:{n:"【ネームド】ゼロF",t:"named",ref:"palisade",slots:["chest"],c:"blue",tl:"パーフェクト・アンブレイカブル",td:"アーマー破損時にアーマー100%回復（クールダウン短縮）"},
    named_force:{n:"【ネームド】フォースマルチ",t:"named",ref:"hanau",slots:["backpack"],c:"yellow",tl:"パーフェクト・コンビネーション",td:"銃撃命中/キル時の武器・スキルダメ上昇が強化"}
  }
};
