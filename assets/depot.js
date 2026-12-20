/* Geldhirn Testdepot – Börsen-Simulator mit Spielgeld. Kryptokurse live (CoinGecko), Aktienkurse simuliert. Keine Anlageberatung. */
(function(){
"use strict";
const $ = s => document.querySelector(s), KEY = "gh-depot", ZEICH = "gh-depot-zeichnungen";
const ton = n => { if (window.GHTon) GHTon(n); };
const eur = (n, d) => (isFinite(n) ? n : 0).toLocaleString("de-DE", {minimumFractionDigits:d === undefined ? 2 : d, maximumFractionDigits:d === undefined ? 2 : d}) + " €";
const pz = n => (n >= 0 ? "+" : "") + n.toLocaleString("de-DE", {minimumFractionDigits:2, maximumFractionDigits:2}) + " %";
const say = t => { $("#status").textContent = t; };

/* ---------- Werte ---------- */
const A = [
 // Kryptos (live)
 {id:"btc", n:"Bitcoin", k:"BTC", typ:"krypto", cg:"bitcoin", vol:.6, profil:"Die älteste und größte Kryptowährung. Begrenzt auf 21 Millionen Einheiten, wird oft als „digitales Gold“ bezeichnet.", chance:["Größte Bekanntheit und Verbreitung", "Feste Obergrenze der Menge"], risiko:["Sehr starke Kursschwankungen", "Abhängig von Regulierung und Stimmung"]},
 {id:"eth", n:"Ethereum", k:"ETH", typ:"krypto", cg:"ethereum", vol:.75, profil:"Plattform für Smart Contracts und dezentrale Anwendungen. Viele andere Token laufen auf Ethereum.", chance:["Breites Ökosystem an Anwendungen", "Einnahmen aus Netzwerkgebühren"], risiko:["Starke Konkurrenz anderer Plattformen", "Technische und regulatorische Risiken"]},
 {id:"sol", n:"Solana", k:"SOL", typ:"krypto", cg:"solana", vol:.95, profil:"Schnelle Blockchain mit niedrigen Gebühren, beliebt für Apps und NFTs.", chance:["Hohe Geschwindigkeit", "Wachsende Entwickler-Community"], risiko:["Netzwerkausfälle in der Vergangenheit", "Sehr hohe Schwankungen"]},
 {id:"xrp", n:"XRP", k:"XRP", typ:"krypto", cg:"ripple", vol:.9, profil:"Kryptowährung für schnelle internationale Zahlungen, eng verbunden mit dem Unternehmen Ripple.", chance:["Fokus auf Banken und Zahlungsverkehr", "Schnelle Transaktionen"], risiko:["Starke Abhängigkeit von einem Unternehmen", "Rechtsstreitigkeiten möglich"]},
 {id:"bnb", n:"BNB", k:"BNB", typ:"krypto", cg:"binancecoin", vol:.7, profil:"Token der Börse Binance und ihrer Blockchain, genutzt u. a. für Gebühren.", chance:["Große Nutzerbasis der Börse", "Vielfältige Einsatzmöglichkeiten"], risiko:["Abhängig vom Erfolg einer einzelnen Börse", "Regulatorischer Druck"]},
 {id:"ada", n:"Cardano", k:"ADA", typ:"krypto", cg:"cardano", vol:.9, profil:"Blockchain-Plattform mit wissenschaftlichem Entwicklungsansatz und Proof-of-Stake.", chance:["Durchdachte, schrittweise Entwicklung", "Energiesparendes Verfahren"], risiko:["Langsame Einführung neuer Funktionen", "Weniger Anwendungen als Konkurrenten"]},
 {id:"doge", n:"Dogecoin", k:"DOGE", typ:"krypto", cg:"dogecoin", vol:1.1, profil:"Ursprünglich als Spaß-Währung gestartet, heute eine der bekanntesten Kryptos.", chance:["Große Fangemeinde", "Hohe Bekanntheit"], risiko:["Kaum fundamentale Grundlage", "Kurs stark von Social Media getrieben"]},
 {id:"link", n:"Chainlink", k:"LINK", typ:"krypto", cg:"chainlink", vol:.95, profil:"Netzwerk, das Blockchains mit Daten aus der echten Welt versorgt (z. B. Kurse).", chance:["Wichtige Infrastruktur für viele Apps", "Breite Nutzung"], risiko:["Konkurrenz durch andere Datendienste", "Hohe Schwankungen"]},
 // Aktien (simuliert)
 {id:"aapl", n:"Apple", k:"AAPL", typ:"aktie", basis:290, vol:.27, drift:.08, profil:"US-Technologiekonzern: iPhone, Mac, iPad, Uhren und ein wachsendes Geschäft mit Diensten.", chance:["Sehr starke Marke und treue Kunden", "Hohe Gewinne aus Diensten"], risiko:["Abhängigkeit vom iPhone", "Handelskonflikte und Lieferketten"]},
 {id:"msft", n:"Microsoft", k:"MSFT", typ:"aktie", basis:375, vol:.25, drift:.09, profil:"Software- und Cloud-Riese: Windows, Office, Azure-Cloud und Spiele.", chance:["Cloud-Geschäft wächst stark", "Wiederkehrende Abo-Umsätze"], risiko:["Hohe Bewertung", "Starke Konkurrenz in der Cloud"]},
 {id:"nvda", n:"Nvidia", k:"NVDA", typ:"aktie", basis:110, vol:.5, drift:.12, profil:"Hersteller von Grafikchips, die vor allem für Künstliche Intelligenz und Rechenzentren gefragt sind.", chance:["Marktführer bei KI-Chips", "Hohes Wachstum"], risiko:["Sehr hohe Erwartungen im Kurs", "Zyklische Chipbranche"]},
 {id:"amzn", n:"Amazon", k:"AMZN", typ:"aktie", basis:230, vol:.32, drift:.08, profil:"Onlinehandel, Cloud-Dienste (AWS), Werbung und Streaming.", chance:["AWS als Gewinnbringer", "Wachsendes Werbegeschäft"], risiko:["Niedrige Margen im Handel", "Regulierung und Wettbewerb"]},
 {id:"googl", n:"Alphabet", k:"GOOGL", typ:"aktie", basis:240, vol:.3, drift:.08, profil:"Mutter von Google und YouTube – lebt vor allem von Werbung, dazu Cloud und KI.", chance:["Dominanz bei Suche und Video", "Starke KI-Forschung"], risiko:["Kartellverfahren", "KI könnte das Suchgeschäft verändern"]},
 {id:"meta", n:"Meta", k:"META", typ:"aktie", basis:520, vol:.38, drift:.08, profil:"Facebook, Instagram und WhatsApp – Werbegeschäft mit Milliarden Nutzern.", chance:["Riesige Nutzerzahlen", "Effizientes Werbegeschäft"], risiko:["Hohe Ausgaben für neue Projekte", "Datenschutz und Regulierung"]},
 {id:"tsla", n:"Tesla", k:"TSLA", typ:"aktie", basis:330, vol:.6, drift:.05, profil:"Elektroautos, Batteriespeicher und Projekte rund um autonomes Fahren.", chance:["Bekannteste E-Auto-Marke", "Energiespeicher-Geschäft"], risiko:["Extrem hohe Schwankungen", "Wachsende Konkurrenz, Preisdruck"]},
 {id:"sap", n:"SAP", k:"SAP", typ:"aktie", basis:230, vol:.25, drift:.07, profil:"Größter Softwarekonzern Europas – Unternehmenssoftware, zunehmend aus der Cloud.", chance:["Umstieg der Kunden in die Cloud", "Sehr feste Kundenbindung"], risiko:["Hohe Bewertung", "Abhängigkeit von Konjunktur der Kunden"]},
 {id:"sie", n:"Siemens", k:"SIE", typ:"aktie", basis:220, vol:.24, drift:.06, profil:"Technologiekonzern: Automatisierung, Gebäudetechnik, Bahn und Software für Fabriken.", chance:["Digitalisierung der Industrie", "Breit aufgestellt"], risiko:["Konjunkturabhängig", "Komplexe Konzernstruktur"]},
 {id:"alv", n:"Allianz", k:"ALV", typ:"aktie", basis:360, vol:.2, drift:.06, profil:"Einer der größten Versicherer der Welt, dazu Vermögensverwaltung.", chance:["Stabile Erträge", "Hohe Dividende"], risiko:["Große Schadenereignisse", "Abhängigkeit von Zinsen und Börsen"]},
 {id:"mbg", n:"Mercedes-Benz", k:"MBG", typ:"aktie", basis:60, vol:.28, drift:.03, profil:"Autobauer im Premiumsegment – Pkw und Vans.", chance:["Starke Luxusmarke", "Hohe Dividende"], risiko:["Wandel zur E-Mobilität", "Abhängigkeit von China"]},
 {id:"ads", n:"Adidas", k:"ADS", typ:"aktie", basis:190, vol:.3, drift:.05, profil:"Sportartikelhersteller: Schuhe, Bekleidung, Ausrüstung.", chance:["Weltweit bekannte Marke", "Große Sportereignisse"], risiko:["Modetrends ändern sich schnell", "Starke Konkurrenz"]},
 {id:"world", n:"Welt-Aktien-ETF", k:"WELT", typ:"aktie", basis:105, vol:.15, drift:.07, profil:"Ein ETF bündelt viele Aktien in einem Wertpapier – hier rund 1.500 Firmen aus Industrieländern.", chance:["Breite Streuung, geringes Einzelrisiko", "Niedrige Kosten"], risiko:["Fällt mit dem Gesamtmarkt", "Viel USA-Anteil"]}
];
const BY = Object.fromEntries(A.map(a => [a.id, a]));

/* ---------- Simulierte Aktienkurse (für alle gleich, deterministisch) ---------- */
const REF = Date.UTC(2026, 11, 20);
function seedRng(str){ let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909)) >>> 0) / 4294967296; }
A.filter(a => a.typ === "aktie").forEach(a => { const r = seedRng(a.id); a.wellen = [0.02, 0.06, 0.2, 0.7, 2, 6, 18, 55, 160, 480, 1400].map(T => [T, a.vol * Math.sqrt(Math.min(T, 365) / 365) * (T > 365 ? .12 : .22 + r() * .16), r() * 6.283]); a.x0 = 0; a.x0 = logSim(a, REF); });
function hash(n, s){ let x = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }
function logSim(a, t){ const d = (t - REF) / 86400000; let x = a.drift * d / 365; for (const [T, amp, ph] of a.wellen) x += amp * Math.sin(2 * Math.PI * d / T + ph); const m = t / 300000, i = Math.floor(m), f = m - i, sd = a.id.length * 7 + a.basis; x += a.vol * .004 * ((hash(i, sd) * (1 - f) + hash(i + 1, sd) * f) - .5); return x - a.x0; }
const simPreis = (a, t) => a.basis * Math.exp(logSim(a, t));

