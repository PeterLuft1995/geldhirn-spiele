/* Spiel-Designs: Standard · Krypto (größte Coins) · Aktien (größte börsennotierte Firmen)
   Nur Namen/Kürzel als Beschreibung – keine Logos, keine Verbindung zu den Projekten/Unternehmen, keine Anlageempfehlung. */
(function(){
"use strict";
// Rangfolge nach Marktkapitalisierung (ohne Stablecoins), Stand 19.12.2026 (Quelle: onvista)
const KRYPTO = [["BTC","Bitcoin"],["ETH","Ethereum"],["BNB","BNB"],["XRP","XRP"],["SOL","Solana"],["TRX","TRON"],["HYPE","Hyperliquid"],["WBT","WhiteBIT Coin"],["ZEC","Zcash"],["RAIN","Rain"],["LEO","LEO Token"],["DOGE","Dogecoin"],["XMR","Monero"],["LINK","Chainlink"],["ADA","Cardano"],["XLM","Stellar"],["BCH","Bitcoin Cash"],["LTC","Litecoin"],["CC","Canton Coin"],["NEAR","Near"]];
// Größte börsennotierte Unternehmen nach Marktkapitalisierung, Stand 02.12.2026 (Quelle: The Motley Fool)
const AKTIEN = [["AAPL","Apple"],["NVDA","Nvidia"],["GOOG","Alphabet"],["MSFT","Microsoft"],["AMZN","Amazon"],["TSM","TSMC"],["SPCX","SpaceX"],["2222","Saudi Aramco"],["TSLA","Tesla"],["META","Meta"],["AVGO","Broadcom"],["ANT","Anthropic"],["LLY","Eli Lilly"],["BRK","Berkshire"],["WMT","Walmart"],["SMSN","Samsung"],["HYNIX","SK Hynix"],["JPM","JPMorgan"],["MU","Micron"],["V","Visa"]];
const PAL = ["#F5B301","#3B82F6","#10B981","#EF4444","#8B5CF6","#EC4899","#14B8A6","#F97316","#6366F1","#84CC16","#06B6D4","#E11D48","#A855F7","#22C55E","#0EA5E9","#D97706","#64748B","#DB2777","#0D9488","#7C3AED"];
let t = "standard"; try { t = localStorage.getItem("gh-thema") || "standard"; } catch(e){}
if (window.GHKonto){ const k = GHKonto.get("thema", null); if (k) t = k; }
const T = window.GHThema = {
  get t(){ return t; },
  set(v){ t = v; try { localStorage.setItem("gh-thema", v); } catch(e){} if (window.GHKonto) GHKonto.set("thema", v); },
  liste(){ return t === "krypto" ? KRYPTO : t === "aktien" ? AKTIEN : null; },
  aktiv(){ return t === "krypto" || t === "aktien"; },
  farbe: i => PAL[i % PAL.length],
  // Kachel (HTML) mit Kürzel; cls: zusätzliche Klassen
  kachel(i, cls){ const L = T.liste(); if (!L) return ""; const [k, n] = L[i % L.length]; return `<span class="tk-kachel ${cls || ""}" style="--tk:${PAL[i % PAL.length]}" title="${n}"><b>${k}</b></span>`; },
  kurz: i => { const L = T.liste(); return L ? L[i % L.length][0] : ""; },
  name: i => { const L = T.liste(); return L ? L[i % L.length][1] : ""; },
  symbol(){ return t === "krypto" ? "₿" : t === "aktien" ? "📈" : "💶"; },
  hinweis(){ return t === "krypto" ? "Krypto-Design: die 20 größten Kryptowährungen nach Marktkapitalisierung ohne Stablecoins (Stand 19.12.2026)." : t === "aktien" ? "Aktien-Design: die 20 größten börsennotierten Unternehmen nach Marktkapitalisierung (Stand 02.12.2026)." : ""; }
};
const css = `.tk-kachel{display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--tk);color:#fff;font:900 clamp(9px,2.6vw,13px)/1 Arial,sans-serif;padding:3px 4px;min-width:2.4em;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25);letter-spacing:.02em}
.thema-wahl{display:inline-flex;align-items:center;gap:4px}.thema-wahl select{border-radius:999px;border:0;padding:6px 8px;font-weight:700;font-size:.85rem;background:#fff;color:#0B1F45}
.thema-hinweis{font-size:.78rem;color:#64748B;background:#F8FAFC;border-radius:8px;padding:6px 10px;margin:8px 0}`;
const s = document.createElement("style"); s.textContent = css; document.head.append(s);
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".hub-kopf nav");
  if (nav){ const w = document.createElement("label"); w.className = "thema-wahl"; w.title = "Spiel-Design";
    w.innerHTML = '🎨 <select aria-label="Spiel-Design"><option value="standard">Standard</option><option value="krypto">₿ Krypto</option><option value="aktien">📈 Aktien</option></select>';
    const sel = w.querySelector("select"); sel.value = t; sel.onchange = () => { T.set(sel.value); location.reload(); }; nav.insertBefore(w, nav.querySelector("#konto-knopf")); }
  const main = document.querySelector("main .container");
  if (main && T.aktiv()){ const p = document.createElement("p"); p.className = "thema-hinweis"; p.textContent = "🎨 " + T.hinweis() + " Namen und Börsenkürzel dienen nur zur Beschreibung – keine Logos, keine Verbindung zu den genannten Projekten oder Unternehmen und keine Anlageempfehlung."; main.prepend(p); }
});
})();

