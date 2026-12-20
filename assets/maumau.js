/* Geldhirn Spiele – Mau-Mau gegen den Computer (7 = 2 ziehen, 8 = aussetzen, Bube = Wunschfarbe) */
(function(){
"use strict";
const $ = s => document.querySelector(s), K = window.GHKarten;
const RANKS = ["7","8","9","10","B","D","K","A"];
const NAMES = ["Bulli 🐂","Bärbel 🐻","Sparfuchs 🦊"];
let mustPassAfterDraw = false;
let P, stock, pile, turn, wish, draw2, skipNext, over, busy, nGeg, level, wins;
try { wins = JSON.parse(localStorage.getItem("gh-maumau") || '{"s":0,"n":0}'); } catch(e){ wins = {s:0, n:0}; }
const st = $("#status"), top = () => pile[pile.length - 1];
function say(t){ st.textContent = t; }
function canPlay(c){
  if (draw2 > 0) return c.r === "7";
  if (c.r === "B") return top().r !== "B";
  const suit = wish || top().s; return c.s === suit || (!wish && c.r === top().r);
}
function take(n, p){ let k = 0; for (let i = 0; i < n; i++){ if (!stock.length && pile.length > 1){ const t = pile.pop(); stock = K.shuffle(pile); pile = [t]; } if (!stock.length) return k; P[p].hand.push(stock.pop()); k++; } return k; }
function newGame(){ window.__mmGen = (window.__mmGen || 0) + 1;
  nGeg = +$("#gegner").value; level = $("#stufe").value;
  stock = K.deck(RANKS); P = [{name:"Du", hand:[]}];
  for (let i = 0; i < nGeg; i++) P.push({name:NAMES[i], hand:[]});
  for (let p = 0; p < P.length; p++) take(5, p);
  pile = [stock.pop()]; while (["7","8","B"].includes(top().r)){ stock.unshift(pile.pop()); pile.push(stock.pop()); }
  turn = 0; wish = null; draw2 = 0; mustPassAfterDraw = false; skipNext = false; over = false; busy = false;
  say("Du fängst an. Lege eine passende Karte oder ziehe."); render();
}
function next(){ turn = (turn + 1) % P.length; if (skipNext){ skipNext = false; const who = P[turn].name; turn = (turn + 1) % P.length; say(who + " muss aussetzen (8)."); } }
function play(p, idx, wishSuit){
  const c = P[p].hand.splice(idx, 1)[0]; pile.push(c); wish = null;
  if (c.r === "7") draw2 += 2; if (c.r === "8") skipNext = true; if (c.r === "B") wish = wishSuit;
  const name = P[p].name, txt = name + (p ? " legt " : " legst ") + (K.SNAME[c.s] + " " + c.r) + (c.r === "B" ? " – wünscht " + K.SNAME[wish] + " " + wish : "") + ".";
  if (P[p].hand.length === 1) say(txt + " " + (p ? name + " ruft: „Mau!“" : "Mau! 😄"));
  else say(txt);
  if (!P[p].hand.length){ over = true; say(p ? name + " ruft „Mau-Mau!“ und gewinnt. Nochmal?" : "Mau-Mau! 🎉 Du hast gewonnen!"); wins.n++; if (!p) wins.s++; try { localStorage.setItem("gh-maumau", JSON.stringify(wins)); } catch(e){} if (!p && window.GHKonto) window.GHKonto.score("maumau-siege", wins.s, "max"); render(); return; }
  next(); render(); loop();
}
function drawTurn(p){
  if (draw2){ take(draw2, p); say(P[p].name + (p ? " zieht " : " ziehst ") + draw2 + " Karten (7er)."); draw2 = 0; next(); render(); loop(); return; }
  if (!take(1, p)){ say("Keine Karte mehr zum Ziehen – " + (p ? P[p].name + " setzt aus." : "du setzt aus.")); next(); render(); loop(); return; }
  const c = P[p].hand[P[p].hand.length - 1];
  if (p === 0){ if (canPlay(c)){ say("Du hast " + K.SNAME[c.s] + " " + c.r + " gezogen – du kannst sie legen oder „Weiter“ tippen."); mustPassAfterDraw = true; render(); return; } say("Gezogen. Passt nicht – weiter geht's."); next(); render(); loop(); return; }
  if (canPlay(c)){ aiPlayIdx(p, P[p].hand.length - 1); return; }
  say(P[p].name + " zieht eine Karte."); next(); render(); loop();
}
function aiWish(p){ if (level === "extrem"){ const nx = P[(p + 1) % P.length].hand; const sc = s => P[p].hand.filter(c => c.s === s && c.r !== "B").length * 2 - nx.filter(c => c.s === s).length * 3; return K.SUITS.slice().sort((a, b) => sc(b) - sc(a))[0]; } const cnt = {}; for (const c of P[p].hand) if (c.r !== "B") cnt[c.s] = (cnt[c.s] || 0) + 1; let b = K.SUITS[Math.floor(Math.random() * 4)], m = 0; for (const s in cnt) if (cnt[s] > m){ m = cnt[s]; b = s; } return b; }
function aiPlayIdx(p, i){ play(p, i, P[p].hand[i].r === "B" ? aiWish(p) : null); }
function aiMove(p){
  const h = P[p].hand, ok = h.map((c, i) => [c, i]).filter(([c]) => canPlay(c));
  if (!ok.length) return drawTurn(p);
  let pick;
  if (level === "leicht") pick = ok[Math.floor(Math.random() * ok.length)];
  else {
    const nextLen = P[(p + 1) % P.length].hand.length;
    const score = ([c]) => (c.r === "B" ? -5 : 0) + (c.r === "7" && nextLen <= 2 ? 8 : 0) + (c.r === "8" && nextLen <= 2 ? 6 : 0) + h.filter(x => x.s === c.s).length + (["7","8"].includes(c.r) ? 1 : 0) + (h.length <= 2 && c.r === "B" ? 10 : 0) + (level === "extrem" ? (P[(p + 1) % P.length].hand.some(x => x.s === c.s || x.r === c.r || x.r === "B") ? 0 : 7) + (c.r === "7" ? 3 : 0) : 0);
    ok.sort((a, b) => score(b) - score(a)); pick = ok[0];
  }
  aiPlayIdx(p, pick[1]);
}
function loop(){ if (over || turn === 0) return; busy = true; const g = window.__mmGen || 0; setTimeout(() => { if (g !== (window.__mmGen || 0)) return; busy = false; aiMove(turn); }, 900); }
function askWish(){
  return new Promise(res => { const b = $("#wunsch"); b.innerHTML = "<b>Welche Farbe wünschst du dir?</b>";
    for (const s of K.SUITS){ const x = document.createElement("button"); x.type = "button"; x.className = "gbtn alt" + (K.red(s) ? " rotx" : ""); x.textContent = s + " " + K.SNAME[s]; x.onclick = () => { b.hidden = true; res(s); }; b.append(x); }
    b.hidden = false; });
}
async function myClick(i){
  if (over || busy || turn !== 0) return; const c = P[0].hand[i];
  if (mustPassAfterDraw && i !== P[0].hand.length - 1) return say("Nach dem Ziehen darfst du nur die gezogene Karte legen – oder „Weiter“.");
  if (!canPlay(c)) return say(draw2 ? "Eine 7 liegt: lege eine 7 oder ziehe " + draw2 + " Karten." : "Die passt nicht. " + (wish ? "Gewünscht ist " + K.SNAME[wish] + " " + wish + "." : "Gleiche Farbe oder gleicher Wert."));
  mustPassAfterDraw = false;
  let w = null; if (c.r === "B") w = await askWish(); play(0, i, w);
}
function render(){
  const opp = $("#gegnerbox"); opp.innerHTML = "";
  for (let p = 1; p < P.length; p++){ const d = document.createElement("div"); d.className = "spieler" + (turn === p && !over ? " dran" : ""); d.innerHTML = "<b>" + P[p].name + "</b> <small>" + P[p].hand.length + " Karten</small>"; const f = document.createElement("div"); f.className = "faecher"; for (let k = 0; k < Math.min(P[p].hand.length, 12); k++) f.append(K.cardEl(null, {back:true, button:false})); d.append(f); opp.append(d); }
  const mid = $("#mitte"); mid.innerHTML = "";
  const s = K.cardEl(null, {back:true}); s.title = "Karte ziehen"; s.onclick = () => { if (!over && !busy && turn === 0 && !mustPassAfterDraw) drawTurn(0); }; mid.append(s);
  const t = K.cardEl(top(), {button:false}); mid.append(t);
  const info = document.createElement("div"); info.className = "mitte-info"; info.innerHTML = (wish ? "Wunsch: <b class='" + (K.red(wish) ? "rotx" : "") + "'>" + wish + " " + K.SNAME[wish] + "</b><br>" : "") + (draw2 ? "<b>+" + draw2 + " ziehen!</b><br>" : "") + "Stapel: " + stock.length;
  mid.append(info);
  const hand = $("#hand"); hand.innerHTML = "";
  const srt = (a, b) => a.s === b.s ? RANKS.indexOf(a.r) - RANKS.indexOf(b.r) : K.SUITS.indexOf(a.s) - K.SUITS.indexOf(b.s);
  if (mustPassAfterDraw){ const last = P[0].hand.pop(); P[0].hand.sort(srt); P[0].hand.push(last); } else P[0].hand.sort(srt);
  P[0].hand.forEach((c, i) => { const e = K.cardEl(c, {ok: turn === 0 && !over && canPlay(c)}); e.onclick = () => myClick(i); hand.append(e); });
  $("#weiter").hidden = !mustPassAfterDraw;
  $("#bilanz").textContent = wins.s + " Siege aus " + wins.n + " Spielen";
}
$("#weiter").onclick = () => { if (!mustPassAfterDraw) return; mustPassAfterDraw = false; next(); render(); loop(); };
$("#neu").onclick = newGame;
newGame();
})();