/* ---------- Kurse ---------- */
const kurs = {}, ch24 = {}; let kryptoOk = false, kryptoZeit = 0;
function aktienKurse(){ const t = Date.now(); A.filter(a => a.typ === "aktie").forEach(a => { kurs[a.id] = simPreis(a, t); ch24[a.id] = (kurs[a.id] / simPreis(a, t - 86400000) - 1) * 100; }); }
async function kryptoKurse(){
  const ids = A.filter(a => a.typ === "krypto").map(a => a.cg).join(",");
  try { const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=" + ids + "&vs_currencies=eur&include_24hr_change=true"); if (!r.ok) throw 0; const j = await r.json();
    A.filter(a => a.typ === "krypto").forEach(a => { if (j[a.cg]){ kurs[a.id] = j[a.cg].eur; ch24[a.id] = j[a.cg].eur_24h_change || 0; } }); kryptoOk = true; kryptoZeit = Date.now(); }
  catch(e){ // Ersatzquelle
    try { const syms = A.filter(a => a.typ === "krypto").map(a => '"' + a.k + 'EUR"'); const r = await fetch("https://api.binance.com/api/v3/ticker/24hr?symbols=[" + syms.join(",") + "]"); const j = await r.json(); if (Array.isArray(j)){ j.forEach(x => { const a = A.find(a => a.k + "EUR" === x.symbol); if (a){ kurs[a.id] = +x.lastPrice; ch24[a.id] = +x.priceChangePercent; } }); kryptoOk = true; kryptoZeit = Date.now(); } } catch(e2){ kryptoOk = false; } }
  try { localStorage.setItem("gh-depot-kurse", JSON.stringify({t:Date.now(), kurs, ch24})); } catch(e){}
}
try { const alt = JSON.parse(localStorage.getItem("gh-depot-kurse") || "null"); if (alt){ A.forEach(a => { if (a.typ === "krypto" && alt.kurs[a.id]){ kurs[a.id] = alt.kurs[a.id]; ch24[a.id] = alt.ch24[a.id]; } }); } } catch(e){}

