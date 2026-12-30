(function () {
  const STORE_KEY = "div2_wpn_dps_v2";

  // 武器データベース（基礎ダメはLv40目安・ゲーム内数値に合わせて自由に編集/追加OK）
  // chc/chd/hsd/dta/dtoc は武器固有属性＋代表的なMOD補正（%）
  const WEAPONS = [
    // AR
    { id: "st_elmos",     type: "ar",      n: "セントエルモズ・エンジン (エキゾ)", baseDmg: 44191, rpm: 850, mag: 70, reload: 2.24, chc: 15, chd: 30, dtoc: 10 },
    { id: "lexington",    type: "ar",      n: "レキシントン (ネームド)",           baseDmg: 46500, rpm: 850, mag: 50, reload: 2.1,  chc: 5,  chd: 5,  dtoc: 10 },
    { id: "police_m4",    type: "ar",      n: "ポリス M4",                         baseDmg: 44191, rpm: 850, mag: 50, reload: 2.2,  chc: 5,  chd: 5,  dtoc: 10 },
    { id: "famas_2010",   type: "ar",      n: "FAMAS 2010",                        baseDmg: 45272, rpm: 900, mag: 50, reload: 2.2,  chc: 5,  chd: 5,  dtoc: 10 },
    { id: "f2000",        type: "ar",      n: "F2000 / シールドスプリンタラー",    baseDmg: 47200, rpm: 850, mag: 50, reload: 2.2,  chc: 5,  chd: 5,  dtoc: 10 },
    { id: "eagle_bearer", type: "ar",      n: "イーグルベアラー (エキゾ)",         baseDmg: 50500, rpm: 750, mag: 60, reload: 2.2,  chc: 10, chd: 15, hsd: 10 },

    // ライフル
    { id: "m1a_classic",  type: "rifle",   n: "M1A クラシック / ベイカーズダズン", baseDmg: 195000, rpm: 275, mag: 15, reload: 2.7, chd: 17, dtoc: 10 },
    { id: "m1a_cqb",      type: "rifle",   n: "M1A CQB",                           baseDmg: 175000, rpm: 320, mag: 15, reload: 2.6, chd: 17, dtoc: 10 },
    { id: "sig_716",      type: "rifle",   n: "SIG 716",                           baseDmg: 150000, rpm: 320, mag: 20, reload: 2.4, chd: 17, dtoc: 10 },

    // MMR
    { id: "white_death",  type: "mmr",     n: "ホワイトデス (ネームド)",           baseDmg: 615000, rpm: 55, mag: 5, reload: 4.2, hsd: 137, dtoc: 10 },
    { id: "m700_carbon",  type: "mmr",     n: "モデル700 カーボン",                baseDmg: 590000, rpm: 54, mag: 7, reload: 4.0, hsd: 111, dtoc: 10 },
    { id: "sr1",          type: "mmr",     n: "SR-1",                              baseDmg: 560000, rpm: 60, mag: 5, reload: 3.2, hsd: 111, dtoc: 10 },

    // SMG
    { id: "ouroboros",    type: "smg",     n: "ウロボロス (エキゾ)",               baseDmg: 38295, rpm: 1650, mag: 50, reload: 1.8, chc: 21, dtoc: 10 },
    { id: "dark_winter",  type: "smg",     n: "ダークウィンター (ネームド)",       baseDmg: 39000, rpm: 1200, mag: 50, reload: 2.1, chc: 21, dtoc: 10 },
    { id: "vector_45",    type: "smg",     n: "ベクター .45 ACP",                  baseDmg: 39000, rpm: 1200, mag: 45, reload: 2.1, chc: 21, dtoc: 10 },

    // LMG
    { id: "bullet_king",  type: "lmg",     n: "バレットキング (エキゾ・無制限)",   baseDmg: 45500, rpm: 850, mag: 100, reload: 0,   dtoc: 12, infiniteMag: true },
    { id: "gr9",          type: "lmg",     n: "GR9",                               baseDmg: 46000, rpm: 750, mag: 200, reload: 4.2, dtoc: 12 },
    { id: "pestilence",   type: "lmg",     n: "ペスティレンス (エキゾ)",           baseDmg: 52000, rpm: 550, mag: 100, reload: 5.5, dtoc: 12 },

    // ショットガン（1トリガー全弾ヒット基準）
    { id: "scorpio",      type: "shotgun", n: "スコーピオ (エキゾ)",               baseDmg: 416000, rpm: 130, mag: 7,  reload: 2.4, dta: 12, dtoc: 10 },
    { id: "rock_n_roll",  type: "shotgun", n: "ロックンロール (ネームド)",         baseDmg: 160000, rpm: 300, mag: 30, reload: 2.5, dta: 12, dtoc: 10 },
    { id: "acs12",        type: "shotgun", n: "ACS-12",                            baseDmg: 160000, rpm: 300, mag: 20, reload: 2.5, dta: 12, dtoc: 10 },
    { id: "m870",         type: "shotgun", n: "M870 エクスプレス",                 baseDmg: 680000, rpm: 75,  mag: 5,  reload: 3.5, dta: 12, dtoc: 10 }
  ];

  const DEFAULT_HSR = { ar: 20, rifle: 30, mmr: 70, smg: 15, lmg: 15, shotgun: 10, pistol: 25 };

  let configs = {};
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    if (raw && typeof raw === "object") configs = raw;
  } catch {}

  let lastResult = null;
  let lastMainId = null;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  const fmt = n => Math.round(Number.isFinite(n) ? n : 0).toLocaleString();
  const num = (v, fb = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : fb; };
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const listByType = type => WEAPONS.filter(w => w.type === type);
  const findWpn = id => WEAPONS.find(w => w.id === id) || null;

  function saveCfgs() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(configs)); } catch {}
  }

  function makeFromWeapon(type, w) {
    return {
      wpnId: w ? w.id : "custom",
      baseDmg: w ? w.baseDmg : 50000,
      rpm: w ? w.rpm : 800,
      mag: w ? w.mag : 30,
      reload: w ? w.reload : 2.2,
      wpnChc: w?.chc || 0,
      wpnChd: w?.chd || 0,
      wpnHsd: w?.hsd || 0,
      wpnDta: w?.dta || 0,
      wpnDtoc: w?.dtoc || 0,
      infiniteMag: !!w?.infiniteMag,
      hsRate: DEFAULT_HSR[type] ?? 20,
      expertise: 0,
      twd: 0,
      amp: 0,
      armor: true,
      ooc: true
    };
  }

  function getCfg(type) {
    if (!configs[type]) {
      const first = listByType(type)[0] || null;
      configs[type] = makeFromWeapon(type, first);
    }
    return configs[type];
  }

  function applyWeapon(type, wpnId) {
    const prev = getCfg(type);
    if (wpnId === "custom") {
      prev.wpnId = "custom";
      prev.wpnChc = 0; prev.wpnChd = 0; prev.wpnHsd = 0; prev.wpnDta = 0; prev.wpnDtoc = 0;
      prev.infiniteMag = false;
      saveCfgs();
      return;
    }
    const w = findWpn(wpnId);
    if (!w) return;
    configs[type] = {
      ...makeFromWeapon(type, w),
      hsRate: prev.hsRate,
      expertise: prev.expertise,
      twd: prev.twd,
      amp: prev.amp,
      armor: prev.armor,
      ooc: prev.ooc
    };
    saveCfgs();
  }

  function ensureStyle() {
    if (document.getElementById("wpn-dps-css")) return;
    const s = document.createElement("style");
    s.id = "wpn-dps-css";
    s.textContent = `
      #wpn-dps-panel .dps-wpn-row{margin-bottom:8px}
      #wpn-dps-panel .dps-wpn-row label{display:block;font-size:.72rem;color:var(--sub);margin-bottom:3px}
      #wpn-dps-panel .dps-top-bar{display:flex;justify-content:flex-end;margin-bottom:6px}
      #wpn-dps-panel .dps-badge{font-size:.72rem;color:var(--gs);background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);border-radius:4px;padding:4px 6px;margin-bottom:8px;line-height:1.4}
      #wpn-dps-panel .dps-kpi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
      #wpn-dps-panel .kpi{background:var(--card);border:1px solid var(--bd);border-radius:6px;padding:8px;text-align:center}
      #wpn-dps-panel .kpi.pri{border-bottom:3px solid var(--ac)}
      #wpn-dps-panel .kpi.sub{border-bottom:3px solid var(--b)}
      #wpn-dps-panel .kpi-l{font-size:.7rem;color:var(--sub);margin-bottom:2px}
      #wpn-dps-panel .kpi-v{font-size:1.15rem;font-weight:800;overflow-wrap:anywhere}
      #wpn-dps-panel .dps-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
      #wpn-dps-panel .dps-f label{display:block;font-size:.72rem;color:var(--sub);margin-bottom:2px}
      #wpn-dps-panel .dps-chk{display:flex;flex-wrap:wrap;gap:10px;font-size:.76rem;color:var(--tx);margin-bottom:8px}
      #wpn-dps-panel .dps-chk label{display:inline-flex;align-items:center;gap:4px;cursor:pointer}
      #wpn-dps-panel .dps-notes{font-size:.72rem;color:var(--sub);line-height:1.45;margin-top:6px}
      #wpn-dps-panel .dps-notes b{color:var(--gs)}
    `;
    document.head.appendChild(s);
  }

  function ensurePanel() {
    let p = document.getElementById("wpn-dps-panel");
    if (p) return p;
    ensureStyle();
    p = document.createElement("div");
    p.id = "wpn-dps-panel";
    p.className = "acc acc-panel open";
    p.innerHTML = `
      <div class="acc-h" id="dps-acc-h">
        <div class="acc-l"><span class="sum ac">ダメージ / DPS 計算</span></div>
        <div class="acc-r">
          <span id="dps-sum" style="color:var(--sub);font-size:.76rem"></span>
          <span class="acc-chev">▼</span>
        </div>
      </div>
      <div class="acc-b">
        <div class="dps-top-bar">
          <button type="button" class="sm" id="dps-preset-btn">武器初期値</button>
        </div>
        <div class="dps-wpn-row">
          <label id="dps-wpn-lbl">使用武器</label>
          <select id="dps-wpn"></select>
        </div>
        <div class="dps-badge" id="dps-wpn-bonus" style="display:none"></div>
        <div class="dps-kpi">
          <div class="kpi pri"><div class="kpi-l">バーストDPS</div><div class="kpi-v" id="dps-burst">0</div></div>
          <div class="kpi sub"><div class="kpi-l">持続DPS (リロード込)</div><div class="kpi-v" id="dps-sustain">0</div></div>
        </div>
        <div id="dps-out"></div>
        <div style="border-top:1px solid var(--bd);margin:8px 0"></div>
        <div class="dps-grid">
          <div class="dps-f"><label>基礎ダメ (1発)</label><input id="dps-base" type="number" min="0" step="100"></div>
          <div class="dps-f"><label>連射速度 (RPM)</label><input id="dps-rpm" type="number" min="1" step="10"></div>
          <div class="dps-f"><label>マガジン容量</label><input id="dps-mag" type="number" min="1" step="1"></div>
          <div class="dps-f"><label>リロード (秒)</label><input id="dps-reload" type="number" min="0" step="0.1"></div>
          <div class="dps-f"><label>想定HS率 (%)</label><input id="dps-hsr" type="number" min="0" max="100" step="5"></div>
          <div class="dps-f"><label>エキスパティーズ (%)</label><input id="dps-exp" type="number" min="0" max="30" step="1"></div>
          <div class="dps-f"><label>合計武器ダメ (%)</label><input id="dps-twd" type="number" min="0" step="1"></div>
          <div class="dps-f"><label>増幅ダメ (%)</label><input id="dps-amp" type="number" min="0" step="1"></div>
        </div>
        <div class="dps-chk">
          <label><input id="dps-armor" type="checkbox"> アーマー相手 (DTA)</label>
          <label><input id="dps-ooc" type="checkbox"> カバー外 (DTOC)</label>
        </div>
        <div class="dps-notes" id="dps-notes"></div>
      </div>
    `;
    const anchor = document.getElementById("acc-stats") || document.getElementById("stats-box")?.closest(".acc, .panel");
    if (anchor && anchor.parentNode) anchor.insertAdjacentElement("afterend", p);
    else document.body.appendChild(p);

    p.querySelector("#dps-acc-h").addEventListener("click", e => {
      if (e.target.closest("button")) return;
      p.classList.toggle("open");
    });

    p.querySelector("#dps-wpn").addEventListener("change", e => {
      const type = lastMainId || "ar";
      applyWeapon(type, e.target.value);
      syncInputs(type);
      updateOutputs();
    });

    const bind = (id, key, isBool = false) => {
      const el = p.querySelector(`#${id}`);
      if (!el) return;
      el.addEventListener(isBool ? "change" : "input", () => {
        const cfg = getCfg(lastMainId || "ar");
        cfg[key] = isBool ? el.checked : num(el.value, 0);
        saveCfgs();
        updateOutputs();
      });
    };
    bind("dps-base", "baseDmg");
    bind("dps-rpm", "rpm");
    bind("dps-mag", "mag");
    bind("dps-reload", "reload");
    bind("dps-hsr", "hsRate");
    bind("dps-exp", "expertise");
    bind("dps-twd", "twd");
    bind("dps-amp", "amp");
    bind("dps-armor", "armor", true);
    bind("dps-ooc", "ooc", true);

    p.querySelector("#dps-preset-btn").addEventListener("click", () => {
      const type = lastMainId || "ar";
      const cur = getCfg(type);
      const target = findWpn(cur.wpnId) || listByType(type)[0] || null;
      configs[type] = makeFromWeapon(type, target);
      saveCfgs();
      syncInputs(type);
      updateOutputs();
    });

    return p;
  }

  function syncSelect(type) {
    const p = ensurePanel();
    const sel = p.querySelector("#dps-wpn");
    const lbl = p.querySelector("#dps-wpn-lbl");
    const wLabel = typeof wpnName === "function" ? wpnName(type) : type;
    if (lbl) lbl.textContent = `使用武器 (${wLabel})`;

    const list = listByType(type);
    sel.innerHTML = list.map(w => `<option value="${w.id}">${esc(w.n)}</option>`).join("")
      + `<option value="custom">カスタム（手動入力）</option>`;

    const cfg = getCfg(type);
    const exists = cfg.wpnId === "custom" || list.some(w => w.id === cfg.wpnId);
    if (!exists) {
      applyWeapon(type, list[0]?.id || "custom");
    }
    sel.value = getCfg(type).wpnId;
  }

  function syncInputs(type) {
    const p = ensurePanel();
    syncSelect(type);
    const cfg = getCfg(type);
    const set = (id, v) => { const el = p.querySelector(`#${id}`); if (el) el.value = v; };
    set("dps-base", cfg.baseDmg);
    set("dps-rpm", cfg.rpm);
    set("dps-mag", cfg.mag);
    set("dps-reload", cfg.reload);
    set("dps-hsr", cfg.hsRate);
    set("dps-exp", cfg.expertise);
    set("dps-twd", cfg.twd);
    set("dps-amp", cfg.amp);
    const ar = p.querySelector("#dps-armor"), oo = p.querySelector("#dps-ooc");
    if (ar) ar.checked = !!cfg.armor;
    if (oo) oo.checked = !!cfg.ooc;
  }

  function updateOutputs() {
    if (!lastResult) return;
    const p = ensurePanel();
    const r = lastResult;
    const type = r.mainId || "ar";
    const cfg = getCfg(type);

    const baseDmg = Math.max(0, num(cfg.baseDmg, 0));
    const rpm = Math.max(0, num(cfg.rpm, 0));
    const mag = Math.max(1, num(cfg.mag, 1));
    const reload = Math.max(0, num(cfg.reload, 0));
    const hsRate = clamp(num(cfg.hsRate, 0), 0, 100);
    const expPct = Math.max(0, num(cfg.expertise, 0));
    const twdPct = Math.max(0, num(cfg.twd, 0));
    const ampPct = Math.max(0, num(cfg.amp, 0));

    const wChc = num(cfg.wpnChc, 0);
    const wChd = num(cfg.wpnChd, 0);
    const wHsd = num(cfg.wpnHsd, 0);
    const wDta = num(cfg.wpnDta, 0);
    const wDtoc = num(cfg.wpnDtoc, 0);

    const bonusEl = p.querySelector("#dps-wpn-bonus");
    const bonusParts = [];
    if (wChc) bonusParts.push(`クリ率+${wChc}%`);
    if (wChd) bonusParts.push(`クリダメ+${wChd}%`);
    if (wHsd) bonusParts.push(`HSD+${wHsd}%`);
    if (wDta) bonusParts.push(`アーマーダメ+${wDta}%`);
    if (wDtoc) bonusParts.push(`カバー外+${wDtoc}%`);
    if (cfg.infiniteMag) bonusParts.push(`リロード不要`);
    if (bonusParts.length) {
      bonusEl.style.display = "block";
      bonusEl.textContent = `武器補正: ${bonusParts.join(" / ")}`;
    } else {
      bonusEl.style.display = "none";
    }

    const wdPct = (r.stat?.wpn_dmg || 0) + (r.activeWpnTypeDmg || 0) + expPct;
    const wdMult = 1 + wdPct / 100;
    const rawChcPct = (r.stat?.chc || 0) + wChc;
    const chc = clamp(rawChcPct, 0, 60) / 100;
    const chd = ((r.stat?.chd || 0) + wChd) / 100;
    const hsd = ((r.stat?.hsd || 0) + wHsd) / 100;
    const dtaPct = (r.stat?.dta || 0) + wDta;

    const hasFox = typeof st !== "undefined" && Object.values(st?.slots || {}).some(s => s && s.item === "named_fox");
    const dtocPct = (hasFox ? 8 : 0) + wDtoc;
    const hasStriker3 = (r.sets || []).some(x => x.it?.t === "gearset" && x.it?.n === "ストライカー" && x.effN >= 3);
    const effRpm = rpm * (hasStriker3 ? 1.15 : 1);

    const wdDmg = baseDmg * wdMult;
    const otherMult = (1 + twdPct / 100) * (1 + ampPct / 100)
      * (cfg.armor ? 1 + dtaPct / 100 : 1)
      * (cfg.ooc ? 1 + dtocPct / 100 : 1);

    const bodyDmg = wdDmg * otherMult;
    const critDmg = bodyDmg * (1 + chd);
    const hsDmg = bodyDmg * (1 + hsd);
    const hsCritDmg = bodyDmg * (1 + chd + hsd);
    const avgShot = bodyDmg * (1 + chc * chd + (hsRate / 100) * hsd);

    const rps = effRpm / 60;
    const burstDps = avgShot * rps;
    const magDmg = avgShot * mag;
    const cycleSec = rps > 0 ? mag / rps + reload : 0;
    const sustainDps = cfg.infiniteMag ? burstDps : (cycleSec > 0 ? magDmg / cycleSec : 0);

    p.querySelector("#dps-burst").textContent = fmt(burstDps);
    p.querySelector("#dps-sustain").textContent = fmt(sustainDps);
    const sumEl = p.querySelector("#dps-sum");
    if (sumEl) sumEl.textContent = `DPS ${fmt(burstDps)}`;

    const wLabel = typeof wpnName === "function" ? wpnName(type) : type;
    const chcWarn = rawChcPct > 60 ? ` (超過+${(rawChcPct - 60).toFixed(1)}%)` : "";
    const rows = [
      [`武器ダメ倍率 (${wLabel})`, `×${wdMult.toFixed(2)} (+${wdPct.toFixed(1)}%)`],
      ["武器ダメージ (基礎×WD)", fmt(wdDmg)],
      ["通常ダメージ (胴体)", fmt(bodyDmg)],
      ["クリティカルダメージ", fmt(critDmg)],
      ["ヘッドショットダメージ", fmt(hsDmg)],
      ["HS＋クリティカル", fmt(hsCritDmg)],
      [`1発期待値 (率${(chc * 100).toFixed(1)}%${chcWarn}/HS${hsRate}%)`, fmt(avgShot)],
      ["1マガジン総ダメージ", cfg.infiniteMag ? "∞ (リロードなし)" : fmt(magDmg)],
      ["実効RPM", `${Math.round(effRpm)} RPM`]
    ];
    p.querySelector("#dps-out").innerHTML = rows
      .map(([l, v]) => `<div class="srow"><span>${l}</span><b>${v}</b></div>`)
      .join("");

    const notes = [];
    if (hasStriker3) notes.push(`<b>● ストライカー3セット反映:</b> 連射速度 +15%`);
    if (hasFox && cfg.ooc) notes.push(`<b>● フォックス反映:</b> カバー外 +8%`);
    if (dtaPct > 0 && cfg.armor) notes.push(`<b>● アーマーダメ反映:</b> +${dtaPct.toFixed(1)}%`);
    if (dtocPct > 0 && cfg.ooc) notes.push(`<b>● カバー外ダメ反映:</b> +${dtocPct.toFixed(1)}%`);
    notes.push(`※ 武器データはLv40目安です。実測値と差がある場合は上の入力欄を微調整してください。`);
    p.querySelector("#dps-notes").innerHTML = notes.join("<br>");
  }

  document.addEventListener("div2:calc", e => {
    lastResult = e.detail;
    const nextMain = lastResult?.mainId || "ar";
    if (nextMain !== lastMainId) {
      lastMainId = nextMain;
      syncInputs(nextMain);
    }
    updateOutputs();
  });

  if (typeof compute === "function" && typeof st !== "undefined") {
    lastResult = compute(st);
    lastMainId = lastResult?.mainId || "ar";
    syncInputs(lastMainId);
    updateOutputs();
  }
})();