/* Vollbildmodus: ganzer Bildschirm, nur das Spiel; oben rechts ✕ zum Beenden */
(function(){
"use strict";
const css = `.gh-vb-knopf{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:.95rem;background:#0B1F45;color:#fff;cursor:pointer}
.gh-vb-knopf:hover{filter:brightness(1.15)}
.gh-vb-schwebend{position:fixed;left:14px;bottom:14px;z-index:9998;box-shadow:0 4px 14px rgba(0,0,0,.25)}
html.gh-vollbild .hub-kopf,html.gh-vollbild .page-header,html.gh-vollbild footer,html.gh-vollbild .hub-fuss,html.gh-vollbild .gha-knopf,html.gh-vollbild .gha-fenster,html.gh-vollbild .thema-hinweis,html.gh-vollbild .sp-hint,html.gh-vollbild main .section ~ .section,html.gh-vollbild .gh-vb-in-leiste{display:none!important}
html.gh-vollbild,html.gh-vollbild body{background:#F1F5F9;margin:0;overflow:hidden;height:100%}
html.gh-vollbild main{position:fixed;inset:0;overflow:auto;padding:0!important;margin:0!important;display:flex;align-items:center;justify-content:center;z-index:9990;background:#F1F5F9}
html.gh-vollbild main .section{padding:0!important;margin:0!important;width:auto}
html.gh-vollbild .gh-vb-ziel{width:min(1100px,100vw)!important;max-width:none!important;margin:0!important;padding:52px 14px 10px!important;transform-origin:center center}
html.gh-vollbild .gh-vb-ziel[data-vb-frei]{width:100vw!important;padding:50px 0 0!important}
.gh-vb-raus{display:none}
html.gh-vollbild .gh-vb-raus{display:inline-flex;position:fixed;top:10px;right:10px;z-index:10000;padding:9px 14px;border-radius:999px;background:rgba(11,31,69,.88);box-shadow:0 4px 14px rgba(0,0,0,.3)}`;
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
const root = document.documentElement;
const kannApi = !!(root.requestFullscreen || root.webkitRequestFullscreen);
let ziel = null;
function passen(){ // Spiel so groß wie möglich auf den Bildschirm skalieren
  if (!ziel || !root.classList.contains("gh-vollbild")) return;
  if (ziel.hasAttribute("data-vb-frei")){ ziel.style.zoom = ""; return; }
  ziel.style.zoom = 1;
  const w = ziel.scrollWidth, h = ziel.scrollHeight, W = window.innerWidth, H = window.innerHeight;
  if (!w || !h) return;
  const z = Math.max(.5, Math.min(3, Math.min((W - 8) / w, (H - 8) / h)));
  ziel.style.zoom = z.toFixed(3);
}
function an(){
  root.classList.add("gh-vollbild");
  try { const r = root.requestFullscreen ? root.requestFullscreen({navigationUI:"hide"}) : (root.webkitRequestFullscreen && root.webkitRequestFullscreen()); if (r && r.catch) r.catch(() => {}); } catch(e){}
  window.scrollTo(0, 0); window.dispatchEvent(new Event("resize")); setTimeout(passen, 60); setTimeout(passen, 400);
}
function aus(){
  root.classList.remove("gh-vollbild"); if (ziel) ziel.style.zoom = "";
  const fe = document.fullscreenElement || document.webkitFullscreenElement;
  if (fe){ try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch(e){} }
  setTimeout(() => window.dispatchEvent(new Event("resize")), 150);
}
["fullscreenchange","webkitfullscreenchange"].forEach(ev => document.addEventListener(ev, () => {
  if (!(document.fullscreenElement || document.webkitFullscreenElement) && kannApi && root.classList.contains("gh-vollbild")){ aus(); return; }
  setTimeout(passen, 120);
}));
let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(passen, 120); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("gh-vollbild")) aus(); });
document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main");
  if (!main || /(^|\/)(index|rekorde|datenschutz)\.html$|\/$/.test(location.pathname)) return;
  ziel = main.querySelector(".container") || main; ziel.classList.add("gh-vb-ziel");
  const b = document.createElement("button"); b.type = "button"; b.className = "gh-vb-knopf gh-vb-in-leiste"; b.innerHTML = "⛶ Vollbild"; b.title = "Spiel im Vollbild"; b.onclick = an;
  const leiste = main.querySelector(".sp-bar");
  if (leiste) leiste.append(b); else { b.classList.add("gh-vb-schwebend"); document.body.append(b); }
  const r = document.createElement("button"); r.type = "button"; r.className = "gh-vb-knopf gh-vb-raus"; r.innerHTML = "✕ Vollbild beenden"; r.setAttribute("aria-label", "Vollbild beenden"); r.onclick = aus; document.body.append(r);
  // Änderungen im Spiel (z. B. neue Karten) neu einpassen
  if (window.MutationObserver){ let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(passen, 200); }).observe(ziel, {childList:true, subtree:true}); }
});
})();
/* Töne: einschaltbar per Knopf, Zug-Klick, Punkt, Sieg, Niederlage – alles im Browser erzeugt (keine Dateien) */
(function(){
"use strict";
let an = false; try { an = localStorage.getItem("gh-ton") === "1"; } catch(e){}
let ctx = null, master = null; const zuletzt = {};
function audio(){ if (!ctx){ const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); master = ctx.createGain(); master.gain.value = .35; master.connect(ctx.destination); } if (ctx.state === "suspended") ctx.resume(); return ctx; }
function ton(f, start, dauer, typ, laut, bis){ const o = ctx.createOscillator(), g = ctx.createGain(); o.type = typ || "sine"; o.frequency.setValueAtTime(f, start); if (bis) o.frequency.exponentialRampToValueAtTime(bis, start + dauer);
  g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(laut || .5, start + .008); g.gain.exponentialRampToValueAtTime(.001, start + dauer); o.connect(g); g.connect(master); o.start(start); o.stop(start + dauer + .02); }
function rauschen(start, dauer, laut, frei){ const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; fl.type = "bandpass"; fl.frequency.value = frei || 1800; fl.Q.value = .8; g.gain.value = laut || .4; s.connect(fl); fl.connect(g); g.connect(master); s.start(start); }
const KLANG = {
  zug: t => { ton(520, t, .07, "triangle", .45, 380); rauschen(t, .03, .25, 2500); },
  punkt: t => { ton(988, t, .07, "square", .18); ton(1319, t + .07, .16, "square", .18); },
  fehler: t => { ton(220, t, .18, "sawtooth", .18, 160); },
  sieg: t => { [523, 659, 784, 1047].forEach((f, i) => ton(f, t + i * .11, .25, "triangle", .45)); [523, 659, 784].forEach(f => ton(f * 2, t + .5, .7, "sine", .22)); ton(1568, t + .5, .7, "triangle", .2); },
  verloren: t => { [392, 330, 262].forEach((f, i) => ton(f, t + i * .18, .3, "sawtooth", .16, f * .97)); ton(196, t + .56, .6, "triangle", .3, 150); },
  ende: t => { ton(659, t, .2, "triangle", .35); ton(523, t + .18, .35, "triangle", .35); },
  setzen: t => { ton(300, t, .09, "sine", .6, 140); rauschen(t, .05, .3, 900); },
  hauen: t => { rauschen(t, .16, .7, 700); ton(140, t, .12, "square", .12, 80); },
  sprung: t => { ton(330, t, .12, "sine", .25, 520); },
  schritt: t => { rauschen(t, .05, .18, 500); }
};
window.GHTon = function(name){ if (!an || !KLANG[name]) return; const now = performance.now(), min = name === "zug" || name === "punkt" || name === "schritt" ? 70 : 400; if (now - (zuletzt[name] || 0) < min) return;
  if ((name === "zug") && now - (zuletzt.gross || 0) < 500) return; zuletzt[name] = now; if (["sieg","verloren","ende"].includes(name)) zuletzt.gross = now; if (!audio()) return; KLANG[name](ctx.currentTime + .01); };
function einordnen(t){ const s = t.toLowerCase();
  if (/computer gewinnt|bank gewinnt|gewinnt die bank|du hast verloren|verloren|leider nicht|nicht geschafft|pleite!|aus!|spiel vorbei|bombe/.test(s)) return "verloren";
  if (/kugel weg/.test(s)) return "fehler";
  if (/🎉|gewonnen|sieg|geknackt|gelöst|geschafft!|glückwunsch/.test(s)) return "sieg";
  if (/unentschieden|patt|remis|gleichstand/.test(s)) return "ende";
  if (/leider kein|falsch|ungültig|nicht erlaubt|geht nicht/.test(s)) return "fehler";
  if (/paar gefunden|richtig|mühle!/.test(s)) return "punkt";
  return "zug"; }
document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main"); if (!main || /(^|\/)(index|rekorde|datenschutz)\.html$|\/$/.test(location.pathname)) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "gh-vb-knopf gh-ton-knopf";
  const zeig = () => { b.innerHTML = an ? "🔊 Ton an" : "🔇 Ton aus"; b.title = an ? "Töne ausschalten" : "Töne einschalten"; b.setAttribute("aria-pressed", an ? "true" : "false"); b.style.background = an ? "#F5B301" : ""; b.style.color = an ? "#0B1F45" : ""; };
  b.onclick = () => { an = !an; try { localStorage.setItem("gh-ton", an ? "1" : "0"); } catch(e){} zeig(); if (an){ audio(); window.GHTon("punkt"); } };
  zeig(); const leiste = main.querySelector(".sp-bar"); if (leiste) leiste.append(b); else { b.style.cssText += ";position:fixed;left:14px;bottom:64px;z-index:9998"; document.body.append(b); }
  // Online-Mehrspieler (lädt erst beim Antippen)
  const nb = document.createElement("button"); nb.type = "button"; nb.className = "gh-vb-knopf gh-netz-knopf"; nb.innerHTML = "🌐 Online"; nb.title = "Online mit anderen spielen – Raum öffnen oder mit Code beitreten";
  const netz = () => window.GHNetz ? Promise.resolve() : new Promise((ok, f) => { const s = document.createElement("script"); s.src = "assets/netz.js?v=2"; s.onload = ok; s.onerror = f; document.head.append(s); });
  nb.onclick = () => netz().then(() => GHNetz.panel());
  if (leiste) leiste.append(nb); else { nb.style.cssText += ";position:fixed;left:14px;bottom:110px;z-index:9998"; document.body.append(nb); }
  if (/[?&]raum=/.test(location.search)) netz();
  if (main.querySelector("[data-ton-eigen]")) return; // Spiel spielt eigene Töne
  const st = document.querySelector("#status"); let alt = st ? st.textContent : "";
  if (st) new MutationObserver(() => { const t = st.textContent.trim(); if (!t || t === alt) return; alt = t; window.GHTon(einordnen(t)); }).observe(st, {childList:true, characterData:true, subtree:true});
  ["#punkte", "#zuege", "#rest"].forEach(sel => { const e = document.querySelector(sel); if (!e || e.closest(".sp-bar")) return; let a = e.textContent; new MutationObserver(() => { const t = e.textContent; if (t === a) return; const z1 = parseFloat(a.replace(/\D+/g, "")) || 0, z2 = parseFloat(t.replace(/\D+/g, "")) || 0; a = t; window.GHTon(sel === "#punkte" && z2 > z1 ? "punkt" : "zug"); }).observe(e, {childList:true, characterData:true, subtree:true}); });
  main.addEventListener("pointerdown", e => { if (e.target.closest(".sp-bar, select, label, .gh-vb-knopf, a, .sp-hint")) return; if (e.target.closest("button, canvas, svg, [class*='feld'], [class*='karte'], [class*='zelle'], .container > div")) window.GHTon("zug"); }, true);
});
})();
