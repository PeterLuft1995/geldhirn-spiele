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
  const r = await fetch(API + path, {method: body ? "POST" : "GET", headers: Object.assign(body ? {"Content-Type":"application/json"} : {}, token && path.indexOf("/api/top") ? {Authorization:"Bearer " + token} : {}), body: body ? JSON.stringify(body) : undefined}); /* Bestenlisten ohne Anmeldung: spart die Vorabfrage des Browsers */
  const j = await r.json().catch(() => ({fehler:"Keine Verbindung"})); if (!r.ok) throw new Error(j.fehler || "Fehler"); return j;
}

/* ---- Spielstände: laufend nur im Browser (localStorage „gh-…“). Ins Spielkonto kommen sie erst, wenn man auf „💾 Speichern“ klickt. ---- */
const AUS = /^gh-(spielkonto-|spielgeld$|ton$|depot-kurse|sync-)/;
const istStand = k => typeof k === "string" && k.slice(0, 3) === "gh-" && !AUS.test(k);
const SP = Storage.prototype, orgSet = SP.setItem, orgGet = SP.getItem, orgDel = SP.removeItem;
const json = (k, d) => { try { return JSON.parse(ls.get(k) || "null") || d; } catch(e){ return d; } };
const gelesen = new Set(), offen = new Set(); let zeiten = json("gh-sync-zeiten", {}), still = false, bereit = !token, sperre = false;
// felder: geänderte Kontowerte (Spielgeld, Figuren …), punkte: neue Bestwerte – beide warten auf den Klick
const felder = new Set(json("gh-sync-felder", [])); let punkte = json("gh-sync-punkte", {});
const zeitSpeichern = () => { try { orgSet.call(localStorage, "gh-sync-zeiten", JSON.stringify(zeiten)); } catch(e){} };
const wartendMerken = () => { ls.set("gh-sync-felder", JSON.stringify([...felder].filter(k => k.slice(0, 2) !== "s:"))); ls.set("gh-sync-punkte", JSON.stringify(punkte)); };
SP.getItem = function(k){ if (this === localStorage && istStand(k)) gelesen.add(k); return orgGet.call(this, k); };
SP.setItem = function(k, v){ if (sperre && this === localStorage && istStand(k)) return; const r = orgSet.call(this, k, v); if (this === localStorage && istStand(k) && !still) geaendert(k); return r; };
SP.removeItem = function(k){ if (sperre && this === localStorage && istStand(k)) return; const r = orgDel.call(this, k); if (this === localStorage && istStand(k) && !still) geaendert(k); return r; };
function geaendert(k){ if (!bereit) return; const e = data["s:" + k], gleich = !!e && e.v === orgGet.call(localStorage, k);
  if (gleich){ zeiten[k] = e.t; offen.delete(k); } else { zeiten[k] = Date.now(); offen.add(k); } zeitSpeichern(); paint(); }
