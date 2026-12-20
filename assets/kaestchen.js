/* Kästchen (Käsekästchen) – abwechselnd Striche ziehen; wer ein Kästchen schließt, bekommt es und ist nochmal dran. */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
let N, lines, owner, boxSides, boxOwner, lineBoxes, boxLines, turn, mode, level, human, punkte, over, busy, gen = 0, last = -1;
const say = t => $("#status").textContent = t;
const SYMB = ["💶", "🪙"];
function aufbauen(){
  N = +$("#groesse").value; lines = []; lineBoxes = []; boxLines = Array.from({length:N*N}, () => []);
  for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++){ const id = lines.length; lines.push([c, r, c + 1, r]); const bx = []; if (r > 0) bx.push((r - 1) * N + c); if (r < N) bx.push(r * N + c); lineBoxes.push(bx); bx.forEach(b => boxLines[b].push(id)); }
  for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++){ const id = lines.length; lines.push([c, r, c, r + 1]); const bx = []; if (c > 0) bx.push(r * N + c - 1); if (c < N) bx.push(r * N + c); lineBoxes.push(bx); bx.forEach(b => boxLines[b].push(id)); }
}
function neu(){
  gen++; mode = $("#modus").value; level = $("#stufe").value; human = +$("#farbe").value; $("#kiopts").hidden = mode !== "ki";
  aufbauen(); owner = Array(lines.length).fill(0); boxSides = Array(N*N).fill(0); boxOwner = Array(N*N).fill(0); turn = 1; punkte = [0, 0, 0]; over = false; busy = false; last = -1;
  say(mode === "ki" ? "Ziehe einen Strich zwischen zwei Punkten. Wer ein Kästchen schließt, ist nochmal dran." : "Spieler 1 (💶) beginnt.");
  render(); weiter();
}
const frei = () => owner.map((o, i) => o ? -1 : i).filter(i => i >= 0);
const gewinnt = l => lineBoxes[l].filter(b => boxSides[b] === 3).length;
const gibtDritte = l => lineBoxes[l].some(b => boxSides[b] === 2);
function zieh(l){
  owner[l] = turn; last = l; let g = 0;
  for (const b of lineBoxes[l]){ boxSides[b]++; if (boxSides[b] === 4){ boxOwner[b] = turn; punkte[turn]++; g++; } }
  if (punkte[1] + punkte[2] === N * N){ over = true; render(); return ende(); }
  if (!g) turn = 3 - turn;
  render(); weiter();
}
function ende(){
  const [, a, b] = punkte;
  if (mode === "ki"){ const ich = punkte[human], pc = punkte[3 - human]; say(ich > pc ? "Gewonnen " + ich + ":" + pc + "! 🎉" : ich < pc ? "Der Computer gewinnt " + pc + ":" + ich + "." : "Unentschieden " + ich + ":" + pc + ".");
    if (ich > pc && window.GHKonto){ try { const n = (+localStorage.getItem("gh-kaestchen") || 0) + 1; localStorage.setItem("gh-kaestchen", n); GHKonto.score("kaestchen-siege", n, "max"); } catch(e){} } }
  else say(a === b ? "Unentschieden " + a + ":" + b + "." : "Spieler " + (a > b ? 1 : 2) + " gewinnt " + Math.max(a, b) + ":" + Math.min(a, b) + "! 🎉");
}
function weiter(){
  if (over) return;
  if (mode === "ki" && turn !== human){ busy = true; const g = gen; say("Computer überlegt …"); setTimeout(() => { if (g !== gen || over) return; const l = kiZug(); busy = false; zieh(l); }, 450); }
  else say(mode === "ki" ? "Du bist dran." : "Spieler " + turn + " (" + SYMB[turn - 1] + ") ist dran.");
}
/* ----- Computer ----- */
function kette(l0){ // Anzahl Kästchen, die der Gegner nach Zug l0 nacheinander schließen kann
  const s = boxSides.slice(), o = owner.slice(); let n = 0; const q = [l0];
  o[l0] = 1; for (const b of lineBoxes[l0]) s[b]++;
  for (;;){ let b = -1; for (let i = 0; i < s.length; i++) if (s[i] === 3){ b = i; break; } if (b < 0) break;
    const l = boxLines[b].find(x => !o[x]); o[l] = 1; n++; for (const bb of lineBoxes[l]) s[bb]++; void q; }
  return n;
}
function loeser(){ // exakte Endspiel-Suche (Negamax mit Merken), nur bei wenigen freien Strichen
  const fr = frei(), idx = new Map(fr.map((l, i) => [l, i])), memo = new Map(), s = boxSides.slice();
  function f(mask){ if (memo.has(mask)) return memo.get(mask); let best = -1e9, any = false;
    for (let i = 0; i < fr.length; i++){ if (mask & (1 << i)) continue; any = true; const l = fr[i]; let g = 0; for (const b of lineBoxes[l]){ s[b]++; if (s[b] === 4) g++; }
      const v = g ? g + f(mask | (1 << i)) : -f(mask | (1 << i)); for (const b of lineBoxes[l]) s[b]--; if (v > best) best = v; }
    if (!any) best = 0; memo.set(mask, best); return best; }
  let best = fr[0], bv = -1e9;
  for (let i = 0; i < fr.length; i++){ const l = fr[i]; let g = 0; for (const b of lineBoxes[l]){ s[b]++; if (s[b] === 4) g++; } const v = g ? g + f(1 << i) : -f(1 << i); for (const b of lineBoxes[l]) s[b]--; if (v > bv){ bv = v; best = l; } }
  void idx; return best;
}
function kiZug(){
  const fr = frei(), rnd = a => a[Math.floor(Math.random() * a.length)];
  const fang = fr.filter(l => gewinnt(l) > 0), sicher = fr.filter(l => !gibtDritte(l) && !gewinnt(l));
  if (level === "leicht") return fang.length && Math.random() < .5 ? rnd(fang) : rnd(fr);
  if ((level === "extrem" && fr.length <= 16) || (level === "schwer" && fr.length <= 11)) return loeser();
  if (fang.length){ // erst sichere Fänge
    if (level !== "mittel" && !sicher.length){ const ohne = fang.filter(l => !gibtDritte(l)); if (ohne.length) return ohne[0]; }
    return fang[0]; }
  if (sicher.length) return rnd(sicher);
  if (level === "mittel") return rnd(fr);
  let best = fr[0], bv = 1e9; for (const l of fr){ const k = kette(l); if (k < bv){ bv = k; best = l; } } return best;
}
/* ----- Darstellung ----- */
function render(){
  const S = 60, P = 24, W = N * S + 2 * P, svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + W); svg.setAttribute("class", "ks-svg");
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  boxOwner.forEach((o, b) => { if (!o) return; const r = Math.floor(b / N), c = b % N; svg.append(mk("rect", {x:P + c*S + 4, y:P + r*S + 4, width:S - 8, height:S - 8, rx:6, fill:o === 1 ? "rgba(59,130,246,.35)" : "rgba(245,158,11,.35)"})); const t = mk("text", {x:P + c*S + S/2, y:P + r*S + S/2 + 9, "text-anchor":"middle", "font-size":26}); t.textContent = SYMB[o - 1]; svg.append(t); });
  lines.forEach(([x1, y1, x2, y2], l) => {
    const pos = {x1:P + x1*S, y1:P + y1*S, x2:P + x2*S, y2:P + y2*S};
    if (!owner[l] && !over){ const h = mk("line", Object.assign({class:"ks-hit"}, pos)); h.addEventListener("click", () => { if (busy || over || owner[l] || (mode === "ki" && turn !== human)) return; zieh(l); }); svg.append(h); }
    svg.append(mk("line", Object.assign({class:"ks-linie" + (owner[l] ? " p" + owner[l] : "") + (l === last ? " neu" : "")}, pos)));
  });
  for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) svg.append(mk("circle", {cx:P + c*S, cy:P + r*S, r:6, fill:"#fff", "pointer-events":"none"}));
  const b = $("#brett"); b.innerHTML = ""; b.append(svg);
  const n1 = mode === "ki" ? (human === 1 ? "Du" : "Computer") : "Spieler 1", n2 = mode === "ki" ? (human === 2 ? "Du" : "Computer") : "Spieler 2";
  $("#punkte").innerHTML = '<span class="' + (turn === 1 && !over ? "an" : "") + '">💶 ' + n1 + ": " + punkte[1] + '</span><span class="' + (turn === 2 && !over ? "an" : "") + '">🪙 ' + n2 + ": " + punkte[2] + "</span>";
}
$("#neu").onclick = neu; ["#modus", "#stufe", "#farbe", "#groesse"].forEach(s => $(s).onchange = neu);
neu();
window.GHNetzSpiel = {art:"duell", namen:["💶 Euro","🪙 Bitcoin"], zug:() => over ? -1 : turn - 1, neu:() => { $("#modus").value = "zwei"; neu(); }};
})();
