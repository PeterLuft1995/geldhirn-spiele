/* Paare finden – Gedächtnisspiel (allein auf Zeit/Züge oder zu zweit) */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const MOTIVE = ["💶","🪙","💎","🐷","🐂","🐻","🦊","🏦","💳","📈","🏠","🚗","⚡","🔥","🎁","🍀","⭐","🚀","🎲","👑"];
let cards, open, done, moves, t0, timer, spieler, punkte, lock = false, paare;
const st = $("#status"), say = t => st.textContent = t;
function neu(){
  paare = +$("#groesse").value; spieler = +$("#spieler").value;
  const T = window.GHThema && GHThema.aktiv(); const m = (T ? [...Array(20).keys()].map(i => "#" + i) : MOTIVE.slice()).sort(() => Math.random() - .5).slice(0, paare);
  cards = m.concat(m).sort(() => Math.random() - .5); open = []; done = new Set(); moves = 0; punkte = [0, 0]; aktuell = 0;
  clearInterval(timer); t0 = 0; $("#zeit").textContent = "0 s"; render(); say(spieler === 2 ? "Spieler 1 beginnt." : "Finde alle Paare!");
}
let aktuell = 0;
function klick(i){
  if (lock || done.has(i) || open.includes(i)) return;
  if (!t0){ t0 = Date.now(); timer = setInterval(() => $("#zeit").textContent = Math.floor((Date.now() - t0) / 1000) + " s", 500); }
  open.push(i); render();
  if (open.length === 2){
    moves++; const [a, b] = open;
    if (cards[a] === cards[b]){ done.add(a); done.add(b); open = []; punkte[aktuell]++; render();
      if (done.size === cards.length) return fertig(); say(spieler === 2 ? "Paar! Spieler " + (aktuell + 1) + " darf nochmal." : "Paar gefunden! 👍"); }
    else { lock = true; setTimeout(() => { open = []; lock = false; if (spieler === 2) aktuell = 1 - aktuell; render(); say(spieler === 2 ? "Spieler " + (aktuell + 1) + " ist dran." : "Leider kein Paar."); }, paare === 20 ? 450 : 900); }
  }
}
function fertig(){
  clearInterval(timer); const s = Math.floor((Date.now() - t0) / 1000);
  if (spieler === 2) say(punkte[0] === punkte[1] ? "Unentschieden!" : "Spieler " + (punkte[0] > punkte[1] ? 1 : 2) + " gewinnt " + Math.max(...punkte) + " zu " + Math.min(...punkte) + "! 🎉");
  else { say("Geschafft in " + moves + " Zügen und " + s + " Sekunden! 🎉"); if (window.GHKonto) GHKonto.score("paare-" + paare, moves, "zeit"); }
}
function render(){
  const g = $("#paare"); g.innerHTML = ""; g.style.gridTemplateColumns = "repeat(" + (paare <= 8 ? 4 : paare <= 12 ? 6 : 8) + ",1fr)";
  cards.forEach((m, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Karte " + (i + 1)); const sicht = done.has(i) || open.includes(i); b.className = "pk" + (sicht ? " auf" : "") + (done.has(i) ? " fertig" : ""); if (sicht && m[0] === "#") b.innerHTML = GHThema.kachel(+m.slice(1)) + "<small class='pk-n'>" + GHThema.name(+m.slice(1)) + "</small>"; else b.textContent = sicht ? m : ""; b.onclick = () => klick(i); g.append(b); });
  $("#zuege").textContent = moves; $("#punkte").textContent = spieler === 2 ? "P1: " + punkte[0] + " · P2: " + punkte[1] + " · dran: P" + (aktuell + 1) : "";
}
$("#neu").onclick = neu; neu();
})();