const ungesichert = () => offen.size > 0 || felder.size > 0 || Object.keys(punkte).length > 0;
const lokaleStaende = () => { const l = []; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (istStand(k)) l.push(k); } return l; };
/* Große Spielstände werden komprimiert übertragen */
async function packen(v){ const b = new Uint8Array(await new Response(new Blob([v]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()); let t = ""; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(t); }
async function entpacken(z){ const b = atob(z), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text(); }
async function auspacken(srv){ for (const x in srv){ const e = srv[x]; if (x.slice(0, 5) !== "s:gh-" || !e || typeof e.z !== "string") continue; try { srv[x] = {v:await entpacken(e.z), t:e.t}; } catch(f){ delete srv[x]; } } return srv; }
const artVon = g => /^(minen|code2|paare|solitaer|sudoku)/.test(g) ? "zeit" : "max";
const besser = (neu, alt, art) => alt === undefined || (art === "zeit" ? neu < alt : neu > alt);
// Kontowerte und Rekorde übernehmen; eigene, noch nicht gespeicherte Werte bleiben erhalten
function werteUebernehmen(srv){ const alt = data, r = Object.assign({}, alt.rekorde, srv.rekorde); data = Object.assign({}, alt, srv);
  felder.forEach(k => { if (k in alt) data[k] = alt[k]; else felder.delete(k); });
  for (const g in alt.rekorde || {}){ const art = (punkte[g] || {}).art || artVon(g), sv = (srv.rekorde || {})[g]; if (besser(alt.rekorde[g], sv, art)){ r[g] = alt.rekorde[g]; punkte[g] = {wert:r[g], art}; } else delete punkte[g]; }
  data.rekorde = r; keep(); wartendMerken(); }
// Neuere Stände aus dem Konto übernehmen, neuere eigene als „nicht gespeichert“ vormerken. Gibt zurück, ob die Seite neu geladen werden sollte.
function abgleichen(srv, kontoGewinnt){ let neu = false; still = true; bereit = true; offen.clear();
  try { for (const x in srv){ if (x.slice(0, 2) !== "s:") continue; const k = x.slice(2), e = srv[x]; if (!e || !istStand(k)) continue; data[x] = e;
      if (kontoGewinnt || !(k in zeiten) || e.t > zeiten[k]){ const alt = orgGet.call(localStorage, k); try { if (e.v === null) orgDel.call(localStorage, k); else orgSet.call(localStorage, k, e.v); } catch(f){ continue; } zeiten[k] = e.t; if (alt !== e.v && gelesen.has(k)) neu = true; } }
    // Projektliste kommt aus dem Konto: Baukasten-Welten, die nicht dazugehören, nicht untermischen
    if (kontoGewinnt && srv["s:gh-baukasten-projekte"]) lokaleStaende().forEach(k => { if (/^gh-baukasten-p\d+$/.test(k) && !srv["s:" + k]){ orgDel.call(localStorage, k); delete zeiten[k]; neu = true; } });
  } finally { still = false; }
  lokaleStaende().forEach(k => { const e = srv["s:" + k]; if (!e || e.v !== orgGet.call(localStorage, k)){ if (!zeiten[k]) zeiten[k] = Date.now(); offen.add(k); } });
  for (const x in srv){ const k = x.slice(2), e = srv[x]; if (x.slice(0, 2) === "s:" && istStand(k) && e && e.v !== null && orgGet.call(localStorage, k) === null) offen.add(k); }
  zeitSpeichern(); return neu; }
function lokalLeeren(){ still = true; try { lokaleStaende().forEach(k => orgDel.call(localStorage, k)); orgDel.call(localStorage, "gh-spielgeld"); } finally { still = false; } zeiten = {}; zeitSpeichern(); offen.clear(); felder.clear(); punkte = {}; wartendMerken(); data = {}; keep(); }
const besitzer = () => orgGet.call(localStorage, "gh-sync-besitzer");
/* Speichern im Spielkonto – nur auf Knopfdruck */
const vorher = []; let laeuft = null, geladen = false;
const netzText = e => /fetch|network|load failed/i.test(e.message) ? "Keine Verbindung – bitte gleich noch einmal versuchen." : e.message;
function sichern(){ if (!laeuft){ laeuft = sichernJetzt().finally(() => { laeuft = null; paint(); }); paint(); } return laeuft; }
async function sichernJetzt(){
  if (!geladen && await laden()){ try { sessionStorage.setItem("gh-sync-sichern", "1"); } catch(e){} return false; } // neuerer Stand im Konto: Seite lädt neu und speichert dann
  for (const f of vorher) try { await f(); } catch(e){}
  const d = {}, stand = {}, werte = {};
  for (const k of [...offen]){ const v = orgGet.call(localStorage, k), t = zeiten[k] || Date.now(); stand[k] = {v, t}; d["s:" + k] = v !== null && v.length > 2000 && window.CompressionStream ? {z:await packen(v), t} : {v, t}; }
  felder.forEach(k => { d[k] = data[k]; werte[k] = JSON.stringify(data[k]); });
  if (Object.keys(d).length) await call("/api/save", {data:d});
  for (const k in stand){ data["s:" + k] = stand[k]; if (orgGet.call(localStorage, k) === stand[k].v) offen.delete(k); }
  for (const k in werte) if (JSON.stringify(data[k]) === werte[k]) felder.delete(k);
  wartendMerken();
  for (const g of Object.keys(punkte)){ const p = punkte[g]; await call("/api/score", {spiel:g, wert:p.wert, art:p.art}); if (punkte[g] === p) delete punkte[g]; wartendMerken(); }
  return true;
}
const listeners = [];
function changed(){ listeners.forEach(f => { try { f(); } catch(e){} }); paint(); }
const K = window.GHKonto = {
  get name(){ return token ? name : null; },
  get(k, d){ return k in data ? data[k] : d; },
  set(k, v){ data[k] = v; keep(); felder.add(k); wartendMerken(); paint(); },
  onChange(f){ listeners.push(f); },
  vorSichern(f){ vorher.push(f); }, // Spiel kann vor dem Speichern seinen aktuellen Stand ablegen
  sichern, get ungesichert(){ return ungesichert(); },
  score(spiel, wert, art){ const r = data.rekorde || {}; if (!besser(wert, r[spiel], art)) return; r[spiel] = wert; data.rekorde = r; keep(); punkte[spiel] = {wert, art}; wartendMerken(); paint(); },
  tops: spiele => call("/api/tops?spiele=" + spiele.map(encodeURIComponent).join(",")).then(j => j.listen).catch(() => null), // viele Bestenlisten mit einer Abfrage
  top: spiel => call("/api/top?spiel=" + encodeURIComponent(spiel)).then(j => j.liste).catch(() => []),
  // wahl(): fragt bei zwei verschiedenen Ständen, welcher gelten soll – "konto" oder "geraet"
  async login(n, pw, neu, wahl, gleichSichern){
    const j = await call(neu ? "/api/register" : "/api/login", {name:n, pw}), srv = await auspacken(j.data || {});
    if (besitzer() && besitzer() !== j.name) lokalLeeren(); // Stände eines anderen Kontos in diesem Browser nicht übernehmen
    sperre = true;
    const doppelt = lokaleStaende().some(k => { const e = srv["s:" + k]; return e && e.v !== null && e.v !== orgGet.call(localStorage, k) && !/thema|design|tempo|name|zuletzt/.test(k); });
    const geraet = doppelt && wahl && await wahl() === "geraet";
    token = j.token; name = j.name; ls.set(TK, token); ls.set(NK, name); ls.set("gh-sync-besitzer", name);
    if (geraet) lokaleStaende().forEach(k => { zeiten[k] = Date.now(); });
    for (const k in data) if (k !== "rekorde" && k.slice(0, 2) !== "s:" && (geraet || !(k in srv))) felder.add(k); else felder.delete(k);
    werteUebernehmen(srv); abgleichen(srv, !geraet);
    if (neu || gleichSichern || geraet) try { sessionStorage.setItem("gh-sync-sichern", "1"); } catch(e){}
    changed(); setTimeout(() => location.reload(), 300); return name;
  },
  async logout(){ try { await call("/api/logout", {}); } catch(e){} token = null; name = null; ls.set(TK, null); ls.set(NK, null); sperre = true; lokalLeeren(); ls.set("gh-sync-besitzer", null); changed(); setTimeout(() => location.reload(), 200); },
  async remove(){ await call("/api/delete", {}); token = null; name = null; ls.set(TK, null); ls.set(NK, null); ls.set("gh-sync-besitzer", null); for (const k in data) if (k.slice(0, 2) === "s:") delete data[k]; felder.clear(); punkte = {}; wartendMerken(); changed(); }
};
// Konto laden. true = es gab einen neueren Stand, die Seite wird neu geladen
async function laden(){
  const j = await call("/api/me"), srv = await auspacken(j.data || {});
  name = j.name; ls.set(NK, name); if (besitzer() && besitzer() !== name) lokalLeeren(); ls.set("gh-sync-besitzer", name);
  werteUebernehmen(srv); const neu = abgleichen(srv); geladen = true; changed();
  if (neu){ sperre = true; let n = 0; try { n = +sessionStorage.getItem("gh-sync-neuladen") || 0; } catch(e){} if (Date.now() - n > 20000){ try { sessionStorage.setItem("gh-sync-neuladen", Date.now()); } catch(e){} location.reload(); return true; } sperre = false; }
  return false;
}
K.bereit = token ? laden().then(neu => { let s = null; try { s = sessionStorage.getItem("gh-sync-sichern"); if (!neu) sessionStorage.removeItem("gh-sync-sichern"); } catch(e){} if (!neu && s) klick(); })
  .catch(e => { bereit = true; if (/anmelden/i.test(e.message)){ token = null; ls.set(TK, null); changed(); } }) : Promise.resolve();
/* ---- Anzeige: Knopf in der Kopfzeile + Dialog ---- */
const css = document.createElement("style"); css.textContent = `.kd-sichern{white-space:nowrap}.kd-sichern[data-z="offen"]{background:#F5B301;color:#0B1F45}.kd-sichern[data-z="ok"]{background:#0F7A4F;color:#fff}.kd-sichern:disabled{opacity:.8;cursor:default}
.kd-schwebend{display:none}html.gh-vollbild .kd-schwebend{display:inline-flex;align-items:center;position:fixed;top:10px;right:200px;z-index:10000;border:0;border-radius:999px;padding:9px 14px;font-weight:700;font-size:.95rem;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.kd-hinter{z-index:10001}.kd-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10002;background:#0B1F45;color:#fff;border-radius:12px;padding:12px 18px;font-weight:700;max-width:90vw;box-shadow:0 6px 20px rgba(0,0,0,.35)}.kd-toast[data-f]{background:#B42318}`; document.head.append(css);
let toastT; function toast(t, fehler){ let e = document.getElementById("kd-toast"); if (!e){ e = document.createElement("div"); e.id = "kd-toast"; e.className = "kd-toast"; e.setAttribute("role", "status"); document.body.append(e); } if (fehler) e.dataset.f = "1"; else delete e.dataset.f; e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, fehler ? 6000 : 2500); }
async function klick(){ if (!token) return dialog(true); try { if (await sichern()) toast("✓ Gespeichert – auf jedem Gerät verfügbar"); } catch(e){ toast("Nicht gespeichert: " + netzText(e), true); } }
function paint(){ const b = document.getElementById("konto-knopf"); if (b) b.textContent = token ? "👤 " + name : "👤 Anmelden";
  const z = laeuft ? "laeuft" : token ? (!geladen || ungesichert() ? "offen" : "ok") : "gast";
  document.querySelectorAll(".kd-sichern").forEach(k => { if (k.dataset.z === z) return; k.dataset.z = z; k.disabled = z === "laeuft"; k.textContent = z === "laeuft" ? "⏳ Speichert …" : z === "ok" ? "✓ Gespeichert" : "💾 Speichern"; k.title = z === "ok" ? "Alles ist im Spielkonto gespeichert" : z === "gast" ? "Anmelden und Spielstand speichern" : "Noch nicht im Spielkonto gespeichert"; }); }
function dialog(zumSichern){
  let d = document.getElementById("konto-dialog");
  if (!d){ d = document.createElement("div"); d.id = "konto-dialog"; d.className = "kd-hinter"; document.body.append(d); d.addEventListener("click", e => { if (e.target === d && !d.dataset.fest) d.hidden = true; }); }
  if (token){
    d.innerHTML = `<div class="kd"><h2>Hallo ${name.replace(/[<>&]/g, "")}! 👋</h2><p>Mit <b>💾 Speichern</b> legst du alles im Spielkonto ab: Spielstände (z. B. Wildherz-Insel, Pony, Baukasten, Testdepot), Rekorde, Figuren und Spielgeld. Auf jedem Gerät, auf dem du dich anmeldest, geht es dort weiter. Ohne Klick bleibt der Stand nur in diesem Browser.</p>
      <p class="kd-r" id="kd-rek"></p><p class="kd-f" id="kd-f" role="alert"></p><div class="kd-k"><button class="gbtn" id="kd-si">💾 Speichern</button><button class="gbtn alt" id="kd-aus">Abmelden</button><button class="gbtn alt" id="kd-zu">Schließen</button></div>
      <p class="kd-klein"><a href="#" id="kd-del">Konto löschen</a></p></div>`;
    const r = data.rekorde || {}; d.querySelector("#kd-rek").innerHTML = Object.keys(r).length ? "<b>Deine Rekorde:</b><br>" + Object.entries(r).map(([k, v]) => k + ": " + v).join("<br>") : "";
    d.querySelector("#kd-si").onclick = () => { d.hidden = true; klick(); };
    d.querySelector("#kd-aus").onclick = async () => { if (geladen && !ungesichert()){ await K.logout(); d.hidden = true; return; }
      const f = d.querySelector("#kd-f"), k = d.querySelector(".kd-k"); f.textContent = "Es gibt Spielstände, die noch nicht gespeichert sind. Beim Abmelden werden sie aus diesem Browser gelöscht.";
      k.innerHTML = '<button class="gbtn" id="kd-sa">💾 Speichern und abmelden</button><button class="gbtn alt" id="kd-oa">Ohne Speichern abmelden</button><button class="gbtn alt" id="kd-zu">Abbrechen</button>';
      k.querySelector("#kd-zu").onclick = () => { d.hidden = true; }; k.querySelector("#kd-oa").onclick = async () => { await K.logout(); d.hidden = true; };
      k.querySelector("#kd-sa").onclick = async () => { f.textContent = "Speichert …"; try { if (await sichern()){ await K.logout(); d.hidden = true; } } catch(e){ f.textContent = "Nicht gespeichert, du bleibst angemeldet: " + netzText(e); } }; };
    d.querySelector("#kd-del").onclick = async e => { e.preventDefault(); if (confirm("Spielkonto mit allen Spielständen endgültig löschen?")){ try { await K.remove(); d.hidden = true; } catch(err){ alert(err.message); } } };
  } else {
    d.innerHTML = `<div class="kd"><h2>${zumSichern ? "💾 Zum Speichern anmelden" : "Spielkonto"}</h2><p>Ein Konto für alle Spiele: Mit „💾 Speichern“ kommen Spielstände, Rekorde, eigene Figuren und Spielgeld in dein Konto und sind auf jedem Gerät da. Kostenlos, ohne E-Mail. Ohne Anmeldung bleibt alles nur in diesem Browser.</p>
      <label>Spielername<input id="kd-n" autocomplete="username" maxlength="20"></label><label>Passwort<input id="kd-p" type="password" autocomplete="current-password" maxlength="100"></label>
      <p class="kd-f" id="kd-f" role="alert"></p><div class="kd-k"><button class="gbtn" id="kd-in">Anmelden</button><button class="gbtn alt" id="kd-neu">Neues Konto</button></div>
      <p class="kd-klein">Ohne E-Mail kann ein vergessenes Passwort nicht zurückgesetzt werden – bitte gut merken. Gespeichert werden nur Spielername, verschlüsseltes Passwort und Spielstände (<a href="datenschutz.html">Datenschutz</a>).</p></div>`;
    const go = async neu => { const f = d.querySelector("#kd-f"); f.textContent = "…"; try { await K.login(d.querySelector("#kd-n").value.trim(), d.querySelector("#kd-p").value, neu, wahl, zumSichern); d.hidden = true; } catch(e){ f.textContent = netzText(e); } };
    const wahl = () => new Promise(ok => { d.dataset.fest = "1"; d.innerHTML = '<div class="kd"><h2>Welcher Spielstand soll gelten?</h2><p>In deinem Konto liegt schon ein Spielstand, und in diesem Browser gibt es einen anderen. Der andere wird ersetzt.</p><div class="kd-k"><button class="gbtn" id="kd-wk">☁️ Aus dem Konto</button><button class="gbtn alt" id="kd-wg">📱 Von diesem Gerät</button></div></div>';
      const w = x => () => { delete d.dataset.fest; ok(x); }; d.querySelector("#kd-wk").onclick = w("konto"); d.querySelector("#kd-wg").onclick = w("geraet"); });
    d.querySelector("#kd-in").onclick = () => go(false); d.querySelector("#kd-neu").onclick = () => go(true);
  }
  const z = d.querySelector("#kd-zu"); if (z) z.onclick = () => d.hidden = true;
  d.hidden = false;
}
document.addEventListener("DOMContentLoaded", () => { const b = document.getElementById("konto-knopf"); if (b){ b.onclick = () => dialog(); const k = document.createElement("button"); k.type = "button"; k.className = "gbtn kd-sichern"; k.onclick = klick; b.before(k); }
  const v = document.createElement("button"); v.type = "button"; v.className = "kd-sichern kd-schwebend"; v.onclick = klick; document.body.append(v); paint(); });
})();
