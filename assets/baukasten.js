/* Baukasten – unendlich viele Bausteine auf einer Fläche: bauen, abbauen, drehen, zoomen. Welt wird im Browser gespeichert. */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const T = window.THREE;
const GROESSE = 64, HOEHE = 48, SPEICHER = "gh-baukasten-welt";
const wrap = $("#welt"), say = t => $("#status").textContent = t;

/* ---------- Pixel-Texturen (eigener Klötzchen-Look) ---------- */
function tex(fn){ const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d"); fn(g); const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; }
function rnd(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function rausch(farben, seed){ return g => { const r = rnd(seed); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++){ g.fillStyle = farben[Math.floor(r() * farben.length)]; g.fillRect(x, y, 1, 1); } }; }
function noppe(farbe, hell, dunkel){ return g => { g.fillStyle = farbe; g.fillRect(0, 0, 16, 16); g.fillStyle = dunkel; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); g.beginPath(); g.arc(8, 8, 4.6, 0, 7); g.fillStyle = dunkel; g.fill(); g.beginPath(); g.arc(7.4, 7.4, 4, 0, 7); g.fillStyle = hell; g.fill(); g.beginPath(); g.arc(7.8, 7.8, 3.2, 0, 7); g.fillStyle = farbe; g.fill(); }; }
function seite(farbe, dunkel){ return g => { g.fillStyle = farbe; g.fillRect(0, 0, 16, 16); g.fillStyle = dunkel; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); }; }
const M = (t, extra) => new T.MeshLambertMaterial(Object.assign({map: tex(t)}, extra || {}));
const holz = g => { rausch(["#9C6B3C","#8A5A2E","#A87643"], 7)(g); g.fillStyle = "#6E4520"; for (let x = 3; x < 16; x += 5) g.fillRect(x, 0, 1, 16); };
const ziegel = g => { g.fillStyle = "#B4432C"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#D9CBB8"; for (let y = 3; y < 16; y += 4){ g.fillRect(0, y, 16, 1); } for (let y = 0; y < 16; y += 4){ const o = (y / 4) % 2 ? 4 : 12; g.fillRect(o, y, 1, 3); } };
const glas = g => { g.clearRect(0, 0, 16, 16); g.fillStyle = "rgba(190,230,255,.35)"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#E8F6FF"; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16); g.fillRect(4, 4, 2, 2); g.fillRect(6, 6, 2, 2); };
const muenze = g => { rausch(["#F2C230","#E6B422","#FFD54A"], 3)(g); g.fillStyle = "#B8860B"; g.font = "bold 12px sans-serif"; g.fillText("€", 4, 13); };
const blattwerk = g => { rausch(["#2E7D32","#388E3C","#1B5E20","#43A047"], 11)(g); };
const B = [ // Name, Materialien [+x,-x,+y,-y,+z,-z] bzw. eines
  ["Gras", () => { const s = M(g => { rausch(["#7A5230","#8B5E3C","#6D4A2A"], 5)(g); const r = rnd(9); for (let x = 0; x < 16; x++){ const h = 2 + Math.floor(r() * 3); for (let y = 0; y < h; y++){ g.fillStyle = r() < .5 ? "#5DA03A" : "#4E8F2F"; g.fillRect(x, y, 1, 1); } } }); const o = M(rausch(["#5DA03A","#4E8F2F","#68AE43"], 2)), u = M(rausch(["#7A5230","#8B5E3C","#6D4A2A"], 5)); return [s, s, o, u, s, s]; }],
  ["Erde", () => M(rausch(["#7A5230","#8B5E3C","#6D4A2A"], 5))],
  ["Stein", () => M(rausch(["#8C8C8C","#7A7A7A","#9A9A9A","#6E6E6E"], 13))],
  ["Holz", () => M(holz)],
  ["Ziegel", () => M(ziegel)],
  ["Sand", () => M(rausch(["#E3D18A","#D9C77C","#EBDB9A"], 17))],
  ["Glas", () => M(glas, {transparent:true})],
  ["Wasser", () => M(rausch(["#2F6FD6","#3A7BE0","#2A63C4"], 19), {transparent:true, opacity:.7})],
  ["Laub", () => M(blattwerk)],
  ["Schnee", () => M(rausch(["#FFFFFF","#F1F5F9","#E2E8F0"], 23))],
  ["Gold", () => M(muenze)],
  ["Rot", () => { const o = M(noppe("#D32F2F","#EF6A6A","#9A1F1F")), s = M(seite("#D32F2F","#9A1F1F")); return [s, s, o, s, s, s]; }],
  ["Blau", () => { const o = M(noppe("#1E5BC6","#5B8DEB","#123C86")), s = M(seite("#1E5BC6","#123C86")); return [s, s, o, s, s, s]; }],
  ["Gelb", () => { const o = M(noppe("#F5C518","#FFE170","#B8900E")), s = M(seite("#F5C518","#B8900E")); return [s, s, o, s, s, s]; }],
  ["Grün", () => { const o = M(noppe("#2E9E44","#67C97B","#1D6B2D")), s = M(seite("#2E9E44","#1D6B2D")); return [s, s, o, s, s, s]; }],
  ["Weiß", () => { const o = M(noppe("#F4F4F4","#FFFFFF","#BDBDBD")), s = M(seite("#F4F4F4","#BDBDBD")); return [s, s, o, s, s, s]; }],
  ["Schwarz", () => { const o = M(noppe("#2B2B2B","#555555","#111111")), s = M(seite("#2B2B2B","#111111")); return [s, s, o, s, s, s]; }],
  ["Orange", () => { const o = M(noppe("#F07C1B","#FFAA5C","#A8520C")), s = M(seite("#F07C1B","#A8520C")); return [s, s, o, s, s, s]; }],
].map(([n, f]) => ({n, m:f()}));
const ICON = ["🟩","🟫","⬜","🪵","🧱","🟨","🔲","💧","🌳","❄️","🪙","🔴","🔵","🟡","🟢","⚪","⚫","🟠"];

/* ---------- Szene ---------- */
const renderer = new T.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.outputColorSpace = T.SRGBColorSpace; wrap.append(renderer.domElement);
const scene = new T.Scene(); scene.background = new T.Color("#8EC9F5"); scene.fog = new T.Fog("#8EC9F5", 70, 150);
const cam = new T.PerspectiveCamera(55, 1, .1, 500);
scene.add(new T.HemisphereLight("#ffffff", "#5b6b48", .9)); const sonne = new T.DirectionalLight("#ffffff", 1.2); sonne.position.set(30, 60, 20); scene.add(sonne);
const boden = new T.Mesh(new T.PlaneGeometry(GROESSE, GROESSE), (() => { const t = tex(rausch(["#5DA03A","#4E8F2F","#68AE43","#57983A"], 31)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(GROESSE, GROESSE); return new T.MeshLambertMaterial({map:t}); })());
boden.rotation.x = -Math.PI / 2; scene.add(boden);
const raster = new T.GridHelper(GROESSE, GROESSE, "#3E7A28", "#3E7A28"); raster.position.y = .002; raster.material.transparent = true; raster.material.opacity = .25; scene.add(raster);
const geo = new T.BoxGeometry(1, 1, 1), gruppe = new T.Group(); scene.add(gruppe);
const vorschau = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.02, 1.02, 1.02)), new T.LineBasicMaterial({color:"#ffffff"})); vorschau.visible = false; scene.add(vorschau);

