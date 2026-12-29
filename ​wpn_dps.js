(function () {
  const PRESETS = [
    { id: "st_elmo", t: "ar", r: "exotic", n: "セントエルモズ・エンジン", dmg: 0, rpm: 0, mag: 70, rld: 0 },
    { id: "kingbreaker", t: "ar", r: "named", n: "キングブレイカー", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "lexington", t: "ar", r: "named", n: "レキシントン", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "police_m4", t: "ar", r: "normal", n: "Police M4", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "famas_2000", t: "ar", r: "normal", n: "FAMAS 2000", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "ouroboros", t: "smg", r: "exotic", n: "ウロボロス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "dark_winter", t: "smg", r: "named", n: "ダークウィンター", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "the_grudge", t: "smg", r: "named", n: "ザ・グラッジ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "sig_mpx", t: "smg", r: "normal", n: "SIG MPX", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "vector_sbr", t: "smg", r: "normal", n: "Vector SBR .45 ACP", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "pestilence", t: "lmg", r: "exotic", n: "ペスティレンス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "carnage", t: "lmg", r: "named", n: "カーネイジ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "bluescreen", t: "lmg", r: "named", n: "ブルースクリーン", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "gr9", t: "lmg", r: "normal", n: "GR9", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "mk46", t: "lmg", r: "normal", n: "MK46", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "ravenous", t: "rifle", r: "exotic", n: "ザ・ラベナス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "bakers_dozen", t: "rifle", r: "named", n: "ベイカーズ・ダズン", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "harmony", t: "rifle", r: "named", n: "ハーモニー", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m1a_classic", t: "rifle", r: "normal", n: "クラシック M1A", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m1886", t: "rifle", r: "normal", n: "1886", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "mantis", t: "mmr", r: "exotic", n: "マンティス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "white_death", t: "mmr", r: "named", n: "ザ・ホワイトデス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "primadonna", t: "mmr", r: "named", n: "プリマドンナ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "model_700", t: "mmr", r: "normal", n: "モデル700", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "tactical_308", t: "mmr", r: "normal", n: "タクティカル .308", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "scorpio", t: "shotgun", r: "exotic", n: "スコーピオ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "rock_n_roll", t: "shotgun", r: "named", n: "ロックンロール", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "the_mop", t: "shotgun", r: "named", n: "ザ・モップ", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "acs_12", t: "shotgun", r: "normal", n: "ACS-12", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m870", t: "shotgun", r: "normal", n: "M870", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "regulus", t: "pistol", r: "exotic", n: "レギュラス", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "kard_custom", t: "pistol", r: "named", n: "TDI「Kard」カスタム", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "orbit", t: "pistol", r: "named", n: "オービット", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "m93r", t: "pistol", r: "normal", n: "93R", dmg: 0, rpm: 0, mag: 0, rld: 0 },
    { id: "pf45", t: "pistol", r: "normal", n: "PF45", dmg: 0, rpm: 0, mag: 0, rld: 0 }
  ];
  window.WPN_PRESETS = PRESETS;
  const KEY = "div2_wpn_dps_v1", state = { id: "", dmg: 0, rpm: 0, mag: 0, rld: 0 };
  let lastCalc = null;
  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (s && typeof s === "object") { state.id = String(s.id || ""); state.dmg = +s.dmg || 0; state.rpm = +s.rpm || 0; state.mag = +s.mag || 0; state.rld = +s.rld || 0; }
    } catch {}
  }
  function saveState() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
  function typeBonusPct(r, t) {
    if (!r || !t) return 0;
    const byType = r.wpnDmgByType || {};
    if (typeof byType[t] === "number") return byType[t];
    if (t === r.mainId && typeof r.activeWpnTypeDmg === "number") return r.activeWpnTypeDmg;
    return 0;
  }
  function calcDps(r, presetType) {
    const chc = Math.min(60, Math.max(0, Number(r?.stat?.chc) || 0)) / 100;
    const chd = Math.max(0, Number(r?.stat?.chd) || 0) / 100;
    const wpnPct = Math.max(0, Number(r?.stat?.wpn_dmg) || 0);
    const curType = presetType || (typeof st !== "undefined" ? st?.wpn?.main : "") || r?.mainId || "ar";
    const typePct = Math
(function () {
  const core = window.__WPN_DPS_CORE;
  if (!core) return;
  const { PRESETS, state, loadState, saveState, calcDps, setLast, getLast } = core;
  const T_LBL = { ar: "AR", rifle: "ライフル", mmr: "MMR", smg: "SMG", lmg: "LMG", shotgun: "SG", pistol: "HG" };
  function findAnchor() {
    return document.querySelector("#acc-wpn .acc-b") || document.getElementById("acc-wpn") || document.getElementById("wpn-box");
  }
  function readCompute() {
    if (getLast()) return getLast();
    if (typeof compute === "function" && typeof st !== "undefined") { try { return compute(st); } catch {} }
    return { stat: { chc: 0, chd: 0, wpn_dmg: 0 }, mainId: "ar", wpnDmgByType: {} };
  }
  function mount() {
    const anchor = findAnchor();
    if (!anchor || document.getElementById("wpn-dps-box")) return;
    loadState();
    const box = document.createElement("div");
    box.id = "wpn-dps-box";
    box.style.cssText = "margin-top:8px;padding:10px;background:#161b22;border:1px solid #30363d;border-left:3px solid #ff6b00;border-radius:6px;font-size:.78rem;color:#e6edf3";
    box.innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
        <b style="color:#ff6b00">武器DPS計算</b>
        <select id="wd-type" style="background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:4px">
          <option value="">全武器種</option><option value="ar">AR</option><option value="rifle">ライフル</option>
          <option value="mmr">MMR</option><option value="smg">SMG</option><option value="lmg">LMG</option>
          <option value="shotgun">ショットガン</option><option value="pistol">ハンドガン</option>
        </select>
        <select id="wd-sel" style="flex:1;min-width:170px;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:4px"></select>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px">
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">基礎ダメ<input id="wd-dmg" type="number" min="0" step="1000" style="width:100%;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px"></label>
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">RPM<input id="wd-rpm" type="number" min="0" step="10" style="width:100%;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px"></label>
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">マガジン弾数<input id="wd-mag" type="number" min="0" step="1" style="width:100%;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px"></label>
        <label style="display:flex;flex-direction:column;gap:2px;color:#8b949e">リロード秒<input id="wd-rld" type="number" min="0" step="0.1" style="width:100%;background:#0e1116;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:5px"></label>
      </div>
      <div id="wd-out" style="color:#8b949e;line-height:1.6"></div>`;
    anchor.appendChild(box);
    const selType = box.querySelector("#wd-type"), sel = box.querySelector("#wd-sel");
    const iDmg = box.querySelector("#wd-dmg"), iRpm = box.querySelector("#wd-rpm"), iMag = box.querySelector("#wd-mag"), iRld = box.querySelector("#wd-rld");
    const out = box.querySelector("#wd-out");
    function rebuild(keepId) {
      const t = selType.value, list = t ? PRESETS.filter(p => p.t === t) : PRESETS;
      sel.innerHTML = `<option value="">手入力 / プリセット選択</option>` + list.map(p => `<option value="${p.id}">[${T_LBL[p.t] || p.t.toUpperCase()}] ${p.n}</option>`).join("");
      if (keepId && list.some(p => p.id === keepId)) sel.value = keepId;
    }
    function sync() {
      state.dmg = +iDmg.value || 0; state.rpm = +iRpm.value || 0; state.mag = +iMag.value || 0; state.rld = +iRld.value || 0;
      saveState();
      const p = PRESETS.find(x => x.id === sel.value), r = readCompute(), d = calcDps(r, p?.t);
      const chcCap = Math.min(60, Math.max(0, +r?.stat?.chc || 0));
      out.innerHTML = `武器+${d.wpnPct.toFixed(0)}% / 種別+${d.typePct.toFixed(0)}% / 率${chcCap.toFixed(1)}% (x${d.critMult.toFixed(2)})<br>` +
        `1発: <b style="color:#e6edf3">${Math.round(d.shotDmg).toLocaleString()}</b> ／ 1マガ: <b style="color:#e6edf3">${Math.round(d.magDmg).toLocaleString()}</b> ／ DPS: <b style="color:#ff6b00">${Math.round(d.dps).toLocaleString()}</b>`;
    }
    rebuild(state.id);
    if (state.dmg) iDmg.value = state.dmg; if (state.rpm) iRpm.value = state.rpm; if (state.mag) iMag.value = state.mag; if (state.rld) iRld.value = state.rld;
    selType.addEventListener("change", () => { rebuild(""); state.id = ""; saveState(); });
    sel.addEventListener("change", () => {
      state.id = sel.value; const p = PRESETS.find(x => x.id === sel.value);
      if (p) { if (p.dmg) iDmg.value = p.dmg; if (p.rpm) iRpm.value = p.rpm; if (p.mag) iMag.value = p.mag; if (p.rld) iRld.value = p.rld; }
      sync();
    });
    [iDmg, iRpm, iMag, iRld].forEach(el => el.addEventListener("input", sync));
    document.addEventListener("div2:calc", e => { setLast(e.detail); sync(); });
    sync();
  }
  window.getWpnDpsState = () => ({ ...state, calc: calcDps });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mount) : mount();
})();
