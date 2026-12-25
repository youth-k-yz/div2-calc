const DB = window.DIV2_DB;
const defState = () => ({
  watch:{chc:10,chd:20}, wpn:{main:"ar",sub:"rifle",hand:"pistol"},
  slots:{
    mask:{item:"providence",core:"red",a1:"chc",v1:6,a2:"chd",v2:12,m:"chd",vm:12,tl:""},
    backpack:{item:"providence",core:"red",a1:"chc",v1:6,a2:"chd",v2:12,m:"chc",vm:6,tl:DB.bTal[1]},
    chest:{item:"providence",core:"red",a1:"chc",v1:6,a2:"chd",v2:12,m:"chc",vm:6,tl:DB.cTal[1]},
    gloves:{item:"providence",core:"red",a1:"chc",v1:6,a2:"chd",v2:12,m:"none",vm:0,tl:""},
    holster:{item:"providence",core:"red",a1:"chc",v1:6,a2:"chd",v2:12,m:"none",vm:0,tl:""},
    kneepads:{item:"providence",core:"red",a1:"chc",v1:6,a2:"chd",v2:12,m:"none",vm:0,tl:""}
  }
});
let st = defState(), saved = [];
const KEY = "div2_slim_v1";
const toggleAcc = id => document.getElementById(id).classList.toggle("open");
const toast = m => { const t = document.getElementById("toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1800); };
const meta = (arr, id) => arr.find(x => x.id === id) || arr[0];

function initWpn(){
  ["main","sub","hand"].forEach(k=>{
    const s = document.getElementById("wpn-"+k);
    s.innerHTML = DB.wpns.map(w=>`<option value="${w.id}" ${st.wpn[k]===w.id?"selected":""}>${w.n}</option>`).join("");
  });
}
function opts(slotKey, cur){
  const g = {exotic:[],named:[],gearset:[],brand:[]};
  Object.entries(DB.items).forEach(([id,d])=>{ if(!d.slots || d.slots.includes(slotKey)) g[d.t].push([id,d.n]); });
  const mk = a => a.map(([id,n])=>`<option value="${id}" ${cur===id?"selected":""}>${n}</option>`).join("");
  return `<optgroup label="エキゾ">${mk(g.exotic)}</optgroup><optgroup label="ネームド">${mk(g.named)}</optgroup><optgroup label="ギアセット">${mk(g.gearset)}</optgroup><optgroup label="ブランド">${mk(g.brand)}</optgroup>`;
}
function renderSlots(){
  const box = document.getElementById("slots-box");
  const open = new Set([...document.querySelectorAll(".acc.open")].map(e=>e.id));
  box.innerHTML = "";
  DB.slots.forEach(sl=>{
    const s = st.slots[sl.k], it = DB.items[s.item] || DB.items.providence, id = "acc-"+sl.k;
    const m1 = meta(DB.minors,s.a1), m2 = meta(DB.minors,s.a2), mm = meta(DB.mods,s.m);
    const core = it.lock ? `<div class="lock"><span>全コア+1</span><span>固定</span></div>`
      : `<select onchange="chg('${sl.k}','core',this.value)"><option value="red" ${s.core==="red"?"selected":""}>赤</option><option value="blue" ${s.core==="blue"?"selected":""}>青</option><option value="yellow" ${s.core==="yellow"?"selected":""}>黄</option></select>`;
    let a = "";
    if(it.t === "exotic") a = `<div class="row"><div class="lock"><span>${it.tl||"固有"}</span><span>固定</span></div></div>`;
    else {
      a += it.fix ? `<div class="row"><div class="lock"><span>${it.fix}</span><span>固定</span></div></div>`
        : `<div class="row"><label class="lbl">副1</label><div class="attr"><select onchange="chgAttr('${sl.k}','a1','v1',this.value)">${DB.minors.map(x=>`<option value="${x.id}" ${s.a1===x.id?"selected":""}>${x.n}</option>`).join("")}</select><input type="number" step="${m1.s}" value="${s.v1}" oninput="chgVal('${sl.k}','v1',+this.value||0)"><button class="sm" onclick="chg('${sl.k}','v1',${m1.max})">MAX</button></div></div>`;
      if(it.t !== "gearset") a += `<div class="row"><label class="lbl">副2</label><div class="attr"><select onchange="chgAttr('${sl.k}','a2','v2',this.value)">${DB.minors.map(x=>`<option value="${x.id}" ${s.a2===x.id?"selected":""}>${x.n}</option>`).join("")}</select><input type="number" step="${m2.s}" value="${s.v2}" oninput="chgVal('${sl.k}','v2',+this.value||0)"><button class="sm" onclick="chg('${sl.k}','v2',${m2.max})">MAX</button></div></div>`;
