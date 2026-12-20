/* Geldhirn Spiele – Mühle (9 Steine, Setzen – Ziehen – Springen) */
(function(){
"use strict";
const $ = s => document.querySelector(s);
// 24 Punkte: Koordinaten in einem 0..6 Raster
const P = [[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]];
const MILLS = [[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]];
const ADJ = [[1,9],[0,2,4],[1,14],[4,10],[1,3,5,7],[4,13],[7,11],[4,6,8],[7,12],[0,10,21],[3,9,11,18],[6,10,15],[8,13,17],[5,12,14,20],[2,13,23],[11,16],[15,17,19],[12,16],[10,19],[16,18,20,22],[13,19],[9,22],[19,21,23],[14,22]];
let theme = "geld"; try { theme = localStorage.getItem("gh-spiele-design") || "geld"; } catch(e){} if (window.GHThema && GHThema.aktiv()) theme = GHThema.t;
const opp = c => c === "w" ? "b" : "w";
function startPos(){ return {b:Array(24).fill("."), turn:"w", hand:{w:9, b:9}, onB:{w:0, b:0}}; }
const inMill = (b, i) => b[i] !== "." && MILLS.some(m => m.includes(i) && m.every(k => b[k] === b[i]));
function removable(b, col){ // Steine von col, die geschlagen werden dürfen
  const all = []; for (let i = 0; i < 24; i++) if (b[i] === col) all.push(i);
  const free = all.filter(i => !inMill(b, i)); return free.length ? free : all;
}
function phase(st, col){ return st.hand[col] > 0 ? "setzen" : (st.onB[col] === 3 ? "springen" : "ziehen"); }
function moves(st){ // {from,to,rem}
  const col = st.turn, b = st.b, out = [], ph = phase(st, col);
  const base = [];
  if (ph === "setzen"){ for (let i = 0; i < 24; i++) if (b[i] === ".") base.push({from:-1, to:i}); }
  else for (let i = 0; i < 24; i++){ if (b[i] !== col) continue; const ts = ph === "springen" ? [...Array(24).keys()] : ADJ[i]; for (const t of ts) if (b[t] === ".") base.push({from:i, to:t}); }
  for (const m of base){
    const nb = b.slice(); if (m.from >= 0) nb[m.from] = "."; nb[m.to] = col;
    if (MILLS.some(ml => ml.includes(m.to) && ml.every(k => nb[k] === col))){ for (const r of removable(nb, opp(col))) out.push({from:m.from, to:m.to, rem:r}); if (!removable(nb, opp(col)).length) out.push({from:m.from, to:m.to, rem:-1}); }
    else out.push({from:m.from, to:m.to, rem:-1});
  }
  return out;
}
function apply(st, m){
  const col = st.turn, b = st.b.slice(), hand = Object.assign({}, st.hand), onB = Object.assign({}, st.onB);
  if (m.from < 0){ hand[col]--; onB[col]++; } else b[m.from] = ".";
  b[m.to] = col; if (m.rem >= 0){ b[m.rem] = "."; onB[opp(col)]--; }
  return {b, turn:opp(col), hand, onB};
}
function lost(st){ const c = st.turn; if (st.hand[c] === 0 && st.onB[c] < 3) return true; return moves(st).length === 0; }
function evaluate(st, col){
  const o = opp(col); let s = (st.onB[col] + st.hand[col] - st.onB[o] - st.hand[o]) * 100;
  for (const m of MILLS){ const a = m.filter(k => st.b[k] === col).length, z = m.filter(k => st.b[k] === o).length, e = 3 - a - z;
    if (a === 3) s += 12; if (z === 3) s -= 12; if (a === 2 && e === 1) s += 18; if (z === 2 && e === 1) s -= 18; }
  if (st.hand[col] === 0 && st.onB[col] > 3){ let mob = 0; for (let i = 0; i < 24; i++) if (st.b[i] === col) mob += ADJ[i].filter(t => st.b[t] === ".").length; s += mob * 2; }
  return s;
}
function search(st, depth, a, bt, col){
  if (lost(st)) return st.turn === col ? -100000 - depth : 100000 + depth;
  if (depth === 0) return evaluate(st, col);
  const ms = moves(st); ms.sort((x, y) => (y.rem >= 0) - (x.rem >= 0));
  if (st.turn === col){ let v = -1e9; for (const m of ms){ v = Math.max(v, search(apply(st, m), depth - 1, a, bt, col)); a = Math.max(a, v); if (a >= bt) break; } return v; }
  let v = 1e9; for (const m of ms){ v = Math.min(v, search(apply(st, m), depth - 1, a, bt, col)); bt = Math.min(bt, v); if (a >= bt) break; } return v;
}
function bestMove(st, level){
  const ms = moves(st); if (!ms.length) return null;
  if (level === "leicht" && Math.random() < .55) return ms[Math.floor(Math.random() * ms.length)];
  let depth = level === "leicht" ? 1 : level === "mittel" ? 2 : level === "schwer" ? 4 : 5;
  if (level === "schwer" && phase(st, st.turn) === "springen") depth = 3;
  if (level === "extrem" && phase(st, st.turn) === "springen") depth = 4;
  let best = null, bv = -1e12; const noise = level === "extrem" ? 0 : level === "schwer" ? 1 : 12;
  for (const m of ms){ const v = search(apply(st, m), depth - 1, -1e9, 1e9, st.turn) + Math.random() * noise; if (v > bv){ bv = v; best = m; } }
  return best;
}
/* ---------- Oberfläche ---------- */
let gen = 0, passCount = 0; let S = startPos(), mode = "zwei", level = "mittel", human = "w", sel = -1, pending = null, over = false, busy = false, hist = [], last = [];
const statusEl = $("#status"), svg = $("#muehle-svg");
const X = v => 6 + v * 14.67;
function render(){
  const ms = over || (mode === "ki" && S.turn !== human) ? [] : moves(S), ph = phase(S, S.turn);
  let ziel = new Set(), weg = new Set();
  if (pending) ms.filter(m => m.from === pending.from && m.to === pending.to).forEach(m => weg.add(m.rem));
  else if (ph === "setzen") ms.forEach(m => ziel.add(m.to));
  else if (sel >= 0) ms.filter(m => m.from === sel).forEach(m => ziel.add(m.to));
  let h = '<rect x="0" y="0" width="100" height="100" fill="none"/>';
  const ln = (a, b2) => `<line x1="${X(P[a][0])}" y1="${X(P[a][1])}" x2="${X(P[b2][0])}" y2="${X(P[b2][1])}" stroke="#0B1F45" stroke-width="1.1"/>`;
  for (let i = 0; i < 24; i++) for (const j of ADJ[i]) if (j > i) h += ln(i, j);
  for (let i = 0; i < 24; i++){
    const [x, y] = P[i], cx = X(x), cy = X(y), v = pending && pending.to === i ? S.turn : (pending && pending.from === i ? "." : S.b[i]);
    const cls = "mp" + (ziel.has(i) ? " ziel" : "") + (weg.has(i) ? " weg" : "") + (i === sel ? " sel" : "");
    h += `<g class="${cls}" data-i="${i}"><circle class="ring" cx="${cx}" cy="${cy}" r="5.2" fill="transparent"/>`;
    if (v === ".") h += `<circle class="dot" cx="${cx}" cy="${cy}" r="1.5"/>`;
    else if ((theme === "krypto" || theme === "aktien") && window.GHThema){ const i = v === "w" ? 0 : 1, k = GHThema.kurz(i); h += `<circle cx="${cx}" cy="${cy}" r="4.7" fill="${GHThema.farbe(i)}" stroke="${last.includes(i) ? "#F5B301" : "#fff"}" stroke-width="${last.includes(i) ? 1.3 : .6}"/><text x="${cx}" y="${cy + 1.2}" text-anchor="middle" font-size="${k.length > 3 ? 2.6 : 3.2}" font-weight="900" fill="#fff" font-family="Arial,sans-serif">${k}</text>`; }
    else if (theme === "eigen" && window.GHFiguren){ const f = GHFiguren.load()[v]; h += `<circle cx="${cx}" cy="${cy}" r="4.6" fill="${f.c}" stroke="${last.includes(i) ? "#F5B301" : "#0B1F45"}" stroke-width="${last.includes(i) ? 1.3 : .6}"/><text x="${cx}" y="${cy + 1.9}" text-anchor="middle" font-size="5.2" fill="${GHFiguren.hell(f.c) ? "#111" : "#fff"}" font-weight="800">${f.e.replace(/[<>&]/g, "")}</text>`; }
    else if (theme === "geld") h += `<circle cx="${cx}" cy="${cy}" r="4.6" fill="${v === "w" ? "#F5C542" : "#F7931A"}" stroke="${v === "w" ? "#0A4DB0" : "#3B1F00"}" stroke-width="${last.includes(i) ? 1.3 : .7}"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="none" stroke="${v === "w" ? "#B8860B" : "#8A4A00"}" stroke-width=".35"/><text x="${cx}" y="${cy + 1.75}" text-anchor="middle" font-size="5" font-weight="900" fill="${v === "w" ? "#0A3D91" : "#fff"}" font-family="Arial,sans-serif">${v === "w" ? "€" : "₿"}</text>`;
    else h += `<circle cx="${cx}" cy="${cy}" r="4.3" fill="${v === "w" ? "#fff" : "#1E293B"}" stroke="${v === "w" ? "#64748B" : "#000"}" stroke-width=".7"/>` + (last.includes(i) ? `<circle cx="${cx}" cy="${cy}" r="1.2" fill="#F5B301"/>` : "");
    h += `</g>`;
  }
  svg.innerHTML = h;
  svg.querySelectorAll(".mp").forEach(g => g.addEventListener("click", () => click(+g.dataset.i)));
  for (const c of ["w", "b"]) $("#vorrat-" + c).innerHTML = ((theme === "krypto" || theme === "aktien") && window.GHThema ? "<i class='ge' style='background:" + GHThema.farbe(c === "w" ? 0 : 1) + ";color:#fff;font-size:8px;font-weight:900'>" + GHThema.kurz(c === "w" ? 0 : 1) + "</i>" : theme === "eigen" && window.GHFiguren ? "<i class='ge' style='background:" + GHFiguren.load()[c].c + "'>" + GHFiguren.load()[c].e.replace(/[<>&]/g, "") + "</i>" : theme === "geld" ? "<i class='g" + c + "'>" + (c === "w" ? "€" : "₿") + "</i>" : "<i class='" + c + "'></i>").repeat(S.hand[c]) + (S.hand[c] ? "" : "<small>alle gesetzt</small>");
}
function after(){
  sel = -1; pending = null; const who = S.turn === "w" ? "Weiß" : "Schwarz";
  const zuWenig = S.hand[S.turn] === 0 && S.onB[S.turn] < 3;
  if (!zuWenig && !moves(S).length){ // blockiert: aussetzen statt verlieren
    const T = {b:S.b, turn:opp(S.turn), hand:S.hand, onB:S.onB};
    if (!moves(T).length || passCount >= 2){ over = true; statusEl.textContent = "Beide können nicht mehr ziehen – unentschieden."; render(); return; }
    if (mode === "ki" && S.turn !== human){ statusEl.textContent = who + " kann nicht ziehen und setzt aus."; render(); const g = gen; busy = true; setTimeout(() => { if (g !== gen) return; busy = false; passTurn(true); }, 900); return; }
    statusEl.textContent = who + " kann gerade nicht ziehen – tippe „⏭ Zug überspringen“."; render(); return;
  }
  if (lost(S)){ over = true; statusEl.textContent = who + (S.hand[S.turn] === 0 && S.onB[S.turn] < 3 ? " hat nur noch 2 Steine" : " kann nicht mehr ziehen") + " – " + (S.turn === "w" ? "Schwarz" : "Weiß") + " gewinnt! 🎉"; render(); return; }
  const ph = phase(S, S.turn), txt = {setzen:"setzt einen Stein", ziehen:"zieht einen Stein", springen:"darf springen (nur noch 3 Steine)"}[ph];
  statusEl.textContent = who + " " + txt + (mode === "ki" && S.turn !== human ? " (Computer denkt …)" : ""); render();
  if (mode === "ki" && S.turn !== human){ busy = true; const g = gen; setTimeout(() => { if (g !== gen) return; const m = bestMove(S, level); busy = false; if (m) doMove(m); else passTurn(true); }, 450); }
}
function passTurn(auto){ if (over || (!auto && (busy || (mode === "ki" && S.turn !== human)))) return; hist.push({S, last}); passCount++; S = {b:S.b, turn:opp(S.turn), hand:S.hand, onB:S.onB}; last = []; after(); }
function doMove(m){ passCount = 0; hist.push({S, last}); last = [m.to].concat(m.from >= 0 ? [] : []); S = apply(S, m); after(); }
function click(i){
  if (over || busy || (mode === "ki" && S.turn !== human)) return;
  const ms = moves(S);
  if (pending){ const m = ms.find(x => x.from === pending.from && x.to === pending.to && x.rem === i); if (m) doMove(m); return; }
  if (phase(S, S.turn) === "setzen" || sel >= 0){
    const from = phase(S, S.turn) === "setzen" ? -1 : sel, cands = ms.filter(m => m.from === from && m.to === i);
    if (cands.length){ if (cands.length === 1 && cands[0].rem < 0) return doMove(cands[0]); if (cands.length === 1) return doMove(cands[0]);
      pending = {from, to:i}; statusEl.textContent = "Mühle! 🎉 Tippe einen gegnerischen Stein zum Entfernen an."; render(); return; }
  }
  if (S.b[i] === S.turn && phase(S, S.turn) !== "setzen" && ms.some(m => m.from === i)) sel = i; else sel = -1;
  render();
}
function newGame(){ mode = $("#modus").value; level = $("#stufe").value; human = $("#farbe").value; $("#kiopts").hidden = mode !== "ki"; S = startPos(); over = false; busy = false; hist = []; last = []; gen++; passCount = 0; after(); }
$("#neu").onclick = newGame; const dsel = $("#design"); if (dsel){ for (const [v, l] of [["krypto","₿ Krypto (größte Coins)"],["aktien","📈 Aktien (größte Firmen)"]]) if (!dsel.querySelector(`option[value="${v}"]`)){ const o = document.createElement("option"); o.value = v; o.textContent = l; dsel.append(o); } dsel.value = theme; dsel.onchange = () => { theme = dsel.value; try { localStorage.setItem("gh-spiele-design", theme); } catch(e){} if (window.GHThema){ GHThema.set(theme === "krypto" || theme === "aktien" ? theme : "standard"); } if (theme === "eigen" && window.GHFiguren) GHFiguren.editor(render); render(); }; const fb = $("#figbtn"); if (fb) fb.onclick = () => { theme = dsel.value = "eigen"; try { localStorage.setItem("gh-spiele-design", theme); } catch(e){} GHFiguren.editor(render); }; } $("#modus").onchange = () => { $("#kiopts").hidden = $("#modus").value !== "ki"; };
{ const pb = document.createElement("button"); pb.type = "button"; pb.className = "gbtn alt"; pb.id = "passen"; pb.textContent = "⏭ Zug überspringen"; pb.title = "Wenn nichts mehr geht: diesen Zug aussetzen"; pb.onclick = () => passTurn(false); $("#zurueck").after(pb); }
$("#zurueck").onclick = () => { if (busy || !hist.length) return; gen++; passCount = 0; let n = mode === "ki" && S.turn === human && hist.length >= 2 ? 2 : 1; let h; while (n--) h = hist.pop(); S = h.S; last = h.last; over = false; after(); };
newGame();
window.GeldhirnMuehle = {startPos, moves, apply, bestMove, lost};
window.GHNetzSpiel = {art:"duell", namen:["Weiß","Schwarz"], zug:() => over ? -1 : (S.turn === "w" ? 0 : 1), neu:() => { $("#modus").value = "zwei"; $("#modus").onchange(); newGame(); }};
})();
