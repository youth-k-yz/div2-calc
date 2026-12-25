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
const KEY = "div2_slim_v1";
const toggleAcc = id => document.getElementById(id)?.classList.toggle("open");
const toast = m => {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
};
const meta = (arr, id) => arr.find(x => x.id === id) || arr[0];
const wpnName = id => id === "pistol" ? "ピストル" : ((DB.wpns.find(x => x.id === id) || {}).n || id);
const round1 = n => Math.round(n * 10) / 10;
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
const safeJsonForScript = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

function coreEmoji(core) {
  if (core === "all") return "🌈";
  if (core === "blue") return "🔵";
  if (core === "yellow") return "🟡";
  return "🔴";
}
function coreLabel(core) {
  if (core === "all") return "全コア";
  if (core === "blue") return "青";
  if (core === "yellow") return "黄";
  return "赤";
}

function syncWatchUI() {
  const lv = Math.min(WATCH_MAX.lv, Math.max(0, Math.round(+st.watch.lv || 0)));
  st.watch.lv = lv;
  st.watch.chc = round1(Math.min(WATCH_MAX.chc, Math.max(0, +st.watch.chc || 0)));
  st.watch.chd = round1(Math.min(WATCH_MAX.chd, Math.max(0, +st.watch.chd || 0)));

  const lvNum = document.getElementById("w-lv");
  const bar = document.getElementById("w-meter-fill");
  const chcEl = document.getElementById("w-chc");
  const chdEl = document.getElementById("w-chd");
  const sumEl = document.getElementById("watch-sum");
  if (lvNum) lvNum.value = lv;
  if (bar) bar.style.width = `${(lv / WATCH_MAX.lv * 100).toFixed(1)}%`;
  if (chcEl) chcEl.value = st.watch.chc.toFixed(1);
  if (chdEl) chdEl.value = st.watch.chd.toFixed(1);
  if (sumEl) sumEl.textContent = `Lv.${lv} / 率${st.watch.chc.toFixed(1)}/ダメ${st.watch.chd.toFixed(1)}`;
}
function onWatchLv(v) {
  st.watch.lv = Math.min(WATCH_MAX.lv, Math.max(0, Math.round(+v || 0)));
  syncWatchUI();
  calc();
}
function stepWatchLv(d) { onWatchLv((+st.watch.lv || 0) + d); }
function setWatchLvFromPointer(e) {
  const el = e.currentTarget, rect = el.getBoundingClientRect();
  if (!rect.width) return;
  const clientX = (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX;
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  onWatchLv(Math.round((ratio * WATCH_MAX.lv) / 10) * 10);
}
function onWatch() {
  st.watch.chc = round1(Math.min(WATCH_MAX.chc, Math.max(0, +(document.getElementById("w-chc")?.value) || 0)));
  st.watch.chd = round1(Math.min(WATCH_MAX.chd, Math.max(0, +(document.getElementById("w-chd")?.value) || 0)));
  syncWatchUI();
  calc();
}
function stepW(k, d) {
  const max = k === "chc" ? WATCH_MAX.chc : WATCH_MAX.chd;
  st.watch[k] = round1(Math.min(max, Math.max(0, (+st.watch[k] || 0) + d)));
  syncWatchUI();
  calc();
}
function setW(k, v) {
  const max = k === "chc" ? WATCH_MAX.chc : WATCH_MAX.chd;
  st.watch[k] = round1(Math.min(max, Math.max(0, +v || 0)));
  syncWatchUI();
  calc();
}

function initWpn() {
  const validMainSub = new Set(DB.wpns.map(w => w.id));
  if (!validMainSub.has(st.wpn.main)) st.wpn.main = "ar";
  if (!validMainSub.has(st.wpn.sub)) st.wpn.sub = "rifle";
  st.wpn.hand = "pistol";

  ["main", "sub"].forEach(k => {
    const s = document.getElementById("wpn-" + k);
    if (s) s.innerHTML = DB.wpns.map(w => `<option value="${w.id}" ${st.wpn[k] === w.id ? "selected" : ""}>${w.n}</option>`).join("");
  });
  const h = document.getElementById("wpn-hand");
  if (h) { h.innerHTML = `<option value="pistol" selected>ピストル</option>`; h.disabled = true; }
}
function opts(slotKey, cur) {
  const g = { exotic: [], named: [], gearset: [], brand: [] };
  Object.entries(DB.items).forEach(([id, d]) => { if (!d.slots || d.slots.includes(slotKey)) g[d.t].push([id, d.n]); });
  const mk = a => a.map(([id, n]) => `<option value="${id}" ${cur === id ? "selected" : ""}>${n}</option>`).join("");
  return `<optgroup label="エキゾ">${mk(g.exotic)}</optgroup><optgroup label="ネームド">${mk(g.named)}</optgroup><optgroup label="ギアセット">${mk(g.gearset)}</optgroup><optgroup label="ブランド">${mk(g.brand)}</optgroup>`;
}
function renderSlots() {
  const box = document.getElementById("slots-box");
  if (!box) return;
  const open = new Set([...document.querySelectorAll(".acc.open")].map(e => e.id));
  box.innerHTML = "";
  DB.slots.forEach(sl => {
    const s = st.slots[sl.k] || defState().slots[sl.k];
    st.slots[sl.k] = s;
    const it = DB.items[s.item] || DB.items.aces, id = "acc-" + sl.k;
    const m1 = meta(DB.minors, s.a1), m2 = meta(DB.minors, s.a2), mm = meta(DB.mods, s.m);
    const core = it.lock
      ? `<div class="lock"><span>全コア+1</span><span>固定</span></div>`
      : `<select onchange="chg('${sl.k}','core',this.value)"><option value="red" ${s.core === "red" ? "selected" : ""}>赤</option><option value="blue" ${s.core === "blue" ? "selected" : ""}>青</option><option value="yellow" ${s.core === "yellow" ? "selected" : ""}>黄</option></select>`;
    let a = "";
    if (it.t === "exotic") {
      a = `<div class="row"><div class="lock"><span>${esc(it.tl || "固有")}</span><span>固定</span></div></div>`;
    } else {
      a += it.fix
        ? `<div class="row"><div class="lock"><span>${esc(it.fix)}</span><span>固定</span></div></div>`
        : `<div class="row"><label class="lbl">副1</label><div class="attr"><select onchange="chgAttr('${sl.k}','a1','v1',this.value)">${DB.minors.map(x => `<option value="${x.id}" ${s.a1 === x.id ? "selected" : ""}>${x.n}</option>`).join("")}</select><input type="number" step="${m1.s}" value="${s.v1}" oninput="chgVal('${sl.k}','v1',+this.value||0)"><button class="sm" onclick="chg('${sl.k}','v1',${m1.max})">MAX</button></div></div>`;
      if (it.t !== "gearset") {
        a += `<div class="row"><label class="lbl">副2</label><div class="attr"><select onchange="chgAttr('${sl.k}','a2','v2',this.value)">${DB.minors.map(x => `<option value="${x.id}" ${s.a2 === x.id ? "selected" : ""}>${x.n}</option>`).join("")}</select><input type="number" step="${m2.s}" value="${s.v2}" oninput="chgVal('${sl.k}','v2',+this.value||0)"><button class="sm" onclick="chg('${sl.k}','v2',${m2.max})">MAX</button></div></div>`;
      }
    }
    const mod = sl.m
      ? `<div class="row"><label class="lbl">モッド</label><div class="attr"><select onchange="chgMod('${sl.k}',this.value)">${DB.mods.map(x => `<option value="${x.id}" ${s.m === x.id ? "selected" : ""}>${x.n}</option>`).join("")}</select><input type="number" step="${mm.s}" value="${s.vm}" ${s.m === "none" ? "disabled" : ""} oninput="chgVal('${sl.k}','vm',+this.value||0)"><button class="sm" ${s.m === "none" ? "disabled" : ""} onclick="chg('${sl.k}','vm',${mm.max})">MAX</button></div></div>`
      : "";
    let tal = "";
    if ((sl.k === "chest" || sl.k === "backpack") && it.t !== "exotic") {
      if (it.t === "gearset") {
        tal = `<div class="row"><div class="lock"><span>${esc(sl.k === "chest" ? it.ct : it.bt)}</span><span>固有</span></div></div>`;
      } else {
        const arr = sl.k === "chest" ? DB.cTal : DB.bTal;
        tal = `<div class="row"><label class="lbl">タレント</label><select onchange="chg('${sl.k}','tl',this.value)">${arr.map(t => `<option value="${t}" ${s.tl === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>`;
      }
    }
    const coreBadge = `<span class="core-badge ${s.core === "all" ? "all" : s.core}">${coreEmoji(s.core)}</span>`;
    box.insertAdjacentHTML("beforeend", `<div class="acc ${open.has(id) ? "open" : ""}" id="${id}"><div class="acc-h" onclick="toggleAcc('${id}')"><div class="acc-l"><span class="kanji">${sl.j}</span>${coreBadge}<span class="sum">${esc(it.n)}</span></div><span>▼</span></div><div class="acc-b"><div class="row"><label class="lbl">${sl.n}</label><select onchange="chgItem('${sl.k}',this.value)">${opts(sl.k, s.item)}</select></div><div class="row"><label class="lbl">コア</label>${core}</div>${a}${mod}${tal}</div></div>`);
  });
}
function chgItem(k, v) {
  const it = DB.items[v], s = st.slots[k];
  s.item = v;
  s.core = it.c || "red";
  s.tl = it.t === "gearset" ? (k === "chest" ? it.ct : it.bt) : (it.t === "exotic" ? it.tl || "" : s.tl);
  renderSlots();
  calc();
}
function chg(k, p, v) { st.slots[k][p] = v; renderSlots(); calc(); }
function chgVal(k, p, v) { st.slots[k][p] = v; calc(); }
function chgAttr(k, a, v, id) { const m = meta(DB.minors, id); st.slots[k][a] = id; st.slots[k][v] = m.max; renderSlots(); calc(); }
function chgMod(k, id) { const m = meta(DB.mods, id); st.slots[k].m = id; st.slots[k].vm = m.max; renderSlots(); calc(); }
function onWpn() {
  const valid = new Set(DB.wpns.map(w => w.id));
  let m = wpn("main"), s = wpn("sub");
  if (!valid.has(m)) m = "ar";
  if (!valid.has(s)) s = "rifle";
  st.wpn = { main: m, sub: s, hand: "pistol" };
  const sum = document.getElementById("wpn-sum");
  if (sum) sum.textContent = `${wpnName(m)} / ${wpnName(s)} / ピストル`;
  calc();
}
const wpn = k => document.getElementById("wpn-" + k)?.value || "ar";

function talDesc(slotKey, it, name) {
  if (it && it.td) return it.td;
  if (it && it.t === "gearset" && DB.gsTalDesc && DB.gsTalDesc[name]) return DB.gsTalDesc[name];
  if (slotKey === "chest") return (DB.cTalDesc && DB.cTalDesc[name]) || "";
  if (slotKey === "backpack") return (DB.bTalDesc && DB.bTalDesc[name]) || "";
  return "";
}
function compute(state) {
  const src = state && state.slots ? state : defState();
  const wChc = Math.min(WATCH_MAX.chc, Math.max(0, +((src.watch && src.watch.chc) ?? 0) || 0));
  const wChd = Math.min(WATCH_MAX.chd, Math.max(0, +((src.watch && src.watch.chd) ?? 0) || 0));
  const c = { red: 0, blue: 0, yellow: 0 }, stat = { wpn_dmg: 0, chc: wChc, chd: wChd, hsd: 0, wh: 0, dta: 0, pfe: 0, haz_pro: 0, skill_dmg: 0, skill_haste: 0 };
  const cnt = {}, tals = [];
  let ninja = 0;
  DB.slots.forEach(sl => {
    const s = src.slots[sl.k], it = s && DB.items[s.item];
    if (!it) return;
    if (s.item === "exo_ninja") ninja = 1;
    if (s.core === "all") { c.red++; c.blue++; c.yellow++; } else c[s.core] = (c[s.core] || 0) + 1;
    if (s.core === "red" || s.core === "all") stat.wpn_dmg += 15;
    const ref = it.t === "named" ? it.ref : (it.t !== "exotic" ? s.item : null);
    if (ref) cnt[ref] = (cnt[ref] || 0) + 1;
    if (it.st) Object.entries(it.st).forEach(([k, v]) => stat[k] = (stat[k] || 0) + v);
    if (it.t !== "exotic") {
      if (!it.fix) stat[s.a1] = (stat[s.a1] || 0) + (+s.v1 || 0);
      if (it.t !== "gearset") stat[s.a2] = (stat[s.a2] || 0) + (+s.v2 || 0);
    }
    if (sl.m && s.m !== "none") stat[s.m] = (stat[s.m] || 0) + (+s.vm || 0);
    if (it.tl) tals.push({ slot: sl.n, name: `${it.n}: ${it.tl}`, desc: talDesc(sl.k, it, it.tl) });
    else if (sl.k === "chest" && it.t === "gearset" && it.ct) tals.push({ slot: sl.n, name: it.ct, desc: talDesc(sl.k, it, it.ct) });
    else if (sl.k === "backpack" && it.t === "gearset" && it.bt) tals.push({ slot: sl.n, name: it.bt, desc: talDesc(sl.k, it, it.bt) });
    else if ((sl.k === "chest" || sl.k === "backpack") && s.tl && s.tl !== "なし") tals.push({ slot: sl.n, name: s.tl, desc: talDesc(sl.k, it, s.tl) });
  });
  const sets = [];
  Object.entries(cnt).forEach(([id, n]) => {
    const it = DB.items[id];
    if (!it || !it.b) return;
    const effN = n + (ninja ? 1 : 0);
    const bs = it.b.map(([p, tx, o, wm]) => {
      const act = effN >= p;
      if (act && o) Object.entries(o).forEach(([k, v]) => k === "bonus_yellow" ? c.yellow += v : stat[k] = (stat[k] || 0) + v);
      return { p, tx, act, wm };
    });
    sets.push({ it, n, effN, bs });
  });
  return { c, stat, sets, ninja, tals };
}
function highlightWpnText(tx, wm) {
  if (!tx || !wm || !wm.length) return esc(tx);
  const defs = [
    { id: "mmr", re: /MMR/g },
    { id: "rifle", re: /ライフル/g },
    { id: "ar", re: /\bAR\b/g },
    { id: "lmg", re: /\bLMG\b/g },
    { id: "shotgun", re: /ショットガン/g },
    { id: "smg", re: /\bSMG\b/g },
    { id: "pistol", re: /ピストル/g }
  ];
  const tokens = [];
  let out = String(tx);
  defs.forEach(({ id, re }) => {
    if (!wm.includes(id)) return;
    const isMain = st.wpn.main === id, isSub = st.wpn.sub === id, isHand = id === "pistol";
    const cls = (isMain && isSub) ? "hl-ms" : isMain ? "hl-m" : isSub ? "hl-s" : isHand ? "hl-h" : "";
    if (!cls) return;
    out = out.replace(re, match => {
      const idx = tokens.length;
      tokens.push(`<mark class="hl ${cls}">${esc(match)}</mark>`);
      return `\x00${idx}\x00`;
    });
  });
  return esc(out).replace(/\x00(\d+)\x00/g, (_, i) => tokens[+i]);
}
function calc() {
  const r = compute(st);
  const el = id => document.getElementById(id);
  if (el("c-red")) el("c-red").textContent = r.c.red;
  if (el("c-blue")) el("c-blue").textContent = r.c.blue;
  if (el("c-yellow")) el("c-yellow").textContent = Math.min(6, r.c.yellow);
  const warn = r.stat.chc > 60 ? ` <span class="warn">(+${(r.stat.chc - 60).toFixed(1)}%)</span>` : "";
  const rows = [
    ["武器ダメ", `+${r.stat.wpn_dmg.toFixed(1)}%`],
    ["クリ率", `${Math.min(60, r.stat.chc).toFixed(1)}%${warn}`],
    ["クリダメ", `+${r.stat.chd.toFixed(1)}%`],
    ["ヘッドショットダメ", `+${r.stat.hsd.toFixed(1)}%`],
    ["武器ハンドリング", `+${r.stat.wh.toFixed(1)}%`],
    ["アーマーダメ", `+${r.stat.dta.toFixed(1)}%`],
    ["アーマー目安", (726000 + r.c.blue * 170000).toLocaleString()],
    ["エリート防御", `+${r.stat.pfe.toFixed(1)}%`],
    ["スキルヘイスト", `+${r.stat.skill_haste.toFixed(1)}%`]
  ];
  if (el("stats-box")) el("stats-box").innerHTML = rows.map(([l, v]) => `<div class="srow"><span>${l}</span><b>${v}</b></div>`).join("");
  if (el("sets-box")) el("sets-box").innerHTML = r.sets.map(x => `<div class="scard"><div class="scard-h"><span style="color:${x.it.t === "gearset" ? "var(--gs)" : "var(--y)"}">${esc(x.it.n)}</span><span>${r.ninja ? `${x.effN}部位(${x.n}+1)` : `${x.n}部位`}</span></div>${x.bs.map(b => `<div class="bonus ${b.act ? "" : "off"}"><span class="b-ico">${b.act ? "✅" : "⬜"}</span><span class="b-txt">${b.p}セット: ${highlightWpnText(b.tx, b.wm)}</span></div>`).join("")}</div>`).join("");
  if (el("talents-box")) el("talents-box").innerHTML = r.tals.map(t => `<div class="tcard"><div class="t-head">[${esc(t.slot)}] ${esc(t.name)}</div>${t.desc ? `<div class="t-desc">${esc(t.desc)}</div>` : `<div class="t-desc">効果説明なし</div>`}</div>`).join("") || `<div style="color:var(--sub)">なし</div>`;
}
function saveBuild() {
  const i = document.getElementById("build-name");
  if (!i) return;
  const n = i.value.trim() || `ビルド${saved.length + 1}`;
  saved.push({ id: Date.now(), n, st: JSON.parse(JSON.stringify(st)), on: 1 });
  localStorage.setItem(KEY, JSON.stringify(saved));
  i.value = "";
  renderSaved();
  toast("保存しました");
}
function loadB(id) {
  const b = saved.find(x => x.id === id);
  if (!b) return;
  st = JSON.parse(JSON.stringify(b.st));
  sync();
  toast("読込完了");
}
function delB(id) {
  saved = saved.filter(x => x.id !== id);
  localStorage.setItem(KEY, JSON.stringify(saved));
  renderSaved();
}
function togB(id) {
  const b = saved.find(x => x.id === id);
  if (b) b.on ^= 1;
  localStorage.setItem(KEY, JSON.stringify(saved));
  renderCmp();
}
function renderSaved() {
  const cnt = document.getElementById("saved-cnt"), list = document.getElementById("saved-list");
  if (cnt) cnt.textContent = `${saved.length}件`;
  if (list) list.innerHTML = saved.map(b => `<div class="sitem"><label><input type="checkbox" ${b.on ? "checked" : ""} onchange="togB(${b.id})"> ${esc(b.n)}</label><div style="display:flex;gap:4px"><button class="sm" onclick="loadB(${b.id})">読込</button><button class="sm" onclick="delB(${b.id})">削除</button></div></div>`).join("");
  renderCmp();
}
function renderCmp() {
  const t = saved.filter(b => b.on), box = document.getElementById("compare-box");
  if (!box) return;
  if (!t.length) { box.innerHTML = `<div style="color:var(--sub);font-size:.78rem">比較するビルドにチェックを入れてね</div>`; return; }
  box.innerHTML = `<div class="cmp-bar"><span>選択中: ${t.length}件</span><button class="pri sm" onclick="openCompareTab()">別タブで比較</button></div>`;
}
function diagnoseBuild(r) {
  const yCap = Math.min(6, r.c.yellow);
  const role = r.c.red >= 4 ? "火力特化" : r.c.blue >= 4 ? "耐久寄り" : yCap >= 4 ? "スキル寄り" : "ハイブリッド";
  const tips = [];
  if (r.stat.chc > 60) tips.push(`クリ率キャップ超過 (+${(r.stat.chc - 60).toFixed(1)}%) → クリダメ/ハンドリングへ回すと効率UP`);
  const inactiveSets = r.sets.filter(x => x.bs.every(bs => !bs.act)).map(x => x.it.n);
  if (inactiveSets.length) tips.push(`未発動セットあり: ${inactiveSets.join("、")}`);
  const gs4 = r.sets.filter(x => x.it.t === "gearset" && x.effN >= 4).map(x => x.it.n);
  if (gs4.length) tips.push(`4セット発動中（${gs4.join("、")}）`);
  if (!tips.length) tips.push("大きな無駄なし。武器やタレントの噛み合いで微調整向き");
  return { role, tips };
}
function buildAiPromptText(targets) {
  const blocks = targets.map((b, idx) => {
    const r = compute(b.st), yCap = Math.min(6, r.c.yellow), chcCap = Math.min(60, r.stat.chc);
    const armor = (726000 + r.c.blue * 170000).toLocaleString();
    const wpnTxt = `${wpnName(b.st.wpn?.main || "ar")} / ${wpnName(b.st.wpn?.sub || "rifle")} / ピストル`;
    const slotLines = DB.slots.map(sl => {
      const s = b.st.slots?.[sl.k] || {};
      const it = DB.items[s.item] || DB.items.aces;
      return `  - ${sl.n}: ${it.n} (${coreLabel(s.core)}コア)`;
    }).join("\n");
    const setsTxt = r.sets.map(x => {
      const acts = x.bs.filter(bs => bs.act).map(bs => `${bs.p}セット`).join(",");
      return `  - ${x.it.n}: ${r.ninja ? `${x.effN}部位(${x.n}+1)` : `${x.n}部位`} [${acts || "発動なし"}]`;
    }).join("\n");
    return `[ビルド${idx + 1}: ${b.n}]\n武器: ${wpnTxt}\nコア: 赤${r.c.red} / 青${r.c.blue} / 黄${yCap} (アーマー目安 ${armor})\nステータス: 武器ダメ+${r.stat.wpn_dmg.toFixed(1)}%, クリ率${chcCap.toFixed(1)}% (生値${r.stat.chc.toFixed(1)}%), クリダメ+${r.stat.chd.toFixed(1)}%, HSD+${r.stat.hsd.toFixed(1)}%, WH+${r.stat.wh.toFixed(1)}%, エリート防御+${r.stat.pfe.toFixed(1)}%, スキルヘイスト+${r.stat.skill_haste.toFixed(1)}%\nセット:\n${setsTxt || "  - なし"}\n装備:\n${slotLines}`;
  });
  return `ディビジョン2のビルド比較・AI診断をお願いします。以下の${targets.length}ビルドについて、強み・弱み・ステータス溢れ・改善案を簡潔に教えてください。\n\n${blocks.join("\n\n")}`;
}
function slotSummaryHtml(state, sl) {
  const s = state.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces, lines = [];
  if (it.t === "exotic") { if (it.tl) lines.push(`固有: ${it.tl}`); }
  else if (it.fix) { lines.push(`固定: ${it.fix}`); }
  else {
    lines.push(`副1: ${meta(DB.minors, s.a1).n} ${s.v1}%`);
    if (it.t !== "gearset") lines.push(`副2: ${meta(DB.minors, s.a2).n} ${s.v2}%`);
  }
  if (sl.m && s.m && s.m !== "none") lines.push(`モッド: ${meta(DB.mods, s.m).n} ${s.vm}%`);
  if ((sl.k === "chest" || sl.k === "backpack") && it.t !== "exotic") {
    const tl = it.t === "gearset" ? (sl.k === "chest" ? it.ct : it.bt) : s.tl;
    if (tl && tl !== "なし") lines.push(`タレント: ${tl}`);
  }
  return `<div class="slot-box"><div class="slot-h"><span class="kanji">${sl.j}</span> ${coreEmoji(s.core)} <b>${esc(it.n)}</b> <span class="muted">(${coreLabel(s.core)})</span></div><div class="slot-lines">${lines.map(x => `<div>${esc(x)}</div>`).join("")}</div></div>`;
}
function openCompareTab() {
  const targets = saved.filter(b => b.on);
  if (!targets.length) { toast("比較するビルドにチェックを入れてね"); return; }
  const win = window.open("", "_blank");
  if (!win) { toast("ポップアップを許可してね"); return; }
  const items = targets.map(b => { const r = compute(b.st); return { b, r, d: diagnoseBuild(r) }; });
  const diffLines = items.length >= 2 ? [
    `クリダメ最大: <b>${esc(items.reduce((a, c) => c.r.stat.chd > a.r.stat.chd ? c : a).b.n)}</b> (+${items.reduce((a, c) => c.r.stat.chd > a.r.stat.chd ? c : a).r.stat.chd.toFixed(1)}%)`,
    `耐久(青コア)最大: <b>${esc(items.reduce((a, c) => c.r.c.blue > a.r.c.blue ? c : a).b.n)}</b> (${items.reduce((a, c) => c.r.c.blue > a.r.c.blue ? c : a).r.c.blue}青)`,
    `エリート防御最大: <b>${esc(items.reduce((a, c) => c.r.stat.pfe > a.r.stat.pfe ? c : a).b.n)}</b> (+${items.reduce((a, c) => c.r.stat.pfe > a.r.stat.pfe ? c : a).r.stat.pfe.toFixed(1)}%)`
  ] : [];
  const summaryHtml = `<section class="diag-panel"><div class="diag-top"><h2>AI診断（ルールベース概要）</h2><button id="copy-ai-btn" type="button">AI診断用プロンプトをコピー</button></div>${diffLines.length ? `<div class="diff-row">${diffLines.map(x => `<span>${x}</span>`).join("")}</div>` : ""}<div class="diag-grid">${items.map(({ b, d }) => `<div class="diag-card"><div class="diag-h"><b>${esc(b.n)}</b><span class="tag">${esc(d.role)}</span></div><ul>${d.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div></section>`;
  const cols = items.map(({ b, r }) => {
    const yCap = Math.min(6, r.c.yellow), chcCap = Math.min(60, r.stat.chc), armor = (726000 + r.c.blue * 170000).toLocaleString();
    const wpnTxt = `${wpnName(b.st.wpn?.main || "ar")} / ${wpnName(b.st.wpn?.sub || "rifle")} / ピストル`;
    const statRows = [
      ["コア", `${r.c.red}赤 / ${r.c.blue}青 / ${yCap}黄`],
      ["アーマー目安", armor],
      ["武器ダメ", `+${r.stat.wpn_dmg.toFixed(1)}%`],
      ["クリ率", `${chcCap.toFixed(1)}%`],
      ["クリダメ", `+${r.stat.chd.toFixed(1)}%`],
      ["ヘッドショット", `+${r.stat.hsd.toFixed(1)}%`],
      ["武器ハンドリング", `+${r.stat.wh.toFixed(1)}%`],
      ["アーマーダメ", `+${r.stat.dta.toFixed(1)}%`],
      ["エリート防御", `+${r.stat.pfe.toFixed(1)}%`],
      ["スキルヘイスト", `+${r.stat.skill_haste.toFixed(1)}%`]
    ];
    const setsHtml = r.sets.map(x => {
      const actBs = x.bs.filter(bs => bs.act).map(bs => `<li>${bs.p}セット: ${esc(bs.tx)}</li>`).join("");
      return `<div class="set-box"><div class="set-h"><b>${esc(x.it.n)}</b><span>${r.ninja ? `${x.effN}部位(${x.n}+1)` : `${x.n}部位`}</span></div>${actBs ? `<ul>${actBs}</ul>` : `<div class="muted">発動なし</div>`}</div>`;
    }).join("") || `<div class="muted">セット効果なし</div>`;
    return `<section class="col"><h2>${esc(b.n)}</h2><div class="meta">武器: ${esc(wpnTxt)}</div><h3>ステータス</h3><table class="stbl">${statRows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table><h3>セット効果</h3>${setsHtml}<h3>装備（6部位）</h3>${DB.slots.map(sl => slotSummaryHtml(b.st, sl)).join("")}</section>`;
  }).join("");
  const promptJson = safeJsonForScript(buildAiPromptText(targets));
  const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ビルド比較 (${targets.length}件)</title><style>:root{--bg:#0e1116;--panel:#161b22;--card:#1f2630;--bd:#30363d;--tx:#e6edf3;--sub:#8b949e;--ac:#ff6b00}*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);color:var(--tx);font-family:sans-serif;font-size:13px;padding:12px}header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap}h1{font-size:1rem;color:var(--ac)}.hint{color:var(--sub);font-size:.78rem}.diag-panel{background:var(--panel);border:1px solid var(--bd);border-left:4px solid var(--ac);border-radius:6px;padding:10px;margin-bottom:12px}.diag-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}.diag-top h2{font-size:.92rem;color:var(--ac)}.diag-top button{cursor:pointer;border:1px solid var(--ac);background:var(--ac);color:#fff;padding:5px 10px;border-radius:5px;font-weight:700;font-size:.78rem}.diff-row{display:flex;gap:10px;flex-wrap:wrap;font-size:.78rem;color:var(--sub);margin-bottom:8px}.diag-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px}.diag-card{background:var(--card);border:1px solid var(--bd);border-radius:5px;padding:8px}.diag-h{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;font-size:.82rem}.tag{font-size:.7rem;background:var(--panel);border:1px solid var(--bd);padding:1px 6px;border-radius:999px;color:var(--ac)}.diag-card ul{padding-left:16px;font-size:.75rem;line-height:1.45;color:var(--sub)}.scroll{display:flex;gap:12px;overflow-x:auto;padding-bottom:14px;align-items:flex-start;-webkit-overflow-scrolling:touch}.col{flex:0 0 290px;min-width:290px;background:var(--panel);border:1px solid var(--bd);border-top:3px solid var(--ac);border-radius:6px;padding:10px}.col h2{font-size:.98rem;margin-bottom:4px}.meta{color:var(--sub);font-size:.76rem;margin-bottom:10px}.col h3{font-size:.82rem;color:var(--ac);border-bottom:1px solid var(--bd);padding-bottom:4px;margin:10px 0 6px}.stbl{width:100%;border-collapse:collapse;font-size:.78rem}.stbl th,.stbl td{border:1px solid var(--bd);padding:4px 6px;text-align:left}.stbl th{color:var(--sub);background:var(--card);width:46%}.set-box{background:var(--card);border:1px solid var(--bd);border-radius:5px;padding:7px;margin-bottom:6px}.set-h{display:flex;justify-content:space-between;gap:6px;font-size:.8rem;margin-bottom:4px}.set-box ul{padding-left:16px;font-size:.75rem;line-height:1.45}.slot-box{background:var(--card);border:1px solid var(--bd);border-radius:5px;padding:7px;margin-bottom:6px}.slot-h{display:flex;align-items:center;gap:5px;font-size:.78rem;margin-bottom:3px;flex-wrap:wrap}.kanji{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;background:var(--bg);border:1px solid var(--bd);border-radius:3px;font-size:.72rem;font-weight:700}.slot-lines{font-size:.73rem;color:var(--sub);line-height:1.4;padding-left:23px}.muted{color:var(--sub);font-size:.75rem}</style></head><body><header><h1>ビルド比較（${targets.length}件）</h1><div class="hint">左右にスワイプ／スクロールして比較</div></header>${summaryHtml}<div class="scroll">${cols}</div><script>(function(){const promptText=${promptJson};const btn=document.getElementById("copy-ai-btn");btn&&btn.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(promptText);const prev=btn.textContent;btn.textContent="コピー完了";setTimeout(()=>btn.textContent=prev,1500);}catch{alert("コピーできなかったため、手動で選択してください。");}});})();</script></body></html>`;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
function copyShareUrl() {
  const u = `${location.origin}${location.pathname}#b=${btoa(unescape(encodeURIComponent(JSON.stringify(st))))}`;
  navigator.clipboard?.writeText(u).then(() => toast("URLコピー完了"));
}
function resetAll() {
  if (location.hash.startsWith("#b=")) history.replaceState(null, "", location.pathname + location.search);
  st = defState();
  sync();
  toast("初期化しました");
}
function sync() {
  if (!st.watch || typeof st.watch.lv !== "number") st.watch = defState().watch;
  initWpn();
  syncWatchUI();
  onWpn();
  renderSlots();
  calc();
}
try {
  if (location.hash.startsWith("#b=")) {
    const p = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3)))));
    if (p && p.slots) st = p;
  }
} catch {}
try {
  saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  if (!Array.isArray(saved)) saved = [];
} catch { saved = []; }
try { renderSaved(); } catch {}
try { sync(); } catch (e) { console.error(e); }
