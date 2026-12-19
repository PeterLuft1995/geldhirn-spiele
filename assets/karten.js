/* Geldhirn Spiele – gemeinsame Karten-Hilfen (Mau-Mau, Rommé) */
(function(){
"use strict";
const SUITS = ["♣","♠","♥","♦"], SNAME = {"♣":"Kreuz","♠":"Pik","♥":"Herz","♦":"Karo"};
function deck(ranks, copies, jokers){
  const d = []; for (let c = 0; c < (copies || 1); c++){ for (const s of SUITS) for (const r of ranks) d.push({r, s, id: r + s + c}); for (let j = 0; j < (jokers || 0) / (copies || 1); j++) d.push({r:"JK", s:"★", id:"JK" + c + j}); }
  return shuffle(d);
}
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const red = s => s === "♥" || s === "♦";
const LABEL = {B:"B", D:"D", K:"K", A:"A", JK:"🃏"};
function cardEl(c, opts){
  opts = opts || {}; const d = document.createElement(opts.button === false ? "div" : "button");
  if (d.tagName === "BUTTON") d.type = "button";
  const TH = window.GHThema && GHThema.aktiv() ? GHThema : null;
  if (opts.back){ d.className = "karte zu" + (TH ? " th-" + TH.t : ""); d.innerHTML = "<span>" + (TH ? TH.symbol() : "💶") + "</span>"; return d; }
  d.className = "karte" + (c.r === "JK" ? " joker" : red(c.s) ? " rot" : "") + (opts.sel ? " gewaehlt" : "") + (opts.ok ? " passt" : "");
  const lab = LABEL[c.r] || c.r;
  const BILD = {A:0, K:1, D:2, B:3};
  if (c.r === "JK") d.innerHTML = TH ? "<b>🚀</b><i>Joker</i>" : "<b>🃏</b><i>Joker</i>";
  else if (TH && c.r in BILD){ d.innerHTML = "<b>" + lab + "</b><i>" + c.s + "</i>" + TH.kachel(BILD[c.r], "karte-tk"); d.title = TH.name(BILD[c.r]); }
  else d.innerHTML = "<b>" + lab + "</b><i>" + c.s + "</i><em>" + c.s + "</em>";
  d.setAttribute("aria-label", c.r === "JK" ? "Joker" : SNAME[c.s] + " " + lab);
  return d;
}
window.GHKarten = {SUITS, SNAME, deck, shuffle, red, cardEl};
})();
