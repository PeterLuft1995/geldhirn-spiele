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
const START = {name:"Sternchen", fell:"#FFFFFF", maehne:"#FF7EB6", acc:{schleife:true}, frei:["schleife","sattel"], hunger:70, durst:70, sauber:80, glueck:75, energie:90, sterne:10, dreck:[], ts:Date.now(), ritte:0};
let P; try { P = Object.assign({}, START, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch(e){ P = Object.assign({}, START); }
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
  for (let i = 0; i < 5; i++){ g.strokeStyle = maehnenFarbe(i); g.lineWidth = 16 - i * 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(-100, -165); g.bezierCurveTo(-150 - i * 4, -150 + sw * 40, -150 + Math.sin(t * 3 + i) * 10, -90 + i * 6, -130 - sw * 40 + i * 6, -40 + i * 8); g.stroke(); }
  // Beine
  const bein = (bx, ph, hinten) => { const a = lauf ? Math.sin(t * 12 + ph) * 0.5 : 0; g.save(); g.translate(bx, -115); g.rotate(a); g.fillStyle = hinten ? rand : fell; g.strokeStyle = rand; g.lineWidth = 3;
    g.beginPath(); g.roundRect(-13, 0, 26, 108, 12); g.fill(); g.stroke(); g.fillStyle = "#6B4A3A"; g.beginPath(); g.roundRect(-15, 96, 30, 18, 6); g.fill(); g.restore(); };
  bein(-70, 0, true); bein(55, 1.6, true); bein(-45, 3.1, false); bein(80, 4.7, false);
  // Körper
  g.fillStyle = fell; g.strokeStyle = rand; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -150 + atem, 112, 62, 0, 0, 7); g.fill(); g.stroke();
  // Decke / Sattel
  if (P.acc.decke){ g.fillStyle = "#7C5CFF"; g.beginPath(); g.roundRect(-75, -205 + atem, 120, 85, 18); g.fill(); g.strokeStyle = "#FFD54A"; g.lineWidth = 6; g.setLineDash([2, 10]); g.stroke(); g.setLineDash([]); }
  if (P.acc.sattel){ g.fillStyle = "#B5462F"; g.beginPath(); g.ellipse(-10, -205 + atem, 48, 18, 0, 0, 7); g.fill(); g.fillStyle = "#8E3322"; g.beginPath(); g.roundRect(-14, -200 + atem, 10, 60, 4); g.fill(); g.fillStyle = "#C9C9C9"; g.beginPath(); g.roundRect(-18, -142 + atem, 18, 8, 3); g.fill(); }
  // Dreck
  (o.dreck || []).forEach(d => { g.globalAlpha = d.a * .85; g.fillStyle = "#7A5530"; g.beginPath(); g.arc(d.x, d.y + atem, d.r, 0, 7); g.arc(d.x + d.r * .7, d.y + atem + 4, d.r * .6, 0, 7); g.fill(); g.globalAlpha = 1; });
  // Flügel
  if (P.acc.fluegel){ g.save(); g.translate(-10, -195 + atem); g.rotate(-0.5 + Math.sin(t * 4) * 0.15 - lauf * 0.3); for (let i = 0; i < 4; i++){ g.fillStyle = ["#FFFFFF","#FFE3F1","#E6DAFF","#D6F1FF"][i]; g.strokeStyle = "#E8C6FF"; g.lineWidth = 2; g.beginPath(); g.ellipse(-20 - i * 18, -30 - i * 6, 46 - i * 6, 16, -0.6 - i * 0.15, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  // Hals
  g.save(); g.translate(0, kopfY * .5); g.fillStyle = fell; g.strokeStyle = rand; g.lineWidth = 4; g.beginPath(); g.moveTo(55, -190); g.quadraticCurveTo(80, -260, 120, -280); g.lineTo(150, -250); g.quadraticCurveTo(125, -200, 105, -140); g.closePath(); g.fill(); g.stroke();
  // Blumenkranz
  if (P.acc.blumen) for (let i = 0; i < 7; i++){ const fx = 70 + i * 7, fy = -170 - i * 11; g.fillStyle = ["#FF7EB6","#FFD54A","#FFFFFF","#9B6BFF"][i % 4]; for (let k = 0; k < 5; k++){ g.beginPath(); g.arc(fx + Math.cos(k * 1.26) * 6, fy + Math.sin(k * 1.26) * 6, 5, 0, 7); g.fill(); } g.fillStyle = "#FFB000"; g.beginPath(); g.arc(fx, fy, 3.5, 0, 7); g.fill(); }
  g.restore();
  // Kopf
  g.save(); g.translate(0, kopfY);
  g.fillStyle = fell; g.strokeStyle = rand; g.lineWidth = 4; g.beginPath(); g.ellipse(150, -275, 52, 40, -0.35, 0, 7); g.fill(); g.stroke();
  g.fillStyle = dunkler(fell, .92); g.beginPath(); g.ellipse(190, -250, 32, 26, -0.2, 0, 7); g.fill(); g.stroke();
  // Ohr
  g.fillStyle = fell; g.beginPath(); g.moveTo(118, -300); g.lineTo(122, -348); g.lineTo(145, -308); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FFB3CF"; g.beginPath(); g.moveTo(124, -306); g.lineTo(126, -336); g.lineTo(139, -310); g.fill();
  // Horn
  if (P.acc.horn){ const gr = g.createLinearGradient(150, -320, 165, -380); gr.addColorStop(0, "#FFD54A"); gr.addColorStop(1, "#FFF6C2"); g.fillStyle = gr; g.beginPath(); g.moveTo(145, -312); g.lineTo(170, -385); g.lineTo(165, -308); g.closePath(); g.fill(); g.strokeStyle = "#E0A800"; g.lineWidth = 2; g.stroke(); }
  // Mähne
  for (let i = 0; i < 9; i++){ g.fillStyle = maehnenFarbe(i); g.beginPath(); g.ellipse(112 - i * 7 + Math.sin(t * 2 + i) * 2 * (1 + lauf), -305 + i * 17, 20, 14, -0.9, 0, 7); g.fill(); }
  g.fillStyle = maehnenFarbe(2); g.beginPath(); g.ellipse(150, -310, 22, 12, 0.5, 0, 7); g.fill(); g.fillStyle = maehnenFarbe(4); g.beginPath(); g.ellipse(165, -302, 14, 9, 0.9, 0, 7); g.fill();
  // Krone
  if (P.acc.krone){ g.fillStyle = "#FFC928"; g.strokeStyle = "#D69E00"; g.lineWidth = 2; g.beginPath(); g.moveTo(122, -318); g.lineTo(122, -345); g.lineTo(134, -330); g.lineTo(145, -352); g.lineTo(156, -330); g.lineTo(168, -345); g.lineTo(168, -318); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FF5E9C"; g.beginPath(); g.arc(145, -330, 4, 0, 7); g.fill(); }
  // Schleife
  if (P.acc.schleife){ g.fillStyle = "#FF4FA0"; g.beginPath(); g.moveTo(105, -318); g.lineTo(85, -330); g.lineTo(88, -305); g.closePath(); g.fill(); g.beginPath(); g.moveTo(105, -318); g.lineTo(122, -335); g.lineTo(124, -308); g.closePath(); g.fill(); g.beginPath(); g.arc(105, -318, 6, 0, 7); g.fill(); }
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
  if (!(R.stolper > 0 && Math.floor(zeit * 12) % 2)) pony(RX, BODEN + R.y, RS, {t:zeit, lauf:R.aus || R.fertig ? 0 : 1, stimmung:.9});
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

/* ---------- Schleife ---------- */
function bild(t){ const dt = Math.min(.05, (t - (letzt || t)) / 1000); letzt = t; zeit += dt;
  if (modus === "stall") stall(dt); else ritt(dt);
  if (Math.floor(zeit * 2) !== Math.floor((zeit - dt) * 2)) balken();
  requestAnimationFrame(bild); }

/* ---------- Bedienung ---------- */
function pos(e){ const r = cv.getBoundingClientRect(); return {x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height}; }
let streichelT = 0;
cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); const p = pos(e); zeiger = p;
  if (modus === "ritt"){ if (R && (R.aus || R.fertig)){ rittStart(); } else springen(); return; }
  if (buerste) return buersten(p);
  if (aufPony(p.x, p.y) && !aktion){ if (zeit - streichelT > .4){ streichelT = zeit; P.glueck = clamp(P.glueck + 4); teil(p.x, p.y, "herz", 2); ton("punkt"); speichern(); balken(); if (Math.random() < .3) say(["Hihi! 💖", P.name + " schmust mit dir.", "Wieher! 🐴", P.name + " freut sich!"][Math.floor(Math.random() * 4)]); } } });
cv.addEventListener("pointermove", e => { zeiger = pos(e); if (buerste && e.buttons) buersten(zeiger); });
cv.addEventListener("pointerup", () => { if (!buerste) zeiger = null; });
cv.addEventListener("pointerleave", () => zeiger = null);
function buersten(p){ if (!aufPony(p.x, p.y)) return; const l = ponyLokal(p.x, p.y); let traf = false;
  P.dreck.forEach(d => { if (Math.hypot(d.x - l.x, d.y - l.y) < d.r + 34){ d.a -= .12; traf = true; } }); P.dreck = P.dreck.filter(d => d.a > 0);
  P.sauber = clamp(P.sauber + (traf ? 1.2 : .4)); P.glueck = clamp(P.glueck + .2); if (Math.random() < .25) teil(p.x, p.y, "glitzer");
  if (traf && Math.random() < .2) ton("zug");
  if (!P.dreck.length && P.sauber >= 99){ buerste = false; knoepfe(); say(P.name + " ist sauber und glänzt! ✨"); ton("sieg"); }
  balkenBald(); }
document.addEventListener("keydown", e => { if (modus === "ritt" && (e.code === "Space" || e.key === "ArrowUp")){ e.preventDefault(); if (R && (R.aus || R.fertig)) rittStart(); else springen(); } });
const FUTTER = {karotte:{e:"🥕", h:18, g:4, n:"Karotte"}, apfel:{e:"🍎", h:14, g:6, n:"Apfel"}, heu:{e:"🌾", h:30, g:1, n:"Heu"}, leckerli:{e:"🍬", h:5, g:12, n:"Leckerli"}};
function fuettern(art){ if (aktion) return; const f = FUTTER[art]; if (P.hunger >= 98){ say(P.name + " ist satt und mag gerade nichts mehr. 😊"); return; }
  futter = f; aktion = "futter"; aT = 0; P.hunger = clamp(P.hunger + f.h); P.glueck = clamp(P.glueck + f.g); speichern(); say("Mmh, " + f.n + "! " + P.name + " mampft genüsslich."); }
function tun(was){ if (aktion) return;
  if (was === "trinken"){ if (P.durst >= 98) return say(P.name + " hat keinen Durst."); aktion = "trinken"; aT = 0; P.durst = 100; ton("punkt"); say("Schlürf, schlürf … 💧"); }
  if (was === "buerste"){ buerste = !buerste; say(buerste ? "Fahre mit der Bürste über das Fell – mit dem Finger oder gedrückter Maustaste." : ""); }
  if (was === "waschen"){ aktion = "waschen"; aT = 0; buerste = false; say("Waschen mit Schaum … 🫧"); }
  if (was === "schlafen"){ aktion = "schlafen"; aT = 0; say(P.name + " schläft … Psst! 💤"); }
  speichern(); knoepfe(); }
function modusSetzen(m){ modus = m; buerste = false; aktion = null; if (m === "ritt"){ R = null; rittStart(); } else say(""); knoepfe(); }
function knoepfe(){ document.querySelectorAll("[data-modus]").forEach(b => b.classList.toggle("an", b.dataset.modus === modus)); $("#pflege").hidden = modus !== "stall"; $("#rittleiste").hidden = modus !== "ritt"; const bb = $("#b-buerste"); if (bb) bb.classList.toggle("an", buerste); }
let bT; function balkenBald(){ clearTimeout(bT); bT = setTimeout(() => { speichern(); balken(); }, 300); }
function balken(){ [["hunger","🥕 Futter"],["durst","💧 Wasser"],["sauber","🪮 Sauber"],["glueck","💖 Glück"],["energie","⚡ Energie"]].forEach(([k, n]) => { const el = $("#bar-" + k); if (!el) return; const v = Math.round(P[k]); el.querySelector("i").style.width = v + "%"; el.querySelector("i").style.background = v < 30 ? "#FF6F61" : v < 60 ? "#FFC14D" : "#5CCB7A"; el.title = n + ": " + v + " %"; });
  $("#sterne").textContent = P.sterne; }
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
$("#stufe").onchange = () => { if (modus === "ritt"){ R = null; rittStart(); } };
$("#neu").onclick = () => { if (modus !== "ritt") modusSetzen("ritt"); else { R = null; rittStart(); } };
$("#neupony").onclick = () => { if ($("#neupony").dataset.sicher !== "1"){ $("#neupony").dataset.sicher = "1"; $("#neupony").textContent = "Wirklich neu anfangen?"; setTimeout(() => { $("#neupony").dataset.sicher = ""; $("#neupony").textContent = "Neues Pony"; }, 3000); return; } P = JSON.parse(JSON.stringify(START)); P.ts = Date.now(); speichern(); schrank(); balken(); say("Willkommen auf dem Hof, " + P.name + "! 🐴"); $("#neupony").dataset.sicher = ""; $("#neupony").textContent = "Neues Pony"; };
if (location.hash === "#test") window.__pony = () => R;
schrank(); balken(); knoepfe(); speichern();
say(wunsch() ? P.name + " wartet schon auf dich! " + wunsch() : "Hallo! " + P.name + " freut sich, dich zu sehen. Streichle es mal! 💖");
requestAnimationFrame(bild);
})();
