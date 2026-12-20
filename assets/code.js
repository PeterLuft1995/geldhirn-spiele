/* Code knacken – geheimen Code aus Symbolen erraten. Allein gegen den Computer oder zu zweit an einem Gerät. */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const SYM = ["💶","🪙","💎","🐷","🐂","🐻","🦊","⭐","🍀","🔑","🎲","🚀"];
const LV = {leicht:{n:4, f:6, v:12, wdh:false}, mittel:{n:5, f:7, v:10, wdh:true}, schwer:{n:6, f:10, v:9, wdh:true}, extrem:{n:7, f:12, v:8, wdh:true}};
let cfg, code, rows, cur, over, mode, phase, runde, ergebnis, eingabe;
const say = t => $("#status").textContent = t;
function zufallsCode(){ const c = []; while (c.length < cfg.n){ const x = Math.floor(Math.random() * cfg.f); if (cfg.wdh || !c.includes(x)) c.push(x); } return c; }
// Bewertung je Position: "s" = richtiges Symbol am richtigen Platz, "w" = Symbol kommt vor, aber an anderer Stelle, "" = kommt (so oft) nicht vor
function bewerte(g, c){ const m = g.map((x, i) => x === c[i] ? "s" : ""), rest = c.filter((x, i) => g[i] !== x);
  g.forEach((x, i) => { if (m[i]) return; const k = rest.indexOf(x); if (k >= 0){ m[i] = "w"; rest.splice(k, 1); } });
  return [m.filter(x => x === "s").length, m.filter(x => x === "w").length, m]; }
