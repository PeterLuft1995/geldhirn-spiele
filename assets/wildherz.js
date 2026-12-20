/* Wildherz (Arbeitstitel) – Überleben und Bauen auf einer Insel. 3D mit three.js, alles im Browser. */
(function(){
"use strict";
const T = window.THREE, $ = s => document.querySelector(s);
const ton = n => { if (window.GHTon) GHTon(n); };
const wrap = $("#welt"), KEY = "gh-wildherz";
const handy = matchMedia("(pointer: coarse)").matches;

/* ---------- Zufall & Rauschen ---------- */
function rng(seed){ let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const R0 = rng(4711), perm = Array.from({length:512}, (_, i) => i % 256).sort(() => R0() - .5);
function vnoise(x, y){ const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const h = (a, b) => perm[(perm[(a & 255)] + (b & 255)) & 511] / 255;
  const s = t => t * t * (3 - 2 * t), u = s(xf), v = s(yf); return h(xi, yi) * (1 - u) * (1 - v) + h(xi + 1, yi) * u * (1 - v) + h(xi, yi + 1) * (1 - u) * v + h(xi + 1, yi + 1) * u * v; }
function fbm(x, y){ let a = .5, f = 1, s = 0; for (let i = 0; i < 5; i++){ s += a * vnoise(x * f, y * f); a *= .5; f *= 2.03; } return s; }
const GR = 420;
function hoehe(x, z){ const d = Math.hypot(x * 1.05, z * .92) / 175 + (fbm(x * .006 + 9, z * .006) - .5) * .5; const insel = 1 - d * d;
  let h = insel * 16 - 3 + (fbm(x * .02, z * .02) - .5) * 9 * Math.max(0, insel) + Math.max(0, fbm(x * .012 + 3, z * .012 + 7) - .55) * 60 * Math.max(0, insel - .2); return h; }

/* ---------- Szene ---------- */
const renderer = new T.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(handy ? 1.6 : 2, window.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
wrap.append(renderer.domElement);
const scene = new T.Scene(); scene.fog = new T.Fog(0xBFE3F5, 70, handy ? 125 : 175);
const cam = new T.PerspectiveCamera(60, 1, .3, 1200);
const hemi = new T.HemisphereLight(0xCFEFFF, 0x5B7A3A, .85); scene.add(hemi);
const sonne = new T.DirectionalLight(0xFFF2D6, 1.6); sonne.castShadow = true; sonne.shadow.mapSize.set(handy ? 1024 : 2048, handy ? 1024 : 2048);
Object.assign(sonne.shadow.camera, {left:-45, right:45, top:45, bottom:-45, near:1, far:220}); sonne.shadow.bias = -0.0006; scene.add(sonne, sonne.target);
// Himmel
const himmelMat = new T.ShaderMaterial({side:T.BackSide, depthWrite:false, uniforms:{oben:{value:new T.Color(0x4FA8E8)}, unten:{value:new T.Color(0xCFEFFF)}},
  vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader:"uniform vec3 oben; uniform vec3 unten; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6 + .2, 0.0, 1.0); gl_FragColor = vec4(mix(unten, oben, h), 1.0); }"});
const himmel = new T.Mesh(new T.SphereGeometry(900, 32, 16), himmelMat); scene.add(himmel);
const sonnenScheibe = new T.Mesh(new T.SphereGeometry(18, 16, 12), new T.MeshBasicMaterial({color:0xFFF4C2, fog:false})); scene.add(sonnenScheibe);
const mondScheibe = new T.Mesh(new T.SphereGeometry(12, 16, 12), new T.MeshBasicMaterial({color:0xE8EEFF, fog:false})); scene.add(mondScheibe);
const sterne = (() => { const g = new T.BufferGeometry(), p = []; const r = rng(9); for (let i = 0; i < 700; i++){ const a = r() * 6.283, b = r() * 1.3 + .1; p.push(Math.cos(a) * Math.cos(b) * 850, Math.sin(b) * 850, Math.sin(a) * Math.cos(b) * 850); } g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); return new T.Points(g, new T.PointsMaterial({color:0xffffff, size:2.2, sizeAttenuation:false, transparent:true, opacity:0, fog:false})); })(); scene.add(sterne);

// Gelände
const SEG = handy ? 150 : 200;
const gGeo = new T.PlaneGeometry(GR, GR, SEG, SEG); gGeo.rotateX(-Math.PI / 2);
const pos = gGeo.attributes.position, farben = [];
const cSand = new T.Color(0xE9D7A2), cGras = new T.Color(0x6DBB4F), cGras2 = new T.Color(0x4E9A3C), cFels = new T.Color(0x8D8A84), cErde = new T.Color(0x8A6A43);
for (let i = 0; i < pos.count; i++){ const x = pos.getX(i), z = pos.getZ(i), h = hoehe(x, z); pos.setY(i, h); const c = new T.Color(); const n = fbm(x * .08, z * .08);
  if (h < .9) c.copy(cSand); else if (h < 1.6) c.copy(cSand).lerp(cGras, (h - .9) / .7); else if (h < 13) c.copy(cGras).lerp(cGras2, n); else if (h < 17) c.copy(cGras2).lerp(cFels, (h - 13) / 4); else c.copy(cFels).lerp(new T.Color(0xB5B1AA), n);
  if (h < -.5) c.lerp(new T.Color(0xC9B48A), .5); farben.push(c.r, c.g, c.b); }
gGeo.setAttribute("color", new T.Float32BufferAttribute(farben, 3)); gGeo.computeVertexNormals();
const gelaende = new T.Mesh(gGeo, new T.MeshLambertMaterial({vertexColors:true, flatShading:true})); gelaende.receiveShadow = true; scene.add(gelaende);
// Wasser
const wGeo = new T.PlaneGeometry(1400, 1400, 70, 70); wGeo.rotateX(-Math.PI / 2);
const wasser = new T.Mesh(wGeo, new T.MeshPhongMaterial({color:0x2C8FC9, transparent:true, opacity:.82, shininess:90, specular:0xCFEFFF, flatShading:true})); wasser.position.y = 0; scene.add(wasser);
const wBasis = Float32Array.from(wGeo.attributes.position.array);
// Wolken
const wolken = new T.Group(); { const m = new T.MeshLambertMaterial({color:0xffffff, flatShading:true, transparent:true, opacity:.92}); const r = rng(3); for (let i = 0; i < 18; i++){ const w = new T.Group(); for (let k = 0; k < 4; k++){ const s = new T.Mesh(new T.IcosahedronGeometry(6 + r() * 6, 0), m); s.position.set(k * 7 - 10, r() * 3, r() * 6); s.scale.y = .6; w.add(s); } w.position.set((r() - .5) * 700, 70 + r() * 30, (r() - .5) * 700); wolken.add(w); } } scene.add(wolken);

/* ---------- Spielstand ---------- */
const TAG = 480; // Sekunden pro Spieltag
let S;
function startPunkt(){ for (let r = 60; r < 200; r += 4) for (let a = 0; a < 6.28; a += .2){ const x = Math.cos(a) * r, z = Math.sin(a) * r, h = hoehe(x, z); if (h > 2.2 && h < 5 && hoehe(x * 1.08, z * 1.08) < 1.5) return [x * .97, z * .97]; } return [0, 20]; }
function neuesSpiel(){ const sp = startPunkt(); S = {zeit:TAG * .3, tag:1, x:sp[0], z:sp[1], start:sp, status:{hunger:90, durst:90, energie:100, leben:100}, inv:{}, werkz:{}, xp:{holz:0, angeln:0, sammeln:0, bauen:0}, objekte:null, gebaut:[], hotbar:0}; }
try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){}
if (!S) neuesSpiel();
function speichern(){ S.x = spieler.position.x; S.z = spieler.position.z; S.objekte = objekte.map(o => [o.typ, +o.x.toFixed(1), +o.z.toFixed(1), o.zustand, Math.round(o.zeit || 0), o.hp]); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }

/* ---------- Objekte (Bäume, Steine, Büsche) ---------- */
const MAT = {stamm:new T.MeshLambertMaterial({color:0x7A5230, flatShading:true}), laub:[0x3F9E47, 0x4CAF50, 0x5DBB4F, 0x6FC35B].map(c => new T.MeshLambertMaterial({color:c, flatShading:true})), tanne:new T.MeshLambertMaterial({color:0x2E7D4F, flatShading:true}),
  stein:new T.MeshLambertMaterial({color:0x9A968F, flatShading:true}), busch:new T.MeshLambertMaterial({color:0x3E8E41, flatShading:true}), beere:new T.MeshLambertMaterial({color:0xD62845}), stumpf:new T.MeshLambertMaterial({color:0x9B6B3D, flatShading:true}), setz:new T.MeshLambertMaterial({color:0x7BC86C, flatShading:true}),
  feuer:new T.MeshBasicMaterial({color:0xFF9A2E}), glut:new T.MeshBasicMaterial({color:0xFFD54A})};
function baumModell(o){ const g = new T.Group(), s = o.s || 1;
  if (o.zustand === "stumpf"){ const st = new T.Mesh(new T.CylinderGeometry(.55, .7, .7, 7), MAT.stumpf); st.position.y = .35; st.castShadow = true; g.add(st); return g; }
  if (o.zustand === "setzling"){ const k = Math.min(1, (o.zeit || 0) / (TAG * 1.5)); const st = new T.Mesh(new T.CylinderGeometry(.06, .1, 1 + k, 5), MAT.stamm); st.position.y = (1 + k) / 2; g.add(st); const l = new T.Mesh(new T.IcosahedronGeometry(.45 + k * .8, 0), MAT.setz); l.position.y = 1.2 + k; l.castShadow = true; g.add(l); return g; }
  const stamm = new T.Mesh(new T.CylinderGeometry(.35 * s, .55 * s, 4 * s, 7), MAT.stamm); stamm.position.y = 2 * s; stamm.castShadow = true; g.add(stamm);
  if (o.typ === "tanne"){ for (let k = 0; k < 3; k++){ const c = new T.Mesh(new T.ConeGeometry((2.8 - k * .7) * s, 3.2 * s, 8), MAT.tanne); c.position.y = (3.4 + k * 1.9) * s; c.castShadow = true; g.add(c); } }
  else { const r = rng(Math.floor(o.x * 31 + o.z * 17)); [[0, 5.2, 0, 2.6], [1.3, 4.5, .4, 1.8], [-1.2, 4.6, -.3, 1.9], [.2, 6.4, -.2, 1.7]].forEach(([dx, dy, dz, rr], k) => { const c = new T.Mesh(new T.IcosahedronGeometry(rr * s, 1), MAT.laub[Math.floor(r() * 4)]); c.position.set(dx * s, dy * s, dz * s); c.castShadow = true; g.add(c); });
    if (o.typ === "apfel") for (let k = 0; k < 6; k++){ const a = new T.Mesh(new T.SphereGeometry(.22, 6, 5), MAT.beere); a.position.set((r() - .5) * 4 * s, (4.5 + r() * 2) * s, (r() - .5) * 4 * s); g.add(a); } }
  return g; }
function steinModell(o){ const g = new T.Group(); if (o.zustand === "weg") return g; const r = rng(Math.floor(o.x * 13 + o.z * 7)); for (let k = 0; k < 3; k++){ const m = new T.Mesh(new T.DodecahedronGeometry(.6 + r() * .8, 0), MAT.stein); m.position.set((r() - .5) * 1.4, .4, (r() - .5) * 1.4); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; m.receiveShadow = true; g.add(m); } return g; }
function buschModell(o){ const g = new T.Group(); const b = new T.Mesh(new T.IcosahedronGeometry(1.1, 1), MAT.busch); b.position.y = .8; b.scale.y = .8; b.castShadow = true; g.add(b); if (o.zustand !== "leer"){ const r = rng(Math.floor(o.x * 7 + o.z * 3)); for (let k = 0; k < 9; k++){ const a = new T.Mesh(new T.SphereGeometry(.14, 6, 5), MAT.beere); const w = r() * 6.28, h = r() * 1.2; a.position.set(Math.cos(w) * 1.05, .5 + h * .6, Math.sin(w) * 1.05); g.add(a); } } return g; }
function feuerModell(){ const g = new T.Group(); const r = rng(5); for (let k = 0; k < 8; k++){ const s = new T.Mesh(new T.DodecahedronGeometry(.3, 0), MAT.stein); const w = k / 8 * 6.28; s.position.set(Math.cos(w) * .9, .15, Math.sin(w) * .9); g.add(s); }
  for (let k = 0; k < 4; k++){ const h = new T.Mesh(new T.CylinderGeometry(.09, .09, 1.4, 5), MAT.stamm); h.rotation.z = 1.2; h.rotation.y = k * .8; h.position.y = .3; g.add(h); }
  const f = new T.Mesh(new T.ConeGeometry(.45, 1.2, 7), MAT.feuer); f.position.y = .8; f.name = "flamme"; g.add(f); const f2 = new T.Mesh(new T.ConeGeometry(.25, .8, 6), MAT.glut); f2.position.y = .7; f2.name = "flamme2"; g.add(f2);
  const l = new T.PointLight(0xFF9A3D, 2.5, 16, 1.6); l.position.y = 1.5; l.name = "licht"; g.add(l); return g; }
function hausModell(){ const g = new T.Group(); const holz = new T.MeshLambertMaterial({color:0xA8743F, flatShading:true}), dach = new T.MeshLambertMaterial({color:0x8E3B2A, flatShading:true});
  const w = new T.Mesh(new T.BoxGeometry(5, 3, 4), holz); w.position.y = 1.5; w.castShadow = true; w.receiveShadow = true; g.add(w); const d = new T.Mesh(new T.ConeGeometry(4.2, 2.4, 4), dach); d.position.y = 4.2; d.rotation.y = Math.PI / 4; d.scale.z = .85; d.castShadow = true; g.add(d);
  const t = new T.Mesh(new T.BoxGeometry(1.1, 2, .1), new T.MeshLambertMaterial({color:0x5A3A22})); t.position.set(0, 1, 2.02); g.add(t); return g; }
const objGruppe = new T.Group(); scene.add(objGruppe);
let objekte = [];
function objektErzeugen(typ, x, z, zustand, zeit, hp){ const o = {typ, x, z, zustand:zustand || "voll", zeit:zeit || 0, hp:hp === undefined ? null : hp, s:.85 + ((x * 7 + z * 13) % 1 + 1) % 1 * .4}; o.y = hoehe(x, z); modell(o); objekte.push(o); return o; }
function modell(o){ if (o.mesh) objGruppe.remove(o.mesh); const m = o.typ === "stein" ? steinModell(o) : o.typ === "busch" ? buschModell(o) : o.typ === "feuer" ? feuerModell() : o.typ === "haus" ? hausModell() : baumModell(o); m.position.set(o.x, o.y, o.z); m.rotation.y = (o.x * 3.1 + o.z) % 6.28; objGruppe.add(m); o.mesh = m; }
function weltErzeugen(){ const r = rng(123); const liste = [];
  for (let i = 0; i < 2600 && liste.length < 420; i++){ const x = (r() - .5) * 330, z = (r() - .5) * 330, h = hoehe(x, z); if (h < 1.8 || h > 15 || Math.hypot(x, z - 20) < 12) continue; const n = fbm(x * .03 + 50, z * .03);
    const typ = n > .58 ? (h > 9 ? "tanne" : "laub") : n > .5 ? (r() < .5 ? "laub" : "busch") : r() < .12 ? "stein" : r() < .25 ? (r() < .3 ? "apfel" : "laub") : null; if (!typ) continue;
    if (liste.some(o => Math.hypot(o[1] - x, o[2] - z) < (typ === "busch" ? 3 : 4.5)) || Math.hypot(x - S.x, z - S.z) < 8) continue; liste.push([typ, x, z]); }
  for (let i = 0; i < 600 && liste.filter(o => o[0] === "stein").length < 70; i++){ const x = (r() - .5) * 330, z = (r() - .5) * 330, h = hoehe(x, z); if (h > 1 && h < 22 && !liste.some(o => Math.hypot(o[1] - x, o[2] - z) < 4)) liste.push(["stein", x, z]); }
  return liste; }
if (S.objekte) S.objekte.forEach(([typ, x, z, zust, zeit, hp]) => objektErzeugen(typ, x, z, zust, zeit, hp)); else weltErzeugen().forEach(([typ, x, z]) => objektErzeugen(typ, x, z));
// Gras und Blumen (Deko, instanziert)
(function(){ const r = rng(77), n = handy ? 2500 : 6000, gras = new T.InstancedMesh(new T.ConeGeometry(.12, .7, 3), new T.MeshLambertMaterial({color:0x5DAE45}), n), bl = new T.InstancedMesh(new T.SphereGeometry(.13, 5, 4), new T.MeshBasicMaterial({color:0xffffff}), 600); const m = new T.Matrix4(); let gi = 0, bi = 0;
  for (let i = 0; i < n * 3 && gi < n; i++){ const x = (r() - .5) * 340, z = (r() - .5) * 340, h = hoehe(x, z); if (h < 1.8 || h > 13) continue; m.makeRotationY(r() * 3); m.setPosition(x, h + .3, z); gras.setMatrixAt(gi++, m); if (bi < 600 && r() < .12){ m.makeScale(1, 1, 1); m.setPosition(x + .3, h + .5, z); bl.setMatrixAt(bi, m); bl.setColorAt(bi++, new T.Color([0xFF7EB6, 0xFFD54A, 0xFFFFFF, 0x9B6BFF][Math.floor(r() * 4)])); } }
  gras.count = gi; bl.count = bi; gras.receiveShadow = true; scene.add(gras, bl); })();

/* ---------- Spielfigur ---------- */
const spieler = new T.Group(); const teile = {};
(function(){ const haut = new T.MeshLambertMaterial({color:0xF2C9A0}), hemd = new T.MeshLambertMaterial({color:0x2F6FD6}), hose = new T.MeshLambertMaterial({color:0x6B4A2E}), haar = new T.MeshLambertMaterial({color:0x5A3A22}), schuh = new T.MeshLambertMaterial({color:0x2B2B2B});
  const box = (w, h, d, m, x, y, z, name, parent) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; (parent || spieler).add(b); if (name) teile[name] = b; return b; };
  const gelenk = (x, y, z, name) => { const g = new T.Group(); g.position.set(x, y, z); spieler.add(g); teile[name] = g; return g; };
  const bl = gelenk(-.22, 1.0, 0, "beinL"), br = gelenk(.22, 1.0, 0, "beinR"); box(.3, 1, .34, hose, 0, -.5, 0, null, bl); box(.3, 1, .34, hose, 0, -.5, 0, null, br); box(.32, .18, .48, schuh, 0, -.96, .07, null, bl); box(.32, .18, .48, schuh, 0, -.96, .07, null, br);
  box(.8, 1, .45, hemd, 0, 1.5, 0, "koerper");
  const al = gelenk(-.52, 1.95, 0, "armL"), ar = gelenk(.52, 1.95, 0, "armR"); box(.24, .9, .28, hemd, 0, -.4, 0, null, al); box(.24, .9, .28, hemd, 0, -.4, 0, null, ar); box(.22, .22, .24, haut, 0, -.92, 0, null, al); box(.22, .22, .24, haut, 0, -.92, 0, "hand", ar);
  const kopf = box(.62, .62, .6, haut, 0, 2.38, 0, "kopf"); box(.66, .22, .64, haar, 0, 2.67, -.02); box(.66, .4, .14, haar, 0, 2.5, -.3);
  [-.14, .14].forEach(x => box(.09, .11, .02, new T.MeshBasicMaterial({color:0x1E1E1E}), x, 2.42, .31));
  // Werkzeug in der Hand
  const axt = new T.Group(); const stiel = new T.Mesh(new T.CylinderGeometry(.04, .04, 1, 5), MAT.stamm); stiel.position.y = -.4; axt.add(stiel); const klinge = new T.Mesh(new T.BoxGeometry(.06, .3, .35), new T.MeshLambertMaterial({color:0xA0A4AA})); klinge.position.set(0, .0, .16); axt.add(klinge); axt.position.set(0, -.95, .2); axt.rotation.x = Math.PI / 2; ar.add(axt); teile.axt = axt;
  const angel = new T.Group(); const rute = new T.Mesh(new T.CylinderGeometry(.025, .035, 2.6, 5), new T.MeshLambertMaterial({color:0x8B5A2B})); rute.position.y = 1.2; angel.add(rute); angel.position.set(0, -.95, .1); angel.rotation.x = 1.0; ar.add(angel); teile.angel = angel;
})();
scene.add(spieler); spieler.position.set(S.x, hoehe(S.x, S.z), S.z);

/* ---------- Gegenstände & Rezepte ---------- */
const ITEM = {holz:["🪵","Holz"], stein:["🪨","Stein"], beeren:["🫐","Beeren"], apfel:["🍎","Apfel"], fisch:["🐟","Fisch"], bratfisch:["🍢","Gebratener Fisch"], setzling:["🌱","Setzling"], goldfisch:["🐠","Goldfisch"], faser:["🧵","Faser"]};
const ESSEN = {beeren:{h:10, d:3}, apfel:{h:14, d:5}, fisch:{h:12, d:0, l:-5}, bratfisch:{h:35, d:0, l:8}, goldfisch:{h:20, d:0, l:15}};
const REZEPT = [
  {id:"steinaxt", n:"🪓 Steinaxt", braucht:{holz:3, stein:2}, art:"werkzeug", info:"Fällt Bäume doppelt so schnell."},
  {id:"angel", n:"🎣 Angel", braucht:{holz:2, faser:2}, art:"werkzeug", info:"Damit kannst du am Ufer angeln."},
  {id:"spitzhacke", n:"⛏️ Spitzhacke", braucht:{holz:3, stein:4}, art:"werkzeug", info:"Mehr Steine pro Schlag."},
  {id:"feuer", n:"🔥 Lagerfeuer", braucht:{holz:6, stein:4}, art:"bau", info:"Kochen und nachts schlafen. Wird vor dir aufgebaut."},
  {id:"haus", n:"🛖 Hütte", braucht:{holz:40, stein:15}, art:"bau", info:"Dein Zuhause. Hier schläfst du sicher und startest neu."},
  {id:"bratfisch", n:"🍢 Fisch braten", braucht:{fisch:1}, art:"kochen", info:"Nur am Lagerfeuer. Macht viel satter."}];
function hat(b){ return Object.entries(b).every(([k, v]) => (S.inv[k] || 0) >= v); }
function nimm(b){ Object.entries(b).forEach(([k, v]) => S.inv[k] -= v); }
function gib(k, n){ S.inv[k] = (S.inv[k] || 0) + n; zeigeFund(ITEM[k][0] + " +" + n); ton("punkt"); }
function xp(art, n){ const alt = stufe(art); S.xp[art] += n; if (stufe(art) > alt){ ton("sieg"); meldung("⭐ " + ({holz:"Holzfällen", angeln:"Angeln", sammeln:"Sammeln", bauen:"Bauen"})[art] + " ist jetzt Stufe " + stufe(art) + "!"); } }
const stufe = art => 1 + Math.floor(Math.sqrt((S.xp[art] || 0) / 12));

/* ---------- HUD ---------- */
const meldungEl = $("#wh-meldung"); let meldT;
function meldung(t){ meldungEl.textContent = t; meldungEl.classList.add("an"); clearTimeout(meldT); meldT = setTimeout(() => meldungEl.classList.remove("an"), 2600); }
function zeigeFund(t){ const el = document.createElement("div"); el.className = "wh-fund"; el.textContent = t; $("#wh-funde").append(el); setTimeout(() => el.remove(), 1600); }
function hud(){ const st = S.status; [["hunger","🍖"],["durst","💧"],["energie","⚡"],["leben","❤️"]].forEach(([k]) => { const v = Math.round(st[k]), el = $("#wh-" + k); el.style.width = v + "%"; el.style.background = v < 25 ? "#EF4444" : v < 50 ? "#F59E0B" : ({hunger:"#F97316", durst:"#38BDF8", energie:"#FACC15", leben:"#EF476F"})[k]; });
  const h = (S.zeit / TAG * 24 + 6) % 24; $("#wh-uhr").textContent = "Tag " + S.tag + " · " + String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.floor(h % 1 * 60)).padStart(2, "0") + (nacht() ? " 🌙" : " ☀️");
  const inv = $("#wh-inv"); inv.innerHTML = ""; Object.entries(S.inv).filter(([, v]) => v > 0).forEach(([k, v]) => { const b = document.createElement("button"); b.type = "button"; b.className = "wh-slot"; b.title = ITEM[k][1] + (ESSEN[k] ? " – antippen zum Essen" : k === "setzling" ? " – antippen zum Pflanzen" : ""); b.innerHTML = "<span>" + ITEM[k][0] + "</span><b>" + v + "</b>"; b.onclick = () => benutze(k); inv.append(b); });
  const w = $("#wh-werkz"); w.textContent = Object.keys(S.werkz).filter(k => S.werkz[k]).map(k => REZEPT.find(r => r.id === k).n.split(" ")[0]).join(" ") || "–";
  $("#wh-skills").textContent = "🪓 " + stufe("holz") + "  🎣 " + stufe("angeln") + "  🫐 " + stufe("sammeln") + "  🔨 " + stufe("bauen"); }
