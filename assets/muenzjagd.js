/* Münzjagd – Labyrinth: alle Münzen einsammeln, den Pleitegeiern ausweichen, mit dem Sparschwein den Spieß umdrehen */
(function(){
"use strict";
const $ = s => document.querySelector(s), cv = $("#jagd"), ctx = cv.getContext("2d");
const MAP = [
"###################",
"#........#........#",
"#S##.###.#.###.##S#",
"#.................#",
"#.##.#.#####.#.##.#",
"#....#...#...#....#",
"####.### # ###.####",
"   #.#   G   #.#   ",
"####.# ##-## #.####",
"    .  #GGG#  .    ",
"####.# ##### #.####",
"   #.#       #.#   ",
"####.# ##### #.####",
"#........#........#",
"#.##.###.#.###.##.#",
"#S.#.....P.....#.S#",
"##.#.#.#####.#.#.##",
"#....#...#...#....#",
"#.######.#.######.#",
"#.................#",
"###################"];
const H = MAP.length, W = MAP[0].length;
let wall, dots, pl, ghosts, score, lives, power, over, raf, last, lvl, best, X = false;
try { best = +localStorage.getItem("gh-muenzjagd") || 0; } catch(e){ best = 0; }
const isWall = (x, y) => { if (x < 0 || x >= W) return false; return wall[y] && wall[y][x]; };
function reset(full){
  wall = MAP.map(r => [...r].map(ch => ch === "#" || ch === "-"));
  if (full){ dots = new Map(); MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === ".") dots.set(x + "," + y, 1); if (ch === "S") dots.set(x + "," + y, 2); })); }
  MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "P") pl = {x, y, fx:x, fy:y, dx:0, dy:0, nx:0, ny:0}; }));
  const gs = []; MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "G") gs.push({x, y}); }));
  ghosts = gs.map((g, i) => ({x:g.x, y:g.y, fx:g.x, fy:g.y, dx:0, dy:-1, home:{x:g.x, y:g.y}, wait: i * 2.5, scared:0, eaten:false}));
  power = 0;
}
function neu(){ X = $("#stufe").value === "extrem"; lvl = 1; score = 0; lives = X ? 1 : 3; over = false; reset(true); cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(loop); $("#status").textContent = "Wischen oder Pfeiltasten. Sammle alle 🪙 – 🐷 macht die Pleitegeier für kurze Zeit harmlos!"; }
function canGo(x, y, dx, dy, ghost){ const nx = (x + dx + W) % W, ny = y + dy; if (!ghost && MAP[ny] && MAP[ny][nx] === "-") return false; return !(wall[ny] && wall[ny][nx]) || (ghost && MAP[ny][nx] === "-"); }
function stepEnt(e, speed, dt, choose){
  // bewegt sich kachelweise: fx/fy = Position, x/y = Zielkachel
  const dist = speed * dt; const tx = e.x, ty = e.y; const ddx = tx - e.fx, ddy = ty - e.fy; const d = Math.hypot(ddx, ddy);
  if (d <= dist){ e.fx = tx; e.fy = ty; const n = choose(e); if (n){ e.dx = n[0]; e.dy = n[1]; e.x = (e.x + n[0] + W) % W; e.y += n[1]; if (Math.abs(e.x - e.fx) > 1){ e.fx = e.x - n[0]; } } }
  else { e.fx += ddx / d * dist; e.fy += ddy / d * dist; }
}
function choosePl(e){
  if ((pl.nx || pl.ny) && canGo(e.x, e.y, pl.nx, pl.ny)){ pl.dx = pl.nx; pl.dy = pl.ny; }
  if ((pl.dx || pl.dy) && canGo(e.x, e.y, pl.dx, pl.dy)) return [pl.dx, pl.dy];
  return null;
}
function chooseGhost(i){ return e => {
  const opts = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => canGo(e.x, e.y, dx, dy, true) && !(dx === -e.dx && dy === -e.dy));
  const all = opts.length ? opts : [[-e.dx, -e.dy]];
  let tx = pl.x, ty = pl.y; if (i === 1){ tx += pl.dx * 4; ty += pl.dy * 4; } if (i === 2 && Math.hypot(e.x - pl.x, e.y - pl.y) < 6){ tx = 0; ty = H; }
  if (e.eaten){ tx = e.home.x; ty = e.home.y; }
  const flee = e.scared > 0 && !e.eaten;
  if (!e.eaten && Math.random() < (flee ? .4 : X ? 0 : .18 - lvl * .02)) return all[Math.floor(Math.random() * all.length)];
  all.sort((a, b) => { const da = Math.hypot(e.x + a[0] - tx, e.y + a[1] - ty), db = Math.hypot(e.x + b[0] - tx, e.y + b[1] - ty); return flee ? db - da : da - db; });
  return all[0];
}; }
function loop(t){
  const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t;
  if (!over){
    stepEnt(pl, 6, dt, choosePl);
    const k = pl.x + "," + pl.y; if (dots.has(k) && Math.hypot(pl.fx - pl.x, pl.fy - pl.y) < .5){ const v = dots.get(k); dots.delete(k); score += v === 2 ? 50 : 10; if (v === 2){ power = X ? 3.5 : 7; ghosts.forEach(g => { if (!g.eaten) g.scared = 7; }); } }
    if (!dots.size){ lvl++; score += 500; reset(true); $("#status").textContent = "Level " + lvl + " – die Pleitegeier werden schneller!"; }
    power = Math.max(0, power - dt);
    ghosts.forEach((g, i) => {
      if (g.wait > 0){ g.wait -= dt; return; }
      g.scared = Math.max(0, g.scared - dt);
      stepEnt(g, g.eaten ? 10 : g.scared ? 3.5 : (4.6 + lvl * .4) * (X ? 1.3 : 1), dt, chooseGhost(i));
      if (g.eaten && g.x === g.home.x && g.y === g.home.y){ g.eaten = false; g.scared = 0; }
      if (Math.hypot(g.fx - pl.fx, g.fy - pl.fy) < .7){
        if (g.eaten) return;
        if (g.scared){ g.eaten = true; score += 200; }
        else { lives--; if (lives <= 0){ over = true; if (score > best){ best = score; try { localStorage.setItem("gh-muenzjagd", best); } catch(e){} } if (window.GHKonto) GHKonto.score(X ? "muenzjagd-extrem" : "muenzjagd", score, "max"); $("#status").textContent = "Pleite! " + score + " Punkte. Nochmal?"; } else { reset(false); $("#status").textContent = "Erwischt! Noch " + lives + " Leben."; } }
      }
    });
  }
  draw(); raf = requestAnimationFrame(loop);
}
function draw(){
  const s = cv.width / W; ctx.fillStyle = "#0B1F45"; ctx.fillRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (MAP[y][x] === "#"){ ctx.fillStyle = "#1D4ED8"; ctx.fillRect(x*s + 1, y*s + 1, s - 2, s - 2); } if (MAP[y][x] === "-"){ ctx.fillStyle = "#F5B301"; ctx.fillRect(x*s, y*s + s*.4, s, s*.2); } }
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  dots.forEach((v, k) => { const [x, y] = k.split(",").map(Number); if (v === 2){ ctx.font = (s * .85) + "px sans-serif"; if (window.GHThema && GHThema.aktiv()){ ctx.fillStyle = GHThema.farbe(0); ctx.beginPath(); ctx.arc(x*s + s/2, y*s + s/2, s*.45, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "bold " + (s*.32) + "px Arial"; ctx.fillText(GHThema.kurz(0).slice(0, 4), x*s + s/2, y*s + s/2 + 1); ctx.font = (s * .85) + "px sans-serif"; } else ctx.fillText("🐷", x*s + s/2, y*s + s/2 + 1); } else { ctx.fillStyle = "#FFD54A"; ctx.beginPath(); ctx.arc(x*s + s/2, y*s + s/2, s*.14, 0, 7); ctx.fill(); } });
  ctx.font = (s * .95) + "px sans-serif";
  ghosts.forEach(g => { ctx.globalAlpha = g.eaten ? .35 : 1; ctx.fillText(g.scared && !g.eaten ? (g.scared < 2 && Math.floor(g.scared * 6) % 2 ? "🦅" : "😱") : "🦅", g.fx*s + s/2, g.fy*s + s/2 + 1); });
  ctx.globalAlpha = 1;
  const mund = .25 + .2 * Math.abs(Math.sin(performance.now() / 90)), ang = Math.atan2(pl.dy, pl.dx || (pl.dy ? 0 : 1));
  ctx.fillStyle = "#F5C542"; ctx.beginPath(); ctx.moveTo(pl.fx*s + s/2, pl.fy*s + s/2); ctx.arc(pl.fx*s + s/2, pl.fy*s + s/2, s*.45, ang + mund, ang - mund + Math.PI*2); ctx.fill();
  ctx.fillStyle = "#0B1F45"; ctx.font = "bold " + (s*.45) + "px sans-serif"; ctx.fillText("€", pl.fx*s + s/2 - Math.cos(ang)*s*.12, pl.fy*s + s/2 - Math.sin(ang)*s*.12);
  $("#punkte").textContent = score; $("#leben").textContent = "❤️".repeat(Math.max(0, lives)); $("#bestwert").textContent = best; $("#level").textContent = lvl;
}
function setDir(x, y){ pl.nx = x; pl.ny = y; if (!pl.dx && !pl.dy){ pl.dx = x; pl.dy = y; } }
document.addEventListener("keydown", e => { const m = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key]; if (m){ e.preventDefault(); setDir(...m); } });
let sx, sy; cv.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
cv.addEventListener("touchmove", e => { e.preventDefault(); const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18){ Math.abs(dx) > Math.abs(dy) ? setDir(Math.sign(dx), 0) : setDir(0, Math.sign(dy)); sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, {passive:false});
document.querySelectorAll("[data-dir]").forEach(b => b.onclick = () => setDir(...b.dataset.dir.split(",").map(Number)));
$("#neu").onclick = neu;
lvl = 1; score = 0; lives = 3; over = true; reset(true); draw(); $("#status").textContent = "Tippe auf „Neues Spiel“.";
})();
