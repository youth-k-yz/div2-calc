(function () {
  const KEY = "div2_slim_v1";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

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
    if (r.stat.chc > 60) tips.push(`クリ率超過 (+${(r.stat.chc - 60).toFixed(1)}%) → クリダメ/ハンドリングへ`);
    const off = (r.sets || []).filter(x => x.bs && x.bs.every(b => !b.act)).map(x => x.it.n);
    if (off.length) tips.push(`未発動セット: ${off.join("、")}`);
    const gs4 = (r.sets || []).filter(x => x.it && x.it.t === "gearset" && x.effN >= 4).map(x => x.it.n);
    if (gs4.length) tips.push(`4セット発動中: ${gs4.join("、")}`);
    if (!tips.length) tips.push("大きな無駄なし。武器種ボーナスやタレントで微調整");
    return { role, tips };
  }

  function makePrompt(targets) {
    const blocks = targets.map((b, i) => {
      const r = compute(b.st);
      const armor = (726000 + r.c.blue * 170000).toLocaleString();
      const wpnTxt = `${wpnName(b.st?.wpn?.main || "ar")} / ${wpnName(b.st?.wpn?.sub || "rifle")} / ピストル`;
      const slots = DB.slots.map(sl => {
        const s = b.st?.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces;
        return `  - ${sl.n}: ${it.n} (${coreLabel(s.core)})`;
      }).join("\n");
      return `[${i + 1}. ${b.n}] 武器:${wpnTxt} 赤${r.c.red}/青${r.c.blue}/黄${Math.min(6, r.c.yellow)} 率${Math.min(60, r.stat.chc).toFixed(1)}% ダメ+${r.stat.chd.toFixed(1)}% 盾${armor}\n${slots}`;
    });
    return `ディビジョン2のビルド比較・AI診断をお願いします。\n\n${blocks.join("\n\n")}`;
  }

  window.__CMP_CORE = { esc, getCheckedTargets, diagnose, makePrompt };
})();
(function () {
  const core = window.__CMP_CORE;
  if (!core) return;
  const { esc, getCheckedTargets, diagnose, makePrompt } = core;

  function ensureStyle() {
    if (document.getElementById("cmp-inline-css")) return;
    const st = document.createElement("style");
    st.id = "cmp-inline-css";
    st.textContent = `
      #compare-panel{margin-top:10px;padding:10px;background:#161b22;border:1px solid #30363d;border-left:3px solid #ff6b00;border-radius:6px}
      #compare-panel .cmp-top{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}
      #compare-panel .cmp-dg{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-bottom:8px}
      #compare-panel .dc{background:#1f2630;border:1px solid #30363d;border-radius:5px;padding:7px;font-size:.78rem}
      #compare-panel .tag{font-size:.7rem;color:#ff6b00;margin-left:4px}
      #compare-panel .dc ul{margin:4px 0 0;padding-left:16px;color:#8b949e;font-size:.74rem}
      #compare-panel .cmp-cols{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch}
      #compare-panel .col{flex:0 0 min(82vw,280px);min-width:0;background:#1f2630;border:1px solid #30363d;border-top:2px solid #ff6b00;border-radius:5px;padding:8px}
      #compare-panel h4{font-size:.86rem;margin-bottom:6px}
      #compare-panel table{width:100%;border-collapse:collapse;font-size:.75rem;margin-bottom:6px}
      #compare-panel th,#compare-panel td{border:1px solid #30363d;padding:3px 5px;text-align:left}
      #compare-panel th{color:#8b949e;width:44%}
      #compare-panel .sl{background:#161b22;border:1px solid #30363d;border-radius:4px;padding:4px 6px;margin-bottom:4px;font-size:.74rem}
      #compare-panel textarea{width:100%;margin-top:6px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:4px;padding:6px;font-size:.74rem}
      @media(min-width:860px){#compare-panel .cmp-dg{grid-template-columns:repeat(2,minmax(0,1fr))}}
    `;
    document.head.appendChild(st);
  }

  function ensurePanel() {
    let p = document.getElementById("compare-panel");
    if (p) return p;
    const anchor = document.getElementById("compare-box");
    p = document.createElement("div");
    p.id = "compare-panel";
    if (anchor && anchor.parentNode) anchor.insertAdjacentElement("afterend", p);
    else document.body.appendChild(p);
    return p;
  }

  window.openCompareTab = function () {
    const targets = getCheckedTargets();
    if (!targets.length) { if (typeof toast === "function") toast("チェックを入れてね"); return; }
    ensureStyle();
    const panel = ensurePanel();

    const items = targets.map(b => { const r = compute(b.st); return { b, r, d: diagnose(r) }; });
    const diagHtml = items.map(({ b, d }) =>
      `<div class="dc"><b>${esc(b.n)}</b><span class="tag">${esc(d.role)}</span><ul>${d.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`
    ).join("");

    const colsHtml = items.map(({ b, r }) => {
      const armor = (726000 + r.c.blue * 170000).toLocaleString();
      const rows = [
        ["コア", `${r.c.red}/${r.c.blue}/${Math.min(6, r.c.yellow)}`],
        ["盾", armor],
        ["武器", `+${r.stat.wpn_dmg.toFixed(1)}%`],
        ["率", `${Math.min(60, r.stat.chc).toFixed(1)}%`],
        ["ダメ", `+${r.stat.chd.toFixed(1)}%`],
        ["エリート防", `+${r.stat.pfe.toFixed(1)}%`]
      ];
      const slotsHtml = DB.slots.map(sl => {
        const s = b.st?.slots?.[sl.k] || {}, it = DB.items[s.item] || DB.items.aces;
        return `<div class="sl">${sl.j} ${coreEmoji(s.core)} ${esc(it.n)}</div>`;
      }).join("");
      return `<section class="col"><h4>${esc(b.n)}</h4><table>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>${slotsHtml}</section>`;
    }).join("");

    const promptText = makePrompt(targets);
    panel.innerHTML = `
      <div class="cmp-top">
        <b style="color:#ff6b00;font-size:.84rem">比較・AI診断 (${targets.length}件)</b>
        <div style="display:flex;gap:4px">
          <button type="button" class="pri sm" id="cmp-cp-btn">AI用コピー</button>
          <button type="button" class="sm" id="cmp-close-btn">閉じる</button>
        </div>
      </div>
      <div class="cmp-dg">${diagHtml}</div>
      <div class="cmp-cols">${colsHtml}</div>
      <textarea id="cmp-prompt-ta" rows="4" readonly style="display:none">${esc(promptText)}</textarea>
    `;

    panel.querySelector("#cmp-close-btn").onclick = () => panel.remove();
    panel.querySelector("#cmp-cp-btn").onclick = async () => {
      const ta = panel.querySelector("#cmp-prompt-ta");
      try {
        await navigator.clipboard.writeText(promptText);
        if (typeof toast === "function") toast("AIプロンプトをコピーしました");
      } catch {
        ta.style.display = "block";
        ta.focus();
        ta.select();
        if (typeof toast === "function") toast("手動コピー用に開きました");
      }
    };
  };
})();