/* ---------- Welt ---------- */
const welt = new Map(); let typ = 0, modus = "bauen", verlauf = [];
const key = (x, y, z) => x + "," + y + "," + z;
const inWelt = (x, y, z) => Math.abs(x + .5) < GROESSE / 2 && Math.abs(z + .5) < GROESSE / 2 && y >= 0 && y < HOEHE;
function setze(x, y, z, t, merken){
  const k = key(x, y, z); if (welt.has(k) || !inWelt(x, y, z)) return false;
  const m = new T.Mesh(geo, B[t].m); m.position.set(x + .5, y + .5, z + .5); m.userData = {x, y, z, t}; gruppe.add(m); welt.set(k, m);
  if (merken) { verlauf.push(["+", x, y, z, t]); speichernBald(); } return true;
}
function weg(x, y, z, merken){
  const k = key(x, y, z), m = welt.get(k); if (!m) return false; gruppe.remove(m); welt.delete(k);
  if (merken) { verlauf.push(["-", x, y, z, m.userData.t]); speichernBald(); } return true;
}
function rueckgaengig(){ const v = verlauf.pop(); if (!v) return say("Nichts mehr rückgängig zu machen."); if (v[0] === "+") weg(v[1], v[2], v[3]); else setze(v[1], v[2], v[3], v[4]); speichernBald(); zeichne(); }
let spT; function speichernBald(){ clearTimeout(spT); spT = setTimeout(speichern, 400); $("#anzahl").textContent = welt.size; }
function speichern(){ try { localStorage.setItem(SPEICHER, JSON.stringify([...welt.values()].map(m => [m.userData.x, m.userData.y, m.userData.z, m.userData.t]))); } catch(e){} }
function leeren(){ for (const m of [...welt.values()]) gruppe.remove(m); welt.clear(); verlauf = []; }
function startwelt(){ // kleiner Baum und ein Häuschen als Anregung
  for (let y = 0; y < 4; y++) setze(-6, y, -4, 3);
  for (let x = -8; x <= -4; x++) for (let z = -6; z <= -2; z++) for (let y = 3; y <= 5; y++) if (Math.abs(x + 6) + Math.abs(z + 4) + (y - 3) < 4 && !(x === -6 && z === -4 && y === 3)) setze(x, y, z, 8);
  for (let x = 2; x <= 6; x++) for (let z = -2; z <= 2; z++){ setze(x, -0 + 0, z, 2); }
  for (let y = 1; y <= 3; y++) for (let x = 2; x <= 6; x++) for (let z = -2; z <= 2; z++) if ((x === 2 || x === 6 || z === -2 || z === 2) && !(z === 2 && x === 4 && y <= 2) && !(x === 6 && z === 0 && y === 2)) setze(x, y, z, 4);
  setze(6, 2, 0, 6);
  for (let x = 1; x <= 7; x++) for (let z = -3; z <= 3; z++) setze(x, 4, z, 11);
}
function laden(){ let d = null; try { d = JSON.parse(localStorage.getItem(SPEICHER) || "null"); } catch(e){} if (d && d.length) d.forEach(([x, y, z, t]) => setze(x, y, z, t)); else startwelt(); $("#anzahl").textContent = welt.size; }

