/* Münzen nehmen (Nim) – abwechselnd aus einer Reihe beliebig viele Münzen nehmen; wer die letzte Münze nimmt, gewinnt. */
(function(){
"use strict";
const $ = s => document.querySelector(s);
let reihen, turn, mode, level, over, sel = null, busy = false, gen = 0;
const say = t => $("#status").textContent = t;
const xor = r => r.reduce((a, b) => a ^ b, 0);
const name = p => mode === "ki" ? (p === 0 ? "Du" : "Computer") : "Spieler " + (p + 1);
function start(){
  const L = level;
  if (L === "leicht") return [3, 4, 5];
  if (L === "mittel") return [1, 3, 5, 7];
  const n = L === "schwer" ? 5 : 6, max = L === "schwer" ? 8 : 11;
  for (;;){ const r = Array.from({length:n}, () => 2 + Math.floor(Math.random() * (max - 1))); if (xor(r) !== 0) return r; }
}
function neu(){
  gen++; mode = $("#modus").value; level = $("#stufe").value; $("#kiopts").hidden = mode !== "ki";
  reihen = start(); turn = 0; over = false; sel = null; busy = false;
  say(mode === "ki" ? "Du fängst an: Tippe auf eine Münze – sie und alle rechts davon werden markiert. Dann „Nehmen“." : "Spieler 1 beginnt.");
  render();
}
function kiZug(){
  const opt = Math.random() < ({leicht:0, mittel:.4, schwer:.8, extrem:1})[level];
  const x = xor(reihen);
  if (opt && x !== 0){ for (let i = 0; i < reihen.length; i++){ const z = reihen[i] ^ x; if (z < reihen[i]) return [i, reihen[i] - z]; } }
  const nz = reihen.map((v, i) => [v, i]).filter(([v]) => v > 0); const [v, i] = nz[Math.floor(Math.random() * nz.length)];
  return [i, level === "leicht" ? 1 + Math.floor(Math.random() * v) : 1 + Math.floor(Math.random() * Math.min(v, 2))];
}
function nimm(i, k){
  reihen[i] -= k; sel = null;
  if (reihen.every(v => v === 0)){ over = true; const w = turn; say(name(w) + (mode === "ki" && w === 0 ? " hast" : " hat") + " die letzte Münze genommen – " + (mode === "ki" ? (w === 0 ? "gewonnen! 🎉" : "der Computer gewinnt.") : "Sieg! 🎉"));
    if (mode === "ki" && w === 0 && window.GHKonto){ try { const n = (+localStorage.getItem("gh-nim-" + level) || 0) + 1; localStorage.setItem("gh-nim-" + level, n); GHKonto.score("nim-siege", n, "max"); } catch(e){} }
    return render(); }
  turn = 1 - turn; render();
  if (mode === "ki" && turn === 1){ busy = true; say("Computer überlegt …"); const g = gen; setTimeout(() => { if (g !== gen || over) return; const [a, b] = kiZug(); busy = false; say("Computer nimmt " + b + " aus Reihe " + (a + 1) + "."); nimm(a, b); if (!over) say("Computer hat " + b + " aus Reihe " + (a + 1) + " genommen. Du bist dran."); }, 800); }
  else if (mode !== "ki") say(name(turn) + " ist dran.");
}
function render(){
  const b = $("#brett"); b.innerHTML = "";
  reihen.forEach((v, i) => {
    const r = document.createElement("div"); r.className = "nim-reihe"; r.innerHTML = '<span class="nim-nr">' + (i + 1) + "</span>";
    for (let k = 0; k < v; k++){ const m = document.createElement("button"); m.type = "button"; m.className = "nim-m" + (sel && sel[0] === i && k >= v - sel[1] ? " sel" : ""); m.textContent = "🪙"; m.setAttribute("aria-label", "Reihe " + (i + 1) + ", Münze " + (k + 1));
      m.onclick = () => { if (over || busy) return; sel = [i, v - k]; render(); say("Reihe " + (i + 1) + ": " + (v - k) + " Münze" + (v - k > 1 ? "n" : "") + " markiert – „Nehmen“ drücken."); }; r.append(m); }
    b.append(r);
  });
  $("#nehmen").disabled = !sel || over || busy;
  $("#info").textContent = over ? "" : name(turn) + (mode === "ki" && turn === 0 ? " bist dran" : " ist dran");
}
$("#nehmen").onclick = () => { if (sel && !over && !busy) nimm(sel[0], sel[1]); };
$("#neu").onclick = neu; $("#modus").onchange = neu; $("#stufe").onchange = neu;
neu();
window.GHNetzSpiel = {art:"duell", namen:["Spieler 1","Spieler 2"], zug:() => over ? -1 : turn, neu:() => { $("#modus").value = "zwei"; neu(); }};
})();
