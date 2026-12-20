/* Münzschlange – Snake-Prinzip: Münzen fressen, wachsen, nicht in sich selbst fahren */
(function(){
"use strict";
const $ = s => document.querySelector(s), N = 20, cv = $("#schlange"), ctx = cv.getContext("2d");
let snake, dir, nextDir, coin, score, alive, timer, speed, best;
try { best = +localStorage.getItem("gh-schlange") || 0; } catch(e){ best = 0; }
function place(){ do { coin = {x: Math.floor(Math.random()*N), y: Math.floor(Math.random()*N), gold: Math.random() < .15, i: 1 + Math.floor(Math.random()*19)}; } while (snake.some(s => s.x === coin.x && s.y === coin.y)); }
function neu(){ snake = [{x:8,y:10},{x:7,y:10},{x:6,y:10}]; dir = {x:1,y:0}; nextDir = dir; score = 0; alive = true; speed = {langsam:170, normal:120, schnell:80, extrem:52}[$("#tempo").value]; place(); clearInterval(timer); timer = setInterval(tick, speed); $("#status").textContent = "Wischen oder Pfeiltasten. 🪙 = 1 Punkt, 💰 = 5 Punkte."; draw(); }
function tick(){
  if (!alive) return; dir = nextDir; const h = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
  if ($("#waende").value === "durch"){ h.x = (h.x + N) % N; h.y = (h.y + N) % N; }
  if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some(s => s.x === h.x && s.y === h.y)) return tot();
  snake.unshift(h);
  if (h.x === coin.x && h.y === coin.y){ score += coin.gold ? 5 : 1; place(); } else snake.pop();
  draw();
}
function tot(){ alive = false; clearInterval(timer); if (score > best){ best = score; try { localStorage.setItem("gh-schlange", best); } catch(e){} } if (window.GHKonto) GHKonto.score($("#tempo").value === "extrem" ? "schlange-extrem" : "schlange", score, "max"); $("#status").textContent = "Aus! " + score + " Punkte. Nochmal?"; draw(); }
function draw(){
  const s = cv.width / N; ctx.fillStyle = "#0F5132"; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i + j) % 2) ctx.fillRect(i*s, j*s, s, s);
  ctx.font = (s * .9) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; if (window.GHThema && GHThema.aktiv()){ const i = coin.gold ? 0 : coin.i; ctx.fillStyle = GHThema.farbe(i); ctx.beginPath(); ctx.roundRect(coin.x*s + 1, coin.y*s + 2, s - 2, s - 4, 4); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "bold " + (s * .36) + "px Arial"; ctx.fillText(GHThema.kurz(i).slice(0, 4), coin.x*s + s/2, coin.y*s + s/2 + 1); ctx.font = (s * .9) + "px sans-serif"; } else ctx.fillText(coin.gold ? "💰" : "🪙", coin.x*s + s/2, coin.y*s + s/2 + 1);
  snake.forEach((p, i) => { ctx.fillStyle = i ? (i % 2 ? "#F5C542" : "#E0A91C") : "#FFD54A"; ctx.beginPath(); ctx.roundRect(p.x*s + 1, p.y*s + 1, s - 2, s - 2, i ? 4 : 7); ctx.fill(); });
  const h = snake[0]; ctx.fillStyle = "#0B1F45"; ctx.beginPath(); ctx.arc(h.x*s + s/2 + dir.x*s*.18 - dir.y*s*.15, h.y*s + s/2 + dir.y*s*.18 - dir.x*s*.15, s*.09, 0, 7); ctx.arc(h.x*s + s/2 + dir.x*s*.18 + dir.y*s*.15, h.y*s + s/2 + dir.y*s*.18 + dir.x*s*.15, s*.09, 0, 7); ctx.fill();
  $("#punkte").textContent = score; $("#bestwert").textContent = best;
  if (!alive){ ctx.fillStyle = "rgba(11,31,69,.6)"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif"; ctx.fillText(score + " Punkte", cv.width/2, cv.height/2); }
}
function turn(x, y){ if (x === -dir.x && y === -dir.y) return; nextDir = {x, y}; }
document.addEventListener("keydown", e => { const m = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key]; if (m){ e.preventDefault(); turn(...m); } });
let sx, sy; cv.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
cv.addEventListener("touchmove", e => { e.preventDefault(); const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18){ Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy)); sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, {passive:false});
document.querySelectorAll("[data-dir]").forEach(b => b.onclick = () => turn(...b.dataset.dir.split(",").map(Number)));
$("#neu").onclick = neu; snake = [{x:8,y:10}]; dir = {x:1,y:0}; score = 0; alive = true; coin = {x:12,y:10,i:1}; draw(); $("#status").textContent = "Tippe auf „Neues Spiel“.";
})();