/* ---------- Kamera (Drehen, Zoomen, Verschieben) ---------- */
const ziel = new T.Vector3(0, 2, 0); let dreh = .75, neig = .62, abst = 34;
function kamera(){ neig = Math.max(.08, Math.min(1.5, neig)); abst = Math.max(4, Math.min(110, abst));
  cam.position.set(ziel.x + abst * Math.cos(neig) * Math.sin(dreh), ziel.y + abst * Math.sin(neig), ziel.z + abst * Math.cos(neig) * Math.cos(dreh)); cam.lookAt(ziel); zeichne(); }
function verschieben(dx, dy){ const f = abst / 600; const r = new T.Vector3(Math.cos(dreh), 0, -Math.sin(dreh)), v = new T.Vector3(Math.sin(dreh), 0, Math.cos(dreh)); ziel.addScaledVector(r, -dx * f).addScaledVector(v, -dy * f); ziel.x = Math.max(-GROESSE/2, Math.min(GROESSE/2, ziel.x)); ziel.z = Math.max(-GROESSE/2, Math.min(GROESSE/2, ziel.z)); kamera(); }

/* ---------- Zeigen & Klicken ---------- */
const ray = new T.Raycaster(), maus = new T.Vector2();
function treffer(cx, cy){
  const r = renderer.domElement.getBoundingClientRect(); maus.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(maus, cam);
  const h = ray.intersectObjects(gruppe.children.concat([boden]), false)[0]; if (!h) return null;
  if (h.object === boden){ const x = Math.floor(h.point.x), z = Math.floor(h.point.z); return {neu:[x, 0, z], alt:null}; }
  const d = h.object.userData, n = h.face.normal; return {neu:[d.x + Math.round(n.x), d.y + Math.round(n.y), d.z + Math.round(n.z)], alt:[d.x, d.y, d.z]};
}
function aktion(cx, cy, abbauen){
  const h = treffer(cx, cy); if (!h) return;
  if (abbauen || modus === "abbauen"){ if (h.alt){ weg(...h.alt, true); hau(h.alt); } }
  else if (modus === "pipette"){ if (h.alt){ const m = welt.get(key(...h.alt)); waehle(m.userData.t); setModus("bauen"); } }
  else if (!setze(...h.neu, typ, true)) say(inWelt(...h.neu) ? "Da ist schon ein Baustein." : "Hier ist der Rand der Welt (" + GROESSE + "×" + GROESSE + ", " + HOEHE + " hoch).");
  zeigeVorschau(cx, cy); zeichne();
}
const splitter = [];
function hau([x, y, z]){ // kleine Bröckel beim Abbauen
  const g = new T.BoxGeometry(.18, .18, .18), mat = new T.MeshLambertMaterial({color:"#8a8a8a"});
  for (let i = 0; i < 8; i++){ const m = new T.Mesh(g, mat); m.position.set(x + .5, y + .5, z + .5); m.userData.v = new T.Vector3(Math.random() - .5, Math.random() * 1.2, Math.random() - .5).multiplyScalar(5); m.userData.t = 0; scene.add(m); splitter.push(m); }
  animiere();
}
let anim = false, tAlt = 0;
function animiere(){ if (anim) return; anim = true; tAlt = performance.now(); requestAnimationFrame(schritt); }
function schritt(t){ const dt = Math.min(.05, (t - tAlt) / 1000); tAlt = t;
  for (let i = splitter.length - 1; i >= 0; i--){ const m = splitter[i]; m.userData.v.y -= 18 * dt; m.position.addScaledVector(m.userData.v, dt); m.userData.t += dt; m.scale.setScalar(Math.max(.01, 1 - m.userData.t * 1.6)); if (m.userData.t > .6){ scene.remove(m); splitter.splice(i, 1); } }
  renderer.render(scene, cam); if (splitter.length) requestAnimationFrame(schritt); else anim = false; }