function neu(){
  cfg = LV[$("#stufe").value]; mode = $("#modus").value; rows = []; cur = []; over = false; runde = 1; ergebnis = [];
  if (mode === "zwei"){ phase = "verstecken"; eingabe = []; say("Spieler 1: Code verdeckt eingeben (" + cfg.n + " Symbole" + (cfg.wdh ? "" : ", jedes nur einmal") + "). Spieler 2 schaut weg!"); }
  else { phase = "raten"; code = zufallsCode(); say("Errate den Code: " + cfg.n + " Symbole aus " + cfg.f + (cfg.wdh ? " (Wiederholungen möglich)" : " (jedes nur einmal)") + ", " + cfg.v + " Versuche. Hinter jedem Versuch: ✓ richtiger Platz · ↔ andere Stelle · ✕ nicht dabei."); }
  render();
}
function tippe(x){
  if (over) return;
  if (phase === "verstecken"){ if (eingabe.length >= cfg.n || (!cfg.wdh && eingabe.includes(x))) return; eingabe.push(x); return render(); }
  if (cur.length >= cfg.n) return; cur.push(x); render();
}
function loesch(){ if (phase === "verstecken") eingabe.pop(); else cur.pop(); render(); }
function pruefe(){
  if (over) return;
  if (phase === "verstecken"){
    if (eingabe.length < cfg.n) return say("Bitte alle " + cfg.n + " Felder belegen.");
    code = eingabe.slice(); eingabe = []; phase = "raten"; rows = []; cur = [];
    say("Code versteckt. Spieler " + (runde === 1 ? 2 : 1) + " rät jetzt – " + cfg.v + " Versuche."); return render();
  }
  if (cur.length < cfg.n) return say("Bitte alle " + cfg.n + " Felder belegen.");
  const [s, w, m] = bewerte(cur, code); rows.push({g:cur, s, w, m}); cur = [];
  if (s === cfg.n) fertig(true); else if (rows.length >= cfg.v) fertig(false);
  else say("✓ " + s + " am richtigen Platz · ↔ " + w + " an anderer Stelle · ✕ " + (cfg.n - s - w) + " nicht dabei – noch " + (cfg.v - rows.length) + (cfg.v - rows.length === 1 ? " Versuch." : " Versuche."));
  render();
}
function fertig(ok){
  const n = ok ? rows.length : cfg.v + 1;
  if (mode !== "zwei"){
    over = true; say(ok ? "Geknackt in " + rows.length + " Versuchen! 🎉" : "Leider nicht geknackt. Der Code war: " + code.map(i => SYM[i]).join(" "));
    if (ok && window.GHKonto) GHKonto.score("code2-" + $("#stufe").value, rows.length, "zeit"); return;
  }
  const rater = runde === 1 ? 2 : 1; ergebnis.push(n);
  if (runde === 1){
    runde = 2; phase = "verstecken"; eingabe = [];
    say((ok ? "Spieler 2 hat den Code in " + rows.length + " Versuchen geknackt." : "Spieler 2 hat es nicht geschafft (Code: " + code.map(i => SYM[i]).join(" ") + ").") + " Jetzt tauschen: Spieler 2 versteckt einen Code, Spieler 1 schaut weg.");
    rows = []; return;
  }
  over = true; const [a, b] = ergebnis; // a = Versuche Spieler 2, b = Versuche Spieler 1
  say((ok ? "Spieler 1 hat in " + rows.length + " Versuchen geknackt. " : "Spieler 1 hat es nicht geschafft. ") + (a === b ? "Unentschieden!" : "Sieger: Spieler " + (b < a ? 1 : 2) + " 🎉"));
  void rater;
}
function render(){
  const b = $("#brett"); b.innerHTML = "";
  if (phase === "verstecken"){
    const d = document.createElement("div"); d.className = "cd-geheim";
    for (let i = 0; i < cfg.n; i++){ const f = document.createElement("div"); f.className = "cd-feld"; f.textContent = i < eingabe.length ? "❓" : ""; d.append(f); }
    b.append(d);
  } else {
    for (let r = 0; r < cfg.v; r++){
      const row = rows[r], z = document.createElement("div"); z.className = "cd-zeile" + (r === rows.length && !over ? " aktiv" : "");
      z.innerHTML = '<span class="cd-nr">' + (r + 1) + "</span>";
      const g = row ? row.g : r === rows.length ? cur : [];
      for (let i = 0; i < cfg.n; i++){ const f = document.createElement("div"); f.className = "cd-feld" + (row && row.m ? " " + (row.m[i] || "x") : ""); f.textContent = g[i] !== undefined ? SYM[g[i]] : ""; z.append(f); }
      const p = document.createElement("div"); p.className = "cd-pins"; p.style.gridTemplateColumns = "repeat(" + cfg.n + ", 20px)";
      for (let i = 0; i < cfg.n; i++){ const q = document.createElement("span"); const m = row && row.m ? row.m[i] : ""; q.className = "cd-pin" + (m ? " " + m : row ? " x" : ""); q.textContent = m === "s" ? "✓" : m === "w" ? "↔" : row ? "✕" : ""; q.title = "Platz " + (i + 1) + ": " + (m === "s" ? "richtig" : m === "w" ? "Symbol kommt vor, aber an anderer Stelle" : row ? "kommt nicht vor" : ""); p.append(q); }
      z.append(p); b.append(z);
    }
  }
  const pal = $("#palette"); pal.innerHTML = "";
  for (let i = 0; i < cfg.f; i++){ const k = document.createElement("button"); k.type = "button"; k.className = "gbtn alt"; k.textContent = SYM[i]; k.onclick = () => tippe(i); pal.append(k); }
  $("#pruefen").textContent = phase === "verstecken" ? "🔒 Code verstecken" : "✔ Prüfen";
}
document.addEventListener("keydown", e => { if (e.key === "Backspace") loesch(); else if (e.key === "Enter") pruefe(); else { const i = "1234567890qw".indexOf(e.key.toLowerCase()); if (i >= 0 && i < cfg.f) tippe(i); } });
$("#neu").onclick = neu; $("#loeschen").onclick = loesch; $("#pruefen").onclick = pruefe; $("#stufe").onchange = neu; $("#modus").onchange = neu;
neu();
window.GHNetzSpiel = {art:"wettkampf", neu:() => { $("#modus").value = "allein"; neu(); }};
})();
