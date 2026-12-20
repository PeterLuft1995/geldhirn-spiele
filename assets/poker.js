/* Texas Hold'em gegen 3 Computergegner – nur Spielgeld (Buy-in vom Spielgeld-Konto, Rest geht zurück). */
(function(){
"use strict";
const $ = s => document.querySelector(s), K = window.GHKarten, G = window.GHChips;
const RANKS = ["2","3","4","5","6","7","8","9","10","B","D","K","A"], RV = r => RANKS.indexOf(r) + 2;
const NAMEN = ["Bulli 🐂", "Bärbel 🐻", "Sparfuchs 🦊"];
const HAND = ["Höchste Karte","Ein Paar","Zwei Paare","Drilling","Straße","Flush","Full House","Vierling","Straight Flush"];
/* ---- Bewertung ---- */
function eval5(cs){
  const v = cs.map(c => RV(c.r)).sort((a, b) => b - a), fl = cs.every(c => c.s === cs[0].s);
  let uniq = [...new Set(v)], st = 0;
  if (uniq.length === 5){ if (v[0] - v[4] === 4) st = v[0]; else if (v.join() === "14,5,4,3,2") st = 5; }
  const cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const grp = Object.entries(cnt).map(([k, n]) => [n, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  let cat, kick;
  if (st && fl){ cat = 8; kick = [st]; }
  else if (grp[0][0] === 4){ cat = 7; kick = grp.map(g => g[1]); }
  else if (grp[0][0] === 3 && grp[1][0] === 2){ cat = 6; kick = grp.map(g => g[1]); }
  else if (fl){ cat = 5; kick = v; }
  else if (st){ cat = 4; kick = [st]; }
  else if (grp[0][0] === 3){ cat = 3; kick = grp.map(g => g[1]); }
  else if (grp[0][0] === 2 && grp[1][0] === 2){ cat = 2; kick = grp.map(g => g[1]); }
  else if (grp[0][0] === 2){ cat = 1; kick = grp.map(g => g[1]); }
  else { cat = 0; kick = v; }
  let sc = cat; for (let i = 0; i < 5; i++) sc = sc * 15 + (kick[i] || 0);
  return sc;
}
function best(cs){ let b = -1; const n = cs.length; for (let a = 0; a < n; a++) for (let c = a + 1; c < n; c++){ const five = cs.filter((_, i) => i !== a && i !== c); if (n === 7){ const s = eval5(five); if (s > b) b = s; } } if (n === 5) return eval5(cs); if (n === 6){ for (let a = 0; a < 6; a++){ const s = eval5(cs.filter((_, i) => i !== a)); if (s > b) b = s; } } return b; }
const catOf = sc => Math.floor(sc / Math.pow(15, 5));
function equity(hole, board, nOpp, sims){ // Monte-Carlo-Gewinnchance
  const used = new Set(hole.concat(board).map(c => c.r + c.s)); const rest = []; for (const s of K.SUITS) for (const r of RANKS) if (!used.has(r + s)) rest.push({r, s});
  let w = 0;
  for (let t = 0; t < sims; t++){
    const d = K.shuffle(rest.slice()); let k = 0; const bd = board.concat(d.slice(k, k + 5 - board.length)); k += 5 - board.length;
    const me = best(hole.concat(bd)); let win = 1;
    for (let o = 0; o < nOpp; o++){ const oh = [d[k++], d[k++]]; const os = best(oh.concat(bd)); if (os > me){ win = 0; break; } if (os === me) win = Math.min(win, .5); }
    w += win;
  }
  return w / sims;
}
/* ---- Spielzustand ---- */
const BUYIN = 500, SB = 5, BB = 10;
let P = [], deck, board, pot, dealer = 0, cur, toCall, lastRaise, phase, aktiv = false, level, handNr = 0;
const st = $("#status"); const say = t => st.textContent = t;
function sitzen(){
  level = $("#stufe").value;
  if (aktiv) return;
  if (!G.take(BUYIN)) return say("Für den Tisch brauchst du " + G.fmt(BUYIN) + " Spielgeld." + (G.canRefill() ? " Hol dir den täglichen Nachschub!" : ""));
  P = [{n:"Du", ch:BUYIN, me:true}].concat(NAMEN.map(n => ({n, ch:BUYIN, me:false}))); aktiv = true; dealer = Math.floor(Math.random() * 4);
  $("#sitzen").hidden = true; $("#aufstehen").hidden = false; neueHand();
}
function aufstehen(){ if (!aktiv) return; const r = P[0].ch; if (r > 0) G.add(r); aktiv = false; $("#sitzen").hidden = false; $("#aufstehen").hidden = true; say("Du stehst mit " + G.fmt(r) + " auf. Das Spielgeld ist wieder auf deinem Konto."); phase = "aus"; render(); }
function neueHand(){
  P.forEach(p => { if (!p.me && p.ch < BB){ p.ch = BUYIN; } });
  if (P[0].ch < BB){ aktiv = false; $("#sitzen").hidden = false; $("#aufstehen").hidden = true; say("Deine Chips am Tisch sind weg. Neu hinsetzen?"); phase = "aus"; render(); return; }
  handNr++; deck = K.deck(RANKS).filter(c => c.r !== "JK"); board = []; pot = 0;
  P.forEach(p => { p.hole = [deck.pop(), deck.pop()]; p.fold = false; p.bet = 0; p.tot = 0; p.allin = false; p.acted = false; });
  dealer = (dealer + 1) % 4; const sb = (dealer + 1) % 4, bb = (dealer + 2) % 4;
  blind(sb, SB); blind(bb, BB); toCall = BB; lastRaise = BB; phase = "preflop"; cur = (bb + 1) % 4;
  say("Neue Hand. Du hast " + P[0].hole.map(c => c.r + c.s).join(" ") + "."); render(); weiter();
}
function blind(i, a){ const x = Math.min(a, P[i].ch); P[i].ch -= x; P[i].bet += x; P[i].tot += x; pot += x; if (!P[i].ch) P[i].allin = true; }
const imSpiel = () => P.filter(p => !p.fold);
const kannHandeln = () => P.filter(p => !p.fold && !p.allin);
function act(i, what, amt){
  const p = P[i], need = toCall - p.bet; let txt;
  if (what === "fold"){ p.fold = true; txt = "steigt aus"; }
  else if (what === "call"){ const x = Math.min(need, p.ch); p.ch -= x; p.bet += x; p.tot += x; pot += x; if (!p.ch) p.allin = true; txt = x ? (p.allin ? "geht all-in (" + x + ")" : "geht mit (" + x + ")") : "schiebt"; }
  else { // raise: amt = neuer Gesamteinsatz dieser Runde
    let ziel = Math.min(amt, p.bet + p.ch); const x = ziel - p.bet; p.ch -= x; p.bet = ziel; p.tot += x; pot += x; if (!p.ch) p.allin = true;
    if (ziel > toCall){ lastRaise = Math.max(lastRaise, ziel - toCall); toCall = ziel; P.forEach((q, k) => { if (k !== i) q.acted = false; }); }
    txt = p.allin ? "geht all-in (" + ziel + ")" : "erhöht auf " + ziel;
  }
  p.acted = true; logz(p.n + " " + txt);
  if (imSpiel().length === 1) return showdown();
  cur = (i + 1) % 4; weiter();
}
function rundeFertig(){ return kannHandeln().every(p => p.acted && p.bet === toCall) || kannHandeln().length === 0 || (kannHandeln().length === 1 && kannHandeln()[0].bet >= toCall && imSpiel().filter(p => p.allin).every(q => q.bet <= toCall)); }
function weiter(){
  render();
  if (rundeFertig()){
    P.forEach(p => { p.bet = 0; p.acted = false; }); toCall = 0; lastRaise = BB;
    if (phase === "preflop"){ board.push(deck.pop(), deck.pop(), deck.pop()); phase = "flop"; }
    else if (phase === "flop"){ board.push(deck.pop()); phase = "turn"; }
    else if (phase === "turn"){ board.push(deck.pop()); phase = "river"; }
    else return showdown();
    cur = (dealer + 1) % 4; render();
    if (kannHandeln().length <= 1) return setTimeout(weiter, 700);
  }
  let guard = 0; while ((P[cur].fold || P[cur].allin) && guard++ < 5) cur = (cur + 1) % 4;
  if (P[cur].me){ say("Du bist dran – " + (toCall - P[0].bet > 0 ? "mitgehen: " + (toCall - P[0].bet) : "schieben oder setzen") + "."); render(); return; }
  setTimeout(() => ki(cur), 650);
}
function ki(i){
  const p = P[i], need = toCall - p.bet, opp = imSpiel().length - 1;
  const eq = equity(p.hole, board, Math.max(1, opp), level === "leicht" ? 60 : level === "mittel" ? 150 : level === "schwer" ? 300 : 700);
  const potOdds = need / (pot + need || 1), r = Math.random(), mut = level === "leicht" ? .25 : level === "mittel" ? .12 : level === "schwer" ? .08 : .05;
  const stark = eq > (opp >= 2 ? .5 : .65);
  if (need === 0){
    if (stark && r < .7 || r < mut) return act(i, "raise", toCall + Math.max(BB, Math.round(pot * (.5 + Math.random() * .5))));
    return act(i, "call");
  }
  if (eq < potOdds - (level === "leicht" ? -.1 : .02) && r > mut) return act(i, "fold");
  if (level === "extrem" && eq > .8 && p.ch > need) return act(i, "raise", toCall + Math.max(lastRaise, Math.round(pot * .9)));
  if (stark && r < .45 && p.ch > need) return act(i, "raise", toCall + Math.max(lastRaise, Math.round(pot * .6)));
  return act(i, "call");
}
function showdown(){
  phase = "showdown"; while (board.length < 5) board.push(deck.pop());
  const live = imSpiel(); const sc = new Map(live.map(p => [p, live.length > 1 ? best(p.hole.concat(board)) : 0]));
  // Seitentöpfe
  const levels = [...new Set(P.map(p => p.tot).filter(x => x > 0))].sort((a, b) => a - b); let prev = 0; const ausz = new Map();
  for (const L of levels){
    const beitr = P.filter(p => p.tot >= L).length, topf = (L - prev) * beitr; prev = L;
    const ber = live.filter(p => p.tot >= L); if (!ber.length) continue;
    const top = Math.max(...ber.map(p => sc.get(p))), win = ber.filter(p => sc.get(p) === top);
    win.forEach((w, k) => ausz.set(w, (ausz.get(w) || 0) + Math.floor(topf / win.length) + (k === 0 ? topf % win.length : 0)));
  }
  const txt = []; ausz.forEach((v, p) => { p.ch += v; txt.push(p.n + " gewinnt " + v + (live.length > 1 ? " mit " + HAND[catOf(sc.get(p))] : "")); });
  pot = 0; say(txt.join(" · ") + ". Nächste Hand …"); logz(txt.join(" · ")); render(true);
  if (P[0].ch > 0 && window.GHKonto) GHKonto.score("poker-chips", P[0].ch, "max");
  setTimeout(() => { if (aktiv) neueHand(); }, 3500);
}
function logz(t){ const l = $("#log"); const d = document.createElement("div"); d.textContent = t; l.prepend(d); while (l.children.length > 30) l.lastChild.remove(); }
function render(zeigen){
  const t = $("#gegnerbox"); t.innerHTML = "";
  P.slice(1).forEach((p, k) => { const i = k + 1, d = document.createElement("div"); d.className = "spieler" + (cur === i && phase !== "showdown" && aktiv ? " dran" : "") + (p.fold ? " raus" : "");
    d.innerHTML = "<b>" + p.n + (dealer === i ? " Ⓓ" : "") + "</b> <small>" + p.ch + (p.bet ? " · Einsatz " + p.bet : "") + (p.fold ? " · raus" : p.allin ? " · all-in" : "") + "</small>";
    const f = document.createElement("div"); f.className = "faecher offen"; (p.hole || []).forEach(c => f.append(K.cardEl(c, {back: !(zeigen && !p.fold), button:false}))); d.append(f); t.append(d); });
  const m = $("#mitte"); m.innerHTML = ""; board.forEach(c => m.append(K.cardEl(c, {button:false})));
  const info = document.createElement("div"); info.className = "mitte-info"; info.innerHTML = "Pot: <b>" + pot + "</b>"; m.append(info);
  const h = $("#hand"); h.innerHTML = ""; (P[0] && P[0].hole || []).forEach(c => h.append(K.cardEl(c, {button:false})));
  $("#meinstack").textContent = P[0] ? P[0].ch + (P[0].bet ? " (Einsatz " + P[0].bet + ")" : "") + (dealer === 0 ? " Ⓓ" : "") : "–";
  const dran = aktiv && P[0] && cur === 0 && !P[0].fold && !P[0].allin && phase !== "showdown" && phase !== "aus";
  const need = P[0] ? toCall - P[0].bet : 0;
  $("#fold").disabled = !dran; $("#call").disabled = !dran; $("#raise").disabled = !dran || (P[0] && P[0].ch <= need);
  $("#call").textContent = need > 0 ? "Mitgehen " + Math.min(need, P[0].ch) : "Schieben";
  const r = $("#raisebetrag"); if (P[0]){ const min = toCall + Math.max(lastRaise, BB), max = P[0].bet + P[0].ch; r.min = Math.min(min, max); r.max = max; if (+r.value < +r.min || +r.value > max) r.value = r.min; $("#raisewert").textContent = r.value; }
  if (P[0] && board.length >= 3 && P[0].hole){ $("#meinblatt").textContent = HAND[catOf(best(P[0].hole.concat(board)))]; } else $("#meinblatt").textContent = "";
}
$("#sitzen").onclick = sitzen; $("#aufstehen").onclick = aufstehen;
$("#fold").onclick = () => act(0, "fold"); $("#call").onclick = () => act(0, "call");
$("#raise").onclick = () => act(0, "raise", +$("#raisebetrag").value);
$("#raisebetrag").oninput = e => $("#raisewert").textContent = e.target.value;
window.addEventListener("beforeunload", () => { if (aktiv && P[0].ch > 0){ G.add(P[0].ch); aktiv = false; } });
say("Setz dich an den Tisch (Buy-in " + G.fmt(BUYIN) + " Spielgeld). Blinds 5/10.");
window.GeldhirnPoker = {eval5, best, equity};
})();
