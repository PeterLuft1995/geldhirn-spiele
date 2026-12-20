/* Geldhirn Spiele – Online-Mehrspieler für alle Spiele.
   Verbindung direkt zwischen den Geräten (WebRTC über PeerJS). Einer öffnet einen Raum, die anderen treten mit dem Code bei.
   Spiele können sich über window.GHNetzSpiel anmelden:
     {art:"duell", namen:[..], zug:() => 0|1|-1, neu:() => …}   – abwechselnd gegeneinander, Eingaben werden gespiegelt
     {art:"welt", verbinden(netz), trennen()}                     – gemeinsame Welt, das Spiel synchronisiert selbst
     {art:"wettkampf", neu(), stand()}                            – alle spielen dasselbe Feld (Standard für alle anderen Spiele) */
(function(){
"use strict";
if (window.GHNetz) return;
const $ = (s, r) => (r || document).querySelector(s);
const SPIEL = (location.pathname.split("/").pop() || "spiel").replace(/\.html$/, "").replace(/[^a-z0-9-]/gi, "") || "spiel";
const TITEL = (document.querySelector("h1") || {}).textContent || "Spiel";
const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", FARBEN = ["#2F6FD6", "#E5484D", "#16A34A", "#F59E0B", "#9333EA", "#0EA5E9", "#EC4899", "#64748B"];
const main = document.querySelector("main .container") || document.querySelector("main") || document.body;
const spiel = () => window.GHNetzSpiel || {art:"wettkampf"};
const art = () => spiel().art || "wettkampf";
const maxSpieler = () => spiel().max || (art() === "duell" ? 2 : 8);
const handler = {}, ereignis = (t, ...a) => (handler[t] || []).forEach(f => { try { f(...a); } catch(e){ console.error(e); } });
let peer = null, hostConn = null, conns = new Map(), istHost = false, code = "", ich = "", spieler = [], runde = null, verbunden = false, origRandom = Math.random;
let name = ""; try { name = localStorage.getItem("gh-netz-name") || ""; } catch(e){}
if (!name && window.GHKonto && GHKonto.name) name = GHKonto.name;
if (!name) name = "Spieler " + (1 + Math.floor(Math.random() * 90));

/* ---------- Verbindung ---------- */
function peerOptionen(){ const o = {debug:0}; const p = new URLSearchParams(location.search).get("peer"); if (p){ const [h, port] = p.split(":"); Object.assign(o, {host:h, port:+port || 9000, path:"/", secure:false}); } return o; }
function ladePeer(){ return window.Peer ? Promise.resolve() : new Promise((ok, f) => { const s = document.createElement("script"); s.src = "assets/lib/peerjs.min.js?v=155"; s.onload = ok; s.onerror = () => f(new Error("Bibliothek nicht geladen")); document.head.append(s); }); }
const peerId = c => "geldhirn-" + SPIEL + "-" + c;
function neuerCode(){ let c = ""; for (let i = 0; i < 5; i++) c += ZEICHEN[Math.floor(origRandom() * ZEICHEN.length)]; return c; }

async function oeffnen(versuch){
  await ladePeer(); trennen(true); istHost = true; code = neuerCode(); status("Raum wird geöffnet …");
  peer = new Peer(peerId(code), peerOptionen());
  peer.on("open", id => { ich = id; verbunden = true; spieler = [{id, name, farbe:FARBEN[0], seite:0, host:true}]; zeigeRaum(); ereignis("verbunden"); if (art() === "welt" && spiel().verbinden) spiel().verbinden(GHNetz); });
  peer.on("connection", c => { c.on("data", d => vonGast(c, d)); c.on("close", () => abgang(c.peer)); c.on("error", () => abgang(c.peer)); });
  peer.on("error", e => { if (e.type === "unavailable-id" && (versuch || 0) < 3) return oeffnen((versuch || 0) + 1); fehler(e); });
  peer.on("disconnected", () => { if (peer && !peer.destroyed) try { peer.reconnect(); } catch(e){} });
}
async function beitreten(c){
  c = (c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (c.length < 4) return status("Bitte den Raumcode eingeben.");
  await ladePeer(); trennen(true); istHost = false; code = c; status("Verbinde mit Raum " + c + " …");
  peer = new Peer(peerOptionen());
  peer.on("open", id => { ich = id; hostConn = peer.connect(peerId(c), {reliable:true});
    const zeit = setTimeout(() => { if (!verbunden){ status("Keine Antwort von Raum " + c + ". Stimmt der Code und ist der Raum noch offen?"); trennen(true); } }, 15000);
    hostConn.on("open", () => { clearTimeout(zeit); hostConn.send({t:"__hallo", d:{name}}); });
    hostConn.on("data", d => vonHost(d));
    hostConn.on("close", () => { if (verbunden){ hinweis("Die Verbindung zum Raum wurde beendet."); trennen(); } }); });
  peer.on("error", e => { if (e.type === "peer-unavailable"){ status("Raum " + c + " gibt es nicht (mehr). Code prüfen oder neu öffnen lassen."); trennen(true); } else fehler(e); });
}
function trennen(still){
  const war = verbunden; verbunden = false; runde = null; Math.random = origRandom; document.documentElement.classList.remove("ghn-dreh");
  try { if (peer) peer.destroy(); } catch(e){} peer = null; hostConn = null; conns = new Map(); spieler = [];
  if (war){ if (spiel().trennen) try { spiel().trennen(); } catch(e){} ereignis("getrennt"); }
  if (!still){ code = ""; zeigeStart(); } chip();
}
function fehler(e){ console.warn("Netz", e); const t = e && e.type; status(t === "network" || t === "server-error" || t === "socket-error" ? "Der Vermittlungsserver ist gerade nicht erreichbar. Bitte gleich nochmal versuchen." : t === "browser-incompatible" ? "Dieser Browser kann leider keine Direktverbindung (WebRTC)." : "Verbindungsfehler: " + (t || e.message || e)); }

// Gastgeber empfängt
function vonGast(c, env){ if (!env || typeof env !== "object") return; env.v = c.peer;
  if (env.t === "__hallo"){
    if (spieler.length >= maxSpieler()){ c.send({t:"__voll"}); setTimeout(() => c.close(), 300); return; }
    conns.set(c.peer, c); const n = String(env.d.name || "Gast").slice(0, 20), frei = FARBEN.find(f => !spieler.some(s => s.farbe === f)) || FARBEN[spieler.length % 8];
    const seite = [0, 1, 2, 3, 4, 5, 6, 7].find(i => !spieler.some(s => s.seite === i));
    const s = {id:c.peer, name:n, farbe:frei, seite}; spieler.push(s); liste(); hinweis("👋 " + n + " ist dabei."); ton("punkt");
    c.send({t:"__willkommen", d:{code, spieler, art:art(), runde:runde && art() !== "welt" ? {seed:runde.seed, opts:runde.opts} : null}});
    ereignis("beitritt", s); return; }
  if (env.t === "__name"){ const s = spieler.find(x => x.id === c.peer); if (s){ s.name = String(env.d).slice(0, 20); liste(); } return; }
  if (!env.h) conns.forEach((k, id) => { if (id !== c.peer) try { k.send(env); } catch(e){} });
  verarbeite(env);
}
// Gast empfängt
function vonHost(env){ if (!env) return;
  if (env.t === "__voll"){ status("Der Raum ist schon voll (" + maxSpieler() + " Spieler)."); trennen(true); return; }
  if (env.t === "__willkommen"){ verbunden = true; spieler = env.d.spieler; zeigeRaum(); hinweis("✅ Verbunden mit Raum " + code); ton("punkt"); ereignis("verbunden");
    if (art() === "welt" && spiel().verbinden) spiel().verbinden(GHNetz); else if (env.d.runde) starteRunde(env.d.runde.seed, env.d.runde.opts, true); return; }
  if (env.t === "__liste"){ const alt = spieler.map(s => s.id); spieler = env.d; spieler.filter(s => !alt.includes(s.id) && s.id !== ich).forEach(s => ereignis("beitritt", s)); alt.filter(id => !spieler.some(s => s.id === id)).forEach(id => ereignis("abgang", id)); zeigeRaum(); return; }
  verarbeite(env);
}
function abgang(id){ if (!conns.has(id)) return; conns.delete(id); const s = spieler.find(x => x.id === id); spieler = spieler.filter(x => x.id !== id); liste(); if (s) hinweis("🚪 " + s.name + " hat den Raum verlassen."); ereignis("abgang", id); }
function liste(){ if (istHost){ conns.forEach(k => { try { k.send({t:"__liste", d:spieler}); } catch(e){} }); zeigeRaum(); } }
function senden(t, d, o){ o = o || {}; if (!verbunden) return; const env = {t, d, v:ich};
  if (istHost){ if (o.an){ const k = conns.get(o.an); if (k) try { k.send(env); } catch(e){} } else conns.forEach(k => { try { k.send(env); } catch(e){} }); }
  else if (hostConn && hostConn.open){ if (o.nurHost) env.h = 1; try { hostConn.send(env); } catch(e){} } }
function verarbeite(env){ const t = env.t;
  if (t === "__runde") return starteRunde(env.d.seed, env.d.opts);
  if (t === "__stand") return neuerStand(env.v, env.d);
  if (t === "__in") return spiegeln(env.d);
  if (t === "__emoji"){ const s = wer(env.v); emojiZeigen(s, env.d); ereignis("emoji", env.v, env.d); return; }
  ereignis("nachricht:" + t, env.d, env.v); }
const wer = id => spieler.find(s => s.id === id) || {name:"?", farbe:"#64748B"};
const meinSpieler = () => spieler.find(s => s.id === ich) || {seite:0, name, farbe:FARBEN[0]};

/* ---------- Gleicher Zufall für alle ---------- */
function saat(seed){ let a = seed >>> 0; Math.random = function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- Runden (Wettkampf & Duell) ---------- */
function optionenLesen(){ const o = {}; main.querySelectorAll("select[id]").forEach(s => { if (!s.closest(".ghn-panel") && s.id !== "design" && s.id !== "modus") o[s.id] = s.value; }); return o; }
function optionenSetzen(o){ Object.entries(o || {}).forEach(([id, v]) => { const s = document.getElementById(id); if (s && s.tagName === "SELECT" && s.value !== v && [...s.options].some(x => x.value === v)){ s.value = v; s.dispatchEvent(new Event("change", {bubbles:true})); } }); }
function rundeStarten(){ if (!istHost) return; if ((art() === "duell" || art() === "runde") && spieler.length < 2) return hinweis("Warte, bis ein zweiter Spieler im Raum ist."); const seed = Math.floor(origRandom() * 2 ** 31), opts = optionenLesen(); senden("__runde", {seed, opts}); starteRunde(seed, opts); }
function starteRunde(seed, opts){
  runde = {seed, opts, start:performance.now(), stand:{}, ende:false, chips0:window.GHChips ? GHChips.get() : null}; optionenSetzen(opts); saat(seed);
  const sp = spiel();
  if (sp.neu) sp.neu(); else { const n = main.querySelector("#neu"); if (n) n.click(); else { const s = main.querySelector(".sp-bar select"); if (s) s.dispatchEvent(new Event("change", {bubbles:true})); } }
  if (art() === "duell" && sp.drehen){ if (!document.getElementById("ghn-dreh")){ const st = document.createElement("style"); st.id = "ghn-dreh"; st.textContent = sp.drehen.split(",").map(x => ".ghn-dreh " + x + ",.ghn-dreh " + x + ">*").join(",") + "{transform:rotate(180deg)}"; document.head.append(st); } document.documentElement.classList.toggle("ghn-dreh", meinSpieler().seite === 1); }
  if (art() === "duell"){ const me = meinSpieler(); hinweis(me.seite < 2 ? "▶ Neue Partie – du spielst " + ((sp.namen || ["Spieler 1", "Spieler 2"])[me.seite]) + "." : "▶ Neue Partie – du schaust zu."); }
  else hinweis(art() === "runde" ? "▶ Neue Runde – viel Glück!" : "▶ Los geht's – alle haben dasselbe Spielfeld!");
  ton("ende"); zeigeRaum(); chip(); }

// Wettkampf: Stand beobachten und austauschen
const SIEG = /🎉|gewonnen|geschafft|gelöst|geknackt|glückwunsch|alle paare|du gewinnst/i, AUS = /verloren|vorbei|game over|bombe|pleite|leider|nicht geschafft|computer gewinnt|bank gewinnt|aus!/i;
function standLesen(){ const sp = spiel(); if (sp.stand) return sp.stand();
  const zahl = sel => { const e = main.querySelector(sel); return e ? parseFloat(e.textContent.replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, "")) : NaN; };
  let p = ["#punkte", "#chips", "#guthaben", "#konto"].map(zahl).find(x => !isNaN(x));
  if (window.GHChips && runde && runde.chips0 != null){ const d = GHChips.get() - runde.chips0, st2 = (main.querySelector("#status") || {}).textContent || ""; return {text:(d >= 0 ? "+" : "") + d.toLocaleString("de-DE") + " Ꮆ seit Start", punkte:d, gewonnen:false, fertig:false, st:st2}; }
  const z = main.querySelector(".sp-zahlen"), st = (main.querySelector("#status") || {}).textContent || "";
  const text = ((z ? z.innerText.replace(/\s+/g, " ").replace(/🏆[^·]*$/, "") : "") || st).trim().slice(0, 70);
  return {text, punkte:isNaN(p) ? null : p, gewonnen:SIEG.test(st), fertig:SIEG.test(st) || AUS.test(st)}; }
let letzterStand = "";
setInterval(() => { if (!verbunden || !runde || art() !== "wettkampf") return; const s = standLesen(); if (runde.stand[ich] && runde.stand[ich].fertig) return; s.zeit = Math.round((performance.now() - runde.start) / 1000);
  const k = JSON.stringify([s.text, s.punkte, s.fertig]); if (k === letzterStand) return; letzterStand = k; senden("__stand", s); neuerStand(ich, s); }, 800);
function neuerStand(id, s){ if (!runde) return; runde.stand[id] = s; if (s.fertig && id !== ich) hinweis((s.gewonnen ? "🏁 " : "💥 ") + wer(id).name + (s.gewonnen ? " ist fertig (" + s.zeit + " s)!" : " ist raus."));
  const alle = spieler.every(x => runde.stand[x.id] && runde.stand[x.id].fertig);
  if (alle && !runde.ende){ runde.ende = true; const r = rangliste(); const erster = r[0]; hinweis("🏆 " + erster.name + " gewinnt die Runde!"); ton(erster.id === ich ? "sieg" : "ende"); }
  zeigeRaum(); chip(); }
function rangliste(){ return spieler.map(s => Object.assign({}, s, runde.stand[s.id] || {text:"…"})).sort((a, b) => (b.gewonnen ? 1 : 0) - (a.gewonnen ? 1 : 0) || (a.gewonnen && b.gewonnen ? a.zeit - b.zeit : 0) || ((b.punkte || 0) - (a.punkte || 0)) || ((a.fertig ? 1 : 0) - (b.fertig ? 1 : 0))); }

/* ---------- Duell: Eingaben spiegeln ---------- */
const ARTEN = ["pointerdown", "pointerup", "click"];
let melde = 0;
function pfad(el){ const p = []; while (el && el !== main){ const e = el.parentNode; if (!e) return null; p.unshift([...e.children].indexOf(el)); el = e; } return el === main ? p : null; }
function knoten(p){ let el = main; for (const i of p){ el = el && el.children[i]; } return el; }
ARTEN.forEach(typ => main.addEventListener(typ, e => {
  if (!verbunden || !runde || art() !== "duell" || !e.isTrusted) return;
  const t = e.target; if (!(t instanceof Element) || t.closest(".ghn-panel, .ghn-chip, .gh-vb-knopf, select, label, a, .sp-hint, details")) return;
  if (t.closest("#neu, #zurueck")){ e.preventDefault(); e.stopImmediatePropagation(); if (typ === "click"){ if (istHost && t.closest("#neu")) rundeStarten(); else hinweis(t.closest("#neu") ? "Online startet der Gastgeber die nächste Partie." : "Zurücknehmen geht online nicht."); } return; }
  if (t.closest(".sp-bar") && (!t.closest("button") || t.closest("#figbtn, #design, #sortf, #sortw"))) return;
  const sp = spiel(), me = meinSpieler(), dran = sp.zug ? sp.zug() : 0;
  if (dran === -1) return;
  if (me.seite !== dran){ e.preventDefault(); e.stopImmediatePropagation(); if (typ === "click" && performance.now() - melde > 900){ melde = performance.now(); const g = spieler.find(s => s.seite === dran); hinweis(me.seite > 1 ? "Du schaust nur zu." : "⏳ " + (g ? g.name : "Dein Gegner") + " ist am Zug."); } return; }
  const p = pfad(t); if (!p) return; const r = t.getBoundingClientRect();
  senden("__in", {p, e:typ, fx:r.width ? (e.clientX - r.left) / r.width : .5, fy:r.height ? (e.clientY - r.top) / r.height : .5});
}, true));
function spiegeln(d){ const el = knoten(d.p); if (!el) return; const r = el.getBoundingClientRect(), x = r.left + r.width * d.fx, y = r.top + r.height * d.fy;
  const o = {bubbles:true, cancelable:true, clientX:x, clientY:y, button:0, view:window};
  const ev = d.e === "click" ? new MouseEvent("click", o) : (window.PointerEvent ? new PointerEvent(d.e, Object.assign({pointerId:99, pointerType:"mouse", isPrimary:true}, o)) : new MouseEvent(d.e.replace("pointer", "mouse"), o));
  el.dispatchEvent(ev); }

/* ---------- Oberfläche ---------- */
const css = document.createElement("style"); css.textContent = `
.ghn-panel{position:fixed;z-index:10001;right:14px;bottom:14px;width:min(360px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;background:#fff;color:#0B1F45;border-radius:18px;box-shadow:0 14px 44px rgba(0,0,0,.3);padding:14px 16px;font:15px/1.4 system-ui,sans-serif}
.ghn-panel h3{margin:0 0 8px;font-size:1.1rem;display:flex;justify-content:space-between;align-items:center}.ghn-panel h3 button{border:0;background:#F1F5F9;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:1rem}
.ghn-panel input{width:100%;box-sizing:border-box;padding:9px 11px;border:2px solid #CBD5E1;border-radius:10px;font:inherit;margin:4px 0 8px}.ghn-panel input.code{text-transform:uppercase;letter-spacing:.25em;font-weight:800;text-align:center;font-size:1.2rem}
.ghn-panel .ghn-k{display:block;width:100%;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:800;cursor:pointer;margin:6px 0;background:#0A4DB0;color:#fff}.ghn-panel .ghn-k.alt{background:#E2E8F0;color:#0B1F45}.ghn-panel .ghn-k.gruen{background:#16A34A}
.ghn-panel small,.ghn-klein{color:#64748B;font-size:.8rem}.ghn-code{font-size:2rem;font-weight:900;letter-spacing:.2em;text-align:center;background:#FEF3C7;border-radius:12px;padding:6px;margin:6px 0}
.ghn-sp{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #F1F5F9}.ghn-sp i{width:14px;height:14px;border-radius:50%;flex:none}.ghn-sp span{margin-left:auto;font-size:.82rem;color:#475569;text-align:right}
.ghn-emo{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0}.ghn-emo button{border:0;background:#F1F5F9;border-radius:10px;font-size:1.3rem;padding:4px 8px;cursor:pointer}
.ghn-status{min-height:1.2em;color:#B45309;font-weight:600;margin:4px 0}
.ghn-chip{position:fixed;z-index:10000;left:14px;bottom:14px;background:#0B1F45;color:#fff;border-radius:16px;padding:8px 12px;font:600 14px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;max-width:min(320px,calc(100vw - 28px))}
.ghn-chip div{font-weight:500;font-size:12.5px;opacity:.95;margin-top:3px}
.ghn-toast{position:fixed;z-index:10002;left:50%;top:18%;transform:translateX(-50%);background:rgba(11,31,69,.92);color:#fff;padding:10px 18px;border-radius:999px;font:700 15px system-ui,sans-serif;pointer-events:none;animation:ghnT 2.8s forwards;max-width:90vw;text-align:center}
@keyframes ghnT{0%{opacity:0;transform:translate(-50%,-8px)}8%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
.gh-netz-knopf{background:#16A34A!important;color:#fff!important}`; document.head.append(css);
const panel = document.createElement("div"); panel.className = "ghn-panel"; panel.hidden = true; document.body.append(panel);
const chipEl = document.createElement("div"); chipEl.className = "ghn-chip"; chipEl.hidden = true; chipEl.onclick = () => oeffnePanel(); document.body.append(chipEl);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"})[c]);
const artText = () => spiel().info || (art() === "wettkampf" && window.GHChips ? "Wettkampf am Spieltisch: Wer gewinnt ab dem Start am meisten Spielgeld?" : ARTTEXT[art()]);
const ARTTEXT = {duell:"Zu zweit gegeneinander – Zug um Zug, jeder an seinem Gerät.", wettkampf:"Alle bekommen dasselbe Spielfeld. Wer ist schneller oder hat mehr Punkte?", welt:"Gemeinsam in derselben Welt spielen.", runde:"Gemeinsam an einem Tisch – jeder sieht nur seine eigenen Karten. Freie Plätze übernimmt der Computer."};
function kopf(){ return "<h3>🌐 Online spielen <button type='button' data-a='zu' aria-label='Schließen'>✕</button></h3>"; }
function zeigeStart(){ panel.innerHTML = kopf() + "<p class='ghn-klein'>" + esc(TITEL.trim()) + " · " + artText() + "</p>" +
  "<label class='ghn-klein'>Dein Name</label><input data-a='name' maxlength='20' value='" + esc(name) + "'>" +
  "<button type='button' class='ghn-k gruen' data-a='oeffnen'>➕ Neuen Raum öffnen</button>" +
  "<p class='ghn-klein' style='text-align:center;margin:6px 0'>– oder mit Code beitreten –</p><input class='code' data-a='code' maxlength='6' placeholder='CODE' autocomplete='off'>" +
  "<button type='button' class='ghn-k' data-a='beitreten'>🚪 Beitreten</button><p class='ghn-status'></p>" +
  "<small>Die Geräte verbinden sich direkt miteinander (WebRTC). Zum Finden wird kurz der kostenlose Vermittlungsdienst PeerJS genutzt; dabei wird nur der Raumcode übertragen, kein Konto nötig.</small>"; }
function zeigeRaum(){ if (!verbunden) return; const me = meinSpieler(), a = art(), sp = spiel();
  let h = kopf() + "<p class='ghn-klein'>" + artText() + "</p><div class='ghn-code'>" + esc(code) + "</div>" +
    "<button type='button' class='ghn-k alt' data-a='teilen'>🔗 Einladungslink teilen</button>" +
    "<p class='ghn-klein' style='margin:8px 0 2px'>Im Raum (" + spieler.length + "/" + maxSpieler() + "):</p>";
  const r = runde && a === "wettkampf" ? rangliste() : spieler;
  r.forEach((s, i) => { const st = runde && a === "wettkampf" ? (s.gewonnen ? "🏁 " + s.zeit + " s" : s.fertig ? "💥 " : "") + " " + (s.text || "") : a === "duell" ? (s.seite < 2 ? (sp.namen || ["Spieler 1", "Spieler 2"])[s.seite] : "schaut zu") : "";
    h += "<div class='ghn-sp'><i style='background:" + s.farbe + "'></i><b>" + (runde && a === "wettkampf" && runde.ende && i === 0 ? "🏆 " : "") + esc(s.name) + (s.id === ich ? " (du)" : "") + (s.host ? " ⭐" : "") + "</b><span>" + esc(st) + "</span></div>"; });
  if (a !== "welt"){ if (istHost) h += "<button type='button' class='ghn-k gruen' data-a='runde'>" + (runde ? "🔁 Neue Runde für alle" : "▶ Runde starten") + "</button><small>Stell vorher oben Stufe/Optionen ein – sie gelten dann für alle.</small>";
    else h += "<p class='ghn-klein'>" + (runde ? "Runde läuft." : "Warte, bis der Gastgeber die Runde startet …") + "</p>"; }
  h += "<div class='ghn-emo'>" + ["👋", "😀", "😮", "👍", "🎉", "😅", "😡", "❤️"].map(e => "<button type='button' data-e='" + e + "'>" + e + "</button>").join("") + "</div>" +
    "<p class='ghn-status'></p><button type='button' class='ghn-k alt' data-a='verlassen'>🚪 Raum verlassen</button>";
  panel.innerHTML = h; chip(); }
function chip(){ if (!verbunden){ chipEl.hidden = true; return; } chipEl.hidden = !panel.hidden; const a = art(); let t = "🌐 Raum " + code + " · " + spieler.length + " 👥", z = "";
  if (runde && a === "wettkampf") z = rangliste().slice(0, 4).map((s, i) => (runde.ende && i === 0 ? "🏆" : (i + 1) + ".") + " " + esc(s.name) + ": " + esc(s.gewonnen ? "fertig " + s.zeit + " s" : s.fertig ? "raus" : (s.punkte != null ? s.punkte + " P" : s.text || "…"))).join("<br>");
  else if (runde && a === "duell"){ const sp = spiel(), d = sp.zug ? sp.zug() : 0, g = spieler.find(s => s.seite === d); z = d < 0 ? "Partie beendet" : (g && g.id === ich ? "👉 Du bist am Zug" : "⏳ " + esc(g ? g.name : "?") + " ist am Zug"); }
  else if (runde && a === "runde") z = "🃏 Runde läuft";
  else if (!runde && a !== "welt") z = istHost ? "Tippen → Runde starten" : "Warte auf Start …";
  chipEl.innerHTML = t + (z ? "<div>" + z + "</div>" : ""); }
setInterval(() => { if (verbunden && runde && art() === "duell") chip(); }, 700);
function status(t){ const s = $(".ghn-status", panel); if (s) s.textContent = t; else hinweis(t); }
function hinweis(t){ const d = document.createElement("div"); d.className = "ghn-toast"; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2900); }
function emojiZeigen(s, e){ hinweis(s.name + ": " + e); ton("punkt"); }
const ton = n => { if (window.GHTon) GHTon(n); };
panel.addEventListener("click", e => { const b = e.target.closest("[data-a],[data-e]"); if (!b) return; const a = b.dataset.a;
  if (b.dataset.e){ senden("__emoji", b.dataset.e); emojiZeigen(meinSpieler(), b.dataset.e); ereignis("emoji", ich, b.dataset.e); return; }
  if (a === "zu"){ panel.hidden = true; chip(); }
  else if (a === "oeffnen") oeffnen().catch(fehler);
  else if (a === "beitreten") beitreten($("[data-a=code]", panel).value).catch(fehler);
  else if (a === "teilen"){ const url = location.origin + location.pathname + "?raum=" + code, text = "Spiel mit mir " + TITEL.trim() + "! Raumcode " + code;
    if (navigator.share) navigator.share({title:TITEL.trim(), text, url}).catch(() => {}); else navigator.clipboard.writeText(url).then(() => status("Link kopiert: " + url), () => status(url)); }
  else if (a === "runde") rundeStarten();
  else if (a === "verlassen"){ trennen(); hinweis("Du hast den Raum verlassen."); } });
panel.addEventListener("input", e => { if (e.target.dataset.a === "name"){ name = e.target.value.trim() || "Spieler"; try { localStorage.setItem("gh-netz-name", name); } catch(x){} } });
panel.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.a === "code") beitreten(e.target.value).catch(fehler); });
function oeffnePanel(){ if (verbunden) zeigeRaum(); else zeigeStart(); panel.hidden = false; chip(); }

window.GHNetz = {
  get aktiv(){ return verbunden; }, get host(){ return istHost; }, get ich(){ return ich; }, get code(){ return code; }, get spieler(){ return spieler.slice(); }, get name(){ return name; },
  get runde(){ return runde; },
  senden, an:(t, fn) => { (handler[t] = handler[t] || []).push(fn); }, nachricht:(t, fn) => { (handler["nachricht:" + t] = handler["nachricht:" + t] || []).push(fn); },
  wer, meinSpieler, panel:oeffnePanel, hinweis, oeffnen, beitreten, trennen, rundeStarten, saat, original:origRandom
};
window.addEventListener("beforeunload", () => { try { if (peer) peer.destroy(); } catch(e){} });
const q = new URLSearchParams(location.search).get("raum");
if (q && !verbunden){ oeffnePanel(); const c = $("[data-a=code]", panel); if (c) c.value = q.toUpperCase(); status("Gib deinen Namen ein und tippe „Beitreten“."); }
})();
