/* Spielkonto – ein Konto für alle Geldhirn-Spiele (spiele.geldhirn.de)
   Ohne Anmeldung wird nur im Browser gespeichert. Mit Anmeldung zusätzlich im Spielkonto. */
(function(){
"use strict";
const API = "https://spielkonto.peter-luft.workers.dev";
const TK = "gh-spielkonto-token", NK = "gh-spielkonto-name";
const ls = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k, v){ try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch(e){} } };
let token = ls.get(TK), name = ls.get(NK), data = {};
try { data = JSON.parse(ls.get("gh-spielkonto-data") || "{}"); } catch(e){ data = {}; }
function keep(){ const o = {}; for (const k in data) if (k.slice(0, 2) !== "s:") o[k] = data[k]; ls.set("gh-spielkonto-data", JSON.stringify(o)); }
let kette = Promise.resolve();
function call(path, body){ // Aufrufe nacheinander, damit sich Speichervorgänge nicht überschreiben
  const p = kette.then(() => roh(path, body)); kette = p.catch(() => {}); return p;
}
async function roh(path, body){
  const r = await fetch(API + path, {method: body ? "POST" : "GET", headers: Object.assign({"Content-Type":"application/json"}, token ? {Authorization:"Bearer " + token} : {}), body: body ? JSON.stringify(body) : undefined});
  const j = await r.json().catch(() => ({fehler:"Keine Verbindung"})); if (!r.ok) throw new Error(j.fehler || "Fehler"); return j;
}

/* ---- Spielstände je Konto: alle Spielstände (localStorage „gh-…“) werden mit dem Spielkonto abgeglichen ---- */
const AUS = /^gh-(spielkonto-|spielgeld$|ton$|depot-kurse|sync-)/;
const istStand = k => typeof k === "string" && k.slice(0, 3) === "gh-" && !AUS.test(k);
const SP = Storage.prototype, orgSet = SP.setItem, orgGet = SP.getItem, orgDel = SP.removeItem;
const gelesen = new Set(), offen = new Set(); let zeiten = {}, syncT = null, still = false, bereit = !token, sperre = false;
try { zeiten = JSON.parse(orgGet.call(localStorage, "gh-sync-zeiten") || "{}"); } catch(e){}
const zeitSpeichern = () => { try { orgSet.call(localStorage, "gh-sync-zeiten", JSON.stringify(zeiten)); } catch(e){} };
SP.getItem = function(k){ if (this === localStorage && istStand(k)) gelesen.add(k); return orgGet.call(this, k); };
SP.setItem = function(k, v){ if (sperre && this === localStorage && istStand(k)) return; const r = orgSet.call(this, k, v); if (this === localStorage && istStand(k) && !still) geaendert(k); return r; };
SP.removeItem = function(k){ const r = orgDel.call(this, k); if (this === localStorage && istStand(k) && !still) geaendert(k); return r; };
function geaendert(k){ if (!bereit) return; zeiten[k] = Date.now(); zeitSpeichern(); if (!token) return; offen.add(k); clearTimeout(syncT); syncT = setTimeout(hochladen, 4000); }
function hochladen(){ if (!token || !offen.size) return; const d = {};
  offen.forEach(k => { const v = orgGet.call(localStorage, k); d["s:" + k] = {v, t:zeiten[k] || Date.now()}; data["s:" + k] = d["s:" + k]; }); offen.clear();
  return call("/api/save", {data:d}).catch(() => { Object.keys(d).forEach(x => offen.add(x.slice(2))); }); }
const lokaleStaende = () => { const l = []; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (istStand(k)) l.push(k); } return l; };
// Serverstände übernehmen, neuere eigene hochladen. Gibt zurück, ob die Seite neu geladen werden sollte.
function abgleichen(srv, kontoGewinnt){ let neu = false; still = true; bereit = true;
  try { for (const x in srv){ if (x.slice(0, 2) !== "s:") continue; const k = x.slice(2), e = srv[x]; if (!e || !istStand(k)) continue; data[x] = e;
      if (kontoGewinnt || !(k in zeiten) || e.t > zeiten[k]){ const alt = orgGet.call(localStorage, k); if (e.v === null) orgDel.call(localStorage, k); else orgSet.call(localStorage, k, e.v); zeiten[k] = e.t; if (alt !== e.v && gelesen.has(k)) neu = true; } }
  } finally { still = false; }
  lokaleStaende().forEach(k => { const e = srv["s:" + k]; if (!e || (zeiten[k] || 0) > e.t){ if (!zeiten[k]) zeiten[k] = Date.now(); offen.add(k); } });
  zeitSpeichern(); if (offen.size) hochladen(); return neu; }
