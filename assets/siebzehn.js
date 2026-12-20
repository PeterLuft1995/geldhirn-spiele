/* 17 und 4 gegen die Bank (Blackjack-Regeln): Bank zieht bis 16, steht ab 17. Nur Spielgeld. */
(function(){
"use strict";
const $ = s => document.querySelector(s), K = window.GHKarten, G = window.GHChips;
const RANKS = ["2","3","4","5","6","7","8","9","10","B","D","K","A"];
let shoe = [], ich = [], bank = [], einsatz = 0, phase = "setzen", verdoppelt = false;
const val = c => c.r === "A" ? 11 : ["B","D","K"].includes(c.r) ? 10 : +c.r;
function sum(h){ let s = 0, a = 0; for (const c of h){ s += val(c); if (c.r === "A") a++; } while (s > 21 && a){ s -= 10; a--; } return s; }
const bj = h => h.length === 2 && sum(h) === 21;
function draw(){ if (shoe.length < 15) shoe = K.deck(RANKS, 4); return shoe.pop(); }
function say(t){ $("#status").textContent = t; }
function render(){
  const b = $("#bank"), m = $("#ich"); b.innerHTML = ""; m.innerHTML = "";
  bank.forEach((c, i) => b.append(K.cardEl(c, {back: phase === "spielen" && i === 1, button:false})));
  ich.forEach(c => m.append(K.cardEl(c, {button:false})));
  $("#bankwert").textContent = bank.length ? (phase === "spielen" ? "?" : sum(bank)) : "";
  $("#ichwert").textContent = ich.length ? sum(ich) : "";
  $("#einsatz").textContent = einsatz ? G.fmt(einsatz) : "–";
  const sp = phase === "spielen";
  $("#karte").disabled = !sp; $("#stopp").disabled = !sp; $("#doppel").disabled = !(sp && ich.length === 2 && G.get() >= einsatz);
  document.querySelectorAll(".setz").forEach(x => x.disabled = sp);
}
function start(n){
  if (phase === "spielen") return;
  if (!G.take(n)) return say("Nicht genug Spielgeld. " + (G.canRefill() ? "Hol dir den täglichen Nachschub!" : "Morgen gibt es Nachschub."));
  einsatz = n; verdoppelt = false; ich = [draw(), draw()]; bank = [draw(), draw()]; phase = "spielen";
  if (bj(ich) || bj(bank)) return ende();
  say("Noch eine Karte oder stehen bleiben?"); render();
}
function karte(){ ich.push(draw()); if (sum(ich) > 21) return ende(); if (sum(ich) === 21) return stopp(); render(); }
function doppel(){ if (!G.take(einsatz)) return; einsatz *= 2; verdoppelt = true; ich.push(draw()); if (sum(ich) > 21) return ende(); stopp(); }
const XT = () => (document.querySelector("#stufe") || {}).value === "extrem";
function weich(h){ let hard = 0; for (const c of h) hard += c.r === "A" ? 1 : val(c); return sum(h) !== hard; }
function stopp(){ phase = "bank"; while (sum(bank) < 17 || (XT() && sum(bank) === 17 && weich(bank) && sum(ich) > 17)) bank.push(draw()); ende(); }
function ende(){
  phase = "aus"; const s = sum(ich), b = sum(bank); let gew = 0, txt;
  if (s > 21) txt = "Überkauft mit " + s + " – die Bank gewinnt.";
  else if (bj(ich) && !bj(bank)){ gew = XT() ? einsatz * 2 : Math.floor(einsatz * 2.5); txt = XT() ? "17 und 4! 🎉 Natürliche 21 – Extrem-Bank zahlt nur 1:1." : "17 und 4! 🎉 Natürliche 21 – du bekommst 3:2."; }
  else if (bj(bank) && !bj(ich)) txt = "Die Bank hat 21 mit zwei Karten.";
  else if (b > 21){ gew = einsatz * 2; txt = "Die Bank überkauft sich (" + b + ") – du gewinnst! 🎉"; }
  else if (s > b){ gew = einsatz * 2; txt = s + " gegen " + b + " – du gewinnst! 🎉"; }
  else if (s === b && XT()) txt = "Gleichstand (" + s + ") – bei der Extrem-Bank gewinnt die Bank.";
  else if (s === b){ gew = einsatz; txt = "Gleichstand (" + s + ") – Einsatz zurück."; }
  else txt = s + " gegen " + b + " – die Bank gewinnt.";
  if (gew) G.add(gew);
  say(txt + " Neuer Einsatz?"); render();
}
document.querySelectorAll(".setz").forEach(x => x.onclick = () => start(+x.dataset.e));
$("#karte").onclick = karte; $("#stopp").onclick = stopp; $("#doppel").onclick = doppel;
say("Wähle deinen Einsatz."); render();
})();