/* ---------- Kursverlauf ---------- */
const cache = {};
const ZR = {"1T":{tage:1, schritt:5 * 60000}, "1W":{tage:7, schritt:30 * 60000}, "1M":{tage:30, schritt:2 * 3600000}, "1J":{tage:365, schritt:86400000}, "5J":{tage:1825, schritt:7 * 86400000}};
async function verlauf(id, zr){
  const a = BY[id], key = id + zr, c = cache[key];
  if (c && Date.now() - c.t < (a.typ === "krypto" ? 300000 : 60000)) return c.d;
  let d;
  if (a.typ === "aktie"){ const {tage, schritt} = ZR[zr], ende = Date.now(); d = []; for (let t = ende - tage * 86400000; t <= ende; t += schritt) d.push([t, simPreis(a, t)]); d.push([ende, simPreis(a, ende)]); }
  else { const tage = Math.min(365, ZR[zr].tage); try { const r = await fetch("https://api.coingecko.com/api/v3/coins/" + a.cg + "/market_chart?vs_currency=eur&days=" + tage); if (!r.ok) throw 0; const j = await r.json(); d = j.prices; } catch(e){ d = c ? c.d : []; } if (kurs[id] && d.length) d.push([Date.now(), kurs[id]]); }
  cache[key] = {t:Date.now(), d}; return d;
}

