/* Wildherz (Arbeitstitel) – Überleben, Bauen und Freundschaft auf einer Insel. 3D mit three.js, alles im Browser.
   Online gemeinsam spielen über assets/netz.js (GHNetz, Art „welt“). */
(function(){
"use strict";
const T = window.THREE, $ = s => document.querySelector(s);
const ton = n => { if (window.GHTon) GHTon(n); };
const tonAn = () => { try { return localStorage.getItem("gh-ton") === "1"; } catch(e){ return false; } };
const wrap = $("#welt"), KEY = "gh-wildherz";
const handy = matchMedia("(pointer: coarse)").matches;
const NETZ = () => !!(window.GHNetz && GHNetz.aktiv), GAST = () => NETZ() && !GHNetz.host;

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
const NEBEL_N = 70, NEBEL_F = handy ? 125 : 175;
const scene = new T.Scene(); scene.fog = new T.Fog(0xBFE3F5, NEBEL_N, NEBEL_F);
const cam = new T.PerspectiveCamera(60, 1, .3, 1200);
const hemi = new T.HemisphereLight(0xCFEFFF, 0x5B7A3A, .85); scene.add(hemi);
const sonne = new T.DirectionalLight(0xFFF2D6, 1.6); sonne.castShadow = true; sonne.shadow.mapSize.set(handy ? 1024 : 2048, handy ? 1024 : 2048);
Object.assign(sonne.shadow.camera, {left:-45, right:45, top:45, bottom:-45, near:1, far:220}); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = .03; scene.add(sonne, sonne.target);
// Himmel
const himmelMat = new T.ShaderMaterial({side:T.BackSide, depthWrite:false, uniforms:{oben:{value:new T.Color(0x4FA8E8)}, unten:{value:new T.Color(0xCFEFFF)}},
  vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader:"uniform vec3 oben; uniform vec3 unten; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6 + .2, 0.0, 1.0); gl_FragColor = vec4(mix(unten, oben, h), 1.0); }"});
const himmel = new T.Mesh(new T.SphereGeometry(900, 32, 16), himmelMat); scene.add(himmel);
function glanzTextur(innen, aussen){ const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, innen); r.addColorStop(.25, innen); r.addColorStop(1, aussen); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const sonnenScheibe = new T.Sprite(new T.SpriteMaterial({map:glanzTextur("rgba(255,250,220,1)", "rgba(255,200,120,0)"), blending:T.AdditiveBlending, fog:false, depthWrite:false})); sonnenScheibe.scale.set(260, 260, 1); scene.add(sonnenScheibe);
const mondScheibe = new T.Sprite(new T.SpriteMaterial({map:glanzTextur("rgba(235,242,255,1)", "rgba(150,170,255,0)"), blending:T.AdditiveBlending, fog:false, depthWrite:false})); mondScheibe.scale.set(110, 110, 1); scene.add(mondScheibe);
const sterne = (() => { const g = new T.BufferGeometry(), p = []; const r = rng(9); for (let i = 0; i < 700; i++){ const a = r() * 6.283, b = r() * 1.3 + .1; p.push(Math.cos(a) * Math.cos(b) * 850, Math.sin(b) * 850, Math.sin(a) * Math.cos(b) * 850); } g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); return new T.Points(g, new T.PointsMaterial({color:0xffffff, size:2.2, sizeAttenuation:false, transparent:true, opacity:0, fog:false})); })(); scene.add(sterne);

// Gelände
const SEG = handy ? 150 : 200;
const gGeo = new T.PlaneGeometry(GR, GR, SEG, SEG); gGeo.rotateX(-Math.PI / 2);
const pos = gGeo.attributes.position, farben = [];
const cSand = new T.Color(0xE9D7A2), cNass = new T.Color(0xC9AE7A), cGras = new T.Color(0x6DBB4F), cGras2 = new T.Color(0x4E9A3C), cFels = new T.Color(0x8D8A84);
for (let i = 0; i < pos.count; i++){ const x = pos.getX(i), z = pos.getZ(i), h = hoehe(x, z); pos.setY(i, h); const c = new T.Color(); const n = fbm(x * .08, z * .08);
  if (h < .9) c.copy(cSand).lerp(cNass, Math.max(0, Math.min(1, (.6 - h) * 1.4))); else if (h < 1.6) c.copy(cSand).lerp(cGras, (h - .9) / .7); else if (h < 13) c.copy(cGras).lerp(cGras2, n); else if (h < 17) c.copy(cGras2).lerp(cFels, (h - 13) / 4); else c.copy(cFels).lerp(new T.Color(0xB5B1AA), n);
  if (h < -.5) c.lerp(new T.Color(0xB79C6A), .5); farben.push(c.r, c.g, c.b); }
gGeo.setAttribute("color", new T.Float32BufferAttribute(farben, 3)); gGeo.computeVertexNormals();
const gelaende = new T.Mesh(gGeo, new T.MeshLambertMaterial({vertexColors:true, flatShading:true})); gelaende.receiveShadow = true; scene.add(gelaende);

// Wasser: Wellen im Shader, Farbe nach Wassertiefe, Schaum an der Küste, Sonnenglanz
const HM = 256, hmDaten = new Uint8Array(HM * HM);
for (let j = 0; j < HM; j++) for (let i = 0; i < HM; i++){ const h = hoehe((i / (HM - 1) - .5) * GR, (j / (HM - 1) - .5) * GR); hmDaten[j * HM + i] = Math.max(0, Math.min(255, Math.round((h + 12) * 10))); }
const hmTex = new T.DataTexture(hmDaten, HM, HM, T.RedFormat, T.UnsignedByteType); hmTex.magFilter = hmTex.minFilter = T.LinearFilter; hmTex.needsUpdate = true;
const wasserMat = new T.ShaderMaterial({transparent:true, depthWrite:false,
  uniforms:{zeit:{value:0}, hm:{value:hmTex}, gr:{value:GR}, sonneDir:{value:new T.Vector3(0, 1, 0)}, sonneFarbe:{value:new T.Color(0xFFF2D6)}, himmelFarbe:{value:new T.Color(0xCFEFFF)}, tief:{value:new T.Color(0x0B4F8A)}, flach:{value:new T.Color(0x34C3C9)},
    nebelFarbe:{value:new T.Color(0xBFE3F5)}, nebelNah:{value:NEBEL_N}, nebelFern:{value:NEBEL_F}, licht:{value:1}, camPos:{value:new T.Vector3()}, glanz:{value:1}},
  vertexShader:`uniform float zeit; varying vec3 vW; varying vec3 vN;
    float welle(vec2 p){ return sin(p.x*.05+zeit*1.1)*.22 + cos(p.y*.06+zeit*.9)*.22 + sin((p.x+p.y)*.11+zeit*1.7)*.07; }
    void main(){ vec4 w = modelMatrix*vec4(position,1.0); w.y += welle(w.xz); float e = .7;
      float hx = welle(w.xz+vec2(e,0.))-welle(w.xz-vec2(e,0.)); float hz = welle(w.xz+vec2(0.,e))-welle(w.xz-vec2(0.,e));
      vN = normalize(vec3(-hx, 2.0*e, -hz)); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform float zeit; uniform sampler2D hm; uniform float gr; uniform vec3 sonneDir; uniform vec3 sonneFarbe; uniform vec3 himmelFarbe; uniform vec3 tief; uniform vec3 flach;
    uniform vec3 nebelFarbe; uniform float nebelNah; uniform float nebelFern; uniform float licht; uniform vec3 camPos; uniform float glanz; varying vec3 vW; varying vec3 vN;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float rausch(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
    void main(){
      float h = texture2D(hm, vW.xz/gr + .5).r*25.5 - 12.0; float tiefe = max(0.0, vW.y - h);
      vec3 n = normalize(vN + vec3(rausch(vW.xz*.8+zeit*.7)-.5, 0., rausch(vW.xz*.8-zeit*.6+9.)-.5)*.3);
      vec3 v = normalize(camPos - vW); float fres = pow(1.0-max(dot(n,v),0.0), 3.0);
      vec3 farbe = mix(flach, tief, smoothstep(.3, 7.0, tiefe));
      farbe = mix(farbe, himmelFarbe, fres*.55) * (.3 + .7*licht);
      vec3 r = reflect(-sonneDir, n); float spec = pow(max(dot(r,v),0.0), 140.0)*2.2*glanz + pow(max(dot(r,v),0.0), 18.0)*.12*glanz;
      farbe += sonneFarbe*spec;
      float schaum = smoothstep(.6, 0.0, tiefe)*(.5+.5*rausch(vW.xz*2.2+zeit*.9));
      schaum += smoothstep(.15, 0.0, abs(tiefe - 1.0 - sin(zeit*1.2 + vW.x*.04 + vW.z*.03)*.35))*.4*rausch(vW.xz*3.0 - zeit);
      farbe = mix(farbe, vec3(.95)*(.35+.65*licht), clamp(schaum, 0.0, .9));
      float alpha = max(mix(.5, .94, smoothstep(0.0, 3.5, tiefe)), schaum);
      float f = smoothstep(nebelNah, nebelFern, length(camPos - vW));
      gl_FragColor = vec4(mix(farbe, nebelFarbe, f), mix(alpha, 1.0, f));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
const wasser = new T.Mesh(new T.PlaneGeometry(1400, 1400, handy ? 90 : 140, handy ? 90 : 140).rotateX(-Math.PI / 2), wasserMat); wasser.renderOrder = 2; scene.add(wasser);
// Wolken
const wolkenMat = new T.MeshLambertMaterial({color:0xffffff, flatShading:true, transparent:true, opacity:.92});
const wolken = new T.Group(); { const r = rng(3); for (let i = 0; i < 22; i++){ const w = new T.Group(); for (let k = 0; k < 4; k++){ const s = new T.Mesh(new T.IcosahedronGeometry(6 + r() * 6, 0), wolkenMat); s.position.set(k * 7 - 10, r() * 3, r() * 6); s.scale.y = .6; w.add(s); } w.position.set((r() - .5) * 700, 70 + r() * 30, (r() - .5) * 700); wolken.add(w); } } scene.add(wolken);
// Regen
const REGEN_N = handy ? 700 : 1400, regenGeo = new T.BufferGeometry(), regenPos = new Float32Array(REGEN_N * 6);
regenGeo.setAttribute("position", new T.BufferAttribute(regenPos, 3)); const regen = new T.LineSegments(regenGeo, new T.LineBasicMaterial({color:0xB9D3EA, transparent:true, opacity:.5, fog:false})); regen.frustumCulled = false; regen.visible = false; scene.add(regen);
let regenInit = false;
// Glühwürmchen
const GLUEH_N = 90, gluehGeo = new T.BufferGeometry(), gluehPos = new Float32Array(GLUEH_N * 3), gluehBasis = [];
gluehGeo.setAttribute("position", new T.BufferAttribute(gluehPos, 3));
const glueh = new T.Points(gluehGeo, new T.PointsMaterial({map:glanzTextur("rgba(230,255,140,1)", "rgba(200,255,90,0)"), size:.7, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false})); glueh.frustumCulled = false; scene.add(glueh);

/* ---------- Spielstand ---------- */
const TAG = 480; // Sekunden pro Spieltag
let S;
function startPunkt(){ for (let r = 60; r < 200; r += 4) for (let a = 0; a < 6.28; a += .2){ const x = Math.cos(a) * r, z = Math.sin(a) * r, h = hoehe(x, z); if (h > 2.2 && h < 5 && hoehe(x * 1.08, z * 1.08) < 1.5) return [x * .97, z * .97]; } return [0, 20]; }
function neuesSpiel(){ const sp = startPunkt(); S = {zeit:TAG * .1, tag:1, x:sp[0], z:sp[1], start:sp, status:{hunger:90, durst:90, energie:100, leben:100}, inv:{}, werkz:{}, xp:{holz:0, angeln:0, sammeln:0, bauen:0}, objekte:null}; }
try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){}
if (!S) neuesSpiel();
S.zz = S.zz || {}; S.aufgabe = S.aufgabe || 0; S.wetter = S.wetter || {art:"klar", t:200}; S.hasen = S.hasen || 0;
let gast = null; // Sicherung der eigenen Insel, solange man Gast auf einer fremden Insel ist
function ser(o){ return [o.typ, +o.x.toFixed(1), +o.z.toFixed(1), o.zustand, Math.round(o.zeit || 0), o.hp, o.inhalt || null]; }
function speichern(){ S.x = spieler.position.x; S.z = spieler.position.z; let daten = S;
  if (gast) daten = Object.assign({}, S, {objekte:gast.objekte, x:gast.x, z:gast.z, haus:gast.haus, zeit:gast.zeit, tag:gast.tag, wetter:gast.wetter});
  else S.objekte = objekte.map(ser);
  try { localStorage.setItem(KEY, JSON.stringify(daten)); } catch(e){} }

/* ---------- Objekte ---------- */
const lam = (c, extra) => new T.MeshLambertMaterial(Object.assign({color:c, flatShading:true}, extra || {}));
const MAT = {stamm:lam(0x7A5230), laub:[0x3F9E47, 0x4CAF50, 0x5DBB4F, 0x6FC35B].map(c => lam(c)), tanne:lam(0x2E7D4F), stein:lam(0x9A968F), fels:lam(0x6E6A64), busch:lam(0x3E8E41), beere:lam(0xD62845), stumpf:lam(0x9B6B3D), setz:lam(0x7BC86C),
  feuer:new T.MeshBasicMaterial({color:0xFF9A2E}), glut:new T.MeshBasicMaterial({color:0xFFD54A}), erde:lam(0x6B4423), karotte:lam(0xF28C28), blatt:lam(0x4CAF50), holz:lam(0xA8743F), dach:lam(0x8E3B2A), dunkel:new T.MeshBasicMaterial({color:0x0B0B0F}),
  eisen:lam(0xC8743C), kohle:lam(0x1F1F22), weiss:lam(0xF4F1EA), rot:lam(0xD62828), orange:lam(0xF59E0B), metall:lam(0x8E949C)};
const box = (w, h, d, m, x, y, z, g, schatten) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (schatten !== false) b.castShadow = true; g.add(b); return b; };
function baumModell(o){ const g = new T.Group(), s = o.s || 1;
  if (o.zustand === "weg") return g;
  if (o.zustand === "stumpf"){ const st = new T.Mesh(new T.CylinderGeometry(.55, .7, .7, 7), MAT.stumpf); st.position.y = .35; st.castShadow = true; g.add(st); return g; }
  if (o.zustand === "setzling"){ const k = Math.min(1, (o.zeit || 0) / (TAG * 1.5)); const st = new T.Mesh(new T.CylinderGeometry(.06, .1, 1 + k, 5), MAT.stamm); st.position.y = (1 + k) / 2; g.add(st); const l = new T.Mesh(new T.IcosahedronGeometry(.45 + k * .8, 0), MAT.setz); l.position.y = 1.2 + k; l.castShadow = true; g.add(l); return g; }
  const stamm = new T.Mesh(new T.CylinderGeometry(.35 * s, .55 * s, 4 * s, 7), MAT.stamm); stamm.position.y = 2 * s; stamm.castShadow = true; g.add(stamm);
  if (o.typ === "tanne"){ for (let k = 0; k < 3; k++){ const c = new T.Mesh(new T.ConeGeometry((2.8 - k * .7) * s, 3.2 * s, 8), MAT.tanne); c.position.y = (3.4 + k * 1.9) * s; c.castShadow = true; g.add(c); } }
  else { const r = rng(Math.floor(o.x * 31 + o.z * 17)); [[0, 5.2, 0, 2.6], [1.3, 4.5, .4, 1.8], [-1.2, 4.6, -.3, 1.9], [.2, 6.4, -.2, 1.7]].forEach(([dx, dy, dz, rr]) => { const c = new T.Mesh(new T.IcosahedronGeometry(rr * s, 1), MAT.laub[Math.floor(r() * 4)]); c.position.set(dx * s, dy * s, dz * s); c.castShadow = true; g.add(c); });
    if (o.typ === "apfel") for (let k = 0; k < 6; k++){ const a = new T.Mesh(new T.SphereGeometry(.22, 6, 5), MAT.beere); a.position.set((r() - .5) * 4 * s, (4.5 + r() * 2) * s, (r() - .5) * 4 * s); g.add(a); } }
  return g; }
function steinModell(o){ const g = new T.Group(); if (o.zustand === "weg") return g; const r = rng(Math.floor(o.x * 13 + o.z * 7)); for (let k = 0; k < 3; k++){ const m = new T.Mesh(new T.DodecahedronGeometry(.6 + r() * .8, 0), MAT.stein); m.position.set((r() - .5) * 1.4, .4, (r() - .5) * 1.4); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; m.receiveShadow = true; g.add(m); } return g; }
const erzArt = o => (Math.floor(Math.abs(o.x * 7 + o.z * 3)) % 3 === 0) ? "kohle" : "eisenerz";
function erzModell(o){ const g = new T.Group(); if (o.zustand === "weg") return g; const r = rng(Math.floor(o.x * 11 + o.z * 5)), m2 = erzArt(o) === "kohle" ? MAT.kohle : MAT.eisen;
  const fels = new T.Mesh(new T.DodecahedronGeometry(1.1, 0), MAT.fels); fels.position.y = .6; fels.scale.y = .8; fels.castShadow = true; g.add(fels);
  for (let k = 0; k < 7; k++){ const a = new T.Mesh(new T.OctahedronGeometry(.2 + r() * .12, 0), m2); const w = r() * 6.28, h = r() * .8; a.position.set(Math.cos(w) * .95, .3 + h, Math.sin(w) * .95); g.add(a); } return g; }
function buschModell(o){ const g = new T.Group(); const b = new T.Mesh(new T.IcosahedronGeometry(1.1, 1), MAT.busch); b.position.y = .8; b.scale.y = .8; b.castShadow = true; g.add(b); if (o.zustand !== "leer"){ const r = rng(Math.floor(o.x * 7 + o.z * 3)); for (let k = 0; k < 9; k++){ const a = new T.Mesh(new T.SphereGeometry(.14, 6, 5), MAT.beere); const w = r() * 6.28, h = r() * 1.2; a.position.set(Math.cos(w) * 1.05, .5 + h * .6, Math.sin(w) * 1.05); g.add(a); } } return g; }
function feuerModell(){ const g = new T.Group(); for (let k = 0; k < 8; k++){ const s = new T.Mesh(new T.DodecahedronGeometry(.3, 0), MAT.stein); const w = k / 8 * 6.28; s.position.set(Math.cos(w) * .9, .15, Math.sin(w) * .9); g.add(s); }
  for (let k = 0; k < 4; k++){ const h = new T.Mesh(new T.CylinderGeometry(.09, .09, 1.4, 5), MAT.stamm); h.rotation.z = 1.2; h.rotation.y = k * .8; h.position.y = .3; g.add(h); }
  const f = new T.Mesh(new T.ConeGeometry(.45, 1.2, 7), MAT.feuer); f.position.y = .8; f.name = "flamme"; g.add(f); const f2 = new T.Mesh(new T.ConeGeometry(.25, .8, 6), MAT.glut); f2.position.y = .7; f2.name = "flamme2"; g.add(f2);
  const l = new T.PointLight(0xFF9A3D, 2.5, 16, 1.6); l.position.y = 1.5; l.name = "licht"; g.add(l); return g; }
function hausModell(){ const g = new T.Group();
  const w = box(5, 3, 4, MAT.holz, 0, 1.5, 0, g); w.receiveShadow = true; const d = new T.Mesh(new T.ConeGeometry(4.2, 2.4, 4), MAT.dach); d.position.y = 4.2; d.rotation.y = Math.PI / 4; d.scale.z = .85; d.castShadow = true; g.add(d);
  box(1.1, 2, .1, lam(0x5A3A22), 0, 1, 2.02, g); box(.9, .8, .1, new T.MeshBasicMaterial({color:0xFFE29A}), 1.6, 1.8, 2.02, g, false); return g; }
function beetModell(o){ const g = new T.Group(); box(2.6, .3, 2.6, MAT.holz, 0, .15, 0, g); const e = box(2.3, .32, 2.3, MAT.erde, 0, .2, 0, g, false); e.receiveShadow = true;
  if (o.zustand === "saat" || o.zustand === "reif"){ const k = o.zustand === "reif" ? 1 : Math.min(1, (o.zeit || 0) / (TAG * .5)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++){ const x = -.7 + i * .7, z = -.7 + j * .7;
    const bl = new T.Mesh(new T.ConeGeometry(.12 + k * .1, .3 + k * .6, 4), MAT.blatt); bl.position.set(x, .45 + k * .3, z); g.add(bl);
    if (o.zustand === "reif"){ const ka = new T.Mesh(new T.ConeGeometry(.13, .45, 6), MAT.karotte); ka.rotation.x = Math.PI; ka.position.set(x, .42, z); g.add(ka); } } }
  return g; }
function stallModell(){ const g = new T.Group(); box(3, 1.8, 2.2, MAT.holz, 0, .9, 0, g); const d = new T.Mesh(new T.ConeGeometry(2.4, 1.3, 4), MAT.dach); d.position.y = 2.4; d.rotation.y = Math.PI / 4; d.scale.z = .75; d.castShadow = true; g.add(d);
  box(.7, .7, .1, MAT.dunkel, 0, .45, 1.11, g, false); for (let i = 0; i < 6; i++) box(.08, .7, .08, MAT.holz, -2.5 + i * .2 + (i > 2 ? 4.4 : 0), .35, 1.6, g); return g; }
function ofenModell(){ const g = new T.Group(); const k = new T.Mesh(new T.CylinderGeometry(1, 1.25, 2.2, 8), MAT.fels); k.position.y = 1.1; k.castShadow = true; g.add(k); const s = new T.Mesh(new T.CylinderGeometry(.3, .4, 1.2, 6), MAT.fels); s.position.y = 2.7; g.add(s);
  const o = box(.7, .55, .1, MAT.glut, 0, .55, 1.08, g, false); o.name = "glut"; const l = new T.PointLight(0xFF7A2E, 1.6, 9, 1.8); l.position.set(0, .7, 1.6); l.name = "licht"; g.add(l); return g; }
function kisteModell(){ const g = new T.Group(); box(1.3, .8, .9, MAT.holz, 0, .4, 0, g); box(1.36, .2, .96, lam(0x8A5A2B), 0, .85, 0, g); box(.2, .25, .05, MAT.metall, 0, .65, .47, g, false); return g; }
function hoehleModell(){ const g = new T.Group(); const d = new T.Mesh(new T.SphereGeometry(6.5, 11, 7, 0, Math.PI * 2, 0, Math.PI / 2), MAT.fels); d.scale.y = .85; d.castShadow = true; d.receiveShadow = true; g.add(d);
  const m = new T.Mesh(new T.CircleGeometry(2.6, 12, 0, Math.PI), MAT.dunkel); m.position.set(0, .05, 6.05); g.add(m); m.scale.y = 1.3;
  const r = rng(42); for (let i = 0; i < 9; i++){ const s = new T.Mesh(new T.DodecahedronGeometry(.6 + r() * 1.1, 0), MAT.fels); const w = r() * 6.28; s.position.set(Math.cos(w) * (5.5 + r() * 2), .3, Math.sin(w) * (5.5 + r() * 2)); s.castShadow = true; g.add(s); }
  return g; }
const objGruppe = new T.Group(); scene.add(objGruppe);
let objekte = [];
const neueId = () => "n" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
const nachId = id => objekte.find(o => o.id === id);
function objektErzeugen(typ, x, z, zustand, zeit, hp, inhalt, id){ const o = {id:id || neueId(), typ, x, z, zustand:zustand || "voll", zeit:zeit || 0, hp:hp === undefined ? null : hp, inhalt:inhalt || (typ === "kiste" ? {} : null), s:.85 + ((x * 7 + z * 13) % 1 + 1) % 1 * .4}; o.y = hoehe(x, z); modell(o); objekte.push(o); if (typ === "stall") huehnerFuer(o); return o; }
const MODELL = {stein:steinModell, busch:buschModell, feuer:feuerModell, haus:hausModell, beet:beetModell, stall:stallModell, ofen:ofenModell, kiste:kisteModell, hoehle:hoehleModell, erz:erzModell};
function modell(o){ if (o.mesh) objGruppe.remove(o.mesh); const m = (MODELL[o.typ] || baumModell)(o); m.position.set(o.x, o.y, o.z); m.rotation.y = o.typ === "hoehle" ? (o.hp || 0) : (o.x * 3.1 + o.z) % 6.28; objGruppe.add(m); o.mesh = m; }
function weltErzeugen(){ const r = rng(123); const liste = [];
  for (let i = 0; i < 2600 && liste.length < 420; i++){ const x = (r() - .5) * 330, z = (r() - .5) * 330, h = hoehe(x, z); if (h < 1.8 || h > 15 || Math.hypot(x, z - 20) < 12) continue; const n = fbm(x * .03 + 50, z * .03);
    const typ = n > .58 ? (h > 9 ? "tanne" : "laub") : n > .5 ? (r() < .5 ? "laub" : "busch") : r() < .12 ? "stein" : r() < .25 ? (r() < .3 ? "apfel" : "laub") : null; if (!typ) continue;
    if (liste.some(o => Math.hypot(o[1] - x, o[2] - z) < (typ === "busch" ? 3 : 4.5)) || Math.hypot(x - S.x, z - S.z) < 8) continue; liste.push([typ, x, z]); }
  for (let i = 0; i < 600 && liste.filter(o => o[0] === "stein").length < 70; i++){ const x = (r() - .5) * 330, z = (r() - .5) * 330, h = hoehe(x, z); if (h > 1 && h < 22 && !liste.some(o => Math.hypot(o[1] - x, o[2] - z) < 4)) liste.push(["stein", x, z]); }
  return liste; }
// Höhle: an einem Berghang, Öffnung zeigt bergab
function hoehlePlatz(){ let best = null; for (let r = 20; r < 170; r += 3) for (let a = 0; a < 6.28; a += .09){ const x = Math.cos(a) * r, z = Math.sin(a) * r, h = hoehe(x, z); if (h < 9 || h > 15) continue;
  let tief = null; for (let w = 0; w < 6.28; w += .4){ const hh = hoehe(x + Math.sin(w) * 10, z + Math.cos(w) * 10); if (!tief || hh < tief.h) tief = {h:hh, w}; }
  const ab = h - tief.h; if (ab > 3 && (!best || ab > best.ab)) best = {x, z, w:tief.w, ab}; if (best && best.ab > 5) return best; } return best || {x:0, z:0, w:0}; }
function hoehleErgaenzen(){ if (objekte.some(o => o.typ === "hoehle")) return; const p = hoehlePlatz(); objekte.filter(o => Math.hypot(o.x - p.x, o.z - p.z) < 16).forEach(o => { o.zustand = "weg"; modell(o); });
  objektErzeugen("hoehle", p.x, p.z, "voll", 0, p.w); const r = rng(77);
  for (let i = 0; i < 8; i++){ const w = p.w + (r() - .5) * 2.4, d = 8.5 + r() * 5; const x = p.x + Math.sin(w) * d, z = p.z + Math.cos(w) * d; if (hoehe(x, z) > 1.5) objektErzeugen("erz", x, z); } }

/* ---------- Spielfiguren ---------- */
function figur(hemdFarbe, haarFarbe){ const g = new T.Group(), teile = {};
  const haut = lam(0xF2C9A0), hemd = lam(hemdFarbe), hose = lam(0x6B4A2E), haar = lam(haarFarbe || 0x5A3A22), schuh = lam(0x2B2B2B);
  const b = (w, h, d, m, x, y, z, name, parent) => { const k = box(w, h, d, m, x, y, z, parent || g); if (name) teile[name] = k; return k; };
  const gelenk = (x, y, z, name) => { const j = new T.Group(); j.position.set(x, y, z); g.add(j); teile[name] = j; return j; };
  const bl = gelenk(-.22, 1.0, 0, "beinL"), br = gelenk(.22, 1.0, 0, "beinR"); b(.3, 1, .34, hose, 0, -.5, 0, null, bl); b(.3, 1, .34, hose, 0, -.5, 0, null, br); b(.32, .18, .48, schuh, 0, -.96, .07, null, bl); b(.32, .18, .48, schuh, 0, -.96, .07, null, br);
  b(.8, 1, .45, hemd, 0, 1.5, 0, "koerper");
  const al = gelenk(-.52, 1.95, 0, "armL"), ar = gelenk(.52, 1.95, 0, "armR"); b(.24, .9, .28, hemd, 0, -.4, 0, null, al); b(.24, .9, .28, hemd, 0, -.4, 0, null, ar); b(.22, .22, .24, haut, 0, -.92, 0, null, al); b(.22, .22, .24, haut, 0, -.92, 0, "hand", ar);
  b(.62, .62, .6, haut, 0, 2.38, 0, "kopf"); b(.66, .22, .64, haar, 0, 2.67, -.02); b(.66, .4, .14, haar, 0, 2.5, -.3);
  [-.14, .14].forEach(x => b(.09, .11, .02, new T.MeshBasicMaterial({color:0x1E1E1E}), x, 2.42, .31));
  const axt = new T.Group(); const stiel = new T.Mesh(new T.CylinderGeometry(.04, .04, 1, 5), MAT.stamm); stiel.position.y = -.4; axt.add(stiel); const klinge = new T.Mesh(new T.BoxGeometry(.06, .3, .35), lam(0xA0A4AA)); klinge.position.set(0, 0, .16); axt.add(klinge); axt.position.set(0, -.95, .2); axt.rotation.x = Math.PI / 2; ar.add(axt); teile.axt = axt; teile.klinge = klinge;
  const angel = new T.Group(); const rute = new T.Mesh(new T.CylinderGeometry(.025, .035, 2.6, 5), lam(0x8B5A2B)); rute.position.y = 1.2; angel.add(rute); angel.position.set(0, -.95, .1); angel.rotation.x = 1.0; ar.add(angel); teile.angel = angel;
  teile.hemd = hemd; return {g, teile}; }
const ich = figur(0x2F6FD6), spieler = ich.g, teile = ich.teile;
scene.add(spieler); spieler.position.set(S.x, hoehe(S.x, S.z), S.z);
const laterne = new T.PointLight(0xFFD08A, 0, 15, 1.5); laterne.position.set(.6, 2.2, .4); spieler.add(laterne);
function textSprite(text, emoji){ const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
  if (!emoji){ g.font = "bold 30px system-ui,sans-serif"; const w = Math.min(250, g.measureText(text).width + 24); g.fillStyle = "rgba(11,31,69,.75)"; g.beginPath(); g.roundRect((256 - w) / 2, 10, w, 44, 22); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 33); }
  else { g.font = "52px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 34); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({map:t, depthTest:false, transparent:true})); s.scale.set(4, 1, 1); s.renderOrder = 5; return s; }

/* ---------- Tiere ---------- */
const tiere = [];
function haseModell(){ const g = new T.Group(), fell = lam(0xC9B59A), hell = lam(0xF5EFE6);
  box(.55, .45, .8, fell, 0, .35, 0, g); box(.4, .38, .4, fell, 0, .62, .45, g); box(.1, .45, .06, fell, -.1, 1.0, .4, g); box(.1, .45, .06, fell, .1, 1.0, .4, g); box(.18, .18, .18, hell, 0, .45, -.45, g);
  [-.1, .1].forEach(x => box(.05, .06, .02, MAT.dunkel, x, .68, .66, g, false)); return g; }
function huhnModell(){ const g = new T.Group(); box(.45, .42, .6, MAT.weiss, 0, .45, 0, g); box(.3, .3, .3, MAT.weiss, 0, .78, .28, g); box(.08, .14, .2, MAT.rot, 0, .98, .28, g); box(.1, .08, .14, MAT.orange, 0, .76, .48, g);
  box(.05, .3, .05, MAT.orange, -.1, .15, 0, g); box(.05, .3, .05, MAT.orange, .1, .15, 0, g); box(.3, .25, .2, MAT.weiss, 0, .55, -.35, g); return g; }
function tierNeu(art, x, z, extra){ const g = art === "hase" ? haseModell() : huhnModell(); g.position.set(x, hoehe(x, z), z); scene.add(g); const t = Object.assign({art, g, x, z, zx:x, zz:z, t:Math.random() * 3, hop:0}, extra || {}); tiere.push(t); return t; }
function huehnerFuer(o){ if (o.huehner) return; o.huehner = true; for (let i = 0; i < 3; i++) tierNeu("huhn", o.x + (i - 1) * 1.6, o.z + 3, {heim:o}); }
function hasenErzeugen(){ const r = rng(5150); let n = 0; for (let i = 0; i < 400 && n < 12; i++){ const x = (r() - .5) * 300, z = (r() - .5) * 300, h = hoehe(x, z); if (h > 2 && h < 9){ tierNeu("hase", x, z); n++; } }
  for (let i = 0; i < Math.min(3, S.hasen); i++) tierNeu("hase", S.x + i, S.z - 2, {freund:true}); }

/* ---------- Welt laden ---------- */
if (S.objekte) S.objekte.forEach((a, i) => objektErzeugen(a[0], a[1], a[2], a[3], a[4], a[5], a[6], "w" + i)); else weltErzeugen().forEach(([typ, x, z], i) => objektErzeugen(typ, x, z, null, 0, undefined, null, "w" + i));
hoehleErgaenzen(); hasenErzeugen();
// Gras und Blumen (Deko, instanziert)
(function(){ const r = rng(77), n = handy ? 2500 : 6000, gras = new T.InstancedMesh(new T.ConeGeometry(.12, .7, 3), new T.MeshLambertMaterial({color:0x5DAE45}), n), bl = new T.InstancedMesh(new T.SphereGeometry(.13, 5, 4), new T.MeshBasicMaterial({color:0xffffff}), 600); const m = new T.Matrix4(); let gi = 0, bi = 0;
  for (let i = 0; i < n * 3 && gi < n; i++){ const x = (r() - .5) * 340, z = (r() - .5) * 340, h = hoehe(x, z); if (h < 1.8 || h > 13) continue; m.makeRotationY(r() * 3); m.setPosition(x, h + .3, z); gras.setMatrixAt(gi++, m); if (bi < 600 && r() < .12){ m.makeScale(1, 1, 1); m.setPosition(x + .3, h + .5, z); bl.setMatrixAt(bi, m); bl.setColorAt(bi++, new T.Color([0xFF7EB6, 0xFFD54A, 0xFFFFFF, 0x9B6BFF][Math.floor(r() * 4)])); } }
  gras.count = gi; bl.count = bi; gras.receiveShadow = true; scene.add(gras, bl); })();

/* ---------- Gegenstände & Rezepte ---------- */
const ITEM = {holz:["🪵","Holz"], stein:["🪨","Stein"], beeren:["🫐","Beeren"], apfel:["🍎","Apfel"], fisch:["🐟","Fisch"], bratfisch:["🍢","Gebratener Fisch"], setzling:["🌱","Setzling"], goldfisch:["🐠","Goldfisch"], faser:["🧵","Faser"],
  saat:["🌾","Samen"], karotte:["🥕","Karotte"], ei:["🥚","Ei"], spiegelei:["🍳","Spiegelei"], eintopf:["🥣","Eintopf"], eisenerz:["🟤","Eisenerz"], kohle:["⚫","Kohle"], eisen:["🔩","Eisenbarren"]};
const ESSEN = {beeren:{h:10, d:3}, apfel:{h:14, d:5}, fisch:{h:12, d:0, l:-5}, bratfisch:{h:35, d:0, l:8}, goldfisch:{h:20, d:0, l:15}, karotte:{h:16, d:4}, ei:{h:7, d:0, l:-2}, spiegelei:{h:28, d:0, l:5}, eintopf:{h:50, d:15, l:10}};
const REZEPT = [
  {id:"steinaxt", n:"🪓 Steinaxt", braucht:{holz:3, stein:2}, art:"werkzeug", info:"Fällt Bäume doppelt so schnell."},
  {id:"angel", n:"🎣 Angel", braucht:{holz:2, faser:2}, art:"werkzeug", info:"Damit kannst du am Ufer angeln."},
  {id:"spitzhacke", n:"⛏️ Spitzhacke", braucht:{holz:3, stein:4}, art:"werkzeug", info:"Mehr Steine – und du kannst Erz abbauen."},
  {id:"feuer", n:"🔥 Lagerfeuer", braucht:{holz:6, stein:4}, art:"bau", info:"Kochen und nachts schlafen."},
  {id:"beet", n:"🟫 Beet", braucht:{holz:2, faser:3}, art:"bau", info:"Säe Samen 🌾 – nach einem halben Tag erntest du Karotten. Regen lässt es schneller wachsen."},
  {id:"stall", n:"🐔 Hühnerstall", braucht:{holz:12, faser:4}, art:"bau", info:"3 Hühner ziehen ein und legen Eier."},
  {id:"kiste", n:"📦 Kiste", braucht:{holz:8}, art:"bau", info:"Lager für deine Sachen."},
  {id:"ofen", n:"🏭 Schmelzofen", braucht:{stein:12, holz:4}, art:"bau", info:"Schmilzt Erz aus der Höhle zu Eisen."},
  {id:"haus", n:"🛖 Hütte", braucht:{holz:40, stein:15}, art:"bau", info:"Dein Zuhause. Hier schläfst du sicher und startest neu."},
  {id:"eisen", n:"🔩 Eisenbarren", braucht:{eisenerz:2, kohle:1}, art:"ofen", info:"Nur am Schmelzofen."},
  {id:"eisenaxt", n:"🪓 Eisenaxt", braucht:{eisen:3, holz:2}, art:"werkzeug", info:"Fällt Bäume in 1–2 Schlägen."},
  {id:"eisenhacke", n:"⛏️ Eisenspitzhacke", braucht:{eisen:3, holz:2}, art:"werkzeug", info:"Baut Stein und Erz viel schneller ab."},
  {id:"laterne", n:"🏮 Laterne", braucht:{eisen:1, kohle:1}, art:"werkzeug", info:"Leuchtet nachts um dich herum."},
  {id:"bratfisch", n:"🍢 Fisch braten", braucht:{fisch:1}, art:"kochen", info:"Am Lagerfeuer. Macht viel satter."},
  {id:"spiegelei", n:"🍳 Spiegelei", braucht:{ei:2}, art:"kochen", info:"Am Lagerfeuer."},
  {id:"eintopf", n:"🥣 Eintopf", braucht:{karotte:2, fisch:1}, art:"kochen", info:"Am Lagerfeuer. Das sättigendste Essen der Insel."}];
function hat(b){ return Object.entries(b).every(([k, v]) => (S.inv[k] || 0) >= v); }
function nimm(b){ Object.entries(b).forEach(([k, v]) => S.inv[k] -= v); }
function gib(k, n){ S.inv[k] = (S.inv[k] || 0) + n; S.zz[k] = (S.zz[k] || 0) + n; zeigeFund(ITEM[k][0] + " +" + n); ton("punkt"); aufgabePruefen(); }
function zaehle(k, n){ S.zz[k] = (S.zz[k] || 0) + (n || 1); aufgabePruefen(); }
function xp(art, n){ const alt = stufe(art); S.xp[art] += n; if (stufe(art) > alt){ ton("sieg"); meldung("⭐ " + ({holz:"Holzfällen", angeln:"Angeln", sammeln:"Sammeln", bauen:"Bauen"})[art] + " ist jetzt Stufe " + stufe(art) + "!"); } }
const stufe = art => 1 + Math.floor(Math.sqrt((S.xp[art] || 0) / 12));

/* ---------- Aufgaben ---------- */
const z = k => S.zz[k] || 0;
const AUFGABEN = [
  {t:"Sammle 5 Holz", w:() => z("holz"), ziel:5, lohn:{apfel:2}},
  {t:"Bau eine Steinaxt", w:() => S.werkz.steinaxt ? 1 : 0, ziel:1, lohn:{beeren:4}},
  {t:"Sammle 3 Fasern im Gras", w:() => z("faser"), ziel:3, lohn:{saat:2}},
  {t:"Bau eine Angel", w:() => S.werkz.angel ? 1 : 0, ziel:1, lohn:{holz:3}},
  {t:"Fange 2 Fische", w:() => z("fisch") + z("goldfisch"), ziel:2, lohn:{stein:4}},
  {t:"Bau ein Lagerfeuer", w:() => z("bau_feuer"), ziel:1, lohn:{apfel:2}},
  {t:"Bau ein Beet und säe Samen", w:() => z("gesaet"), ziel:1, lohn:{saat:3}},
  {t:"Ernte 6 Karotten", w:() => z("karotte"), ziel:6, lohn:{holz:6}},
  {t:"Freunde dich mit einem Hasen an (Karotte füttern)", w:() => z("hase"), ziel:1, lohn:{karotte:3}},
  {t:"Bau einen Hühnerstall", w:() => z("bau_stall"), ziel:1, lohn:{faser:4}},
  {t:"Sammle 4 Eier", w:() => z("ei"), ziel:4, lohn:{stein:6}},
  {t:"Bau eine Spitzhacke", w:() => S.werkz.spitzhacke ? 1 : 0, ziel:1, lohn:{holz:4}},
  {t:"Finde die Höhle am Berg", w:() => z("hoehle"), ziel:1, lohn:{kohle:2}},
  {t:"Bau einen Schmelzofen", w:() => z("bau_ofen"), ziel:1, lohn:{eisenerz:2}},
  {t:"Schmilz 3 Eisenbarren", w:() => z("eisen"), ziel:3, lohn:{kohle:3}},
  {t:"Bau eine Eisenaxt", w:() => S.werkz.eisenaxt ? 1 : 0, ziel:1, lohn:{apfel:4}},
  {t:"Bau eine Kiste", w:() => z("bau_kiste"), ziel:1, lohn:{holz:10}},
  {t:"Bau eine Hütte", w:() => z("bau_haus"), ziel:1, lohn:{goldfisch:1}},
  {t:"Überlebe bis Tag 7", w:() => S.tag, ziel:7, lohn:{eisen:3}}];
let pruefe = false;
function aufgabePruefen(){ if (pruefe) return; pruefe = true;
  while (S.aufgabe < AUFGABEN.length){ const a = AUFGABEN[S.aufgabe]; if (a.w() < a.ziel) break; S.aufgabe++; ton("sieg");
    meldung("✅ Aufgabe geschafft: " + a.t + "! Belohnung: " + Object.entries(a.lohn).map(([k, v]) => ITEM[k][0] + " " + v).join(" "));
    Object.entries(a.lohn).forEach(([k, v]) => { S.inv[k] = (S.inv[k] || 0) + v; }); if (S.aufgabe === AUFGABEN.length) setTimeout(() => meldung("🏆 Alle Aufgaben geschafft – du bist die Legende der Insel!"), 2800); }
  pruefe = false; aufgabeZeigen(); }
function aufgabeZeigen(){ const el = $("#wh-aufgabe"); if (!el) return; if (S.aufgabe >= AUFGABEN.length){ el.textContent = "🏆 Alle Aufgaben geschafft!"; return; } const a = AUFGABEN[S.aufgabe]; el.textContent = "📜 " + (S.aufgabe + 1) + "/" + AUFGABEN.length + ": " + a.t + (a.ziel > 1 ? " (" + Math.min(a.ziel, a.w()) + "/" + a.ziel + ")" : ""); }

/* ---------- HUD ---------- */
const meldungEl = $("#wh-meldung"); let meldT;
function meldung(t){ meldungEl.textContent = t; meldungEl.classList.add("an"); clearTimeout(meldT); meldT = setTimeout(() => meldungEl.classList.remove("an"), 3000); }
function zeigeFund(t){ const el = document.createElement("div"); el.className = "wh-fund"; el.textContent = t; $("#wh-funde").append(el); setTimeout(() => el.remove(), 1600); }
const WETTER = {klar:"☀️", regen:"🌧️", gewitter:"⛈️"};
function hud(){ const st = S.status; ["hunger", "durst", "energie", "leben"].forEach(k => { const v = Math.round(st[k]), el = $("#wh-" + k); el.style.width = v + "%"; el.style.background = v < 25 ? "#EF4444" : v < 50 ? "#F59E0B" : ({hunger:"#F97316", durst:"#38BDF8", energie:"#FACC15", leben:"#EF476F"})[k]; });
  const h = (S.zeit / TAG * 24 + 6) % 24; $("#wh-uhr").textContent = "Tag " + S.tag + " · " + String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.floor(h % 1 * 60)).padStart(2, "0") + " " + (nacht() ? "🌙" : "") + WETTER[S.wetter.art];
  const inv = $("#wh-inv"); inv.innerHTML = ""; Object.entries(S.inv).filter(([k, v]) => v > 0 && ITEM[k]).forEach(([k, v]) => { const b = document.createElement("button"); b.type = "button"; b.className = "wh-slot"; b.title = ITEM[k][1] + (ESSEN[k] ? " – antippen zum Essen" : k === "setzling" ? " – antippen zum Pflanzen" : ""); b.innerHTML = "<span>" + ITEM[k][0] + "</span><b>" + v + "</b>"; b.onclick = () => benutze(k); inv.append(b); });
  const w = $("#wh-werkz"); w.textContent = Object.keys(S.werkz).filter(k => S.werkz[k]).map(k => REZEPT.find(r => r.id === k).n.split(" ")[0]).join(" ") || "–";
  $("#wh-skills").textContent = "🪓 " + stufe("holz") + "  🎣 " + stufe("angeln") + "  🫐 " + stufe("sammeln") + "  🔨 " + stufe("bauen"); aufgabeZeigen(); }
function benutze(k){ if (ESSEN[k]){ const e = ESSEN[k], st = S.status; st.hunger = Math.min(100, st.hunger + e.h); st.durst = Math.min(100, st.durst + e.d); st.leben = Math.max(1, Math.min(100, st.leben + (e.l || 0))); S.inv[k]--; ton("punkt"); meldung("Mmh, " + ITEM[k][1] + "!" + (k === "fisch" ? " Roh schmeckt er nicht so gut – brate ihn lieber am Feuer." : k === "ei" ? " Roh? Am Feuer wird ein Spiegelei draus." : "")); hud(); return; }
  if (k === "setzling"){ const v = vorne(2.5); const h = hoehe(v.x, v.z); if (h < 1.8 || h > 15 || objekte.some(o => o.zustand !== "weg" && Math.hypot(o.x - v.x, o.z - v.z) < 3)) return meldung("Hier kann kein Baum wachsen."); S.inv.setzling--; const o = objektErzeugen("laub", v.x, v.z, "setzling", 0); syncNeu(o); xp("bauen", 2); ton("punkt"); meldung("🌱 Gepflanzt! In etwa 1½ Tagen ist es ein Baum."); hud(); }
  else if (k === "saat") meldung("🌾 Samen säst du in ein Beet – bau eins im Bastelmenü.");
  else meldung(ITEM[k][0] + " " + ITEM[k][1] + " – brauchst du zum Bauen und Herstellen."); }
function craftListe(){ const box = $("#wh-rezepte"); box.innerHTML = ""; const amFeuer = naheTyp("feuer"), amOfen = naheTyp("ofen");
  REZEPT.forEach(r => { const ok = hat(r.braucht) && !(r.art === "werkzeug" && S.werkz[r.id]) && !(r.art === "kochen" && !amFeuer) && !(r.art === "ofen" && !amOfen), b = document.createElement("button"); b.type = "button"; b.className = "wh-rezept" + (ok ? "" : " aus");
    b.innerHTML = "<b>" + r.n + (r.art === "werkzeug" && S.werkz[r.id] ? " ✓" : "") + "</b><small>" + Object.entries(r.braucht).map(([k, v]) => ITEM[k][0] + " " + (S.inv[k] || 0) + "/" + v).join("  ") + "</small><small>" + r.info + "</small>";
    b.onclick = () => herstellen(r); box.append(b); }); }
const BAU = {haus:{d:6, r:6}, stall:{d:4.5, r:4}, ofen:{d:3, r:2.5}, kiste:{d:2.5, r:2}, beet:{d:3, r:2.6}, feuer:{d:3, r:2.5}};
function herstellen(r){ if (r.art === "werkzeug" && S.werkz[r.id]) return meldung("Hast du schon.");
  if (r.art === "kochen" && !naheTyp("feuer")) return meldung("Dafür musst du an einem Lagerfeuer stehen.");
  if (r.art === "ofen" && !naheTyp("ofen")) return meldung("Dafür musst du am Schmelzofen stehen.");
  if (!hat(r.braucht)) { ton("fehler"); return meldung("Dir fehlt noch etwas."); }
  if (r.art === "bau"){ const b = BAU[r.id], v = vorne(b.d); if (hoehe(v.x, v.z) < 1 || objekte.some(o => o.zustand !== "weg" && Math.hypot(o.x - v.x, o.z - v.z) < (o.typ === "hoehle" ? 9 : b.r))) return meldung("Hier ist kein Platz – such dir eine freie Stelle.");
    nimm(r.braucht); const o = objektErzeugen(r.id, v.x, v.z, r.id === "beet" ? "leer" : "voll"); syncNeu(o); if (r.id === "haus") S.haus = [v.x, v.z]; zaehle("bau_" + r.id); xp("bauen", r.id === "haus" ? 30 : 6); ton("sieg"); meldung(r.n + " gebaut!"); }
  else if (r.art === "kochen" || r.art === "ofen"){ nimm(r.braucht); gib(r.id, 1); xp(r.art === "ofen" ? "bauen" : "angeln", 1); }
  else { nimm(r.braucht); S.werkz[r.id] = true; ton("sieg"); meldung(r.n + " hergestellt!"); aufgabePruefen(); }
  hud(); craftListe(); speichern(); }

/* ---------- Kiste ---------- */
let offeneKiste = null;
function kisteOeffnen(o){ offeneKiste = o; o.inhalt = o.inhalt || {}; $("#wh-kiste").hidden = false; kisteZeigen(); }
function kisteZeigen(){ const o = offeneKiste; if (!o) return; const ein = $("#wh-k-eins").checked;
  const liste = (ziel, quelle, nach) => { const el = $(ziel); el.innerHTML = ""; const e = Object.entries(quelle).filter(([k, v]) => v > 0 && ITEM[k]); if (!e.length) el.innerHTML = "<small>leer</small>";
    e.forEach(([k, v]) => { const b = document.createElement("button"); b.type = "button"; b.className = "wh-slot"; b.innerHTML = "<span>" + ITEM[k][0] + "</span><b>" + v + "</b>"; b.title = ITEM[k][1];
      b.onclick = () => { const n = ein ? 1 : quelle[k]; quelle[k] -= n; nach[k] = (nach[k] || 0) + n; ton("zug"); kisteZeigen(); hud(); syncObj(o); speichern(); }; el.append(b); }); };
  liste("#wh-k-inv", S.inv, o.inhalt); liste("#wh-k-kiste", o.inhalt, S.inv); }
$("#wh-k-zu").onclick = () => { $("#wh-kiste").hidden = true; offeneKiste = null; };
$("#wh-k-eins").onchange = kisteZeigen;

/* ---------- Steuerung ---------- */
const tasten = new Set(), stick = {x:0, y:0}; let kamYaw = 0, kamPitch = .38, kamAbst = 13;
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"," "].includes(k)){ tasten.add(k); e.preventDefault(); }
  if (k === "e" || k === "f") aktion(); if (k === "c") $("#wh-craft").open = !$("#wh-craft").open; if (k === "q") kamYaw += .2; if (k === "r") kamYaw -= .2; if (k === "escape"){ $("#wh-kiste").hidden = true; offeneKiste = null; } });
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
const naheTyp = typ => objekte.some(o => o.typ === typ && Math.hypot(o.x - spieler.position.x, o.z - spieler.position.z) < (typ === "ofen" ? 4 : 4.5));
const amWasser = () => { for (let a = 0; a < 6.28; a += .5){ if (hoehe(spieler.position.x + Math.sin(a) * 3, spieler.position.z + Math.cos(a) * 3) < -.3) return true; } return false; };
const nacht = () => { const f = S.zeit / TAG; return f > .53 && f < .97; };
const eier = o => Math.min(6, Math.floor((o.zeit || 0) / (TAG * .2)));

/* ---------- Aktionen ---------- */
let ziel = null, schlag = 0, angeln = null, schlafen = 0;
function naechstesZiel(){ let best = null, bd = 4.2; const p = spieler.position;
  objekte.forEach(o => { if (o.zustand === "weg" || (o.typ === "busch" && o.zustand === "leer") || o.typ === "haus" || o.typ === "hoehle") return; const d = Math.hypot(o.x - p.x, o.z - p.z) - (o.typ === "stein" || o.typ === "erz" ? .8 : o.typ === "stall" ? 1.6 : o.typ === "beet" ? 1 : 0); if (d < bd){ bd = d; best = o; } });
  if ((S.inv.karotte || 0) > 0) tiere.forEach(t => { if (t.art === "hase" && !t.freund){ const d = Math.hypot(t.x - p.x, t.z - p.z) - .5; if (d < bd){ bd = d; best = {tier:t}; } } });
  return best; }
function aktionsText(){ if (schlafen) return S.status.energie > 90 ? "💤 Aufwachen" : "💤 Du schläfst …"; if (angeln) return angeln.biss ? "🎣 JETZT ziehen!" : "🎣 Warten … (antippen = einholen)";
  const o = ziel; if (o){ if (o.tier) return "🥕 Hasen füttern";
    if (o.typ === "feuer") return nacht() ? "🔥 Am Feuer schlafen" : "🔥 Feuer – kochen im Bastelmenü";
    if (o.typ === "ofen") return "🏭 Schmelzofen – Eisen im Bastelmenü";
    if (o.typ === "kiste") return "📦 Kiste öffnen";
    if (o.typ === "stall"){ const n = eier(o); return n ? "🥚 Eier einsammeln (" + n + ")" : "🐔 Die Hühner legen gerade …"; }
    if (o.typ === "beet") return o.zustand === "reif" ? "🥕 Karotten ernten" : o.zustand === "saat" ? "🌱 Wächst … " + Math.round(Math.min(1, o.zeit / (TAG * .5)) * 100) + " %" : (S.inv.saat || 0) > 0 ? "🌾 Samen säen" : "🟫 Beet – du brauchst Samen 🌾";
    if (o.typ === "erz") return erzArt(o) === "kohle" ? "⛏️ Kohle abbauen" : "⛏️ Eisenerz abbauen";
    if (o.typ === "stein") return "⛏️ Stein abbauen"; if (o.typ === "busch") return "🫐 Beeren pflücken"; if (o.zustand === "setzling") return "🌱 Wächst noch …"; if (o.zustand === "stumpf") return "🪵 Baumstumpf ausgraben"; return o.typ === "apfel" ? "🪓 Apfelbaum fällen / 🍎 schütteln" : "🪓 Baum fällen"; }
  if (amWasser()) return S.werkz.angel && S.status.durst > 60 ? "🎣 Angeln" : "💧 Trinken";
  return S.haus && Math.hypot(S.haus[0] - spieler.position.x, S.haus[1] - spieler.position.z) < 6 && nacht() ? "🛖 In der Hütte schlafen" : "🌿 Gras durchsuchen"; }
function aktion(){
  if (schlafen){ if (S.status.energie > 90){ schlafen = 0; meldung("☀️ Ausgeschlafen!"); } return; }
  if (angeln){ if (angeln.biss){ fang(); } else { angeln = null; meldung("Eingeholt – nichts gefangen."); } return; }
  const o = ziel; schlag = .35;
  if (o){ if (o.tier){ const t = o.tier; S.inv.karotte--; t.freund = true; S.hasen++; zaehle("hase"); xp("sammeln", 4); ton("sieg"); meldung("🐰 Der Hase ist jetzt dein Freund und folgt dir!"); hud(); return; }
    if (o.typ === "feuer"){ if (nacht()) return schlafenStart(); $("#wh-craft").open = true; craftListe(); return; }
    if (o.typ === "ofen"){ $("#wh-craft").open = true; craftListe(); return; }
    if (o.typ === "kiste") return kisteOeffnen(o);
    if (o.typ === "stall"){ const n = eier(o); if (!n) return meldung("🐔 Noch keine Eier – schau später wieder vorbei."); gib("ei", n); o.zeit = 0; syncObj(o); xp("sammeln", 2); speichern(); return; }
    if (o.typ === "beet"){ if (o.zustand === "reif"){ gib("karotte", 3 + Math.floor(stufe("sammeln") / 2)); gib("saat", 1 + (Math.random() < .5 ? 1 : 0)); o.zustand = "leer"; o.zeit = 0; modell(o); syncObj(o); xp("sammeln", 4); speichern(); return; }
      if (o.zustand === "saat") return meldung("🌱 Die Karotten wachsen noch. Bei Regen geht's doppelt so schnell!");
      if ((S.inv.saat || 0) < 1) return meldung("Du brauchst Samen 🌾 – die findest du beim Gras-Durchsuchen und an Büschen.");
      S.inv.saat--; o.zustand = "saat"; o.zeit = 0; modell(o); syncObj(o); zaehle("gesaet"); xp("sammeln", 2); ton("punkt"); meldung("🌾 Gesät! In etwa einem halben Tag kannst du ernten."); hud(); speichern(); return; }
    if (o.zustand === "setzling") return meldung("🌱 Dieser Baum wächst noch. Komm später wieder!");
    if (o.typ === "busch"){ o.zustand = "leer"; o.zeit = 0; modell(o); syncObj(o); const n = 3 + Math.floor(stufe("sammeln") / 2); gib("beeren", n); if (Math.random() < .3) gib("setzling", 1); if (Math.random() < .35) gib("saat", 1); xp("sammeln", 3); speichern(); return; }
    if (o.typ === "erz"){ if (!S.werkz.spitzhacke && !S.werkz.eisenhacke){ ton("fehler"); return meldung("Dafür brauchst du eine Spitzhacke ⛏️."); }
      o.hp = (o.hp === null ? 6 : o.hp) - (S.werkz.eisenhacke ? 3 : 1); ton("zug"); wackeln(o); if (o.hp <= 0){ o.zustand = "weg"; o.zeit = 0; o.hp = null; modell(o); gib(erzArt(o), 2 + (S.werkz.eisenhacke ? 1 : 0)); xp("sammeln", 5); } syncObj(o); speichern(); return; }
    if (o.typ === "stein"){ o.hp = (o.hp === null ? 5 : o.hp) - (S.werkz.eisenhacke ? 3 : S.werkz.spitzhacke ? 2 : 1); ton("zug"); wackeln(o); if (o.hp <= 0){ o.zustand = "weg"; o.zeit = 0; o.hp = null; modell(o); gib("stein", 3 + (S.werkz.spitzhacke ? 2 : 0) + (S.werkz.eisenhacke ? 2 : 0)); xp("sammeln", 3); } else if (S.werkz.spitzhacke || S.werkz.eisenhacke || Math.random() < .4) gib("stein", 1); syncObj(o); speichern(); return; }
    if (o.zustand === "stumpf"){ o.zustand = "weg"; modell(o); syncObj(o); gib("holz", 1); if (Math.random() < .6) gib("setzling", 1); return; }
    // Baum
    if (o.typ === "apfel" && Math.random() < .35){ gib("apfel", 1); }
    o.hp = (o.hp === null ? 6 : o.hp) - 1 - (S.werkz.steinaxt ? 1 : 0) - (S.werkz.eisenaxt ? 3 : 0) - (stufe("holz") >= 4 ? 1 : 0); ton("zug"); wackeln(o);
    if (o.hp <= 0) faellen(o); else syncObj(o); return; }
  if (amWasser() && S.werkz.angel && S.status.durst > 60){ angelStart(); return; }
  if (amWasser()){ S.status.durst = Math.min(100, S.status.durst + 30); ton("punkt"); meldung("💧 Erfrischend!"); hud(); return; }
  if (S.haus && Math.hypot(S.haus[0] - spieler.position.x, S.haus[1] - spieler.position.z) < 6 && nacht()) return schlafenStart();
  const r = Math.random(); if (hoehe(spieler.position.x, spieler.position.z) > 1.5 && r < .6){ gib(r < .2 ? "saat" : "faser", 1); xp("sammeln", 1); } else meldung("Nichts gefunden – versuch es nochmal.");
}
function wackeln(o){ o.wackel = .3; }
const fallend = [];
function faellen(o){ o.hp = null; const n = 3 + Math.floor(stufe("holz") / 2) + (S.werkz.steinaxt ? 1 : 0) + (S.werkz.eisenaxt ? 1 : 0); gib("holz", n); if (Math.random() < .7) gib("setzling", 1); xp("holz", 4); ton("sieg");
  baumFaellt(o); o.zustand = "stumpf"; o.zeit = 0; modell(o); syncObj(o, true); speichern(); }
function baumFaellt(o){ if (o.mesh){ fallend.push({m:o.mesh, t:0}); o.mesh = null; } }
function angelStart(){ angeln = {t:0, wann:2 + Math.random() * 5, biss:false}; meldung("🎣 Ausgeworfen … warte auf einen Biss!"); ton("zug"); }
function fang(){ const s = stufe("angeln"), r = Math.random(); const art = r < .06 + s * .01 ? "goldfisch" : "fisch"; gib(art, 1); xp("angeln", art === "goldfisch" ? 10 : 4); angeln = null; meldung(art === "goldfisch" ? "✨ Ein seltener Goldfisch!" : "🐟 Gefangen!"); speichern(); }
function schlafenStart(){ schlafen = 3; meldung(GAST() ? "💤 Du ruhst dich aus … (die Zeit bestimmt der Gastgeber)" : "💤 Gute Nacht …"); ton("ende"); }

/* ---------- Wetter ---------- */
let blitz = 0, blitzNaechst = 6, regenStaerke = 0;
function wetterWechsel(){ const r = Math.random(), alt = S.wetter.art; const art = alt === "klar" ? (r < .3 ? "regen" : "klar") : alt === "regen" ? (r < .3 ? "gewitter" : r < .65 ? "regen" : "klar") : (r < .5 ? "regen" : "klar");
  S.wetter = {art, t:art === "klar" ? 150 + Math.random() * 200 : 70 + Math.random() * 110};
  if (art !== alt) meldung(art === "regen" ? "🌧️ Es regnet – Beete und Bäume wachsen jetzt doppelt so schnell." : art === "gewitter" ? "⛈️ Ein Gewitter zieht auf! Such dir Schutz in einer Hütte oder Höhle." : "🌤️ Der Regen hört auf."); }
let actx = null;
function donner(laut){ if (!tonAn()) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
  const n = Math.floor(actx.sampleRate * 2.6), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++){ l = (l + (Math.random() * 2 - 1) * .09) * .985; const ein = Math.min(1, i / (n * .03)); d[i] = l * 3.2 * ein * Math.pow(1 - i / n, 1.6) * (1 + .5 * Math.sin(i / 2900)); }
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = b; f.type = "lowpass"; f.frequency.value = 380; g.gain.value = .9 * laut; s.connect(f); f.connect(g); g.connect(actx.destination); s.start(); } catch(e){} }

/* ---------- Online gemeinsam ---------- */
const andere = new Map(); let netzInit = false, posT = 0, zeitT = 0;
function schnappschuss(){ return {objekte:objekte.map(o => [o.id, o.typ, +o.x.toFixed(2), +o.z.toFixed(2), o.zustand, Math.round(o.zeit || 0), o.hp, o.inhalt || null]), zeit:S.zeit, tag:S.tag, wetter:S.wetter, x:spieler.position.x, z:spieler.position.z}; }
function syncObj(o, fall){ if (NETZ()) GHNetz.senden("obj", {id:o.id, z:o.zustand, ze:Math.round(o.zeit || 0), hp:o.hp, inh:o.inhalt || null, f:fall ? 1 : 0}); }
function syncNeu(o){ if (NETZ()) GHNetz.senden("neu", [o.id, o.typ, +o.x.toFixed(2), +o.z.toFixed(2), o.zustand, Math.round(o.zeit || 0), o.hp, o.inhalt || null]); }
function weltLaden(d){ objekte.forEach(o => { if (o.mesh) objGruppe.remove(o.mesh); }); objekte = []; fallend.forEach(f => objGruppe.remove(f.m)); fallend.length = 0;
  for (let i = tiere.length - 1; i >= 0; i--) if (tiere[i].heim){ scene.remove(tiere[i].g); tiere.splice(i, 1); }
  d.objekte.forEach(a => objektErzeugen(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[0])); S.zeit = d.zeit; S.tag = d.tag; S.wetter = d.wetter;
  const x = d.x + 3, zz = d.z + 2; spieler.position.set(x, hoehe(x, zz), zz); S.haus = (objekte.find(o => o.typ === "haus") || null) && [objekte.find(o => o.typ === "haus").x, objekte.find(o => o.typ === "haus").z];
  meldung("🏝️ Willkommen auf der Insel von " + (GHNetz.spieler.find(s => s.host) || {name:"deinem Freund"}).name + "!"); ton("sieg"); hud(); }
function andererSpieler(id){ let a = andere.get(id); if (a) return a; const w = GHNetz.wer(id), f = figur(new T.Color(w.farbe).getHex(), 0x3A2A1A); f.g.position.set(spieler.position.x, -50, spieler.position.z); scene.add(f.g);
  const schild = textSprite(w.name); schild.position.y = 3.6; f.g.add(schild); a = {g:f.g, teile:f.teile, ziel:null, l:0, s:0, a:0, schild, name:w.name}; andere.set(id, a); return a; }
function emojiKopf(id, e){ const g = id === GHNetz.ich ? spieler : (andere.get(id) || {}).g; if (!g) return; const s = textSprite(e, true); s.position.y = 4.6; s.scale.set(3, .75, 1); g.add(s); setTimeout(() => g.remove(s), 3200); }
function netzStart(n){
  if (!netzInit){ netzInit = true;
    n.nachricht("welt", d => { if (!n.host) weltLaden(d); });
    n.nachricht("pos", (d, v) => { const a = andererSpieler(v); if (!a.ziel) a.g.position.set(d[0], d[1], d[2]); a.ziel = d; });
    n.nachricht("obj", d => { const o = nachId(d.id); if (!o) return; if (d.f && o.zustand !== "stumpf") baumFaellt(o); o.zustand = d.z; o.zeit = d.ze; o.hp = d.hp; if (d.inh) o.inhalt = d.inh; modell(o); if (offeneKiste === o) kisteZeigen(); });
    n.nachricht("neu", a => { if (!nachId(a[0])) objektErzeugen(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[0]); });
    n.nachricht("zeit", d => { if (n.host) return; if (Math.abs(d.zeit - S.zeit) > 2 || d.tag !== S.tag) S.zeit = d.zeit; S.tag = d.tag; if (d.wetter.art !== S.wetter.art) meldung({regen:"🌧️ Es fängt an zu regnen.", gewitter:"⛈️ Ein Gewitter zieht auf!", klar:"🌤️ Der Regen hört auf."}[d.wetter.art]); S.wetter = d.wetter; });
    n.an("abgang", id => { const a = andere.get(id); if (a){ scene.remove(a.g); andere.delete(id); } });
    n.an("beitritt", s => { if (n.host) n.senden("welt", schnappschuss(), {an:s.id}); });
    n.an("emoji", (id, e) => emojiKopf(id, e)); }
  const me = n.meinSpieler(); teile.hemd.color.set(me.farbe);
  if (!n.host){ gast = {objekte:objekte.map(ser), x:spieler.position.x, z:spieler.position.z, haus:S.haus, zeit:S.zeit, tag:S.tag, wetter:S.wetter}; meldung("🌐 Verbunden – die Insel wird geladen …"); }
  else meldung("🌐 Deine Insel ist offen! Code " + n.code + " – Freunde können jetzt beitreten.");
}
function netzEnde(){ andere.forEach(a => scene.remove(a.g)); andere.clear(); teile.hemd.color.set(0x2F6FD6); if (gast){ speichern(); gast = null; meldung("Zurück auf deine eigene Insel …"); setTimeout(() => location.reload(), 1200); } }
window.GHNetzSpiel = {art:"welt", max:6, verbinden:netzStart, trennen:netzEnde};

/* ---------- Spiel-Schleife ---------- */
let letzt = 0, zeitSpeichern = 0;
const v3 = new T.Vector3(), farbTag = {himmelO:new T.Color(0x4FA8E8), himmelU:new T.Color(0xCFEFFF), nachtO:new T.Color(0x0B1033), nachtU:new T.Color(0x2B3566), abendU:new T.Color(0xFFB077), grauO:new T.Color(0x5E6B78), grauU:new T.Color(0x9AA6B2)};
const GEHEN = ["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"];
function frame(t){ const dt = Math.min(.05, (t - (letzt || t)) / 1000); letzt = t;
  // Zeit & Status
  const tempo = schlafen && !GAST() ? 12 : 1; S.zeit += dt * tempo; if (S.zeit >= TAG){ S.zeit -= TAG; S.tag++; meldung("☀️ Tag " + S.tag + " beginnt!"); aufgabePruefen(); }
  if (!GAST()){ S.wetter.t -= dt * tempo; if (S.wetter.t <= 0) wetterWechsel(); }
  const regnet = S.wetter.art !== "klar", wachs = regnet ? 2 : 1;
  if (schlafen){ schlafen -= dt; S.status.energie = Math.min(100, S.status.energie + dt * 25); const f = S.zeit / TAG; if (schlafen <= 0 && ((f > .01 && f < .45) || (GAST() && S.status.energie >= 99))){ schlafen = 0; meldung("☀️ Ausgeschlafen!"); } else if (schlafen <= 0) schlafen = .5; }
  const st = S.status, rennen = tasten.has("shift") || Math.hypot(stick.x, stick.y) > .95, lauf = !schlafen && (Math.hypot(stick.x, stick.y) > .1 || GEHEN.some(k => tasten.has(k)));
  st.hunger = Math.max(0, st.hunger - dt * tempo * .055); st.durst = Math.max(0, st.durst - dt * tempo * .075 * (regnet ? .5 : 1)); if (!schlafen) st.energie = Math.max(0, st.energie - dt * (lauf && rennen ? .12 : .03));
  if (st.hunger <= 0 || st.durst <= 0) st.leben = Math.max(0, st.leben - dt * .5); else if (st.hunger > 60 && st.durst > 60) st.leben = Math.min(100, st.leben + dt * .3);
  if (st.leben <= 0){ st.leben = 40; st.hunger = Math.max(st.hunger, 40); st.durst = Math.max(st.durst, 40); const h = S.haus || S.start || [0, 20]; spieler.position.set(h[0] + 3, hoehe(h[0] + 3, h[1] + 3), h[1] + 3); meldung("😵 Du bist umgekippt und am Lager aufgewacht. Iss und trink genug!"); ton("verloren"); }
  // Bewegung
  let ix = (tasten.has("d") || tasten.has("arrowright") ? 1 : 0) - (tasten.has("a") || tasten.has("arrowleft") ? 1 : 0) + stick.x, iz = (tasten.has("s") || tasten.has("arrowdown") ? 1 : 0) - (tasten.has("w") || tasten.has("arrowup") ? 1 : 0) + stick.y;
  const l = Math.hypot(ix, iz); if (l > 1){ ix /= l; iz /= l; }
  if (l > .1 && !schlafen){ if (angeln){ angeln = null; } const tempoL = (rennen ? 9 : 5.5) * (st.energie < 10 ? .6 : 1);
    const dx = (ix * Math.cos(kamYaw) + iz * Math.sin(kamYaw)) * tempoL * dt, dz = (-ix * Math.sin(kamYaw) + iz * Math.cos(kamYaw)) * tempoL * dt;
    const nx = spieler.position.x + dx, nz = spieler.position.z + dz;
    const RAD = {haus:3.4, stein:1.5, feuer:1, stall:2, ofen:1.4, kiste:.9, hoehle:6.2, erz:1.3};
    const frei = (x, z) => hoehe(x, z) > -1.2 && Math.abs(x) < GR / 2 - 5 && Math.abs(z) < GR / 2 - 5 && !objekte.some(o => o.zustand !== "weg" && o.zustand !== "setzling" && o.typ !== "busch" && o.typ !== "beet" && Math.hypot(o.x - x, o.z - z) < (RAD[o.typ] || (o.zustand === "stumpf" ? .8 : .9)));
    if (frei(nx, nz)){ spieler.position.x = nx; spieler.position.z = nz; } else if (frei(nx, spieler.position.z)) spieler.position.x = nx; else if (frei(spieler.position.x, nz)) spieler.position.z = nz;
    const zw = Math.atan2(dx, dz); let d = zw - spieler.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); spieler.rotation.y += d * Math.min(1, dt * 12);
    if (offeneKiste && Math.hypot(offeneKiste.x - spieler.position.x, offeneKiste.z - spieler.position.z) > 5){ $("#wh-kiste").hidden = true; offeneKiste = null; } }
  const sp = spieler.position, bodenY = Math.max(hoehe(sp.x, sp.z), -1.2); sp.y += (bodenY - sp.y) * Math.min(1, dt * 15);
  // Animation Figur
  const ph = t / 1000 * (rennen ? 14 : 10), sw = lauf ? Math.sin(ph) * .7 : 0;
  teile.beinL.rotation.x = sw; teile.beinR.rotation.x = -sw; teile.armL.rotation.x = -sw * .8; teile.armR.rotation.x = schlag > 0 ? -2.2 + (.35 - schlag) * 7 : angeln ? -1.1 : sw * .8; schlag = Math.max(0, schlag - dt);
  teile.axt.visible = !angeln && !!ziel && !ziel.tier && !["busch", "feuer", "kiste", "beet", "stall", "ofen"].includes(ziel.typ); teile.angel.visible = !!angeln;
  teile.klinge.material.color.set(S.werkz.eisenaxt ? 0xD7DCE2 : 0xA0A4AA);
  // Ziel & Angeln
  ziel = naechstesZiel(); if (angeln){ angeln.t += dt; if (!angeln.biss && angeln.t > angeln.wann){ angeln.biss = true; angeln.bissT = 0; ton("punkt"); } if (angeln.biss){ angeln.bissT += dt; if (angeln.bissT > 1.1 - Math.min(.4, stufe("angeln") * .05)){ angeln = null; meldung("Der Fisch ist entwischt! Schneller ziehen. 🐟"); ton("fehler"); } } }
  $("#wh-aktion").textContent = aktionsText(); $("#wh-aktion").classList.toggle("eilig", !!(angeln && angeln.biss));
  // Wachstum
  objekte.forEach(o => { const zt = dt * tempo;
    if (o.zustand === "setzling"){ o.zeit += zt * wachs; if (Math.floor(o.zeit / 20) !== Math.floor((o.zeit - zt * wachs) / 20)) modell(o); if (o.zeit > TAG * 1.5){ o.zustand = "voll"; o.zeit = 0; modell(o); } }
    else if (o.zustand === "stumpf"){ o.zeit += zt; if (o.zeit > TAG * 2){ o.zustand = "setzling"; o.zeit = 0; modell(o); } }
    else if (o.typ === "beet" && o.zustand === "saat"){ o.zeit += zt * wachs; const k = TAG * .5; if (Math.floor(o.zeit / (k / 3)) !== Math.floor((o.zeit - zt * wachs) / (k / 3))) modell(o); if (o.zeit > k){ o.zustand = "reif"; o.zeit = 0; modell(o); } }
    else if (o.typ === "stall") o.zeit += zt;
    else if ((o.typ === "busch" && o.zustand === "leer") || ((o.typ === "stein" || o.typ === "erz") && o.zustand === "weg")){ o.zeit += zt; if (o.zeit > TAG * (o.typ === "erz" ? 3 : o.typ === "stein" ? 2 : .8)){ o.zustand = "voll"; o.zeit = 0; o.hp = null; modell(o); } }
    if (o.wackel > 0 && o.mesh){ o.wackel -= dt; o.mesh.rotation.z = Math.sin(o.wackel * 50) * o.wackel * .15; }
    if ((o.typ === "feuer" || o.typ === "ofen") && o.mesh && o.mesh.visible){ const li = o.mesh.getObjectByName("licht"); li.intensity = (o.typ === "feuer" ? 2.2 : 1.4) + Math.sin(t / 60 + o.x) * .5;
      if (o.typ === "feuer"){ const f = o.mesh.getObjectByName("flamme"), f2 = o.mesh.getObjectByName("flamme2"); const k = 1 + Math.sin(t / 90) * .12 + Math.sin(t / 37) * .06; f.scale.set(k, k * 1.1, k); f2.scale.set(k, k, k); } } });
  for (let i = fallend.length - 1; i >= 0; i--){ const f = fallend[i]; f.t += dt; f.m.rotation.x = Math.min(1.5, f.t * f.t * 2.2); if (f.t > 1.6){ f.m.position.y -= dt * 3; } if (f.t > 2.6){ objGruppe.remove(f.m); fallend.splice(i, 1); } }
  // Höhle entdecken
  if (!z("hoehle")){ const h = objekte.find(o => o.typ === "hoehle"); if (h && Math.hypot(h.x - sp.x, h.z - sp.z) < 16){ zaehle("hoehle"); meldung("⛰️ Du hast die Höhle gefunden! Mit einer Spitzhacke kannst du hier Erz und Kohle abbauen."); ton("sieg"); } }
  // Tiere
  tiere.forEach(a => { a.t -= dt; const ax = a.g.position;
    if (a.freund){ const d = Math.hypot(sp.x - a.x, sp.z - a.z); if (d > 3){ a.zx = sp.x - Math.sin(spieler.rotation.y) * 2.5 + (tiere.indexOf(a) % 3 - 1) * 1.2; a.zz = sp.z - Math.cos(spieler.rotation.y) * 2.5; } if (d > 40){ a.x = sp.x - 2; a.z = sp.z - 2; } }
    else if (a.art === "hase" && Math.hypot(sp.x - a.x, sp.z - a.z) < (rennen && lauf ? 9 : 2.2) && !(ziel && ziel.tier === a)){ const w = Math.atan2(a.x - sp.x, a.z - sp.z) + (Math.random() - .5) * .6; a.zx = a.x + Math.sin(w) * 8; a.zz = a.z + Math.cos(w) * 8; a.t = 2; }
    else if (a.t <= 0){ a.t = 2 + Math.random() * 4; const bx = a.heim ? a.heim.x : a.x, bz = a.heim ? a.heim.z + 3 : a.z, r = a.heim ? 4 : 7; a.zx = bx + (Math.random() - .5) * r * 2; a.zz = bz + (Math.random() - .5) * r * 2; }
    const dx = a.zx - a.x, dz = a.zz - a.z, d = Math.hypot(dx, dz), v = (a.art === "hase" ? (a.freund ? 6 : 4.5) : 1.4) * dt;
    if (d > .2 && hoehe(a.x + dx / d * v * 3, a.z + dz / d * v * 3) > 1){ a.x += dx / d * Math.min(v, d); a.z += dz / d * Math.min(v, d); a.g.rotation.y = Math.atan2(dx, dz); a.hop += dt * (a.art === "hase" ? 12 : 8); } else { a.zx = a.x; a.zz = a.z; }
    const boden = hoehe(a.x, a.z); ax.set(a.x, boden + (a.art === "hase" && d > .2 ? Math.abs(Math.sin(a.hop)) * .45 : 0), a.z);
    if (a.art === "huhn") a.g.children[1].position.y = .78 - (d <= .2 ? Math.max(0, Math.sin(t / 200 + a.x)) * .25 : 0);
    a.g.visible = Math.hypot(a.x - sp.x, a.z - sp.z) < 90; });
  // Andere Spieler
  andere.forEach(a => { if (!a.ziel) return; const d = a.ziel, g = a.g; g.position.x += (d[0] - g.position.x) * Math.min(1, dt * 10); g.position.z += (d[2] - g.position.z) * Math.min(1, dt * 10); g.position.y += (d[1] - g.position.y) * Math.min(1, dt * 10);
    let r = d[3] - g.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); g.rotation.y += r * Math.min(1, dt * 10); const s = d[4] ? Math.sin(t / 100) * .7 : 0, k = a.teile;
    k.beinL.rotation.x = s; k.beinR.rotation.x = -s; k.armL.rotation.x = -s * .8; k.armR.rotation.x = d[5] ? -1.6 + Math.sin(t / 60) * .6 : d[6] ? -1.1 : s * .8; k.axt.visible = !!d[5]; k.angel.visible = !!d[6]; g.rotation.z = d[7] ? 1.5 : 0; });
  if (NETZ()){ posT += dt; if (posT > .12){ posT = 0; GHNetz.senden("pos", [+sp.x.toFixed(2), +sp.y.toFixed(2), +sp.z.toFixed(2), +spieler.rotation.y.toFixed(2), lauf ? 1 : 0, schlag > 0 ? 1 : 0, angeln ? 1 : 0, schlafen ? 1 : 0]); }
    if (GHNetz.host){ zeitT += dt; if (zeitT > 3){ zeitT = 0; GHNetz.senden("zeit", {zeit:+S.zeit.toFixed(1), tag:S.tag, wetter:S.wetter}); } } }
  // Tag/Nacht & Wetter
  const f = S.zeit / TAG, w = f * Math.PI * 2 + .12, hoch = Math.sin(w);
  regenStaerke += ((regnet ? (S.wetter.art === "gewitter" ? 1 : .75) : 0) - regenStaerke) * Math.min(1, dt * .4);
  v3.set(Math.cos(w) * 120, hoch * 140, 40); const sDir = v3.clone().normalize(); sonne.position.copy(sp).add(sDir.clone().multiplyScalar(90)); sonne.target.position.copy(sp);
  const tag = Math.max(0, Math.min(1, hoch * 2.5 + .3)), rs = regenStaerke;
  sonne.intensity = (1.7 * tag + .4 * (1 - tag)) * (1 - rs * .65); hemi.intensity = (.45 + .45 * tag) * (1 - rs * .25); if (tag > .05) sonne.color.setHSL(.1, .6 - rs * .4, .55 + .35 * tag); else sonne.color.setHSL(.62, .5, .75);
  const abend = Math.max(0, 1 - Math.abs(hoch) * 4) * (tag > .05 ? 1 : 0) * (1 - rs);
  himmelMat.uniforms.oben.value.copy(farbTag.nachtO).lerp(farbTag.himmelO, tag).lerp(farbTag.grauO, rs * .8 * (.3 + .7 * tag)); himmelMat.uniforms.unten.value.copy(farbTag.nachtU).lerp(farbTag.himmelU, tag).lerp(farbTag.abendU, abend * .6).lerp(farbTag.grauU, rs * .8 * (.3 + .7 * tag));
  // Blitze
  if (S.wetter.art === "gewitter"){ blitzNaechst -= dt; if (blitzNaechst <= 0){ blitzNaechst = 4 + Math.random() * 9; blitz = .18; const n = Math.random(); setTimeout(() => donner(.6 + n * .4), 300 + n * 1400); } }
  if (blitz > 0){ blitz -= dt; const k = blitz > .12 || (blitz > .03 && blitz < .07) ? 1 : 0; hemi.intensity += k * 2.6; himmelMat.uniforms.oben.value.lerp(new T.Color(0xE8EEFF), k * .7); }
  scene.fog.color.copy(himmelMat.uniforms.unten.value); scene.fog.near = NEBEL_N * (1 - rs * .45); scene.fog.far = NEBEL_F * (1 - rs * .4); renderer.toneMappingExposure = .9 + .2 * tag;
  wolkenMat.color.setScalar(1 - rs * .5).multiplyScalar(.35 + .65 * tag + blitz * 3); wolkenMat.opacity = .92;
  sonnenScheibe.position.copy(sp).add(sDir.clone().multiplyScalar(800)); sonnenScheibe.material.opacity = Math.max(0, Math.min(1, hoch * 4 + .3)) * (1 - rs * .9);
  mondScheibe.position.copy(sp).sub(sDir.clone().multiplyScalar(800)); mondScheibe.material.opacity = Math.max(0, Math.min(1, -hoch * 4 + .3)) * (1 - rs * .8);
  sterne.material.opacity = Math.max(0, 1 - tag * 2) * (1 - rs); sterne.position.copy(sp); himmel.position.copy(sp);
  // Laterne & Glühwürmchen
  laterne.intensity += (((S.werkz.laterne && tag < .5) ? 2.2 * (1 - tag) : 0) - laterne.intensity) * Math.min(1, dt * 3);
  const gl = Math.max(0, .9 - tag * 2) * (1 - rs); glueh.material.opacity = gl; glueh.visible = gl > .02;
  if (glueh.visible){ if (!gluehBasis.length || Math.hypot(gluehBasis.mx - sp.x, gluehBasis.mz - sp.z) > 30){ gluehBasis.length = 0; gluehBasis.mx = sp.x; gluehBasis.mz = sp.z; for (let i = 0; i < GLUEH_N; i++){ const x = sp.x + (Math.random() - .5) * 60, zz = sp.z + (Math.random() - .5) * 60; gluehBasis.push([x, Math.max(hoehe(x, zz), 0) + .6 + Math.random() * 1.8, zz, Math.random() * 6.28]); } }
    gluehBasis.forEach((b, i) => { gluehPos[i * 3] = b[0] + Math.sin(t / 1300 + b[3]) * 1.2; gluehPos[i * 3 + 1] = b[1] + Math.sin(t / 700 + b[3] * 2) * .4; gluehPos[i * 3 + 2] = b[2] + Math.cos(t / 1100 + b[3]) * 1.2; }); gluehGeo.attributes.position.needsUpdate = true; }
  // Regen
  regen.visible = rs > .05; regen.material.opacity = .5 * rs;
  if (regen.visible){ const cp = cam.position; for (let i = 0; i < REGEN_N; i++){ let y = regenPos[i * 6 + 1];
      if (!regenInit || y < cp.y - 12){ const x = cp.x + (Math.random() - .5) * 60, zz = cp.z + (Math.random() - .5) * 60; y = regenInit ? cp.y + 18 + Math.random() * 6 : cp.y - 12 + Math.random() * 36; regenPos[i * 6] = x; regenPos[i * 6 + 2] = zz; regenPos[i * 6 + 3] = x + .15; regenPos[i * 6 + 5] = zz + .1; }
      y -= dt * 30; regenPos[i * 6 + 1] = y; regenPos[i * 6 + 4] = y + .9; } regenInit = true; regenGeo.attributes.position.needsUpdate = true; }
  // Wasser
  const wu = wasserMat.uniforms; wu.zeit.value = t / 1000; wu.camPos.value.copy(cam.position); wu.licht.value = .25 + .75 * tag * (1 - rs * .4); wu.nebelFarbe.value.copy(scene.fog.color); wu.nebelNah.value = scene.fog.near; wu.nebelFern.value = scene.fog.far; wu.himmelFarbe.value.copy(himmelMat.uniforms.unten.value);
  if (hoch > -.05){ wu.sonneDir.value.copy(sDir); wu.sonneFarbe.value.copy(sonne.color); wu.glanz.value = Math.min(1, hoch * 5 + .2) * (1 - rs * .85); } else { wu.sonneDir.value.copy(sDir).negate(); wu.sonneFarbe.value.set(0xBFD0FF); wu.glanz.value = .45 * (1 - rs); }
  wolken.children.forEach((c, i) => { c.position.x += dt * (1 + i % 3) * (1 + rs * 2); if (c.position.x > 400) c.position.x = -400; });
  // Kamera
  const kx = sp.x + Math.sin(kamYaw) * Math.cos(kamPitch) * kamAbst, kz = sp.z + Math.cos(kamYaw) * Math.cos(kamPitch) * kamAbst; let ky = sp.y + 2 + Math.sin(kamPitch) * kamAbst; ky = Math.max(ky, hoehe(kx, kz) + 1.5);
  cam.position.lerp(v3.set(kx, ky, kz), Math.min(1, dt * 8)); cam.lookAt(sp.x, sp.y + 2, sp.z);
  if (Math.floor(t / 500) !== Math.floor((t - dt * 1000) / 500)){ objekte.forEach(o => { if (o.mesh){ const d = Math.hypot(o.x - sp.x, o.z - sp.z); o.mesh.visible = d < (handy ? 120 : 170);
      // Baumkronen ausblenden, wenn sie zwischen Kamera und Figur stehen
      if (o.mesh.visible && o.zustand === "voll" && !MODELL[o.typ] && d < kamAbst + 3){ const cx = cam.position.x, cz = cam.position.z, vx = sp.x - cx, vz = sp.z - cz, L = vx * vx + vz * vz || 1, k = Math.max(0, Math.min(1, ((o.x - cx) * vx + (o.z - cz) * vz) / L)); o.mesh.visible = Math.hypot(cx + vx * k - o.x, cz + vz * k - o.z) > 3.2 * (o.s || 1) || k > .92; } } }); hud(); if ($("#wh-craft").open) craftListe(); }
  zeitSpeichern += dt; if (zeitSpeichern > 10){ zeitSpeichern = 0; speichern(); }
  renderer.render(scene, cam); requestAnimationFrame(frame); }

/* ---------- Größe ---------- */
function groesse(){ const vb = document.documentElement.classList.contains("gh-vollbild"); const w = vb ? window.innerWidth : wrap.clientWidth; const h = vb ? Math.max(260, window.innerHeight - wrap.getBoundingClientRect().top - 4) : Math.max(340, Math.min(window.innerHeight * .72, w * .62));
  wrap.style.height = h + "px"; renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px"; cam.aspect = w / h; cam.updateProjectionMatrix(); }
window.addEventListener("resize", groesse); new MutationObserver(() => setTimeout(groesse, 60)).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});
$("#wh-craft").addEventListener("toggle", () => { if ($("#wh-craft").open) craftListe(); });
$("#wh-neu").onclick = () => { const b = $("#wh-neu"); if (NETZ()) return meldung("Während du online bist, geht kein Neustart."); if (b.dataset.s !== "1"){ b.dataset.s = "1"; b.textContent = "Wirklich neu anfangen?"; setTimeout(() => { b.dataset.s = ""; b.textContent = "🔄 Neues Spiel"; }, 3000); return; } localStorage.removeItem(KEY); location.reload(); };
if (window.GHKonto && GHKonto.vorSichern) GHKonto.vorSichern(speichern);
window.addEventListener("beforeunload", speichern); document.addEventListener("visibilitychange", () => { if (document.hidden) speichern(); });
if (location.hash === "#test") window.__wh = {S:() => S, spieler, objekte:() => objekte, aktion, ziel:() => ziel, tiere, andere, wetter:a => { S.wetter = {art:a, t:300}; }, gib:(k, n) => { S.inv[k] = (S.inv[k] || 0) + n; hud(); }, herstellen:id => herstellen(REZEPT.find(r => r.id === id)), setzeZeit:x => { S.zeit = x * TAG; }, kam:(y, p, a) => { kamYaw = y; kamPitch = p; kamAbst = a; }, gehZu:(x, zz) => spieler.position.set(x, hoehe(x, zz), zz)};
groesse(); hud(); aufgabePruefen(); meldung(S.tag === 1 && S.zeit < TAG * .27 ? "🏝️ Willkommen auf der Insel! Sammle Holz und Steine und bau dir eine Axt." : "Willkommen zurück – Tag " + S.tag + "!"); requestAnimationFrame(frame);
})();
