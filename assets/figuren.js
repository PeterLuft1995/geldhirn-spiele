/* Eigene Figuren für Dame und Mühle: Zeichen/Emoji + Farbe je Seite, gespeichert im Browser bzw. Spielkonto */
(function(){
"use strict";
const DEF = {w:{e:"🐂", c:"#F5C542"}, b:{e:"🐻", c:"#7C3AED"}};
const VORSCHLAG = ["🐂","🐻","💶","🪙","💎","🚀","🦊","🐷","🍀","⭐","👑","🔥","🍕","⚽","🐱","🐶","🦄","🤖","👻","🎃","❤️","💚","😎","🤑"];
function load(){ let f = null; try { f = window.GHKonto ? window.GHKonto.get("figuren", null) : null; if (!f) f = JSON.parse(localStorage.getItem("gh-figuren") || "null"); } catch(e){} return f && f.w && f.b ? f : JSON.parse(JSON.stringify(DEF)); }
function save(f){ try { localStorage.setItem("gh-figuren", JSON.stringify(f)); } catch(e){} if (window.GHKonto) window.GHKonto.set("figuren", f); }
function hell(c){ const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 150; }
function editor(onDone){
  const f = load(); let box = document.getElementById("fig-editor");
  if (!box){ box = document.createElement("div"); box.id = "fig-editor"; box.className = "kd-hinter"; document.body.append(box); box.addEventListener("click", e => { if (e.target === box) box.hidden = true; }); }
  const side = (k, t) => `<fieldset class="fig-s"><legend>${t}</legend><div class="fig-vor" id="fv-${k}" style="background:${f[k].c}">${f[k].e}</div>
    <label>Zeichen oder Emoji<input id="fe-${k}" maxlength="4" value="${f[k].e}"></label><label>Farbe<input id="fc-${k}" type="color" value="${f[k].c}"></label>
    <div class="fig-chips">${VORSCHLAG.map(x => `<button type="button" data-k="${k}" data-e="${x}">${x}</button>`).join("")}</div></fieldset>`;
  box.innerHTML = `<div class="kd"><h2>Eigene Figuren</h2><p>Such dir für beide Seiten ein Zeichen (Emoji, Buchstabe, Initialen) und eine Farbe aus.</p>${side("w", "Spieler 1 (fängt an)")}${side("b", "Spieler 2")}
    <div class="kd-k"><button class="gbtn" id="fig-ok">Übernehmen</button><button class="gbtn alt" id="fig-reset">Zurücksetzen</button></div></div>`;
  const upd = k => { const v = box.querySelector("#fv-" + k); v.textContent = box.querySelector("#fe-" + k).value || "?"; v.style.background = box.querySelector("#fc-" + k).value; };
  for (const k of ["w","b"]){ box.querySelector("#fe-" + k).oninput = () => upd(k); box.querySelector("#fc-" + k).oninput = () => upd(k); }
  box.querySelectorAll(".fig-chips button").forEach(b => b.onclick = () => { box.querySelector("#fe-" + b.dataset.k).value = b.dataset.e; upd(b.dataset.k); });
  box.querySelector("#fig-ok").onclick = () => { const n = {w:{e: box.querySelector("#fe-w").value || "A", c: box.querySelector("#fc-w").value}, b:{e: box.querySelector("#fe-b").value || "B", c: box.querySelector("#fc-b").value}}; save(n); box.hidden = true; onDone && onDone(); };
  box.querySelector("#fig-reset").onclick = () => { save(JSON.parse(JSON.stringify(DEF))); box.hidden = true; onDone && onDone(); };
  box.hidden = false;
}
window.GHFiguren = {load, editor, hell};
})();
