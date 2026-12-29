(function () {
  const PRESETS = [
    // AR
    { id: "st_elmo", t: "ar", r: "exotic", n: "セントエルモズ・エンジン", dmg: 0, rpm: 0, mag: 70, rld: 0 },
    { id: "kingbreaker", t: "ar", r: "named", n: "キングブレイカー", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "lexington", t: "ar", r: "named", n: "レキシントン", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "police_m4", t: "ar", r: "normal", n: "Police M4", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "famas_2000", t: "ar", r: "normal", n: "FAMAS 2000", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    // SMG
    { id: "ouroboros", t: "smg", r: "exotic", n: "ウロボロス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "dark_winter", t: "smg", r: "named", n: "ダークウィンター", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "the_grudge", t: "smg", r: "named", n: "ザ・グラッジ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "sig_mpx", t: "smg", r: "normal", n: "SIG MPX", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "vector_sbr", t: "smg", r: "normal", n: "Vector SBR .45 ACP", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    // LMG
    { id: "pestilence", t: "lmg", r: "exotic", n: "ペスティレンス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "carnage", t: "lmg", r: "named", n: "カーネイジ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "bluescreen", t: "lmg", r: "named", n: "ブルースクリーン", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "gr9", t: "lmg", r: "normal", n: "GR9", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "mk46", t: "lmg", r: "normal", n: "MK46", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    // RF
    { id: "ravenous", t: "rf", r: "exotic", n: "ザ・ラベナス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "bakers_dozen", t: "rf", r: "named", n: "ベイカーズ・ダズン", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "harmony", t: "rf", r: "named", n: "ハーモニー", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m1a_classic", t: "rf", r: "normal", n: "クラシック M1A", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m1886", t: "rf", r: "normal", n: "1886", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    // MMR
    { id: "mantis", t: "mmr", r: "exotic", n: "マンティス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "white_death", t: "mmr", r: "named", n: "ザ・ホワイトデス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "primadonna", t: "mmr", r: "named", n: "プリマドンナ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "model_700", t: "mmr", r: "normal", n: "モデル700", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "tactical_308", t: "mmr", r: "normal", n: "タクティカル .308", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    // SG
    { id: "scorpio", t: "sg", r: "exotic", n: "スコーピオ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "rock_n_roll", t: "sg", r: "named", n: "ロックンロール", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "the_mop", t: "sg", r: "named", n: "ザ・モップ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "acs_12", t: "sg", r: "normal", n: "ACS-12", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m870", t: "sg", r: "normal", n: "M870", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    // HG
    { id: "regulus", t: "hg", r: "exotic", n: "レギュラス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "kard_custom", t: "hg", r: "named", n: "TDI「Kard」カスタム", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "orbit", t: "hg", r: "named", n: "オービット", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m93r", t: "hg", r: "normal", n: "93R", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "pf45", t: "hg", r: "normal", n: "PF45", dmg: 0, rpm: 0, mag: 0, rld: 0 }
  ];

  window.WPN_PRESETS = PRESETS;

  const STORAGE_KEY = "div2_wpn_dps_v1";
  const state = { id: "", dmg: 0, rpm: 0, mag: 0, rld: 0 };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved && typeof saved === "object") {
        state.id = String(saved.id || "");
        state.dmg = Number(saved.dmg) || 0;
        state.rpm = Number(saved.rpm) || 0;
        state.mag = Number(saved.mag) || 0;
        state.rld = Number(saved.rld) || 0;
      }
    } catch {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function calcDps(r) {
    const chc = Math.min(60, Math.max(0, Number(r?.stat?.chc) || 0)) / 100;
    const chd = Math.max(0, Number(r?.stat?.chd) || 0) / 100;
    const wpnBonus = 1 + Math.max(0, Number(r?.stat?.wpn_dmg) || 0) / 100;
    const critMult = 1 + chc * chd;
    const shotDmg = (Number(state.dmg) || 0) * wpnBonus * critMult;
    const magDmg = shotDmg * Math.max(0, Number(state.mag) || 0);
    const rps = Math.max(0, Number(state.rpm) || 0) / 60;
    const cycleSec = (state.mag > 0 && state.rpm > 0)
      ? (state.mag / rps + Math.max(0, Number(state.rld) || 0))
      : 0;
    const dps = cycleSec > 0 ? magDmg / cycleSec : shotDmg * rps;
    return { critMult, shotDmg, magDmg, dps };
  }

  function findAnchor() {
    return (
      document.getElementById("wpn-box") ||
      document.querySelector("[data-wpn-box]") ||
      document.querySelector("#wpn, .wpn-box")
    );
  }

  function mount() {
    const anchor = findAnchor();
    if (!anchor || document.getElementById("wpn-dps-box")) return;

    loadState();

    const box = document.createElement("div");
    box.id = "wpn-dps-box";
    box.style.cssText =
      "margin-top:8px;padding:10px;background:#161b22;border:1px solid #30363d;border-left:3px solid #ff6b00;border-radius:6px;font-size:.78rem;color:#e6edf3";
    box.innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
        <b style="color:#ff6b00">武器DPS計算</b>
        <select id="wd-type" style="background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:4px">
          <option value="">全武器種</option>
          <option value="ar">AR</option>
          <option value="smg">SMG</option>
          <option value="lmg">LMG</option>
          <option value="rf">RF</option>
          <option value="mmr">MMR</option>
          <option value="sg">SG</option>
          <option value="hg">HG</option>
        </select>
        <select id="wd-sel" style="flex:1;min-width:170px;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:4px"></select>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px">
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">基礎ダメ
          <input id="wd-dmg" type="number" min="0" step="1000" style="width:100%;box-sizing:border-box;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px">
        </label>
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">RPM
          <input id="wd-rpm" type="number" min="0" step="10" style="width:100%;box-sizing:border-box;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px">
        </label>
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">マガジン弾数
          <input id="wd-mag" type="number" min="0" step="1" style="width:100%;box-sizing:border-box;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px">
        </label>
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">リロード秒
          <input id="wd-rld" type="number" min="0" step="0.1" style="width:100%;box-sizing:border-box;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px">
        </label>
      </div>
      <div id="wd-out" style="color:#8b949e;line-height:1.6"></div>
    `;
    anchor.insertAdjacentElement("afterend", box);

    const selType = box.querySelector("#wd-type");
    const sel = box.querySelector("#wd-sel");
    const iDmg = box.querySelector("#wd-dmg");
    const iRpm = box.querySelector("#wd-rpm");
    const iMag = box.querySelector("#wd-mag");
    const iRld = box.querySelector("#wd-rld");
    const out = box.querySelector("#wd-out");

    function rebuildOptions(keepId) {
      const t = selType.value;
      const list = t ? PRESETS.filter(p => p.t === t) : PRESETS;
      sel.innerHTML =
        `<option value="">手入力 / プリセット選択</option>` +
        list.map(p => `<option value="${p.id}">[${p.t.toUpperCase()}] ${p.n}</option>`).join("");
      if (keepId && list.some(p => p.id === keepId)) {
        sel.value = keepId;
      }
    }

    function readCompute() {
      if (typeof compute === "function" && typeof st !== "undefined") {
        try { return compute(st); } catch {}
      }
      return { stat: { chc: 0, chd: 0, wpn_dmg: 0 } };
    }

    function sync() {
      state.dmg = Number(iDmg.value) || 0;
      state.rpm = Number(iRpm.value) || 0;
      state.mag = Number(iMag.value) || 0;
      state.rld = Number(iRld.value) || 0;
      saveState();

      const r = readCompute();
      const d = calcDps(r);
      const chcCap = Math.min(60, Math.max(0, Number(r?.stat?.chc) || 0));
      out.innerHTML =
        `クリ率(上限60%): <b style="color:#e6edf3">${chcCap.toFixed(1)}%</b> ／ ` +
        `クリ期待倍率: <b style="color:#e6edf3">x${d.critMult.toFixed(2)}</b><br>` +
        `1発目安: <b style="color:#e6edf3">${Math.round(d.shotDmg).toLocaleString()}</b> ／ ` +
        `1マガ目安: <b style="color:#e6edf3">${Math.round(d.magDmg).toLocaleString()}</b> ／ ` +
        `DPS目安: <b style="color:#ff6b00">${Math.round(d.dps).toLocaleString()}</b>`;
    }

    rebuildOptions(state.id);
    if (state.dmg) iDmg.value = state.dmg;
    if (state.rpm) iRpm.value = state.rpm;
    if (state.mag) iMag.value = state.mag;
    if (state.rld) iRld.value = state.rld;

    selType.addEventListener("change", () => {
      rebuildOptions("");
      state.id = "";
      saveState();
    });

    sel.addEventListener("change", () => {
      state.id = sel.value;
      const p = PRESETS.find(x => x.id === sel.value);
      if (p) {
        if (p.dmg) iDmg.value = p.dmg;
        if (p.rpm) iRpm.value = p.rpm;
        if (p.mag) iMag.value = p.mag;
        if (p.rld) iRld.value = p.rld;
      }
      sync();
    });

    [iDmg, iRpm, iMag, iRld].forEach(el => el.addEventListener("input", sync));
    document.addEventListener("change", sync);
    sync();
  }

  window.getWpnDpsState = () => ({ ...state, calc: calcDps });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