function zeigeVorschau(cx, cy){ const h = treffer(cx, cy); if (!h){ vorschau.visible = false; return zeichne(); } const p = (modus === "bauen") ? h.neu : h.alt; if (!p){ vorschau.visible = false; return zeichne(); } vorschau.position.set(p[0] + .5, p[1] + .5, p[2] + .5); vorschau.material.color.set(modus === "abbauen" ? "#ff4d4d" : "#ffffff"); vorschau.visible = true; zeichne(); }

/* Zeiger: 1 Finger/linke Maus = drehen, 2 Finger = zoomen + schieben, Tippen = Aktion, rechte Maus = abbauen, mittlere/Shift = schieben */
const el = renderer.domElement, zeiger = new Map(); let start = null, bewegt = false, pinch = null;
el.addEventListener("contextmenu", e => e.preventDefault());
el.addEventListener("pointerdown", e => { el.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, {x:e.clientX, y:e.clientY}); if (zeiger.size === 1){ start = {x:e.clientX, y:e.clientY, b:e.button, s:e.shiftKey}; bewegt = false; } else { start = null; bewegt = true; } pinch = null; });
el.addEventListener("pointermove", e => {
  const p = zeiger.get(e.pointerId);
  if (!p){ if (e.pointerType === "mouse") zeigeVorschau(e.clientX, e.clientY); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (zeiger.size >= 2){ const [a, b] = [...zeiger.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), m = {x:(a.x + b.x) / 2, y:(a.y + b.y) / 2};
    if (pinch){ abst *= pinch.d / d; verschieben(m.x - pinch.m.x, m.y - pinch.m.y); } pinch = {d, m}; return; }
  if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) bewegt = true;
  if (!bewegt) return;
  if (start && (start.b === 1 || start.s || modus === "schieben")) verschieben(dx, dy); else { dreh -= dx * .008; neig += dy * .006; kamera(); }
});
function hoch(e){ const war = zeiger.has(e.pointerId); zeiger.delete(e.pointerId); if (!war) return; if (zeiger.size === 0){ if (start && !bewegt && modus !== "schieben") aktion(e.clientX, e.clientY, start.b === 2); start = null; pinch = null; } }
el.addEventListener("pointerup", hoch); el.addEventListener("pointercancel", e => { zeiger.delete(e.pointerId); start = null; });
el.addEventListener("pointerleave", () => { if (!zeiger.size){ vorschau.visible = false; zeichne(); } });
el.addEventListener("wheel", e => { e.preventDefault(); abst *= Math.exp(e.deltaY * .001); kamera(); }, {passive:false});
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase();
  if (k === "w") verschieben(0, 40); else if (k === "s") verschieben(0, -40); else if (k === "a") verschieben(40, 0); else if (k === "d") verschieben(-40, 0);
  else if (k === "q"){ dreh += .15; kamera(); } else if (k === "e"){ dreh -= .15; kamera(); } else if (k === "r"){ ziel.y = Math.min(HOEHE, ziel.y + 1); kamera(); } else if (k === "f"){ ziel.y = Math.max(0, ziel.y - 1); kamera(); }
  else if (k === "z" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); rueckgaengig(); }
  else if (/^[1-9]$/.test(k)) waehle(+k - 1); else if (k === "b") setModus("bauen"); else if (k === "x") setModus("abbauen"); });

