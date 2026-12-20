/* Vier in einer Reihe – 2 Spieler oder gegen KI (Minimax mit Alpha-Beta) */
(function(){
"use strict";
const $ = s => document.querySelector(s), W = 7, H = 6;
let b, turn, over, mode, level, human, busy = false, last = -1;
const st = $("#status"), say = t => st.textContent = t;
const SYM = {1:"💶", 2:"🪙"};
function drop(bd, c, p){ for (let r = H - 1; r >= 0; r--) if (!bd[r][c]){ bd[r][c] = p; return r; } return -1; }
function winner(bd){
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++){ const p = bd[r][c]; if (!p) continue;
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]){ let k = 1; while (k < 4){ const rr = r + dr*k, cc = c + dc*k; if (rr < 0 || rr >= H || cc < 0 || cc >= W || bd[rr][cc] !== p) break; k++; } if (k === 4) return p; } }
  return bd[0].every(x => x) ? 3 : 0;
}
function score(bd, p){
  let s = 0; const o = 3 - p;
  for (let r = 0; r < H; r++) if (bd[r][3] === p) s += 3;
  const win = (a) => { const cp = a.filter(x => x === p).length, co = a.filter(x => x === o).length, e = 4 - cp - co;
    if (cp === 4) return 1000; if (cp === 3 && e === 1) return 6; if (cp === 2 && e === 2) return 2; if (co === 3 && e === 1) return -5; return 0; };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]){
    const a = []; for (let k = 0; k < 4; k++){ const rr = r + dr*k, cc = c + dc*k; if (rr < 0 || rr >= H || cc < 0 || cc >= W) break; a.push(bd[rr][cc]); } if (a.length === 4) s += win(a); }
  return s;
}
const ORDER = [3,2,4,1,5,0,6];
function mm(bd, d, a, be, max, p){
  const w = winner(bd); if (w === p) return 100000 + d; if (w === 3 - p) return -100000 - d; if (w === 3) return 0; if (!d) return score(bd, p);
  let v = max ? -1e9 : 1e9;
  for (const c of ORDER){ if (bd[0][c]) continue; const r = drop(bd, c, max ? p : 3 - p); const x = mm(bd, d - 1, a, be, !max, p); bd[r][c] = 0;
    if (max){ v = Math.max(v, x); a = Math.max(a, v); } else { v = Math.min(v, x); be = Math.min(be, v); } if (a >= be) break; }
  return v;
}
function kiZug(p){
  const free = ORDER.filter(c => !b[0][c]);
  if (level === "leicht" && Math.random() < .5) return free[Math.floor(Math.random() * free.length)];
  const d = level === "leicht" ? 2 : level === "mittel" ? 4 : level === "schwer" ? 7 : 9; let best = free[0], bv = -1e12;
  for (const c of free){ const r = drop(b, c, p); const v = mm(b, d - 1, -1e9, 1e9, false, p) + (level === "extrem" ? 0 : Math.random()); b[r][c] = 0; if (v > bv){ bv = v; best = c; } }
  return best;
}
function zug(c){
  if (over || b[0][c]) return; const r = drop(b, c, turn); last = r * W + c; const w = winner(b);
  if (w){ over = true; say(w === 3 ? "Unentschieden – das Brett ist voll." : (mode === "ki" ? (w === human ? "Gewonnen! 🎉" : "Der Computer gewinnt.") : (window.GHThema && GHThema.aktiv() ? GHThema.name(w - 1) : SYM[w]) + " gewinnt! 🎉")); if (mode === "ki" && w === human && window.GHKonto){ const n = (GHKonto.get("vier-siege", 0) || 0) + 1; GHKonto.set("vier-siege", n); GHKonto.score("vier-siege", n, "max"); } render(); return; }
  turn = 3 - turn; render(); next();
}
function next(){ if (mode === "ki" && turn !== human && !over){ busy = true; say("Computer überlegt …"); const g = window.__vierGen = (window.__vierGen || 0); setTimeout(() => { if (g !== window.__vierGen) return; busy = false; zug(kiZug(turn)); }, 350); } else say((window.GHThema && GHThema.aktiv() ? GHThema.name(turn - 1) : (turn === 1 ? "💶 Euro" : "🪙 Bitcoin")) + " ist dran."); }
function render(){
  const g = $("#vier"); g.innerHTML = "";
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++){ const d = document.createElement("button"); d.type = "button"; d.className = "vz" + (b[r][c] ? " p" + b[r][c] : "") + (r * W + c === last ? " neu" : ""); if (b[r][c] && window.GHThema && GHThema.aktiv()) d.innerHTML = GHThema.kachel(b[r][c] - 1); else d.textContent = b[r][c] ? SYM[b[r][c]] : ""; d.setAttribute("aria-label", "Spalte " + (c + 1)); d.onclick = () => { if (!busy && !(mode === "ki" && turn !== human)) zug(c); }; g.append(d); }
}
function neu(){ window.__vierGen = (window.__vierGen || 0) + 1; busy = false; mode = $("#modus").value; level = $("#stufe").value; human = +$("#farbe").value; $("#kiopts").hidden = mode !== "ki"; b = Array.from({length:H}, () => Array(W).fill(0)); turn = 1; over = false; last = -1; render(); next(); }
$("#neu").onclick = neu; $("#modus").onchange = () => $("#kiopts").hidden = $("#modus").value !== "ki";
neu();
window.GHNetzSpiel = {art:"duell", namen:["💶 Euro","🪙 Bitcoin"], zug:() => over ? -1 : turn - 1, neu:() => { $("#modus").value = "zwei"; neu(); }};
})();
