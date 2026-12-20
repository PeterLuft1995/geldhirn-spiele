/* Baukasten – unendlich viele Bausteine auf einer Fläche: bauen, abbauen, drehen, zoomen. Welt wird im Browser gespeichert. */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const T = window.THREE;
let GROESSE = 64; const HOEHE = 48, SPEICHER = "gh-baukasten-welt", PMETA = "gh-baukasten-projekte", PDATEN = i => "gh-baukasten-p" + (i + 1), PANZ = 5;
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
let raster = null;
function feldSetzen(g){ GROESSE = g; if (typeof weltBald === "function") weltBald(); boden.geometry.dispose(); boden.geometry = new T.PlaneGeometry(g, g); boden.material.map.repeat.set(g, g);
  if (raster){ scene.remove(raster); raster.geometry.dispose(); } raster = new T.GridHelper(g, g, "#3E7A28", "#3E7A28"); raster.position.y = .002; raster.material.transparent = true; raster.material.opacity = .25; scene.add(raster);
  scene.fog.near = Math.max(70, g * .9); scene.fog.far = Math.max(150, g * 2.2); cam.far = Math.max(500, g * 3); cam.updateProjectionMatrix(); }
feldSetzen(GROESSE);
const geo = new T.BoxGeometry(1, 1, 1), gruppe = new T.Group(); scene.add(gruppe);
const vorschau = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.02, 1.02, 1.02)), new T.LineBasicMaterial({color:"#ffffff"})); vorschau.visible = false; scene.add(vorschau);

/* ---------- Welt ---------- */
const welt = new Map(); let typ = 0, modus = "bauen", verlauf = [];
const key = (x, y, z) => x + "," + y + "," + z;
const inWelt = (x, y, z) => Math.abs(x + .5) < GROESSE / 2 && Math.abs(z + .5) < GROESSE / 2 && y >= 0 && y < HOEHE;
function setze(x, y, z, t, merken){
  const k = key(x, y, z); if (welt.has(k) || !inWelt(x, y, z)) return false; if (merken && laufen && imSpieler(x, y, z)) return false;
  const m = new T.Mesh(geo, B[t].m); m.position.set(x + .5, y + .5, z + .5); m.userData = {x, y, z, t}; gruppe.add(m); welt.set(k, m);
  if (merken) { verlauf.push(["+", x, y, z, t]); speichernBald(); netzB(["+", x, y, z, t]); } return true;
}
function weg(x, y, z, merken){
  const k = key(x, y, z), m = welt.get(k); if (!m) return false; gruppe.remove(m); welt.delete(k);
  if (merken) { verlauf.push(["-", x, y, z, m.userData.t]); speichernBald(); netzB(["-", x, y, z]); } return true;
}
function rueckgaengig(){ const v = verlauf.pop(); if (!v) return say("Nichts mehr rückgängig zu machen."); if (v[0] === "+"){ weg(v[1], v[2], v[3]); netzB(["-", v[1], v[2], v[3]]); } else { setze(v[1], v[2], v[3], v[4]); netzB(v); } speichernBald(); zeichne(); }
/* ---------- Projekte (5 Speicherplätze) ---------- */
let projekt = 0, meta = null;
function metaLaden(){ try { meta = JSON.parse(localStorage.getItem(PMETA) || "null"); } catch(e){}
  if (!meta || !Array.isArray(meta.liste)) meta = {aktiv:0, liste:Array.from({length:PANZ}, (_, i) => ({name:"Projekt " + (i + 1), g:64, n:0}))};
  try { const alt = localStorage.getItem(SPEICHER); if (alt && !localStorage.getItem(PDATEN(0))){ const d = JSON.parse(alt); localStorage.setItem(PDATEN(0), JSON.stringify({g:64, steine:d})); meta.liste[0].n = d.length; localStorage.removeItem(SPEICHER); } } catch(e){}
  projekt = Math.min(PANZ - 1, Math.max(0, meta.aktiv | 0)); }
