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

/* Vollbildmodus: nur das Spiel zeigen (Kopf, Fuß, Hinweise und Assistent ausgeblendet) */
(function(){
"use strict";
const css = `.gh-vb-knopf{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:.95rem;background:#0B1F45;color:#fff;cursor:pointer}
.gh-vb-knopf:hover{filter:brightness(1.15)}
.gh-vb-schwebend{position:fixed;left:14px;bottom:14px;z-index:9998;box-shadow:0 4px 14px rgba(0,0,0,.25)}
html.gh-vollbild .hub-kopf,html.gh-vollbild .page-header,html.gh-vollbild footer,html.gh-vollbild .hub-fuss,html.gh-vollbild .gha-knopf,html.gh-vollbild .gha-fenster,html.gh-vollbild .thema-hinweis,html.gh-vollbild .sp-hint,html.gh-vollbild main .section ~ .section{display:none!important}
html.gh-vollbild,html.gh-vollbild body{background:#F1F5F9}
html.gh-vollbild main{min-height:100vh;min-height:100dvh;padding:8px 0 70px}
html.gh-vollbild main .section{padding-top:8px!important;padding-bottom:8px!important}
html.gh-vollbild .gh-vb-knopf.gh-vb-in-leiste{display:none}
.gh-vb-raus{display:none}
html.gh-vollbild .gh-vb-raus{display:inline-flex;position:fixed;right:12px;bottom:12px;z-index:9999;box-shadow:0 4px 14px rgba(0,0,0,.3)}`;
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
const root = document.documentElement;
const kannApi = !!(root.requestFullscreen || root.webkitRequestFullscreen);
function an(){
  root.classList.add("gh-vollbild");
  try { const r = root.requestFullscreen ? root.requestFullscreen() : (root.webkitRequestFullscreen && root.webkitRequestFullscreen()); if (r && r.catch) r.catch(() => {}); } catch(e){}
  window.scrollTo(0, 0); setTimeout(() => window.dispatchEvent(new Event("resize")), 150);
}
function aus(){
  root.classList.remove("gh-vollbild");
  const fe = document.fullscreenElement || document.webkitFullscreenElement;
  if (fe){ try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch(e){} }
  setTimeout(() => window.dispatchEvent(new Event("resize")), 150);
}
function wechsel(){ root.classList.contains("gh-vollbild") ? aus() : an(); }
["fullscreenchange","webkitfullscreenchange"].forEach(ev => document.addEventListener(ev, () => {
  if (!(document.fullscreenElement || document.webkitFullscreenElement) && kannApi && root.classList.contains("gh-vollbild")){ root.classList.remove("gh-vollbild"); setTimeout(() => window.dispatchEvent(new Event("resize")), 150); }
}));
document.addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("gh-vollbild")) aus(); });
document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main");
  if (!main || /(^|\/)(index|rekorde|datenschutz)\.html$|\/$/.test(location.pathname)) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "gh-vb-knopf"; b.innerHTML = "⛶ Vollbild"; b.title = "Nur das Spiel anzeigen"; b.onclick = wechsel;
  const leiste = main.querySelector(".sp-bar");
  if (leiste){ b.classList.add("gh-vb-in-leiste"); leiste.append(b); } else { b.classList.add("gh-vb-schwebend", "gh-vb-in-leiste"); document.body.append(b); }
  const r = document.createElement("button"); r.type = "button"; r.className = "gh-vb-knopf gh-vb-raus"; r.innerHTML = "✕ Vollbild beenden"; r.onclick = aus; document.body.append(r);
});
})();