function benutze(k){ if (ESSEN[k]){ const e = ESSEN[k], st = S.status; st.hunger = Math.min(100, st.hunger + e.h); st.durst = Math.min(100, st.durst + e.d); st.leben = Math.max(1, Math.min(100, st.leben + (e.l || 0))); S.inv[k]--; ton("punkt"); meldung("Mmh, " + ITEM[k][1] + "!" + (k === "fisch" ? " Roh schmeckt er nicht so gut – brate ihn lieber am Feuer." : "")); hud(); return; }
  if (k === "setzling"){ const v = vorne(2.5); const h = hoehe(v.x, v.z); if (h < 1.8 || h > 15 || objekte.some(o => Math.hypot(o.x - v.x, o.z - v.z) < 3)) return meldung("Hier kann kein Baum wachsen."); S.inv.setzling--; objektErzeugen("laub", v.x, v.z, "setzling", 0); xp("bauen", 2); ton("punkt"); meldung("🌱 Gepflanzt! In etwa 1½ Tagen ist es ein Baum."); hud(); } }
function craftListe(){ const box = $("#wh-rezepte"); box.innerHTML = ""; const amFeuer = naheFeuer();
  REZEPT.forEach(r => { const ok = hat(r.braucht) && !(r.art === "werkzeug" && S.werkz[r.id]) && !(r.art === "kochen" && !amFeuer), b = document.createElement("button"); b.type = "button"; b.className = "wh-rezept" + (ok ? "" : " aus");
    b.innerHTML = "<b>" + r.n + (r.art === "werkzeug" && S.werkz[r.id] ? " ✓" : "") + "</b><small>" + Object.entries(r.braucht).map(([k, v]) => ITEM[k][0] + " " + (S.inv[k] || 0) + "/" + v).join("  ") + "</small><small>" + r.info + "</small>";
    b.onclick = () => herstellen(r); box.append(b); }); }
