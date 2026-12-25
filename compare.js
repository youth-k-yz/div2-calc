(function () {
  const KEY = "div2_slim_v1";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  const safeJson = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");

  function loadSaved() {
    try {
      const arr = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  function getCheckedTargets() {
    const list = (Array.isArray(window.saved) && window.saved.length) ? window.saved : loadSaved();
    const boxes = [...document.querySelectorAll("#saved-list input[type='checkbox']")];
    if (boxes.length && boxes.length === list.length) {
      return list.filter((_, i) => boxes[i].checked);
    }
    return list.filter(b => b && b.on);
  }

  function diagnose(r) {
    const yCap = Math.min(6, r.c.yellow);
    const role = r.c.red >= 4 ? "火力特化" : r.c.blue >= 4 ? "耐久寄り" : yCap >= 4 ? "スキル寄り" : "ハイブリッド";
    const tips = [];
    if (r.stat.chc > 60) tips.push(`クリ率超過 (+${(r.stat.chc - 60).toFixed(1)}%)`);
    const off = r.sets.filter(x => x.bs.every(b => !b.act)).map(x => x.it.n);
    if (off.length) tips.push(`未発動: ${off.join("、")}`);
    if (!tips.length) tips.push("大きな無駄なし");
    return { role, tips };
  }

  function makePrompt(targets) {
    return targets.map((b, i) => {
      const r = compute(b.st);
      const armor = (726000 + r.c.blue * 170000).toLocaleString();
      const slots = DB.slots.map(sl => {
        const s = b.st.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces;
        return `  - ${sl.n}: ${it.n} (${coreLabel(s.core)})`;
      }).join("\n");
      return `[${i + 1}. ${b.n}] 赤${r.c.red}/青${r.c.blue}/黄${Math.min(6, r.c.yellow)} 率${Math.min(60, r.stat.chc).toFixed(1)}% ダメ+${r.stat.chd.toFixed(1)}% 盾${armor}\n${slots}`;
    }).join("\n\n");
  }

  window.openCompareTab = function () {
    const targets = getCheckedTargets();
    if (!targets.length) { if (typeof toast === "function") toast("チェックを入れてね"); return; }
    const win = window.open("", "_blank");
    if (!win) { if (typeof toast === "function") toast("ポップアップを許可してね"); return; }

    const items = targets.map(b => { const r = compute(b.st); return { b, r, d: diagnose(r) }; });
    const diag = items.map(({ b, d }) => `<div class="dc"><b>${esc(b.n)}</b> <span class="tag">${esc(d.role)}</span><ul>${d.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
    const cols = items.map(({ b, r }) => {
      const armor = (726000 + r.c.blue * 170000).toLocaleString();
      const rows = [
        ["コア", `${r.c.red}/${r.c.blue}/${Math.min(6, r.c.yellow)}`],
        ["盾", armor],
        ["武器", `+${r.stat.wpn_dmg.toFixed(1)}%`],
        ["率", `${Math.min(60, r.stat.chc).toFixed(1)}%`],
        ["ダメ", `+${r.stat.chd.toFixed(1)}%`],
        ["エリート防", `+${r.stat.pfe.toFixed(1)}%`]
      ];
      const slots = DB.slots.map(sl => {
        const s = b.st.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces;
        return `<div class="sl">${sl.j} ${coreEmoji(s.core)} ${esc(it.n)}</div>`;
      }).join("");
      return `<section class="col"><h2>${esc(b.n)}</h2><table>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>${slots}</section>`;
    }).join("");

    const promptJson = safeJson("ディビジョン2のビルド比較・AI診断をお願いします。\n\n" + makePrompt(targets));
    const css = [
      "*{box-sizing:border-box}",
      "html,body{max-width:100%;overflow-x:hidden;background:#0e1116;color:#e6edf3;font-family:sans-serif;font-size:15px;line-height:1.45;padding:12px;margin:0;-webkit-text-size-adjust:100%}",
      ".top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}",
      "button{background:#ff6b00;color:#fff;border:0;border-radius:6px;padding:8px 12px;font-weight:700;font-size:14px;cursor:pointer}",
      ".dg{display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:12px}",
      ".dc,.col,.sl{background:#161b22;border:1px solid #30363d;border-radius:8px;padding:10px}",
      ".tag{font-size:12px;color:#ff6b00;margin-left:6px}",
      ".dc ul{margin:6px 0 0;padding-left:18px;font-size:13px;color:#8b949e}",
      ".scroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:10px;-webkit-overflow-scrolling:touch;max-width:100%}",
      ".col{flex:0 0 min(84vw,320px);min-width:0;border-top:3px solid #ff6b00}",
      "h2{font-size:16px;margin:0 0 8px}",
      "table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:8px}",
      "th,td{border:1px solid #30363d;padding:5px 7px;text-align:left}",
      "th{color:#8b949e;width:42%}",
      ".sl{background:#1f2630;margin-bottom:6px;font-size:13px;padding:7px 8px}"
    ].join("");

    win.document.open();
    win.document.write(
      `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>比較</title><style>${css}</style></head><body>` +
      `<div class="top"><b>比較 (${targets.length}件)</b><button id="cp" type="button">AI診断用コピー</button></div>` +
      `<div class="dg">${diag}</div>` +
      `<div class="scroll">${cols}</div>` +
      `<script>const t=${promptJson};document.getElementById("cp").onclick=async()=>{try{await navigator.clipboard.writeText(t);alert("コピー完了");}catch{alert("手動コピーしてね");}};<\/script>` +
      `</body></html>`
    );
    win.document.close();
  };
})();
