/* Spielgeld – gemeinsames Konto für 17+4, Poker, Würfeln. Kein echtes Geld: nicht kaufbar, nicht auszahlbar. */
(function(){
"use strict";
const START = 1000, NACHSCHUB = 1000;
const heute = () => new Date().toISOString().slice(0, 10);
function load(){ let s = null; try { s = window.GHKonto ? GHKonto.get("spielgeld", null) : null; if (!s) s = JSON.parse(localStorage.getItem("gh-spielgeld") || "null"); } catch(e){} if (!s || typeof s.c !== "number") s = {c: START, d: ""}; return s; }
function save(s){ try { localStorage.setItem("gh-spielgeld", JSON.stringify(s)); } catch(e){} if (window.GHKonto) GHKonto.set("spielgeld", s); paint(); }
const fmt = n => n.toLocaleString("de-DE") + " Ꮆ";
const C = window.GHChips = {
  get(){ return load().c; },
  add(n){ const s = load(); s.c = Math.max(0, Math.round(s.c + n)); save(s); if (window.GHKonto && n > 0) GHKonto.score("spielgeld", s.c, "max"); return s.c; },
  take(n){ const s = load(); if (n > s.c) return false; s.c -= n; save(s); return true; },
  canRefill(){ const s = load(); return s.c < 100 && s.d !== heute(); },
  refill(){ const s = load(); if (s.c >= 100 || s.d === heute()) return false; s.c += NACHSCHUB; s.d = heute(); save(s); return true; },
  fmt
};
function paint(){
  document.querySelectorAll(".chips-stand").forEach(e => e.textContent = fmt(load().c));
  document.querySelectorAll(".chips-nachschub").forEach(b => { b.hidden = !C.canRefill(); });
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".chips-nachschub").forEach(b => b.onclick = () => { if (C.refill()) alert("Täglicher Nachschub: +" + fmt(NACHSCHUB) + " Spielgeld."); });
  paint(); if (window.GHKonto) GHKonto.onChange(paint);
});
})();