function herstellen(r){ if (r.art === "werkzeug" && S.werkz[r.id]) return meldung("Hast du schon.");
  if (r.art === "kochen" && !naheFeuer()) return meldung("Dafür musst du an einem Lagerfeuer stehen.");
  if (!hat(r.braucht)) { ton("fehler"); return meldung("Dir fehlt noch etwas."); }
  if (r.art === "bau"){ const v = vorne(r.id === "haus" ? 6 : 3); if (hoehe(v.x, v.z) < 1 || objekte.some(o => Math.hypot(o.x - v.x, o.z - v.z) < (r.id === "haus" ? 6 : 2.5))) return meldung("Hier ist kein Platz – such dir eine freie Stelle.");
    nimm(r.braucht); objektErzeugen(r.id, v.x, v.z, "voll"); if (r.id === "haus") S.haus = [v.x, v.z]; xp("bauen", r.id === "haus" ? 30 : 6); ton("sieg"); meldung(r.n + " gebaut!"); }
  else if (r.art === "kochen"){ nimm(r.braucht); gib("bratfisch", 1); xp("angeln", 1); }
  else { nimm(r.braucht); S.werkz[r.id] = true; ton("sieg"); meldung(r.n + " hergestellt!"); }
  hud(); craftListe(); speichern(); }

