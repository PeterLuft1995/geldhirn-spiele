/* Geld-Flipper – Kugel, zwei Flipper, Bumper und Bonus-Ziele (Canvas-Physik) */
(function(){
"use strict";
const $ = s => document.querySelector(s), cv = $("#flipper"), ctx = cv.getContext("2d");
const W = 400, H = 680, R = 10; let G = 900;
// Wände als Liniensegmente
const WALLS = [
  [20,660,20,120],[20,120,80,40],[80,40,300,40],[300,40,370,100],[370,100,370,660], // Außen (rechts = Abschussrinne-Außenwand)
  [340,660,340,170],                       // Trennwand zur Abschussrinne
  [20,520,110,590],[110,590,120,600],      // linke Führung zum Flipper
  [340,520,250,590],[250,590,240,600],     // rechte Führung
  [60,440,60,500],[60,500,110,540],        // linker Slingshot-Rahmen
  [300,440,300,500],[300,500,250,540]
];
const SLING = [[60,440,110,540,1],[300,440,250,540,-1]]; // aktive Kanten
const BUMP = [{x:130,y:170,r:24,p:100,e:"💰"},{x:230,y:170,r:24,p:100,e:"💎"},{x:180,y:250,r:24,p:150,e:"🐷"}];
const ZIELE = [{x:70,y:300,w:14,h:40,on:false},{x:70,y:350,w:14,h:40,on:false},{x:290,y:300,w:14,h:40,on:false},{x:290,y:350,w:14,h:40,on:false}];
const FL = [{px:120,py:600,len:58,dir:1,a:.45,rest:.45,up:-.5,on:false,av:0},{px:240,py:600,len:58,dir:-1,a:.45,rest:.45,up:-.5,on:false,av:0}];
let ball, score, balls, plunger, laeuft, raf, last, mult, flash = [], best;
try { best = +localStorage.getItem("gh-flipper") || 0; } catch(e){ best = 0; }
function tip(f){ const ang = f.dir === 1 ? f.a : Math.PI - f.a; return [f.px + Math.cos(ang) * f.len, f.py + Math.sin(ang) * f.len]; }
function neuerBall(){ ball = {x:355, y:620, vx:0, vy:0, inLane:true}; plunger = 0; }
function neu(){ const x = (document.querySelector("#stufe") || {}).value === "extrem"; G = x ? 1450 : 900; score = 0; balls = x ? 1 : 3; mult = 1; ZIELE.forEach(z => z.on = false); neuerBall(); laeuft = true; $("#status").textContent = "Abschuss: Leertaste/↓ halten oder unten rechts gedrückt halten. Flipper: ← → oder linke/rechte Bildschirmhälfte."; }
function segHit(x1, y1, x2, y2, rest, boost){
  const dx = x2 - x1, dy = y2 - y1, L2 = dx*dx + dy*dy; let t = ((ball.x - x1)*dx + (ball.y - y1)*dy) / L2; t = Math.max(0, Math.min(1, t));
  const cx = x1 + t*dx, cy = y1 + t*dy, ex = ball.x - cx, ey = ball.y - cy, d = Math.hypot(ex, ey);
  if (d < R && d > 0){ const nx = ex/d, ny = ey/d; ball.x = cx + nx*R; ball.y = cy + ny*R; const vn = ball.vx*nx + ball.vy*ny;
    if (vn < 0){ ball.vx -= (1 + rest)*vn*nx; ball.vy -= (1 + rest)*vn*ny; if (boost){ ball.vx += nx*boost; ball.vy += ny*boost; } return {nx, ny}; } return {nx, ny, still:true}; }
  return false;
}
function physik(dt){
  ball.vy += G*dt; ball.x += ball.vx*dt; ball.y += ball.vy*dt;
  if (ball.inLane){ if (ball.y > 620){ ball.y = 620; ball.vy = 0; ball.vx = 0; } if (ball.y < 150) ball.inLane = false; }
  for (const w of WALLS) if (!(ball.inLane && w[0] === 340) && !(!ball.inLane && w[0] === 340 && ball.y < 170)) segHit(...w, .45, 0);
  if (!ball.inLane && ball.x > 340 - R && ball.y > 170){ ball.x = 340 - R; ball.vx = -Math.abs(ball.vx) * .5; }
  for (const s of SLING){ const h = segHit(s[0], s[1], s[2], s[3], .6, 260); if (h && !h.still) punkte(10); }
  for (const b of BUMP){ const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy); if (d < R + b.r){ const nx = dx/d, ny = dy/d; ball.x = b.x + nx*(R + b.r); ball.y = b.y + ny*(R + b.r); const vn = ball.vx*nx + ball.vy*ny; ball.vx -= 2*vn*nx; ball.vy -= 2*vn*ny; ball.vx += nx*220; ball.vy += ny*220; punkte(b.p); flash.push({x:b.x, y:b.y, t:.25, txt:"+" + b.p*mult}); } }
  for (const z of ZIELE){ if (ball.x + R > z.x && ball.x - R < z.x + z.w && ball.y + R > z.y && ball.y - R < z.y + z.h){ ball.vx = -ball.vx * .8; ball.x += ball.vx > 0 ? 6 : -6; if (!z.on){ z.on = true; punkte(250); if (ZIELE.every(q => q.on)){ mult = Math.min(5, mult + 1); ZIELE.forEach(q => q.on = false); flash.push({x:180, y:380, t:1.2, txt:"Multiplikator x" + mult + "!"}); } } } }
  for (const f of FL){
    const ziel = f.on ? f.up : f.rest, alt = f.a; const sp = 18; f.a += Math.sign(ziel - f.a) * Math.min(Math.abs(ziel - f.a), sp*dt); f.av = (f.a - alt) / dt;
    const [tx, ty] = tip(f);
    const h = segHit(f.px, f.py, tx, ty, .3, 0);
    if (h && f.av < -1){ const along = Math.min(1, Math.hypot(ball.x - f.px, ball.y - f.py) / f.len); const kick = 150 + (-f.av) * f.len * along * .55; ball.vx += h.nx * kick; ball.vy += h.ny * kick; }
  }
  const v = Math.hypot(ball.vx, ball.vy); if (v > 1400){ ball.vx *= 1400/v; ball.vy *= 1400/v; }
  if (ball.y > H + 20){ balls--; if (balls <= 0){ laeuft = false; if (score > best){ best = score; try { localStorage.setItem("gh-flipper", best); } catch(e){} } if (window.GHKonto) GHKonto.score(G > 900 ? "flipper-extrem" : "flipper", score, "max"); $("#status").textContent = "Spiel vorbei: " + score.toLocaleString("de-DE") + " Punkte. Nochmal?"; } else { mult = 1; neuerBall(); $("#status").textContent = "Kugel weg! Noch " + balls + "."; } }
}
function punkte(p){ score += p * mult; if (window.GHTon) GHTon("punkt"); }
function loop(t){
  const dt = Math.min(.033, last ? (t - last)/1000 : 0); last = t;
  if (laeuft){ if (ball.inLane && plungeHalt) plunger = Math.min(1, plunger + dt*1.2); for (let i = 0; i < 6; i++) physik(dt/6); }
  flash.forEach(f => f.t -= dt); flash = flash.filter(f => f.t > 0);
  draw(); raf = requestAnimationFrame(loop);
}
function draw(){
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0B3D91"); g.addColorStop(1, "#062a66"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .08; ctx.fillStyle = "#FFD54A"; ctx.font = "bold 90px sans-serif"; ctx.textAlign = "center"; ctx.fillText("€", 180, 470); ctx.globalAlpha = 1;
  ctx.strokeStyle = "#93C5FD"; ctx.lineWidth = 5; ctx.lineCap = "round"; WALLS.forEach(w => { ctx.beginPath(); ctx.moveTo(w[0], w[1]); ctx.lineTo(w[2], w[3]); ctx.stroke(); });
  ctx.strokeStyle = "#F5B301"; ctx.lineWidth = 7; SLING.forEach(s => { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); });
  ctx.textBaseline = "middle";
  BUMP.forEach(b => { ctx.fillStyle = "#FFD54A"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.strokeStyle = "#B45309"; ctx.lineWidth = 3; ctx.stroke(); if (window.GHThema && GHThema.aktiv()){ const i = BUMP.indexOf(b); ctx.fillStyle = "#0B1F45"; ctx.font = "bold 13px Arial"; ctx.fillText(GHThema.kurz(i), b.x, b.y + 1); } else { ctx.font = "24px sans-serif"; ctx.fillText(b.e, b.x, b.y + 1); } });
  ZIELE.forEach(z => { ctx.fillStyle = z.on ? "#22C55E" : "#F87171"; ctx.fillRect(z.x, z.y, z.w, z.h); });
  FL.forEach(f => { const [tx, ty] = tip(f); ctx.strokeStyle = "#FFD54A"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(f.px, f.py); ctx.lineTo(tx, ty); ctx.stroke(); ctx.fillStyle = "#B45309"; ctx.beginPath(); ctx.arc(f.px, f.py, 6, 0, 7); ctx.fill(); });
  ctx.fillStyle = "#64748B"; ctx.fillRect(345, 632 + plunger*30, 20, 40);
  if (ball){ const bg = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 2, ball.x, ball.y, R); bg.addColorStop(0, "#fff"); bg.addColorStop(1, "#94A3B8"); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#fff"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "left"; ctx.fillText(score.toLocaleString("de-DE"), 30, 20); ctx.textAlign = "right"; ctx.fillText("🔵".repeat(Math.max(0, balls)) + (mult > 1 ? "  x" + mult : ""), 365, 20); ctx.textAlign = "center";
  flash.forEach(f => { ctx.fillStyle = "#FFD54A"; ctx.font = "bold 16px sans-serif"; ctx.fillText(f.txt, f.x, f.y - 30 + f.t*20); });
  $("#bestwert").textContent = best.toLocaleString("de-DE");
}
let plungeHalt = false;
function abschuss(){ if (ball && ball.inLane && plunger > .05){ ball.vy = -(900 + plunger*900); plunger = 0; } }
const setF = (i, v) => { FL[i].on = v; };
document.addEventListener("keydown", e => { if (e.repeat) return; if (e.key === "ArrowLeft" || e.key === "y"){ setF(0, true); e.preventDefault(); } if (e.key === "ArrowRight" || e.key === "m"){ setF(1, true); e.preventDefault(); } if (e.key === " " || e.key === "ArrowDown"){ plungeHalt = true; e.preventDefault(); } });
document.addEventListener("keyup", e => { if (e.key === "ArrowLeft" || e.key === "y") setF(0, false); if (e.key === "ArrowRight" || e.key === "m") setF(1, false); if (e.key === " " || e.key === "ArrowDown"){ plungeHalt = false; abschuss(); } });
function touchPos(t){ const r = cv.getBoundingClientRect(); return [(t.clientX - r.left) / r.width * W, (t.clientY - r.top) / r.height * H]; }
function touches(e){ e.preventDefault(); let l = false, r = false, p = false; for (const t of e.touches){ const [x, y] = touchPos(t); if (x > 330 && y > 560 && ball && ball.inLane) p = true; else if (x < W/2) l = true; else r = true; } setF(0, l); setF(1, r); if (plungeHalt && !p) abschuss(); plungeHalt = p; }
["touchstart","touchmove","touchend","touchcancel"].forEach(ev => cv.addEventListener(ev, touches, {passive:false}));
cv.addEventListener("mousedown", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; if (x > 330 && y > 560) plungeHalt = true; else setF(x < W/2 ? 0 : 1, true); });
cv.addEventListener("mouseup", () => { setF(0, false); setF(1, false); if (plungeHalt){ plungeHalt = false; abschuss(); } });
$("#neu").onclick = neu;
neuerBall(); score = 0; balls = 3; mult = 1; laeuft = false; raf = requestAnimationFrame(loop); $("#status").textContent = "Tippe auf „Neues Spiel“.";
})();
