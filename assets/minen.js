/* Geldhirn Spiele – Geld-Minen (Minesweeper-Prinzip): Finde alle Münzen, meide die Pleite-Bomben */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const LV = {leicht:{w:9,h:9,m:10}, mittel:{w:12,h:14,m:30}, schwer:{w:14,h:18,m:50}, extrem:{w:16,h:30,m:99}};
let W, H, M, mines, open, flag, first, over, t0, timer, flagMode = false, lvName = "leicht";
const grid = $("#minen"), st = $("#status"), zeit = $("#zeit"), rest = $("#rest"), best = $("#rekord");
const key = () => "gh-minen-rekord-" + lvName;
function getBest(){ try { return +localStorage.getItem(key()) || 0; } catch(e){ return 0; } }
function showBest(){ const b = getBest(); best.textContent = b ? b + " s" : "–"; }
const nb = i => { const x = i % W, y = (i / W) | 0, r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < W && yy >= 0 && yy < H) r.push(yy * W + xx); } return r; };
const count = i => nb(i).filter(j => mines[j]).length;
function newGame(){
  lvName = $("#stufe").value; ({w:W, h:H, m:M} = LV[lvName]);
  mines = Array(W*H).fill(false); open = Array(W*H).fill(false); flag = Array(W*H).fill(false);
  first = true; over = false; clearInterval(timer); t0 = 0; zeit.textContent = "0 s";
  grid.style.gridTemplateColumns = "repeat(" + W + ",1fr)"; grid.style.setProperty("--n", W);
  st.textContent = "Tippe ein Feld an. Zahlen zeigen, wie viele Pleite-Bomben 💣 drumherum liegen."; showBest(); render();
}
function place(safe){
  const forbid = new Set([safe].concat(nb(safe))); let n = 0;
  while (n < M){ const i = Math.floor(Math.random() * W * H); if (!mines[i] && !forbid.has(i)){ mines[i] = true; n++; } }
}
function reveal(i){
  if (open[i] || flag[i]) return; open[i] = true;
  if (!mines[i] && count(i) === 0) for (const j of nb(i)) reveal(j);
}
function click(i, alt){
  if (over) return;
  if (alt || flagMode){ if (!open[i]){ flag[i] = !flag[i]; render(); } return; }
  if (flag[i]) return;
  if (first){ place(i); first = false; t0 = Date.now(); timer = setInterval(() => zeit.textContent = Math.floor((Date.now() - t0) / 1000) + " s", 500); }
  if (open[i]){ // Akkord: Zahl antippen öffnet Nachbarn, wenn genug Fahnen
    const n = nb(i); if (n.filter(j => flag[j]).length === count(i)) for (const j of n) if (!flag[j] && !open[j]){ if (mines[j]) return boom(j); reveal(j); }
  } else { if (mines[i]) return boom(i); reveal(i); }
  if (open.filter((o, k) => o && !mines[k]).length === W*H - M){
    over = true; clearInterval(timer); const s = Math.floor((Date.now() - t0) / 1000);
    let txt = "Gewonnen! 🎉 Alle Münzen gesichert in " + s + " Sekunden.";
    const b = getBest(); if (!b || s < b){ try { localStorage.setItem(key(), s); } catch(e){} txt += " Neuer Rekord! 🏆"; }
    st.textContent = txt; showBest(); if (window.GHKonto) window.GHKonto.score("minen-" + lvName, s, "zeit");
    for (let k = 0; k < W*H; k++) if (mines[k]) flag[k] = true;
  }
  render();
}
function boom(i){ over = true; clearInterval(timer); for (let k = 0; k < W*H; k++) if (mines[k]) open[k] = true; st.textContent = "💥 Pleite! Da lag eine Bombe. Neues Spiel?"; render(i); }
const COL = ["", "#0A4DB0", "#15803D", "#DC2626", "#6D28D9", "#B45309", "#0E7490", "#111827", "#64748B"];
function render(hit){
  grid.innerHTML = ""; let fl = 0;
  for (let i = 0; i < W*H; i++){
    const d = document.createElement("button"); d.type = "button"; d.className = "mz" + (open[i] ? " auf" : "") + (i === hit ? " boom" : "");
    if (flag[i]) fl++;
    if (open[i]){ if (mines[i]) d.textContent = window.GHThema && GHThema.aktiv() ? "📉" : "💣"; else { const c = count(i); if (c){ d.textContent = c; d.style.color = COL[c]; } else d.textContent = ""; } }
    else if (flag[i]) d.textContent = "🚩"; else d.textContent = "";
    d.onclick = () => click(i, false);
    d.oncontextmenu = e => { e.preventDefault(); click(i, true); };
    let pt; d.ontouchstart = () => { pt = setTimeout(() => { pt = "long"; click(i, true); }, 450); };
    d.ontouchend = e => { if (pt === "long"){ e.preventDefault(); } else clearTimeout(pt); pt = null; };
    d.setAttribute("aria-label", "Reihe " + (((i / W) | 0) + 1) + ", Spalte " + (i % W + 1) + (open[i] ? ": " + (d.textContent || "frei") : flag[i] ? ": Fahne" : ": zu")); grid.append(d);
  }
  rest.textContent = (M - fl);
}
$("#neu").onclick = newGame; $("#stufe").onchange = newGame;
$("#fahne").onclick = () => { flagMode = !flagMode; $("#fahne").classList.toggle("an", flagMode); $("#fahne").textContent = flagMode ? "🚩 Fahnen-Modus AN" : "🚩 Fahnen-Modus"; };
newGame();
})();