function metaSpeichern(){ try { localStorage.setItem(PMETA, JSON.stringify(meta)); } catch(e){} }
let spT; function speichernBald(){ clearTimeout(spT); spT = setTimeout(speichern, 400); $("#anzahl").textContent = welt.size; }
function speichern(){ if (netzGast) return; const steine = [...welt.values()].map(m => [m.userData.x, m.userData.y, m.userData.z, m.userData.t]);
  try { localStorage.setItem(PDATEN(projekt), JSON.stringify({g:GROESSE, steine, sp:[+SP.x.toFixed(2), +SP.y.toFixed(2), +SP.z.toFixed(2)]})); } catch(e){ say("Speicher voll – das Projekt ist zu groß, um es im Browser zu speichern."); }
  meta.liste[projekt].n = steine.length; meta.liste[projekt].g = GROESSE; metaSpeichern(); projektListe(); }
function leeren(){ for (const m of [...welt.values()]) gruppe.remove(m); welt.clear(); verlauf = []; weltBald(); }
function startwelt(){ // kleiner Baum und ein Häuschen als Anregung
  for (let y = 0; y < 4; y++) setze(-6, y, -4, 3);
  for (let x = -8; x <= -4; x++) for (let z = -6; z <= -2; z++) for (let y = 3; y <= 5; y++) if (Math.abs(x + 6) + Math.abs(z + 4) + (y - 3) < 4 && !(x === -6 && z === -4 && y === 3)) setze(x, y, z, 8);
  for (let x = 2; x <= 6; x++) for (let z = -2; z <= 2; z++){ setze(x, -0 + 0, z, 2); }
  for (let y = 1; y <= 3; y++) for (let x = 2; x <= 6; x++) for (let z = -2; z <= 2; z++) if ((x === 2 || x === 6 || z === -2 || z === 2) && !(z === 2 && x === 4 && y <= 2) && !(x === 6 && z === 0 && y === 2)) setze(x, y, z, 4);
  setze(6, 2, 0, 6);
  for (let x = 1; x <= 7; x++) for (let z = -3; z <= 3; z++) setze(x, 4, z, 11);
}
function laden(i){
  clearTimeout(spT);
  let d = null; try { d = JSON.parse(localStorage.getItem(PDATEN(i)) || "null"); } catch(e){}
  leeren(); const g = d && d.g ? d.g : meta.liste[i].g || 64; feldSetzen(g); projekt = i; meta.aktiv = i; metaSpeichern();
  if (d && d.steine) d.steine.forEach(([x, y, z, t]) => setze(x, y, z, t)); else if (i === 0 && !d){ startwelt(); setTimeout(speichern, 0); }
  SP.gesetzt = false; SP.x = 0; SP.y = 0; SP.z = 6; if (d && d.sp){ [SP.x, SP.y, SP.z] = d.sp; SP.gesetzt = true; }
  ziel.set(0, 2, 0); abst = Math.min(Math.max(34, g * .55), 140); $("#anzahl").textContent = welt.size; $("#feldgroesse").value = String(g); $("#pname").value = meta.liste[i].name; projektListe(); if (typeof figurZeigen === "function") figurZeigen(); }
function projektListe(){ const sel = $("#projekt"); sel.innerHTML = ""; meta.liste.forEach((p, i) => { const o = document.createElement("option"); o.value = i; o.textContent = (i + 1) + ". " + p.name + (p.n ? " (" + p.n + " Steine)" : " – leer"); sel.append(o); }); sel.value = String(projekt); }

/* ---------- Kamera (Drehen, Zoomen, Verschieben) ---------- */
const ziel = new T.Vector3(0, 2, 0); let dreh = .75, neig = .62, abst = 34;
function kamera(){ neig = Math.max(.08, Math.min(1.5, neig)); abst = Math.max(4, Math.min(Math.max(110, GROESSE * 1.6), abst));
  cam.position.set(ziel.x + abst * Math.cos(neig) * Math.sin(dreh), ziel.y + abst * Math.sin(neig), ziel.z + abst * Math.cos(neig) * Math.cos(dreh)); cam.lookAt(ziel); zeichne(); }