/* ---------- Steuerung ---------- */
const tasten = new Set(), stick = {x:0, y:0}; let kamYaw = 0, kamPitch = .38, kamAbst = 13;
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"," "].includes(k)){ tasten.add(k); e.preventDefault(); }
  if (k === "e" || k === "f") aktion(); if (k === "c") $("#wh-craft").open = !$("#wh-craft").open; if (k === "q") kamYaw += .2; if (k === "r") kamYaw -= .2; });
document.addEventListener("keyup", e => tasten.delete(e.key.toLowerCase())); window.addEventListener("blur", () => tasten.clear());
const el = renderer.domElement; let zieh = null;
el.addEventListener("pointerdown", e => { zieh = {x:e.clientX, y:e.clientY, id:e.pointerId}; el.setPointerCapture(e.pointerId); });
el.addEventListener("pointermove", e => { if (!zieh || zieh.id !== e.pointerId) return; kamYaw -= (e.clientX - zieh.x) * .006; kamPitch = Math.max(.1, Math.min(1.2, kamPitch + (e.clientY - zieh.y) * .004)); zieh.x = e.clientX; zieh.y = e.clientY; });
el.addEventListener("pointerup", () => zieh = null);
el.addEventListener("wheel", e => { e.preventDefault(); kamAbst = Math.max(6, Math.min(30, kamAbst * Math.exp(e.deltaY * .001))); }, {passive:false});
(function(){ const st = $("#wh-stick"), kn = $("#wh-knauf"); let id = null, mi = null;
  st.addEventListener("pointerdown", e => { id = e.pointerId; st.setPointerCapture(id); const r = st.getBoundingClientRect(); mi = {x:r.left + r.width / 2, y:r.top + r.height / 2, r:r.width / 2}; mv(e); e.preventDefault(); e.stopPropagation(); });
  const mv = e => { if (e.pointerId !== id) return; let dx = e.clientX - mi.x, dy = e.clientY - mi.y; const d = Math.hypot(dx, dy), m = mi.r * .85; if (d > m){ dx *= m / d; dy *= m / d; } stick.x = dx / m; stick.y = dy / m; kn.style.transform = "translate(" + dx + "px," + dy + "px)"; };
  st.addEventListener("pointermove", mv); const los = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; kn.style.transform = ""; }; st.addEventListener("pointerup", los); st.addEventListener("pointercancel", los);
  $("#wh-aktion").addEventListener("click", aktion); })();
