/* Sudoku – Rätsel werden im Browser erzeugt (eindeutige Lösung), 3 Stufen */
(function(){
"use strict";
const $ = s => document.querySelector(s);
let sol, puz, cur, sel = -1, fehler = 0, t0, timer, notiz = false, notes;
function ok(g, i, v){ const r = (i / 9) | 0, c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++){ if (g[r*9+k] === v || g[k*9+c] === v) return false; } for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[(br+a)*9 + bc+b] === v) return false; return true; }
function fill(g){ const i = g.indexOf(0); if (i < 0) return true; const vs = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - .5); for (const v of vs){ if (ok(g, i, v)){ g[i] = v; if (fill(g)) return true; g[i] = 0; } } return false; }
function count(g, lim){ const i = g.indexOf(0); if (i < 0) return 1; let n = 0; for (let v = 1; v <= 9 && n < lim; v++){ if (ok(g, i, v)){ g[i] = v; n += count(g, lim - n); g[i] = 0; } } return n; }
function neu(){
  const lv = $("#stufe").value, ziel = lv === "leicht" ? 40 : lv === "mittel" ? 32 : lv === "schwer" ? 26 : 21;
  sol = Array(81).fill(0); fill(sol); puz = sol.slice(); const ord = [...Array(81).keys()].sort(() => Math.random() - .5); let left = 81;
  for (const i of ord){ if (left <= ziel) break; const v = puz[i]; puz[i] = 0; if (count(puz.slice(), 2) !== 1) puz[i] = v; else left--; }
  cur = puz.slice(); notes = Array.from({length:81}, () => new Set()); sel = -1; fehler = 0; clearInterval(timer); t0 = Date.now(); timer = setInterval(() => $("#zeit").textContent = Math.floor((Date.now() - t0) / 1000) + " s", 1000);
  $("#status").textContent = "Feld antippen, dann Zahl wählen."; render();
}
function setz(v){
  if (sel < 0 || puz[sel]) return;
  if (notiz && v){ notes[sel].has(v) ? notes[sel].delete(v) : notes[sel].add(v); return render(); }
  cur[sel] = v; if (v && v !== sol[sel]){ fehler++; $("#status").textContent = "Das passt nicht. Fehler: " + fehler; }
  if (cur.every((x, i) => x === sol[i])){ clearInterval(timer); const s = Math.floor((Date.now() - t0) / 1000); $("#status").textContent = "Gelöst in " + s + " Sekunden! 🎉"; if (window.GHKonto) GHKonto.score("sudoku-" + $("#stufe").value, s, "zeit"); }
  render();
}
function render(){
  const g = $("#sudoku"); g.innerHTML = ""; const sv = sel >= 0 ? cur[sel] : 0;
  for (let i = 0; i < 81; i++){ const r = (i / 9) | 0, c = i % 9, d = document.createElement("button"); d.type = "button";
    const verw = sel >= 0 && (r === ((sel/9)|0) || c === sel % 9 || (((r/3)|0) === (((sel/9)|0)/3|0) && ((c/3)|0) === ((sel%9)/3|0)));
    d.className = "sz" + (puz[i] ? " fix" : "") + (i === sel ? " sel" : verw ? " verw" : "") + (sv && cur[i] === sv ? " gleich" : "") + (cur[i] && cur[i] !== sol[i] ? " falsch" : "") + (c % 3 === 2 && c < 8 ? " rb" : "") + (r % 3 === 2 && r < 8 ? " bb" : "");
    if (cur[i]) d.textContent = cur[i]; else if (notes[i].size){ d.innerHTML = "<small>" + [...notes[i]].sort().join("") + "</small>"; }
    d.setAttribute("aria-label", "Reihe " + (r + 1) + ", Spalte " + (c + 1) + (cur[i] ? ": " + cur[i] : ": leer")); d.onclick = () => { sel = i; render(); }; g.append(d); }
}
const zp = $("#ziffern"); for (let v = 1; v <= 9; v++){ const b = document.createElement("button"); b.type = "button"; b.className = "gbtn alt"; b.textContent = v; b.onclick = () => setz(v); zp.append(b); }
const del = document.createElement("button"); del.type = "button"; del.className = "gbtn alt"; del.textContent = "⌫"; del.onclick = () => setz(0); zp.append(del);
$("#notiz").onclick = () => { notiz = !notiz; $("#notiz").classList.toggle("an", notiz); $("#notiz").textContent = notiz ? "✏️ Notizen AN" : "✏️ Notizen"; };
document.addEventListener("keydown", e => { if (/^[1-9]$/.test(e.key)) setz(+e.key); if (e.key === "Backspace" || e.key === "Delete") setz(0); });
$("#neu").onclick = neu; neu();
})();