/* ---------- Spielstand ---------- */
let S;
function neuStart(budget){ S = {start:budget, cash:budget, pos:[], trades:[], kurve:[[Date.now(), budget]], gebuehr:true, nr:1}; speichern(); }
try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){}
if (!S) neuStart(10000);
function speichern(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
function posWert(p){ const k = kurs[p.a]; if (!k) return p.einsatz; return Math.max(0, p.einsatz * (1 + p.dir * p.hebel * (k / p.p0 - 1))); }
function liqPreis(p){ return p.p0 * (1 - p.dir / p.hebel); }
function depotWert(){ return S.cash + S.pos.reduce((s, p) => s + posWert(p), 0); }
function gebuehr(){ return S.gebuehr ? 1 : 0; }
function oeffnen(id, dir, hebel, einsatz, sl, tp){
  const k = kurs[id]; if (!k) return say("Für " + BY[id].n + " gibt es gerade keinen Kurs. Bitte kurz warten.");
  if (!(einsatz >= 1)) return say("Bitte einen Betrag eingeben.");
  if (einsatz + gebuehr() > S.cash + 1e-9) return say("Nicht genug Geld: verfügbar " + eur(S.cash) + ".");
  S.cash -= einsatz + gebuehr();
  const p = {nr:S.nr++, a:id, dir, hebel, einsatz, p0:k, t:Date.now(), sl:sl || null, tp:tp || null};
  S.pos.push(p); S.trades.unshift({t:Date.now(), a:id, art:(dir > 0 ? "Kauf" : "Short") + (hebel > 1 ? " " + hebel + "×" : ""), preis:k, betrag:-einsatz, gv:null});
  kurvePunkt(); speichern(); ton("punkt"); render();
  say((dir > 0 ? "Gekauft: " : "Short eröffnet: ") + BY[id].n + " für " + eur(einsatz) + (hebel > 1 ? " mit Hebel " + hebel + "× (Positionsgröße " + eur(einsatz * hebel) + ")" : "") + ".");
}
function schliessen(nr, grund){
  const i = S.pos.findIndex(p => p.nr === nr); if (i < 0) return; const p = S.pos[i], w = posWert(p);
  S.pos.splice(i, 1); S.cash += w - (w > 0 ? gebuehr() : 0);
  const gv = w - p.einsatz;
  S.trades.unshift({t:Date.now(), a:p.a, art:grund || ((p.dir > 0 ? "Verkauf" : "Short geschlossen") + (p.hebel > 1 ? " " + p.hebel + "×" : "")), preis:kurs[p.a], betrag:w, gv});
  if (S.trades.length > 200) S.trades.length = 200;
  kurvePunkt(); speichern(); ton(gv >= 0 ? (gv > p.einsatz * .2 ? "sieg" : "punkt") : (w === 0 ? "verloren" : "fehler")); render();
  say((grund ? grund + ": " : "Geschlossen: ") + BY[p.a].n + " – " + (gv >= 0 ? "Gewinn " : "Verlust ") + eur(Math.abs(gv)) + ".");
}
function pruefen(){ S.pos.slice().forEach(p => { const k = kurs[p.a]; if (!k) return;
  if (posWert(p) <= 0.0001) return schliessen(p.nr, "Liquidiert ⚠️");
  if (p.sl && (p.dir > 0 ? k <= p.sl : k >= p.sl)) return schliessen(p.nr, "Stop-Loss ausgelöst");
  if (p.tp && (p.dir > 0 ? k >= p.tp : k <= p.tp)) return schliessen(p.nr, "Take-Profit erreicht 🎯"); }); }
function kurvePunkt(){ const t = Date.now(), w = depotWert(), l = S.kurve[S.kurve.length - 1]; if (l && t - l[0] < 60000) l[1] = w; else S.kurve.push([t, w]); if (S.kurve.length > 3000) S.kurve.splice(0, S.kurve.length - 3000); }

/* ---------- Analyse für den Ratgeber ---------- */
function sma(d, n, i){ if (i < n - 1) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += d[k][1]; return s / n; }
function rsi(d, n){ if (d.length < n + 1) return null; let g = 0, l = 0; for (let i = d.length - n; i < d.length; i++){ const x = d[i][1] - d[i - 1][1]; if (x > 0) g += x; else l -= x; } if (l === 0) return 100; const rs = g / l; return 100 - 100 / (1 + rs); }
async function ratgeber(id){
  const a = BY[id], box = $("#ratgeber"); box.innerHTML = "<p class='dp-klein'>Analyse wird berechnet …</p>";
  const d = await verlauf(id, "1J"); if (aktiv !== id) return;
  const n = d.length - 1, k = d[n] ? d[n][1] : kurs[id], s20 = sma(d, 20, n), s50 = sma(d, 50, n), r = rsi(d, 14);
  const p30 = d.length > 30 ? (k / d[Math.max(0, n - 30)][1] - 1) * 100 : 0, p365 = d.length ? (k / d[0][1] - 1) * 100 : 0;
  const rets = []; for (let i = Math.max(1, n - 60); i <= n; i++) rets.push(Math.log(d[i][1] / d[i - 1][1])); const sd = Math.sqrt(rets.reduce((s, x) => s + x * x, 0) / Math.max(1, rets.length)) * Math.sqrt(365) * 100;
  let punkte = 0; const sig = [];
  if (s20 && s50){ if (k > s20 && s20 > s50){ punkte += 2; sig.push(["▲", "Aufwärtstrend: Kurs über dem 20- und 50-Tage-Schnitt."]); } else if (k < s20 && s20 < s50){ punkte -= 2; sig.push(["▼", "Abwärtstrend: Kurs unter dem 20- und 50-Tage-Schnitt."]); } else sig.push(["◆", "Seitwärts: Die Durchschnitte geben kein klares Bild."]); }
  if (r !== null){ if (r > 70){ punkte -= 1; sig.push(["⚠", "RSI " + r.toFixed(0) + ": „überkauft“ – nach starkem Anstieg sind Rücksetzer häufig."]); } else if (r < 30){ punkte += 1; sig.push(["💡", "RSI " + r.toFixed(0) + ": „überverkauft“ – nach starkem Fall gibt es oft Gegenbewegungen."]); } else sig.push(["◆", "RSI " + r.toFixed(0) + ": im neutralen Bereich."]); }
  if (sd > 70){ punkte -= 1; sig.push(["🎢", "Sehr hohe Schwankung (ca. " + sd.toFixed(0) + " % pro Jahr) – nur mit kleinem Einsatz üben."]); } else if (sd < 25) sig.push(["🛡️", "Eher ruhiger Kursverlauf (ca. " + sd.toFixed(0) + " % pro Jahr)."]);
  const ampel = punkte >= 2 ? ["gruen", "Chartbild: eher positiv"] : punkte <= -2 ? ["rot", "Chartbild: eher vorsichtig"] : ["gelb", "Chartbild: neutral"];
  const tipp = punkte >= 2 ? "Spiel-Idee: Probier einen kleinen Kauf ohne Hebel und setz dir einen Stop-Loss etwa 8 % unter dem Kaufkurs." : punkte <= -2 ? "Spiel-Idee: Beobachte erst, ob sich der Kurs fängt – oder teste im Spiel einen kleinen Short, um zu sehen, wie das funktioniert." : "Spiel-Idee: Zeichne dir Hoch- und Tiefpunkte ein und schau, ob der Kurs daraus ausbricht.";
  box.innerHTML = "<div class='dp-ampel " + ampel[0] + "'><b>" + ampel[1] + "</b><span>" + (a.typ === "krypto" ? "Kryptowährung · echte Kurse" : "Aktie · Spielkurs (simuliert)") + "</span></div>"
    + "<p>" + a.profil + "</p><div class='dp-zwei'><div><b>👍 Chancen</b><ul>" + a.chance.map(x => "<li>" + x + "</li>").join("") + "</ul></div><div><b>👎 Risiken</b><ul>" + a.risiko.map(x => "<li>" + x + "</li>").join("") + "</ul></div></div>"
    + "<p><b>Kennzahlen:</b> 30 Tage " + pz(p30) + " · 1 Jahr " + pz(p365) + "</p><ul class='dp-signale'>" + sig.map(s => "<li><span>" + s[0] + "</span>" + s[1] + "</li>").join("") + "</ul>"
    + "<p class='dp-tipp'>" + tipp + "</p><p class='dp-klein'>⚠️ Kein Anlagerat, keine Empfehlung zum Kauf oder Verkauf. Reiner Lern- und Unterhaltungsinhalt, automatisch aus dem Kursverlauf berechnet. " + (a.typ === "aktie" ? "Aktienkurse sind hier simuliert und entsprechen nicht dem echten Börsenkurs." : "") + "</p>";
}

/* ---------- Chart mit Zeichenwerkzeugen ---------- */
const cv = $("#chart"), g = cv.getContext("2d"), CW = 900, CH = 420, PL = 8, PR = 74, PT = 16, PB = 28;
let aktiv = "btc", zr = "1M", daten = [], werkzeug = "maus", farbe = "#FF4FA0", entwurf = null, maus = null, zeichen = {}, indik = true;
try { zeichen = JSON.parse(localStorage.getItem(ZEICH) || "{}"); } catch(e){}
let DPR = 1; function hd(){ const r = cv.getBoundingClientRect(); const k = Math.min(3, Math.max(1, (r.width || CW) * (window.devicePixelRatio || 1) / CW)); if (cv.width !== Math.round(CW * k)){ DPR = k; cv.width = Math.round(CW * k); cv.height = Math.round(CH * k); } }
let skala = null;
function skalaBerechnen(){ if (!daten.length) return null; let mn = Infinity, mx = -Infinity; daten.forEach(d => { mn = Math.min(mn, d[1]); mx = Math.max(mx, d[1]); }); const pad = (mx - mn) * .08 || mx * .02; mn -= pad; mx += pad;
  const t0 = daten[0][0], t1 = daten[daten.length - 1][0]; return {t0, t1, mn, mx, x:t => PL + (t - t0) / (t1 - t0 || 1) * (CW - PL - PR), y:p => PT + (mx - p) / (mx - mn) * (CH - PT - PB), t:x => t0 + (x - PL) / (CW - PL - PR) * (t1 - t0), p:y => mx - (y - PT) / (CH - PT - PB) * (mx - mn)}; }
function fmtP(p){ return p >= 1000 ? p.toLocaleString("de-DE", {maximumFractionDigits:0}) : p >= 1 ? p.toLocaleString("de-DE", {minimumFractionDigits:2, maximumFractionDigits:2}) : p.toLocaleString("de-DE", {maximumFractionDigits:4}); }
function chartZeichnen(){
  hd(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, CW, CH); g.fillStyle = "#fff"; g.fillRect(0, 0, CW, CH);
  skala = skalaBerechnen(); if (!skala){ g.fillStyle = "#64748B"; g.font = "16px system-ui"; g.fillText("Kurse werden geladen …", 30, 60); return; }
  const s = skala;
  // Gitter
  g.strokeStyle = "#EEF2F7"; g.lineWidth = 1; g.fillStyle = "#64748B"; g.font = "12px system-ui";
  for (let i = 0; i <= 5; i++){ const p = s.mn + (s.mx - s.mn) * i / 5, y = s.y(p); g.beginPath(); g.moveTo(PL, y); g.lineTo(CW - PR, y); g.stroke(); g.fillText(fmtP(p), CW - PR + 6, y + 4); }
  for (let i = 0; i <= 5; i++){ const t = s.t0 + (s.t1 - s.t0) * i / 5, x = s.x(t); g.beginPath(); g.moveTo(x, PT); g.lineTo(x, CH - PB); g.stroke(); const dt = new Date(t); g.fillText(zr === "1T" ? dt.toLocaleTimeString("de-DE", {hour:"2-digit", minute:"2-digit"}) : dt.toLocaleDateString("de-DE", {day:"2-digit", month:"2-digit", year:zr === "5J" || zr === "1J" ? "2-digit" : undefined}), Math.min(CW - PR - 50, x - 18), CH - 9); }
  // Fläche + Linie
  const auf = daten[daten.length - 1][1] >= daten[0][1], lf = auf ? "#16A34A" : "#DC2626";
  const gr = g.createLinearGradient(0, PT, 0, CH - PB); gr.addColorStop(0, auf ? "rgba(22,163,74,.22)" : "rgba(220,38,38,.2)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.beginPath(); daten.forEach((d, i) => { const x = s.x(d[0]), y = s.y(d[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineTo(s.x(s.t1), CH - PB); g.lineTo(s.x(s.t0), CH - PB); g.closePath(); g.fillStyle = gr; g.fill();
  g.beginPath(); daten.forEach((d, i) => { const x = s.x(d[0]), y = s.y(d[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = lf; g.lineWidth = 2; g.stroke();
  if (indik) [[20, "#F59E0B"], [50, "#6366F1"]].forEach(([n, c]) => { g.beginPath(); let st = false; daten.forEach((d, i) => { const m = sma(daten, n, i); if (m === null) return; const x = s.x(d[0]), y = s.y(m); st ? g.lineTo(x, y) : (g.moveTo(x, y), st = true); }); g.strokeStyle = c; g.lineWidth = 1.4; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); });
  // Positionen markieren
  S.pos.filter(p => p.a === aktiv).forEach(p => { const y = s.y(p.p0); if (y < PT || y > CH - PB) return; g.strokeStyle = p.dir > 0 ? "#0A4DB0" : "#9333EA"; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(PL, y); g.lineTo(CW - PR, y); g.stroke(); g.setLineDash([]); g.fillStyle = g.strokeStyle; g.font = "bold 11px system-ui"; g.fillText((p.dir > 0 ? "Kauf " : "Short ") + fmtP(p.p0) + (p.hebel > 1 ? " · " + p.hebel + "×" : ""), PL + 4, y - 4);
    if (p.hebel > 1){ const ly = s.y(liqPreis(p)); if (ly > PT && ly < CH - PB){ g.strokeStyle = "#DC2626"; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(PL, ly); g.lineTo(CW - PR, ly); g.stroke(); g.setLineDash([]); g.fillStyle = "#DC2626"; g.fillText("Liquidation " + fmtP(liqPreis(p)), PL + 4, ly - 4); } } });
  // Zeichnungen
  (zeichen[aktiv] || []).concat(entwurf ? [entwurf] : []).forEach(z => zeichneObjekt(z, s));
  // Letzter Kurs
  const lp = daten[daten.length - 1][1], ly = s.y(lp); g.fillStyle = lf; g.beginPath(); g.roundRect(CW - PR + 2, ly - 10, PR - 4, 20, 4); g.fill(); g.fillStyle = "#fff"; g.font = "bold 12px system-ui"; g.fillText(fmtP(lp), CW - PR + 6, ly + 4);
  // Fadenkreuz
  if (maus && maus.x > PL && maus.x < CW - PR && maus.y > PT && maus.y < CH - PB){ g.strokeStyle = "rgba(15,23,42,.35)"; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(maus.x, PT); g.lineTo(maus.x, CH - PB); g.moveTo(PL, maus.y); g.lineTo(CW - PR, maus.y); g.stroke(); g.setLineDash([]);
    const p = s.p(maus.y); g.fillStyle = "#0F172A"; g.beginPath(); g.roundRect(CW - PR + 2, maus.y - 10, PR - 4, 20, 4); g.fill(); g.fillStyle = "#fff"; g.font = "12px system-ui"; g.fillText(fmtP(p), CW - PR + 6, maus.y + 4);
    if (werkzeug === "maus"){ const t = s.t(maus.x); let best = daten[0]; daten.forEach(d => { if (Math.abs(d[0] - t) < Math.abs(best[0] - t)) best = d; }); const bx = s.x(best[0]), by = s.y(best[1]); g.fillStyle = lf; g.beginPath(); g.arc(bx, by, 4, 0, 7); g.fill();
      const txt = new Date(best[0]).toLocaleString("de-DE", {day:"2-digit", month:"2-digit", year:"2-digit", hour:zr === "1T" || zr === "1W" ? "2-digit" : undefined, minute:zr === "1T" || zr === "1W" ? "2-digit" : undefined}) + "  " + fmtP(best[1]) + " €"; g.font = "bold 12px system-ui"; const w = g.measureText(txt).width + 14; const tx = Math.min(CW - PR - w - 4, bx + 10); g.fillStyle = "rgba(15,23,42,.88)"; g.beginPath(); g.roundRect(tx, PT + 4, w, 22, 6); g.fill(); g.fillStyle = "#fff"; g.fillText(txt, tx + 7, PT + 19); } }
}
function zeichneObjekt(z, s){ g.strokeStyle = z.f; g.fillStyle = z.f; g.lineWidth = 2.2; const P = q => [s.x(q[0]), s.y(q[1])];
  if (z.typ === "linie" || z.typ === "rechteck"){ const [x1, y1] = P(z.a), [x2, y2] = P(z.b); if (z.typ === "linie"){ g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); [x1, x2].forEach((x, i) => { g.beginPath(); g.arc(x, i ? y2 : y1, 3, 0, 7); g.fill(); }); } else { g.globalAlpha = .12; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.globalAlpha = 1; g.strokeRect(x1, y1, x2 - x1, y2 - y1); } }
  if (z.typ === "waagerecht"){ const y = s.y(z.a[1]); g.setLineDash([8, 5]); g.beginPath(); g.moveTo(PL, y); g.lineTo(CW - PR, y); g.stroke(); g.setLineDash([]); g.font = "bold 11px system-ui"; g.fillText(fmtP(z.a[1]), PL + 6, y - 5); }
  if (z.typ === "frei"){ g.beginPath(); z.pts.forEach((q, i) => { const [x, y] = P(q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  if (z.typ === "notiz"){ const [x, y] = P(z.a); g.font = "bold 14px system-ui"; const w = g.measureText(z.text).width + 12; g.globalAlpha = .9; g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x, y - 20, w, 24, 6); g.fill(); g.globalAlpha = 1; g.strokeRect(x, y - 20, w, 24); g.fillStyle = z.f; g.fillText(z.text, x + 6, y - 3); } }
function cpos(e){ const r = cv.getBoundingClientRect(); return {x:(e.clientX - r.left) * CW / r.width, y:(e.clientY - r.top) * CH / r.height}; }
function abstSeg(px, py, x1, y1, x2, y2){ const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy; let t = l ? ((px - x1) * dx + (py - y1) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); }
function treffer(z, m, s){ const P = q => [s.x(q[0]), s.y(q[1])];
  if (z.typ === "waagerecht") return Math.abs(s.y(z.a[1]) - m.y) < 8;
  if (z.typ === "linie"){ const [x1, y1] = P(z.a), [x2, y2] = P(z.b); return abstSeg(m.x, m.y, x1, y1, x2, y2) < 8; }
  if (z.typ === "rechteck"){ const [x1, y1] = P(z.a), [x2, y2] = P(z.b); return m.x > Math.min(x1, x2) - 6 && m.x < Math.max(x1, x2) + 6 && m.y > Math.min(y1, y2) - 6 && m.y < Math.max(y1, y2) + 6; }
  if (z.typ === "notiz"){ const [x, y] = P(z.a); return m.x > x && m.x < x + 140 && m.y > y - 22 && m.y < y + 4; }
  if (z.typ === "frei") return z.pts.some((q, i) => i && abstSeg(m.x, m.y, ...P(z.pts[i - 1]), ...P(q)) < 8); return false; }
function zeichenSpeichern(){ try { localStorage.setItem(ZEICH, JSON.stringify(zeichen)); } catch(e){} }
cv.addEventListener("pointerdown", e => { if (!skala) return; const m = cpos(e), s = skala, q = [s.t(m.x), s.p(m.y)]; cv.setPointerCapture(e.pointerId);
  if (werkzeug === "maus") return;
  if (werkzeug === "radierer"){ const l = zeichen[aktiv] || []; for (let i = l.length - 1; i >= 0; i--) if (treffer(l[i], m, s)){ l.splice(i, 1); zeichenSpeichern(); ton("zug"); break; } chartZeichnen(); return; }
  if (werkzeug === "waagerecht"){ (zeichen[aktiv] = zeichen[aktiv] || []).push({typ:"waagerecht", a:q, f:farbe}); zeichenSpeichern(); ton("zug"); chartZeichnen(); return; }
  if (werkzeug === "notiz"){ const text = ($("#notiztext").value || "Notiz").slice(0, 30); (zeichen[aktiv] = zeichen[aktiv] || []).push({typ:"notiz", a:q, f:farbe, text}); zeichenSpeichern(); ton("zug"); chartZeichnen(); return; }
  entwurf = werkzeug === "frei" ? {typ:"frei", pts:[q], f:farbe} : {typ:werkzeug, a:q, b:q, f:farbe}; });
cv.addEventListener("pointermove", e => { maus = cpos(e); if (entwurf && skala){ const q = [skala.t(maus.x), skala.p(maus.y)]; if (entwurf.typ === "frei") entwurf.pts.push(q); else entwurf.b = q; } chartZeichnen(); });
cv.addEventListener("pointerup", () => { if (entwurf){ const ok = entwurf.typ === "frei" ? entwurf.pts.length > 2 : (entwurf.a[0] !== entwurf.b[0] || entwurf.a[1] !== entwurf.b[1]); if (ok){ (zeichen[aktiv] = zeichen[aktiv] || []).push(entwurf); zeichenSpeichern(); ton("zug"); } entwurf = null; chartZeichnen(); } });
cv.addEventListener("pointerleave", () => { if (!entwurf){ maus = null; chartZeichnen(); } });
window.addEventListener("resize", () => setTimeout(chartZeichnen, 80));

/* ---------- Oberfläche ---------- */
let filter = "alle";
function marktListe(){ const box = $("#markt"); box.innerHTML = "";
  A.filter(a => filter === "alle" || a.typ === filter).forEach(a => { const k = kurs[a.id], c = ch24[a.id] || 0, b = document.createElement("button"); b.type = "button"; b.className = "dp-wert" + (a.id === aktiv ? " an" : "");
    b.innerHTML = "<span class='dp-name'><b>" + a.n + "</b><small>" + a.k + (a.typ === "aktie" ? " · Spielkurs" : " · live") + "</small></span><span class='dp-kurs'><b>" + (k ? fmtP(k) + " €" : "…") + "</b><small class='" + (c >= 0 ? "plus" : "minus") + "'>" + pz(c) + "</small></span>";
    b.onclick = () => waehle(a.id); box.append(b); }); }
async function waehle(id){ aktiv = id; marktListe(); const a = BY[id]; $("#d-name").textContent = a.n + " (" + a.k + ")"; $("#d-typ").textContent = a.typ === "krypto" ? "Kryptowährung · echte Kurse, Stand alle 60 Sekunden" : "Aktie · simulierter Spielkurs, nicht der echte Börsenkurs"; ticket(); ladeChart(); ratgeber(id); positionen(); }
async function ladeChart(){ daten = []; chartZeichnen(); const id = aktiv, z = zr; const d = await verlauf(id, z); if (id !== aktiv || z !== zr) return; daten = d.slice(); chartZeichnen(); kopf(); }
function kopf(){ const k = kurs[aktiv]; $("#d-kurs").textContent = k ? fmtP(k) + " €" : "…"; if (daten.length){ const c = (daten[daten.length - 1][1] / daten[0][1] - 1) * 100; const el = $("#d-aend"); el.textContent = pz(c) + " (" + zr + ")"; el.className = c >= 0 ? "plus" : "minus"; } }
function ticket(){ const k = kurs[aktiv], h = +$("#o-hebel").value, e = +$("#o-betrag").value || 0, dir = $("#o-richtung").value === "short" ? -1 : 1;
  $("#o-info").innerHTML = k ? "Positionsgröße: <b>" + eur(e * h) + "</b> · entspricht " + ((e * h) / k).toLocaleString("de-DE", {maximumFractionDigits:6}) + " " + BY[aktiv].k + (h > 1 ? "<br>⚠️ Liquidation bei <b>" + fmtP(k * (1 - dir / h)) + " €</b> (" + (100 / h).toFixed(1).replace(".", ",") + " % Bewegung gegen dich = Einsatz weg)" : "") + (S.gebuehr ? "<br>Ordergebühr: 1,00 €" : "") : "Kurs wird geladen …";
  $("#o-kaufen").textContent = dir > 0 ? (h > 1 ? "📈 Long " + h + "× eröffnen" : "Kaufen") : "📉 Short " + h + "× eröffnen"; }
function positionen(){ const box = $("#positionen"); if (!S.pos.length){ box.innerHTML = "<p class='dp-klein'>Noch keine offenen Positionen. Wähle links einen Wert und kaufe ihn.</p>"; return; }
  box.innerHTML = "<table class='dp-tab'><tr><th>Wert</th><th>Art</th><th class='z'>Einsatz</th><th class='z'>Einstieg</th><th class='z'>Aktuell</th><th class='z'>Wert</th><th class='z'>G/V</th><th></th></tr>" + S.pos.map(p => { const w = posWert(p), gv = w - p.einsatz, k = kurs[p.a];
    return "<tr><td><a href='#' data-w='" + p.a + "'>" + BY[p.a].n + "</a></td><td>" + (p.dir > 0 ? "Long" : "Short") + (p.hebel > 1 ? " " + p.hebel + "×" : "") + (p.sl ? "<br><small>SL " + fmtP(p.sl) + "</small>" : "") + (p.tp ? "<br><small>TP " + fmtP(p.tp) + "</small>" : "") + "</td><td class='z'>" + eur(p.einsatz) + "</td><td class='z'>" + fmtP(p.p0) + "</td><td class='z'>" + (k ? fmtP(k) : "–") + "</td><td class='z'>" + eur(w) + "</td><td class='z " + (gv >= 0 ? "plus" : "minus") + "'>" + eur(gv) + "<br><small>" + pz(gv / p.einsatz * 100) + "</small></td><td><button type='button' class='gbtn alt dp-mini' data-zu='" + p.nr + "'>Schließen</button></td></tr>"; }).join("") + "</table>";
  box.querySelectorAll("[data-zu]").forEach(b => b.onclick = () => schliessen(+b.dataset.zu)); box.querySelectorAll("[data-w]").forEach(a => a.onclick = e => { e.preventDefault(); waehle(a.dataset.w); }); }
function verlaufListe(){ const box = $("#trades"); if (!S.trades.length){ box.innerHTML = "<p class='dp-klein'>Noch keine Käufe oder Verkäufe.</p>"; return; }
  box.innerHTML = "<table class='dp-tab'><tr><th>Zeit</th><th>Wert</th><th>Vorgang</th><th class='z'>Kurs</th><th class='z'>Betrag</th><th class='z'>G/V</th></tr>" + S.trades.slice(0, 40).map(t => "<tr><td>" + new Date(t.t).toLocaleString("de-DE", {day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit"}) + "</td><td>" + BY[t.a].n + "</td><td>" + t.art + "</td><td class='z'>" + (t.preis ? fmtP(t.preis) : "–") + "</td><td class='z'>" + eur(t.betrag) + "</td><td class='z " + (t.gv === null ? "" : t.gv >= 0 ? "plus" : "minus") + "'>" + (t.gv === null ? "" : eur(t.gv)) + "</td></tr>").join("") + "</table>"; }
function uebersicht(){ const w = depotWert(), gv = w - S.start;
  $("#u-wert").textContent = eur(w, 2); $("#u-cash").textContent = eur(S.cash, 2); $("#u-gv").textContent = eur(gv, 2) + " (" + pz(gv / S.start * 100) + ")"; $("#u-gv").className = gv >= 0 ? "plus" : "minus"; $("#u-start").textContent = eur(S.start, 0);
  verteilung(w); kurve(); }
function verteilung(w){ const c = $("#verteilung"), q = c.getContext("2d"), dp = Math.min(2, window.devicePixelRatio || 1); c.width = 220 * dp; c.height = 220 * dp; q.setTransform(dp, 0, 0, dp, 0, 0);
  const teile = [["Bargeld", S.cash, "#CBD5E1"]]; const farben = ["#0A4DB0","#FF4FA0","#16A34A","#F59E0B","#9333EA","#06B6D4","#DC2626","#84CC16"]; const summe = {}; S.pos.forEach(p => summe[p.a] = (summe[p.a] || 0) + posWert(p)); Object.entries(summe).forEach(([id, v], i) => teile.push([BY[id].n, v, farben[i % farben.length]]));
  let a0 = -Math.PI / 2; teile.forEach(([n, v, f]) => { const a = v / (w || 1) * Math.PI * 2; q.beginPath(); q.moveTo(110, 110); q.arc(110, 110, 100, a0, a0 + a); q.closePath(); q.fillStyle = f; q.fill(); a0 += a; });
  q.fillStyle = "#fff"; q.beginPath(); q.arc(110, 110, 58, 0, 7); q.fill(); q.fillStyle = "#0F172A"; q.font = "bold 15px system-ui"; q.textAlign = "center"; q.fillText(eur(w, 0), 110, 115); q.textAlign = "left";
  $("#legende").innerHTML = teile.map(([n, v, f]) => "<li><i style='background:" + f + "'></i>" + n + " <b>" + (v / (w || 1) * 100).toFixed(1).replace(".", ",") + " %</b></li>").join(""); }
function kurve(){ const c = $("#kurve"), q = c.getContext("2d"), dp = Math.min(2, window.devicePixelRatio || 1), Wk = 520, Hk = 220; c.width = Wk * dp; c.height = Hk * dp; q.setTransform(dp, 0, 0, dp, 0, 0); q.fillStyle = "#fff"; q.fillRect(0, 0, Wk, Hk);
  const d = S.kurve.concat([[Date.now(), depotWert()]]); if (d.length < 2) return; let mn = Math.min(S.start, ...d.map(x => x[1])), mx = Math.max(S.start, ...d.map(x => x[1])); const pad = (mx - mn) * .1 || S.start * .02; mn -= pad; mx += pad;
  const x = i => 10 + i / (d.length - 1) * (Wk - 80), y = v => 10 + (mx - v) / (mx - mn) * (Hk - 30);
  q.strokeStyle = "#CBD5E1"; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(10, y(S.start)); q.lineTo(Wk - 70, y(S.start)); q.stroke(); q.setLineDash([]); q.fillStyle = "#64748B"; q.font = "11px system-ui"; q.fillText("Start " + eur(S.start, 0), Wk - 66, y(S.start) + 4);
  const auf = d[d.length - 1][1] >= S.start; q.beginPath(); d.forEach((p, i) => i ? q.lineTo(x(i), y(p[1])) : q.moveTo(x(i), y(p[1]))); q.strokeStyle = auf ? "#16A34A" : "#DC2626"; q.lineWidth = 2.2; q.stroke();
  q.fillStyle = q.strokeStyle; q.font = "bold 12px system-ui"; q.fillText(eur(d[d.length - 1][1], 0), Wk - 66, y(d[d.length - 1][1]) + 4); }
function render(){ marktListe(); ticket(); positionen(); verlaufListe(); uebersicht(); kopf(); chartZeichnen(); $("#o-gebuehr").checked = S.gebuehr; }

/* ---------- Bedienelemente ---------- */
document.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => { filter = b.dataset.filter; document.querySelectorAll("[data-filter]").forEach(x => x.classList.toggle("alt", x !== b)); marktListe(); });
document.querySelectorAll("[data-zr]").forEach(b => b.onclick = () => { zr = b.dataset.zr; document.querySelectorAll("[data-zr]").forEach(x => x.classList.toggle("alt", x !== b)); if (BY[aktiv].typ === "krypto" && zr === "5J"){ zr = "1J"; say("Für Kryptos gibt es hier höchstens 1 Jahr Verlauf."); document.querySelectorAll("[data-zr]").forEach(x => x.classList.toggle("alt", x.dataset.zr !== "1J")); } ladeChart(); });
document.querySelectorAll("[data-wz]").forEach(b => b.onclick = () => { werkzeug = b.dataset.wz; document.querySelectorAll("[data-wz]").forEach(x => x.classList.toggle("alt", x !== b)); $("#notizfeld").hidden = werkzeug !== "notiz"; cv.style.cursor = werkzeug === "maus" ? "crosshair" : werkzeug === "radierer" ? "not-allowed" : "cell"; });
document.querySelectorAll("[data-farbe]").forEach(b => { b.style.background = b.dataset.farbe; b.onclick = () => { farbe = b.dataset.farbe; document.querySelectorAll("[data-farbe]").forEach(x => x.classList.toggle("an", x === b)); }; });
$("#z-loeschen").onclick = () => { zeichen[aktiv] = []; zeichenSpeichern(); chartZeichnen(); };
$("#z-indik").onclick = () => { indik = !indik; $("#z-indik").classList.toggle("alt", !indik); chartZeichnen(); };
["#o-hebel", "#o-betrag", "#o-richtung"].forEach(s => $(s).addEventListener("input", () => { if ($("#o-richtung").value === "short" && $("#o-hebel").value === "1"){ $("#o-hebel").value = "2"; } ticket(); }));
document.querySelectorAll("[data-anteil]").forEach(b => b.onclick = () => { $("#o-betrag").value = Math.floor(S.cash * +b.dataset.anteil - (S.gebuehr ? 1 : 0)); ticket(); });
$("#o-kaufen").onclick = () => { const dir = $("#o-richtung").value === "short" ? -1 : 1, h = +$("#o-hebel").value, k = kurs[aktiv];
  const slP = +$("#o-sl").value || 0, tpP = +$("#o-tp").value || 0; const sl = slP > 0 && k ? k * (1 - dir * slP / 100) : null, tp = tpP > 0 && k ? k * (1 + dir * tpP / 100) : null;
  oeffnen(aktiv, dir, h, +$("#o-betrag").value, sl, tp); };
$("#o-gebuehr").onchange = () => { S.gebuehr = $("#o-gebuehr").checked; speichern(); ticket(); };
$("#neustart").onclick = () => { const b = $("#neustart"), v = Math.round(+$("#budget").value); if (!(v >= 100 && v <= 10000000)) return say("Bitte ein Startbudget zwischen 100 € und 10.000.000 € eingeben.");
  if (b.dataset.s !== "1"){ b.dataset.s = "1"; b.textContent = "Wirklich neu starten?"; setTimeout(() => { b.dataset.s = ""; b.textContent = "🔄 Neu starten"; }, 3000); return; }
  b.dataset.s = ""; b.textContent = "🔄 Neu starten"; neuStart(v); render(); ton("sieg"); say("Neues Depot mit " + eur(v, 0) + " Spielgeld. Viel Erfolg!"); };
$("#budget").value = S.start;

/* ---------- Takt ---------- */
async function kryptoTakt(){ await kryptoKurse(); pruefen(); render(); if (BY[aktiv].typ === "krypto" && daten.length && kurs[aktiv]){ daten.push([Date.now(), kurs[aktiv]]); chartZeichnen(); } $("#quelle").textContent = kryptoOk ? "Kryptokurse live (CoinGecko), Stand " + new Date(kryptoZeit).toLocaleTimeString("de-DE") : "Kryptokurse gerade nicht erreichbar – letzter bekannter Stand"; }
function aktienTakt(){ aktienKurse(); pruefen(); if (BY[aktiv].typ === "aktie" && daten.length && zr === "1T"){ daten.push([Date.now(), kurs[aktiv]]); } kurvePunkt(); speichern(); render(); }
aktienKurse(); render(); waehle(aktiv); kryptoTakt();
setInterval(kryptoTakt, 60000); setInterval(aktienTakt, 4000);
if (location.hash === "#test") window.__depot = {S:() => S, kurs, A};
let netzStart = null;
window.GHNetzSpiel = {art:"wettkampf", info:"Depot-Wettkampf: Ab dem Start zählt, wer die beste Rendite macht. Dein Depot bleibt, wie es ist.", neu:() => { netzStart = depotWert(); say("🏁 Depot-Wettkampf läuft: Wer macht ab jetzt die beste Rendite?"); }, stand:() => { const w = depotWert(), r = netzStart ? (w / netzStart - 1) * 100 : 0; return {text:"Rendite " + (r >= 0 ? "+" : "") + r.toFixed(2).replace(".", ",") + " %", punkte:+r.toFixed(2), fertig:false, gewonnen:false}; }};
})();