function vorne(d){ const r = spieler.rotation.y; return {x:spieler.position.x + Math.sin(r) * d, z:spieler.position.z + Math.cos(r) * d}; }
const naheFeuer = () => objekte.some(o => o.typ === "feuer" && Math.hypot(o.x - spieler.position.x, o.z - spieler.position.z) < 4.5);
const amWasser = () => { for (let a = 0; a < 6.28; a += .5){ if (hoehe(spieler.position.x + Math.sin(a) * 3, spieler.position.z + Math.cos(a) * 3) < -.3) return true; } return false; };
const nacht = () => { const f = S.zeit / TAG; return f > .62 && f < .95; };

/* ---------- Aktionen ---------- */
let ziel = null, schlag = 0, angeln = null, schlafen = 0;
function naechstesZiel(){ let best = null, bd = 4.2; const p = spieler.position;
  objekte.forEach(o => { if (o.zustand === "weg" || (o.typ === "busch" && o.zustand === "leer") || o.typ === "haus") return; const d = Math.hypot(o.x - p.x, o.z - p.z) - (o.typ === "stein" ? .8 : 0); if (d < bd){ bd = d; best = o; } });
  return best; }
function aktionsText(){ if (schlafen) return "💤 Du schläfst …"; if (angeln) return angeln.biss ? "🎣 JETZT ziehen!" : "🎣 Warten … (antippen = einholen)";
  const o = ziel; if (o){ if (o.typ === "feuer") return nacht() ? "🔥 Am Feuer schlafen" : "🔥 Feuer – im Bastelmenü Fisch braten"; if (o.typ === "stein") return "⛏️ Stein abbauen"; if (o.typ === "busch") return "🫐 Beeren pflücken"; if (o.zustand === "setzling") return "🌱 Wächst noch …"; if (o.zustand === "stumpf") return "🪵 Baumstumpf ausgraben"; return o.typ === "apfel" ? "🪓 Apfelbaum fällen / 🍎 schütteln" : "🪓 Baum fällen"; }
  if (amWasser()) return S.werkz.angel && S.status.durst > 60 ? "🎣 Angeln" : "💧 Trinken";
  return S.haus && Math.hypot(S.haus[0] - spieler.position.x, S.haus[1] - spieler.position.z) < 6 && nacht() ? "🛖 In der Hütte schlafen" : "🌿 Gras sammeln (Faser)"; }