function verschieben(dx, dy){ const f = abst / 600; const r = new T.Vector3(Math.cos(dreh), 0, -Math.sin(dreh)), v = new T.Vector3(Math.sin(dreh), 0, Math.cos(dreh)); ziel.addScaledVector(r, -dx * f).addScaledVector(v, -dy * f); ziel.x = Math.max(-GROESSE/2, Math.min(GROESSE/2, ziel.x)); ziel.z = Math.max(-GROESSE/2, Math.min(GROESSE/2, ziel.z)); kamera(); }

/* ---------- Zeigen & Klicken ---------- */
const ray = new T.Raycaster(), maus = new T.Vector2();
function treffer(cx, cy){
  const r = renderer.domElement.getBoundingClientRect(); if (cx === null) maus.set(0, 0); else maus.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(maus, cam); ray.far = laufen ? 7 : Infinity;
  const h = ray.intersectObjects(gruppe.children.concat([boden]), false)[0]; if (!h) return null;
  if (h.object === boden){ const x = Math.floor(h.point.x), z = Math.floor(h.point.z); return {neu:[x, 0, z], alt:null}; }
  const d = h.object.userData, n = h.face.normal; return {neu:[d.x + Math.round(n.x), d.y + Math.round(n.y), d.z + Math.round(n.z)], alt:[d.x, d.y, d.z]};
}
function aktion(cx, cy, abbauen){
  const h = treffer(cx, cy); if (!h) return;
  if (laufen && h.alt === null && modus !== "bauen") return;
  if (abbauen || modus === "abbauen"){ if (h.alt){ weg(...h.alt, true); hau(h.alt); ton("hauen"); } }
  else if (modus === "pipette"){ if (h.alt){ const m = welt.get(key(...h.alt)); waehle(m.userData.t); setModus("bauen"); } }
  else if (setze(...h.neu, typ, true)) ton("setzen"); else if (laufen && imSpieler(...h.neu)) say("Da stehst du gerade selbst."); else say(inWelt(...h.neu) ? "Da ist schon ein Baustein." : "Hier ist der Rand der Welt (" + GROESSE + "×" + GROESSE + ", " + HOEHE + " hoch).");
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
/* ---------- Laufen (Ego-Ansicht) ---------- */
const el = renderer.domElement;
let laufen = false; const ton = n => { if (window.GHTon) GHTon(n); };
const SP = {x:0, y:0, z:6, vx:0, vy:0, vz:0, gier:0, nick:-.15, boden:false, B:.3, H:1.75, A:1.6};
const fester = (x, y, z) => { if (y < 0) return true; const m = welt.get(key(x, y, z)); return !!m && m.userData.t !== 7; };
function imSpieler(x, y, z){ return x + 1 > SP.x - SP.B && x < SP.x + SP.B && z + 1 > SP.z - SP.B && z < SP.z + SP.B && y + 1 > SP.y && y < SP.y + SP.H; }
function kollidiert(px, py, pz){ for (let x = Math.floor(px - SP.B); x <= Math.floor(px + SP.B - 1e-6); x++) for (let z = Math.floor(pz - SP.B); z <= Math.floor(pz + SP.B - 1e-6); z++) for (let y = Math.floor(py); y <= Math.floor(py + SP.H - 1e-6); y++) if (fester(x, y, z)) return true;
  return Math.abs(px) > GROESSE / 2 - SP.B || Math.abs(pz) > GROESSE / 2 - SP.B; }
function obenFrei(x, z){ let y = 0; while (y < HOEHE && (fester(Math.floor(x), y, Math.floor(z)) || fester(Math.floor(x), y + 1, Math.floor(z)))) y++; return y; }
// Spielfigur (eigene Klötzchenfigur) für die Draufsicht
const figur = new T.Group(); (() => { const bx = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({color:c})); m.position.set(x, y, z); figur.add(m); };
  bx(.5, .7, .3, "#1E5BC6", 0, 1.05, 0); bx(.22, .7, .26, "#24324F", -.13, .35, 0); bx(.22, .7, .26, "#24324F", .13, .35, 0); bx(.18, .62, .22, "#F2C9A0", -.36, 1.08, 0); bx(.18, .62, .22, "#F2C9A0", .36, 1.08, 0);
  bx(.44, .44, .44, "#F2C9A0", 0, 1.62, 0); bx(.48, .14, .5, "#F5B301", 0, 1.88, .03); bx(.48, .06, .2, "#F5B301", 0, 1.82, .3); bx(.07, .07, .02, "#0B1F45", -.1, 1.66, .23); bx(.07, .07, .02, "#0B1F45", .1, 1.66, .23); })();