/* ---------- Bedienung ---------- */
function setModus(m){ modus = m; document.querySelectorAll("[data-modus]").forEach(b => { const on = b.dataset.modus === m; b.classList.toggle("an", on); b.classList.toggle("alt", !on); });
  say(m === "bauen" ? "🧱 Bauen: Tippe auf den Boden oder an einen Baustein – " + B[typ].n + " wird angesetzt." : m === "abbauen" ? "⛏️ Abbauen: Tippe auf einen Baustein, um ihn wegzuhauen." : m === "pipette" ? "🎯 Tippe auf einen Baustein, um seine Sorte zu übernehmen." : "✋ Verschieben: Ziehen bewegt die Ansicht."); }
function waehle(t){ typ = t; document.querySelectorAll(".bk-stein").forEach((b, i) => b.classList.toggle("an", i === t)); if (modus !== "bauen") setModus("bauen"); else say("🧱 Bauen mit: " + B[t].n); }
const pal = $("#palette"); B.forEach((b, i) => { const k = document.createElement("button"); k.type = "button"; k.className = "bk-stein" + (i === 0 ? " an" : ""); k.title = b.n + (i < 9 ? " (Taste " + (i + 1) + ")" : ""); k.innerHTML = "<span>" + ICON[i] + "</span><small>" + b.n + "</small>"; k.onclick = () => waehle(i); pal.append(k); });
document.querySelectorAll("[data-modus]").forEach(b => b.onclick = () => setModus(b.dataset.modus));
$("#undo").onclick = rueckgaengig;
$("#leeren").onclick = () => { if ($("#leeren").dataset.sicher !== "1"){ $("#leeren").dataset.sicher = "1"; $("#leeren").textContent = "Wirklich alles löschen?"; setTimeout(() => { $("#leeren").dataset.sicher = ""; $("#leeren").textContent = "🗑️ Neue Welt"; }, 3000); return; } leeren(); speichern(); $("#anzahl").textContent = 0; $("#leeren").dataset.sicher = ""; $("#leeren").textContent = "🗑️ Neue Welt"; say("Neue, leere Welt. Viel Spaß beim Bauen!"); zeichne(); };
$("#hoch").onclick = () => { ziel.y = Math.min(HOEHE, ziel.y + 2); kamera(); }; $("#runter").onclick = () => { ziel.y = Math.max(0, ziel.y - 2); kamera(); };
$("#zin").onclick = () => { abst *= .8; kamera(); }; $("#zout").onclick = () => { abst *= 1.25; kamera(); };
$("#foto").onclick = () => { renderer.render(scene, cam); const a = document.createElement("a"); a.download = "meine-welt.png"; a.href = renderer.domElement.toDataURL("image/png"); a.click(); };

/* ---------- Größe & Zeichnen ---------- */
let zgeplant = false; function zeichne(){ if (zgeplant || anim) return; zgeplant = true; requestAnimationFrame(() => { zgeplant = false; renderer.render(scene, cam); }); }
function groesse(){ const vb = document.documentElement.classList.contains("gh-vollbild"); const w = vb ? window.innerWidth : wrap.clientWidth;
  const h = vb ? Math.max(200, window.innerHeight - wrap.getBoundingClientRect().top - 4) : Math.max(320, Math.min(window.innerHeight * .68, 640));
  wrap.style.height = h + "px"; renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px"; cam.aspect = w / h; cam.updateProjectionMatrix(); zeichne(); }
window.addEventListener("resize", groesse); new MutationObserver(() => setTimeout(groesse, 50)).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});
laden(); groesse(); kamera(); setModus("bauen");
})();
