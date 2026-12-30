(function () {
  const STORE_KEY = "div2_wpn_dps_v1";
  const PRESETS = {
    ar:      { baseDmg: 52000,  rpm: 850, mag: 50, reload: 2.2, hsRate: 20, amp: 0, twd: 0, armor: true, ooc: true },
    rifle:   { baseDmg: 170000, rpm: 320, mag: 20, reload: 2.0, hsRate: 30, amp: 0, twd: 0, armor: true, ooc: true },
    mmr:     { baseDmg: 480000, rpm: 60,  mag: 10, reload: 2.8, hsRate: 70, amp: 0, twd: 0, armor: true, ooc: true },
    smg:     { baseDmg: 48000,  rpm: 950, mag: 40, reload: 1.9, hsRate: 15, amp: 0, twd: 0, armor: true, ooc: true },
    lmg:     { baseDmg: 58000,  rpm: 750, mag: 100, reload: 4.5, hsRate: 15, amp: 0, twd: 0, armor: true, ooc: true },
    shotgun: { baseDmg: 380000, rpm: 85,  mag: 8,  reload: 3.0, hsRate: 10, amp: 0, twd: 0, armor: true, ooc: true },
    pistol:  { baseDmg: 95000,  rpm: 280, mag: 15, reload: 1.7, hsRate: 25, amp: 0, twd: 0, armor: true, ooc: true }
  };

  let configs = {};
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    if (raw && typeof raw === "object") configs = raw;
  } catch {}

  let lastResult = null;
  let lastMainId = null;

  const fmt = n => Math.round(Number.isFinite(n) ? n : 0).toLocaleString();
  const num = (v, fb = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : fb; };
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function getCfg(id) {
    if (!configs[id]) configs[id] = { ...(PRESETS[id] || PRESETS.ar) };
    return configs[id];
  }
  function saveCfgs() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(configs)); } catch {}
  }

  function ensureStyle() {
    if (document.getElementById("wpn-dps-css")) return;
    const s = document.createElement("style");
    s.id = "wpn-dps-css";
    s.textContent = `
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
    p.className = "panel";
    p.innerHTML = `
      <div class="title">
        <span>ダメージ / DPS 計算</span>
        <button type="button" class="sm" id="dps-preset-btn">種別初期値</button>
      </div>
      <div class="dps-kpi">
        <div class="kpi pri"><div class="kpi-l">バーストDPS</div><div class="kpi-v" id="dps-burst">0</div></div>
        <div class="kpi sub"><div class="kpi-l">持続DPS (リロード込)</div><div class="kpi-v" id="dps-sustain">0</div></div>
      </div>
      <div id="dps-out"></div>
      <div style="border-top:1px solid var(--bd);margin:8px 0"></div>
      <div class="dps-grid">
        <div class="dps-f"><label>基礎ダメ (1発)</label><input id="dps-base" type="number" min="0" step="1000"></div>
        <div class="dps-f"><label>連射速度 (RPM)</label><input id="dps-rpm" type="number" min="1" step="10"></div>
        <div class="dps-f"><label>マガジン容量</label><input id="dps-mag" type="number" min="1" step="1"></div>
        <div class="dps-f"><label>リロード (秒)</label><input id="dps-reload" type="number" min="0" step="0.1"></div>
        <div class="dps-f"><label>想定HS率 (%)</label><input id="dps-hsr" type="number" min="0" max="100" step="5"></div>
        <div class="dps-f"><label>合計武器ダメ (%)</label><input id="dps-twd" type="number" min="0" step="1"></div>
        <div class="dps-f" style="grid-column:1 / -1"><label>増幅ダメージ (%) ※グラスキャノン/タレント等</label><input id="dps-amp" type="number" min="0" step="1"></div>
      </div>
      <div class="dps-chk">
        <label><input id="dps-armor" type="checkbox"> アーマー相手 (DTA)</label>
        <label><input id="dps-ooc" type="checkbox"> カバー外 (DTOC)</label>
      </div>
      <div class="dps-notes" id="dps-notes"></div>
    `;
    const statsPanel = document.getElementById("stats-box")?.closest(".panel");
    if (statsPanel && statsPanel.parentNode) statsPanel.insertAdjacentElement("afterend", p);
    else document.body.appendChild(p);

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
    bind("dps-twd", "twd");
    bind("dps-amp", "amp");
    bind("dps-armor", "armor", true);
    bind("dps-ooc", "ooc", true);

    p.querySelector("#dps-preset-btn").addEventListener("click", () => {
      const id = lastMainId || "ar";
      configs[id] = { ...(PRESETS[id] || PRESETS.ar) };
      saveCfgs();
      syncInputs(id);
      updateOutputs();
    });

    return p;
  }

  function syncInputs(mainId) {
    const p = ensurePanel();
    const cfg = getCfg(mainId);
    const set = (id, v) => { const el = p.querySelector(`#${id}`); if (el) el.value = v; };
    set("dps-base", cfg.baseDmg);
    set("dps-rpm", cfg.rpm);
    set("dps-mag", cfg.mag);
    set("dps-reload", cfg.reload);
    set("dps-hsr", cfg.hsRate);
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
    const mainId = r.mainId || "ar";
    const cfg = getCfg(mainId);

    const baseDmg = Math.max(0, num(cfg.baseDmg, 0));
    const rpm = Math.max(0, num(cfg.rpm, 0));
    const mag = Math.max(1, num(cfg.mag, 1));
    const reload = Math.max(0, num(cfg.reload, 0));
    const hsRate = clamp(num(cfg.hsRate, 0), 0, 100);
    const twdPct = Math.max(0, num(cfg.twd, 0));
    const ampPct = Math.max(0, num(cfg.amp, 0));

    const wdPct = (r.stat?.wpn_dmg || 0) + (r.activeWpnTypeDmg || 0);
    const wdMult = 1 + wdPct / 100;
    const chc = clamp(r.stat?.chc || 0, 0, 60) / 100;
    const chd = (r.stat?.chd || 0) / 100;
    const hsd = (r.stat?.hsd || 0) / 100;
    const dtaPct = r.stat?.dta || 0;

    const hasFox = typeof st !== "undefined" && Object.values(st?.slots || {}).some(s => s && s.item === "named_fox");
    const dtocPct = hasFox ? 8 : 0;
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
    const sustainDps = cycleSec > 0 ? magDmg / cycleSec : 0;

    p.querySelector("#dps-burst").textContent = fmt(burstDps);
    p.querySelector("#dps-sustain").textContent = fmt(sustainDps);

    const wLabel = typeof wpnName === "function" ? wpnName(mainId) : mainId;
    const rows = [
      [`武器ダメ倍率 (${wLabel})`, `×${wdMult.toFixed(2)} (+${wdPct.toFixed(1)}%)`],
      ["武器ダメージ (基礎×WD)", fmt(wdDmg)],
      ["通常ダメージ (胴体)", fmt(bodyDmg)],
      ["クリティカルダメージ", fmt(critDmg)],
      ["ヘッドショットダメージ", fmt(hsDmg)],
      ["HS＋クリティカル", fmt(hsCritDmg)],
      [`1発期待値 (率${(chc * 100).toFixed(1)}%/HS${hsRate}%)`, fmt(avgShot)],
      ["1マガジン総ダメージ", fmt(magDmg)],
      ["実効RPM", `${Math.round(effRpm)} RPM`]
    ];
    p.querySelector("#dps-out").innerHTML = rows
      .map(([l, v]) => `<div class="srow"><span>${l}</span><b>${v}</b></div>`)
      .join("");

    const notes = [];
    if (hasStriker3) notes.push(`<b>● ストライカー3セット反映:</b> 連射速度 +15%`);
    if (hasFox && cfg.ooc) notes.push(`<b>● フォックス反映:</b> カバー外 +8%`);
    if (dtaPct > 0 && cfg.armor) notes.push(`<b>● アーマーダメ反映:</b> +${dtaPct.toFixed(1)}%`);
    notes.push(`※ 基礎ダメ/RPM等は仮の初期値です。実武器の数値を入れると正確に計算されます（武器種別に自動保存）。`);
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
