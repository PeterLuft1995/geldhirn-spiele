/* Fünf Würfel – Würfelspiel mit 13 Feldern gegen den Computer, optional mit Spielgeld-Einsatz */
(function(){
"use strict";
const $ = s => document.querySelector(s), G = window.GHChips;
const F = [["e1","Einser"],["e2","Zweier"],["e3","Dreier"],["e4","Vierer"],["e5","Fünfer"],["e6","Sechser"],["p3","Dreierpasch"],["p4","Viererpasch"],["fh","Full House"],["ks","Kleine Straße"],["gs","Große Straße"],["f5","Fünf gleiche"],["ch","Chance"]];
const AUGEN = ["","⚀","⚁","⚂","⚃","⚄","⚅"];
function punkte(k, d){
  const c = [0,0,0,0,0,0,0]; d.forEach(x => c[x]++); const s = d.reduce((a, b) => a + b, 0), mx = Math.max(...c);
  const has = arr => arr.every(x => c[x]);
  switch (k){
    case "e1": case "e2": case "e3": case "e4": case "e5": case "e6": { const n = +k[1]; return c[n] * n; }
    case "p3": return mx >= 3 ? s : 0; case "p4": return mx >= 4 ? s : 0;
    case "fh": return (c.includes(3) && c.includes(2)) || mx === 5 ? 25 : 0;
    case "ks": return has([1,2,3,4]) || has([2,3,4,5]) || has([3,4,5,6]) ? 30 : 0;
    case "gs": return has([1,2,3,4,5]) || has([2,3,4,5,6]) ? 40 : 0;
    case "f5": return mx === 5 ? 50 : 0; case "ch": return s;
  }
}
function total(b){ let o = 0, u = 0; for (const [k] of F){ const v = b[k] || 0; if (k[0] === "e") o += v; else u += v; } return {o, bonus: o >= 63 ? 35 : 0, u, sum: o + (o >= 63 ? 35 : 0) + u}; }
let dice, hold, wurf, B, turn, over, einsatz = 0, busy = false;
const st = $("#status"), say = t => st.textContent = t;
function neu(){ window.__wGen = (window.__wGen || 0) + 1; busy = false;
  einsatz = +$("#einsatzwahl").value;
  if (einsatz && !G.take(einsatz)) return say("Nicht genug Spielgeld für diesen Einsatz.");
  B = [{}, {}]; turn = 0; over = false; runde();
}
function runde(){ dice = [1,1,1,1,1]; hold = [false,false,false,false,false]; wurf = 0; render(); if (turn === 1) setTimeout(ki, 600); else say("Du bist dran: würfeln (bis zu 3 Würfe), Würfel antippen zum Festhalten, dann ein Feld wählen."); }
function roll(){ if (over || turn !== 0 || wurf >= 3 || busy) return; for (let i = 0; i < 5; i++) if (!hold[i]) dice[i] = 1 + Math.floor(Math.random() * 6); wurf++; animate(); }
function animate(){ busy = true; const el = document.querySelectorAll(".wuerfel"); el.forEach((e, i) => { if (!hold[i]) e.classList.add("rollt"); }); setTimeout(() => { busy = false; render(); }, 350); }
function eintragen(p, k){
  if (B[p][k] !== undefined) return; B[p][k] = punkte(k, dice);
  if (Object.keys(B[0]).length === 13 && Object.keys(B[1]).length === 13) return ende();
  turn = 1 - turn; runde();
}
function ende(){
  over = true; const a = total(B[0]).sum, b = total(B[1]).sum; let t;
  if (a > b){ t = "Gewonnen! 🎉 " + a + " zu " + b + "."; if (einsatz) { G.add(einsatz * 2); t += " +" + G.fmt(einsatz * 2); } }
  else if (a === b){ t = "Unentschieden " + a + " zu " + b + "."; if (einsatz) G.add(einsatz); }
  else t = "Der Computer gewinnt " + b + " zu " + a + ".";
  if (window.GHKonto) GHKonto.score("wuerfel-punkte", a, "max");
  try { const r = +localStorage.getItem("gh-wuerfel-rekord") || 0; if (a > r){ localStorage.setItem("gh-wuerfel-rekord", a); t += " Neuer Rekord! 🏆"; } } catch(e){}
  say(t + " Nochmal?"); render();
}
/* Computer: wählt Halten nach Zielkategorie und bestes freies Feld */
function bestFeld(p, d){ let best = null, bv = -Infinity; for (const [k] of F){ if (B[p][k] !== undefined) continue; let v = punkte(k, d);
  const w = k[0] === "e" ? v - (+k[1]) * 3 * .6 : k === "ch" ? v - 22 : k === "f5" ? (v ? 60 : -8) : k === "p3" || k === "p4" ? v - 18 : v ? v + 5 : -(k === "gs" ? 6 : 4);
  if (w > bv){ bv = w; best = k; } } return best; }
function wertBest(p, d){ let bv = -Infinity; for (const [k] of F){ if (B[p][k] !== undefined) continue; const v = punkte(k, d); const w = k[0] === "e" ? v - (+k[1]) * 3 * .6 : k === "ch" ? v - 22 : k === "f5" ? (v ? 60 : -8) : k === "p3" || k === "p4" ? v - 18 : v ? v + 5 : -(k === "gs" ? 6 : 4); if (w > bv) bv = w; } return bv; }
function haltenExtrem(){ let best = null, bv = -Infinity; const N = 160;
  for (let m = 0; m < 32; m++){ let sum = 0; for (let t = 0; t < N; t++){ const d = dice.map((x, i) => m >> i & 1 ? x : 1 + Math.floor(Math.random() * 6)); sum += wertBest(1, d); }
    const v = sum / N; if (v > bv){ bv = v; best = m; } }
  return dice.map((x, i) => !!(best >> i & 1)); }
function haltenKI(){ if ($("#stufe").value === "extrem") return haltenExtrem();
  const c = [0,0,0,0,0,0,0]; dice.forEach(x => c[x]++);
  const st4 = [[1,2,3,4],[2,3,4,5],[3,4,5,6]].find(s => s.every(x => c[x])); const offenS = B[1].ks === undefined || B[1].gs === undefined;
  if (punkte("gs", dice) && B[1].gs === undefined) return [true,true,true,true,true];
  if (st4 && offenS){ const keep = new Set(st4); const used = new Set(); return dice.map(x => { if (keep.has(x) && !used.has(x)){ used.add(x); return true; } return false; }); }
  let n = 6, m = 0; for (let x = 6; x >= 1; x--) if (c[x] > m){ m = c[x]; n = x; }
  if (m >= 2) return dice.map(x => x === n);
  return dice.map(x => x >= 5);
}
function ki(){
  if (over) return; const g0 = window.__wGen || 0; const lv = $("#stufe").value;
  const step = () => {
    for (let i = 0; i < 5; i++) if (!hold[i]) dice[i] = 1 + Math.floor(Math.random() * 6); wurf++; render();
    if (wurf < 3 && !(punkte("f5", dice) && B[1].f5 === undefined)){ hold = lv === "leicht" && Math.random() < .5 ? dice.map(() => Math.random() < .4) : haltenKI(); if (hold.every(x => x) && wurf < 3){ /* fertig */ } else { render(); return setTimeout(step, 700); } }
    const k = lv === "leicht" && Math.random() < .3 ? F.map(f => f[0]).find(k => B[1][k] === undefined) : bestFeld(1, dice);
    say("Computer trägt " + F.find(f => f[0] === k)[1] + " ein: " + punkte(k, dice) + " Punkte."); setTimeout(() => { if (g0 === (window.__wGen || 0)) eintragen(1, k); }, 900);
  };
  say("Computer würfelt …"); setTimeout(() => { if (g0 === (window.__wGen || 0)) step(); }, 500);
}
function render(){
  const w = $("#wuerfelfeld"); w.innerHTML = "";
  dice.forEach((d, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "wuerfel" + (hold[i] ? " halten" : ""); b.textContent = wurf ? AUGEN[d] : "🎲"; b.setAttribute("aria-label", "Würfel " + d + (hold[i] ? ", gehalten" : ""));
    b.onclick = () => { if (turn === 0 && wurf && wurf < 3 && !over){ hold[i] = !hold[i]; render(); } }; w.append(b); });
  $("#wurfen").disabled = over || turn !== 0 || wurf >= 3; $("#wurfen").textContent = "🎲 Würfeln (" + (3 - wurf) + " übrig)";
  const t = $("#tabelle"); let h = "<tr><th>Feld</th><th>Du</th><th>Computer</th></tr>";
  F.forEach(([k, name], i) => { const mine = B[0][k], pc = B[1][k], frei = mine === undefined && turn === 0 && wurf && !over;
    h += `<tr${i === 6 ? ' class="trenn"' : ''}><td>${name}</td><td>${mine !== undefined ? mine : frei ? `<button type="button" class="eintr" data-k="${k}">${punkte(k, dice)}</button>` : ""}</td><td>${pc !== undefined ? pc : ""}</td></tr>`;
    if (i === 5){ const a = total(B[0]), b = total(B[1]); h += `<tr class="sum"><td>Bonus (ab 63)</td><td>${a.o}/63 ${a.bonus ? "+35" : ""}</td><td>${b.o}/63 ${b.bonus ? "+35" : ""}</td></tr>`; } });
  h += `<tr class="sum"><td>Gesamt</td><td>${total(B[0]).sum}</td><td>${total(B[1]).sum}</td></tr>`;
  t.innerHTML = h; t.querySelectorAll(".eintr").forEach(b => b.onclick = () => eintragen(0, b.dataset.k));
}
$("#wurfen").onclick = roll; $("#neu").onclick = neu;
B = [{}, {}]; turn = 0; over = true; dice = [1,1,1,1,1]; hold = [false,false,false,false,false]; wurf = 0; render(); say("Wähle Stärke und Einsatz und tippe auf „Neues Spiel“.");
window.GeldhirnWuerfel = {punkte};
})();
