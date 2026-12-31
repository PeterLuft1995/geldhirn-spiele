/* Pony-Hof – Pony pflegen, schmücken und ausreiten. Eigene Zeichnung, alles im Browser gespeichert. */
(function(){
"use strict";
const $ = s => document.querySelector(s), cv = $("#pony"), g = cv.getContext("2d"), W = 960, H = 600;
const ton = n => { if (window.GHTon) GHTon(n); };
const say = t => $("#status").textContent = t;
const KEY = "gh-pony";
const FELL = [["#FFFFFF","Weiß"],["#F6D7E6","Rosa"],["#D9C2F0","Flieder"],["#C9A27A","Hellbraun"],["#8B5A3C","Braun"],["#F2E3C6","Creme"],["#A9A9B3","Grau"],["#3B3B45","Rappe"]];
const MAEHNE = [["#FF7EB6","Pink"],["#9B6BFF","Lila"],["#5EC8FF","Himmelblau"],["#FFD54A","Gold"],["#FFFFFF","Weiß"],["#3B2A20","Dunkelbraun"],["#FF8A3D","Orange"],["regenbogen","Regenbogen"]];
const ACC = [["schleife","🎀 Schleife",0],["sattel","🐎 Sattel",0],["blumen","🌸 Blumenkranz",15],["decke","🧣 Decke",20],["krone","👑 Krone",30],["fluegel","🪽 Glitzerflügel",50],["horn","✨ Glitzerhorn",40]];
const START = {stil:{maehne:"offen", schweif:"offen", gamaschen:"", schabracke:"#FF9EC7", halfter:"#FF4FA0", hut:false}, reiterin:{haut:"#F6D3B8", frisur:"zopf", haar:"#7A4A2A", augen:"#5B8C3A", oben:"jacke", obenF:"#3A5BD9", unten:"reithose", untenF:"#F2EFE8", stiefel:"#2B2B33", helm:true, helmF:"#1F2A44", lippe:"#E2557A", lid:"#B68CFF", rouge:true, wimpern:true, ohrringe:false, brille:false}, hind:[], taler:0, shop:[], aufgaben:0, name:"Sternchen", fell:"#FFFFFF", maehne:"#FF7EB6", acc:{schleife:true}, frei:["schleife","sattel"], hunger:70, durst:70, sauber:80, glueck:75, energie:90, sterne:10, dreck:[], ts:Date.now(), ritte:0};
let P; try { P = Object.assign({}, JSON.parse(JSON.stringify(START)), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch(e){ P = JSON.parse(JSON.stringify(START)); }
P.stil = Object.assign({}, START.stil, P.stil); P.reiterin = Object.assign({}, START.reiterin, P.reiterin); P.hind = P.hind || [];
const speichern = () => { P.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(P)); } catch(e){} };
const clamp = v => Math.max(0, Math.min(100, v));
(function zeitVergeht(){ const h = Math.min(48, (Date.now() - (P.ts || Date.now())) / 3600000); P.hunger = clamp(P.hunger - h * 5); P.durst = clamp(P.durst - h * 7); P.sauber = clamp(P.sauber - h * 2); P.glueck = clamp(P.glueck - h * 3); P.energie = clamp(P.energie + h * 12);
  const neu = Math.floor(h * 1.5); for (let i = 0; i < neu && P.dreck.length < 8; i++) P.dreck.push(neuerFleck()); })();
function neuerFleck(){ return {x:-80 + Math.random() * 170, y:-185 + Math.random() * 80, r:12 + Math.random() * 10, a:1}; }

/* ---------- Pony zeichnen ---------- */
function maehnenFarbe(i){ if (P.maehne !== "regenbogen") return P.maehne; return ["#FF5E7E","#FF9F43","#FFD54A","#4CD97B","#4FA8FF","#9B6BFF"][i % 6]; }
function dunkler(hex, f){ const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * f, gg = (n >> 8 & 255) * f, b = (n & 255) * f; return "rgb(" + (r | 0) + "," + (gg | 0) + "," + (b | 0) + ")"; }
function pony(x, y, s, o){
  o = o || {}; const t = o.t || 0, lauf = o.lauf || 0, fell = P.fell, rand = dunkler(fell, .78);
  g.save(); g.translate(x, y); g.scale(s, s);
  const atem = Math.sin(t * 2) * 2, kopfY = (o.essen ? 28 : 0) + Math.sin(t * 2) * 1.5;
  // Schatten
  g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(0, 4, 130, 16, 0, 0, 7); g.fill();
  // Schweif
  const sw = Math.sin(t * 3) * 0.25 + lauf * 0.3;
  if (P.stil.schweif === "geflochten"){ for (let k = 0; k < 11; k++){ const u = k / 10, bx = -100 - 40 * u - sw * 30 * u * u, by = -165 + 120 * u; g.fillStyle = maehnenFarbe(k); g.beginPath(); g.ellipse(bx, by, 12 - u * 4, 9, 0.6, 0, 7); g.fill(); g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; g.stroke(); } g.fillStyle = maehnenFarbe(3); g.beginPath(); g.ellipse(-145 - sw * 30, -30, 14, 22, 0.2, 0, 7); g.fill(); }
  else for (let i = 0; i < 6; i++){ g.strokeStyle = maehnenFarbe(i); g.lineWidth = 17 - i * 1.6; g.lineCap = "round"; g.beginPath(); g.moveTo(-100, -165); g.bezierCurveTo(-150 - i * 4, -150 + sw * 40, -150 + Math.sin(t * 3 + i) * 10, -90 + i * 6, -130 - sw * 40 + i * 6, -40 + i * 8); g.stroke(); }
  if (P.stil.schweif === "schleife"){ g.fillStyle = "#FF4FA0"; g.beginPath(); g.moveTo(-108, -160); g.lineTo(-132, -178); g.lineTo(-128, -146); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-108, -160); g.lineTo(-86, -180); g.lineTo(-88, -146); g.closePath(); g.fill(); g.beginPath(); g.arc(-108, -160, 6, 0, 7); g.fill(); }
  // Beine
  const bein = (bx, ph, hinten) => { const a = lauf ? Math.sin(t * 12 + ph) * 0.5 : 0; g.save(); g.translate(bx, -118); g.rotate(a);
    const gr = g.createLinearGradient(-16, 0, 16, 0); gr.addColorStop(0, dunkler(fell, hinten ? .7 : .86)); gr.addColorStop(.45, hinten ? dunkler(fell, .82) : fell); gr.addColorStop(1, dunkler(fell, hinten ? .68 : .84));
    g.fillStyle = gr; g.strokeStyle = rand; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-21, 40, -12, 64); g.lineTo(-11, 100); g.lineTo(11, 100); g.lineTo(12, 64); g.quadraticCurveTo(20, 38, 18, 0); g.closePath(); g.fill(); g.stroke();
    if (P.stil.gamaschen){ g.fillStyle = P.stil.gamaschen; g.beginPath(); g.roundRect(-14, 58, 28, 42, 6); g.fill(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; for (let k = 0; k < 3; k++){ g.beginPath(); g.moveTo(-13, 66 + k * 11); g.lineTo(13, 62 + k * 11); g.stroke(); } }
    g.fillStyle = P.acc.goldhufe ? "#F2C230" : "#5A3A2C"; g.beginPath(); g.moveTo(-13, 98); g.lineTo(13, 98); g.lineTo(17, 116); g.lineTo(-16, 116); g.closePath(); g.fill(); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(-9, 101, 6, 11); g.restore(); };
  bein(-66, 0, true); bein(64, 1.6, true); bein(-42, 3.1, false); bein(88, 4.7, false);
  // Hals (hinter dem Körper)
  { const ng = g.createLinearGradient(60, -300, 140, -150); ng.addColorStop(0, fell); ng.addColorStop(1, dunkler(fell, .88)); g.save(); g.translate(0, kopfY * .5); g.fillStyle = ng; g.strokeStyle = rand; g.lineWidth = 4; g.beginPath(); g.moveTo(38, -186); g.quadraticCurveTo(78, -272, 124, -300); g.lineTo(168, -262); g.quadraticCurveTo(132, -214, 112, -128); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // Körper
  { const kg = g.createRadialGradient(-20, -190 + atem, 10, 0, -150 + atem, 135); kg.addColorStop(0, fell); kg.addColorStop(.7, fell); kg.addColorStop(1, dunkler(fell, .84)); g.fillStyle = kg; g.strokeStyle = rand; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -150 + atem, 112, 62, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(-25, -186 + atem, 52, 14, -0.12, 0, 7); g.fill(); }
  // Decke / Sattel
  if (P.acc.decke){ g.fillStyle = "#7C5CFF"; g.beginPath(); g.roundRect(-75, -205 + atem, 120, 85, 18); g.fill(); g.strokeStyle = "#FFD54A"; g.lineWidth = 6; g.setLineDash([2, 10]); g.stroke(); g.setLineDash([]); }
  if (P.acc.sattel){ g.fillStyle = P.stil.schabracke; g.beginPath(); g.roundRect(-62, -212 + atem, 100, 66, 14); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.roundRect(-56, -206 + atem, 88, 54, 10); g.stroke(); g.fillStyle = P.acc.goldsattel ? "#E0A800" : "#B5462F"; g.beginPath(); g.ellipse(-10, -205 + atem, 48, 18, 0, 0, 7); g.fill(); g.fillStyle = "#8E3322"; g.beginPath(); g.roundRect(-14, -200 + atem, 10, 60, 4); g.fill(); g.fillStyle = "#C9C9C9"; g.beginPath(); g.roundRect(-18, -142 + atem, 18, 8, 3); g.fill(); }
  if (P.acc.sternendecke){ g.fillStyle = "#1E2A6E"; g.beginPath(); g.roundRect(-80, -208 + atem, 128, 90, 18); g.fill(); g.fillStyle = "#FFD54A"; [[-60,-185],[-30,-160],[0,-190],[20,-150],[-50,-140],[30,-180]].forEach(([sx, sy], k) => { g.font = (k % 2 ? 14 : 18) + "px system-ui"; g.fillText(k === 2 ? "🌙" : "★", sx, sy + atem); }); }
  if (P.acc.glitzerfell) for (let k = 0; k < 12; k++){ const sx = -90 + (k * 53) % 190, sy = -190 + (k * 37) % 80, z = 3 + 3 * Math.abs(Math.sin(t * 3 + k)); g.fillStyle = k % 2 ? "#fff" : "#FFB3E0"; g.beginPath(); g.moveTo(sx, sy - z * 2); g.lineTo(sx + z * .5, sy - z * .5); g.lineTo(sx + z * 2, sy); g.lineTo(sx + z * .5, sy + z * .5); g.lineTo(sx, sy + z * 2); g.lineTo(sx - z * .5, sy + z * .5); g.lineTo(sx - z * 2, sy); g.lineTo(sx - z * .5, sy - z * .5); g.closePath(); g.fill(); }
  // Dreck
  (o.dreck || []).forEach(d => { g.globalAlpha = d.a * .85; g.fillStyle = "#7A5530"; g.beginPath(); g.arc(d.x, d.y + atem, d.r, 0, 7); g.arc(d.x + d.r * .7, d.y + atem + 4, d.r * .6, 0, 7); g.fill(); g.globalAlpha = 1; });
  // Flügel
  if (P.acc.fluegel){ g.save(); g.translate(-10, -195 + atem); g.rotate(-0.5 + Math.sin(t * 4) * 0.15 - lauf * 0.3); for (let i = 0; i < 4; i++){ g.fillStyle = ["#FFFFFF","#FFE3F1","#E6DAFF","#D6F1FF"][i]; g.strokeStyle = "#E8C6FF"; g.lineWidth = 2; g.beginPath(); g.ellipse(-20 - i * 18, -30 - i * 6, 46 - i * 6, 16, -0.6 - i * 0.15, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  // Hals
  g.save(); g.translate(0, kopfY * .5);
  // Blumenkranz
  if (P.acc.blumen) for (let i = 0; i < 7; i++){ const fx = 70 + i * 7, fy = -170 - i * 11; g.fillStyle = ["#FF7EB6","#FFD54A","#FFFFFF","#9B6BFF"][i % 4]; for (let k = 0; k < 5; k++){ g.beginPath(); g.arc(fx + Math.cos(k * 1.26) * 6, fy + Math.sin(k * 1.26) * 6, 5, 0, 7); g.fill(); } g.fillStyle = "#FFB000"; g.beginPath(); g.arc(fx, fy, 3.5, 0, 7); g.fill(); }
  g.restore();
  // Kopf
  g.save(); g.translate(0, kopfY);
  { const hg = g.createRadialGradient(140, -292, 6, 150, -275, 60); hg.addColorStop(0, fell); hg.addColorStop(1, dunkler(fell, .9)); g.fillStyle = hg; } g.strokeStyle = rand; g.lineWidth = 4; g.beginPath(); g.ellipse(150, -275, 54, 42, -0.35, 0, 7); g.fill(); g.stroke();
  g.fillStyle = dunkler(fell, .92); g.beginPath(); g.ellipse(190, -250, 32, 26, -0.2, 0, 7); g.fill(); g.stroke();
  // Ohr
  g.fillStyle = fell; g.beginPath(); g.moveTo(118, -300); g.lineTo(122, -348); g.lineTo(145, -308); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FFB3CF"; g.beginPath(); g.moveTo(124, -306); g.lineTo(126, -336); g.lineTo(139, -310); g.fill();
  // Horn
  if (P.acc.horn){ const gr = g.createLinearGradient(150, -320, 165, -380); gr.addColorStop(0, "#FFD54A"); gr.addColorStop(1, "#FFF6C2"); g.fillStyle = gr; g.beginPath(); g.moveTo(145, -312); g.lineTo(170, -385); g.lineTo(165, -308); g.closePath(); g.fill(); g.strokeStyle = "#E0A800"; g.lineWidth = 2; g.stroke(); }
  // Mähne
  const ms = P.stil.maehne;
  if (ms === "zoepfe"){ for (let i = 0; i < 6; i++){ const bx = 110 - i * 9, by = -300 + i * 24; for (let k = 0; k < 4; k++){ g.fillStyle = maehnenFarbe(i + k); g.beginPath(); g.ellipse(bx - 8 - k * 3 + Math.sin(t * 2 + i) * 1.5 * (1 + lauf), by + 8 + k * 11, 8, 7, 0.3, 0, 7); g.fill(); } g.fillStyle = "#FF4FA0"; g.beginPath(); g.arc(bx - 20, by + 52, 4.5, 0, 7); g.fill(); } }
  else if (ms === "geflochten"){ for (let i = 0; i < 12; i++){ g.fillStyle = maehnenFarbe(i); g.beginPath(); g.ellipse(116 - i * 6, -308 + i * 13, 11, 9, -0.9, 0, 7); g.fill(); g.strokeStyle = "rgba(0,0,0,.13)"; g.lineWidth = 2; g.stroke(); } }
  else if (ms === "wild"){ for (let i = 0; i < 12; i++){ g.fillStyle = maehnenFarbe(i); g.beginPath(); g.ellipse(106 - i * 7 + Math.sin(t * 2.5 + i) * 4 * (1 + lauf), -310 + i * 14, 27, 17, -0.7 + Math.sin(i) * .3, 0, 7); g.fill(); } }
  else for (let i = 0; i < 9; i++){ g.fillStyle = maehnenFarbe(i); g.beginPath(); g.ellipse(112 - i * 7 + Math.sin(t * 2 + i) * 2 * (1 + lauf), -305 + i * 17, 20, 14, -0.9, 0, 7); g.fill(); }
  if (P.acc.blumenmaehne) for (let k = 0; k < 6; k++){ const fx = 108 - k * 8, fy = -300 + k * 22; g.fillStyle = ["#FFFFFF","#FFD54A","#FF7EB6"][k % 3]; for (let q = 0; q < 5; q++){ g.beginPath(); g.arc(fx + Math.cos(q * 1.26) * 5, fy + Math.sin(q * 1.26) * 5, 4, 0, 7); g.fill(); } g.fillStyle = "#FF9F1C"; g.beginPath(); g.arc(fx, fy, 3, 0, 7); g.fill(); }
  g.fillStyle = maehnenFarbe(2); g.beginPath(); g.ellipse(150, -310, 22, 12, 0.5, 0, 7); g.fill(); g.fillStyle = maehnenFarbe(4); g.beginPath(); g.ellipse(165, -302, 14, 9, 0.9, 0, 7); g.fill();
  // Krone
  if (P.acc.krone){ g.fillStyle = "#FFC928"; g.strokeStyle = "#D69E00"; g.lineWidth = 2; g.beginPath(); g.moveTo(122, -318); g.lineTo(122, -345); g.lineTo(134, -330); g.lineTo(145, -352); g.lineTo(156, -330); g.lineTo(168, -345); g.lineTo(168, -318); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FF5E9C"; g.beginPath(); g.arc(145, -330, 4, 0, 7); g.fill(); }
  // Schleife
  if (P.acc.schleife){ g.fillStyle = "#FF4FA0"; g.beginPath(); g.moveTo(105, -318); g.lineTo(85, -330); g.lineTo(88, -305); g.closePath(); g.fill(); g.beginPath(); g.moveTo(105, -318); g.lineTo(122, -335); g.lineTo(124, -308); g.closePath(); g.fill(); g.beginPath(); g.arc(105, -318, 6, 0, 7); g.fill(); }
  if (P.stil.halfter){ g.strokeStyle = P.stil.halfter; g.lineWidth = 7; g.beginPath(); g.ellipse(188, -250, 30, 24, -0.2, -1.9, 1.6); g.stroke(); g.beginPath(); g.moveTo(160, -258); g.quadraticCurveTo(136, -272, 128, -306); g.stroke(); g.fillStyle = "#D9D9D9"; g.beginPath(); g.arc(160, -258, 6, 0, 7); g.fill(); }
  if (P.stil.hut){ g.fillStyle = "#F2D27A"; g.strokeStyle = "#C9A44A"; g.lineWidth = 3; g.beginPath(); g.ellipse(138, -322, 44, 11, -0.25, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(136, -336, 24, 20, -0.25, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "#FF7EB6"; g.fillRect(114, -332, 44, 7); g.fillStyle = "#FFD54A"; g.beginPath(); g.arc(152, -336, 6, 0, 7); g.fill(); }
  // Auge
  const blink = o.schlaf || (Math.sin(t * 0.9) > 0.985), stimmung = o.stimmung || 1;
  if (blink){ g.strokeStyle = "#2B1D2E"; g.lineWidth = 4; g.beginPath(); g.arc(158, -282, 12, 0.2, Math.PI - 0.2); g.stroke(); }
  else { g.fillStyle = "#2B1D2E"; g.beginPath(); g.ellipse(158, -284, 13, 16, 0, 0, 7); g.fill(); g.fillStyle = "#6B4BFF"; g.beginPath(); g.ellipse(158, -280, 8, 10, 0, 0, 7); g.fill(); g.fillStyle = "#FFF"; g.beginPath(); g.arc(153, -290, 5, 0, 7); g.fill(); g.beginPath(); g.arc(162, -277, 2.5, 0, 7); g.fill();
    g.strokeStyle = "#2B1D2E"; g.lineWidth = 3; for (let k = 0; k < 3; k++){ g.beginPath(); g.moveTo(150 + k * 7, -299); g.lineTo(146 + k * 8, -308); g.stroke(); } }
  if (stimmung < 0.35 && !blink){ g.strokeStyle = "#2B1D2E"; g.lineWidth = 3; g.beginPath(); g.moveTo(144, -306); g.lineTo(166, -300); g.stroke(); }
  // Bäckchen, Nüstern, Maul
  g.fillStyle = "rgba(255,120,160,.45)"; g.beginPath(); g.ellipse(170, -260, 11, 7, 0, 0, 7); g.fill();
  g.fillStyle = "#5A3B3B"; g.beginPath(); g.ellipse(208, -258, 4, 3, 0.4, 0, 7); g.fill();
  g.strokeStyle = "#5A3B3B"; g.lineWidth = 3; g.beginPath();
  if (o.essen) { const k = Math.abs(Math.sin(t * 14)) * 6; g.ellipse(196, -236, 9, 3 + k, 0, 0, 7); }
  else if (stimmung > 0.6) g.arc(192, -244, 10, 0.3, Math.PI - 0.5); else if (stimmung > 0.35) { g.moveTo(184, -236); g.lineTo(200, -236); } else g.arc(192, -228, 9, Math.PI + 0.5, -0.3);
  g.stroke(); g.restore();
  g.restore();
}

/* ---------- Reiterin zeichnen (eigene Figur, Seitenansicht nach rechts, Ursprung = Hüfte) ---------- */
function rr(x, y, w, h, r){ g.beginPath(); g.roundRect(x, y, w, h, r); }
function reiterin(x, y, s, o){
  o = o || {}; const F = P.reiterin, t = o.t || 0, sitzt = !!o.sitzt, haut = F.haut, hautD = dunkler(haut, .86);
  g.save(); g.translate(x, y); g.scale(s, s);
  const wipp = sitzt ? Math.sin(t * 12) * (o.lauf ? 3 : 0) : Math.sin(t * 2) * 1.2;
  g.translate(0, wipp);
  // --- Haare hinten
  let haar = F.haar, haarD; const kx = 4, ky = -188;
  if (haar === "regenbogen"){ const hg = g.createLinearGradient(-60, -240, 40, -80); ["#FF5E7E","#FF9F43","#FFD54A","#4CD97B","#4FA8FF","#9B6BFF"].forEach((c, i) => hg.addColorStop(i / 5, c)); haar = hg; haarD = "#9B6BFF"; } else haarD = dunkler(haar, .8);
  if (F.umhang){ const ug = g.createLinearGradient(-60, -130, -40, 60); ug.addColorStop(0, "#FF7EB6"); ug.addColorStop(1, "#9B6BFF"); g.fillStyle = ug; g.beginPath(); g.moveTo(-26, -126); g.quadraticCurveTo(-70 - Math.sin(t * 3) * 6 - (o.lauf ? 20 : 0), -40, -78 - (o.lauf ? 30 : 0), sitzt ? 20 : 70); g.lineTo(-10, sitzt ? 10 : 60); g.lineTo(20, -126); g.closePath(); g.fill(); g.fillStyle = "#fff"; for (let k = 0; k < 4; k++){ g.font = "12px system-ui"; g.fillText("✦", -50 + k * 8, -60 + k * 26); } }
  g.fillStyle = haar;
  if (F.frisur === "offen"){ rr(-54, -226, 72, 150, 30); g.fill(); g.fillStyle = haarD; rr(-50, -140, 30, 60, 14); g.fill(); }
  if (F.frisur === "locken") for (let i = 0; i < 14; i++){ const a = Math.PI * .55 + i * .19; g.fillStyle = i % 2 ? haar : haarD; g.beginPath(); g.arc(kx + Math.cos(a) * 52, ky + Math.sin(a) * 50 + (i > 7 ? (i - 7) * 7 : 0), 17, 0, 7); g.fill(); }
  if (F.frisur === "zopf"){ const sw = Math.sin(t * 3) * 6 + (o.lauf ? Math.sin(t * 12) * 8 : 0); g.strokeStyle = haar; g.lineCap = "round"; g.lineWidth = 24; g.beginPath(); g.moveTo(-36, -212); g.quadraticCurveTo(-78 + sw, -175, -64 + sw, -110); g.stroke(); g.lineWidth = 12; g.strokeStyle = haarD; g.beginPath(); g.moveTo(-60 + sw, -150); g.quadraticCurveTo(-70 + sw, -130, -63 + sw, -112); g.stroke(); g.fillStyle = "#FF4FA0"; g.beginPath(); g.arc(-42, -208, 7, 0, 7); g.fill(); }
  if (F.frisur === "zoepfe") for (let k = 0; k < 6; k++){ g.fillStyle = k % 2 ? haar : haarD; g.beginPath(); g.ellipse(-30 - k * 1.5, -168 + k * 14, 11, 9, .3, 0, 7); g.fill(); }
  if (F.frisur === "dutt"){ g.fillStyle = haar; g.beginPath(); g.arc(-30, -236, 24, 0, 7); g.fill(); g.strokeStyle = haarD; g.lineWidth = 3; g.beginPath(); g.arc(-30, -236, 14, 0.5, 4); g.stroke(); }
  // --- Beine
  const hose = F.unten === "jeans" ? "#3C6CB4" : F.untenF, stiefel = F.stiefel;
  if (sitzt){
    g.fillStyle = F.unten === "rock" ? haut : hose; rr(-14, -16, 66, 32, 16); g.fill();
    g.save(); g.translate(42, 0); g.rotate(0.12); rr(-14, -6, 28, 96, 13); g.fill(); g.fillStyle = stiefel; rr(-15, 44, 30, 52, 10); g.fill(); rr(-15, 82, 44, 16, 7); g.fill(); g.restore();
    if (F.unten === "rock"){ g.fillStyle = F.untenF; g.beginPath(); g.moveTo(-26, -24); g.lineTo(46, -24); g.lineTo(66, 22); g.lineTo(-30, 22); g.closePath(); g.fill(); }
  } else {
    [[-12, 0], [10, 1]].forEach(([bx, i]) => { g.fillStyle = F.unten === "rock" ? haut : hose; rr(bx - 13, -6, 26, 150, 12); g.fill(); if (F.unten === "reithose"){ g.fillStyle = dunkler(hose.startsWith("#") ? hose : "#cccccc", .85); rr(bx - 13, 50, 26, 34, 10); g.fill(); } g.fillStyle = stiefel; rr(bx - 14, 96, 28, 58, 10); g.fill(); rr(bx - 14, 142, 42, 14, 7); g.fill(); });
    if (F.unten === "rock"){ g.fillStyle = F.untenF; g.beginPath(); g.moveTo(-30, -24); g.lineTo(34, -24); g.lineTo(52, 56); g.lineTo(-46, 56); g.closePath(); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < 4; k++){ g.fillRect(-36 + k * 22, 6, 4, 46); } }
  }
  // --- Oberkörper
  const top = F.oben === "glitzer" ? "#E86BC8" : F.obenF, topD = dunkler(top, .8);
  { const tg = g.createLinearGradient(-34, 0, 34, 0); tg.addColorStop(0, dunkler(top, .85)); tg.addColorStop(.6, top); tg.addColorStop(1, dunkler(top, .92)); g.fillStyle = tg; } g.strokeStyle = topD; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -122); g.quadraticCurveTo(-4, -134, 26, -122); g.lineTo(34, 4); g.lineTo(-34, 4); g.closePath(); g.fill(); g.stroke();
  if (F.oben === "jacke"){ g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-6, -126); g.lineTo(18, -126); g.lineTo(8, -98); g.closePath(); g.fill(); g.fillStyle = "#FFD54A"; for (let k = 0; k < 3; k++){ g.beginPath(); g.arc(12, -86 + k * 26, 3.5, 0, 7); g.fill(); } g.fillStyle = topD; g.fillRect(-34, -8, 68, 10); }
  if (F.oben === "pulli"){ g.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k < 3; k++) g.fillRect(-32, -90 + k * 28, 64, 8); }
  if (F.oben === "top"){ g.fillStyle = haut; g.beginPath(); g.moveTo(-26, -122); g.quadraticCurveTo(-4, -134, 22, -122); g.lineTo(18, -104); g.quadraticCurveTo(-4, -94, -22, -104); g.closePath(); g.fill(); g.fillStyle = "#FFFFFF"; g.font = "bold 22px system-ui"; g.fillText("♥", -9, -54); }
  if (F.oben === "kleid" || F.oben === "glitzer"){ g.fillStyle = top; g.beginPath(); g.moveTo(-34, -10); g.lineTo(34, -10); g.lineTo(sitzt ? 70 : 54, sitzt ? 26 : 62); g.lineTo(sitzt ? -40 : -54, sitzt ? 26 : 62); g.closePath(); g.fill(); g.fillStyle = "#fff"; for (let k = 0; k < 5; k++){ g.beginPath(); g.arc(-40 + k * 22, sitzt ? 20 : 52, 4, 0, 7); g.fill(); } }
  if (F.oben === "glitzer"){ for (let k = 0; k < 14; k++){ const sx = -30 + (k * 37) % 64, sy = -110 + (k * 53) % (sitzt ? 130 : 170), z = 1.5 + 2 * Math.abs(Math.sin(t * 4 + k)); g.fillStyle = k % 3 ? "#fff" : "#FFE27A"; g.beginPath(); g.arc(sx, sy, z, 0, 7); g.fill(); } }
  // --- Arm
  const aermel = F.oben === "top" ? haut : top;
  g.save(); g.translate(4, -112);
  if (sitzt){ g.rotate(-0.95); g.fillStyle = aermel; g.strokeStyle = dunkler(aermel, .72); g.lineWidth = 3; rr(-10, -4, 22, 62, 11); g.fill(); g.stroke(); g.translate(0, 54); g.rotate(1.25); rr(-10, -4, 20, 48, 10); g.fill(); g.stroke(); g.fillStyle = haut; g.beginPath(); g.arc(0, 48, 10, 0, 7); g.fill(); }
  else { g.rotate(-0.12 + Math.sin(t * 2) * 0.03); g.fillStyle = aermel; g.strokeStyle = dunkler(aermel, .72); g.lineWidth = 3; rr(-10, -4, 22, 104, 11); g.fill(); g.stroke(); g.fillStyle = haut; g.beginPath(); g.arc(1, 104, 11, 0, 7); g.fill(); }
  g.restore();
  // --- Hals + Kopf
  g.fillStyle = hautD; rr(-8, -148, 18, 26, 6); g.fill();
  g.fillStyle = haut; g.beginPath(); g.ellipse(kx, ky, 46, 48, 0, 0, 7); g.fill();
  g.fillStyle = hautD; g.beginPath(); g.ellipse(-10, -184, 8, 11, 0, 0, 7); g.fill();
  if (F.ohrringe){ g.fillStyle = "#FFD54A"; g.beginPath(); g.arc(-10, -168, 4.5, 0, 7); g.fill(); g.beginPath(); g.arc(-10, -158, 3, 0, 7); g.fill(); }
  // Gesicht
  const ex = 24, ey = -190, blink = Math.sin(t * 1.1 + 1) > 0.985;
  if (F.lid){ g.fillStyle = F.lid; g.globalAlpha = .55; g.beginPath(); g.ellipse(ex, ey - 9, 14, 8, 0, Math.PI, 0); g.fill(); g.globalAlpha = 1; }
  if (blink){ g.strokeStyle = "#3A2A2A"; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, 9, 0.2, Math.PI - 0.2); g.stroke(); }
  else { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ex, ey, 10, 12, 0, 0, 7); g.fill(); g.fillStyle = F.augen; g.beginPath(); g.ellipse(ex + 2, ey + 1, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = "#1E1414"; g.beginPath(); g.ellipse(ex + 3, ey + 2, 3.6, 5, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(ex, ey - 3, 2.8, 0, 7); g.fill();
    g.strokeStyle = "#2A1A1A"; g.lineWidth = 3; g.beginPath(); g.ellipse(ex, ey, 10, 12, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    if (F.wimpern){ g.lineWidth = 2.2; for (let k = 0; k < 3; k++){ g.beginPath(); g.moveTo(ex + 2 + k * 4, ey - 11); g.lineTo(ex + 5 + k * 6, ey - 18); g.stroke(); } } }
  g.strokeStyle = haarD; g.lineWidth = 3.5; g.lineCap = "round"; g.beginPath(); g.moveTo(ex - 9, ey - 22); g.quadraticCurveTo(ex + 2, ey - 27, ex + 13, ey - 22); g.stroke();
  g.strokeStyle = hautD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(45, -184); g.lineTo(49, -174); g.lineTo(44, -172); g.stroke();
  if (F.rouge){ g.fillStyle = "rgba(255,110,150,.35)"; g.beginPath(); g.ellipse(26, -170, 10, 6, 0, 0, 7); g.fill(); }
  g.fillStyle = F.lippe; g.beginPath(); g.ellipse(36, -158, 8, 4.2, 0.1, 0, 7); g.fill(); g.strokeStyle = dunkler(F.lippe, .75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(29, -158); g.quadraticCurveTo(36, -155, 43, -159); g.stroke();
  if (F.herzbrille){ g.fillStyle = "rgba(255,79,160,.35)"; g.strokeStyle = "#FF2D8A"; g.lineWidth = 3; const hz = (hx, hy) => { g.beginPath(); g.moveTo(hx, hy + 12); g.bezierCurveTo(hx - 22, hy - 2, hx - 12, hy - 18, hx, hy - 8); g.bezierCurveTo(hx + 12, hy - 18, hx + 22, hy - 2, hx, hy + 12); g.closePath(); g.fill(); g.stroke(); }; hz(ex + 1, ey); g.beginPath(); g.moveTo(ex - 15, ey - 4); g.lineTo(-6, ey - 4); g.stroke(); }
  if (F.brille && !F.herzbrille){ g.strokeStyle = "#3A2A6A"; g.lineWidth = 3; g.beginPath(); g.arc(ex + 1, ey, 15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(ex - 14, ey - 2); g.lineTo(-6, ey - 4); g.stroke(); }
  // --- Haare vorne / Kappe
  g.fillStyle = haar;
  if (F.frisur === "kurz"){ g.beginPath(); g.moveTo(-44, -150); g.quadraticCurveTo(-56, -215, -6, -238); g.quadraticCurveTo(42, -240, 50, -205); g.quadraticCurveTo(28, -214, 12, -204); g.quadraticCurveTo(-14, -196, -18, -160); g.closePath(); g.fill(); }
  else { g.beginPath(); g.moveTo(-46, -160); g.quadraticCurveTo(-54, -226, -4, -238); g.quadraticCurveTo(44, -240, 50, -206); g.quadraticCurveTo(34, -218, 18, -208); g.quadraticCurveTo(4, -214, -6, -204); g.quadraticCurveTo(-20, -198, -22, -168); g.closePath(); g.fill(); }
  if (F.frisur === "zoepfe"){ for (let k = 0; k < 6; k++){ g.fillStyle = k % 2 ? haar : haarD; g.beginPath(); g.ellipse(-8 + k * 0.5, -160 + k * 13, 10, 8, -.3, 0, 7); g.fill(); } g.fillStyle = "#FF4FA0"; g.beginPath(); g.arc(-6, -84, 6, 0, 7); g.fill(); }
  if (F.frisur === "offen"){ g.fillStyle = haar; rr(-26, -200, 18, 90, 9); g.fill(); }
  if (F.tiara && !F.helm){ g.fillStyle = "#F2C230"; g.strokeStyle = "#C99A00"; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -226); g.lineTo(-22, -250); g.lineTo(-10, -232); g.lineTo(2, -262); g.lineTo(14, -232); g.lineTo(26, -250); g.lineTo(32, -224); g.quadraticCurveTo(0, -214, -30, -226); g.fill(); g.stroke(); g.fillStyle = "#FF4FA0"; g.beginPath(); g.arc(2, -238, 5, 0, 7); g.fill(); g.fillStyle = "#9EE6FF"; g.beginPath(); g.arc(-20, -234, 3, 0, 7); g.arc(24, -234, 3, 0, 7); g.fill(); }
  // --- Helm
  if (F.helm && F.einhornhelm){ const hg = g.createLinearGradient(0, -230, 20, -290); hg.addColorStop(0, "#FFD54A"); hg.addColorStop(1, "#FFF6C2"); g.fillStyle = hg; g.beginPath(); g.moveTo(-6, -228); g.lineTo(14, -292); g.lineTo(18, -226); g.closePath(); g.fill(); g.strokeStyle = "#E0A800"; g.lineWidth = 2; g.stroke(); }
  if (F.helm){ g.fillStyle = F.helmF; g.beginPath(); g.ellipse(kx - 2, ky - 18, 52, 44, 0, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.fillRect(-48, ky - 22, 96, 6); g.fillStyle = dunkler(F.helmF, .7); g.beginPath(); g.ellipse(44, ky - 19, 20, 6, 0.1, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.ellipse(-10, ky - 44, 18, 7, -0.3, 0, 7); g.fill();
  }
  g.restore();
}

/* ---------- Partikel ---------- */
const teile = [];
function teil(x, y, art, n){ for (let i = 0; i < (n || 1); i++) teile.push({x, y, vx:(Math.random() - .5) * 120, vy:-60 - Math.random() * 120, art, t:0}); }
function teileZeichnen(dt){ for (let i = teile.length - 1; i >= 0; i--){ const p = teile[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.art === "herz" || p.art === "z" ? -10 : 120) * dt; if (p.t > 1.4){ teile.splice(i, 1); continue; }
  g.globalAlpha = Math.max(0, 1 - p.t / 1.4); g.font = (p.art === "z" ? "bold 34px" : "28px") + " system-ui"; g.fillStyle = "#6B4BFF"; g.fillText({herz:"💖", glitzer:"✨", stern:"⭐", tropfen:"💧", z:"Z", blase:"🫧"}[p.art] || "✨", p.x, p.y); g.globalAlpha = 1; } }

/* ---------- Stall ---------- */
let modus = "stall", aktion = null, aT = 0, zeit = 0, letzt = 0, buerste = false, zeiger = null, futter = null;
const PX = 430, PY = 545, PS = 1.05;
function stallHintergrund(){
  const nacht = aktion === "schlafen";
  g.fillStyle = nacht ? "#3A2E4F" : "#F6E2C6"; g.fillRect(0, 0, W, H);
  g.fillStyle = nacht ? "#2E2440" : "#E7C9A2"; for (let x = 0; x < W; x += 64) g.fillRect(x, 0, 4, 420);
  // Fenster
  g.fillStyle = nacht ? "#1C2550" : "#9EDBFF"; g.fillRect(640, 60, 220, 150); g.fillStyle = nacht ? "#F5F0C8" : "#FFE27A"; g.beginPath(); g.arc(800, 110, 26, 0, 7); g.fill();
  if (nacht) for (let i = 0; i < 12; i++){ g.fillStyle = "#fff"; g.fillRect(650 + (i * 53) % 200, 70 + (i * 37) % 120, 3, 3); }
  g.strokeStyle = "#8C5E34"; g.lineWidth = 10; g.strokeRect(640, 60, 220, 150); g.beginPath(); g.moveTo(750, 60); g.lineTo(750, 210); g.moveTo(640, 135); g.lineTo(860, 135); g.stroke();
  // Boden mit Stroh
  g.fillStyle = nacht ? "#6B5A2E" : "#F2CF6B"; g.fillRect(0, 420, W, 180);
  g.strokeStyle = nacht ? "#7E6B38" : "#E0B44A"; g.lineWidth = 3; for (let i = 0; i < 90; i++){ const x = (i * 97) % W, y = 430 + (i * 53) % 160; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y - 6); g.stroke(); }
  // Namensschild
  g.fillStyle = "#8C5E34"; g.beginPath(); g.roundRect(40, 60, 230, 64, 12); g.fill(); g.fillStyle = "#FFF4DE"; g.font = "bold 30px system-ui"; g.textAlign = "center"; g.fillText("🐴 " + P.name, 155, 103); g.textAlign = "left";
  // Heu, Eimer
  g.fillStyle = "#E3B23C"; g.beginPath(); g.roundRect(40, 370, 140, 80, 14); g.fill(); g.strokeStyle = "#B8862A"; g.lineWidth = 4; for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(50, 385 + i * 18); g.lineTo(170, 385 + i * 18); g.stroke(); }
  g.fillStyle = "#7DA7D9"; g.beginPath(); g.moveTo(800, 420); g.lineTo(880, 420); g.lineTo(870, 490); g.lineTo(810, 490); g.closePath(); g.fill(); g.fillStyle = "#4FA8FF"; g.fillRect(806, 422, 68, 10);
}
function stimmungsWert(){ return (P.hunger + P.durst + P.sauber + P.glueck + Math.min(100, P.energie + 30)) / 500; }
function wunsch(){ const w = [[P.hunger, "Ich habe Hunger! 🥕"], [P.durst, "Ich habe Durst! 💧"], [P.sauber, "Bürste mich bitte! 🪮"], [P.energie, "Ich bin müde… 💤"], [P.glueck, "Streichel mich! 💖"]].sort((a, b) => a[0] - b[0])[0]; return w[0] < 45 ? w[1] : null; }
function stall(dt){
  stallHintergrund();
  let essen = false;
  if (aktion){ aT += dt;
    if (aktion === "futter" && futter){ const k = Math.min(1, aT / .7); const fx = 120 + (PX + 190 * PS - 120) * k, fy = 380 + (PY - 250 * PS - 380) * k - Math.sin(k * Math.PI) * 120; if (k < 1){ g.font = "54px system-ui"; g.fillText(futter.e, fx - 25, fy + 18); } else essen = true; if (aT > 2.6){ aktion = null; ton("punkt"); } }
    if (aktion === "trinken"){ essen = true; if (Math.random() < dt * 6) teil(PX + 200, PY - 240, "tropfen"); if (aT > 2.2) aktion = null; }
    if (aktion === "schlafen"){ if (Math.random() < dt * 1.5) teil(PX + 160, PY - 330, "z"); P.energie = clamp(P.energie + dt * 18); if (aT > 5){ aktion = null; ton("ende"); say(P.name + " ist ausgeschlafen und voller Energie! ⚡"); } }
    if (aktion === "waschen"){ if (Math.random() < dt * 12) teil(PX - 100 + Math.random() * 250, PY - 220 + Math.random() * 80, "blase"); P.dreck.forEach(d => d.a -= dt * .5); if (aT > 2.4){ aktion = null; P.dreck = []; P.sauber = 100; P.glueck = clamp(P.glueck + 5); ton("sieg"); say("Blitzblank! " + P.name + " glänzt. ✨"); } }
  }
  if (aktion !== "schlafen") reiterin(128, 556 - 156 * .95, .95, {t:zeit});
  pony(PX, PY, PS, {t:zeit, essen, schlaf:aktion === "schlafen", stimmung:stimmungsWert(), dreck:P.dreck});
  // Sprechblase
  const w = !aktion && wunsch(); if (w){ g.fillStyle = "#fff"; g.strokeStyle = "#E0C6F5"; g.lineWidth = 3; g.beginPath(); g.roundRect(PX + 140, 70, 270, 60, 18); g.fill(); g.stroke(); g.beginPath(); g.moveTo(PX + 190, 130); g.lineTo(PX + 175, 160); g.lineTo(PX + 215, 130); g.fill(); g.fillStyle = "#4A2A66"; g.font = "bold 22px system-ui"; g.fillText(w, PX + 158, 108); }
  // Bürste
  if (buerste && zeiger){ g.font = "46px system-ui"; g.fillText("🪮", zeiger.x - 20, zeiger.y + 16); }
  teileZeichnen(dt);
}
function ponyLokal(x, y){ return {x:(x - PX) / PS, y:(y - PY) / PS}; }
function aufPony(x, y){ const p = ponyLokal(x, y); return (Math.abs(p.x) < 125 && p.y > -215 && p.y < -85) || ((p.x - 150) ** 2 / 3600 + (p.y + 275) ** 2 / 2500 < 1) || (p.x > 50 && p.x < 150 && p.y > -290 && p.y < -150); }

/* ---------- Ausreiten ---------- */
const STUFE = {leicht:{v:330, ziel:1200, abst:[520, 760], leben:5}, mittel:{v:400, ziel:1800, abst:[420, 640], leben:3}, schwer:{v:480, ziel:2600, abst:[340, 540], leben:3}, extrem:{v:580, ziel:3600, abst:[280, 460], leben:1}};
let R = null;
function rittStart(){
  if (P.energie < 20){ say(P.name + " ist zu müde zum Reiten. Lass es erst schlafen 💤"); ton("fehler"); return modusSetzen("stall"); }
  const st = STUFE[$("#stufe").value]; R = {st, x:0, y:0, vy:0, boden:true, hind:[], items:[], naechst:600, leben:st.leben, sterne:0, aepfel:0, herzen:0, aus:false, fertig:false, stolper:0, sp:st.v};
  say("Tippe, klicke oder drücke die Leertaste zum Springen! Sammle 🍎, 💖 und ⭐ ein.");
}
const BODEN = 500, RX = 220, RS = .5;
function springen(){ if (!R || R.aus || R.fertig) return; if (R.boden){ R.vy = -820; R.boden = false; ton("zug"); } else if (!R.doppel){ R.vy = -700; R.doppel = true; ton("zug"); } }
function ritt(dt){
  if (!R) rittStart(); if (!R) return;
  const st = R.st;
  if (!R.aus && !R.fertig){ R.sp = st.v * (1 + Math.min(.6, R.x / st.ziel / 10 * 3)); R.x += R.sp * dt / 10;
    R.vy += 2300 * dt; R.y += R.vy * dt; if (R.y >= 0){ R.y = 0; R.vy = 0; R.boden = true; R.doppel = false; }
    R.naechst -= R.sp * dt; if (R.naechst <= 0){ const typ = ["heu", "zaun", "pfuetze"][Math.floor(Math.random() * 3)]; R.hind.push({x:W + 60, typ, w:typ === "pfuetze" ? 110 : typ === "zaun" ? 46 : 70, h:typ === "pfuetze" ? 12 : typ === "zaun" ? 90 : 62});
      if ($("#stufe").value === "extrem" && R.x > 300 && Math.random() < .3) R.hind.push({x:W + 60 + R.hind[R.hind.length - 1].w + 200, typ:"heu", w:70, h:62});
      const r = Math.random(); R.items.push({x:W + 60 + (Math.random() * 200 + 160), y:-(80 + Math.random() * 180), art:r < .55 ? "apfel" : r < .85 ? "herz" : "stern"});
      R.naechst = st.abst[0] + Math.random() * (st.abst[1] - st.abst[0]); }
    R.hind.forEach(h => h.x -= R.sp * dt); R.items.forEach(i => i.x -= R.sp * dt); R.hind = R.hind.filter(h => h.x > -150); R.items = R.items.filter(i => i.x > -60 && !i.weg);
    R.stolper = Math.max(0, R.stolper - dt);
    // Kollision: Pony-Box
    const px1 = RX - 35, px2 = RX + 45, pyU = BODEN + R.y;
    R.hind.forEach(h => { if (h.getroffen || R.stolper > 0) return; if (h.x < px2 && h.x + h.w > px1 && pyU > BODEN - h.h + 6){ h.getroffen = true; R.leben--; R.stolper = 1.1; ton("fehler"); say(R.leben > 0 ? "Hoppla! Noch " + R.leben + " Hufeisen 🧲" : ""); if (R.leben <= 0) rittEnde(false); } });
    R.items.forEach(i => { const iy = BODEN + i.y, py = BODEN + R.y - 120; if (Math.abs(i.x - (RX + 40)) < 70 && Math.abs(iy - py) < 90){ i.weg = true; ton("punkt"); if (i.art === "apfel"){ R.aepfel++; R.sterne += 1; } else if (i.art === "herz"){ R.herzen++; } else R.sterne += 3; teil(i.x, iy, i.art === "herz" ? "herz" : "stern", 3); } });
    if (R.x >= st.ziel) rittEnde(true);
  }
  // Hintergrund
  const off = R.x * 10;
  const sky = g.createLinearGradient(0, 0, 0, BODEN); sky.addColorStop(0, "#8FD3FF"); sky.addColorStop(1, "#DDF4FF"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = "#FFE27A"; g.beginPath(); g.arc(820, 90, 40, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 5; i++){ const x = ((i * 260 - off * .1) % 1300 + 1300) % 1300 - 150; g.beginPath(); g.arc(x, 80 + (i % 3) * 30, 30, 0, 7); g.arc(x + 30, 70 + (i % 3) * 30, 38, 0, 7); g.arc(x + 65, 82 + (i % 3) * 30, 28, 0, 7); g.fill(); }
  g.fillStyle = "#9BD88A"; for (let i = 0; i < 6; i++){ const x = ((i * 240 - off * .3) % 1440 + 1440) % 1440 - 240; g.beginPath(); g.ellipse(x, BODEN, 200, 120, 0, Math.PI, 0); g.fill(); }
  g.fillStyle = "#6CC04A"; g.fillRect(0, BODEN, W, H - BODEN); g.fillStyle = "#5AAE3A"; for (let i = 0; i < 30; i++){ const x = ((i * 47 - off) % 1410 + 1410) % 1410 - 30; g.fillRect(x, BODEN + 10 + (i * 13) % 70, 6, 14); }
  for (let i = 0; i < 12; i++){ const x = ((i * 120 - off * .8) % 1440 + 1440) % 1440 - 120; g.font = "26px system-ui"; g.fillText(i % 3 ? "🌼" : "🌷", x, BODEN + 50 + (i % 2) * 30); }
  // Ziel
  const zielX = RX + (st.ziel - R.x) * 10; if (zielX < W + 100){ g.fillStyle = "#fff"; g.fillRect(zielX, BODEN - 200, 10, 200); g.fillRect(zielX + 150, BODEN - 200, 10, 200); g.fillStyle = "#FF4FA0"; g.fillRect(zielX, BODEN - 210, 160, 40); g.fillStyle = "#fff"; g.font = "bold 26px system-ui"; g.fillText("ZIEL 🏁", zielX + 22, BODEN - 181); }
  // Hindernisse
  R.hind.forEach(h => { if (h.typ === "heu"){ g.fillStyle = "#E3B23C"; g.beginPath(); g.roundRect(h.x, BODEN - h.h, h.w, h.h, 10); g.fill(); g.strokeStyle = "#B8862A"; g.lineWidth = 3; for (let k = 1; k < 4; k++){ g.beginPath(); g.moveTo(h.x + 6, BODEN - h.h + k * 15); g.lineTo(h.x + h.w - 6, BODEN - h.h + k * 15); g.stroke(); } }
    else if (h.typ === "zaun"){ g.fillStyle = "#FFFFFF"; g.fillRect(h.x, BODEN - h.h, 10, h.h); g.fillRect(h.x + h.w - 10, BODEN - h.h, 10, h.h); g.fillStyle = "#FF6F61"; g.fillRect(h.x - 6, BODEN - h.h + 14, h.w + 12, 12); g.fillStyle = "#FFFFFF"; g.fillRect(h.x - 6, BODEN - h.h + 48, h.w + 12, 12); }
    else { g.fillStyle = "#7FB8E8"; g.beginPath(); g.ellipse(h.x + h.w / 2, BODEN + 4, h.w / 2, 14, 0, 0, 7); g.fill(); g.fillStyle = "#A8D4F5"; g.beginPath(); g.ellipse(h.x + h.w / 2 - 12, BODEN + 1, h.w / 4, 5, 0, 0, 7); g.fill(); } });
  R.items.forEach(i => { g.font = "40px system-ui"; g.fillText({apfel:"🍎", herz:"💖", stern:"⭐"}[i.art], i.x - 20, BODEN + i.y + 14 + Math.sin(zeit * 4 + i.x) * 4); });
  // Pony
  if (!(R.stolper > 0 && Math.floor(zeit * 12) % 2)){ pony(RX, BODEN + R.y, RS, {t:zeit, lauf:R.aus || R.fertig ? 0 : 1, stimmung:.9}); reiterin(RX - 4 * RS, BODEN + R.y - 206 * RS, RS * .9, {t:zeit, sitzt:true, lauf:!(R.aus || R.fertig)}); }
  teileZeichnen(dt);
  // Anzeige
  g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.roundRect(14, 14, 560, 50, 14); g.fill(); g.fillStyle = "#4A2A66"; g.font = "bold 22px system-ui";
  g.fillText("🧲".repeat(Math.max(0, R.leben)) + "   🍎 " + R.aepfel + "   💖 " + R.herzen + "   ⭐ " + R.sterne, 30, 47);
  const anteil = Math.min(1, R.x / st.ziel); g.fillStyle = "#E7DAF7"; g.beginPath(); g.roundRect(620, 26, 320, 24, 12); g.fill(); g.fillStyle = "#FF4FA0"; g.beginPath(); g.roundRect(620, 26, Math.max(24, 320 * anteil), 24, 12); g.fill(); g.fillStyle = "#4A2A66"; g.font = "16px system-ui"; g.fillText(Math.round(R.x) + " / " + st.ziel + " m", 720, 44);
  if (R.aus || R.fertig){ g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.roundRect(230, 170, 500, 220, 24); g.fill(); g.fillStyle = "#4A2A66"; g.textAlign = "center"; g.font = "bold 38px system-ui"; g.fillText(R.fertig ? "Geschafft! 🎉" : "Ausritt vorbei", W / 2, 230); g.font = "22px system-ui"; g.fillText("⭐ " + R.sterne + " Sterne · 🍎 " + R.aepfel + " · 💖 " + R.herzen, W / 2, 275); g.fillText("Tippen = nochmal reiten", W / 2, 320); g.font = "17px system-ui"; g.fillText(P.name + " ist jetzt etwas schmutzig – ab in den Stall zum Bürsten!", W / 2, 360); g.textAlign = "left"; }
}
function rittEnde(ok){
  if (ok){ R.fertig = true; R.sterne += {leicht:3, mittel:5, schwer:8, extrem:15}[$("#stufe").value]; } else R.aus = true;
  P.sterne += R.sterne; P.energie = clamp(P.energie - 22); P.hunger = clamp(P.hunger - 12); P.durst = clamp(P.durst - 15); P.glueck = clamp(P.glueck + 10 + R.herzen * 3); P.sauber = clamp(P.sauber - 25); P.ritte = (P.ritte || 0) + 1;
  for (let i = 0; i < 3 && P.dreck.length < 8; i++) P.dreck.push(neuerFleck()); speichern(); balken();
  if (ok && window.GHKonto) try { GHKonto.score("pony-" + $("#stufe").value, Math.round(R.x), "max"); } catch(e){}
  say(ok ? "Toll geritten! " + P.name + " hat " + R.sterne + " Sterne für dich gesammelt. 🎉" : "Leider sind alle Hufeisen weg – das war trotzdem ein schöner Ausritt!");
}

/* ---------- Große Karte: frei reiten und Hindernisse bauen ---------- */
const MW = 3600, MH = 2600;
const KARTE = (() => { let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const baeume = [], blumen = [], steine = [];
  const see = {x:2500, y:900, rx:360, ry:220}, see2 = {x:900, y:2000, rx:220, ry:140};
  const stall = {x:520, y:420, w:360, h:220}, koppel = {x:330, y:760, w:700, h:420};
  const imSperr = (x, y, m) => ((x - see.x) / (see.rx + m)) ** 2 + ((y - see.y) / (see.ry + m)) ** 2 < 1 || ((x - see2.x) / (see2.rx + m)) ** 2 + ((y - see2.y) / (see2.ry + m)) ** 2 < 1 || (x > stall.x - m - 40 && x < stall.x + stall.w + m + 40 && y > stall.y - m - 60 && y < stall.y + stall.h + m + 60) || (x > koppel.x - m && x < koppel.x + koppel.w + m && y > koppel.y - m && y < koppel.y + koppel.h + m) || Math.abs(y - (1300 + Math.sin(x / 400) * 160)) < 70 + m;
  // Wald oben rechts und unten rechts, einzelne Bäume überall
  for (let i = 0; i < 160; i++){ const wald = i < 90; const x = wald ? (i < 50 ? 2900 + r() * 650 : 1700 + r() * 1800) : 150 + r() * (MW - 300), y = wald ? (i < 50 ? 1500 + r() * 1050 : 2150 + r() * 400) : 150 + r() * (MH - 300);
    if (!imSperr(x, y, 60) && baeume.every(b => Math.hypot(b.x - x, b.y - y) > 85)) baeume.push({x, y, r:34 + r() * 18, art:r() < .25 ? "tanne" : "laub", f:r()}); }
  for (let i = 0; i < 420; i++){ const x = r() * MW, y = r() * MH; if (!imSperr(x, y, 10)) blumen.push({x, y, e:["🌼","🌷","🌸","🌻","🍀"][Math.floor(r() * 5)]}); }
  for (let i = 0; i < 40; i++){ const x = r() * MW, y = r() * MH; if (!imSperr(x, y, 20)) steine.push({x, y, r:10 + r() * 12}); }
  return {baeume, blumen, steine, see, see2, stall, koppel, imSperr}; })();
const HTYP = {steil:{n:"Steilsprung", w:130, h:46, f:"#FF6F61"}, oxer:{n:"Oxer", w:140, h:56, f:"#4FA8FF"}, kreuz:{n:"Kreuz", w:120, h:34, f:"#FFD54A"}, heu:{n:"Heuballen", w:110, h:40, f:"#E3B23C"}, wasser:{n:"Wassergraben", w:130, h:20, f:"#7FB8E8"}, blumen:{n:"Blumenkasten", w:120, h:30, f:"#FF7EB6"}, mauer:{n:"Mauer", w:130, h:60, f:"#C98B6B"}};
let M = {x:700, y:700, z:0, vz:0, dir:1, v:0, cx:0, cy:0, bau:false, typ:"steil", werkzeug:"setzen", items:[], ziehen:null, sprungGez:new Set(), verw:0, gang:"trab"};
function itemsFuellen(){ let sd = Date.now() % 9973 + 1; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  while (M.items.length < 45){ const x = 150 + r() * (MW - 300), y = 150 + r() * (MH - 300); if (!KARTE.imSperr(x, y, 30) && !kollBaum(x, y)) M.items.push({x, y, art:r() < .55 ? "apfel" : r() < .75 ? "herz" : r() < .93 ? "stern" : "hufeisen"}); } }
function kollBaum(x, y){ return KARTE.baeume.some(b => Math.hypot(b.x - x, (b.y - y) * 1.6) < b.r * .55 + 26); }
function blockiert(x, y){ const k = KARTE; if (x < 60 || y < 80 || x > MW - 60 || y > MH - 40) return true;
  if (((x - k.see.x) / k.see.rx) ** 2 + ((y - k.see.y) / k.see.ry) ** 2 < 1 || ((x - k.see2.x) / k.see2.rx) ** 2 + ((y - k.see2.y) / k.see2.ry) ** 2 < 1) return true;
  if (x > k.stall.x && x < k.stall.x + k.stall.w && y > k.stall.y && y < k.stall.y + k.stall.h) return true;
  return kollBaum(x, y); }
let grasMuster = null;
function gras(){ if (grasMuster) return grasMuster; const c = document.createElement("canvas"); c.width = c.height = 256; const q = c.getContext("2d"); q.fillStyle = "#7CCB5E"; q.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++){ q.fillStyle = ["#6DBE50","#86D468","#74C657","#92DA73"][i % 4]; const x = (i * 73) % 256, y = (i * 151) % 256; q.fillRect(x, y, 3, 7); } grasMuster = g.createPattern(c, "repeat"); return grasMuster; }
function hindernisZeichnen(h, gx, gy, sk){ const T = HTYP[h.typ], w = T.w * sk, hh = T.h * sk;
  g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(gx, gy + 4, w / 2 + 6, 10, 0, 0, 7); g.fill();
  if (h.typ === "wasser"){ g.fillStyle = "#5FA3DE"; rr(gx - w / 2, gy - 18, w, 26, 10); g.fill(); g.fillStyle = "#A8D4F5"; rr(gx - w / 2 + 10, gy - 14, w - 40, 6, 3); g.fill(); g.fillStyle = "#fff"; g.fillRect(gx - w / 2 - 4, gy - 26, 6, 26); g.fillRect(gx + w / 2 - 2, gy - 26, 6, 26); return; }
  if (h.typ === "heu"){ g.fillStyle = "#E3B23C"; rr(gx - w / 2, gy - hh, w, hh, 10); g.fill(); g.strokeStyle = "#B8862A"; g.lineWidth = 3; for (let k = 1; k < 3; k++){ g.beginPath(); g.moveTo(gx - w / 2 + 6, gy - hh + k * hh / 3); g.lineTo(gx + w / 2 - 6, gy - hh + k * hh / 3); g.stroke(); } return; }
  if (h.typ === "mauer"){ g.fillStyle = "#C98B6B"; g.fillRect(gx - w / 2, gy - hh, w, hh); g.strokeStyle = "#F2E3D5"; g.lineWidth = 2; for (let r2 = 1; r2 < 4; r2++){ g.beginPath(); g.moveTo(gx - w / 2, gy - hh + r2 * hh / 4); g.lineTo(gx + w / 2, gy - hh + r2 * hh / 4); g.stroke(); } g.fillStyle = "#8BC34A"; g.fillRect(gx - w / 2 - 3, gy - hh - 6, w + 6, 8); return; }
  if (h.typ === "blumen"){ g.fillStyle = "#8C5E34"; g.fillRect(gx - w / 2, gy - hh * .6, w, hh * .6); for (let k = 0; k < 8; k++){ g.font = (18 * sk + 4) + "px system-ui"; g.fillText(["🌷","🌸","🌼"][k % 3], gx - w / 2 + k * w / 8, gy - hh * .5); } return; }
  // Stangen-Sprünge
  g.fillStyle = "#fff"; g.fillRect(gx - w / 2 - 6, gy - hh - 18, 9, hh + 18); g.fillRect(gx + w / 2 - 3, gy - hh - 18, 9, hh + 18);
  const stange = (y1, y2) => { g.save(); g.lineWidth = 7; g.lineCap = "round"; const grd = g.createLinearGradient(gx - w / 2, 0, gx + w / 2, 0); for (let k = 0; k <= 6; k++) grd.addColorStop(k / 6, k % 2 ? "#fff" : T.f); g.strokeStyle = grd; g.beginPath(); g.moveTo(gx - w / 2, y1); g.lineTo(gx + w / 2, y2); g.stroke(); g.restore(); };
  if (h.typ === "kreuz"){ stange(gy - hh, gy - 6); stange(gy - 6, gy - hh); }
  else if (h.typ === "oxer"){ stange(gy - hh, gy - hh); stange(gy - hh * .55, gy - hh * .55); g.globalAlpha = .7; stange(gy - hh - 10, gy - hh - 10); g.globalAlpha = 1; }
  else { stange(gy - hh, gy - hh); stange(gy - hh * .5, gy - hh * .5); }
}
function karteZeichnen(dt){
  const vw = W, vh = H;
  if (!M.items.length) itemsFuellen();
  if (!M.bau) bewegen(dt);
  M.cx = Math.max(0, Math.min(MW - vw, (M.bau ? M.cx : M.x - vw / 2))); M.cy = Math.max(0, Math.min(MH - vh, (M.bau ? M.cy : M.y - vh * .58)));
  const cx = M.cx, cy = M.cy, sichtbar = (x, y, m) => x > cx - m && x < cx + vw + m && y > cy - m && y < cy + vh + m;
  g.save(); g.translate(-Math.round(cx), -Math.round(cy));
  g.fillStyle = gras(); g.fillRect(cx, cy, vw, vh);
  // Weg
  g.strokeStyle = "#E9D29B"; g.lineWidth = 90; g.lineCap = "round"; g.beginPath(); for (let x = -50; x <= MW + 50; x += 40){ const y = 1300 + Math.sin(x / 400) * 160; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  g.strokeStyle = "#E9D29B"; g.lineWidth = 70; g.beginPath(); g.moveTo(700, 640); g.quadraticCurveTo(760, 1000, 900, 1260); g.stroke();
  g.strokeStyle = "rgba(201,170,100,.5)"; g.lineWidth = 4; g.setLineDash([12, 18]); g.beginPath(); for (let x = 0; x <= MW; x += 40){ const y = 1300 + Math.sin(x / 400) * 160; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  // Seen
  [KARTE.see, KARTE.see2].forEach(s => { if (!sichtbar(s.x, s.y, s.rx + 40)) return; g.fillStyle = "#E9D29B"; g.beginPath(); g.ellipse(s.x, s.y, s.rx + 18, s.ry + 14, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(s.x - s.rx * .3, s.y - s.ry * .3, 10, s.x, s.y, s.rx); gr.addColorStop(0, "#9ED8FF"); gr.addColorStop(1, "#3E8FD6"); g.fillStyle = gr; g.beginPath(); g.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; for (let k = 0; k < 6; k++){ const wx = s.x - s.rx * .6 + k * s.rx * .22, wy = s.y - s.ry * .3 + Math.sin(zeit * 1.5 + k) * 8 + (k % 2) * 40; g.beginPath(); g.arc(wx, wy, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.font = "34px system-ui"; g.fillText("🦆", s.x + Math.sin(zeit * .3) * s.rx * .5, s.y + Math.cos(zeit * .3) * s.ry * .4); });
  // Koppel-Zaun
  const kp = KARTE.koppel; g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(kp.x, kp.y, kp.w, kp.h); g.lineWidth = 5; g.strokeRect(kp.x, kp.y + 16, kp.w, kp.h - 16); g.fillStyle = "#fff"; for (let x = kp.x; x <= kp.x + kp.w; x += 70){ g.fillRect(x - 4, kp.y - 14, 8, 32); g.fillRect(x - 4, kp.y + kp.h - 14, 8, 32); } g.font = "bold 26px system-ui"; g.fillStyle = "rgba(255,255,255,.85)"; g.fillText("Reitplatz", kp.x + 20, kp.y + 50);
  // Blumen & Steine
  g.font = "22px system-ui"; KARTE.blumen.forEach(b => { if (sichtbar(b.x, b.y, 30)) g.fillText(b.e, b.x, b.y); });
  KARTE.steine.forEach(s => { if (!sichtbar(s.x, s.y, 30)) return; g.fillStyle = "#A9A9B3"; g.beginPath(); g.ellipse(s.x, s.y, s.r, s.r * .7, 0, 0, 7); g.fill(); g.fillStyle = "#C9C9D3"; g.beginPath(); g.ellipse(s.x - 3, s.y - 3, s.r * .5, s.r * .3, 0, 0, 7); g.fill(); });
  // Tiefensortierte Objekte
  const obj = [];
  KARTE.baeume.forEach(b => { if (sichtbar(b.x, b.y, 140)) obj.push({y:b.y, f:() => baum(b)}); });
  HL().forEach((h, i) => { if (sichtbar(h.x, h.y, 120)) obj.push({y:h.y, f:() => hindernisZeichnen(h, h.x, h.y, 1)}); });
  M.items.forEach(it => { if (sichtbar(it.x, it.y, 40)) obj.push({y:it.y, f:() => { g.font = "34px system-ui"; g.fillStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.ellipse(it.x + 2, it.y + 4, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = "#C2185B"; g.fillText({apfel:"🍎", herz:"💖", stern:"⭐", hufeisen:"🧲"}[it.art], it.x - 17, it.y - 6 + Math.sin(zeit * 3 + it.x) * 4); }}); });
  const st = KARTE.stall; obj.push({y:st.y + st.h, f:stallHaus});
  obj.push({y:M.y, f:() => { g.save(); g.translate(M.x, M.y); g.scale(M.dir, 1); pony(0, -M.z, .36, {t:zeit, lauf:Math.min(1, Math.abs(M.v) / 120), stimmung:.9}); reiterin(-4 * .36, -M.z - 206 * .36, .325, {t:zeit, sitzt:true, lauf:M.v > 30}); g.restore(); if (M.verw > 0){ g.font = "bold 22px system-ui"; g.fillStyle = "#B0307A"; g.fillText("Hoppla!", M.x - 36, M.y - 150); } }});
  andere.forEach(a => { if (!a.p || !a.look || !sichtbar(a.x, a.y, 200)) return; obj.push({y:a.y, f:() => { const echt = P; P = Object.assign({}, echt, a.look); try { g.save(); g.translate(a.x, a.y); g.scale(a.dir, 1); pony(0, -a.z, .36, {t:zeit + a.x * .01, lauf:Math.min(1, Math.abs(a.v) / 120), stimmung:.9}); reiterin(-4 * .36, -a.z - 206 * .36, .325, {t:zeit, sitzt:true, lauf:a.v > 30}); g.restore(); } finally { P = echt; }
    g.font = "bold 20px system-ui"; g.textAlign = "center"; const tw = g.measureText(a.name).width + 20; g.fillStyle = "rgba(74,42,102,.8)"; rr(a.x - tw / 2, a.y - a.z - 178, tw, 30, 15); g.fill(); g.fillStyle = "#fff"; g.fillText(a.name, a.x, a.y - a.z - 157); if (a.emoji && zeit < a.emojiBis){ g.font = "40px system-ui"; g.fillText(a.emoji, a.x, a.y - a.z - 190); } g.textAlign = "left"; }}); });
  if (meinEmoji && zeit < meinEmoji.bis) obj.push({y:M.y + 1, f:() => { g.font = "40px system-ui"; g.textAlign = "center"; g.fillText(meinEmoji.e, M.x, M.y - M.z - 170); g.textAlign = "left"; }});
  obj.sort((a, b) => a.y - b.y).forEach(o => o.f());
  if (M.bau && zeiger){ const wx = zeiger.x + cx, wy = zeiger.y + cy; if (M.werkzeug === "setzen"){ g.globalAlpha = .6; hindernisZeichnen({typ:M.typ}, wx, wy, 1); g.globalAlpha = 1; } else { g.strokeStyle = "#FF4F4F"; g.lineWidth = 4; g.beginPath(); g.arc(wx, wy, 40, 0, 7); g.stroke(); } }
  g.restore();
  teileZeichnen(dt);
  // Minikarte
  const mk = .05, mx = W - MW * mk - 14, my = 14; g.fillStyle = "rgba(255,255,255,.85)"; rr(mx - 6, my - 6, MW * mk + 12, MH * mk + 12, 10); g.fill(); g.fillStyle = "#8BD16E"; g.fillRect(mx, my, MW * mk, MH * mk);
  g.fillStyle = "#5FA3DE"; [KARTE.see, KARTE.see2].forEach(s => { g.beginPath(); g.ellipse(mx + s.x * mk, my + s.y * mk, s.rx * mk, s.ry * mk, 0, 0, 7); g.fill(); });
  g.fillStyle = "#2E7D32"; KARTE.baeume.forEach(b => g.fillRect(mx + b.x * mk - 1, my + b.y * mk - 1, 3, 3)); g.fillStyle = "#B5462F"; g.fillRect(mx + st.x * mk, my + st.y * mk, st.w * mk, st.h * mk);
  g.fillStyle = "#FF4FA0"; HL().forEach(h => g.fillRect(mx + h.x * mk - 2, my + h.y * mk - 1, 5, 3));
  andere.forEach(a => { if (!a.p) return; g.fillStyle = a.farbe; g.beginPath(); g.arc(mx + a.x * mk, my + a.y * mk, 4, 0, 7); g.fill(); });
  g.strokeStyle = "#333"; g.lineWidth = 1.5; g.strokeRect(mx + cx * mk, my + cy * mk, vw * mk, vh * mk); g.fillStyle = "#FF4FA0"; g.beginPath(); g.arc(mx + M.x * mk, my + M.y * mk, 4.5, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
  // Anzeige
  g.fillStyle = "rgba(255,255,255,.88)"; rr(14, 14, 360, 46, 14); g.fill(); g.fillStyle = "#4A2A66"; g.font = "bold 20px system-ui";
  g.fillText(M.bau ? "🔨 Bau-Modus: " + (M.werkzeug === "setzen" ? HTYP[M.typ].n + " setzen" : "Abreißen") : "⭐ " + P.sterne + "   🏇 " + ({schritt:"Schritt", trab:"Trab", galopp:"Galopp"})[M.gang] + "   🎯 " + (P.spruenge || 0) + " Sprünge", 28, 44);
}
function baum(b){ g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(b.x + 8, b.y + 4, b.r * .9, b.r * .3, 0, 0, 7); g.fill(); g.fillStyle = "#7A5230"; rr(b.x - 9, b.y - b.r * 1.1, 18, b.r * 1.1 + 4, 6); g.fill();
  if (b.art === "tanne"){ for (let k = 0; k < 3; k++){ g.fillStyle = ["#2E7D4F","#36915C","#3FA468"][k]; g.beginPath(); g.moveTo(b.x - b.r * (1.1 - k * .25), b.y - b.r * (0.8 + k * .7)); g.lineTo(b.x, b.y - b.r * (2.2 + k * .6)); g.lineTo(b.x + b.r * (1.1 - k * .25), b.y - b.r * (0.8 + k * .7)); g.closePath(); g.fill(); } return; }
  const c = ["#3E9B4F","#4CAF50","#5DBB63"]; [[-.5, -1.5, .8], [.5, -1.6, .8], [0, -2.1, .9], [0, -1.6, 1]].forEach(([dx, dy, rf], k) => { g.fillStyle = c[k % 3]; g.beginPath(); g.arc(b.x + dx * b.r, b.y + dy * b.r, b.r * rf, 0, 7); g.fill(); });
  if (b.f > .7){ g.font = "16px system-ui"; g.fillText("🍎", b.x - 12, b.y - b.r * 1.6); g.fillText("🍎", b.x + 6, b.y - b.r * 2); } }
function stallHaus(){ const s = KARTE.stall; g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(s.x + 10, s.y + s.h - 6, s.w, 16); g.fillStyle = "#C0533A"; g.fillRect(s.x, s.y, s.w, s.h); g.fillStyle = "#A8432C"; for (let x = s.x; x < s.x + s.w; x += 24) g.fillRect(x, s.y, 4, s.h);
  g.fillStyle = "#7A2E1F"; g.beginPath(); g.moveTo(s.x - 30, s.y + 10); g.lineTo(s.x + s.w / 2, s.y - 110); g.lineTo(s.x + s.w + 30, s.y + 10); g.closePath(); g.fill();
  g.fillStyle = "#F4E7D3"; rr(s.x + s.w / 2 - 55, s.y + s.h - 130, 110, 130, 8); g.fill(); g.strokeStyle = "#C0533A"; g.lineWidth = 6; g.beginPath(); g.moveTo(s.x + s.w / 2 - 50, s.y + s.h - 125); g.lineTo(s.x + s.w / 2 + 50, s.y + s.h - 5); g.moveTo(s.x + s.w / 2 + 50, s.y + s.h - 125); g.lineTo(s.x + s.w / 2 - 50, s.y + s.h - 5); g.stroke();
  g.fillStyle = "#fff"; g.font = "bold 28px system-ui"; g.textAlign = "center"; g.fillText("🐴 " + P.name, s.x + s.w / 2, s.y - 30); g.textAlign = "left"; }
const tasten = new Set(), stick = {x:0, y:0};
function bewegen(dt){
  let ix = (tasten.has("arrowright") || tasten.has("d") ? 1 : 0) - (tasten.has("arrowleft") || tasten.has("a") ? 1 : 0) + stick.x, iy = (tasten.has("arrowdown") || tasten.has("s") ? 1 : 0) - (tasten.has("arrowup") || tasten.has("w") ? 1 : 0) + stick.y;
  const l = Math.hypot(ix, iy); if (l > 1){ ix /= l; iy /= l; }
  M.gang = tasten.has("shift") || Math.hypot(stick.x, stick.y) > .92 ? "galopp" : l > .45 ? "trab" : "schritt";
  const vmax = {schritt:120, trab:220, galopp:340}[M.gang] * (P.energie < 15 ? .6 : 1), ziel = l > .05 ? vmax : 0;
  M.v += (ziel - M.v) * Math.min(1, dt * 5); if (ix) M.dir = ix > 0 ? 1 : -1;
  M.verw = Math.max(0, M.verw - dt);
  if (l > .05 && M.v > 5){ const dx = ix / (l || 1) * M.v * dt, dy = iy / (l || 1) * M.v * dt * .8;
    const nx = M.x + dx, ny = M.y + dy;
    const hTreff = (x, y) => HL().find(h => Math.abs(x - h.x) < HTYP[h.typ].w / 2 + 10 && Math.abs(y - h.y) < 22);
    const tryMove = (x, y) => { if (blockiert(x, y)) return false; const h = hTreff(x, y); if (h){ if (M.z > HTYP[h.typ].h * .55){ if (!M.sprungGez.has(h)){ M.sprungGez.add(h); P.spruenge = (P.spruenge || 0) + 1; P.sterne += 1; teil(h.x - M.cx, h.y - M.cy - 60, "stern", 4); ton("punkt"); say(["Super Sprung! ⭐", "Hui, drüber! 🎉", "Toll gesprungen!", "Perfekt! " + P.name + " fliegt!"][Math.floor(Math.random() * 4)]); speichernBald(); } return true; }
        if (M.verw <= 0){ M.verw = .8; ton("fehler"); say(P.name + " ist stehen geblieben – nimm Anlauf und spring (Leertaste oder ⤒)!"); } M.v = 0; return false; } return true; };
    if (tryMove(nx, ny)){ M.x = nx; M.y = ny; } else if (tryMove(nx, M.y)) M.x = nx; else if (tryMove(M.x, ny)) M.y = ny;
    if (M.gang !== "schritt" && Math.random() < dt * 4) ton("schritt");
    if (M.gang === "galopp") P.energie = clamp(P.energie - dt * .25);
  }
  M.vz -= 1500 * dt; M.z = Math.max(0, M.z + M.vz * dt); if (M.z === 0){ M.vz = 0; if (M.sprungGez.size) M.sprungGez.clear(); }
  M.items = M.items.filter(it => { if (Math.hypot(it.x - M.x, it.y - (M.y - 20)) < 50){ ton("punkt"); teil(it.x - M.cx, it.y - M.cy - 30, it.art === "herz" ? "herz" : "stern", 3);
      if (it.art === "apfel"){ P.sterne += 1; P.hunger = clamp(P.hunger + 4); } else if (it.art === "herz") P.glueck = clamp(P.glueck + 6); else if (it.art === "stern") P.sterne += 3; else P.sterne += 5; speichernBald(); return false; } return true; });
}
let spT2; function speichernBald(){ clearTimeout(spT2); spT2 = setTimeout(() => { speichern(); balken(); }, 500); }
function kartenSprung(){ if (M.bau) return; if (M.z === 0){ M.vz = 470 + (M.gang === "galopp" ? 60 : 0); ton("zug"); } }
function bauKlick(p){ const wx = p.x + M.cx, wy = p.y + M.cy;
  if (M.werkzeug === "abreissen"){ const i = HL().findIndex(h => Math.hypot(h.x - wx, h.y - 20 - wy) < 70); if (i >= 0){ const h = HL()[i]; HL().splice(i, 1); netzH("-", h); ton("zug"); say("Hindernis abgebaut."); speichern(); } return; }
  if (blockiert(wx, wy) || Math.hypot(wx - M.x, wy - M.y) < 90) return say("Hier kann nichts stehen.");
  if (HL().length >= 40) return say("Mehr als 40 Hindernisse passen nicht auf die Karte.");
  const nh = {x:Math.round(wx), y:Math.round(wy), typ:M.typ}; HL().push(nh); netzH("+", nh); ton("punkt"); teil(p.x, p.y - 30, "glitzer", 4); speichern(); say(HTYP[M.typ].n + " gebaut! (" + HL().length + "/40)"); }

/* ---------- Schmücken (Reiterin + Pony) ---------- */
function stilSzene(dt){
  const sky = g.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, "#BFE6FF"); sky.addColorStop(1, "#F2FAFF"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = "#A6DC8E"; g.beginPath(); g.ellipse(200, 430, 420, 120, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(780, 440, 380, 140, 0, Math.PI, 0); g.fill();
  g.fillStyle = gras(); g.fillRect(0, 420, W, H - 420);
  g.fillStyle = "#fff"; for (let x = 20; x < W; x += 110){ g.fillRect(x, 330, 10, 100); } g.fillRect(0, 350, W, 9); g.fillRect(0, 390, W, 9);
  g.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 18; i++){ g.font = "22px system-ui"; g.fillText(["🌼","🌷","🌸"][i % 3], (i * 157) % W, 470 + (i * 61) % 110); }
  // Spiegel-Rahmen-Glanz
  const t = zeit; for (let i = 0; i < 6; i++){ const a = t * .6 + i; g.globalAlpha = .35 + .35 * Math.sin(t * 2 + i); g.font = "20px system-ui"; g.fillText("✨", 470 + Math.cos(a) * 420, 230 + Math.sin(a * 1.3) * 160); } g.globalAlpha = 1;
  pony(610, 548, .98, {t:zeit, stimmung:.95});
  reiterin(205, 548 - 156 * 1.12, 1.12, {t:zeit});
  teileZeichnen(dt);
}
const STIL = {
  reiterin:[
    ["frisur", "Frisur", [["zopf","Pferdeschwanz"],["zoepfe","Zöpfe"],["offen","Offen lang"],["dutt","Dutt"],["kurz","Kurz"],["locken","Locken"]]],
    ["haar", "Haarfarbe", "farbe", ["#7A4A2A","#2B1D14","#E8C26A","#F2E3B3","#C2462C","#FF7EB6","#9B6BFF","#5EC8FF"]],
    ["haut", "Hautton", "farbe", ["#FBE1CF","#F6D3B8","#E8B896","#C98E68","#9B6545","#6B4430"]],
    ["augen", "Augenfarbe", "farbe", ["#5B8C3A","#3E7BD6","#7A4A2A","#8A6BFF","#2E2E2E"]],
    ["oben", "Oberteil", [["jacke","Reitjacke"],["pulli","Pulli"],["top","Top"],["kleid","Kleid"]]],
    ["obenF", "Farbe Oberteil", "farbe", ["#3A5BD9","#FF4FA0","#9B6BFF","#2E9E44","#F5C518","#FFFFFF","#1F2A44","#FF6F61"]],
    ["unten", "Hose/Rock", [["reithose","Reithose"],["jeans","Jeans"],["rock","Rock"]]],
    ["untenF", "Farbe Hose/Rock", "farbe", ["#F2EFE8","#2B2B33","#FFB3CF","#C9B6FF","#8BD3FF","#F2D27A"]],
    ["stiefel", "Stiefel", "farbe", ["#2B2B33","#7A4A2A","#FFFFFF","#FF4FA0","#9B6BFF"]],
    ["helm", "Reithelm", "an"], ["helmF", "Farbe Helm", "farbe", ["#1F2A44","#FF4FA0","#FFFFFF","#9B6BFF","#2E9E44","#C0C0C8"]],
    ["lippe", "Lippenstift", "farbe", ["#E2557A","#FF2D55","#C2185B","#FF8FA3","#B5651D","#9B6BFF"]],
    ["lid", "Lidschatten", "farbe", ["","#B68CFF","#5EC8FF","#FF9EC7","#FFD54A","#7BD389"]],
    ["rouge", "Rouge", "an"], ["wimpern", "Lange Wimpern", "an"], ["ohrringe", "Ohrringe", "an"], ["brille", "Brille", "an"]],
  pony:[
    ["maehne", "Mähnen-Frisur", [["offen","Offen"],["zoepfe","Kleine Zöpfe"],["geflochten","Geflochten"],["wild","Wild & fluffig"]]],
    ["schweif", "Schweif", [["offen","Offen"],["geflochten","Geflochten"],["schleife","Mit Schleife"]]],
    ["gamaschen", "Gamaschen", "farbe", ["","#FFFFFF","#FF4FA0","#9B6BFF","#3A5BD9","#2B2B33"]],
    ["schabracke", "Schabracke", "farbe", ["#FF9EC7","#FFFFFF","#3A5BD9","#9B6BFF","#2E9E44","#2B2B33"]],
    ["halfter", "Halfter", "farbe", ["","#FF4FA0","#3A5BD9","#9B6BFF","#7A4A2A","#FFD54A"]],
    ["hut", "Sonnenhut", "an"]]
};
function stilPanel(){
  const baue = (ziel, liste, obj) => { const box = $(ziel); box.innerHTML = "";
    liste.forEach(([k, name, art, werte]) => { const z = document.createElement("div"); z.className = "py-gruppe"; z.innerHTML = "<b>" + name + "</b>";
      if (art === "an"){ const b = document.createElement("button"); b.type = "button"; b.className = "gbtn " + (obj[k] ? "" : "alt"); b.textContent = obj[k] ? "✓ an" : "aus"; b.onclick = () => { obj[k] = !obj[k]; ton("zug"); speichern(); stilPanel(); }; z.append(b); }
      else if (art === "farbe"){ const f = document.createElement("span"); f.className = "py-farben"; werte.forEach(c => { const b = document.createElement("button"); b.type = "button"; b.className = "py-farbe" + (obj[k] === c ? " an" : ""); b.style.background = c || "repeating-linear-gradient(45deg,#fff 0 6px,#ddd 6px 12px)"; b.title = c ? name : "ohne"; b.setAttribute("aria-label", name + (c ? "" : " ohne")); b.onclick = () => { obj[k] = c; ton("zug"); speichern(); stilPanel(); }; f.append(b); }); z.append(f); }
      else art.forEach(([v, n]) => { const b = document.createElement("button"); b.type = "button"; b.className = "gbtn " + (obj[k] === v ? "" : "alt"); b.textContent = n; b.onclick = () => { obj[k] = v; ton("zug"); speichern(); stilPanel(); }; z.append(b); });
      box.append(z); }); };
  baue("#stil-reiterin", STIL.reiterin, P.reiterin); baue("#stil-pony", STIL.pony, P.stil); }

/* ---------- Händler: Aufgaben lösen und Taler verdienen ---------- */
const SHOP = [
  ["tiara", "👑 Glitzer-Tiara", 25, "r"], ["herzbrille", "💖 Herzchenbrille", 20, "r"], ["einhornhelm", "🦄 Einhorn-Helm", 35, "r"], ["umhang", "🦸 Glitzer-Umhang", 40, "r"], ["glitzerkleid", "👗 Glitzerkleid", 45, "r-oben"], ["regenbogenhaar", "🌈 Regenbogen-Haare", 50, "r-haar"],
  ["goldhufe", "✨ Goldene Hufe", 30, "p"], ["blumenmaehne", "🌸 Blumen in der Mähne", 25, "p"], ["sternendecke", "🌙 Sternendecke", 35, "p"], ["goldsattel", "🏆 Goldsattel", 40, "p"], ["glitzerfell", "💫 Glitzerfell", 60, "p"]];
function shopAn(k){ const it = SHOP.find(x => x[0] === k), F = P.reiterin; if (it[3] === "p") return !!P.acc[k]; if (it[3] === "r-oben") return F.oben === "glitzer"; if (it[3] === "r-haar") return F.haar === "regenbogen"; return !!F[k]; }
function shopUmschalten(k){ const it = SHOP.find(x => x[0] === k), F = P.reiterin, an = shopAn(k);
  if (it[3] === "p") P.acc[k] = !an; else if (it[3] === "r-oben"){ if (an) F.oben = F.obenAlt || "kleid"; else { F.obenAlt = F.oben; F.oben = "glitzer"; } } else if (it[3] === "r-haar"){ if (an) F.haar = F.haarAlt || "#7A4A2A"; else { F.haarAlt = F.haar; F.haar = "regenbogen"; } } else { F[k] = !an; if (k === "einhornhelm" && !an) F.helm = true; if (k === "tiara" && !an) F.helm = false; } }
function shopListe(){ const box = $("#shopliste"); box.innerHTML = "";
  SHOP.forEach(([k, n, preis, art]) => { const hat = P.shop.includes(k), an = hat && shopAn(k), b = document.createElement("button"); b.type = "button"; b.className = "py-ware" + (an ? " an" : "") + (!hat && P.taler < preis ? " teuer" : "");
    b.innerHTML = "<span>" + n + "</span><small>" + (art === "p" ? "fürs Pony" : "für die Reiterin") + "</small><b>" + (hat ? (an ? "✓ trägt es" : "anziehen") : "🪙 " + preis) + "</b>";
    b.onclick = () => { if (!hat){ if (P.taler < preis){ ton("fehler"); ladenSag("Dafür brauchst du noch " + (preis - P.taler) + " Taler. Löse ein paar Aufgaben! 📚"); return; } P.taler -= preis; P.shop.push(k); shopUmschalten(k); ton("sieg"); ladenSag("Sehr schön! " + n.replace(/^\S+\s/, "") + " gehört jetzt dir. 🎉"); for (let i = 0; i < 6; i++) teil(300 + Math.random() * 360, 260 + Math.random() * 80, "glitzer"); }
      else { shopUmschalten(k); ton("zug"); } speichern(); shopListe(); balken(); };
    box.append(b); }); }
let ladenText = "Hallo! Ich bin Händler Hugo. Löse Aufgaben, dann bekommst du Taler – und bei mir gibt es dafür ganz besondere Sachen!", ladenT = 0;
function ladenSag(t){ ladenText = t; ladenT = zeit; }
function ladenSzene(dt){
  const sky = g.createLinearGradient(0, 0, 0, 380); sky.addColorStop(0, "#FFE3B8"); sky.addColorStop(1, "#FFF6E6"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = "#E9D29B"; g.fillRect(0, 430, W, 170); g.fillStyle = "rgba(201,170,100,.35)"; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, 445 + (i * 41) % 140, 30, 4);
  // Stand
  g.fillStyle = "#8C5E34"; g.fillRect(120, 160, 18, 300); g.fillRect(822, 160, 18, 300);
  for (let i = 0; i < 12; i++){ g.fillStyle = i % 2 ? "#fff" : "#FF6F9E"; g.beginPath(); g.moveTo(100 + i * 63, 110); g.lineTo(163 + i * 63, 110); g.lineTo(163 + i * 63, 175); g.quadraticCurveTo(131 + i * 63, 200, 100 + i * 63, 175); g.closePath(); g.fill(); }
  g.fillStyle = "#B5462F"; rr(100, 70, 760, 46, 10); g.fill(); g.fillStyle = "#fff"; g.font = "bold 30px system-ui"; g.textAlign = "center"; g.fillText("🛍️ Hugos Pony-Laden", 480, 104); g.textAlign = "left";
  // Regal mit Waren
  g.fillStyle = "#C98B5B"; g.fillRect(150, 250, 660, 14); g.fillRect(150, 340, 660, 14);
  SHOP.forEach(([k, n], i) => { const x = 175 + (i % 6) * 108, y = i < 6 ? 240 : 330; g.font = "46px system-ui"; g.fillText(n.split(" ")[0], x, y + Math.sin(zeit * 2 + i) * 2); if (P.shop.includes(k)){ g.font = "18px system-ui"; g.fillText("✅", x + 34, y - 30); } });
  // Theke
  g.fillStyle = "#A8693F"; rr(120, 380, 720, 90, 14); g.fill(); g.fillStyle = "#8C5534"; g.fillRect(120, 380, 720, 14);
  // Händler Hugo (eigene Figur)
  g.save(); g.translate(560, 250 + Math.sin(zeit * 2) * 2);
  g.fillStyle = "#3E6BB5"; rr(-60, 40, 120, 100, 30); g.fill(); g.fillStyle = "#fff"; rr(-26, 50, 52, 70, 10); g.fill();
  g.fillStyle = "#F2C9A0"; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.fill(); g.fillStyle = "#8A5A3C"; g.beginPath(); g.ellipse(0, 22, 40, 26, 0, 0, Math.PI); g.fill();
  g.fillStyle = "#6B4430"; g.beginPath(); g.ellipse(-14, 14, 18, 8, 0.3, 0, 7); g.ellipse(14, 14, 18, 8, -0.3, 0, 7); g.fill();
  g.fillStyle = "#2B1D14"; g.beginPath(); g.arc(-17, -8, 6, 0, 7); g.arc(17, -8, 6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-15, -10, 2, 0, 7); g.arc(19, -10, 2, 0, 7); g.fill();
  g.fillStyle = "rgba(255,120,150,.4)"; g.beginPath(); g.arc(-28, 6, 8, 0, 7); g.arc(28, 6, 8, 0, 7); g.fill(); g.fillStyle = "#E89C7A"; g.beginPath(); g.arc(0, 4, 8, 0, 7); g.fill();
  g.fillStyle = "#2E7D4F"; g.beginPath(); g.ellipse(0, -44, 64, 14, 0, 0, 7); g.fill(); rr(-36, -90, 72, 48, 12); g.fill(); g.fillStyle = "#FFD54A"; g.fillRect(-36, -56, 72, 10);
  g.restore();
  // Sprechblase
  g.font = "bold 19px system-ui"; const zeilen = []; let z = ""; ladenText.split(" ").forEach(w => { if (g.measureText(z + w).width > 300){ zeilen.push(z); z = ""; } z += w + " "; }); zeilen.push(z);
  const bh = 26 * zeilen.length + 24; g.fillStyle = "#fff"; g.strokeStyle = "#F2B8D0"; g.lineWidth = 3; rr(110, 470 - bh - 10, 340, bh, 18); g.fill(); g.stroke(); g.beginPath(); g.moveTo(440, 470 - bh + 20); g.lineTo(492, 300); g.lineTo(440, 470 - bh + 50); g.fill();
  g.fillStyle = "#4A2A66"; zeilen.forEach((l, i) => g.fillText(l, 128, 470 - bh + 22 + i * 26));
  g.fillStyle = "rgba(255,255,255,.9)"; rr(W - 230, 14, 216, 46, 14); g.fill(); g.fillStyle = "#4A2A66"; g.font = "bold 22px system-ui"; g.fillText("🪙 " + P.taler + " Taler", W - 210, 45);
  teileZeichnen(dt);
}
/* Aufgaben */
const WOERTER = [["Pferd","🐴"],["Apfel","🍎"],["Katze","🐱"],["Hund","🐶"],["Sonne","☀️"],["Blume","🌸"],["Haus","🏠"],["Auto","🚗"],["Baum","🌳"],["Herz","💖"],["Stern","⭐"],["Karotte","🥕"],["Fisch","🐟"],["Eis","🍦"],["Ball","⚽"],["Buch","📖"],["Mond","🌙"],["Kuchen","🍰"],["Schmetterling","🦋"],["Regenbogen","🌈"],["Krone","👑"],["Schuh","👟"],["Biene","🐝"],["Ente","🦆"],["Maus","🐭"],["Erdbeere","🍓"],["Schnecke","🐌"],["Hase","🐰"]];
const NAMEN = ["Mia","Lea","Emma","Ben","Paul","Lina","Tom","Sophie"], PONYS = ["Luna","Sternchen","Flocke","Wolke","Blitz","Bella"];
const FARBEN = ["rosa","blau","gelb","grün","lila","weiß","braun","rot"], ORTE = [["im Stall","Stall"],["auf der Wiese","Wiese"],["am See","See"],["im Wald","Wald"],["auf dem Reitplatz","Reitplatz"]];
const ESSEN = [["eine Karotte","🥕 Karotte","einer Karotte"],["einen Apfel","🍎 Apfel","einem Apfel"],["Heu","🌾 Heu","Heu"],["eine Birne","🍐 Birne","einer Birne"],["ein Leckerli","🍬 Leckerli","einem Leckerli"]];
const SIE = n => ["Ben","Paul","Tom"].includes(n) ? "er" : "sie";
const zf = a => a[Math.floor(Math.random() * a.length)], misch = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
function optionen(richtig, pool, n){ const o = new Set([richtig]); let sch = 0; while (o.size < n && sch++ < 200) o.add(zf(pool)); return misch([...o]); }
function rechenAufgabe(st){ let a, b, op, erg, txt;
  const r = (x, y) => x + Math.floor(Math.random() * (y - x + 1));
  if (st === "leicht"){ op = Math.random() < .6 ? "+" : "−"; if (op === "+"){ a = r(1, 6); b = r(1, 10 - a); erg = a + b; } else { a = r(2, 10); b = r(1, a); erg = a - b; } txt = a + " " + op + " " + b + " = ?"; if (a <= 5 && b <= 5) txt = "🍎".repeat(a) + " " + op + " " + "🍎".repeat(b) + "\n" + txt; }
  else if (st === "mittel"){ op = Math.random() < .5 ? "+" : "−"; if (op === "+"){ a = r(3, 15); b = r(2, 20 - a); erg = a + b; } else { a = r(8, 20); b = r(2, a - 1); erg = a - b; } txt = a + " " + op + " " + b + " = ?"; }
  else if (st === "schwer"){ const t = Math.random(); if (t < .35){ a = r(10, 70); b = r(5, 100 - a); erg = a + b; txt = a + " + " + b + " = ?"; } else if (t < .65){ a = r(30, 100); b = r(5, a - 5); erg = a - b; txt = a + " − " + b + " = ?"; } else { a = r(2, 5); b = r(2, 10); erg = a * b; txt = a + " · " + b + " = ?"; } }
  else { const t = Math.random(); if (t < .3){ a = r(3, 10); b = r(3, 10); erg = a * b; txt = a + " · " + b + " = ?"; } else if (t < .55){ b = r(2, 10); erg = r(2, 10); a = b * erg; txt = a + " : " + b + " = ?"; } else if (t < .8){ a = r(20, 60); b = r(10, 30); const c = r(5, a + b - 5); erg = a + b - c; txt = a + " + " + b + " − " + c + " = ?"; } else { a = r(2, 9); b = r(2, 9); const c = r(1, 20); erg = a * b + c; txt = a + " · " + b + " + " + c + " = ?"; } }
  const pool = []; for (let d = -10; d <= 10; d++) if (d && erg + d >= 0) pool.push(String(erg + d));
  return {frage:txt, richtig:String(erg), opt:optionen(String(erg), pool, 4), art:"rechnen"}; }
function leseAufgabe(st){
  if (st === "leicht"){ const w = zf(WOERTER); return {frage:"Lies und klicke auf das richtige Bild:\n" + w[0], richtig:w[1], opt:optionen(w[1], WOERTER.map(x => x[1]), 4), art:"lesen", gross:true}; }
  const n = zf(NAMEN), p = zf(PONYS.filter(x => x !== n));
  if (st === "mittel"){ const e = zf(ESSEN); if (Math.random() < .5) return {frage:n + " füttert das Pony " + p + " mit " + e[2] + ".\nWas bekommt " + p + "?", richtig:e[1], opt:optionen(e[1], ESSEN.map(x => x[1]), 3), art:"lesen"};
    return {frage:n + " putzt das Pony " + p + ".\nWie heißt das Pony?", richtig:p, opt:optionen(p, PONYS.concat(NAMEN), 3), art:"lesen"}; }
  const f = zf(FARBEN), o = zf(ORTE), e = zf(ESSEN);
  if (st === "schwer"){ const t = Math.random();
    if (t < .34) return {frage:"Das Pony heißt " + p + ". " + p + " hat eine " + (["rosa","lila"].includes(f) ? f : f + "e") + " Mähne. " + n + " flicht ihm Zöpfe.\nWelche Farbe hat die Mähne?", richtig:f, opt:optionen(f, FARBEN, 4), art:"lesen"};
    if (t < .67) return {frage:"Am Morgen reitet " + n + " mit " + p + " " + o[0] + ". Danach gibt es " + e[0] + ".\nWo reitet " + n + "?", richtig:o[1], opt:optionen(o[1], ORTE.map(x => x[1]), 4), art:"lesen"};
    return {frage:n + " hat zwei Ponys: " + p + " und " + zf(PONYS.filter(x => x !== p)) + ". " + p + " ist " + f + ".\nWelches Pony ist " + f + "?", richtig:p, opt:optionen(p, PONYS, 3), art:"lesen"}; }
  // extrem: Reihenfolge und Schlussfolgern
  const t = Math.random(), n2 = zf(NAMEN.filter(x => x !== n));
  if (t < .5) return {frage:"Zuerst bürstet " + n + " das Pony " + p + ". Dann gibt " + SIE(n) + " ihm Wasser. Zum Schluss reitet " + SIE(n) + " " + o[0] + ".\nWas macht " + n + " als Zweites?", richtig:"Wasser geben", opt:misch(["Wasser geben","Bürsten","Reiten","Füttern"]), art:"lesen"};
  const a1 = 2 + Math.floor(Math.random() * 4), a2 = a1 + 1 + Math.floor(Math.random() * 3);
  return {frage:n + " hat " + a1 + " Äpfel. " + n2 + " hat " + a2 + " Äpfel. Beide wollen die Äpfel an " + p + " verfüttern.\nWer hat mehr Äpfel?", richtig:n2, opt:misch([n, n2, "Beide gleich viele", p]), art:"lesen"};
}
const LOHN = {leicht:1, mittel:3, schwer:6, extrem:12};
let A = null, serie = 0;
function neueAufgabe(){ const st = $("#a-stufe").value, art = $("#a-art").value === "mix" ? (Math.random() < .5 ? "rechnen" : "lesen") : $("#a-art").value;
  A = art === "rechnen" ? rechenAufgabe(st) : leseAufgabe(st); A.st = st; A.versuche = 0;
  $("#a-frage").innerHTML = A.frage.split("\n").map((l, i, arr) => i === arr.length - 1 && A.art === "rechnen" ? "<b class='py-rechnung'>" + l + "</b>" : (A.gross && i === 1 ? "<b class='py-wort'>" + l + "</b>" : l)).join("<br>");
  const box = $("#a-optionen"); box.innerHTML = "";
  A.opt.forEach(o => { const b = document.createElement("button"); b.type = "button"; b.className = "py-antwort" + (A.gross ? " bild" : ""); b.textContent = o; b.onclick = () => antworten(o, b); box.append(b); });
  $("#a-lohn").textContent = "Richtig = 🪙 " + LOHN[st] + (serie >= 4 ? " + Serienbonus" : ""); }
function antworten(o, b){ if (!A || A.fertig) return;
  if (o === A.richtig){ A.fertig = true; serie++; const bonus = serie % 5 === 0 ? 5 : 0, lohn = (A.versuche ? Math.max(1, LOHN[A.st] - 1) : LOHN[A.st]) + bonus; P.taler += lohn; P.aufgaben = (P.aufgaben || 0) + 1; b.classList.add("richtig"); ton("punkt"); if (bonus) ton("sieg");
    ladenSag(zf(["Super! ", "Richtig! ", "Toll gemacht! ", "Klasse! ", "Genau! "]) + "Hier sind " + lohn + " Taler." + (bonus ? " Und 5 Bonus-Taler für 5 richtige hintereinander! 🎉" : ""));
    for (let i = 0; i < 4; i++) teil(W - 120 + Math.random() * 60, 50, "stern"); speichern(); balken(); shopListe(); setTimeout(neueAufgabe, 1100);
    try { if (window.GHKonto) GHKonto.score("pony-aufgaben", P.aufgaben, "max"); } catch(e){} }
  else { A.versuche++; serie = 0; b.classList.add("falsch"); b.disabled = true; ton("fehler"); ladenSag(zf(["Fast! Versuch es nochmal. 😊", "Hmm, nicht ganz. Lies noch einmal genau.", "Probier eine andere Antwort!"])); } }

/* ---------- Schleife ---------- */
let DPR = 1;
function hd(){ const r = cv.getBoundingClientRect(); const k = Math.min(3, Math.max(1, (r.width || W) * (window.devicePixelRatio || 1) / W)); if (Math.abs(k - DPR) > .05 || cv.width !== Math.round(W * k)){ DPR = k; cv.width = Math.round(W * k); cv.height = Math.round(H * k); grasMuster = null; } }
window.addEventListener("resize", () => setTimeout(hd, 60)); document.addEventListener("fullscreenchange", () => setTimeout(hd, 200));
function bild(t){ const dt = Math.min(.05, (t - (letzt || t)) / 1000); letzt = t; zeit += dt;
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingQuality = "high";
  if (modus === "stall") stall(dt); else if (modus === "stil") stilSzene(dt); else if (modus === "karte") karteZeichnen(dt); else if (modus === "laden") ladenSzene(dt); else ritt(dt);
  if (Math.floor(zeit * 2) !== Math.floor((zeit - dt) * 2)) balken();
  requestAnimationFrame(bild); }

/* ---------- Bedienung ---------- */
function pos(e){ const r = cv.getBoundingClientRect(); return {x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height}; }
let streichelT = 0;
cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); const p = pos(e); zeiger = p;
  if (modus === "ritt"){ if (R && (R.aus || R.fertig)){ rittStart(); } else springen(); return; }
  if (modus === "karte"){ if (M.bau){ M.ziehen = {x:p.x, y:p.y, cx:M.cx, cy:M.cy, bewegt:false}; } return; }
  if (modus === "laden"){ ladenSag(zf(["Willkommen in meinem Laden!", "Schau dir die schönen Sachen an! ✨", "Mit Aufgaben verdienst du Taler!", "Ich habe heute ganz besondere Sachen für dich."])); ton("zug"); return; }
  if (modus === "stil"){ if (p.x > 420){ teil(p.x, p.y, "herz", 2); ton("punkt"); P.glueck = clamp(P.glueck + 2); } else { teil(p.x, p.y, "glitzer", 3); ton("punkt"); } return; }
  if (buerste) return buersten(p);
  if (aufPony(p.x, p.y) && !aktion){ if (zeit - streichelT > .4){ streichelT = zeit; P.glueck = clamp(P.glueck + 4); teil(p.x, p.y, "herz", 2); ton("punkt"); speichern(); balken(); if (Math.random() < .3) say(["Hihi! 💖", P.name + " schmust mit dir.", "Wieher! 🐴", P.name + " freut sich!"][Math.floor(Math.random() * 4)]); } } });
cv.addEventListener("pointermove", e => { zeiger = pos(e); if (buerste && e.buttons) buersten(zeiger);
  if (modus === "karte" && M.ziehen && e.buttons){ const dx = zeiger.x - M.ziehen.x, dy = zeiger.y - M.ziehen.y; if (Math.hypot(dx, dy) > 8) M.ziehen.bewegt = true; if (M.ziehen.bewegt){ M.cx = Math.max(0, Math.min(MW - W, M.ziehen.cx - dx)); M.cy = Math.max(0, Math.min(MH - H, M.ziehen.cy - dy)); } } });
cv.addEventListener("pointerup", e => { if (modus === "karte" && M.ziehen){ if (!M.ziehen.bewegt) bauKlick(pos(e)); M.ziehen = null; } if (!buerste && e.pointerType !== "mouse") zeiger = null; });
cv.addEventListener("pointerleave", () => zeiger = null);
function buersten(p){ if (!aufPony(p.x, p.y)) return; const l = ponyLokal(p.x, p.y); let traf = false;
  P.dreck.forEach(d => { if (Math.hypot(d.x - l.x, d.y - l.y) < d.r + 34){ d.a -= .12; traf = true; } }); P.dreck = P.dreck.filter(d => d.a > 0);
  P.sauber = clamp(P.sauber + (traf ? 1.2 : .4)); P.glueck = clamp(P.glueck + .2); if (Math.random() < .25) teil(p.x, p.y, "glitzer");
  if (traf && Math.random() < .2) ton("zug");
  if (!P.dreck.length && P.sauber >= 99){ buerste = false; knoepfe(); say(P.name + " ist sauber und glänzt! ✨"); ton("sieg"); }
  balkenBald(); }
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (modus === "ritt" && (e.code === "Space" || e.key === "ArrowUp")){ e.preventDefault(); if (R && (R.aus || R.fertig)) rittStart(); else springen(); }
  if (modus === "karte"){ const k = e.key.toLowerCase(); if (k === " "){ e.preventDefault(); kartenSprung(); } else if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"].includes(k)){ e.preventDefault(); tasten.add(k); } } });
document.addEventListener("keyup", e => tasten.delete(e.key.toLowerCase())); window.addEventListener("blur", () => tasten.clear());
// Touch-Stick und Sprungknopf für die Karte
(function(){ const st = $("#py-stick"), kn = $("#py-knauf"); if (!st) return; let id = null, mi = null;
  st.addEventListener("pointerdown", e => { id = e.pointerId; st.setPointerCapture(id); const r = st.getBoundingClientRect(); mi = {x:r.left + r.width / 2, y:r.top + r.height / 2, r:r.width / 2}; mv(e); e.preventDefault(); });
  const mv = e => { if (e.pointerId !== id) return; let dx = e.clientX - mi.x, dy = e.clientY - mi.y; const d = Math.hypot(dx, dy), m = mi.r * .85; if (d > m){ dx *= m / d; dy *= m / d; } stick.x = dx / m; stick.y = dy / m; kn.style.transform = "translate(" + dx + "px," + dy + "px)"; };
  st.addEventListener("pointermove", mv); const los = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; kn.style.transform = ""; }; st.addEventListener("pointerup", los); st.addEventListener("pointercancel", los);
  $("#py-sprung").addEventListener("pointerdown", e => { e.preventDefault(); kartenSprung(); }); })();
const FUTTER = {karotte:{e:"🥕", h:18, g:4, n:"Karotte"}, apfel:{e:"🍎", h:14, g:6, n:"Apfel"}, heu:{e:"🌾", h:30, g:1, n:"Heu"}, leckerli:{e:"🍬", h:5, g:12, n:"Leckerli"}};
function fuettern(art){ if (aktion) return; const f = FUTTER[art]; if (P.hunger >= 98){ say(P.name + " ist satt und mag gerade nichts mehr. 😊"); return; }
  futter = f; aktion = "futter"; aT = 0; P.hunger = clamp(P.hunger + f.h); P.glueck = clamp(P.glueck + f.g); speichern(); say("Mmh, " + f.n + "! " + P.name + " mampft genüsslich."); }
function tun(was){ if (aktion) return;
  if (was === "trinken"){ if (P.durst >= 98) return say(P.name + " hat keinen Durst."); aktion = "trinken"; aT = 0; P.durst = 100; ton("punkt"); say("Schlürf, schlürf … 💧"); }
  if (was === "buerste"){ buerste = !buerste; say(buerste ? "Fahre mit der Bürste über das Fell – mit dem Finger oder gedrückter Maustaste." : ""); }
  if (was === "waschen"){ aktion = "waschen"; aT = 0; buerste = false; say("Waschen mit Schaum … 🫧"); }
  if (was === "schlafen"){ aktion = "schlafen"; aT = 0; say(P.name + " schläft … Psst! 💤"); }
  speichern(); knoepfe(); }
function modusSetzen(m){ modus = m; buerste = false; aktion = null; tasten.clear(); M.bau = false; if (m === "ritt"){ R = null; rittStart(); }
  else if (m === "karte"){ if (P.energie < 10){ say(P.name + " ist zu müde. Lass es erst im Stall schlafen 💤"); ton("fehler"); modus = "stall"; } else say("Reite frei herum! Steuern mit Pfeiltasten/WASD oder dem Stick, Shift = Galopp, Leertaste/⤒ = Springen. Sammle 🍎 ⭐ 💖 – und bau dir eigene Hindernisse!"); }
  else if (m === "laden"){ shopListe(); if (!A) neueAufgabe(); say("Löse Rechen- und Leseaufgaben und verdiene Taler 🪙 – dafür gibt es bei Hugo besondere Sachen!"); }
  else if (m === "stil"){ stilPanel(); say("Mach euch hübsch! Frisuren, Kleidung und Make-up – alles wird gespeichert. 💄"); } else say("");
  knoepfe(); }
function knoepfe(){ document.querySelectorAll("[data-modus]").forEach(b => { b.classList.toggle("an", b.dataset.modus === modus); b.classList.toggle("alt", b.dataset.modus !== modus); }); $("#pflege").hidden = modus !== "stall"; $("#rittleiste").hidden = modus !== "ritt"; $("#stilpanel").hidden = modus !== "stil"; $("#ladenpanel").hidden = modus !== "laden"; $("#kartenleiste").hidden = modus !== "karte"; $("#py-wrap").classList.toggle("py-ritt-karte", modus === "karte" && !M.bau);
  $("#b-bau").textContent = M.bau ? "🏇 Zurück zum Reiten" : "🔨 Hindernisse bauen"; $("#bauopts").hidden = !M.bau; document.querySelectorAll("[data-werkzeug]").forEach(b => { b.classList.toggle("alt", b.dataset.werkzeug !== M.werkzeug); }); const bb = $("#b-buerste"); if (bb) bb.classList.toggle("an", buerste); }
let bT; function balkenBald(){ clearTimeout(bT); bT = setTimeout(() => { speichern(); balken(); }, 300); }
function balken(){ [["hunger","🥕 Futter"],["durst","💧 Wasser"],["sauber","🪮 Sauber"],["glueck","💖 Glück"],["energie","⚡ Energie"]].forEach(([k, n]) => { const el = $("#bar-" + k); if (!el) return; const v = Math.round(P[k]); el.querySelector("i").style.width = v + "%"; el.querySelector("i").style.background = v < 30 ? "#FF6F61" : v < 60 ? "#FFC14D" : "#5CCB7A"; el.title = n + ": " + v + " %"; });
  $("#sterne").textContent = P.sterne; const tl = $("#taler"); if (tl) tl.textContent = P.taler || 0; }
// Anziehen
function schrank(){
  const f = $("#fellwahl"), m = $("#maehnewahl"), a = $("#accwahl"); f.innerHTML = m.innerHTML = a.innerHTML = "";
  FELL.forEach(([c, n]) => { const b = document.createElement("button"); b.type = "button"; b.className = "py-farbe" + (P.fell === c ? " an" : ""); b.style.background = c; b.title = n; b.setAttribute("aria-label", "Fell " + n); b.onclick = () => { P.fell = c; speichern(); schrank(); ton("zug"); }; f.append(b); });
  MAEHNE.forEach(([c, n]) => { const b = document.createElement("button"); b.type = "button"; b.className = "py-farbe" + (P.maehne === c ? " an" : ""); b.style.background = c === "regenbogen" ? "linear-gradient(90deg,#FF5E7E,#FFD54A,#4CD97B,#4FA8FF,#9B6BFF)" : c; b.title = n; b.setAttribute("aria-label", "Mähne " + n); b.onclick = () => { P.maehne = c; speichern(); schrank(); ton("zug"); }; m.append(b); });
  ACC.forEach(([k, n, preis]) => { const frei = P.frei.includes(k), b = document.createElement("button"); b.type = "button"; b.className = "gbtn " + (P.acc[k] ? "" : "alt"); b.textContent = frei ? n : n + " · ⭐ " + preis;
    b.onclick = () => { if (!frei){ if (P.sterne < preis){ ton("fehler"); return say("Dafür brauchst du " + preis + " Sterne. Reite aus, um Sterne zu sammeln! ⭐"); } P.sterne -= preis; P.frei.push(k); P.acc[k] = true; ton("sieg"); say(n + " freigeschaltet! 🎉"); }
      else { P.acc[k] = !P.acc[k]; ton("zug"); } speichern(); schrank(); balken(); }; a.append(b); });
  $("#ponyname").value = P.name;
}
$("#ponyname").addEventListener("input", () => { P.name = $("#ponyname").value.trim().slice(0, 16) || "Pony"; speichern(); });
document.querySelectorAll("[data-modus]").forEach(b => b.onclick = () => modusSetzen(b.dataset.modus));
document.querySelectorAll("[data-futter]").forEach(b => b.onclick = () => fuettern(b.dataset.futter));
document.querySelectorAll("[data-tun]").forEach(b => b.onclick = () => tun(b.dataset.tun));
$("#b-bau").onclick = () => { M.bau = !M.bau; if (M.bau){ tasten.clear(); stick.x = stick.y = 0; say("Bau-Modus: Ziehen = Karte verschieben, Tippen = Hindernis setzen. Danach mit Anlauf drüberspringen!"); } else say("Los geht's – reite zu deinen Hindernissen und spring drüber! 🏇"); knoepfe(); };
$("#bautyp").onchange = () => { M.typ = $("#bautyp").value; M.werkzeug = "setzen"; knoepfe(); };
document.querySelectorAll("[data-werkzeug]").forEach(b => b.onclick = () => { M.werkzeug = b.dataset.werkzeug; knoepfe(); });
$("#b-allesweg").onclick = () => { if (NZ()) return say("Online kannst du Hindernisse nur einzeln abbauen."); const b = $("#b-allesweg"); if (b.dataset.s !== "1"){ b.dataset.s = "1"; b.textContent = "Wirklich alle abbauen?"; setTimeout(() => { b.dataset.s = ""; b.textContent = "🗑️ Alle abbauen"; }, 3000); return; } P.hind = []; speichern(); b.dataset.s = ""; b.textContent = "🗑️ Alle abbauen"; say("Alle Hindernisse abgebaut."); };
$("#a-neu").onclick = () => { serie = 0; neueAufgabe(); }; $("#a-stufe").onchange = neueAufgabe; $("#a-art").onchange = neueAufgabe;
$("#stufe").onchange = () => { if (modus === "ritt"){ R = null; rittStart(); } };
$("#neu").onclick = () => { if (modus !== "ritt") modusSetzen("ritt"); else { R = null; rittStart(); } };
$("#neupony").onclick = () => { if ($("#neupony").dataset.sicher !== "1"){ $("#neupony").dataset.sicher = "1"; $("#neupony").textContent = "Wirklich neu anfangen?"; setTimeout(() => { $("#neupony").dataset.sicher = ""; $("#neupony").textContent = "Neues Pony"; }, 3000); return; } P = JSON.parse(JSON.stringify(START)); P.ts = Date.now(); speichern(); schrank(); balken(); say("Willkommen auf dem Hof, " + P.name + "! 🐴"); $("#neupony").dataset.sicher = ""; $("#neupony").textContent = "Neues Pony"; };

/* ---------- Online zusammen ausreiten ---------- */
const andere = new Map(); let netzHind = null, netzInit = false, meinEmoji = null, posT = 0;
function HL(){ return netzHind || P.hind; }
const NZ = () => window.GHNetz && GHNetz.aktiv;
const aussehen = () => ({fell:P.fell, maehne:P.maehne, stil:P.stil, reiterin:P.reiterin, acc:P.acc, name:P.name});
function netzH(art, h){ if (NZ()) GHNetz.senden("h", {a:art, x:h.x, y:h.y, typ:h.typ}); }
setInterval(() => { if (!NZ()) return; const im = modus === "karte"; GHNetz.senden("p", im ? [Math.round(M.x), Math.round(M.y), Math.round(M.z), M.dir, Math.round(M.v)] : 0); }, 110);
setInterval(() => { if (NZ()) GHNetz.senden("look", aussehen()); }, 5000);
window.GHNetzSpiel = {art:"welt", max:6,
  verbinden(n){
    if (!netzInit){ netzInit = true;
      n.nachricht("p", (d, v) => { const a = reiter(v); if (!d){ a.p = false; return; } if (!a.p){ a.x = d[0]; a.y = d[1]; } a.p = true; a.zx = d[0]; a.zy = d[1]; a.z = d[2]; a.dir = d[3]; a.v = d[4]; });
      n.nachricht("look", (d, v) => { reiter(v).look = d; });
      n.nachricht("hind", d => { if (!n.host) netzHind = d; });
      n.nachricht("h", d => { const L = HL(); if (d.a === "+"){ if (L.length < 40) L.push({x:d.x, y:d.y, typ:d.typ}); } else { const i = L.findIndex(h => h.x === d.x && h.y === d.y); if (i >= 0) L.splice(i, 1); } if (n.host) speichern(); });
      n.an("beitritt", s => { n.senden("look", aussehen(), {an:n.host ? s.id : undefined}); if (n.host) n.senden("hind", P.hind, {an:s.id}); });
      n.an("abgang", id => andere.delete(id));
      n.an("emoji", (id, e) => { if (id === n.ich) meinEmoji = {e, bis:zeit + 3}; else { const a = reiter(id); a.emoji = e; a.emojiBis = zeit + 3; } }); }
    n.senden("look", aussehen());
    if (!n.host) netzHind = []; 
    modusSetzen("karte"); say(n.host ? "🌐 Deine Koppel ist offen (Code " + n.code + ") – deine Freundinnen und Freunde reiten gleich mit dir!" : "🌐 Verbunden! Ihr reitet jetzt zusammen auf der Karte. Hindernisse baut ihr gemeinsam.");
  },
  trennen(){ andere.clear(); netzHind = null; say("Du reitest wieder allein."); } };
function reiter(id){ let a = andere.get(id); if (!a){ const w = GHNetz.wer(id); a = {x:0, y:0, zx:0, zy:0, z:0, dir:1, v:0, p:false, look:null, name:w.name, farbe:w.farbe}; andere.set(id, a); } return a; }
setInterval(() => andere.forEach(a => { a.x += (a.zx - a.x) * .35; a.y += (a.zy - a.y) * .35; }), 30);
if (location.hash === "#test"){ window.__pony = () => R; window.__karte = () => M; window.__andere = andere; }
hd(); schrank(); stilPanel(); balken(); knoepfe(); speichern(); if (window.GHKonto && GHKonto.vorSichern) GHKonto.vorSichern(speichern);
say(wunsch() ? P.name + " wartet schon auf dich! " + wunsch() : "Hallo! " + P.name + " freut sich, dich zu sehen. Streichle es mal! 💖");
requestAnimationFrame(bild);
})();