function lokalLeeren(){ still = true; try { lokaleStaende().forEach(k => orgDel.call(localStorage, k)); } finally { still = false; } zeiten = {}; zeitSpeichern(); }
const besitzer = () => orgGet.call(localStorage, "gh-sync-besitzer");
window.addEventListener("pagehide", () => { if (offen.size) hochladen(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && offen.size) hochladen(); });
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
    sperre = true; if (besitzer() && besitzer() !== name) lokalLeeren(); // Stände eines anderen Kontos in diesem Browser nicht übernehmen
    ls.set("gh-sync-besitzer", name);
    // lokale Daten mit Konto zusammenführen (bessere Rekorde, höheres Spielgeld behalten)
    const srv = j.data || {}, merged = Object.assign({}, data, srv);
    const ra = data.rekorde || {}, rb = srv.rekorde || {}; merged.rekorde = Object.assign({}, ra, rb);
    data = merged; keep(); await call("/api/save", {data}).catch(() => {});
    for (const g in ra) call("/api/score", {spiel:g, wert:ra[g], art: /^minen/.test(g) ? "zeit" : "max"}).catch(() => {});
    abgleichen(srv, true); await hochladen(); sperre = true; changed(); setTimeout(() => location.reload(), 300); return name;
  },
  async logout(){ try { await hochladen(); } catch(e){} try { await call("/api/logout", {}); } catch(e){} token = null; name = null; ls.set(TK, null); ls.set(NK, null); sperre = true; lokalLeeren(); ls.set("gh-sync-besitzer", null); for (const k in data) if (k.slice(0, 2) === "s:") delete data[k]; keep(); changed(); setTimeout(() => location.reload(), 200); },
  async remove(){ await call("/api/delete", {}); token = null; name = null; ls.set(TK, null); ls.set(NK, null); data = {}; keep(); changed(); }
};
if (token) call("/api/me").then(j => { name = j.name; ls.set(NK, name); if (besitzer() && besitzer() !== name) lokalLeeren(); ls.set("gh-sync-besitzer", name); data = Object.assign({}, data, j.data || {}); keep();
  const neu = abgleichen(j.data || {}); changed();
  if (neu){ sperre = true; let n = 0; try { n = +sessionStorage.getItem("gh-sync-neuladen") || 0; } catch(e){} if (Date.now() - n > 20000){ try { sessionStorage.setItem("gh-sync-neuladen", Date.now()); } catch(e){} location.reload(); } else sperre = false; } }).catch(e => { bereit = true; if (/anmelden/i.test(e.message)){ token = null; ls.set(TK, null); changed(); } });
/* ---- Anzeige: Knopf in der Kopfzeile + Dialog ---- */
function paint(){ const b = document.getElementById("konto-knopf"); if (b) b.textContent = token ? "👤 " + name : "👤 Anmelden"; }
function dialog(){
  let d = document.getElementById("konto-dialog");
  if (!d){ d = document.createElement("div"); d.id = "konto-dialog"; d.className = "kd-hinter"; document.body.append(d); d.addEventListener("click", e => { if (e.target === d) d.hidden = true; }); }
  if (token){
    d.innerHTML = `<div class="kd"><h2>Hallo ${name.replace(/[<>&]/g, "")}! 👋</h2><p>Deine Spielstände (z. B. Wildherz-Insel, Pony, Baukasten-Projekte, Testdepot), Rekorde, Siege, eigenen Figuren und dein Spielgeld werden in deinem Spielkonto gespeichert – auf jedem Gerät, auf dem du dich anmeldest, geht es genau dort weiter.</p>
      <p class="kd-r" id="kd-rek"></p><div class="kd-k"><button class="gbtn alt" id="kd-aus">Abmelden</button><button class="gbtn alt" id="kd-zu">Schließen</button></div>
      <p class="kd-klein"><a href="#" id="kd-del">Konto löschen</a></p></div>`;
    const r = data.rekorde || {}; d.querySelector("#kd-rek").innerHTML = Object.keys(r).length ? "<b>Deine Rekorde:</b><br>" + Object.entries(r).map(([k, v]) => k + ": " + v).join("<br>") : "";
    d.querySelector("#kd-aus").onclick = async () => { await K.logout(); d.hidden = true; };
    d.querySelector("#kd-del").onclick = async e => { e.preventDefault(); if (confirm("Spielkonto mit allen Spielständen endgültig löschen?")){ try { await K.remove(); d.hidden = true; } catch(err){ alert(err.message); } } };
  } else {
    d.innerHTML = `<div class="kd"><h2>Spielkonto</h2><p>Ein Konto für alle Spiele – alle Spielstände, Rekorde, eigene Figuren und Spielgeld werden in deinem Konto gespeichert und sind auf jedem Gerät da. Kostenlos, ohne E-Mail. Ohne Anmeldung bleibt alles nur in diesem Browser.</p>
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
