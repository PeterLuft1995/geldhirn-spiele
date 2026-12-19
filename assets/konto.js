/* Spielkonto – ein Konto für alle Geldhirn-Spiele (spiele.geldhirn.de)
   Ohne Anmeldung wird nur im Browser gespeichert. Mit Anmeldung zusätzlich im Spielkonto. */
(function(){
"use strict";
const API = "https://spielkonto.peter-luft.workers.dev";
const TK = "gh-spielkonto-token", NK = "gh-spielkonto-name";
const ls = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k, v){ try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch(e){} } };
let token = ls.get(TK), name = ls.get(NK), data = {};
try { data = JSON.parse(ls.get("gh-spielkonto-data") || "{}"); } catch(e){ data = {}; }
function keep(){ ls.set("gh-spielkonto-data", JSON.stringify(data)); }
let kette = Promise.resolve();
function call(path, body){ // Aufrufe nacheinander, damit sich Speichervorgänge nicht überschreiben
  const p = kette.then(() => roh(path, body)); kette = p.catch(() => {}); return p;
}
async function roh(path, body){
  const r = await fetch(API + path, {method: body ? "POST" : "GET", headers: Object.assign({"Content-Type":"application/json"}, token ? {Authorization:"Bearer " + token} : {}), body: body ? JSON.stringify(body) : undefined});
  const j = await r.json().catch(() => ({fehler:"Keine Verbindung"})); if (!r.ok) throw new Error(j.fehler || "Fehler"); return j;
}
const listeners = [];
function changed(){ listeners.forEach(f => { try { f(); } catch(e){} }); paint(); }
const K = window.GHKonto = {
  get name(){ return token ? name : null; },
  get(k, d){ return k in data ? data[k] : d; },
  set(k, v){ data[k] = v; keep(); if (token) call("/api/save", {data:{[k]: v}}).catch(() => {}); },
  onChange(f){ listeners.push(f); },
  async score(spiel, wert, art){
    const r = data.rekorde || {}; const old = r[spiel];
    if (old === undefined || (art === "zeit" ? wert < old : wert > old)){ r[spiel] = wert; data.rekorde = r; keep(); }
    if (token) try { await call("/api/score", {spiel, wert, art}); } catch(e){}
  },
  top: spiel => call("/api/top?spiel=" + encodeURIComponent(spiel)).then(j => j.liste).catch(() => []),
  async login(n, pw, neu){
    const j = await call(neu ? "/api/register" : "/api/login", {name:n, pw});
    token = j.token; name = j.name; ls.set(TK, token); ls.set(NK, name);
    // lokale Daten mit Konto zusammenführen (bessere Rekorde, höheres Spielgeld behalten)
    const srv = j.data || {}, merged = Object.assign({}, data, srv);
    const ra = data.rekorde || {}, rb = srv.rekorde || {}; merged.rekorde = Object.assign({}, ra, rb);
    data = merged; keep(); await call("/api/save", {data}).catch(() => {});
    for (const g in ra) call("/api/score", {spiel:g, wert:ra[g], art: /^minen/.test(g) ? "zeit" : "max"}).catch(() => {});
    changed(); return name;
  },
  async logout(){ try { await call("/api/logout", {}); } catch(e){} token = null; name = null; ls.set(TK, null); ls.set(NK, null); changed(); },
  async remove(){ await call("/api/delete", {}); token = null; name = null; ls.set(TK, null); ls.set(NK, null); data = {}; keep(); changed(); }
};
if (token) call("/api/me").then(j => { name = j.name; ls.set(NK, name); data = Object.assign({}, data, j.data || {}); keep(); changed(); }).catch(e => { if (/anmelden/i.test(e.message)){ token = null; ls.set(TK, null); changed(); } });
/* ---- Anzeige: Knopf in der Kopfzeile + Dialog ---- */
function paint(){ const b = document.getElementById("konto-knopf"); if (b) b.textContent = token ? "👤 " + name : "👤 Anmelden"; }
function dialog(){
  let d = document.getElementById("konto-dialog");
  if (!d){ d = document.createElement("div"); d.id = "konto-dialog"; d.className = "kd-hinter"; document.body.append(d); d.addEventListener("click", e => { if (e.target === d) d.hidden = true; }); }
  if (token){
    d.innerHTML = `<div class="kd"><h2>Hallo ${name.replace(/[<>&]/g, "")}! 👋</h2><p>Deine Rekorde, Siege, eigenen Figuren und dein Spielgeld werden in deinem Spielkonto gespeichert – auf jedem Gerät, auf dem du dich anmeldest.</p>
      <p class="kd-r" id="kd-rek"></p><div class="kd-k"><button class="gbtn alt" id="kd-aus">Abmelden</button><button class="gbtn alt" id="kd-zu">Schließen</button></div>
      <p class="kd-klein"><a href="#" id="kd-del">Konto löschen</a></p></div>`;
    const r = data.rekorde || {}; d.querySelector("#kd-rek").innerHTML = Object.keys(r).length ? "<b>Deine Rekorde:</b><br>" + Object.entries(r).map(([k, v]) => k + ": " + v).join("<br>") : "";
    d.querySelector("#kd-aus").onclick = async () => { await K.logout(); d.hidden = true; };
    d.querySelector("#kd-del").onclick = async e => { e.preventDefault(); if (confirm("Spielkonto mit allen Spielständen endgültig löschen?")){ try { await K.remove(); d.hidden = true; } catch(err){ alert(err.message); } } };
  } else {
    d.innerHTML = `<div class="kd"><h2>Spielkonto</h2><p>Ein Konto für alle Spiele – Spielstände, Rekorde, eigene Figuren und Spielgeld werden gespeichert. Kostenlos, ohne E-Mail.</p>
      <label>Spielername<input id="kd-n" autocomplete="username" maxlength="20"></label><label>Passwort<input id="kd-p" type="password" autocomplete="current-password" maxlength="100"></label>
      <p class="kd-f" id="kd-f" role="alert"></p><div class="kd-k"><button class="gbtn" id="kd-in">Anmelden</button><button class="gbtn alt" id="kd-neu">Neues Konto</button></div>
      <p class="kd-klein">Ohne E-Mail kann ein vergessenes Passwort nicht zurückgesetzt werden – bitte gut merken. Gespeichert werden nur Spielername, verschlüsseltes Passwort und Spielstände (<a href="datenschutz.html">Datenschutz</a>).</p></div>`;
    const go = async neu => { const f = d.querySelector("#kd-f"); f.textContent = "…"; try { await K.login(d.querySelector("#kd-n").value.trim(), d.querySelector("#kd-p").value, neu); d.hidden = true; } catch(e){ f.textContent = e.message; } };
    d.querySelector("#kd-in").onclick = () => go(false); d.querySelector("#kd-neu").onclick = () => go(true);
  }
  const z = d.querySelector("#kd-zu"); if (z) z.onclick = () => d.hidden = true;
  d.hidden = false;
}
document.addEventListener("DOMContentLoaded", () => { const b = document.getElementById("konto-knopf"); if (b) b.onclick = dialog; paint(); });
})();
