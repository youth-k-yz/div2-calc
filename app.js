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
const safeJsonForScript = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
const coreEmoji = c => c === "all" ? "🌈" : c === "blue" ? "🔵" : c === "yellow" ? "🟡" : "🔴";
const coreLabel = c => c === "all" ? "全コア" : c === "blue" ? "青" : c === "yellow" ? "黄" : "赤";
function syncWatchUI() {
  const lv = Math.min(WATCH_MAX.lv, Math.max(0, Math.round(+st.watch.lv || 0)));
  st.watch.lv = lv;
  st.watch.chc = round1(Math.min(WATCH_MAX.chc, Math.max(0, +st.watch.chc || 0)));
  st.watch.chd = round1(Math.min(WATCH_MAX.chd, Math.max(0, +st.watch.chd || 0)));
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
function diagnoseBuild(r) {
  const yCap = Math.min(6, r.c.yellow);
  const role = r.c.red >= 4 ? "火力特化" : r.c.blue >= 4 ? "耐久寄り" : yCap >= 4 ? "スキル寄り" : "ハイブリッド";
  const tips = [];
  if (r.stat.chc > 60) tips.push(`クリ率キャップ超過 (+${(r.stat.chc - 60).toFixed(1)}%) → クリダメ/ハンドリングへ回すと効率UP`);
  const off = r.sets.filter(x => x.bs.every(bs => !bs.act)).map(x => x.it.n); if (off.length) tips.push(`未発動セットあり: ${off.join("、")}`);
  const gs4 = r.sets.filter(x => x.it.t === "gearset" && x.effN >= 4).map(x => x.it.n); if (gs4.length) tips.push(`4セット発動中（${gs4.join("、")}）`);
  if (!tips.length) tips.push("大きな無駄なし。武器やタレントの噛み合いで微調整向き");
  return { role, tips };
}
function buildAiPromptText(targets) {
  const blocks = targets.map((b, idx) => {
    const r = compute(b.st), yCap = Math.min(6, r.c.yellow), chcCap = Math.min(60, r.stat.chc), armor = (726000 + r.c.blue * 170000).toLocaleString();
    const wpnTxt = `${wpnName(b.st.wpn?.main || "ar")} / ${wpnName(b.st.wpn?.sub || "rifle")} / ピストル`;
    const slotLines = DB.slots.map(sl => { const s = b.st.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces; return `  - ${sl.n}: ${it.n} (${coreLabel(s.core)}コア)`; }).join("\n");
    const setsTxt = r.sets.map(x => { const acts = x.bs.filter(bs => bs.act).map(bs => `${bs.p}セット`).join(","); return `  - ${x.it.n}: ${r.ninja ? `${x.effN}部位(${x.n}+1)` : `${x.n}部位`} [${acts || "発動なし"}]`; }).join("\n");
    return `[ビルド${idx + 1}: ${b.n}]\n武器: ${wpnTxt}\nコア: 赤${r.c.red} / 青${r.c.blue} / 黄${yCap} (盾 ${armor})\nステ: 武器+${r.stat.wpn_dmg.toFixed(1)}%, ${wpnName(r.mainId)}+${r.activeWpnTypeDmg.toFixed(1)}%, 率${chcCap.toFixed(1)}%, ダメ+${r.stat.chd.toFixed(1)}%, HSD+${r.stat.hsd.toFixed(1)}%, WH+${r.stat.wh.toFixed(1)}%, PFE+${r.stat.pfe.toFixed(1)}%, ヘイスト+${r.stat.skill_haste.toFixed(1)}%\nセット:\n${setsTxt || "  - なし"}\n装備:\n${slotLines}`;
  });
  return `ディビジョン2のビルド比較・AI診断をお願いします。\n\n${blocks.join("\n\n")}`;
}
function slotSummaryHtml(state, sl) {
  const s = state.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces, lines = [];
  if (it.t === "exotic") { if (it.tl) lines.push(`固有: ${it.tl}`); }
  else if (it.fix) lines.push(`固定: ${it.fix}`);
  else { lines.push(`副1: ${meta(DB.minors, s.a1).n} ${s.v1}%`); if (it.t !== "gearset") lines.push(`副2: ${meta(DB.minors, s.a2).n} ${s.v2}%`); }
  if (sl.m && s.m && s.m !== "none") lines.push(`モッド: ${meta(DB.mods, s.m).n} ${s.vm}%`);
  if ((sl.k === "chest" || sl.k === "backpack") && it.t !== "exotic") {
    const tl = it.t === "gearset" ? (sl.k === "chest" ? it.ct : it.bt) : s.tl;
    if (tl && tl !== "なし") lines.push(`タレント: ${tl}`);
  }
  return `<div class="slot-box"><div class="slot-h"><span class="kanji">${sl.j}</span> ${coreEmoji(s.core)} <b>${esc(it.n)}</b> <span class="muted">(${coreLabel(s.core)})</span></div><div class="slot-lines">${lines.map(x => `<div>${esc(x)}</div>`).join("")}</div></div>`;
}
function copyShareUrl() { const u = `${location.origin}${location.pathname}#b=${btoa(unescape(encodeURIComponent(JSON.stringify(st))))}`; navigator.clipboard?.writeText(u).then(() => toast("URLコピー完了")); }
function resetAll() { if (location.hash.startsWith("#b=")) history.replaceState(null, "", location.pathname + location.search); st = defState(); sync(); toast("初期化しました"); }
function sync() { if (!st.watch || typeof st.watch.lv !== "number") st.watch = defState().watch; initWpn(); syncWatchUI(); onWpn(); renderSlots(); calc(); }
try { if (location.hash.startsWith("#b=")) { const p = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3))))); if (p && p.slots) st = p; } } catch {}
try { saved = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(saved)) saved = []; } catch { saved = []; }
window.saved = saved;
try { renderSaved(); } catch {}
try { sync(); } catch (e) { console.error(e); }