scene.add(figur);
function figurZeigen(){ figur.position.set(SP.x, SP.y, SP.z); figur.rotation.y = SP.gier + Math.PI; figur.visible = !laufen; }
const tasten = new Set(), stick = {x:0, y:0}; let springen = false;
document.addEventListener("keydown", e => { if (!laufen || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","shift"].includes(k)){ tasten.add(k); e.preventDefault(); } });
document.addEventListener("keyup", e => tasten.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => tasten.clear());
let tLauf = 0, schrittTon = 0;
function laufSchritt(t){
  if (!laufen) return; const dt = Math.min(.05, (t - (tLauf || t)) / 1000); tLauf = t;
  let f = (tasten.has("w") || tasten.has("arrowup") ? 1 : 0) - (tasten.has("s") || tasten.has("arrowdown") ? 1 : 0) - stick.y, q = (tasten.has("d") || tasten.has("arrowright") ? 1 : 0) - (tasten.has("a") || tasten.has("arrowleft") ? 1 : 0) + stick.x;
  const l = Math.hypot(f, q); if (l > 1){ f /= l; q /= l; }
  const tempo = tasten.has("shift") ? 7 : 4.3, nass = welt.has(key(Math.floor(SP.x), Math.floor(SP.y + .5), Math.floor(SP.z))) && welt.get(key(Math.floor(SP.x), Math.floor(SP.y + .5), Math.floor(SP.z))).userData.t === 7;
  const sx = Math.sin(SP.gier), cz = Math.cos(SP.gier), v = tempo * (nass ? .5 : 1);
  const vx = (-sx * f + cz * q) * v, vz = (-cz * f - sx * q) * v;
  if ((tasten.has(" ") || springen) && (SP.boden || nass)){ SP.vy = nass ? 4 : 8.2; SP.boden = false; if (!nass) ton("sprung"); }
  SP.vy -= (nass ? 8 : 25) * dt; SP.vy = Math.max(SP.vy, nass ? -3 : -40);
  let nx = SP.x + vx * dt; if (!kollidiert(nx, SP.y, SP.z)) SP.x = nx; else if (SP.boden && !kollidiert(nx, SP.y + 1.01, SP.z) && !kollidiert(SP.x, SP.y + 1.01, SP.z)) { SP.x = nx; SP.y += 1.01; } // automatisch 1 Stufe hoch
  let nz = SP.z + vz * dt; if (!kollidiert(SP.x, SP.y, nz)) SP.z = nz; else if (SP.boden && !kollidiert(SP.x, SP.y + 1.01, nz) && !kollidiert(SP.x, SP.y + 1.01, SP.z)) { SP.z = nz; SP.y += 1.01; }
  const ny = SP.y + SP.vy * dt; if (!kollidiert(SP.x, ny, SP.z)){ SP.y = ny; SP.boden = false; } else { if (SP.vy < 0){ SP.boden = true; SP.y = Math.ceil(ny - 1e-6) > ny ? Math.floor(ny) + (kollidiert(SP.x, Math.floor(ny) + 1, SP.z) ? 1 : 1) : Math.round(ny); while (kollidiert(SP.x, SP.y, SP.z) && SP.y < HOEHE) SP.y = Math.floor(SP.y) + 1; } SP.vy = 0; }
  if (SP.y < -5){ SP.y = obenFrei(SP.x, SP.z); SP.vy = 0; }
  if (SP.boden && l > .1){ schrittTon += dt * tempo; if (schrittTon > 1.7){ schrittTon = 0; ton("schritt"); } }
  cam.position.set(SP.x, SP.y + SP.A, SP.z); cam.rotation.set(SP.nick, SP.gier, 0, "YXZ");
  if (!touch && document.pointerLockElement === el){ const h = treffer(null); const p = h && (modus === "bauen" ? h.neu : h.alt); if (p){ vorschau.position.set(p[0] + .5, p[1] + .5, p[2] + .5); vorschau.material.color.set(modus === "abbauen" ? "#ff4d4d" : "#ffffff"); vorschau.visible = true; } else vorschau.visible = false; } else vorschau.visible = false;
  renderer.render(scene, cam); requestAnimationFrame(laufSchritt);
}
const touch = matchMedia("(pointer: coarse)").matches;
function laufenAn(an){
  laufen = an; $("#laufen").textContent = an ? "🛰️ Draufsicht" : "🚶 Laufen"; $("#laufen").classList.toggle("an", an); $("#laufen").classList.toggle("alt", !an);
  wrap.classList.toggle("bk-ego", an); vorschau.visible = false; zeiger.clear(); start = null; tasten.clear(); stick.x = stick.y = 0;
  if (an){ if (!SP.gesetzt){ SP.x = ziel.x + .01; SP.z = ziel.z + 6.01; SP.gesetzt = true; } SP.y = Math.max(SP.y, 0); if (kollidiert(SP.x, SP.y, SP.z)) SP.y = obenFrei(SP.x, SP.z); SP.vy = 0; SP.gier = Math.atan2(SP.x - ziel.x, SP.z - ziel.z); cam.fov = 70; cam.updateProjectionMatrix(); figurZeigen(); tLauf = 0; requestAnimationFrame(laufSchritt);
    say(touch ? "🚶 Laufen: Links der Stick zum Gehen, rechts wischen zum Umschauen, ⤒ zum Springen. Antippen setzt bzw. baut ab." : "🚶 Laufen: Klicke ins Bild, dann W/A/S/D gehen, Maus umschauen, Leertaste springen, Shift rennen. Linksklick = " + (modus === "abbauen" ? "abbauen" : "bauen") + ", Rechtsklick = abbauen, Esc = Maus frei.");
  } else { if (document.pointerLockElement) document.exitPointerLock(); cam.fov = 55; cam.updateProjectionMatrix(); ziel.set(SP.x, Math.max(2, SP.y + 1), SP.z); figurZeigen(); kamera(); setModus(modus); }
}
// Maus: Zeiger fangen, umschauen, klicken
el.addEventListener("mousedown", e => { if (!laufen || touch) return; if (document.pointerLockElement !== el){ el.requestPointerLock(); return; } aktion(null, null, e.button === 2); });
document.addEventListener("mousemove", e => { if (!laufen || document.pointerLockElement !== el) return; SP.gier -= e.movementX * .0025; SP.nick = Math.max(-1.5, Math.min(1.5, SP.nick - e.movementY * .0025)); });
// Touch: Stick links, Umschauen rechts, Tippen = Aktion
const tz = new Map();
el.addEventListener("pointerdown", e => { if (!laufen || e.pointerType === "mouse") return; el.setPointerCapture(e.pointerId); tz.set(e.pointerId, {x:e.clientX, y:e.clientY, sx:e.clientX, sy:e.clientY, b:false}); });
el.addEventListener("pointermove", e => { const p = tz.get(e.pointerId); if (!laufen || !p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) p.b = true; if (p.b){ SP.gier -= dx * .006; SP.nick = Math.max(-1.5, Math.min(1.5, SP.nick - dy * .005)); } });
el.addEventListener("pointerup", e => { const p = tz.get(e.pointerId); tz.delete(e.pointerId); if (!laufen || !p) return; if (!p.b) aktion(e.clientX, e.clientY, false); });
el.addEventListener("pointercancel", e => tz.delete(e.pointerId));
const stickEl = $("#stick"), knauf = $("#knauf"); let stickId = null, sMitte = null;
stickEl.addEventListener("pointerdown", e => { stickId = e.pointerId; stickEl.setPointerCapture(e.pointerId); const r = stickEl.getBoundingClientRect(); sMitte = {x:r.left + r.width / 2, y:r.top + r.height / 2, r:r.width / 2}; stickBew(e); e.preventDefault(); });
function stickBew(e){ if (e.pointerId !== stickId) return; let dx = e.clientX - sMitte.x, dy = e.clientY - sMitte.y; const d = Math.hypot(dx, dy), m = sMitte.r * .8; if (d > m){ dx *= m / d; dy *= m / d; } stick.x = dx / m; stick.y = dy / m; knauf.style.transform = "translate(" + dx + "px," + dy + "px)"; }
stickEl.addEventListener("pointermove", stickBew);
const stickLos = e => { if (e.pointerId !== stickId) return; stickId = null; stick.x = stick.y = 0; knauf.style.transform = ""; };
stickEl.addEventListener("pointerup", stickLos); stickEl.addEventListener("pointercancel", stickLos);
const spr = $("#springen"); spr.addEventListener("pointerdown", e => { springen = true; e.preventDefault(); }); ["pointerup","pointercancel","pointerleave"].forEach(ev => spr.addEventListener(ev, () => springen = false));
$("#laufen").onclick = () => laufenAn(!laufen);
document.addEventListener("pointerlockchange", () => { if (laufen && !document.pointerLockElement) say("Maus ist frei. Ins Bild klicken, um weiterzulaufen."); });

const zeiger = new Map(); let start = null, bewegt = false, pinch = null;
el.addEventListener("contextmenu", e => e.preventDefault());
el.addEventListener("pointerdown", e => { if (laufen) return; el.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, {x:e.clientX, y:e.clientY}); if (zeiger.size === 1){ start = {x:e.clientX, y:e.clientY, b:e.button, s:e.shiftKey}; bewegt = false; } else { start = null; bewegt = true; } pinch = null; });
el.addEventListener("pointermove", e => { if (laufen) return;
  const p = zeiger.get(e.pointerId);
  if (!p){ if (e.pointerType === "mouse") zeigeVorschau(e.clientX, e.clientY); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (zeiger.size >= 2){ const [a, b] = [...zeiger.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), m = {x:(a.x + b.x) / 2, y:(a.y + b.y) / 2};
    if (pinch){ abst *= pinch.d / d; verschieben(m.x - pinch.m.x, m.y - pinch.m.y); } pinch = {d, m}; return; }
  if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) bewegt = true;
  if (!bewegt) return;
  if (start && (start.b === 1 || start.s || modus === "schieben")) verschieben(dx, dy); else { dreh -= dx * .008; neig += dy * .006; kamera(); }
});
function hoch(e){ if (laufen) return; const war = zeiger.has(e.pointerId); zeiger.delete(e.pointerId); if (!war) return; if (zeiger.size === 0){ if (start && !bewegt && modus !== "schieben") aktion(e.clientX, e.clientY, start.b === 2); start = null; pinch = null; } }
el.addEventListener("pointerup", hoch); el.addEventListener("pointercancel", e => { zeiger.delete(e.pointerId); start = null; });
el.addEventListener("pointerleave", () => { if (!zeiger.size){ vorschau.visible = false; zeichne(); } });
el.addEventListener("wheel", e => { if (laufen) return; e.preventDefault(); abst *= Math.exp(e.deltaY * .001); kamera(); }, {passive:false});
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (laufen){ if (/^[1-9]$/.test(k)) waehle(+k - 1); else if (k === "b") setModus("bauen"); else if (k === "x") setModus("abbauen"); else if (k === "z" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); rueckgaengig(); } return; }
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
$("#projekt").onchange = () => { const i = +$("#projekt").value; if (laufen) laufenAn(false); speichern(); laden(i); kamera(); say("📁 " + meta.liste[i].name + " geöffnet (" + GROESSE + "×" + GROESSE + " Felder)."); };
$("#pname").addEventListener("input", () => { meta.liste[projekt].name = $("#pname").value.trim().slice(0, 24) || "Projekt " + (projekt + 1); metaSpeichern(); projektListe(); });
$("#pname").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
let feldBestaetigt = 0;
$("#feldgroesse").onchange = () => { const g = +$("#feldgroesse").value; const h = g / 2, raus = [...welt.values()].filter(m => Math.abs(m.userData.x + .5) >= h || Math.abs(m.userData.z + .5) >= h);
  if (raus.length && feldBestaetigt !== g){ feldBestaetigt = g; $("#feldgroesse").value = String(GROESSE); return say("⚠️ " + raus.length + " Steine liegen außerhalb von " + g + "×" + g + " und würden gelöscht. Zum Bestätigen die Größe nochmal auswählen."); }
  feldBestaetigt = 0; raus.forEach(m => weg(m.userData.x, m.userData.y, m.userData.z)); verlauf = []; feldSetzen(g);
  if (Math.abs(SP.x) > h - 1 || Math.abs(SP.z) > h - 1){ SP.x = 0; SP.z = 0; SP.y = obenFrei(0, 0); } ziel.x = Math.max(-h, Math.min(h, ziel.x)); ziel.z = Math.max(-h, Math.min(h, ziel.z)); speichern(); kamera(); say("Feldgröße jetzt " + g + "×" + g + "."); };
$("#leeren").onclick = () => { if (laufen) laufenAn(false); if ($("#leeren").dataset.sicher !== "1"){ $("#leeren").dataset.sicher = "1"; $("#leeren").textContent = "Wirklich alles löschen?"; setTimeout(() => { $("#leeren").dataset.sicher = ""; $("#leeren").textContent = "🗑️ Neue Welt"; }, 3000); return; } leeren(); speichern(); $("#anzahl").textContent = 0; $("#leeren").dataset.sicher = ""; $("#leeren").textContent = "🗑️ Neue Welt"; say("Neue, leere Welt. Viel Spaß beim Bauen!"); zeichne(); };
$("#hoch").onclick = () => { ziel.y = Math.min(HOEHE, ziel.y + 2); kamera(); }; $("#runter").onclick = () => { ziel.y = Math.max(0, ziel.y - 2); kamera(); };
$("#zin").onclick = () => { abst *= .8; kamera(); }; $("#zout").onclick = () => { abst *= 1.25; kamera(); };
$("#foto").onclick = () => { renderer.render(scene, cam); const a = document.createElement("a"); a.download = "meine-welt.png"; a.href = renderer.domElement.toDataURL("image/png"); a.click(); };

/* ---------- Größe & Zeichnen ---------- */
let zgeplant = false; function zeichne(){ if (zgeplant || anim || laufen) return; zgeplant = true; requestAnimationFrame(() => { zgeplant = false; renderer.render(scene, cam); }); }
function groesse(){ const vb = document.documentElement.classList.contains("gh-vollbild"); const w = vb ? window.innerWidth : wrap.clientWidth;
  const h = vb ? Math.max(200, window.innerHeight - wrap.getBoundingClientRect().top - 4) : Math.max(320, Math.min(window.innerHeight * .68, 640));
  wrap.style.height = h + "px"; renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px"; cam.aspect = w / h; cam.updateProjectionMatrix(); zeichne(); }
window.addEventListener("resize", groesse); new MutationObserver(() => setTimeout(groesse, 50)).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});

