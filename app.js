const DB = window.DIV2_DB;
const WATCH_MAX = { lv: 1000, chc: 10, chd: 20 };
const defState = () => ({
  watch: { lv: 1000, chc: 10, chd: 20 },
  wpn: { main: "ar", sub: "rifle", hand: "pistol" },
  slots: {
    mask: { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "chd", vm: 12, tl: "" },
    backpack: { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "chc", vm: 6, tl: DB.items.aces.bt },
    chest: { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "chc", vm: 6, tl: DB.items.aces.ct },
    gloves: { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "none", vm: 0, tl: "" },
    holster: { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "none", vm: 0, tl: "" },
    kneepads: { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "none", vm: 0, tl: "" }
  }
});
let st = defState(), saved = [];
window.saved = saved;
const KEY = "div2_slim_v1";
const toggleAcc = id => document.getElementById(id)?.classList.toggle("open");
const toast = m => { const t = document.getElementById("toast"); if (!t) return; t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1800); };
const meta = (arr, id) => arr.find(x => x.id === id) || arr[0];
const wpnName = id => id === "pistol" ? "ピストル" : ((DB.wpns.find(x => x.id === id) || {}).n || id);
const round1 = n => Math.round(n * 10) / 10;
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
const coreEmoji = c => c === "all" ? "🌈" : c === "blue" ? "🔵" : c === "yellow" ? "🟡" : "🔴";
const coreLabel = c => c === "all" ? "全コア" : c === "blue" ? "青" : c === "yellow" ? "黄" : "赤";

function syncWatchUI() {
  const lv = Math.min(WATCH_MAX.lv, Math.max(0, Math.round(+st.watch.lv || 0)));
  st.watch.lv = lv;
  st.watch.chc = round1(Math.min(WATCH_MAX.chc, Math.max(0, +st.watch.chc || 0)));
  st.watch.chd = round1(Math.min(WATCH_MAX.chd, Math.max(0, +st.watch.chd || 0)));
  const el = id => document.getElementById(id);
  if (el("w-lv")) el("w-lv").value = lv;
  if (el("w-meter-fill")) el("w-meter-fill").style.width = `${(lv / WATCH_MAX.lv) * 100}%`;
  if (el("w-chc")) el("w-chc").value = st.watch.chc.toFixed(1);
  if (el("w-chd")) el("w-chd").value = st.watch.chd.toFixed(1);
  if (el("watch-sum")) el("watch-sum").textContent = `Lv.${lv} / 率${st.watch.chc.toFixed(1)}/ダメ${st.watch.chd.toFixed(1)}`;
}
function onWatchLv(v) {
  const lv = Math.min(WATCH_MAX.lv, Math.max(0, Math.round(+v || 0)));
  st.watch.lv = lv;
  st.watch.chc = round1((lv / WATCH_MAX.lv) * WATCH_MAX.chc);
  st.watch.chd = round1((lv / WATCH_MAX.lv) * WATCH_MAX.chd);
  syncWatchUI(); calc();
}
function stepWatchLv(d) { onWatchLv((+st.watch.lv || 0) + d); }
function setWatchLvFromPointer(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  if (!rect.width) return;
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  onWatchLv(Math.round((ratio * WATCH_MAX.lv) / 10) * 10);
}
function onWatch() {
  const c = document.getElementById("w-chc"), d = document.getElementById("w-chd");
  if (c) st.watch.chc = +c.value || 0;
  if (d) st.watch.chd = +d.value || 0;
  syncWatchUI(); calc();
}
function stepW(k, d) { st.watch[k] = round1((+st.watch[k] || 0) + d); syncWatchUI(); calc(); }
function setW(k, v) { st.watch[k] = v; syncWatchUI(); calc(); }

function initWpn() {
  const m = document.getElementById("wpn-main"), s = document.getElementById("wpn-sub"), h = document.getElementById("wpn-hand");
  const opts = DB.wpns.map(w => `<option value="${w.id}">${esc(w.n)}</option>`).join("");
  if (m && !m.innerHTML) m.innerHTML = opts;
  if (s && !s.innerHTML) s.innerHTML = opts;
  if (h && !h.innerHTML) h.innerHTML = DB.handguns.map(w => `<option value="${w.id}">${esc(w.n)}</option>`).join("");
  if (m) m.value = st.wpn?.main || "ar";
  if (s) s.value = st.wpn?.sub || "rifle";
  if (h) h.value = st.wpn?.hand || "pistol";
}
function onWpn() {
  const m = document.getElementById("wpn-main"), s = document.getElementById("wpn-sub");
  st.wpn = { main: m?.value || st.wpn?.main || "ar", sub: s?.value || st.wpn?.sub || "rifle", hand: "pistol" };
  const sum = document.getElementById("wpn-sum");
  if (sum) sum.textContent = `${wpnName(st.wpn.main)} / ${wpnName(st.wpn.sub)} / ピストル`;
  calc();
}

