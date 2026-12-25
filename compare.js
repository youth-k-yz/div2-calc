(function () {
  const KEY = "div2_slim_v1";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  const safeJson = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");

  function getSavedList() {
    if (Array.isArray(window.saved) && window.saved.length) return window.saved;
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function diagnose(r) {
    const yCap = Math.min(6, r.c.yellow);
    const role = r.c.red >= 4 ? "火力特化" : r.c.blue >= 4 ? "耐久寄り" : yCap >= 4 ? "スキル寄り" : "ハイブリッド";
    const tips = [];
    if (r.stat.chc > 60) tips.push(`クリ率超過 (+${(r.stat.chc - 60).toFixed(1)}%) → クリダメ/ハンドリングへ`);
    const offSets = r.sets.filter(x => x.bs.every(b => !b.act)).map(x => x.it.n);
    if (offSets.length) tips.push(`未発動セット: ${offSets.join("、")}`);
    const gs4 = r.sets.filter(x => x.it.t === "gearset" && x.effN >= 4).map(x => x.it.n);
    if (gs4.length) tips.push(`4セット発動中: ${gs4.join("、")}`);
    if (!tips.length) tips.push("大きな無駄なし");
    return { role, tips };
  }

  function makePrompt(targets) {
    return targets.map((b, i) => {
      const r = compute(b.st);
      const yCap = Math.min(6, r.c.yellow);
      const chcCap = Math.min(60, r.stat.chc);
      const armor = (726000 + r.c.blue * 170000).toLocaleString();
      const slots = DB.slots.map(sl => {
        const s = b.st.slots?.[sl.k] || {};
        const it = DB.items[s.item] || DB.items.aces;
        return `  - ${sl.n}: ${it.n} (${coreLabel(s.core)})`;
      }).join("\n");
      return `[${i + 1}. ${b.n}] 赤${r.c.red}/青${r.c.blue}/黄${yCap} 率${chcCap.toFixed(1)}% ダメ+${r.stat.chd.toFixed(1)}% 盾${armor}\n${slots}`;
    }).join("\n\n");
  }

  function slotCard(state, sl) {
    const s = state.slots?.[sl.k] || {};
    const it = DB.items[s.item] || DB.items.aces;
    return `<div class="slot"><div class="sh"><span class="k">${sl.j}</span>${coreEmoji(s.core)}<b>${esc(it.n)}</b><span class="m">(${coreLabel(s.core)})</span></div></div>`;
  }

  window.openCompareTab = function () {
    const targets = getSavedList().filter(b => b.on);
    if (!targets.length) { toast("チェックを入れてね"); return; }
    const win = window.open("", "_blank");
    if (!win) { toast("ポップアップを許可してね"); return; }

    const list = targets.map(b => { const r = compute(b.st); return { b, r, d: diagnose(r) }; });
    const diagCards = list.map(({ b, d }) =>
      `<div class="dc"><div class="dh"><b>${esc(b.n)}</b><span>${esc(d.role)}</span></div><ul>${d.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`
    ).join("");

    const cols = list.map(({ b, r }) => {
      const yCap = Math.min(6, r.c.yellow);
      const chcCap = Math.min(60, r.stat.chc);
      const armor = (726000 + r.c.blue * 170000).toLocaleString();
      const rows = [
        ["コア", `${r.c.red}/${r.c.blue}/${yCap}`],
        ["アーマー", armor],
        ["武器ダメ", `+${r.stat.wpn_dmg.toFixed(1)}%`],
        ["クリ率", `${chcCap.toFixed(1)}%`],
        ["クリダメ", `+${r.stat.chd.toFixed(1)}%`],
        ["HSD", `+${r.stat.hsd.toFixed(1)}%`],
        ["ハンドリング", `+${r.stat.wh.toFixed(1)}%`],
        ["エリート防", `+${r.stat.pfe.toFixed(1)}%`]
      ];
      const sets = r.sets.map(x => {
        const acts = x.bs.filter(bs => bs.act).map(bs => `${bs.p}セット`).join(", ");
        return `<div class="set"><b>${esc(x.it.n)}</b> (${r.ninja ? `${x.effN}部位` : `${x.n}部位`})<div class="m">${esc(acts || "発動なし")}</div></div>`;
      }).join("");
      return `<section class="col"><h2>${esc(b.n)}</h2><table>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table><h3>セット</h3>${sets || '<div class="m">なし</div>'}<h3>装備</h3>${DB.slots.map(sl => slotCard(b.st, sl)).join("")}</section>`;
    }).join("");

    const promptText = safeJson("ディビジョン2のビルド比較・AI診断をお願いします。\n\n" + makePrompt(targets));
    const doc = [
      "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>比較</title><style>",
      "body{background:#0e1116;color:#e6edf3;font-family:sans-serif;font-size:13px;padding:12px;margin:0}",
      ".top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}",
      "button{background:#ff6b00;color:#fff;border:0;border-radius:5px;padding:6px 10px;font-weight:700;cursor:pointer}",
      ".dg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:12px}",
      ".dc,.col,.set,.slot{background:#161b22;border:1px solid #30363d;border-radius:6px;padding:8px}",
      ".dh{display:flex;justify-content:space-between;margin-bottom:4px;font-size:.82rem}.dc ul{margin:0;padding-left:16px;font-size:.75rem;color:#8b949e}",
      ".scroll{display:flex;gap:10px;overflow-x:auto;align-items:flex-start}.col{flex:0 0 260px;border-top:3px solid #ff6b00}",
      "h2{font-size:.95rem;margin:0 0 6px}h3{font-size:.8rem;color:#ff6b00;margin:8px 0 4px}",
      "table{width:100%;border-collapse:collapse;font-size:.76rem}th,td{border:1px solid #30363d;padding:3px 5px;text-align:left}th{color:#8b949e;width:45%}",
      ".set,.slot{background:#1f2630;margin-bottom:5px}.sh{display:flex;gap:5px;align-items:center;font-size:.78rem}",
      ".k{display:inline-flex;width:18px;height:18px;align-items:center;justify-content:center;background:#0e1116;border:1px solid #30363d;border-radius:3px;font-size:.7rem}.m{color:#8b949e;font-size:.72rem}",
      "</style></head><body>",
      `<div class='top'><b>比較 (${targets.length}件)</b><button id='cp' type='button'>AI診断用コピー</button></div>`,
      `<div class='dg'>${diagCards}</div>`,
      `<div class='scroll'>${cols}</div>`,
      `<script>const t=${promptText};document.getElementById('cp').onclick=async()=>{try{await navigator.clipboard.writeText(t);alert('コピーしました');}catch{alert('手動コピーしてください');}};<\/script>`,
      "</body></html>"
    ].join("");

    win.document.open();
    win.document.write(doc);
    win.document.close();
  };
})();