/* ---------- Online zusammen bauen ---------- */
let netzGast = false, netzInit = false, weltT = null, posAlt = "";
const andere = new Map(); function NZ(){ return !!(window.GHNetz && GHNetz.aktiv); }
const steineListe = () => [...welt.values()].map(m => [m.userData.x, m.userData.y, m.userData.z, m.userData.t]);
function netzB(d){ if (NZ()) GHNetz.senden("b", d); }
function weltBald(){ if (!NZ() || !GHNetz.host) return; clearTimeout(weltT); weltT = setTimeout(() => GHNetz.senden("welt", {g:GROESSE, steine:steineListe()}), 400); }
function schild(text, gross){ const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d"); x.textAlign = "center"; x.textBaseline = "middle";
  if (gross){ x.font = "52px system-ui"; x.fillText(text, 128, 34); } else { x.font = "bold 30px system-ui"; const w = Math.min(250, x.measureText(text).width + 24); x.fillStyle = "rgba(11,31,69,.75)"; x.beginPath(); x.roundRect((256 - w) / 2, 10, w, 44, 22); x.fill(); x.fillStyle = "#fff"; x.fillText(text, 128, 33); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({map:t, depthTest:false, transparent:true})); sp.scale.set(2.4, .6, 1); sp.renderOrder = 5; return sp; }
