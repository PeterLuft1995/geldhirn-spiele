/* Geldhirn Spiele – Rommé gegen den Computer
   2 x 52 Karten + 6 Joker, je 13 Karten. Erstauslage mind. 30 Punkte, danach auch anlegen.
   Sätze: 3–4 gleiche Werte in verschiedenen Farben. Reihen: mind. 3 Karten einer Farbe in Folge. */
(function(){
"use strict";
const $ = s => document.querySelector(s), K = window.GHKarten;
const RANKS = ["2","3","4","5","6","7","8","9","10","B","D","K","A"];
const NUM = r => r === "A" ? 14 : r === "K" ? 13 : r === "D" ? 12 : r === "B" ? 11 : +r;
const PV = n => n === 1 ? 1 : n <= 10 ? n : n === 14 ? 11 : 10; // Punktwert einer Position
const CV = c => c.r === "JK" ? 20 : PV(NUM(c.r)); // Strafpunkte auf der Hand
const isJ = c => c.r === "JK";
function analyze(cards){
  if (cards.length < 3) return null;
  const nat = cards.filter(c => !isJ(c)), jk = cards.length - nat.length;
  if (nat.length < 2) return null;
  // Satz
  if (nat.every(c => c.r === nat[0].r)){
    const suits = new Set(nat.map(c => c.s));
    if (suits.size === nat.length && cards.length <= 4) return {type:"satz", value: PV(NUM(nat[0].r)) * cards.length, order: nat.concat(cards.filter(isJ))};
  }
  // Reihe
  if (!nat.every(c => c.s === nat[0].s)) return null;
  const tries = [nat.map(c => NUM(c.r))]; if (nat.some(c => c.r === "A")) tries.push(nat.map(c => c.r === "A" ? 1 : NUM(c.r)));
  for (const nums of tries){
    if (new Set(nums).size !== nums.length) continue;
    const srt = nums.slice().sort((a, b) => a - b); let lo = srt[0], hi = srt[srt.length - 1];
    const gaps = hi - lo + 1 - nums.length; if (gaps > jk) continue;
    let extra = jk - gaps; while (extra > 0 && hi < 14){ hi++; extra--; } while (extra > 0 && lo > 1){ lo--; extra--; } if (extra > 0) continue;
    if (lo < 1 || hi > 14 || (lo === 1 && hi === 14)) continue;
    if (lo === 1 && nums.includes(14)) continue;
    let value = 0; const order = []; const jokers = cards.filter(isJ).slice();
    for (let n = lo; n <= hi; n++){ value += PV(n); const i = nums.indexOf(n); order.push(i >= 0 ? nat[i] : jokers.pop()); }
    return {type:"reihe", value, order};
  }
  return null;
}
/* ---- Spielzustand ---- */
let stock, disc, hand, ai, table, myOut, aiOut, staged, turn, phase, sel, over, level, busy, laidThisTurn, score;
try { score = JSON.parse(localStorage.getItem("gh-romme") || '{"s":0,"n":0}'); } catch(e){ score = {s:0, n:0}; }
const st = $("#status"); const say = t => st.textContent = t;
function newGame(){ window.__rGen = (window.__rGen || 0) + 1;
  level = $("#stufe").value; stock = K.deck(RANKS, 2, 6); disc = []; table = []; staged = [];
  hand = stock.splice(0, 13); ai = stock.splice(0, 13); disc.push(stock.pop());
  myOut = false; aiOut = false; turn = 0; phase = "ziehen"; sel = new Set(); over = false; busy = false;
  say("Du bist dran: ziehe vom Stapel oder nimm die oberste Ablagekarte."); render();
}
function refill(){ if (!stock.length){ const t = disc.pop(); stock = K.shuffle(disc); disc = [t]; } }
function finish(winnerMe){
  over = true; const pts = (winnerMe ? ai : hand).reduce((s, c) => s + CV(c), 0);
  score.n++; if (winnerMe) score.s++; try { localStorage.setItem("gh-romme", JSON.stringify(score)); } catch(e){}
  if (winnerMe && window.GHKonto) window.GHKonto.score("romme-siege", score.s, "max");
  say(winnerMe ? "Rommé! 🎉 Du bist fertig. Der Computer bleibt auf " + pts + " Punkten sitzen." : "Der Computer ist fertig. Du hast noch " + pts + " Punkte auf der Hand. Nochmal?");
  render();
}
/* ---- Spieler ---- */
function myDraw(fromDisc){
  if (over || turn !== 0 || phase !== "ziehen") return;
  if (fromDisc){ if (!disc.length) return; hand.push(disc.pop()); say("Ablagekarte genommen. Jetzt auslegen/anlegen oder eine Karte abwerfen."); }
  else { refill(); if (stock.length){ hand.push(stock.pop()); say("Gezogen. Jetzt auslegen/anlegen oder eine Karte abwerfen."); } else say("Der Stapel ist leer – ohne Ziehen weiter: auslegen/anlegen oder abwerfen."); }
  phase = "spielen"; laidThisTurn = false; sel.clear(); render();
}
function selected(){ return hand.filter(c => sel.has(c.id)); }
function stagedValue(){ return staged.reduce((s, i) => s + analyze(table[i].cards).value, 0); }
function myMeld(){
  if (phase !== "spielen") return say("Erst eine Karte ziehen.");
  const cs = selected(), a = analyze(cs);
  if (!a) return say("Das ist kein gültiger Satz oder keine gültige Reihe (mind. 3 Karten, max. Joker-Anteil: höchstens so viele Joker wie echte Karten − 1).");
  hand = hand.filter(c => !sel.has(c.id)); table.push({cards:a.order, who:"du"}); sel.clear();
  if (!myOut) staged.push(table.length - 1);
  laidThisTurn = true;
  if (!myOut){ const v = stagedValue(); say(v >= 30 ? "Ausgelegt – zusammen " + v + " Punkte. Erstauslage geschafft, sobald du abwirfst." : "Ausgelegt – bisher " + v + " Punkte. Für die Erstauslage brauchst du 30."); }
  else say("Ausgelegt (" + a.value + " Punkte).");
  if (!hand.length) return endTurnCheck(true);
  render();
}
function myLayoff(ti){
  if (phase !== "spielen" || !sel.size) return;
  if (!myOut && !staged.includes(ti)) return say("Anlegen geht erst nach deiner Erstauslage (30 Punkte).");
  const cs = selected(), a = analyze(table[ti].cards.concat(cs));
  if (!a) return say("Passt nicht an diese Auslage.");
  table[ti].cards = a.order; hand = hand.filter(c => !sel.has(c.id)); sel.clear(); say("Angelegt.");
  if (!hand.length) return endTurnCheck(true);
  render();
}
function myUndo(){
  if (myOut || !staged.length) return;
  for (const i of staged.slice().sort((a, b) => b - a)){ hand.push(...table[i].cards); table.splice(i, 1); }
  staged = []; say("Zurückgenommen."); render();
}
function endTurnCheck(emptied){
  if (!myOut && staged.length){ if (stagedValue() < 30){ if (emptied){ myUndo(); return; } return false; } myOut = true; staged = []; }
  if (emptied){ finish(true); return; }
  return true;
}
function myDiscard(){
  if (phase !== "spielen") return say("Erst eine Karte ziehen.");
  if (sel.size !== 1) return say("Wähle genau eine Karte zum Abwerfen.");
  if (!myOut && staged.length && stagedValue() < 30) return say("Deine Auslage hat erst " + stagedValue() + " Punkte – nötig sind 30. Lege mehr aus oder nimm sie zurück.");
  endTurnCheck(false);
  const c = selected()[0]; hand = hand.filter(x => x.id !== c.id); disc.push(c); sel.clear();
  if (!hand.length) return finish(true);
  turn = 1; phase = "ziehen"; say("Computer ist dran …"); render(); { const g = window.__rGen || 0; setTimeout(() => { if (g === (window.__rGen || 0)) aiTurn(); }, 900); }
}
/* ---- Computer ---- */
function combos(arr, k, start, cur, out){ if (cur.length === k){ out.push(cur.slice()); return; } for (let i = start; i < arr.length; i++){ cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop(); } }
function candidates(h, useJ){
  const out = [], jk = useJ ? h.filter(isJ) : [], nat = h.filter(c => !isJ(c));
  // Sätze
  const byR = {}; for (const c of nat){ (byR[c.r] = byR[c.r] || {}); if (!byR[c.r][c.s]) byR[c.r][c.s] = c; }
  for (const r in byR){ const cs = Object.values(byR[r]);
    for (const k of [4, 3]){ const cb = []; combos(cs, Math.min(k, cs.length), 0, [], cb); for (const x of cb){ if (x.length >= 3) out.push(x); else if (x.length === 2 && jk.length) out.push(x.concat(jk.slice(0, 1))); } } }
  // Reihen
  for (const s of K.SUITS){
    const m = {}; for (const c of nat) if (c.s === s && !m[NUM(c.r)]) m[NUM(c.r)] = c; if (m[14]) m[1] = m[14];
    for (let lo = 1; lo <= 12; lo++) for (let hi = lo + 2; hi <= 14; hi++){
      if (lo === 1 && hi === 14) continue; const nats = [], need = [];
      for (let n = lo; n <= hi; n++) (m[n] ? nats : need).push(m[n] || n);
      if (need.length > jk.length || nats.length < 2 || !m[lo] && !m[hi] && false) continue;
      if (new Set(nats.map(c => c.id)).size !== nats.length) continue;
      const cs = nats.concat(jk.slice(0, need.length)); if (analyze(cs)) out.push(cs);
    }
  }
  return out.map(cs => ({cs, v: analyze(cs).value})).filter(x => x.v);
}
function bestMelds(h, useJ){ // gierig disjunkte Meldungen mit hohem Wert
  const c = candidates(h, useJ).sort((a, b) => b.cs.length * 100 + b.v - (a.cs.length * 100 + a.v)); const used = new Set(), res = [];
  for (const x of c){ if (x.cs.some(k => used.has(k.id))) continue; res.push(x); x.cs.forEach(k => used.add(k.id)); }
  return res;
}
function usefulness(c, h){ // wie gut passt eine Karte zu anderen auf der Hand
  if (isJ(c)) return 100; let u = 0; const n = NUM(c.r);
  for (const o of h){ if (o === c || isJ(o)) continue; if (o.r === c.r && o.s !== c.s) u += 3; if (o.s === c.s){ const d = Math.abs(NUM(o.r) - n); if (d === 1) u += 3; else if (d === 2) u += 1; } }
  return u;
}
function aiTurn(){
  if (over) return; const useJ = level !== "leicht";
  // Ziehen: Ablagekarte nehmen, wenn sie eine Meldung ermöglicht
  const top = disc[disc.length - 1]; let took = false;
  if (top && level !== "leicht"){ const before = bestMelds(ai, useJ).reduce((s, x) => s + x.cs.length, 0), after = bestMelds(ai.concat(top), useJ).reduce((s, x) => s + x.cs.length, 0); if (after > before){ ai.push(disc.pop()); took = true; } }
  if (!took){ refill(); if (stock.length){ if (level === "extrem" && stock.length > 2){ const sc = c => bestMelds(ai.concat(c), useJ).reduce((s, x) => s + x.cs.length, 0) * 3 + usefulness(c, ai); const a = stock.length - 1, b2 = stock.length - 2; if (sc(stock[b2]) > sc(stock[a])){ const t = stock[a]; stock[a] = stock[b2]; stock[b2] = t; } } ai.push(stock.pop()); } }
  // Auslegen
  let melds = bestMelds(ai, useJ), msg = took ? "Computer nimmt die Ablagekarte" : "Computer zieht";
  const total = melds.reduce((s, x) => s + x.v, 0);
  const keepBack = level === "schwer" && !aiOut && ai.length > 8 && total < 30; // nichts
  if (melds.length && (aiOut || total >= 30) && !keepBack){
    for (const m of melds){ const a = analyze(m.cs); table.push({cards:a.order, who:"pc"}); ai = ai.filter(c => !m.cs.includes(c)); }
    aiOut = true; msg += " und legt " + melds.length + " Meldung" + (melds.length > 1 ? "en" : "") + " aus";
  }
  // Anlegen
  if (aiOut && level !== "leicht"){ let changed = true; while (changed && ai.length > 1){ changed = false; for (const c of ai.slice()){ for (const t of table){ const a = analyze(t.cards.concat(c)); if (a){ t.cards = a.order; ai = ai.filter(x => x !== c); changed = true; msg += ", legt an"; break; } } if (ai.length <= 1) break; } } }
  if (!ai.length){ say(msg + "."); return finish(false); }
  // Abwerfen: am wenigsten nützliche, bei Gleichstand höchste Karte
  const nonJ = ai.filter(c => !isJ(c)); const pool = nonJ.length ? nonJ : ai;
  pool.sort((a, b) => level === "leicht" ? Math.random() - .5 : level === "extrem" ? ((usefulness(a, ai) + usefulness(a, hand) * 1.5) - (usefulness(b, ai) + usefulness(b, hand) * 1.5)) || (CV(b) - CV(a)) : (usefulness(a, ai) - usefulness(b, ai)) || (CV(b) - CV(a)));
  const d = pool[0]; ai = ai.filter(c => c !== d); disc.push(d);
  if (!ai.length){ say(msg + " und wirft die letzte Karte ab."); return finish(false); }
  turn = 0; phase = "ziehen"; say(msg + ". Du bist dran – ziehe eine Karte."); render();
}
/* ---- Darstellung ---- */
function render(){
  $("#pcinfo").textContent = "Computer: " + ai.length + " Karten" + (aiOut ? " · ist rausgekommen" : "");
  const pcf = $("#pcfaecher"); pcf.innerHTML = ""; for (let i = 0; i < Math.min(ai.length, 14); i++) pcf.append(K.cardEl(null, {back:true, button:false}));
  const tb = $("#tisch"); tb.innerHTML = table.length ? "" : "<p class='leer'>Noch nichts ausgelegt.</p>";
  table.forEach((t, i) => { const row = document.createElement("button"); row.type = "button"; row.className = "meldung" + (staged.includes(i) ? " neu" : "") + (sel.size && phase === "spielen" ? " anlegbar" : ""); row.title = "Ausgewählte Karten hier anlegen";
    t.cards.forEach(c => row.append(K.cardEl(c, {button:false}))); row.onclick = () => myLayoff(i); tb.append(row); });
  const mid = $("#mitte"); mid.innerHTML = "";
  const s = K.cardEl(null, {back:true}); s.title = "Vom Stapel ziehen"; s.onclick = () => myDraw(false); mid.append(s);
  if (disc.length){ const d = K.cardEl(disc[disc.length - 1], {}); d.title = "Ablagekarte nehmen"; d.onclick = () => myDraw(true); mid.append(d); }
  const info = document.createElement("div"); info.className = "mitte-info"; info.innerHTML = "Stapel: " + stock.length + "<br>" + (myOut ? "Du bist raus ✔" : "Erstauslage: 30 Punkte"); mid.append(info);
  const h = $("#hand"); h.innerHTML = "";
  hand.forEach(c => { const e = K.cardEl(c, {sel: sel.has(c.id)}); e.onclick = () => { if (over || turn !== 0) return; sel.has(c.id) ? sel.delete(c.id) : sel.add(c.id); render(); }; h.append(e); });
  const v = analyze(selected()); $("#auswahl").textContent = sel.size ? sel.size + " gewählt" + (v ? " – gültig: " + (v.type === "satz" ? "Satz" : "Reihe") + ", " + v.value + " Punkte" : "") : "";
  $("#ruecknahme").hidden = myOut || !staged.length;
  $("#bilanz").textContent = score.s + " Siege aus " + score.n + " Spielen";
}
function sortHand(by){ hand.sort((a, b) => { if (isJ(a) !== isJ(b)) return isJ(a) ? 1 : -1; return by === "farbe" ? (K.SUITS.indexOf(a.s) - K.SUITS.indexOf(b.s)) || NUM(a.r) - NUM(b.r) : NUM(a.r) - NUM(b.r) || K.SUITS.indexOf(a.s) - K.SUITS.indexOf(b.s); }); render(); }
$("#neu").onclick = newGame; $("#auslegen").onclick = myMeld; $("#abwerfen").onclick = myDiscard; $("#ruecknahme").onclick = myUndo;
$("#sortf").onclick = () => sortHand("farbe"); $("#sortw").onclick = () => sortHand("wert");
newGame(); sortHand("farbe");
window.GeldhirnRomme = {analyze};
})();