function renderSlots() {
  const box = document.getElementById("slots-box"); if (!box) return;
  const openIds = new Set([...box.querySelectorAll(".acc.open")].map(x => x.id));
  box.innerHTML = DB.slots.map(sl => {
    const s = st.slots[sl.k] || (st.slots[sl.k] = { item: "aces", core: "red", a1: "chc", v1: 6, a2: "chd", v2: 12, m: "none", vm: 0, tl: "" });
    const it = DB.items[s.item] || DB.items.aces;
    const itemOpts = Object.entries(DB.items)
      .filter(([, x]) => !x.slots || x.slots.includes(sl.k))
      .map(([id, x]) => `<option value="${id}" ${id === s.item ? "selected" : ""}>${esc(x.n)}</option>`).join("");
    const coreOpts = it.c === "all"
      ? `<option value="all" selected>全コア(+1ずつ)</option>`
      : [["red", "赤 (武器ダメ+15%)"], ["blue", "青 (アーマー+170k)"], ["yellow", "黄 (スキルクラス+1)"]]
          .map(([v, l]) => `<option value="${v}" ${v === s.core ? "selected" : ""}>${l}</option>`).join("");
    const minorRow = (af, vf, lbl) => {
      const mInfo = meta(DB.minors, s[af]);
      return `<div class="row"><label class="lbl">${lbl}</label><div class="attr">
        <select onchange="onSlotAttr('${sl.k}','${af}','${vf}',this.value,false)">${DB.minors.map(x => `<option value="${x.id}" ${x.id === s[af] ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</select>
        <input type="number" step="${mInfo.s}" min="0" max="${mInfo.max}" value="${s[vf]}" oninput="onSlotVal('${sl.k}','${vf}',this.value,'${af}',false)">
        <div class="step-grp"><button class="sm" onclick="stepSlot('${sl.k}','${af}','${vf}',-${mInfo.s},false)">-</button><button class="sm" onclick="stepSlot('${sl.k}','${af}','${vf}',${mInfo.s},false)">+</button><button class="sm" onclick="maxSlot('${sl.k}','${af}','${vf}',false)">MAX</button></div>
      </div></div>`;
    };
    let body = `<div class="row"><label class="lbl">装備</label><select onchange="onSlotItem('${sl.k}',this.value)">${itemOpts}</select></div>`;
    body += `<div class="row"><label class="lbl">コア属性</label><select ${it.lock ? "disabled" : ""} onchange="st.slots['${sl.k}'].core=this.value;renderSlots();calc()">${coreOpts}</select></div>`;
    if (it.t === "exotic") {
      body += `<div class="row"><div class="lock"><span>固有タレント</span><b>${esc(it.tl || "—")}</b></div></div>`;
    } else if (it.fix) {
      body += `<div class="row"><div class="lock"><span>固定属性</span><b>${esc(it.fix)}</b></div></div>`;
    } else {
      body += minorRow("a1", "v1", "副属性1");
      if (it.t !== "gearset") body += minorRow("a2", "v2", "副属性2");
    }
    if (sl.m) {
      const mi = meta(DB.mods, s.m);
      body += `<div class="row"><label class="lbl">モッド</label><div class="attr">
        <select onchange="onSlotAttr('${sl.k}','m','vm',this.value,true)">${DB.mods.map(x => `<option value="${x.id}" ${x.id === s.m ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</select>
        <input type="number" step="${mi.s}" min="0" max="${mi.max}" value="${s.vm}" oninput="onSlotVal('${sl.k}','vm',this.value,'m',true)">
        <div class="step-grp"><button class="sm" onclick="stepSlot('${sl.k}','m','vm',-${mi.s},true)">-</button><button class="sm" onclick="stepSlot('${sl.k}','m','vm',${mi.s},true)">+</button><button class="sm" onclick="maxSlot('${sl.k}','m','vm',true)">MAX</button></div>
      </div></div>`;
    }
    if ((sl.k === "chest" || sl.k === "backpack") && it.t !== "exotic") {
      if (it.t === "gearset") {
        const tl = sl.k === "chest" ? it.ct : it.bt;
        body += `<div class="row"><div class="lock"><span>セットタレント</span><b>${esc(tl || "—")}</b></div></div>`;
      } else if (it.t === "named" && it.tl) {
        body += `<div class="row"><div class="lock"><span>パーフェクト</span><b>${esc(it.tl)}</b></div></div>`;
      } else {
        const list = sl.k === "chest" ? DB.cTal : DB.bTal;
        body += `<div class="row"><label class="lbl">タレント</label><select onchange="st.slots['${sl.k}'].tl=this.value;calc()">${list.map(t => `<option value="${esc(t)}" ${t === s.tl ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`;
      }
    }
    const id = `acc-slot-${sl.k}`, cls = openIds.has(id) ? "acc open" : "acc";
    return `<div class="${cls}" id="${id}">
      <div class="acc-h" onclick="toggleAcc('${id}')">
        <div class="acc-l"><span class="kanji">${sl.j}</span><span class="core-badge ${s.core}"></span><span class="sum">${esc(it.n)}</span></div>
        <span style="color:var(--sub);font-size:.76rem">${esc(sl.n)}</span>
      </div>
      <div class="acc-b">${body}</div>
    </div>`;
  }).join("");
}
function onSlotItem(k, id) {
  const it = DB.items[id] || DB.items.aces, s = st.slots[k];
  s.item = id;
  s.core = it.c === "all" ? "all" : (it.c || "red");
  if (it.t === "gearset") s.tl = k === "chest" ? (it.ct || "") : k === "backpack" ? (it.bt || "") : "";
  else if (it.t === "exotic" || it.t === "named") s.tl = it.tl || "";
  else if (k === "chest" && !DB.cTal.includes(s.tl)) s.tl = "なし";
  else if (k === "backpack" && !DB.bTal.includes(s.tl)) s.tl = "なし";
  renderSlots(); calc();
}
function onSlotAttr(k, af, vf, val, isMod) {
  const s = st.slots[k]; s[af] = val;
  s[vf] = meta(isMod ? DB.mods : DB.minors, val).max;
  renderSlots(); calc();
}
function onSlotVal(k, vf, val, af, isMod) {
  const mx = meta(isMod ? DB.mods : DB.minors, st.slots[k][af]).max;
  st.slots[k][vf] = round1(Math.min(mx, Math.max(0, +val || 0)));
  calc();
}
function stepSlot(k, af, vf, d, isMod) {
  onSlotVal(k, vf, (+st.slots[k][vf] || 0) + d, af, isMod);
  renderSlots();
}
function maxSlot(k, af, vf, isMod) {
  st.slots[k][vf] = meta(isMod ? DB.mods : DB.minors, st.slots[k][af]).max;
  renderSlots(); calc();
}

function compute(state) {
  const c = { red: 0, blue: 0, yellow: 0 };
  const stat = { wpn_dmg: 0, chc: +(state.watch?.chc || 0), chd: +(state.watch?.chd || 0), hsd: 0, wh: 0, dta: 0, pfe: 0, skill_haste: 0, skill_dmg: 0, haz_pro: 0, ar_dmg: 0, rifle_dmg: 0, mmr_dmg: 0, lmg_dmg: 0, smg_dmg: 0, shotgun_dmg: 0 };
  const counts = {};
  const tals = [];
  const ninja = state.slots?.backpack?.item === "exo_ninja";
  const addStat = obj => {
    if (!obj) return;
    Object.entries(obj).forEach(([k, v]) => {
      if (k === "bonus_yellow") c.yellow += v;
      else if (k in stat) stat[k] += v;
      else stat[k] = v;
    });
  };
  DB.slots.forEach(sl => {
    const s = state.slots?.[sl.k] || {};
    const it = DB.items[s.item] || DB.items.aces;
    if (it.c === "all" || s.core === "all") { c.red++; c.blue++; c.yellow++; }
    else if (s.core === "blue") c.blue++;
    else if (s.core === "yellow") c.yellow++;
    else c.red++;

    const setId = it.t === "named" ? it.ref : (it.t === "brand" || it.t === "gearset") ? s.item : null;
    if (setId && DB.items[setId]) counts[setId] = (counts[setId] || 0) + 1;

    addStat(it.st);
    if (it.t !== "exotic" && !it.fix) {
      if (s.a1 in stat) stat[s.a1] += +s.v1 || 0;
      if (it.t !== "gearset" && s.a2 in stat) stat[s.a2] += +s.v2 || 0;
    }
    if (sl.m && s.m && s.m !== "none" && s.m in stat) stat[s.m] += +s.vm || 0;

    if (it.t === "exotic" || (it.t === "named" && it.tl)) {
      tals.push({ slot: sl.n, name: it.tl || it.n, desc: it.td || "" });
    } else if (sl.k === "chest" || sl.k === "backpack") {
      if (it.t === "gearset") {
        const tn = sl.k === "chest" ? it.ct : it.bt;
        if (tn) tals.push({ slot: sl.n, name: tn, desc: DB.gsTalDesc?.[tn] || "" });
      } else if (s.tl && s.tl !== "なし") {
        const desc = (sl.k === "chest" ? DB.cTalDesc : DB.bTalDesc)?.[s.tl] || "";
        tals.push({ slot: sl.n, name: s.tl, desc });
      }
    }
  });
  stat.wpn_dmg += c.red * 15;

  const sets = Object.entries(counts).map(([id, n]) => {
    const it = DB.items[id], effN = ninja ? n + 1 : n;
    const bs = (it.b || []).map(([p, tx, stObj, wm]) => {
      const act = effN >= p;
      if (act) addStat(stObj);
      return { p, tx, act, wm };
    });
    return { it, n, effN, bs };
  });

  const mainId = state.wpn?.main || "ar";
  return { c, stat, mainId, activeWpnTypeDmg: stat[`${mainId}_dmg`] || 0, ninja, sets, tals };
}

function highlightWpnText(tx, wm) {
  if (!tx || !wm || !wm.length) return esc(tx);
  const defs = [
    { id: "mmr", re: /MMR/g }, { id: "rifle", re: /ライフル/g }, { id: "ar", re: /\bAR\b/g },
    { id: "lmg", re: /\bLMG\b/g }, { id: "shotgun", re: /ショットガン/g }, { id: "smg", re: /\bSMG\b/g }, { id: "pistol", re: /ピストル/g }
  ];
  const tokens = []; let out = String(tx);
  defs.forEach(({ id, re }) => {
    if (!wm.includes(id)) return;
    const isMain = st.wpn.main === id, isSub = st.wpn.sub === id, isHand = id === "pistol";
    const cls = (isMain && isSub) ? "hl-ms" : isMain ? "hl-m" : isSub ? "hl-s" : isHand ? "hl-h" : "";
    if (!cls) return;
    out = out.replace(re, match => { const idx = tokens.length; tokens.push(`<mark class="hl ${cls}">${esc(match)}</mark>`); return `\x00${idx}\x00`; });
  });
  return esc(out).replace(/\x00(\d+)\x00/g, (_, i) => tokens[+i]);
}
function calc() {
  const r = compute(st), el = id => document.getElementById(id);
  if (el("c-red")) el("c-red").textContent = r.c.red;
  if (el("c-blue")) el("c-blue").textContent = r.c.blue;
  if (el("c-yellow")) el("c-yellow").textContent = Math.min(6, r.c.yellow);
  const warn = r.stat.chc > 60 ? ` <span class="warn">(+${(r.stat.chc - 60).toFixed(1)}%)</span>` : "";
  const rows = [
    ["武器ダメ", `+${r.stat.wpn_dmg.toFixed(1)}%`], [`${wpnName(r.mainId)}ダメ(種別)`, `+${r.activeWpnTypeDmg.toFixed(1)}%`],
    ["クリ率", `${Math.min(60, r.stat.chc).toFixed(1)}%${warn}`], ["クリダメ", `+${r.stat.chd.toFixed(1)}%`],
    ["ヘッドショットダメ", `+${r.stat.hsd.toFixed(1)}%`], ["武器ハンドリング", `+${r.stat.wh.toFixed(1)}%`],
    ["アーマーダメ", `+${r.stat.dta.toFixed(1)}%`], ["アーマー目安", (726000 + r.c.blue * 170000).toLocaleString()],
    ["エリート防御", `+${r.stat.pfe.toFixed(1)}%`], ["スキルヘイスト", `+${r.stat.skill_haste.toFixed(1)}%`]
  ];
  if (el("stats-box")) el("stats-box").innerHTML = rows.map(([l, v]) => `<div class="srow"><span>${l}</span><b>${v}</b></div>`).join("");
  if (el("sets-box")) el("sets-box").innerHTML = r.sets.map(x => `<div class="scard"><div class="scard-h"><span style="color:${x.it.t === "gearset" ? "var(--gs)" : "var(--y)"}">${esc(x.it.n)}</span><span>${r.ninja ? `${x.effN}部位(${x.n}+1)` : `${x.n}部位`}</span></div>${x.bs.map(b => `<div class="bonus ${b.act ? "" : "off"}"><span class="b-ico">${b.act ? "✅" : "⬜"}</span><span class="b-txt">${b.p}セット: ${highlightWpnText(b.tx, b.wm)}</span></div>`).join("")}</div>`).join("");
  if (el("talents-box")) el("talents-box").innerHTML = r.tals.map(t => `<div class="tcard"><div class="t-head">[${esc(t.slot)}] ${esc(t.name)}</div>${t.desc ? `<div class="t-desc">${esc(t.desc)}</div>` : `<div class="t-desc">効果説明なし</div>`}</div>`).join("") || `<div style="color:var(--sub)">なし</div>`;
  document.dispatchEvent(new CustomEvent("div2:calc", { detail: r }));
}
function saveBuild() {
  const i = document.getElementById("build-name"); if (!i) return;
  const n = i.value.trim() || `ビルド${saved.length + 1}`;
  saved.push({ id: Date.now(), n, st: JSON.parse(JSON.stringify(st)), on: 1 });
  window.saved = saved; localStorage.setItem(KEY, JSON.stringify(saved)); i.value = ""; renderSaved(); toast("保存しました");
}
function loadB(id) { const b = saved.find(x => x.id === id); if (!b) return; st = JSON.parse(JSON.stringify(b.st)); sync(); toast("読込完了"); }
function delB(id) { saved = saved.filter(x => x.id !== id); window.saved = saved; localStorage.setItem(KEY, JSON.stringify(saved)); renderSaved(); }
function togB(id) { const b = saved.find(x => x.id === id); if (b) b.on ^= 1; window.saved = saved; localStorage.setItem(KEY, JSON.stringify(saved)); renderCmp(); }
function renderSaved() {
  const cnt = document.getElementById("saved-cnt"), list = document.getElementById("saved-list");
  if (cnt) cnt.textContent = `${saved.length}件`;
  if (list) list.innerHTML = saved.map(b => `<div class="sitem"><label><input type="checkbox" ${b.on ? "checked" : ""} onchange="togB(${b.id})"> ${esc(b.n)}</label><div style="display:flex;gap:4px"><button class="sm" onclick="loadB(${b.id})">読込</button><button class="sm" onclick="delB(${b.id})">削除</button></div></div>`).join("");
  renderCmp();
}
function renderCmp() {
  const t = saved.filter(b => b.on), box = document.getElementById("compare-box"); if (!box) return;
  if (!t.length) { box.innerHTML = `<div style="color:var(--sub);font-size:.78rem">比較するビルドにチェックを入れてね</div>`; return; }
  box.innerHTML = `<div class="cmp-bar"><span>選択中: ${t.length}件</span><button class="pri sm" onclick="openCompareTab()">比較・AI診断</button></div>`;
}
function copyShareUrl() { const u = `${location.origin}${location.pathname}#b=${btoa(unescape(encodeURIComponent(JSON.stringify(st))))}`; navigator.clipboard?.writeText(u).then(() => toast("URLコピー完了")); }
function resetAll() { if (location.hash.startsWith("#b=")) history.replaceState(null, "", location.pathname + location.search); st = defState(); sync(); toast("初期化しました"); }
function sync() { if (!st.watch || typeof st.watch.lv !== "number") st.watch = defState().watch; initWpn(); syncWatchUI(); onWpn(); renderSlots(); calc(); }
try { if (location.hash.startsWith("#b=")) { const p = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3))))); if (p && p.slots) st = p; } } catch {}
try { saved = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(saved)) saved = []; } catch { saved = []; }
window.saved = saved;
try { renderSaved(); } catch {}
try { sync(); } catch (e) { console.error(e); }