function bauer(id){ let a = andere.get(id); if (a) return a; const w = GHNetz.wer(id), g = figur.clone(true); g.children[0].material = new T.MeshLambertMaterial({color:w.farbe}); g.visible = true; const s = schild(w.name); s.position.y = 2.4; g.add(s); scene.add(g); a = {g, z:null}; andere.set(id, a); return a; }
function netzBild(){ let bewegt = false; andere.forEach(a => { if (!a.z) return; const g = a.g; const d = Math.hypot(a.z[0] - g.position.x, a.z[2] - g.position.z) + Math.abs(a.z[1] - g.position.y); if (d > .01){ bewegt = true; g.position.x += (a.z[0] - g.position.x) * .3; g.position.y += (a.z[1] - g.position.y) * .3; g.position.z += (a.z[2] - g.position.z) * .3; } g.rotation.y = a.z[3] + Math.PI; });
  if (bewegt) zeichne(); if (andere.size) requestAnimationFrame(netzBild); }
setInterval(() => { if (!NZ()) return; const p = [+SP.x.toFixed(2), +SP.y.toFixed(2), +SP.z.toFixed(2), +SP.gier.toFixed(2)], k = p.join(); if (k === posAlt) return; posAlt = k; GHNetz.senden("p", p); }, 120);
window.GHNetzSpiel = {art:"welt", max:8,
  verbinden(n){
    if (!netzInit){ netzInit = true;
      n.nachricht("b", d => { if (d[0] === "+") setze(d[1], d[2], d[3], d[4]); else weg(d[1], d[2], d[3]); if (!netzGast) speichernBald(); else $("#anzahl").textContent = welt.size; zeichne(); });
      n.nachricht("welt", d => { if (n.host) return; leeren(); feldSetzen(d.g); d.steine.forEach(([x, y, z, t]) => setze(x, y, z, t)); if (kollidiert(SP.x, SP.y, SP.z)) SP.y = obenFrei(SP.x, SP.z); $("#anzahl").textContent = welt.size; kamera(); say("🧱 Du baust jetzt in der Welt von " + ((GHNetz.spieler.find(s => s.host) || {}).name || "deinem Freund") + " mit."); });
      n.nachricht("p", (d, v) => { const a = bauer(v); if (!a.z) a.g.position.set(d[0], d[1], d[2]); a.z = d; if (andere.size === 1 && !a.lauf){ a.lauf = true; requestAnimationFrame(netzBild); } zeichne(); });
      n.an("beitritt", s => { posAlt = ""; if (n.host) n.senden("welt", {g:GROESSE, steine:steineListe()}, {an:s.id}); });
      n.an("abgang", id => { const a = andere.get(id); if (a){ scene.remove(a.g); andere.delete(id); zeichne(); } });
      n.an("emoji", (id, e) => { const g = id === n.ich ? figur : (andere.get(id) || {}).g; if (!g) return; const s = schild(e, true); s.position.y = 3; g.add(s); zeichne(); setTimeout(() => { g.remove(s); zeichne(); }, 3000); }); }
    netzGast = !n.host; posAlt = "";
    say(n.host ? "🌐 Deine Welt ist offen (Code " + n.code + ") – alle im Raum bauen jetzt mit." : "🌐 Verbunden – die Welt wird geladen …");
  },
  trennen(){ andere.forEach(a => scene.remove(a.g)); andere.clear(); if (netzGast){ netzGast = false; laden(projekt); say("Zurück in deinem eigenen Projekt."); } zeichne(); } };
metaLaden(); laden(projekt); groesse(); kamera(); setModus("bauen"); figurZeigen();
})();