function aktion(){
  if (schlafen) return;
  if (angeln){ if (angeln.biss){ fang(); } else { angeln = null; meldung("Eingeholt – nichts gefangen."); } return; }
  const o = ziel; schlag = .35;
  if (o){ if (o.typ === "feuer"){ if (nacht()) return schlafenStart(); $("#wh-craft").open = true; craftListe(); return; }
    if (o.zustand === "setzling") return meldung("🌱 Dieser Baum wächst noch. Komm später wieder!");
    if (o.typ === "busch"){ o.zustand = "leer"; o.zeit = 0; modell(o); const n = 3 + Math.floor(stufe("sammeln") / 2); gib("beeren", n); if (Math.random() < .3) gib("setzling", 1); xp("sammeln", 3); speichern(); return; }
    if (o.typ === "stein"){ o.hp = (o.hp === null ? 5 : o.hp) - (S.werkz.spitzhacke ? 2 : 1); ton("zug"); wackeln(o); if (o.hp <= 0){ o.zustand = "weg"; o.zeit = 0; modell(o); gib("stein", 3 + (S.werkz.spitzhacke ? 2 : 0)); xp("sammeln", 3); } else if (S.werkz.spitzhacke || Math.random() < .4) gib("stein", 1); speichern(); return; }
    if (o.zustand === "stumpf"){ o.zustand = "weg"; objGruppe.remove(o.mesh); objekte.splice(objekte.indexOf(o), 1); gib("holz", 1); if (Math.random() < .6) gib("setzling", 1); return; }
    // Baum
    if (o.typ === "apfel" && Math.random() < .35){ gib("apfel", 1); }
    o.hp = (o.hp === null ? 6 : o.hp) - (S.werkz.steinaxt ? 2 : 1) - (stufe("holz") >= 4 ? 1 : 0); ton("zug"); wackeln(o);
    if (o.hp <= 0){ faellen(o); } return; }
  if (amWasser() && S.werkz.angel && S.status.durst > 60){ angelStart(); return; }
  if (amWasser()){ S.status.durst = Math.min(100, S.status.durst + 30); ton("punkt"); meldung("💧 Erfrischend!"); hud(); return; }
  if (S.haus && Math.hypot(S.haus[0] - spieler.position.x, S.haus[1] - spieler.position.z) < 6 && nacht()) return schlafenStart();
  if (hoehe(spieler.position.x, spieler.position.z) > 1.5 && Math.random() < .55){ gib("faser", 1); xp("sammeln", 1); } else meldung("Nichts gefunden – versuch es nochmal.");
}
function wackeln(o){ o.wackel = .3; }
const fallend = [];
function faellen(o){ o.hp = null; const n = 3 + Math.floor(stufe("holz") / 2) + (S.werkz.steinaxt ? 1 : 0); gib("holz", n); if (Math.random() < .7) gib("setzling", 1); xp("holz", 4); ton("sieg");
  const alt = o.mesh; fallend.push({m:alt, t:0, rich:spieler.rotation.y}); o.mesh = null; o.zustand = "stumpf"; o.zeit = 0; modell(o); speichern(); }
function angelStart(){ angeln = {t:0, wann:2 + Math.random() * 5, biss:false}; meldung("🎣 Ausgeworfen … warte auf einen Biss!"); ton("zug"); }
function fang(){ const s = stufe("angeln"), r = Math.random(); const art = r < .06 + s * .01 ? "goldfisch" : "fisch"; gib(art, 1); xp("angeln", art === "goldfisch" ? 10 : 4); angeln = null; meldung(art === "goldfisch" ? "✨ Ein seltener Goldfisch!" : "🐟 Gefangen!"); speichern(); }
function schlafenStart(){ schlafen = 3; meldung("💤 Gute Nacht …"); ton("ende"); }

