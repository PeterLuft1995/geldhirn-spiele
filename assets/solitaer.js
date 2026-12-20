/* Solitär (Klondike) – Antippen zum Bewegen: Karte wandert automatisch an die beste passende Stelle */
(function(){
"use strict";
const $ = s => document.querySelector(s), K = window.GHKarten;
const RANKS = ["A","2","3","4","5","6","7","8","9","10","B","D","K"], RV = r => RANKS.indexOf(r) + 1;
let stock, waste, found, tab, moves, hist, ziehen3, t0, timer, extrem = false;
const red = c => K.red(c.s);
function neu(){
  ziehen3 = $("#ziehen").value !== "1"; extrem = $("#ziehen").value === "x";
  const d = K.deck(RANKS).filter(c => c.r !== "JK"); tab = []; for (let i = 0; i < 7; i++){ tab.push(d.splice(0, i + 1).map((c, j) => ({c, up: j === i}))); }
  stock = d; waste = []; found = [[], [], [], []]; moves = 0; hist = []; clearInterval(timer); t0 = 0; $("#zeit").textContent = "0 s";
  $("#status").textContent = "Karte antippen = automatisch passend legen. Stapel oben links antippen = Karte ziehen."; render();
}
function snap(){ hist.push(JSON.stringify({stock, waste, found, tab, moves})); if (hist.length > 100) hist.shift(); if (!t0){ t0 = Date.now(); timer = setInterval(() => $("#zeit").textContent = Math.floor((Date.now() - t0)/1000) + " s", 1000); } }
function canFound(c, f){ return f.length ? f[f.length-1].s === c.s && RV(c.r) === RV(f[f.length-1].r) + 1 : c.r === "A"; }
function canTab(c, col){ if (!col.length) return c.r === "K"; const t = col[col.length-1]; return t.up && red(t.c) !== red(c) && RV(t.c.r) === RV(c.r) + 1; }
function ziehen(){ if (!stock.length && extrem){ $("#status").textContent = "Extrem: Der Stapel darf nur einmal durchgegangen werden."; return; } snap(); if (!stock.length){ stock = waste.reverse(); waste = []; } else { for (let i = 0; i < (ziehen3 ? 3 : 1) && stock.length; i++) waste.push(stock.pop()); } moves++; render(); }
function flipTop(){ tab.forEach(col => { if (col.length && !col[col.length-1].up) col[col.length-1].up = true; }); }
function tryMove(src, idx){
  // src: {t:'w'} | {t:'f', i} | {t:'t', i, k}
  let cards;
  if (src.t === "w"){ if (!waste.length) return false; cards = [waste[waste.length-1]]; }
  else if (src.t === "f"){ const f = found[src.i]; if (!f.length) return false; cards = [f[f.length-1]]; }
  else { const col = tab[src.i]; if (!col[src.k] || !col[src.k].up) return false; cards = col.slice(src.k).map(x => x.c); }
  const c = cards[0];
  if (cards.length === 1 && src.t !== "f"){ for (let i = 0; i < 4; i++) if (canFound(c, found[i])){ snap(); remove(src); found[i].push(c); return done(); } }
  const order = [...Array(7).keys()].sort((a, b) => (tab[b].length ? 1 : 0) - (tab[a].length ? 1 : 0));
  for (const i of order){ if (src.t === "t" && i === src.i) continue; if (canTab(c, tab[i])){ if (!tab[i].length && src.t === "t" && src.k === 0) continue; snap(); remove(src); tab[i].push(...cards.map(x => ({c:x, up:true}))); return done(); } }
  return false;
}
function remove(src){ if (src.t === "w") waste.pop(); else if (src.t === "f") found[src.i].pop(); else tab[src.i].splice(src.k); }
function done(){ moves++; flipTop(); render(); if (found.every(f => f.length === 13)){ clearInterval(timer); const s = Math.floor((Date.now() - t0)/1000); $("#status").textContent = "Gewonnen! 🎉 " + moves + " Züge, " + s + " Sekunden."; if (window.GHKonto) GHKonto.score("solitaer", s, "zeit"); } return true; }
function auto(){ let any = true; while (any){ any = false; if (waste.length && tryAuto({t:"w"})) any = true; for (let i = 0; i < 7; i++){ const col = tab[i]; if (col.length && tryAuto({t:"t", i, k:col.length-1})) any = true; } } render(); }
function tryAuto(src){ const c = src.t === "w" ? waste[waste.length-1] : tab[src.i][src.k].c; for (let i = 0; i < 4; i++) if (canFound(c, found[i])){ snap(); remove(src); found[i].push(c); moves++; flipTop(); return true; } return false; }
function wackel(el){ el.classList.add("nope"); setTimeout(() => el.classList.remove("nope"), 300); }
function render(){
  const top = $("#sol-oben"); top.innerHTML = "";
  const s = stock.length ? K.cardEl(null, {back:true}) : Object.assign(document.createElement("button"), {className:"karte leerplatz", textContent:"↺", type:"button"}); s.onclick = ziehen; top.append(s);
  const w = document.createElement("div"); w.className = "sol-waste"; const vis = waste.slice(ziehen3 ? -3 : -1);
  vis.forEach((c, i) => { const e = K.cardEl(c, {}); if (i === vis.length - 1) e.onclick = () => { if (!tryMove({t:"w"})) wackel(e); }; else e.disabled = true; w.append(e); }); top.append(w);
  const sp = document.createElement("div"); sp.style.flex = "1"; top.append(sp);
  found.forEach((f, i) => { const e = f.length ? K.cardEl(f[f.length-1], {}) : Object.assign(document.createElement("button"), {className:"karte leerplatz", textContent:["♣","♠","♥","♦"][i], type:"button"}); if (f.length) e.onclick = () => { if (!tryMove({t:"f", i})) wackel(e); }; top.append(e); });
  const t = $("#sol-tisch"); t.innerHTML = "";
  tab.forEach((col, i) => { const d = document.createElement("div"); d.className = "sol-spalte";
    if (!col.length){ const e = document.createElement("div"); e.className = "karte leerplatz"; d.append(e); }
    let off = 0; col.forEach((x, k) => { const e = x.up ? K.cardEl(x.c, {}) : K.cardEl(null, {back:true}); e.style.top = off + "px"; off += x.up ? 24 : 9; e.classList.add("sol-k"); if (x.up) e.onclick = () => { if (!tryMove({t:"t", i, k})) wackel(e); }; else e.disabled = true; d.append(e); });
    d.style.height = (off + 90) + "px"; t.append(d); });
  $("#zuege").textContent = moves;
}
$("#neu").onclick = neu; $("#auto").onclick = auto;
$("#undo").onclick = () => { if (!hist.length) return; const o = JSON.parse(hist.pop()); stock = o.stock; waste = o.waste; found = o.found; tab = o.tab; moves = o.moves; render(); };
neu();
})();
