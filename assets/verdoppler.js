/* Verdoppler – Schiebe-Puzzle: gleiche Münzen verschmelzen und verdoppeln sich */
(function(){
"use strict";
const $ = s => document.querySelector(s); let N = 4;
let g, score, over, best;
try { best = +localStorage.getItem("gh-verdoppler") || 0; } catch(e){ best = 0; }
const LABEL = v => v >= 1000 ? (v / 1000) + "k" : String(v);
function add(){ const e = []; for (let i = 0; i < N*N; i++) if (!g[i]) e.push(i); if (e.length) g[e[Math.floor(Math.random() * e.length)]] = Math.random() < .9 ? 2 : 4; }
function neu(){ N = +(($("#feld") || {}).value || 4); const vb = $("#verdoppler"); if (vb) vb.style.gridTemplateColumns = "repeat(" + N + ",1fr)"; g = Array(N*N).fill(0); score = 0; over = false; add(); add(); render(); $("#status").textContent = (window.GHThema && GHThema.aktiv() ? "Wischen: gleiche Kacheln verschmelzen und steigen im Ranking auf – bis zur Nummer 1 (" + GHThema.name(0) + ")!" : "Wischen oder Pfeiltasten: gleiche Münzen verschmelzen. Ziel: 2048!"); }
function line(a){ const x = a.filter(v => v); const r = []; for (let i = 0; i < x.length; i++){ if (x[i] === x[i+1]){ r.push(x[i]*2); score += x[i]*2; i++; } else r.push(x[i]); } while (r.length < N) r.push(0); return r; }
function move(dir){
  if (over) return; const old = g.join();
  for (let k = 0; k < N; k++){
    let idx = []; for (let j = 0; j < N; j++) idx.push(dir === "l" ? k*N + j : dir === "r" ? k*N + (N-1-j) : dir === "u" ? j*N + k : (N-1-j)*N + k);
    const res = line(idx.map(i => g[i])); idx.forEach((i, j) => g[i] = res[j]);
  }
  if (g.join() === old) return; add();
  if (score > best){ best = score; try { localStorage.setItem("gh-verdoppler", best); } catch(e){} }
  if (g.includes(2048) && !g.won){ g.won = true; $("#status").textContent = "2048 erreicht! 🎉 Du kannst weiterspielen."; }
  if (!canMove()){ over = true; $("#status").textContent = "Keine Züge mehr – " + score + " Punkte."; if (window.GHKonto) GHKonto.score(N === 3 ? "verdoppler-extrem" : "verdoppler", score, "max"); }
  render();
}
function canMove(){ for (let i = 0; i < N*N; i++){ if (!g[i]) return true; const c = i % N; if (c < N-1 && g[i] === g[i+1]) return true; if (i + N < N*N && g[i] === g[i+N]) return true; } return false; }
function render(){ const b = $("#verdoppler"); b.innerHTML = ""; g.forEach(v => { const d = document.createElement("div"); d.className = "vd v" + Math.min(v, 4096); if (v && window.GHThema && GHThema.aktiv()){ const k = Math.log2(v); d.innerHTML = k >= 12 ? "🚀" : GHThema.kachel(11 - k); d.title = k >= 12 ? v : GHThema.name(11 - k) + " (" + v + ")"; } else d.textContent = v ? LABEL(v) : ""; b.append(d); }); $("#punkte").textContent = score; $("#bestwert").textContent = best; }
document.addEventListener("keydown", e => { const m = {ArrowLeft:"l", ArrowRight:"r", ArrowUp:"u", ArrowDown:"d"}[e.key]; if (m){ e.preventDefault(); move(m); } });
let sx, sy; const el = $("#verdoppler");
el.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
el.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")); });
el.addEventListener("touchmove", e => e.preventDefault(), {passive:false});
$("#neu").onclick = neu; neu();
})();