/* ---------- Spiel-Schleife ---------- */
let letzt = 0, zeitSpeichern = 0;
const v3 = new T.Vector3(), farbTag = {himmelO:new T.Color(0x4FA8E8), himmelU:new T.Color(0xCFEFFF), nachtO:new T.Color(0x0B1033), nachtU:new T.Color(0x2B3566), abendU:new T.Color(0xFFB077)};
function frame(t){ const dt = Math.min(.05, (t - (letzt || t)) / 1000); letzt = t;
  // Zeit & Status
  const tempo = schlafen ? 12 : 1; S.zeit += dt * tempo; if (S.zeit >= TAG){ S.zeit -= TAG; S.tag++; meldung("☀️ Tag " + S.tag + " beginnt!"); }
  if (schlafen){ schlafen -= dt; S.status.energie = Math.min(100, S.status.energie + dt * 25); const f = S.zeit / TAG; if (schlafen <= 0 && (f > .2 && f < .6)){ schlafen = 0; meldung("☀️ Ausgeschlafen!"); } else if (schlafen <= 0) schlafen = .5; }
  const st = S.status, lauf = !schlafen && (Math.hypot(stick.x, stick.y) > .1 || ["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].some(k => tasten.has(k)));
  st.hunger = Math.max(0, st.hunger - dt * tempo * .055); st.durst = Math.max(0, st.durst - dt * tempo * .075); if (!schlafen) st.energie = Math.max(0, st.energie - dt * (lauf && tasten.has("shift") ? .12 : .03));
  if (st.hunger <= 0 || st.durst <= 0) st.leben = Math.max(0, st.leben - dt * .5); else if (st.hunger > 60 && st.durst > 60) st.leben = Math.min(100, st.leben + dt * .3);
  if (st.leben <= 0){ st.leben = 40; st.hunger = Math.max(st.hunger, 40); st.durst = Math.max(st.durst, 40); const h = S.haus || S.start || [0, 20]; spieler.position.set(h[0] + 3, hoehe(h[0] + 3, h[1] + 3), h[1] + 3); meldung("😵 Du bist umgekippt und am Lager aufgewacht. Iss und trink genug!"); ton("verloren"); }
  // Bewegung
  let ix = (tasten.has("d") || tasten.has("arrowright") ? 1 : 0) - (tasten.has("a") || tasten.has("arrowleft") ? 1 : 0) + stick.x, iz = (tasten.has("s") || tasten.has("arrowdown") ? 1 : 0) - (tasten.has("w") || tasten.has("arrowup") ? 1 : 0) + stick.y;
  const l = Math.hypot(ix, iz); if (l > 1){ ix /= l; iz /= l; }
  if (l > .1 && !schlafen){ if (angeln){ angeln = null; } const tempoL = (tasten.has("shift") || Math.hypot(stick.x, stick.y) > .95 ? 9 : 5.5) * (st.energie < 10 ? .6 : 1);
    const dx = (ix * Math.cos(kamYaw) + iz * Math.sin(kamYaw)) * tempoL * dt, dz = (-ix * Math.sin(kamYaw) + iz * Math.cos(kamYaw)) * tempoL * dt;
    const nx = spieler.position.x + dx, nz = spieler.position.z + dz;
    const frei = (x, z) => hoehe(x, z) > -1.2 && Math.abs(x) < GR / 2 - 5 && Math.abs(z) < GR / 2 - 5 && !objekte.some(o => o.zustand !== "weg" && o.zustand !== "setzling" && o.typ !== "busch" && Math.hypot(o.x - x, o.z - z) < (o.typ === "haus" ? 3.4 : o.typ === "stein" ? 1.5 : o.typ === "feuer" ? 1 : o.zustand === "stumpf" ? .8 : .9));
    if (frei(nx, nz)){ spieler.position.x = nx; spieler.position.z = nz; } else if (frei(nx, spieler.position.z)) spieler.position.x = nx; else if (frei(spieler.position.x, nz)) spieler.position.z = nz;
    const ziel = Math.atan2(dx, dz); let d = ziel - spieler.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); spieler.rotation.y += d * Math.min(1, dt * 12); }
  const bodenY = Math.max(hoehe(spieler.position.x, spieler.position.z), -1.2); spieler.position.y += (bodenY - spieler.position.y) * Math.min(1, dt * 15);
  // Animation Figur
  const ph = t / 1000 * (tasten.has("shift") ? 14 : 10), sw = lauf ? Math.sin(ph) * .7 : 0;
  teile.beinL.rotation.x = sw; teile.beinR.rotation.x = -sw; teile.armL.rotation.x = -sw * .8; teile.armR.rotation.x = schlag > 0 ? -2.2 + (.35 - schlag) * 7 : angeln ? -1.1 : sw * .8; schlag = Math.max(0, schlag - dt);
  teile.axt.visible = !angeln && !!ziel && ziel.typ !== "busch" && ziel.typ !== "feuer"; teile.angel.visible = !!angeln;
  // Ziel & Angeln
  ziel = naechstesZiel(); if (angeln){ angeln.t += dt; if (!angeln.biss && angeln.t > angeln.wann){ angeln.biss = true; angeln.bissT = 0; ton("punkt"); } if (angeln.biss){ angeln.bissT += dt; if (angeln.bissT > 1.1 - Math.min(.4, stufe("angeln") * .05)){ angeln = null; meldung("Der Fisch ist entwischt! Schneller ziehen. 🐟"); ton("fehler"); } } }
  $("#wh-aktion").textContent = aktionsText(); $("#wh-aktion").classList.toggle("eilig", !!(angeln && angeln.biss));
  // Wachstum
  objekte.forEach(o => { if (o.zustand === "setzling"){ o.zeit += dt * tempo; if (Math.floor(o.zeit) % 20 === 0 && Math.floor(o.zeit - dt * tempo) % 20 !== 0) modell(o); if (o.zeit > TAG * 1.5){ o.zustand = "voll"; o.zeit = 0; modell(o); } }
    else if (o.zustand === "stumpf"){ o.zeit += dt * tempo; if (o.zeit > TAG * 2){ o.zustand = "setzling"; o.zeit = 0; modell(o); } }
    else if ((o.typ === "busch" && o.zustand === "leer") || (o.typ === "stein" && o.zustand === "weg")){ o.zeit += dt * tempo; if (o.zeit > TAG * (o.typ === "stein" ? 2 : .8)){ o.zustand = "voll"; o.zeit = 0; o.hp = null; modell(o); } }
    if (o.wackel > 0 && o.mesh){ o.wackel -= dt; o.mesh.rotation.z = Math.sin(o.wackel * 50) * o.wackel * .15; }
    if (o.typ === "feuer" && o.mesh){ const f = o.mesh.getObjectByName("flamme"), f2 = o.mesh.getObjectByName("flamme2"), li = o.mesh.getObjectByName("licht"); const k = 1 + Math.sin(t / 90) * .12 + Math.sin(t / 37) * .06; f.scale.set(k, k * 1.1, k); f2.scale.set(k, k, k); li.intensity = 2.2 + Math.sin(t / 60) * .5; } });
  for (let i = fallend.length - 1; i >= 0; i--){ const f = fallend[i]; f.t += dt; f.m.rotation.x = Math.min(1.5, f.t * f.t * 2.2); if (f.t > 1.6){ f.m.position.y -= dt * 3; } if (f.t > 2.6){ objGruppe.remove(f.m); fallend.splice(i, 1); } }
  // Tag/Nacht
  const f = S.zeit / TAG, w = f * Math.PI * 2 - Math.PI / 2 + .9, hoch = Math.sin(w);
  const sp = spieler.position; v3.set(Math.cos(w) * 120, hoch * 140, 40); sonne.position.copy(sp).add(v3.clone().normalize().multiplyScalar(90)); sonne.target.position.copy(sp);
  const tag = Math.max(0, Math.min(1, hoch * 2.5 + .3)); sonne.intensity = 1.7 * tag + .4 * (1 - tag); hemi.intensity = .45 + .45 * tag; if (tag > .05) sonne.color.setHSL(.1, .6, .55 + .35 * tag); else sonne.color.setHSL(.62, .5, .75);
  const abend = Math.max(0, 1 - Math.abs(hoch) * 4) * (tag > .05 ? 1 : 0);
  himmelMat.uniforms.oben.value.copy(farbTag.nachtO).lerp(farbTag.himmelO, tag); himmelMat.uniforms.unten.value.copy(farbTag.nachtU).lerp(farbTag.himmelU, tag).lerp(farbTag.abendU, abend * .6);
  scene.fog.color.copy(himmelMat.uniforms.unten.value); renderer.toneMappingExposure = .9 + .2 * tag;
  sonnenScheibe.position.copy(sp).add(v3.clone().normalize().multiplyScalar(800)); mondScheibe.position.copy(sp).sub(v3.clone().normalize().multiplyScalar(800)); sterne.material.opacity = Math.max(0, 1 - tag * 2); sterne.position.copy(sp); himmel.position.copy(sp);
  // Wasser & Wolken
  const wp = wGeo.attributes.position; for (let i = 0; i < wp.count; i++){ const x = wBasis[i * 3], z = wBasis[i * 3 + 2]; wp.setY(i, Math.sin(x * .05 + t / 900) * .25 + Math.cos(z * .06 + t / 1100) * .25); } wp.needsUpdate = true; wGeo.computeVertexNormals();
  wolken.children.forEach((c, i) => { c.position.x += dt * (1 + i % 3); if (c.position.x > 400) c.position.x = -400; });
  // Kamera
  const kx = sp.x + Math.sin(kamYaw) * Math.cos(kamPitch) * kamAbst, kz = sp.z + Math.cos(kamYaw) * Math.cos(kamPitch) * kamAbst; let ky = sp.y + 2 + Math.sin(kamPitch) * kamAbst; ky = Math.max(ky, hoehe(kx, kz) + 1.5);
  cam.position.lerp(v3.set(kx, ky, kz), Math.min(1, dt * 8)); cam.lookAt(sp.x, sp.y + 2, sp.z);
  if (Math.floor(t / 500) !== Math.floor((t - dt * 1000) / 500)){ objekte.forEach(o => { if (o.mesh) o.mesh.visible = Math.hypot(o.x - sp.x, o.z - sp.z) < (handy ? 120 : 170); }); hud(); if ($("#wh-craft").open) craftListe(); }
  zeitSpeichern += dt; if (zeitSpeichern > 10){ zeitSpeichern = 0; speichern(); }
  renderer.render(scene, cam); requestAnimationFrame(frame); }

/* ---------- Größe ---------- */
function groesse(){ const vb = document.documentElement.classList.contains("gh-vollbild"); const w = vb ? window.innerWidth : wrap.clientWidth; const h = vb ? Math.max(260, window.innerHeight - wrap.getBoundingClientRect().top - 4) : Math.max(340, Math.min(window.innerHeight * .72, w * .62));
  wrap.style.height = h + "px"; renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px"; cam.aspect = w / h; cam.updateProjectionMatrix(); }
window.addEventListener("resize", groesse); new MutationObserver(() => setTimeout(groesse, 60)).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});
$("#wh-craft").addEventListener("toggle", () => { if ($("#wh-craft").open) craftListe(); });
$("#wh-neu").onclick = () => { const b = $("#wh-neu"); if (b.dataset.s !== "1"){ b.dataset.s = "1"; b.textContent = "Wirklich neu anfangen?"; setTimeout(() => { b.dataset.s = ""; b.textContent = "🔄 Neues Spiel"; }, 3000); return; } localStorage.removeItem(KEY); location.reload(); };
window.addEventListener("beforeunload", speichern); document.addEventListener("visibilitychange", () => { if (document.hidden) speichern(); });
if (location.hash === "#test") window.__wh = {S:() => S, spieler, objekte, aktion, ziel:() => ziel};
groesse(); hud(); meldung(S.tag === 1 && S.zeit < TAG * .32 ? "🏝️ Willkommen auf der Insel! Sammle Holz und Steine und bau dir eine Axt." : "Willkommen zurück – Tag " + S.tag + "!"); requestAnimationFrame(frame);
})();
