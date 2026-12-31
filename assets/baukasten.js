/* Baukasten – unendlich viele Bausteine auf einer Fläche: bauen, abbauen, drehen, zoomen. Welt wird im Browser gespeichert. */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const T = window.THREE;
let GROESSE = 64; const HOEHE = 48, SPEICHER = "gh-baukasten-welt", PMETA = "gh-baukasten-projekte", PDATEN = i => "gh-baukasten-p" + ((typeof meta !== "undefined" && meta && meta.liste[i] && meta.liste[i].id) || (i + 1)), PANZ = 5;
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

/* ---------- Gegenstände (Einrichtung, Pflanzen, Deko, Garten, Bauteile) ----------
   Maße w × h × d in Feldern, Vorderseite zeigt nach +z. top = Höhe der Ablagefläche (kleine Dinge sinken darauf ab).
   klein = steht auf Tischen/Schränken, frei = man kann hindurchgehen, flach = liegt unter anderen Dingen (Teppich),
   wand = richtet sich beim Setzen zur angeklickten Wand aus, leiter = kletterbar. */
const PI = Math.PI, H2 = PI / 2;
const BUCH = ["#C0392B","#2E86C1","#27AE60","#F39C12","#8E44AD","#16A085","#D35400","#34495E"];
const G = [
 // Küche
 {n:"Kühlschrank", i:"🧊", k:"Küche", w:1, h:2, d:1, f:b => { b.box(.9,1.95,.82,"#E9EEF2",0,0,-.06); b.box(.88,.015,.02,"#9AA5B1",0,1.22,.36); b.box(.04,.45,.05,"#9AA5B1",.36,1.35,.37); b.box(.04,.35,.05,"#9AA5B1",.36,.75,.37); }},
 {n:"Herd", i:"🍳", k:"Küche", w:1, h:1, d:1, top:.93, f:b => { b.box(.95,.9,.9,"#F4F4F4",0,0,0); b.box(.95,.03,.9,"#2B2B2B",0,.9,0); for (const [x, z] of [[-.22,-.2],[.22,-.2],[-.22,.18],[.22,.18]]) b.cyl(.13,.13,.012,"#555555",x,.93,z); b.box(.62,.38,.02,"#2E3338",0,.3,.45); b.box(.5,.04,.03,"#B0B7BE",0,.72,.46); for (const x of [-.3,-.1,.1,.3]) b.cyl(.03,.03,.03,"#333333",x,.8,.45,{rx:H2}); }},
 {n:"Spüle", i:"🚰", k:"Küche", w:1, h:1, d:1, top:.92, f:b => { b.box(.95,.88,.9,"#FFFFFF",0,0,0); b.box(.97,.04,.92,"#8D9AA6",0,.88,0); b.box(.6,.01,.5,"#4F5B66",0,.92,.05); b.box(.04,.25,.04,"#C0C7CE",0,.92,-.35); b.box(.04,.04,.22,"#C0C7CE",0,1.15,-.26); b.box(.02,.8,.02,"#DDDDDD",0,.04,.46); }},
 {n:"Küchenschrank", i:"🗄️", k:"Küche", w:1, h:1, d:1, top:.92, f:b => { b.box(.95,.88,.9,"#C8A27A",0,0,0); b.box(.97,.04,.92,"#4E4E4E",0,.88,0); b.box(.02,.8,.02,"#8B6B4A",0,.04,.46); b.box(.04,.15,.04,"#555555",-.08,.55,.47); b.box(.04,.15,.04,"#555555",.08,.55,.47); }},
 {n:"Hängeschrank", i:"🗃️", k:"Küche", w:1, h:1, d:1, wand:true, f:b => { b.box(.95,.6,.4,"#C8A27A",0,.35,-.28); b.box(.02,.56,.02,"#8B6B4A",0,.37,-.07); b.box(.04,.12,.04,"#555555",-.08,.4,-.06); b.box(.04,.12,.04,"#555555",.08,.4,-.06); }},
 {n:"Mikrowelle", i:"📟", k:"Küche", klein:true, w:1, h:1, d:1, f:b => { b.box(.55,.32,.38,"#2B2B2B",0,0,0); b.box(.32,.22,.01,"#556B7D",-.07,.05,.19); b.box(.1,.22,.01,"#888888",.19,.05,.19); }},
 {n:"Kaffeemaschine", i:"☕", k:"Küche", klein:true, w:1, h:1, d:1, f:b => { b.box(.26,.4,.3,"#1F1F1F",0,0,0); b.box(.2,.05,.12,"#C0C0C0",0,.06,.13); b.cyl(.05,.04,.08,"#FFFFFF",0,.0,.12); b.box(.2,.05,.2,"#444444",0,.4,0); }},
 {n:"Toaster", i:"🍞", k:"Küche", klein:true, w:1, h:1, d:1, f:b => { b.box(.3,.2,.18,"#D0D4D8",0,0,0); b.box(.2,.01,.03,"#333333",0,.2,-.04); b.box(.2,.01,.03,"#333333",0,.2,.04); b.box(.03,.05,.03,"#222222",.16,.12,0); }},
 {n:"Esstisch", i:"🍽️", k:"Küche", w:2, h:1, d:1, top:.76, f:b => { b.box(1.9,.06,.95,"#A0714A",0,.7,0); for (const x of [-.85,.85]) for (const z of [-.38,.38]) b.box(.07,.7,.07,"#7A5232",x,0,z); }},
 {n:"Stuhl", i:"🪑", k:"Küche", w:1, h:1, d:1, top:.48, f:b => { b.box(.45,.05,.45,"#8B5A2B",0,.43,0); for (const x of [-.19,.19]) for (const z of [-.19,.19]) b.box(.05,.43,.05,"#6E4520",x,0,z); b.box(.45,.5,.05,"#8B5A2B",0,.48,-.2); }},
 {n:"Mülleimer", i:"🗑️", k:"Küche", w:1, h:1, d:1, f:b => { b.cyl(.17,.15,.5,"#9AA5B1",0,0,0); b.cyl(.18,.18,.04,"#6B7783",0,.5,0); }},
 // Wohnen
 {n:"Sofa", i:"🛋️", k:"Wohnen", w:2, h:1, d:1, top:.5, f:b => { b.box(1.9,.42,.85,"#4A6FA5",0,0,0); b.box(1.9,.45,.2,"#3E5F8E",0,.42,-.33); for (const x of [-.86,.86]) b.box(.18,.25,.85,"#3E5F8E",x,.42,0); for (const x of [-.42,.42]) b.box(.82,.08,.6,"#5A80B8",x,.42,.1); }},
 {n:"Sessel", i:"💺", k:"Wohnen", w:1, h:1, d:1, top:.5, f:b => { b.box(.85,.42,.85,"#A5524A",0,0,0); b.box(.85,.5,.2,"#8E4039",0,.42,-.33); for (const x of [-.35,.35]) b.box(.15,.22,.85,"#8E4039",x,.42,0); b.box(.55,.08,.6,"#B9645B",0,.42,.1); }},
 {n:"Couchtisch", i:"🟫", k:"Wohnen", w:1, h:1, d:1, top:.45, f:b => { b.box(.9,.05,.6,"#6D4C33",0,.4,0); for (const x of [-.4,.4]) for (const z of [-.25,.25]) b.box(.05,.4,.05,"#4A3221",x,0,z); b.box(.8,.02,.5,"#7E5B40",0,.12,0); }},
 {n:"TV-Board", i:"📺", k:"Wohnen", w:2, h:1, d:1, top:.5, f:b => { b.box(1.8,.42,.45,"#2F2F35",0,.06,-.2); for (const x of [-.85,.85]) b.box(.05,.06,.4,"#1E1E22",x,0,-.2); b.box(.02,.38,.02,"#55555E",0,.08,.03); b.box(.02,.38,.02,"#55555E",-.45,.08,.03); b.box(.02,.38,.02,"#55555E",.45,.08,.03); }},
 {n:"Fernseher", i:"📺", k:"Wohnen", klein:true, w:1, h:1, d:1, f:b => { b.box(.32,.03,.18,"#222222",0,0,-.2); b.box(.06,.14,.04,"#222222",0,.03,-.22); b.box(.96,.56,.05,"#111111",0,.15,-.23); b.box(.9,.5,.01,"#2A5FA8",0,.18,-.2,{em:true}); }},
 {n:"Bücherregal", i:"📚", k:"Wohnen", w:1, h:2, d:1, f:b => { for (const x of [-.46,.46]) b.box(.04,1.9,.35,"#8B5E3C",x,0,-.3); for (const y of [0,.47,.94,1.41,1.87]) b.box(.92,.03,.35,"#8B5E3C",0,y,-.3); b.box(.92,1.9,.02,"#7A5232",0,0,-.47);
   let s = 3; for (const y of [.03,.5,.97,1.44]){ let x = -.42; while (x < .38){ s = (s * 7 + 3) % 97; const w = .05 + (s % 4) * .015, h = .3 + (s % 5) * .025; b.box(w,h,.25,BUCH[s % BUCH.length],x + w / 2,y,-.3); x += w + .008; } } }},
 {n:"Stehlampe", i:"💡", k:"Wohnen", w:1, h:2, d:1, f:b => { b.cyl(.18,.18,.03,"#333333",0,0,0); b.cyl(.02,.02,1.5,"#333333",0,.03,0); b.cyl(.15,.25,.32,"#FFE9B0",0,1.48,0,{em:true}); }},
 {n:"Teppich", i:"🟥", k:"Wohnen", flach:true, frei:true, w:2, h:1, d:2, f:b => { b.box(1.9,.02,1.9,"#B23A48",0,0,0); b.box(1.6,.022,1.6,"#E6B85C",0,0,0); b.box(1.2,.024,1.2,"#B23A48",0,0,0); b.box(.5,.026,.5,"#F4E1C1",0,0,0); }},
 {n:"Kamin", i:"🔥", k:"Wohnen", w:2, h:2, d:1, f:b => { b.box(1.9,1.2,.6,"#9E9E9E",0,0,-.2); b.box(.9,.65,.05,"#1A1A1A",0,.12,.1); b.box(.55,.22,.04,"#FF7A1A",0,.14,.11,{em:true}); b.box(.3,.3,.03,"#FFC23A",0,.14,.12,{em:true}); b.box(2,.08,.72,"#6D4C33",0,1.2,-.15); b.box(.8,.72,.5,"#9E9E9E",0,1.28,-.25); }},
 {n:"Kommode", i:"🧰", k:"Wohnen", w:1, h:1, d:1, top:.8, f:b => { b.box(.9,.78,.5,"#B98B5C",0,0,-.2); for (const y of [.26,.52]) b.box(.88,.015,.02,"#8A6440",0,y,.06); for (const y of [.13,.39,.65]) b.box(.08,.03,.03,"#5A4030",0,y,.07); }},
 {n:"Schreibtisch", i:"🖥️", k:"Wohnen", w:2, h:1, d:1, top:.76, f:b => { b.box(1.8,.05,.75,"#E8E2D6",0,.71,-.05); b.box(.45,.71,.7,"#D6CFC1",-.66,0,-.05); for (const z of [-.37,.27]) b.box(.05,.71,.05,"#999999",.85,0,z); }},
 {n:"Bürostuhl", i:"🪑", k:"Wohnen", w:1, h:1, d:1, top:.5, f:b => { b.cyl(.25,.25,.04,"#222222",0,0,0); b.cyl(.03,.03,.4,"#555555",0,.04,0); b.box(.48,.08,.46,"#2E4057",0,.44,0); b.box(.46,.55,.07,"#2E4057",0,.52,-.2); }},
 {n:"Laptop", i:"💻", k:"Wohnen", klein:true, w:1, h:1, d:1, f:b => { b.box(.4,.02,.28,"#9AA0A6",0,0,.04); b.box(.4,.27,.015,"#9AA0A6",0,.02,-.11,{rx:-.2}); b.box(.36,.22,.01,"#3C7DD9",0,.045,-.1,{rx:-.2, em:true}); }},
 {n:"Ventilator", i:"🌀", k:"Wohnen", w:1, h:2, d:1, f:b => { b.cyl(.2,.2,.04,"#EEEEEE",0,0,0); b.cyl(.025,.025,1.05,"#CCCCCC",0,.04,0); b.cyl(.28,.28,.03,"#D8E4EC",0,1.1,.03,{rx:H2, op:.5}); for (let k = 0; k < 3; k++) b.box(.08,.26,.01,"#7FA7C2",0,1.1,.02,{rz:k * 2.09}); b.cyl(.06,.06,.12,"#EEEEEE",0,1.07,-.06,{rx:H2}); }},
 // Schlafen
 {n:"Bett", i:"🛏️", k:"Schlafen", w:1, h:1, d:2, top:.62, f:b => { b.box(.95,.3,1.95,"#8B5E3C",0,.1,0); for (const x of [-.42,.42]) for (const z of [-.9,.9]) b.box(.08,.1,.08,"#6E4520",x,0,z); b.box(.9,.18,1.88,"#F5F5F5",0,.4,0); b.box(.93,.06,1.25,"#4F7CC4",0,.57,.32); b.box(.6,.1,.3,"#FFFFFF",0,.58,-.72); b.box(.95,.75,.06,"#8B5E3C",0,.1,-.95); }},
 {n:"Doppelbett", i:"🛌", k:"Schlafen", w:2, h:1, d:2, top:.62, f:b => { b.box(1.95,.3,1.95,"#6D4C33",0,.1,0); for (const x of [-.9,.9]) for (const z of [-.9,.9]) b.box(.08,.1,.08,"#4A3221",x,0,z); b.box(1.88,.18,1.88,"#F5F5F5",0,.4,0); b.box(1.92,.06,1.25,"#C45A6A",0,.57,.32); for (const x of [-.45,.45]) b.box(.65,.1,.3,"#FFFFFF",x,.58,-.72); b.box(1.95,.85,.06,"#6D4C33",0,.1,-.95); }},
 {n:"Nachttisch", i:"🟧", k:"Schlafen", w:1, h:1, d:1, top:.56, f:b => { b.box(.45,.53,.4,"#B98B5C",0,0,0); b.box(.43,.015,.02,"#8A6440",0,.3,.2); b.box(.06,.03,.03,"#5A4030",0,.4,.21); }},
 {n:"Kleiderschrank", i:"🚪", k:"Schlafen", w:2, h:2, d:1, f:b => { b.box(1.9,1.95,.6,"#E8DCC8",0,0,-.18); b.box(.02,1.88,.02,"#B9A88E",0,.04,.13); for (const x of [-.07,.07]) b.box(.03,.25,.04,"#777777",x,.95,.14); b.box(1.9,.04,.6,"#C8BBA4",0,1.91,-.18); }},
 {n:"Kuscheltier", i:"🧸", k:"Schlafen", klein:true, w:1, h:1, d:1, f:b => { b.kugel(.13,"#A0703C",0,.13,0); b.kugel(.1,"#A0703C",0,.32,0); for (const x of [-.08,.08]) b.kugel(.04,"#A0703C",x,.41,0); b.kugel(.04,"#D9B48A",0,.3,.08); for (const x of [-.12,.12]) b.kugel(.05,"#A0703C",x,.06,.06); for (const x of [-.035,.035]) b.kugel(.014,"#111111",x,.35,.09); }},
 // Bad
 {n:"Toilette", i:"🚽", k:"Bad", w:1, h:1, d:1, top:.48, f:b => { b.cyl(.16,.19,.38,"#FFFFFF",0,0,.05); b.box(.36,.08,.48,"#FFFFFF",0,.38,.05); b.box(.38,.03,.46,"#F0F0F0",0,.46,.05); b.box(.42,.42,.18,"#FFFFFF",0,.38,-.3); b.box(.08,.02,.04,"#C0C7CE",0,.8,-.3); }},
 {n:"Badewanne", i:"🛁", k:"Bad", w:1, h:1, d:2, top:.58, f:b => { b.box(.9,.55,1.8,"#FFFFFF",0,0,0); b.box(.74,.02,1.6,"#7CC6EA",0,.52,0,{op:.85}); b.box(.06,.22,.06,"#C0C7CE",0,.55,-.82); b.box(.06,.05,.18,"#C0C7CE",0,.72,-.76); }},
 {n:"Dusche", i:"🚿", k:"Bad", w:1, h:2, d:1, f:b => { b.box(.95,.08,.95,"#E0E0E0",0,0,0); b.box(.95,1.9,.02,"#CFE3EA",0,.08,-.47); b.box(.02,1.9,.95,"#CFE3EA",-.47,.08,0); b.box(.02,1.85,.95,"#BFE6F5",.47,.08,0,{op:.35}); b.box(.95,1.85,.02,"#BFE6F5",0,.08,.47,{op:.35}); b.box(.03,.03,.3,"#C0C7CE",0,1.75,-.32); b.cyl(.09,.06,.04,"#C0C7CE",0,1.72,-.18); }},
 {n:"Waschbecken", i:"🪞", k:"Bad", w:1, h:2, d:1, wand:true, f:b => { b.cyl(.09,.11,.75,"#FFFFFF",0,0,-.3); b.box(.55,.15,.4,"#FFFFFF",0,.75,-.25); b.box(.4,.01,.28,"#B8D3E0",0,.9,-.23); b.box(.04,.14,.04,"#C0C7CE",0,.9,-.4); b.box(.56,.66,.03,"#9AA5B1",0,1.1,-.47); b.box(.5,.6,.01,"#D6EEF8",0,1.13,-.45,{em:true}); }},
 {n:"Waschmaschine", i:"🫧", k:"Bad", w:1, h:1, d:1, top:.87, f:b => { b.box(.62,.85,.6,"#F7F7F7",0,0,0); b.cyl(.22,.22,.03,"#B0B7BE",0,.36,.29,{rx:H2}); b.cyl(.17,.17,.032,"#7FA7C2",0,.36,.3,{rx:H2}); b.box(.5,.08,.02,"#DDDDDD",0,.74,.3); b.cyl(.04,.04,.03,"#888888",.2,.76,.31,{rx:H2}); }},
 {n:"Handtücher", i:"🧺", k:"Bad", klein:true, w:1, h:1, d:1, f:b => { for (const [y, c] of [[0,"#F2A7A0"],[.08,"#A0C4F2"],[.16,"#F5F5F5"]]) b.box(.4,.08,.3,c,0,y,0); }},
 // Pflanzen
 {n:"Topfpflanze", i:"🪴", k:"Pflanzen", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.15,.11,.22,"#C0703A",0,0,0); b.cyl(.13,.13,.02,"#5A3A20",0,.21,0); b.kugel(.2,"#3E8E41",0,.42,0); b.kugel(.13,"#4CAF50",.12,.35,.08); b.kugel(.12,"#2E7D32",-.12,.36,-.05); }},
 {n:"Zimmerpalme", i:"🌴", k:"Pflanzen", w:1, h:2, d:1, f:b => { b.cyl(.22,.16,.35,"#E5E5E5",0,0,0); b.cyl(.05,.07,.95,"#7A5A3A",0,.35,0); for (let k = 0; k < 7; k++) b.box(.75,.03,.16,k % 2 ? "#2E8B3D" : "#3FA64F",Math.sin(k * .9) * .3,1.22,Math.cos(k * .9) * .3,{ry:k * .9 + H2, rz:-.45}); }},
 {n:"Kaktus", i:"🌵", k:"Pflanzen", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.12,.09,.18,"#D98C4A",0,0,0); b.cyl(.07,.08,.45,"#4C9A4C",0,.18,0); b.kugel(.07,"#4C9A4C",0,.63,0); b.cyl(.04,.04,.15,"#4C9A4C",.12,.38,0); b.box(.1,.06,.06,"#4C9A4C",.07,.36,0); b.cyl(.04,.04,.12,"#4C9A4C",-.11,.3,0); b.box(.09,.06,.06,"#4C9A4C",-.06,.28,0); b.kugel(.03,"#FF5FA2",0,.7,0); }},
 {n:"Monstera", i:"🌿", k:"Pflanzen", w:1, h:1, d:1, f:b => { b.cyl(.2,.15,.3,"#3B3B3B",0,0,0); for (let k = 0; k < 6; k++) b.kugel(.2,k % 2 ? "#2F7D32" : "#3E9442",Math.sin(k) * .18,.45 + (k % 3) * .12,Math.cos(k) * .18,{s:[1,.25,1.3], rx:.3, ry:k}); }},
 {n:"Blumenvase", i:"💐", k:"Pflanzen", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.07,.09,.25,"#3A6EA5",0,0,0); const f = ["#E53935","#FDD835","#EC407A","#FFFFFF","#AB47BC"]; for (let k = 0; k < 5; k++){ const x = Math.sin(k * 1.3) * .08, z = Math.cos(k * 1.3) * .08; b.box(.015,.2,.015,"#3E8E41",x * .5,.25,z * .5); b.kugel(.045,f[k],x,.47 + (k % 2) * .04,z); } }},
 {n:"Blumenbeet", i:"🌷", k:"Pflanzen", w:1, h:1, d:1, top:.3, f:b => { b.box(.95,.25,.95,"#6D4A2A",0,0,0); b.box(.97,.06,.97,"#8B6B4A",0,.22,0); const f = ["#E53935","#FDD835","#EC407A","#FF9800","#AB47BC"]; let k = 0; for (const x of [-.3,0,.3]) for (const z of [-.3,0,.3]){ b.box(.02,.15,.02,"#3E8E41",x,.25,z); b.kugel(.06,f[k++ % 5],x,.42,z); } }},
 {n:"Busch", i:"🌳", k:"Pflanzen", w:1, h:1, d:1, f:b => { b.kugel(.42,"#3E8E41",0,.38,0); b.kugel(.3,"#4CAF50",.2,.5,.15); b.kugel(.28,"#2E7D32",-.22,.45,-.1); }},
 {n:"Apfelbaum", i:"🍎", k:"Pflanzen", w:1, h:3, d:1, f:b => { b.cyl(.12,.16,1.5,"#7A5230",0,0,0); b.kugel(.95,"#3E8E41",0,2,0); b.kugel(.6,"#4CAF50",.5,2.3,.3); for (let k = 0; k < 9; k++) b.kugel(.08,"#D32F2F",Math.sin(k * 2.3) * .85,1.7 + (k % 3) * .3,Math.cos(k * 2.3) * .85); }},
 // Deko
 {n:"Weihnachtsbaum", i:"🎄", k:"Deko", w:1, h:2, d:1, f:b => { b.cyl(.2,.17,.25,"#B71C1C",0,0,0); b.cyl(.05,.05,.2,"#6D4C33",0,.25,0); b.kegel(.5,.7,"#1E7B34",0,.4,0); b.kegel(.4,.6,"#24913D",0,.85,0); b.kegel(.28,.5,"#2AA045",0,1.25,0); b.kugel(.08,"#FFD700",0,1.8,0,{em:true});
   const c = ["#E53935","#FDD835","#1E88E5","#FFFFFF","#AB47BC"]; for (let k = 0; k < 14; k++){ const y = .5 + k * .09, r = .48 - k * .028; b.kugel(.04,c[k % 5],Math.sin(k * 2.1) * r,y,Math.cos(k * 2.1) * r,{em:k % 3 === 0}); } }},
 {n:"Geschenk", i:"🎁", k:"Deko", klein:true, w:1, h:1, d:1, f:b => { b.box(.4,.3,.4,"#D32F2F",0,0,0); b.box(.07,.31,.41,"#F5C518",0,0,0); b.box(.41,.31,.07,"#F5C518",0,0,0); b.kugel(.06,"#F5C518",-.04,.33,0); b.kugel(.06,"#F5C518",.04,.33,0); }},
 {n:"Tischlampe", i:"🏮", k:"Deko", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.1,.12,.03,"#555555",0,0,0); b.cyl(.015,.015,.3,"#555555",0,.03,0); b.cyl(.09,.16,.2,"#FFE9B0",0,.3,0,{em:true}); }},
 {n:"Bild", i:"🖼️", k:"Deko", w:1, h:1, d:1, wand:true, frei:true, f:b => { b.box(.72,.56,.03,"#6D4C33",0,.32,-.47); b.box(.62,.46,.01,"#8FC7EA",0,.37,-.455); b.box(.62,.16,.012,"#5DA03A",0,.37,-.452); b.kugel(.05,"#FDD835",.18,.7,-.45,{s:[1,1,.2]}); b.box(.12,.12,.012,"#B4432C",-.12,.53,-.45); b.box(.16,.05,.012,"#7A2E1E",-.12,.64,-.45,{rz:.0}); }},
 {n:"Wanduhr", i:"🕰️", k:"Deko", w:1, h:1, d:1, wand:true, frei:true, f:b => { b.cyl(.24,.24,.04,"#3B3B3B",0,.38,-.47,{rx:H2}); b.cyl(.21,.21,.045,"#FFFFFF",0,.38,-.465,{rx:H2}); b.box(.02,.15,.01,"#111111",0,.6,-.44); b.box(.11,.02,.01,"#111111",.055,.6,-.44); for (let k = 0; k < 12; k++) b.box(.02,.03,.01,"#555555",Math.sin(k * PI / 6) * .17,.585 + Math.cos(k * PI / 6) * .17,-.44); }},
 {n:"Kerzen", i:"🕯️", k:"Deko", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.2,.2,.02,"#C9A64A",0,0,0); for (const [x, h] of [[-.1,.22],[0,.3],[.1,.18]]){ b.cyl(.035,.035,h,"#FFF5E1",x,.02,0); b.kegel(.02,.06,"#FFB300",x,.02 + h,0,{em:true}); } }},
 {n:"Globus", i:"🌍", k:"Deko", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.09,.11,.03,"#6D4C33",0,0,0); b.cyl(.015,.015,.12,"#C9A64A",0,.03,0); b.kugel(.15,"#2E86C1",0,.3,0); b.kugel(.08,"#27AE60",.08,.34,.07,{s:[1,.8,.6]}); b.kugel(.07,"#27AE60",-.07,.26,.08,{s:[.8,1,.6]}); }},
 {n:"Aquarium", i:"🐠", k:"Deko", w:1, h:1, d:1, top:.92, f:b => { b.box(.9,.5,.45,"#2F2F35",0,0,0); b.box(.9,.4,.45,"#4FA3D9",0,.5,0,{op:.45}); b.box(.86,.04,.41,"#E3D18A",0,.5,0); b.box(.92,.03,.47,"#2F2F35",0,.9,0); for (const [x, y, c] of [[-.2,.7,"#FF8A00"],[.15,.62,"#FFD54A"],[.05,.78,"#E53935"]]) b.box(.08,.05,.02,c,x,y,0); b.box(.02,.25,.02,"#2E7D32",.3,.54,-.1); b.box(.02,.2,.02,"#2E7D32",-.32,.54,.05); }},
 {n:"Standspiegel", i:"🪞", k:"Deko", w:1, h:2, d:1, f:b => { b.box(.62,1.62,.05,"#C9A64A",0,.12,-.3); b.box(.54,1.52,.01,"#D6EEF8",0,.17,-.27,{em:true}); for (const x of [-.25,.25]) b.box(.05,.12,.4,"#C9A64A",x,0,-.25); }},
 {n:"Schneemann", i:"⛄", k:"Deko", w:1, h:2, d:1, f:b => { b.kugel(.38,"#FFFFFF",0,.36,0); b.kugel(.28,"#FFFFFF",0,.9,0); b.kugel(.2,"#FFFFFF",0,1.33,0); b.kegel(.04,.22,"#FF8A00",0,1.33,.18,{rx:H2}); for (const x of [-.07,.07]) b.kugel(.025,"#111111",x,1.4,.17); b.cyl(.15,.15,.04,"#222222",0,1.5,0); b.cyl(.11,.11,.2,"#222222",0,1.53,0); b.box(.6,.06,.08,"#D32F2F",0,1.12,0); }},
 // Garten
 {n:"Gartenbank", i:"🪵", k:"Garten", w:2, h:1, d:1, top:.48, f:b => { for (const z of [-.12,0,.12]) b.box(1.7,.04,.1,"#A0714A",0,.42,z); for (const y of [.62,.78]) b.box(1.7,.1,.04,"#A0714A",0,y,-.2); for (const x of [-.8,.8]){ b.box(.06,.42,.4,"#333333",x,0,0); b.box(.06,.45,.05,"#333333",x,.42,-.2); } }},
 {n:"Sonnenschirm", i:"⛱️", k:"Garten", w:1, h:2, d:1, f:b => { b.cyl(.25,.25,.08,"#555555",0,0,0); b.cyl(.03,.03,2,"#EEEEEE",0,.08,0); b.kegel(1.1,.45,"#E53935",0,1.75,0); b.kegel(.7,.29,"#FFFFFF",0,1.91,0); }},
 {n:"Grill", i:"🍖", k:"Garten", w:1, h:1, d:1, f:b => { for (let k = 0; k < 3; k++) b.box(.03,.55,.03,"#333333",Math.sin(k * 2.09) * .18,0,Math.cos(k * 2.09) * .18); b.kugel(.28,"#1F1F1F",0,.62,0,{s:[1,.55,1]}); b.kugel(.27,"#2B2B2B",0,.72,0,{s:[1,.45,1]}); b.cyl(.03,.03,.06,"#888888",0,.84,0); }},
 {n:"Laterne", i:"🏮", k:"Garten", w:1, h:2, d:1, f:b => { b.cyl(.12,.15,.1,"#2B2B2B",0,0,0); b.cyl(.04,.04,1.5,"#2B2B2B",0,.1,0); b.box(.22,.26,.22,"#FFE9A8",0,1.6,0,{em:true}); b.kegel(.2,.15,"#2B2B2B",0,1.86,0); }},
 {n:"Briefkasten", i:"📫", k:"Garten", w:1, h:1, d:1, f:b => { b.box(.08,.7,.08,"#6D4C33",0,0,0); b.box(.3,.25,.4,"#1E5BC6",0,.7,0); b.box(.2,.02,.02,"#111111",0,.85,.2); b.box(.02,.15,.02,"#D32F2F",.16,.85,.05); }},
 {n:"Hundehütte", i:"🐕", k:"Garten", w:1, h:1, d:1, f:b => { b.box(.85,.55,.85,"#B4432C",0,0,0); b.box(.3,.38,.02,"#2B1A10",0,0,.43); b.box(.95,.05,.65,"#5D4037",0,.6,-.2,{rx:.75}); b.box(.95,.05,.65,"#5D4037",0,.6,.2,{rx:-.75}); }},
 {n:"Zaun", i:"🚧", k:"Garten", w:1, h:1, d:1, f:b => { for (const x of [-.4,-.13,.13,.4]){ b.box(.1,.8,.04,"#F4F1EA",x,0,0); b.kegel(.07,.1,"#F4F1EA",x,.8,0,{seg:4}); } for (const y of [.18,.6]) b.box(1,.08,.03,"#E5E0D5",0,y,-.03); }},
 {n:"Gartenzwerg", i:"🧙", k:"Garten", klein:true, w:1, h:1, d:1, f:b => { b.cyl(.1,.12,.2,"#2E7D32",0,0,0); b.kugel(.08,"#F2C9A0",0,.27,0); b.kugel(.07,"#FFFFFF",0,.22,.05,{s:[1,1.2,.6]}); b.kegel(.08,.2,"#D32F2F",0,.32,0); }},
 // Verteidigung (stationäre Waffen schießen selbst auf Zombies)
 {n:"Armbrust-Turm", i:"🏹", k:"Verteidigung", w:1, h:2, d:1, turm:{hoehe:1.25, rw:20, cd:1.3, sch:3, tempo:30, farbe:"#5A3A20", lang:.6, dick:.05, lauf:.5, ton:"sprung"}, f:b => { for (let k = 0; k < 3; k++) b.box(.06,1.2,.06,"#6D4C33",Math.sin(k * 2.09) * .22,0,Math.cos(k * 2.09) * .22,{rx:Math.cos(k * 2.09) * -.18, rz:Math.sin(k * 2.09) * .18}); b.cyl(.05,.05,1.15,"#5A3A20",0,0,0); b.cyl(.14,.14,.06,"#444444",0,1.12,0);
   const k = b.sub("kopf", 0, 1.25, 0); k.box(.12,.12,.8,"#8B5E3C",0,-.06,.05); k.box(.95,.06,.07,"#4A3221",0,-.03,.42); for (const x of [-.47,.47]) k.box(.06,.06,.18,"#4A3221",x,-.03,.33); k.box(.92,.01,.01,"#EEEEEE",0,0,.25); k.box(.04,.04,.55,"#C9A64A",0,.06,.2); }},
 {n:"MG-Stand", i:"🔫", k:"Verteidigung", w:1, h:1, d:1, turm:{hoehe:.92, rw:24, cd:.13, sch:.55, tempo:45, farbe:"#FFD54A", lang:.25, dick:.03, leucht:true, lauf:.85, blitz:true, ton:"zug"}, f:b => {
   for (const [x, z, r] of [[0,.36,0],[0,-.36,0],[.36,0,H2],[-.36,0,H2]]) { b.box(.75,.2,.26,"#C2A878",x,0,z,{ry:r}); b.box(.7,.2,.24,"#B39B6A",x,.2,z,{ry:r}); } b.cyl(.04,.06,.6,"#333333",0,.2,0);
   const k = b.sub("kopf", 0, .92, 0); k.box(.16,.18,.5,"#2F3A2F",0,-.09,.05); k.cyl(.035,.035,.62,"#1F1F1F",0,-.29,.55,{rx:H2}); k.box(.15,.12,.15,"#4A5A3A",-.16,-.12,0); k.box(.05,.14,.05,"#222222",0,-.2,-.2); k.box(.14,.14,.04,"#FFC23A",0,-.07,.88,{em:true, name:"feuer", aus:true}); }},
 {n:"Stacheldraht", i:"〰️", k:"Verteidigung", w:1, h:1, d:1, frei:true, draht:true, f:b => { for (const x of [-.42,.42]) b.box(.05,.7,.05,"#5A4A3A",x,0,0); for (const y of [.15,.35,.55]) for (let k = 0; k < 6; k++) b.box(.16,.015,.015,"#9AA0A6",-.4 + k * .16,y + (k % 2) * .05,0,{rz:k % 2 ? .4 : -.4}); for (let k = 0; k < 8; k++) b.box(.04,.04,.04,"#B0B7BE",-.35 + k * .1,.35 + (k % 3) * .1,0,{ry:.8}); }},
 {n:"Sandsäcke", i:"🧱", k:"Verteidigung", w:1, h:1, d:1, top:.62, f:b => { for (const [y, o] of [[0,0],[.2,.12],[.4,0]]) for (const x of [-.25,.25]) b.box(.48,.2,.42,y === .2 ? "#B39B6A" : "#C2A878",x + o - .06,y,0); }},
 // Bauteile
 {n:"Leiter", i:"🪜", k:"Bauteile", w:1, h:1, d:1, wand:true, frei:true, leiter:true, f:b => { for (const x of [-.28,.28]) b.box(.06,1,.06,"#9C6B3C",x,0,-.42); for (const y of [.12,.37,.62,.87]) b.box(.56,.05,.05,"#B07B47",0,y,-.42); }},
 {n:"Tür", i:"🚪", k:"Bauteile", w:1, h:2, d:1, wand:true, tuer:true, f:b => { b.box(.1,2,.12,"#6D4C33",-.45,0,-.44); b.box(.1,2,.12,"#6D4C33",.45,0,-.44); b.box(1,.1,.12,"#6D4C33",0,1.9,-.44); const t = b.sub("fluegel", -.4, .02, -.44); t.box(.8,1.88,.05,"#A0714A",.4,0,0); for (const y of [.3,1.1]) t.box(.6,.6,.01,"#8B5E3C",.4,y,.03); t.kugel(.04,"#C9A64A",.7,.93,.05); t.kugel(.04,"#C9A64A",.7,.93,-.05); }},
 {n:"Haustür", i:"🏠", k:"Bauteile", w:1, h:2, d:1, wand:true, tuer:true, f:b => { b.box(.1,2,.14,"#F4F4F4",-.45,0,-.44); b.box(.1,2,.14,"#F4F4F4",.45,0,-.44); b.box(1,.1,.14,"#F4F4F4",0,1.9,-.44); const t = b.sub("fluegel", -.4, .02, -.44); t.box(.8,1.88,.06,"#1E5BC6",.4,0,0); t.box(.4,.3,.012,"#BFE6F5",.4,1.35,.035,{op:.6}); t.box(.2,.03,.02,"#C9A64A",.4,1.0,.04); t.kugel(.045,"#C9A64A",.7,.93,.05); }},
 {n:"Glastür", i:"🚪", k:"Bauteile", w:1, h:2, d:1, wand:true, tuer:true, f:b => { b.box(.08,2,.1,"#9AA5B1",-.46,0,-.44); b.box(.08,2,.1,"#9AA5B1",.46,0,-.44); b.box(1,.08,.1,"#9AA5B1",0,1.92,-.44); const t = b.sub("fluegel", -.42, .02, -.44); t.box(.84,1.88,.03,"#BFE6F5",.42,0,0,{op:.4}); t.box(.84,.06,.04,"#9AA5B1",.42,0,0); t.box(.84,.06,.04,"#9AA5B1",.42,1.82,0); t.box(.03,.4,.05,"#C0C7CE",.76,.75,.04); }},
 {n:"Doppeltür", i:"🚪", k:"Bauteile", w:2, h:2, d:1, wand:true, tuer:true, f:b => { b.box(.1,2,.14,"#5A3A20",-.95,0,-.44); b.box(.1,2,.14,"#5A3A20",.95,0,-.44); b.box(2,.12,.14,"#5A3A20",0,1.88,-.44); const l = b.sub("fluegel", -.9, .02, -.44); l.box(.9,1.86,.06,"#8B5E3C",.45,0,0); l.kugel(.045,"#C9A64A",.8,.93,.05); const r = b.sub("fluegel2", .9, .02, -.44); r.box(.9,1.86,.06,"#8B5E3C",-.45,0,0); r.kugel(.045,"#C9A64A",-.8,.93,.05); }},
 {n:"Gartentor", i:"🚧", k:"Garten", w:1, h:1, d:1, tuer:true, f:b => { b.box(.1,.9,.1,"#E5E0D5",-.47,0,0); b.box(.1,.9,.1,"#E5E0D5",.47,0,0); const t = b.sub("fluegel", -.42, .05, 0); for (const x of [.08,.3,.52,.74]) t.box(.08,.7,.03,"#F4F1EA",x,0,0); for (const y of [.12,.52]) t.box(.84,.07,.03,"#E5E0D5",.42,y,-.03); }},
 {n:"Falltür", i:"🟫", k:"Bauteile", w:1, h:1, d:1, tuer:true, falltuer:true, f:b => { const t = b.sub("fluegel", 0, .88, -.48); t.box(.96,.08,.96,"#8B5E3C",0,0,.48); for (const x of [-.3,0,.3]) t.box(.04,.085,.9,"#6D4C33",x,0,.48); t.box(.12,.03,.05,"#333333",0,.08,.85); }},
 {n:"Fenster", i:"🪟", k:"Bauteile", w:1, h:1, d:1, wand:true, f:b => { b.box(1,1,.1,"#F4F4F4",0,0,-.45); b.box(.84,.84,.02,"#BFE6F5",0,.08,-.44,{op:.4}); b.box(.05,.84,.04,"#F4F4F4",0,.08,-.44); b.box(.84,.05,.04,"#F4F4F4",0,.48,-.44); }},
 {n:"Treppe", i:"📶", k:"Bauteile", w:1, h:1, d:1, f:b => { b.box(1,.5,1,"#B0A089",0,0,0); b.box(1,.5,.5,"#B0A089",0,.5,-.25); b.box(1,.02,.5,"#9A8B74",0,.5,.25); }},
 {n:"Säule", i:"🏛️", k:"Bauteile", w:1, h:2, d:1, f:b => { b.box(.8,.15,.8,"#E8E2D6",0,0,0); b.cyl(.28,.3,1.7,"#F2EEE6",0,.15,0,{seg:12}); b.box(.8,.15,.8,"#E8E2D6",0,1.85,0); }},
 {n:"Portal 1", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:1, schild:"Portal 1", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#3D8BFF",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#3D8BFF",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#3D8BFF",.42,y,0,{em:true}); }},
 {n:"Portal 2", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:2, schild:"Portal 2", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#FF5A5A",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FF5A5A",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FF5A5A",.42,y,0,{em:true}); }},
 {n:"Portal 3", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:3, schild:"Portal 3", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#3CCB6B",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#3CCB6B",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#3CCB6B",.42,y,0,{em:true}); }},
 {n:"Portal 4", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:4, schild:"Portal 4", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#FFB020",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FFB020",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FFB020",.42,y,0,{em:true}); }},
 {n:"Portal 5", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:5, schild:"Portal 5", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#B05CFF",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#B05CFF",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#B05CFF",.42,y,0,{em:true}); }},
 {n:"Portal 6", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:6, schild:"Portal 6", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#18C7C7",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#18C7C7",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#18C7C7",.42,y,0,{em:true}); }},
 {n:"Portal 7", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:7, schild:"Portal 7", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#FF6FB5",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FF6FB5",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FF6FB5",.42,y,0,{em:true}); }},
 {n:"Portal 8", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:8, schild:"Portal 8", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#9BD13A",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#9BD13A",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#9BD13A",.42,y,0,{em:true}); }},
 {n:"Portal 9", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:9, schild:"Portal 9", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#FF8A3D",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FF8A3D",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#FF8A3D",.42,y,0,{em:true}); }},
 {n:"Portal 10", i:"🌀", k:"Portale", w:1, h:3, d:1, frei:true, portal:10, schild:"Portal 10", f:b => { for (const x of [-.42,.42]) b.box(.16,2.7,.3,"#5E5A66",x,0,0); b.box(1,.22,.32,"#4A4652",0,2.7,0); b.box(.68,2.62,.06,"#E8E8F0",0,.04,0,{em:true, op:.55}); b.box(.5,2.3,.07,"#FFFFFF",0,.2,0,{op:.25}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#E8E8F0",-.42,y,0,{em:true}); for (const y of [.5,1.3,2.1]) b.box(.2,.08,.34,"#E8E8F0",.42,y,0,{em:true}); }},
 {n:"Zombie-Startpunkt", i:"🧟", k:"Verteidigung", w:3, h:1, d:3, flach:true, frei:true, spawn:true, schild:"Zombie-Start", f:b => { b.box(2.9,.02,2.9,"#2E2A36",0,0,0); b.box(2.3,.03,2.3,"#4B2A5E",0,0,0,{em:true, op:.85}); b.box(1.3,.035,1.3,"#7CFF6B",0,0,0,{em:true, op:.6}); b.box(.6,.04,.6,"#1B1622",0,0,0);
   for (let k = 0; k < 8; k++){ const a = k * Math.PI / 4; b.box(.34,.12,.34,"#7CFF6B",Math.sin(a) * 1.22,0,Math.cos(a) * 1.22,{em:true}); } }},
];
const KATS = [["Steine","🧱"],["Küche","🍳"],["Wohnen","🛋️"],["Schlafen","🛏️"],["Bad","🛁"],["Pflanzen","🪴"],["Deko","🎄"],["Garten","🌳"],["Bauteile","🪜"],["Verteidigung","🏰"],["Portale","🌀"]];
const OBJ = 100, KR = 1000, TI = 2000, istObj = t => t >= OBJ && t < KR, istKr = t => t >= KR && t < TI, istTier = t => t >= TI, gDef = t => G[t - OBJ];
const masse = (g, r) => r % 2 ? [g.d, g.h, g.w] : [g.w, g.h, g.d];
const matCache = new Map(), geoCache = new Map(), vorlagen = new Map();
function mat(c, o){ const k = c + "|" + (o.em ? 1 : 0) + "|" + (o.op || 1); let m = matCache.get(k); if (!m){ m = new T.MeshLambertMaterial({color:c, emissive:o.em ? c : "#000000", emissiveIntensity:o.em ? .75 : 0, transparent:!!o.op, opacity:o.op || 1, depthWrite:!o.op}); matCache.set(k, m); } return m; }
function geom(k, f){ let g = geoCache.get(k); if (!g){ g = f(); geoCache.set(k, g); } return g; }
function modell(g){
  const grp = new T.Group();
  const bauer = par => { const teil = (ge, c, x, y, z, o) => { o = o || {}; const m = new T.Mesh(ge, mat(c, o)); m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) m.scale.set(...o.s); if (o.name) m.name = o.name; if (o.aus) m.visible = false; par.add(m); };
    return {
      box:(w, h, d, c, x, y, z, o) => teil(geom("b" + w + "," + h + "," + d, () => new T.BoxGeometry(w, h, d)), c, x, y + h / 2, z, o),
      cyl:(rt, rb, h, c, x, y, z, o) => teil(geom("c" + rt + "," + rb + "," + h + "," + ((o || {}).seg || 16), () => new T.CylinderGeometry(rt, rb, h, (o || {}).seg || 16)), c, x, y + h / 2, z, o),
      kugel:(r, c, x, y, z, o) => teil(geom("k" + r, () => new T.SphereGeometry(r, 14, 10)), c, x, y, z, o),
      kegel:(r, h, c, x, y, z, o) => teil(geom("g" + r + "," + h + "," + ((o || {}).seg || 16), () => new T.ConeGeometry(r, h, (o || {}).seg || 16)), c, x, y + h / 2, z, o),
      sub:(name, x, y, z) => { const sg = new T.Group(); sg.name = name; sg.position.set(x, y, z); par.add(sg); return bauer(sg); }}; };
  g.f(bauer(grp)); if (g.schild){ const sp = schild(g.schild); sp.position.set(0, g.h + .35, 0); sp.scale.set(1.8, .45, 1); grp.add(sp); } return grp; }
function vorlage(t){ let v = vorlagen.get(t); if (!v){ v = modell(gDef(t)); vorlagen.set(t, v); } return v.clone(true); }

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
/* ---------- Chunk-Darstellung: alle einfachen Steine eines 16er-Würfels werden zu EINEM Mesh zusammengefasst,
   und nur Seiten, die man sehen kann, werden gezeichnet. So bleibt es auch bei sehr vielen Steinen flüssig. ---------- */
const CH = 16, chunks = new Map(), chunkInhalt = new Map(), chunkDirty = new Set();
const ckey = (cx, cy, cz) => cx + "," + cy + "," + cz, cvon = (x, y, z) => ckey(Math.floor(x / CH), Math.floor(y / CH), Math.floor(z / CH));
const BOXP = geo.attributes.position.array, BOXN = geo.attributes.normal.array, BOXU = geo.attributes.uv.array, BOXI = geo.index.array;
const FACE_D = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
let DECKT = null; const deckt = t => { if (!DECKT) DECKT = B.map(b => { const m = Array.isArray(b.m) ? b.m[0] : b.m; return !m.transparent && !(m.alphaTest > 0); }); return DECKT[t]; };
function chunkMark(x, y, z){ const cx = Math.floor(x / CH), cy = Math.floor(y / CH), cz = Math.floor(z / CH), lx = x - cx * CH, ly = y - cy * CH, lz = z - cz * CH;
  chunkDirty.add(ckey(cx, cy, cz)); if (lx === 0) chunkDirty.add(ckey(cx - 1, cy, cz)); else if (lx === CH - 1) chunkDirty.add(ckey(cx + 1, cy, cz));
  if (ly === 0) chunkDirty.add(ckey(cx, cy - 1, cz)); else if (ly === CH - 1) chunkDirty.add(ckey(cx, cy + 1, cz)); if (lz === 0) chunkDirty.add(ckey(cx, cy, cz - 1)); else if (lz === CH - 1) chunkDirty.add(ckey(cx, cy, cz + 1)); }
function chunkRein(b){ const u = b.userData, ck = cvon(u.x, u.y, u.z); let s = chunkInhalt.get(ck); if (!s){ s = new Set(); chunkInhalt.set(ck, s); } s.add(b); chunkMark(u.x, u.y, u.z); }
function chunkRaus(b){ const u = b.userData, s = chunkInhalt.get(cvon(u.x, u.y, u.z)); if (s){ s.delete(b); } chunkMark(u.x, u.y, u.z); }
function chunkBauen(ck){ const set = chunkInhalt.get(ck), alt = chunks.get(ck);
  if (alt){ gruppe.remove(alt); alt.geometry.dispose(); chunks.delete(ck); }
  if (!set || !set.size){ chunkInhalt.delete(ck); return; }
  const proMat = new Map(); let flaechen = 0;
  for (const b of set){ const u = b.userData, x = u.x, y = u.y, z = u.z, t = u.t, ms = B[t].m;
    for (let f = 0; f < 6; f++){ if (f === 3 && y === 0) continue; const d = FACE_D[f], nb = welt.get(key(x + d[0], y + d[1], z + d[2]));
      if (nb && nb.stein && (nb.userData.t === t || deckt(nb.userData.t))) continue;
      const mt = Array.isArray(ms) ? ms[f] : ms; let a = proMat.get(mt); if (!a){ a = []; proMat.set(mt, a); } a.push(x, y, z, f); flaechen++; } }
  if (!flaechen) return;
  const pos = new Float32Array(flaechen * 12), nor = new Float32Array(flaechen * 12), uv = new Float32Array(flaechen * 8), idx = new Uint32Array(flaechen * 6), g = new T.BufferGeometry(), mats = [];
  let v = 0, i = 0;
  for (const [mt, a] of proMat){ const start = i;
    for (let q = 0; q < a.length; q += 4){ const x = a[q] + .5, y = a[q + 1] + .5, z = a[q + 2] + .5, f = a[q + 3];
      for (let k = 0; k < 4; k++){ const j = f * 4 + k; pos[v * 3] = BOXP[j * 3] + x; pos[v * 3 + 1] = BOXP[j * 3 + 1] + y; pos[v * 3 + 2] = BOXP[j * 3 + 2] + z;
        nor[v * 3] = BOXN[j * 3]; nor[v * 3 + 1] = BOXN[j * 3 + 1]; nor[v * 3 + 2] = BOXN[j * 3 + 2]; uv[v * 2] = BOXU[j * 2]; uv[v * 2 + 1] = BOXU[j * 2 + 1]; v++; }
      const basis = v - 4; for (let k = 0; k < 6; k++) idx[i++] = BOXI[f * 6 + k] - f * 4 + basis; }
    g.addGroup(start, i - start, mats.length); mats.push(mt); }
  g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  const m = new T.Mesh(g, mats); m.matrixAutoUpdate = false; m.userData = {chunk:ck}; gruppe.add(m); chunks.set(ck, m); }
function chunksAktualisieren(){ if (!chunkDirty.size) return; for (const ck of chunkDirty) chunkBauen(ck); chunkDirty.clear(); }
function chunksLeeren(){ chunks.forEach(m => { gruppe.remove(m); m.geometry.dispose(); }); chunks.clear(); chunkInhalt.clear(); chunkDirty.clear(); }
{ const r0 = renderer.render.bind(renderer); renderer.render = (s, c) => { chunksAktualisieren(); r0(s, c); }; }
const vorschau = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.02, 1.02, 1.02)), new T.LineBasicMaterial({color:"#ffffff"})); vorschau.visible = false; scene.add(vorschau);

/* ---------- Welt ---------- */
const welt = new Map(), belegt = new Map(); let typ = 0, modus = "bauen", verlauf = [], rot = 0; let aufstellung = []; let simLaeuft = false, zombieStufe = 0, kampfAn = false;
const key = (x, y, z) => x + "," + y + "," + z, KF = k => k + ",f";
const inWelt = (x, y, z) => Math.abs(x + .5) < GROESSE / 2 && Math.abs(z + .5) < GROESSE / 2 && y >= 0 && y < HOEHE;
const zelle = (x, y, z) => { const k = key(x, y, z); return welt.get(k) || welt.get(belegt.get(k)); };
const istFrei = (x, y, z) => { const k = key(x, y, z); return !welt.has(k) && !belegt.has(k); };
const flachT = t => istObj(t) && !!(gDef(t) || {}).flach;
function setze(x, y, z, t, merken, r){
  if (istObj(t)) return setzeObj(x, y, z, t, merken, (r | 0) % 4);
  const k = key(x, y, z); if (!B[t] || !istFrei(x, y, z) || !inWelt(x, y, z)) return false; if (merken && laufen && imSpieler(x, y, z)) return false;
  const m = {stein:true, userData:{x, y, z, t}}; welt.set(k, m); chunkRein(m);
  if (merken) { verlauf.push(["+", x, y, z, t]); speichernBald(); netzB(["+", x, y, z, t]); lesePunkte(1); } return true;
}
function setzeObj(x, y, z, t, merken, r){
  const g = gDef(t); if (!g) return false; const [W, H, D] = masse(g, r);
  for (let dx = 0; dx < W; dx++) for (let dz = 0; dz < D; dz++) for (let dy = 0; dy < (g.flach ? 1 : H); dy++){
    const cx = x + dx, cy = y + dy, cz = z + dz; if (!inWelt(cx, cy, cz)) return false;
    if (g.flach){ if (welt.has(KF(key(cx, cy, cz)))) return false; } else if (!istFrei(cx, cy, cz)) return false;
    if (merken && laufen && !g.frei && !g.flach && imSpieler(cx, cy, cz)) return false; }
  let senk = 0; if (g.klein){ const u = zelle(x, y - 1, z); if (u && u.userData.obj){ const tp = gDef(u.userData.t).top; if (tp && tp < 1) senk = tp - 1; } }
  const m = vorlage(t); m.rotation.y = r * H2; m.position.set(x + W / 2, y + senk, z + D / 2);
  const k = g.flach ? KF(key(x, y, z)) : key(x, y, z); m.userData = {x, y, z, t, r, k, obj:true, flach:!!g.flach}; gruppe.add(m); welt.set(k, m); if (g.turm) tuerme.set(k, {cd:0});
  if (!g.flach) for (let dx = 0; dx < W; dx++) for (let dz = 0; dz < D; dz++) for (let dy = 0; dy < H; dy++) belegt.set(key(x + dx, y + dy, z + dz), k);
  if (merken) { verlauf.push(["+", x, y, z, t, r]); speichernBald(); netzB(["+", x, y, z, t, r]); lesePunkte(1); } return true;
}
function weg(x, y, z, merken, flach){
  const k0 = key(x, y, z), k = flach ? KF(k0) : k0; let m = welt.get(k); if (!m && !flach) m = welt.get(belegt.get(k)); if (!m) return false;
  const u = m.userData; if (m.stein) chunkRaus(m); else gruppe.remove(m); welt.delete(u.k || key(u.x, u.y, u.z)); if (u.k) tuerme.delete(u.k);
  if (u.obj && !u.flach){ const [W, H, D] = masse(gDef(u.t), u.r); for (let dx = 0; dx < W; dx++) for (let dz = 0; dz < D; dz++) for (let dy = 0; dy < H; dy++) belegt.delete(key(u.x + dx, u.y + dy, u.z + dz)); }
  if (merken) { verlauf.push(["-", u.x, u.y, u.z, u.t, u.r | 0]); speichernBald(); netzB(["-", u.x, u.y, u.z, u.flach ? 1 : 0]); lesePunkte(1); } return true;
}
function rueckgaengig(){ const v = verlauf.pop(); if (!v) return say("Nichts mehr rückgängig zu machen."); if (v[0] === "G"){ let n = v[1]; while (n-- > 0 && verlauf.length && verlauf[verlauf.length - 1][0] !== "G") rueckEinzel(verlauf.pop()); speichernBald(); zeichne(); return; } rueckEinzel(v); speichernBald(); zeichne(); }
function rueckEinzel(v){ if (v[0] === "+"){ const f = flachT(v[4]); weg(v[1], v[2], v[3], false, f); netzB(["-", v[1], v[2], v[3], f ? 1 : 0]); } else { setze(v[1], v[2], v[3], v[4], false, v[5]); netzB(["+", v[1], v[2], v[3], v[4], v[5] | 0]); } }
const steinDaten = m => { const u = m.userData; return u.obj ? (u.offen ? [u.x, u.y, u.z, u.t, u.r, 1] : [u.x, u.y, u.z, u.t, u.r]) : [u.x, u.y, u.z, u.t]; };
function tuerStellen(m, offen){ const g = gDef(m.userData.t); m.userData.offen = !!offen; const f = m.getObjectByName("fluegel"), f2 = m.getObjectByName("fluegel2"); if (g.falltuer){ if (f) f.rotation.x = offen ? -1.45 : 0; } else { if (f) f.rotation.y = offen ? -1.5 : 0; if (f2) f2.rotation.y = offen ? 1.5 : 0; } }
function tuerUmschalten(u){ const m = welt.get(u.k); if (!m) return false; const g = gDef(u.t), auf = !m.userData.offen;
  if (!auf && laufen){ const [W, H, D] = masse(g, u.r | 0); for (let dx = 0; dx < W; dx++) for (let dz = 0; dz < D; dz++) for (let dy = 0; dy < H; dy++) if (imSpieler(u.x + dx, u.y + dy, u.z + dz)){ say("Geh erst ganz durch die Tür, dann kannst du sie schließen."); return true; } }
  if (!auf && wesen.some(w => !w.tot && Math.floor(w.x) >= u.x && Math.floor(w.x) < u.x + masse(g, u.r | 0)[0] && Math.floor(w.z) >= u.z && Math.floor(w.z) < u.z + masse(g, u.r | 0)[2] && w.y < u.y + g.h && w.y + 1.5 > u.y)) { say("Da steht gerade jemand in der Tür."); return true; }
  tuerStellen(m, auf); ton("zug"); speichernBald(); netzB(["t", u.x, u.y, u.z, auf ? 1 : 0]); say((auf ? "🚪 " + g.n + " ist offen" : "🚪 " + g.n + " ist zu") + (auf ? "" : " – Zombies und Tiere kommen hier nicht mehr durch") + ". Nochmal antippen zum " + (auf ? "Schließen." : "Öffnen.")); zeichne(); return true; }
function allesSetzen(liste){ const auf = []; [...liste].sort((a, b) => ((istObj(a[3]) && (gDef(a[3]) || {}).klein) ? 1 : 0) - ((istObj(b[3]) && (gDef(b[3]) || {}).klein) ? 1 : 0) || a[1] - b[1]).forEach(s => { if (setze(s[0], s[1], s[2], s[3], false, s[4]) && s[5]){ const m = welt.get(key(s[0], s[1], s[2])); if (m) tuerStellen(m, true); } }); }
/* ---------- Projekte (5 Speicherplätze) ---------- */
let projekt = 0, meta = null;
function metaLaden(){ try { meta = JSON.parse(localStorage.getItem(PMETA) || "null"); } catch(e){}
  if (!meta || !Array.isArray(meta.liste)) meta = {aktiv:0, liste:Array.from({length:PANZ}, (_, i) => ({name:"Projekt " + (i + 1), g:64, n:0}))};
  try { const alt = localStorage.getItem(SPEICHER); if (alt && !localStorage.getItem(PDATEN(0))){ const d = JSON.parse(alt); localStorage.setItem(PDATEN(0), JSON.stringify({g:64, steine:d})); meta.liste[0].n = d.length; localStorage.removeItem(SPEICHER); } } catch(e){}
  meta.liste.forEach((p, i) => { if (!p.id) p.id = i + 1; }); meta.naechste = Math.max(meta.naechste || 0, ...meta.liste.map(p => p.id)) ; if (!meta.liste.length) meta.liste.push({id:++meta.naechste, name:"Projekt 1", g:64, n:0});
  projekt = Math.min(meta.liste.length - 1, Math.max(0, meta.aktiv | 0)); }
/* ---------- Sicherungen (IndexedDB): großer Speicher, automatische Zwischenstände ---------- */
let idbP = null; function idb(){ if (idbP) return idbP; idbP = new Promise((ok, f) => { try { const r = indexedDB.open("gh-baukasten", 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains("projekte")) d.createObjectStore("projekte"); if (!d.objectStoreNames.contains("sicherungen")) d.createObjectStore("sicherungen", {keyPath:"k", autoIncrement:true}).createIndex("pid", "pid"); }; r.onsuccess = () => ok(r.result); r.onerror = () => f(r.error); } catch(e){ f(e); } }); idbP.catch(() => {}); return idbP; }
function idbTx(store, modus, fn){ return idb().then(d => new Promise((ok, f) => { const tx = d.transaction(store, modus), st = tx.objectStore(store); const r = fn(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => f(tx.error); })).catch(() => null); }
function projektDaten(){ return {g:GROESSE, steine:[...welt.values()].map(steinDaten), krieger:aufstellung, tiere:tiereDaten(), team:teamCfg, sp:[+SP.x.toFixed(2), +SP.y.toFixed(2), +SP.z.toFixed(2)]}; }
let letzteSicherung = 0, aenderungen = 0;
function sicherung(grund, still){ if (netzGast || !welt.size) return Promise.resolve(); wolkenSicherung(/^vor/.test(grund)); const p = meta.liste[projekt], d = projektDaten(); aenderungen = 0; letzteSicherung = Date.now();
  return idbTx("sicherungen", "readwrite", st => st.add({pid:p.id, name:p.name, zeit:Date.now(), grund, n:d.steine.length, daten:d})).then(() => idbTx("sicherungen", "readwrite", st => { const r = st.index("pid").openCursor(IDBKeyRange.only(p.id), "prev"); let i = 0; r.onsuccess = () => { const c = r.result; if (!c) return; if (++i > 40) c.delete(); c.continue(); }; return r; })).then(() => { if (!still) say("🛟 Sicherung angelegt (" + grund + ")."); }); }
/* Cloud-Sicherung übers Spielkonto: je Projekt die letzte + eine ältere Fassung (komprimiert). Die ältere wird nicht
   durch einen viel kleineren Stand ersetzt – so überlebt eine große Welt auch ein versehentliches Löschen/Ersetzen. */
const WK = pid => "s:bk-wolke-" + pid, WIDX = "s:bk-wolke-index", wolkeZuletzt = {};
const angemeldet = () => !!(window.GHKonto && GHKonto.name);
async function packen(o){ const t = JSON.stringify(o); if (!window.CompressionStream) return "j:" + t; const b = await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer(); let s2 = ""; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s2 += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return "g:" + btoa(s2); }
async function entpacken(z){ if (!z) return null; if (z.slice(0, 2) === "j:") return JSON.parse(z.slice(2)); const bin = atob(z.slice(2)), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text()); }
async function wolkenSicherung(dringend){ if (!angemeldet() || netzGast || !welt.size) return; const p = meta.liste[projekt], jetzt = Date.now();
  if (!dringend && jetzt - (wolkeZuletzt[p.id] || 0) < 300000) return; wolkeZuletzt[p.id] = jetzt;
  try { const d = projektDaten(), neu = {zeit:jetzt, n:d.steine.length, z:await packen(d)}, alt = GHKonto.get(WK(p.id)) || {};
    let b = alt.b; if (alt.a && (!b || alt.a.n >= b.n * .7 || jetzt - b.zeit > 7 * 864e5)) b = alt.a; if (b && neu.n < b.n * .7) { /* große ältere Fassung behalten */ } 
    GHKonto.set(WK(p.id), {name:p.name, a:neu, b:b || null});
    const idx = (GHKonto.get(WIDX) || []).filter(e => e.pid !== p.id); idx.unshift({pid:p.id, name:p.name, zeit:jetzt, n:neu.n, nb:b ? b.n : 0}); GHKonto.set(WIDX, idx.slice(0, 40)); } catch(e){} }
setInterval(() => { if (aenderungen > 0 && Date.now() - letzteSicherung > 120000 && !netzGast) sicherung("automatisch", true); }, 30000);
addEventListener("pagehide", () => { try { if (aenderungen) sicherung("beim Verlassen", true); } catch(e){} });
function metaSpeichern(){ try { localStorage.setItem(PMETA, JSON.stringify(meta)); } catch(e){} }
if (window.GHKonto && GHKonto.vorSichern) GHKonto.vorSichern(() => { clearTimeout(spT); speichern(); return wolkenSicherung(true); });
let wartet = false; // große Welt wird noch aus dem Zusatzspeicher oder Spielkonto geholt – bis dahin nichts Leeres darüberspeichern
let spT; function speichernBald(){ aenderungen++; clearTimeout(spT); spT = setTimeout(speichern, welt.size > 200000 ? 8000 : welt.size > 20000 ? 3000 : 400); $("#anzahl").textContent = welt.size; }
function speichern(){ if (netzGast) return; if (wartet){ if (!welt.size) return; wartet = false; } const d = projektDaten(), steine = d.steine, pid = meta.liste[projekt].id;
  idbTx("projekte", "readwrite", st => st.put({zeit:Date.now(), daten:d}, pid));
  try { if (steine.length > 30000) throw 0; localStorage.setItem(PDATEN(projekt), JSON.stringify(d)); meta.liste[projekt].nurIdb = false; } catch(e){ meta.liste[projekt].nurIdb = true; try { localStorage.removeItem(PDATEN(projekt)); } catch(e2){} }
  meta.liste[projekt].n = steine.length; meta.liste[projekt].g = GROESSE; metaSpeichern(); projektListe(); }
function leeren(){ for (const m of welt.values()) if (!m.stein) gruppe.remove(m); chunksLeeren(); welt.clear(); belegt.clear(); tuerme.clear(); verlauf = []; wesenLeeren(true); aufstellung = []; weltBald(); }
function startwelt(){ // kleiner Baum und ein Häuschen als Anregung
  for (let y = 0; y < 4; y++) setze(-6, y, -4, 3);
  for (let x = -8; x <= -4; x++) for (let z = -6; z <= -2; z++) for (let y = 3; y <= 5; y++) if (Math.abs(x + 6) + Math.abs(z + 4) + (y - 3) < 4 && !(x === -6 && z === -4 && y === 3)) setze(x, y, z, 8);
  for (let x = 2; x <= 6; x++) for (let z = -2; z <= 2; z++){ setze(x, -0 + 0, z, 2); }
  for (let y = 1; y <= 3; y++) for (let x = 2; x <= 6; x++) for (let z = -2; z <= 2; z++) if ((x === 2 || x === 6 || z === -2 || z === 2) && !(z === 2 && x === 4 && y <= 2) && !(x === 6 && z === 0 && y === 2)) setze(x, y, z, 4);
  setze(6, 2, 0, 6);
  for (let x = 1; x <= 7; x++) for (let z = -3; z <= 3; z++) setze(x, 4, z, 11);
}
function laden(i){
  clearTimeout(spT); wartet = false;
  let d = null; try { d = JSON.parse(localStorage.getItem(PDATEN(i)) || "null"); } catch(e){}
  leeren(); const g = d && d.g ? d.g : meta.liste[i].g || 64; feldSetzen(g); projekt = i; meta.aktiv = i; metaSpeichern();
  if (d && d.steine) allesSetzen(d.steine); else if (meta.liste[i].n > 0 || meta.liste[i].nurIdb){ const pid = meta.liste[i].id; wartet = true; idbTx("projekte", "readonly", st => st.get(pid)).then(async r => { const da = r && r.daten && (r.daten.steine || []).length ? r : null; if (da && da.daten.steine.length === meta.liste[i].n || !window.GHKonto) return da; await GHKonto.bereit; const w = GHKonto.get(WK(pid)) || {}, f = w.a || w.b, daten = f ? await entpacken(f.z).catch(() => null) : null; return daten ? {daten} : da; }).then(r => { if (projekt !== i || welt.size) return; if (!r || !r.daten){ say("📁 Diese große Welt liegt noch auf dem anderen Gerät. Tippe dort im Baukasten auf 💾 Speichern."); return; } allesSetzen(r.daten.steine || []); aufstellung = r.daten.krieger || []; aufstellungZeigen(); $("#anzahl").textContent = welt.size; zeichne(); say("📁 Projekt aus dem Zusatzspeicher geladen (" + welt.size + " Steine)."); }); }
  else if (i === 0 && !d && !meta.liste.some(p => p.n)){ startwelt(); setTimeout(speichern, 0); }
  SP.gesetzt = false; SP.x = 0; SP.y = 0; SP.z = 6; if (d && d.sp){ [SP.x, SP.y, SP.z] = d.sp; SP.gesetzt = true; }
  aufstellung = (d && Array.isArray(d.krieger)) ? d.krieger : []; aufstellungZeigen(); tiereLaden(d && d.tiere); teamCfg = Object.assign({t:"", n:5, a:-1}, d && d.team); teamFelder(); begleiterRufen(true); simStart(); ziel.set(0, 2, 0); abst = Math.min(Math.max(34, g * .55), 140); $("#anzahl").textContent = welt.size; $("#feldgroesse").value = String(g); $("#pname").value = meta.liste[i].name; projektListe(); if (typeof figurZeigen === "function") figurZeigen(); }
function projektListe(){ const sel = $("#projekt"); sel.innerHTML = ""; meta.liste.forEach((p, i) => { const o = document.createElement("option"); o.value = i; o.textContent = (i + 1) + ". " + p.name + (p.n ? " (" + p.n.toLocaleString("de-DE") + " Steine)" : " – leer"); sel.append(o); }); sel.value = String(projekt); }
function neuesProjekt(name, still){ speichern(); meta.naechste = (meta.naechste || meta.liste.length) + 1; meta.liste.push({id:meta.naechste, name:(name || "Projekt " + (meta.liste.length + 1)).slice(0, 24), g:64, n:0}); metaSpeichern(); laden(meta.liste.length - 1); kamera(); if (!still) say("➕ Neues Projekt „" + meta.liste[projekt].name + "“ angelegt – dein altes bleibt erhalten."); return projekt; }

/* ---------- Kamera (Drehen, Zoomen, Verschieben) ---------- */
const ziel = new T.Vector3(0, 2, 0); let dreh = .75, neig = .62, abst = 34;
function kamera(){ neig = Math.max(.08, Math.min(1.5, neig)); abst = Math.max(4, Math.min(Math.max(110, GROESSE * 1.6), abst));
  cam.position.set(ziel.x + abst * Math.cos(neig) * Math.sin(dreh), ziel.y + abst * Math.sin(neig), ziel.z + abst * Math.cos(neig) * Math.cos(dreh)); cam.lookAt(ziel); zeichne(); }
function verschieben(dx, dy){ const f = abst / 600; const r = new T.Vector3(Math.cos(dreh), 0, -Math.sin(dreh)), v = new T.Vector3(Math.sin(dreh), 0, Math.cos(dreh)); ziel.addScaledVector(r, -dx * f).addScaledVector(v, -dy * f); ziel.x = Math.max(-GROESSE/2, Math.min(GROESSE/2, ziel.x)); ziel.z = Math.max(-GROESSE/2, Math.min(GROESSE/2, ziel.z)); kamera(); }

/* ---------- Zeigen & Klicken ---------- */
const ray = new T.Raycaster(), maus = new T.Vector2();
function treffer(cx, cy){
  const r = renderer.domElement.getBoundingClientRect(); if (cx === null) maus.set(0, 0); else maus.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(maus, cam); ray.far = laufen ? 7 : Infinity;
  const h = ray.intersectObjects(gruppe.children.concat([boden], wesenGruppe.children), true)[0]; if (!h) return null;
  if (h.object === boden){ const x = Math.floor(h.point.x), z = Math.floor(h.point.z); return {neu:[x, 0, z], alt:null, n:[0, 1, 0]}; }
  let o = h.object; while (o.parent && o.parent !== gruppe && o.parent !== wesenGruppe) o = o.parent;
  if (o.userData && o.userData.chunk){ const n = h.face.normal, nn = [Math.round(n.x), Math.round(n.y), Math.round(n.z)], b = welt.get(key(Math.floor(h.point.x - nn[0] * .01), Math.floor(h.point.y - nn[1] * .01), Math.floor(h.point.z - nn[2] * .01)));
    if (!b) return null; const d = b.userData; return {neu:[d.x + nn[0], d.y + nn[1], d.z + nn[2]], alt:d, n:nn}; }
  if (o.parent === wesenGruppe){ const w = o.userData.wesen; return {neu:[Math.floor(h.point.x), Math.floor(w.y), Math.floor(h.point.z)], alt:null, wesen:w, n:[0, 1, 0]}; }
  const d = o.userData;
  if (d.obj){
    if (d.flach) return {neu:[Math.floor(h.point.x), d.y, Math.floor(h.point.z)], alt:d, n:[0, 1, 0]};
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld), ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    const nn = ay >= ax && ay >= az ? [0, Math.sign(n.y), 0] : ax >= az ? [Math.sign(n.x), 0, 0] : [0, 0, Math.sign(n.z)];
    const c = [Math.floor(h.point.x - nn[0] * .001), Math.floor(h.point.y - nn[1] * .001), Math.floor(h.point.z - nn[2] * .001)];
    return {neu:[c[0] + nn[0], c[1] + nn[1], c[2] + nn[2]], alt:d, n:nn}; }
  const n = h.face.normal, nn = [Math.round(n.x), Math.round(n.y), Math.round(n.z)]; return {neu:[d.x + nn[0], d.y + nn[1], d.z + nn[2]], alt:d, n:nn};
}
// Wand-Gegenstände (Leiter, Bild, Tür …) drehen sich mit dem Rücken zur angeklickten Wand; auf einer Leiter übernimmt die nächste deren Richtung
function wandDrehung(h){ const n = h.n; if (n[1] === 1 && h.alt && h.alt.obj && gDef(h.alt.t).wand) return h.alt.r | 0; if (n[0] === 0 && n[2] === 1) return 0; if (n[0] === 1) return 1; if (n[2] === -1) return 2; if (n[0] === -1) return 3; return rot; }
/* ---------- Viele Steine auf einmal (Breite × Höhe × Tiefe) ---------- */
let bauMass = {b:1, h:1, t:1}; try { const m = JSON.parse(localStorage.getItem("bk-mass") || "null"); if (m && m.b) bauMass = {b:m.b, h:m.h, t:m.t}; } catch(e){}
const MASS_MAX = 16, MASS_GESAMT = 1024;
const mehrfach = () => bauMass.b * bauMass.h * bauMass.t > 1;
function massAchsen(){ const f = new T.Vector3(); cam.getWorldDirection(f); const vor = Math.abs(f.x) > Math.abs(f.z) ? [Math.sign(f.x) || 1, 0] : [0, Math.sign(f.z) || 1]; return {vor, rechts:[-vor[1], vor[0]]}; }
function massZellen(start, runter){ const {vor, rechts} = massAchsen(), z = [];
  for (let k = 0; k < bauMass.h; k++) for (let j = 0; j < bauMass.t; j++) for (let i = 0; i < bauMass.b; i++){ if (z.length >= MASS_GESAMT) return z;
    z.push([start[0] + rechts[0] * i + vor[0] * j, start[1] + (runter ? -k : k), start[2] + rechts[1] * i + vor[1] * j]); }
  return z; }
function massBox(zellen){ let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; zellen.forEach(c => { for (let i = 0; i < 3; i++){ a[i] = Math.min(a[i], c[i]); b[i] = Math.max(b[i], c[i]); } }); return {p:a, W:b[0] - a[0] + 1, H:b[1] - a[1] + 1, D:b[2] - a[2] + 1}; }
function massSetzen(start){ let n = 0, ich = false; leseDeckel = true; for (const c of massZellen(start, false)){ if (laufen && imSpieler(...c)){ ich = true; continue; } if (setze(...c, typ, true, 0)) n++; } leseDeckel = false; lesePunkte(Math.min(n, 10));
  if (n > 1) verlauf.push(["G", n]); if (n) ton("setzen"); say(n ? "🧱 " + n + " Steine gesetzt (" + bauMass.b + " breit × " + bauMass.h + " hoch × " + bauMass.t + " tief)." + (ich ? " Wo du selbst stehst, bleibt frei." : "") + (n > 1 ? " ↶ Zurück nimmt alle auf einmal weg." : "") : ich ? "Da stehst du gerade selbst." : "Da ist schon alles voll – oder hier ist der Rand der Welt."); }
function massAbbauen(a){ let n = 0; leseDeckel = true; for (const c of massZellen([a.x, a.y, a.z], true)){ const m = zelle(...c); if (!m || m.userData.obj) continue; if (weg(...c, true, false)) n++; } leseDeckel = false; lesePunkte(Math.min(n, 10));
  if (n > 1) verlauf.push(["G", n]); if (n){ hau([a.x, a.y, a.z]); ton("hauen"); } say(n ? "⛏️ " + n + " Steine abgebaut." + (n > 1 ? " ↶ Zurück holt alle wieder." : "") : "Hier gab es nichts abzubauen."); }
function massText(){ return bauMass.b + "×" + bauMass.h + "×" + bauMass.t; }
function massZeigen(){ const k = document.getElementById("massKnopf"); if (k){ k.textContent = "📐 " + (mehrfach() ? massText() : "1 Stein"); k.classList.toggle("an", mehrfach()); k.classList.toggle("alt", !mehrfach()); }
  ["b", "h", "t"].forEach(a => { const e = document.getElementById("mass-" + a); if (e) e.textContent = bauMass[a]; });
  const s = document.getElementById("massSumme"); if (s) s.textContent = Math.min(MASS_GESAMT, bauMass.b * bauMass.h * bauMass.t) + " Steine pro Klick"; }
function massStellen(m){ bauMass = {b:Math.max(1, Math.min(MASS_MAX, m.b)), h:Math.max(1, Math.min(MASS_MAX, m.h)), t:Math.max(1, Math.min(MASS_MAX, m.t))}; try { localStorage.setItem("bk-mass", JSON.stringify(bauMass)); } catch(e){} massZeigen(); vorschau.visible = false; zeichne(); }
function aktion(cx, cy, abbauen){
  const h = treffer(cx, cy); if (!h) return;
  if (modus === "waffe" && !abbauen){ if (laufen) angriff(); else say("⚔️ Die Waffe benutzt du beim 🚶 Laufen."); return; }
  if (h.wesen && (abbauen || modus === "abbauen")){ kriegerEntfernen(h.wesen); return; }
  if (!abbauen && modus !== "abbauen" && modus !== "pipette" && h.alt && h.alt.obj && gDef(h.alt.t).tuer){ tuerUmschalten(h.alt); zeigeVorschau(cx, cy); return; }
  if (laufen && h.alt === null && modus !== "bauen") return;
  if (abbauen || modus === "abbauen"){ if (h.alt){ const a = h.alt; if (mehrfach() && !a.obj) massAbbauen(a); else { weg(a.x, a.y, a.z, true, !!a.flach); hau([a.x, a.y, a.z]); ton("hauen"); } } }
  else if (modus === "pipette"){ if (h.alt){ if (h.alt.obj){ rot = h.alt.r | 0; } waehle(h.alt.t); setModus("bauen"); } else if (h.wesen && h.wesen.kNr !== undefined) waehle(KR + h.wesen.kNr); }
  else if (istKr(typ)){ kriegerSetzen(h.neu, typ - KR); }
  else if (istTier(typ)){ tierSetzen(h.neu, typ - TI); }
  else if (mehrfach() && !istObj(typ)){ massSetzen(h.neu); }
  else { let r = rot; if (istObj(typ) && gDef(typ).wand) r = wandDrehung(h);
    if (setze(...h.neu, typ, true, r)) ton("setzen"); else if (laufen && imSpieler(...h.neu)) say("Da stehst du gerade selbst."); else say(!inWelt(...h.neu) ? "Hier ist der Rand der Welt (" + GROESSE + "×" + GROESSE + ", " + HOEHE + " hoch)." : istObj(typ) ? "Dafür ist hier kein Platz – " + gDef(typ).n + " braucht " + masse(gDef(typ), r).join("×") + " Felder. Mit 🔄 Drehen (Taste T) passt es vielleicht." : "Da ist schon ein Baustein."); }
  zeigeVorschau(cx, cy); zeichne();
}
const splitter = [];
function hau([x, y, z], farbe){ // kleine Bröckel beim Abbauen
  const g = geom("splitter", () => new T.BoxGeometry(.18, .18, .18)), mt = mat(farbe || "#8a8a8a", {});
  for (let i = 0; i < 8; i++){ const m = new T.Mesh(g, mt); m.position.set(x + .5, y + .5, z + .5); m.userData.v = new T.Vector3(Math.random() - .5, Math.random() * 1.2, Math.random() - .5).multiplyScalar(5); m.userData.t = 0; scene.add(m); splitter.push(m); }
  animiere();
}
let anim = false, tAlt = 0;
function animiere(){ if (anim) return; anim = true; tAlt = performance.now(); requestAnimationFrame(schritt); }
function splitterSchritt(dt){ effekteSchritt(dt); for (let i = splitter.length - 1; i >= 0; i--){ const m = splitter[i]; if (!m.userData.leicht) m.userData.v.y -= 18 * dt; m.position.addScaledVector(m.userData.v, dt); m.userData.t += dt; m.scale.setScalar(Math.max(.01, 1 - m.userData.t * 1.6)); if (m.userData.t > .6){ scene.remove(m); splitter.splice(i, 1); } } }
function schritt(t){ const dt = Math.min(.05, (t - tAlt) / 1000); tAlt = t; if (laufen || simLaeuft){ anim = false; return; } splitterSchritt(dt);
  renderer.render(scene, cam); if (splitter.length) requestAnimationFrame(schritt); else anim = false; }
function vorschauSetzen(h){
  if (!h || modus === "waffe" || modus === "schieben"){ vorschau.visible = false; return; }
  let p, W = 1, H = 1, D = 1;
  if (modus === "bauen" && mehrfach() && !istObj(typ) && !istKr(typ) && !istTier(typ)){ const bx = massBox(massZellen(h.neu, false)); p = bx.p; W = bx.W; H = bx.H; D = bx.D; }
  else if (modus === "abbauen" && mehrfach() && h.alt && !h.alt.obj){ const a = h.alt, bx = massBox(massZellen([a.x, a.y, a.z], true)); p = bx.p; W = bx.W; H = bx.H; D = bx.D; vorschau.scale.set(W, H, D); vorschau.position.set(p[0] + W / 2, p[1] + H / 2, p[2] + D / 2); vorschau.material.color.set("#ff4d4d"); vorschau.visible = true; return; }
  else if (modus === "bauen"){ p = h.neu; if (istKr(typ) || istTier(typ)){ W = .8; H = 1.9; D = .8; p = [p[0] + .1, p[1], p[2] + .1]; } else if (istObj(typ)){ const g = gDef(typ); [W, H, D] = masse(g, g.wand ? wandDrehung(h) : rot); if (g.flach) H = .05; } }
  else { if (h.wesen){ const w = h.wesen; W = .8; H = 1.9; D = .8; p = [w.x - .4, w.y, w.z - .4]; } else { const a = h.alt; if (!a){ vorschau.visible = false; return; } p = [a.x, a.y, a.z]; if (a.obj){ [W, H, D] = masse(gDef(a.t), a.r | 0); if (a.flach) H = .05; } } }
  vorschau.scale.set(W, H, D); vorschau.position.set(p[0] + W / 2, p[1] + H / 2, p[2] + D / 2); vorschau.material.color.set(modus === "abbauen" ? "#ff4d4d" : "#ffffff"); vorschau.visible = true; }
function zeigeVorschau(cx, cy){ vorschauSetzen(treffer(cx, cy)); zeichne(); }

/* Zeiger: 1 Finger/linke Maus = drehen, 2 Finger = zoomen + schieben, Tippen = Aktion, rechte Maus = abbauen, mittlere/Shift = schieben */
/* ---------- Laufen (Ego-Ansicht) ---------- */
const el = renderer.domElement;
let laufen = false; const ton = n => { if (window.GHTon) GHTon(n); };
let wesenPruef = false, portalSperre = null;
const SP = {x:0, y:0, z:6, vx:0, vy:0, vz:0, gier:0, nick:-.15, boden:false, B:.3, H:1.75, A:1.6};
const fester = (x, y, z) => { if (y < 0) return true; const m = zelle(x, y, z); if (!m || m.userData.t === 7) return false; if (!m.userData.obj) return true; const g = gDef(m.userData.t); if (g.portal) return wesenPruef; if (g.frei) return false; if (g.tuer){ if (m.userData.offen) return false; if (g.falltuer) return y === m.userData.y; } return true; };
function leiterBei(px, py, pz, b, hh){ for (let x = Math.floor(px - b); x <= Math.floor(px + b - 1e-6); x++) for (let z = Math.floor(pz - b); z <= Math.floor(pz + b - 1e-6); z++) for (let y = Math.floor(py); y <= Math.floor(py + hh - 1e-6); y++){ const m = zelle(x, y, z); if (m && m.userData.obj && gDef(m.userData.t).leiter) return true; } return false; }
function imSpieler(x, y, z){ return x + 1 > SP.x - SP.B && x < SP.x + SP.B && z + 1 > SP.z - SP.B && z < SP.z + SP.B && y + 1 > SP.y && y < SP.y + SP.H; }
function kollidiertK(px, py, pz, b, hh){ for (let x = Math.floor(px - b); x <= Math.floor(px + b - 1e-6); x++) for (let z = Math.floor(pz - b); z <= Math.floor(pz + b - 1e-6); z++) for (let y = Math.floor(py); y <= Math.floor(py + hh - 1e-6); y++) if (fester(x, y, z)) return true;
  return Math.abs(px) > GROESSE / 2 - b || Math.abs(pz) > GROESSE / 2 - b; }
const kollidiert = (px, py, pz) => kollidiertK(px, py, pz, SP.B, SP.H);
function obenFrei(x, z){ let y = 0; while (y < HOEHE && (fester(Math.floor(x), y, Math.floor(z)) || fester(Math.floor(x), y + 1, Math.floor(z)))) y++; return y; }
// Spielfigur (eigene Klötzchenfigur) für die Draufsicht
const figur = new T.Group(); (() => { const bx = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({color:c})); m.position.set(x, y, z); figur.add(m); };
  bx(.5, .7, .3, "#1E5BC6", 0, 1.05, 0); bx(.22, .7, .26, "#24324F", -.13, .35, 0); bx(.22, .7, .26, "#24324F", .13, .35, 0); bx(.18, .62, .22, "#F2C9A0", -.36, 1.08, 0); bx(.18, .62, .22, "#F2C9A0", .36, 1.08, 0);
  bx(.44, .44, .44, "#F2C9A0", 0, 1.62, 0); bx(.48, .14, .5, "#F5B301", 0, 1.88, .03); bx(.48, .06, .2, "#F5B301", 0, 1.82, .3); bx(.07, .07, .02, "#0B1F45", -.1, 1.66, .23); bx(.07, .07, .02, "#0B1F45", .1, 1.66, .23); })();
scene.add(figur);
function figurZeigen(){ figur.position.set(SP.x, SP.y, SP.z); figur.rotation.y = SP.gier + Math.PI; figur.visible = !laufen; if (typeof waffeZeigen === "function") waffeZeigen(); }
const tasten = new Set(), stick = {x:0, y:0}; let springen = false;
document.addEventListener("keydown", e => { if (!laufen || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","shift"].includes(k)){ tasten.add(k); e.preventDefault(); } });
document.addEventListener("keyup", e => tasten.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => tasten.clear());
let tLauf = 0, schrittTon = 0;

/* Portale: gleiche Nummer = Verbindung; Zombies und Tiere kommen nicht durch */
function portalPruefen(){ const m = zelle(Math.floor(SP.x), Math.floor(SP.y + .2), Math.floor(SP.z)), g = m && m.userData.obj && !m.userData.flach ? gDef(m.userData.t) : null;
  if (!g || !g.portal){ portalSperre = null; return; } const k = m.userData.k; if (portalSperre === k) return; portalSperre = k;
  const alle = [...welt.values()].filter(o => o.userData.obj && !o.userData.flach && (gDef(o.userData.t) || {}).portal === g.portal).sort((a, b) => a.userData.k < b.userData.k ? -1 : 1);
  if (alle.length < 2){ say("🌀 " + g.n + " hat noch kein Gegenstück – bau irgendwo ein zweites „" + g.n + "“, dann bringt es dich dorthin."); return; }
  const z = alle[(alle.indexOf(m) + 1) % alle.length].userData; SP.x = z.x + .5; SP.z = z.z + .5; SP.y = z.y; SP.vy = 0; portalSperre = z.k; ton("sprung");
  say("🌀 " + g.n + " → " + g.n + (alle.length > 2 ? " (" + ((alle.indexOf(m) + 1) % alle.length + 1) + " von " + alle.length + ")" : "") + " – Zombies können dir nicht folgen!"); }
function laufSchritt(t){
  if (!laufen) return; const dt = Math.min(.05, (t - (tLauf || t)) / 1000); tLauf = t;
  if (lesePause){ renderer.render(scene, cam); requestAnimationFrame(laufSchritt); return; } const leseX = SP.x, leseZ = SP.z;
  let f = (tasten.has("w") || tasten.has("arrowup") ? 1 : 0) - (tasten.has("s") || tasten.has("arrowdown") ? 1 : 0) - stick.y, q = (tasten.has("d") || tasten.has("arrowright") ? 1 : 0) - (tasten.has("a") || tasten.has("arrowleft") ? 1 : 0) + stick.x;
  const l = Math.hypot(f, q); if (l > 1){ f /= l; q /= l; }
  const tempo = tasten.has("shift") ? 7 : 4.3, nass = welt.has(key(Math.floor(SP.x), Math.floor(SP.y + .5), Math.floor(SP.z))) && welt.get(key(Math.floor(SP.x), Math.floor(SP.y + .5), Math.floor(SP.z))).userData.t === 7;
  const sx = Math.sin(SP.gier), cz = Math.cos(SP.gier), v = tempo * (nass ? .5 : 1);
  const vx = (-sx * f + cz * q) * v, vz = (-cz * f - sx * q) * v;
  if ((tasten.has(" ") || springen) && (SP.boden || nass)){ SP.vy = nass ? 4 : 8.2; SP.boden = false; if (!nass) ton("sprung"); }
  const leiter = leiterBei(SP.x, SP.y + .05, SP.z, SP.B + .08, SP.H);
  if (leiter){ const hoch = f > .2 || tasten.has(" ") || springen, runter = f < -.2; SP.vy = hoch ? 3.4 : runter ? -3 : Math.max(SP.vy - 25 * dt, -1.2); if (hoch && !SP.kletterTon){ SP.kletterTon = .35; ton("schritt"); } SP.kletterTon = Math.max(0, (SP.kletterTon || 0) - dt); }
  else { SP.vy -= (nass ? 8 : 25) * dt; SP.vy = Math.max(SP.vy, nass ? -3 : -40); }
  let nx = SP.x + vx * dt; if (!kollidiert(nx, SP.y, SP.z)) SP.x = nx; else if (SP.boden && !kollidiert(nx, SP.y + 1.01, SP.z) && !kollidiert(SP.x, SP.y + 1.01, SP.z)) { SP.x = nx; SP.y += 1.01; } // automatisch 1 Stufe hoch
  let nz = SP.z + vz * dt; if (!kollidiert(SP.x, SP.y, nz)) SP.z = nz; else if (SP.boden && !kollidiert(SP.x, SP.y + 1.01, nz) && !kollidiert(SP.x, SP.y + 1.01, SP.z)) { SP.z = nz; SP.y += 1.01; }
  const ny = SP.y + SP.vy * dt; if (!kollidiert(SP.x, ny, SP.z)){ SP.y = ny; SP.boden = false; } else { if (SP.vy < 0){ SP.boden = true; SP.y = Math.ceil(ny - 1e-6) > ny ? Math.floor(ny) + (kollidiert(SP.x, Math.floor(ny) + 1, SP.z) ? 1 : 1) : Math.round(ny); while (kollidiert(SP.x, SP.y, SP.z) && SP.y < HOEHE) SP.y = Math.floor(SP.y) + 1; } SP.vy = 0; }
  if (SP.y < -5){ SP.y = obenFrei(SP.x, SP.z); SP.vy = 0; }
  portalPruefen(); { const d = Math.hypot(SP.x - leseX, SP.z - leseZ); if (d < 2){ leseLauf += d; if (leseLauf >= 4){ leseLauf -= 4; lesePunkte(1); } } }
  if (SP.boden && l > .1){ schrittTon += dt * tempo; if (schrittTon > 1.7){ schrittTon = 0; ton("schritt"); } }
  cam.position.set(SP.x, SP.y + SP.A, SP.z); cam.rotation.set(SP.nick, SP.gier, 0, "YXZ");
  if (!touch && document.pointerLockElement === el) vorschauSetzen(treffer(null)); else vorschau.visible = false;
  splitterSchritt(dt); simSchritt(dt); waffeSchritt(dt);
  renderer.render(scene, cam); requestAnimationFrame(laufSchritt);
}
const touch = matchMedia("(pointer: coarse)").matches;
function laufenAn(an){
  laufen = an; $("#laufen").textContent = an ? "🛰️ Draufsicht" : "🚶 Laufen"; $("#laufen").classList.toggle("an", an); $("#laufen").classList.toggle("alt", !an);
  wrap.classList.toggle("bk-ego", an); vorschau.visible = false; zeiger.clear(); start = null; tasten.clear(); stick.x = stick.y = 0;
  if (an){ if (!SP.gesetzt){ SP.x = ziel.x + .01; SP.z = ziel.z + 6.01; SP.gesetzt = true; } SP.y = Math.max(SP.y, 0); if (kollidiert(SP.x, SP.y, SP.z)) SP.y = obenFrei(SP.x, SP.z); SP.vy = 0; SP.gier = Math.atan2(SP.x - ziel.x, SP.z - ziel.z); cam.fov = 70; cam.updateProjectionMatrix(); figurZeigen(); tLauf = 0; requestAnimationFrame(laufSchritt);
    if (zombieStufe && !spielerTot) say((touch ? "🧟 Zombies! Stick = gehen, rechts wischen = umschauen, 💥 = " : "🧟 Zombies! Ins Bild klicken, W/A/S/D gehen, Maus umschauen, Linksklick = ") + (waffe === "flinte" ? "Schrotflinte" : "Schaufel") + ". G = Waffe wechseln, B = bauen, V = Waffe, Leitern hochklettern mit W/Leertaste.");
    else say(touch ? "🚶 Laufen: Links der Stick zum Gehen, rechts wischen zum Umschauen, ⤒ zum Springen, an Leitern hochklettern. Antippen setzt bzw. baut ab." : "🚶 Laufen: Klicke ins Bild, dann W/A/S/D gehen, Maus umschauen, Leertaste springen, Shift rennen, an Leitern mit W hochklettern. Linksklick = " + (modus === "abbauen" ? "abbauen" : "bauen") + ", Rechtsklick = abbauen, Esc = Maus frei.");
    waffeZeigen();
  } else { if (document.pointerLockElement) document.exitPointerLock(); cam.fov = 55; cam.updateProjectionMatrix(); ziel.set(SP.x, Math.max(2, SP.y + 1), SP.z); figurZeigen(); kamera(); if (modus !== "waffe") setModus(modus); else if (zombieStufe) say("🛰️ Draufsicht – die Zombies warten, bis du wieder 🚶 läufst."); waffeZeigen(); simStart(); }
}
// Maus: Zeiger fangen, umschauen, klicken
el.addEventListener("mousedown", e => { if (!laufen || touch) return; if (document.pointerLockElement !== el){ el.requestPointerLock(); return; } if (e.button === 0 && modus === "waffe") feuerHalten = true; aktion(null, null, e.button === 2); });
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
el.addEventListener("wheel", e => { if (laufen){ if (modus === "waffe"){ e.preventDefault(); waffeWechseln(e.deltaY > 0 ? 1 : -1); } return; } e.preventDefault(); abst *= Math.exp(e.deltaY * .001); kamera(); }, {passive:false});
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (laufen){ if (/^[0-9]$/.test(k) && modus === "waffe") waffeWaehlen(SPW[(+k + 9) % 10].id); else if (/^[1-9]$/.test(k)) waehle(+k - 1); else if (k === "b") setModus("bauen"); else if (k === "x") setModus("abbauen"); else if (k === "z" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); rueckgaengig(); } return; }
  if (k === "w") verschieben(0, 40); else if (k === "s") verschieben(0, -40); else if (k === "a") verschieben(40, 0); else if (k === "d") verschieben(-40, 0);
  else if (k === "q"){ dreh += .15; kamera(); } else if (k === "e"){ dreh -= .15; kamera(); } else if (k === "r"){ ziel.y = Math.min(HOEHE, ziel.y + 1); kamera(); } else if (k === "f"){ ziel.y = Math.max(0, ziel.y - 1); kamera(); }
  else if (k === "z" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); rueckgaengig(); }
  else if (/^[1-9]$/.test(k)) waehle(+k - 1); else if (k === "b") setModus("bauen"); else if (k === "x") setModus("abbauen"); });

/* ---------- Bedienung ---------- */
const typName = t => istTier(t) ? TIERE[t - TI].n : istKr(t) ? (kDesigns[t - KR] || {}).n || "Krieger" : istObj(t) ? gDef(t).n : B[t].n;
function setModus(m){ modus = m; document.querySelectorAll("[data-modus]").forEach(b => { const on = b.dataset.modus === m; b.classList.toggle("an", on); b.classList.toggle("alt", !on); }); vorschau.visible = false; waffeZeigen();
  say(m === "bauen" ? "🧱 Bauen: Tippe auf den Boden oder an einen Baustein – " + typName(typ) + " wird " + (istKr(typ) || istTier(typ) ? "aufgestellt." : "angesetzt.") : m === "abbauen" ? "⛏️ Abbauen: Tippe auf einen Baustein, Gegenstand oder Krieger, um ihn wegzunehmen." : m === "pipette" ? "🎯 Tippe auf einen Baustein oder Gegenstand, um ihn zu übernehmen." : m === "waffe" ? "⚔️ Waffe: Beim 🚶 Laufen klicken/tippen = " + (waffe === "flinte" ? "Schrotflinte abfeuern" : "mit der Schaufel zuschlagen") + ". Taste G wechselt die Waffe." : "✋ Verschieben: Ziehen bewegt die Ansicht."); }
let kat = "Steine";
function waehle(t){ typ = t; if (itemInfo(t)) zuletztMerken(t); const warSuche = !!suche.value; suche.value = ""; const k = istTier(t) ? "Tiere" : istKr(t) ? "Krieger" : istObj(t) ? gDef(t).k : "Steine"; if (k !== kat || warSuche){ kat = k; paletteZeigen(); }
  document.querySelectorAll(".bk-stein").forEach(b => b.classList.toggle("an", +b.dataset.t === t));
  if (modus !== "bauen") setModus("bauen"); else say((istTier(t) ? "🐾 Aussetzen: " : istKr(t) ? "⚔️ Aufstellen: " : "🧱 Bauen mit: ") + typName(t) + (istObj(t) ? " (" + masse(gDef(t), rot).join("×") + " Felder" + (gDef(t).wand ? ", richtet sich zur Wand aus" : " – 🔄 Drehen mit Taste T") + ")" : "")); }
function knopf(icon, name, t, titel){ const k = document.createElement("button"); k.type = "button"; k.className = "bk-stein" + (t === typ ? " an" : ""); k.dataset.t = t; k.title = titel || name; k.innerHTML = "<span>" + icon + "</span><small>" + name + "</small>"; k.onclick = () => waehle(t); return k; }
const pal = $("#palette"), katLeiste = document.createElement("div"), subLeiste = document.createElement("div"), suche = document.createElement("input"), zuletztEl = document.createElement("div");
katLeiste.className = "bk-kats"; subLeiste.className = "bk-kats bk-sub"; zuletztEl.className = "bk-zuletzt"; suche.type = "search"; suche.className = "bk-suche"; suche.placeholder = "🔍 Suchen – z. B. Sofa, Leiter, Kuh, Minigun"; suche.autocomplete = "off"; suche.setAttribute("aria-label", "Gegenstand suchen");
const sucheZeile = document.createElement("div"); sucheZeile.className = "bk-suchzeile"; sucheZeile.append(suche, zuletztEl); pal.before(katLeiste, subLeiste, sucheZeile);
const GRUPPEN = [["Steine","🧱",["Steine"]],["Einrichtung","🛋️",["Küche","Wohnen","Schlafen","Bad","Deko"]],["Natur","🌳",["Pflanzen","Garten","Tiere"]],["Bauteile","🪜",["Bauteile","Verteidigung","Portale"]],["Krieger","⚔️",["Krieger"]],["Waffen","🔫",["Waffen"]]];
const KICON = Object.fromEntries(KATS.concat([["Tiere","🐄"],["Krieger","⚔️"],["Waffen","🔫"]])), gruppeVon = k => GRUPPEN.find(g => g[2].includes(k)) || GRUPPEN[0];
const erstesWaehlen = () => { if (kat === "Waffen") return; const e = pal.querySelector(".bk-stein[data-t]"); if (e) waehle(+e.dataset.t); };
GRUPPEN.forEach(([n, ic, subs]) => { const b = document.createElement("button"); b.type = "button"; b.className = "bk-kat"; b.dataset.gr = n; b.textContent = ic + " " + n; b.onclick = () => { kat = subs[0]; suche.value = ""; paletteZeigen(); erstesWaehlen(); }; katLeiste.append(b); });
function katZeigen(){ const gr = gruppeVon(kat), such = !!suche.value.trim(); katLeiste.querySelectorAll(".bk-kat").forEach(b => b.classList.toggle("an", !such && b.dataset.gr === gr[0])); subLeiste.innerHTML = ""; subLeiste.hidden = gr[2].length < 2 || such;
  gr[2].forEach(k => { const b = document.createElement("button"); b.type = "button"; b.className = "bk-kat" + (k === kat ? " an" : ""); b.textContent = KICON[k] + " " + k; b.onclick = () => { kat = k; paletteZeigen(); erstesWaehlen(); }; subLeiste.append(b); }); }
const itemInfo = t => istTier(t) ? [TIERE[t - TI].i, TIERE[t - TI].n] : istKr(t) ? (kDesigns[t - KR] ? [(WAFFEN[kDesigns[t - KR].waffe] || WAFFEN.schwert).i, kDesigns[t - KR].n] : null) : istObj(t) ? (gDef(t) ? [gDef(t).i, gDef(t).n] : null) : B[t] ? [ICON[t], B[t].n] : null;
let zuletzt = []; try { zuletzt = JSON.parse(localStorage.getItem("gh-baukasten-zuletzt") || "[]"); } catch(e){}
function zuletztMerken(t){ zuletzt = [t].concat(zuletzt.filter(x => x !== t)).slice(0, 8); try { localStorage.setItem("gh-baukasten-zuletzt", JSON.stringify(zuletzt)); } catch(e){} zuletztZeigen(); }
function zuletztZeigen(){ zuletztEl.innerHTML = ""; const l = zuletzt.filter(t => itemInfo(t)); if (!l.length) return; const s = document.createElement("small"); s.textContent = "Zuletzt:"; zuletztEl.append(s);
  l.forEach(t => { const [ic, n] = itemInfo(t), b = document.createElement("button"); b.type = "button"; b.className = "bk-mini" + (t === typ && modus === "bauen" ? " an" : ""); b.title = n; b.textContent = ic; b.onclick = () => waehle(t); zuletztEl.append(b); }); }
suche.addEventListener("input", () => paletteZeigen());
function waffenKnopf(w, i){ const k = document.createElement("button"); k.type = "button"; k.className = "bk-stein" + (w.id === waffe && modus === "waffe" ? " an" : ""); k.title = w.n + (i < 10 ? " (Taste " + ((i + 1) % 10) + " im Waffen-Modus)" : ""); k.innerHTML = "<span>" + w.i + "</span><small>" + w.n + "</small>"; k.onclick = () => { waffeWaehlen(w.id); pal.querySelectorAll(".bk-stein").forEach(b => b.classList.remove("an")); k.classList.add("an"); }; return k; }
function suchErgebnis(q){ q = q.toLowerCase(); const treff = (n, k) => n.toLowerCase().includes(q) || (k || "").toLowerCase().includes(q); let n = 0;
  B.forEach((b, i) => { if (treff(b.n, "stein")) { pal.append(knopf(ICON[i], b.n, i, b.n)); n++; } });
  G.forEach((g, i) => { if (treff(g.n, g.k)) { pal.append(knopf(g.i, g.n, OBJ + i, g.n + " – " + g.k)); n++; } });
  TIERE.forEach((d, i) => { if (treff(d.n, "tier")) { pal.append(knopf(d.i, d.n, TI + i, d.n)); n++; } });
  kDesigns.forEach((d, i) => { if (treff(d.n, "krieger")) { pal.append(knopf((WAFFEN[d.waffe] || WAFFEN.schwert).i, d.n, KR + i, d.n)); n++; } });
  SPW.forEach((w, i) => { if (treff(w.n, "waffe")) { pal.append(waffenKnopf(w, i)); n++; } });
  if (!n){ const p = document.createElement("p"); p.className = "bk-panel-tipp"; p.textContent = "Nichts gefunden für „" + q + "“."; pal.append(p); } }
function paletteZeigen(){ pal.innerHTML = ""; katZeigen(); zuletztZeigen(); const q = suche.value.trim(); if (q) return suchErgebnis(q);
  if (kat === "Steine") B.forEach((b, i) => pal.append(knopf(ICON[i], b.n, i, b.n + (i < 9 ? " (Taste " + (i + 1) + ")" : ""))));
  else if (kat === "Waffen") SPW.forEach((w, i) => pal.append(waffenKnopf(w, i)));
  else if (kat === "Tiere") TIERE.forEach((d, i) => pal.append(knopf(d.i, d.n, TI + i, d.n)));
  else if (kat === "Krieger"){ kDesigns.forEach((d, i) => { const k = knopf(WAFFEN[d.waffe].i, d.n, KR + i, d.n + " – Team " + (TEAMNAME[d.team] || "Rot")); k.style.borderColor = TEAMFARBE[d.team] || "#EF9A9A"; const e = document.createElement("i"); e.className = "bk-edit"; e.textContent = "✏️"; e.title = "Bearbeiten"; e.onclick = ev => { ev.stopPropagation(); werkstatt(i); }; k.append(e); pal.append(k); });
    const neu = document.createElement("button"); neu.type = "button"; neu.className = "bk-stein bk-neu"; neu.innerHTML = "<span>＋</span><small>Neuer Krieger</small>"; neu.onclick = () => werkstatt(-1); pal.append(neu); }
  else G.forEach((g, i) => { if (g.k === kat) pal.append(knopf(g.i, g.n, OBJ + i, g.n + " (" + g.w + "×" + g.h + "×" + g.d + ")")); }); }
document.querySelectorAll("[data-modus]").forEach(b => b.onclick = () => setModus(b.dataset.modus));
function drehen(){ rot = (rot + 1) % 4; say("🔄 Drehung " + rot * 90 + "°" + (istObj(typ) ? " – " + gDef(typ).n + " belegt jetzt " + masse(gDef(typ), rot).join("×") + " Felder." : " (gilt für Gegenstände und Krieger).")); if (!laufen) vorschau.visible = false; zeichne(); }
$("#drehen").onclick = drehen;
document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (k === "t") drehen(); else if (k === "e" && laufen){ const h = treffer(null); if (h && h.alt && h.alt.obj && gDef(h.alt.t).tuer) tuerUmschalten(h.alt); else say("🚪 Schau auf eine Tür und drück E, um sie zu öffnen oder zu schließen."); } else if (k === "g") waffeWechseln(1); else if (k === "v"){ setModus("waffe"); } });
$("#undo").onclick = rueckgaengig;
$("#projekt").onchange = () => { const i = +$("#projekt").value; if (laufen) laufenAn(false); speichern(); laden(i); kamera(); say("📁 " + meta.liste[i].name + " geöffnet (" + GROESSE + "×" + GROESSE + " Felder)."); };
$("#pname").addEventListener("input", () => { meta.liste[projekt].name = $("#pname").value.trim().slice(0, 24) || "Projekt " + (projekt + 1); metaSpeichern(); projektListe(); });
$("#pname").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
let feldBestaetigt = 0;
$("#feldgroesse").onchange = () => { const g = +$("#feldgroesse").value; const h = g / 2, raus = [...welt.values()].filter(m => Math.abs(m.userData.x + .5) >= h || Math.abs(m.userData.z + .5) >= h);
  if (raus.length && feldBestaetigt !== g){ feldBestaetigt = g; $("#feldgroesse").value = String(GROESSE); return say("⚠️ " + raus.length + " Steine liegen außerhalb von " + g + "×" + g + " und würden gelöscht. Zum Bestätigen die Größe nochmal auswählen."); }
  feldBestaetigt = 0; if (raus.length) sicherung("vor Verkleinern", true); raus.forEach(m => weg(m.userData.x, m.userData.y, m.userData.z, false, !!m.userData.flach)); verlauf = []; feldSetzen(g);
  if (Math.abs(SP.x) > h - 1 || Math.abs(SP.z) > h - 1){ SP.x = 0; SP.z = 0; SP.y = obenFrei(0, 0); } ziel.x = Math.max(-h, Math.min(h, ziel.x)); ziel.z = Math.max(-h, Math.min(h, ziel.z)); speichern(); kamera(); say("Feldgröße jetzt " + g + "×" + g + "."); };
$("#leeren").onclick = () => { if (laufen) laufenAn(false); if ($("#leeren").dataset.sicher !== "1"){ $("#leeren").dataset.sicher = "1"; $("#leeren").textContent = "Wirklich alles löschen?"; setTimeout(() => { $("#leeren").dataset.sicher = ""; $("#leeren").textContent = "🗑️ Neue Welt"; }, 3000); return; } sicherung("vor „Neue Welt“", true); leeren(); speichern(); $("#anzahl").textContent = 0; $("#leeren").dataset.sicher = ""; $("#leeren").textContent = "🗑️ Neue Welt"; say("Neue, leere Welt. Viel Spaß beim Bauen!"); zeichne(); };
$("#hoch").onclick = () => { ziel.y = Math.min(HOEHE, ziel.y + 2); kamera(); }; $("#runter").onclick = () => { ziel.y = Math.max(0, ziel.y - 2); kamera(); };
$("#zin").onclick = () => { abst *= .8; kamera(); }; $("#zout").onclick = () => { abst *= 1.25; kamera(); };
$("#foto").onclick = () => { renderer.render(scene, cam); const a = document.createElement("a"); a.download = "meine-welt.png"; a.href = renderer.domElement.toDataURL("image/png"); a.click(); };

/* ---------- Wesen: Zombies & eigene Krieger ---------- */
const wesenGruppe = new T.Group(); scene.add(wesenGruppe); scene.add(cam);
const WAFFEN = {
  schwert:{n:"Schwert", i:"🗡️", sch:2, rw:1.7, cd:.8},
  axt:{n:"Axt", i:"🪓", sch:3, rw:1.6, cd:1.15},
  speer:{n:"Speer", i:"🔱", sch:1.8, rw:2.5, cd:1},
  hammer:{n:"Hammer", i:"🔨", sch:4, rw:1.5, cd:1.6},
  bogen:{n:"Bogen", i:"🏹", sch:1.4, rw:13, cd:1.5, fern:true}};
const HELME = {ohne:"ohne", helm:"Ritterhelm", wikinger:"Wikingerhelm", krone:"Krone", kappe:"Kappe (Teamfarbe)"};
const KSPEICHER = "gh-baukasten-krieger", PUNKTE = 12;
let kDesigns = []; try { kDesigns = JSON.parse(localStorage.getItem(KSPEICHER) || "null") || []; } catch(e){}
if (!kDesigns.length) kDesigns = [
  {n:"Ritter", team:"R", waffe:"schwert", helm:"helm", schild:true, farbe:"#9AA5B1", L:5, S:4, T:3},
  {n:"Speerträger", team:"R", waffe:"speer", helm:"kappe", schild:false, farbe:"#B4432C", L:4, S:4, T:4},
  {n:"Wikinger", team:"B", waffe:"axt", helm:"wikinger", schild:true, farbe:"#8B5E3C", L:5, S:5, T:2},
  {n:"Bogenschütze", team:"B", waffe:"bogen", helm:"ohne", schild:false, farbe:"#2E7D32", L:3, S:4, T:5}];
const kSpeichern = () => { try { localStorage.setItem(KSPEICHER, JSON.stringify(kDesigns)); } catch(e){} };
const STUFEN = [null,
  {n:"Leicht", hp:4, tempo:1.6, sch:1, max:4, takt:2.2, anz:[3, 2], klettern:1.1, pause:12},
  {n:"Mittel", hp:6, tempo:2.2, sch:1.5, max:7, takt:1.6, anz:[5, 3], klettern:1.6, pause:10},
  {n:"Schwer", hp:8, tempo:2.9, sch:2.5, max:10, takt:1.1, anz:[7, 4], klettern:2.2, pause:8},
  {n:"Extrem", hp:12, tempo:3.6, sch:4, max:16, takt:.7, anz:[10, 5], klettern:3, pause:6}];
const wesen = [], pfeile = [];
let welle = 1, kills = 0, leben = 10, spielerTot = false, schutz = 0, seitTreffer = 99, spawnT = 2, kampfTeams = new Set(), wellePause = 5, zuSpawnen = 0, pauseAnzeige = -1;
const welleGroesse = n => { const st = STUFEN[zombieStufe] || STUFEN[1]; return st.anz[0] + (n - 1) * st.anz[1]; };
const rekordKey = () => "gh-baukasten-zombierekord-" + zombieStufe;
const rekord = () => { try { return +localStorage.getItem(rekordKey()) || 0; } catch(e){ return 0; } };

function quader(w, h, d, c, x, y, z, par, o){ const m = new T.Mesh(geom("b" + w + "," + h + "," + d, () => new T.BoxGeometry(w, h, d)), mat(c, o || {})); m.position.set(x, y, z); par.add(m); return m; }
function gelenk(par, x, y, z){ const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; }
function koerper(f){ const g = new T.Group(), K = {g};
  K.bl = gelenk(g, -.13, .72, 0); quader(.22, .72, .26, f.hose, 0, -.36, 0, K.bl);
  K.br = gelenk(g, .13, .72, 0); quader(.22, .72, .26, f.hose, 0, -.36, 0, K.br);
  K.rumpf = quader(.5, .72, .3, f.hemd, 0, 1.08, 0, g); K.rumpf.material = K.rumpf.material.clone();
  K.al = gelenk(g, -.36, 1.4, 0); quader(.18, .64, .22, f.arm || f.haut, 0, -.3, 0, K.al);
  K.ar = gelenk(g, .36, 1.4, 0); quader(.18, .64, .22, f.arm || f.haut, 0, -.3, 0, K.ar);
  K.kopf = gelenk(g, 0, 1.44, 0); quader(.44, .44, .44, f.haut, 0, .22, 0, K.kopf); return K; }
function zombieModell(){ const K = koerper({hose:"#2E4A6B", hemd:"#3F7F6E", haut:"#7FB069"});
  quader(.09, .07, .02, "#1B1B1B", -.1, .27, .23, K.kopf); quader(.09, .07, .02, "#1B1B1B", .1, .27, .23, K.kopf); quader(.2, .04, .02, "#3D5A2A", 0, .1, .23, K.kopf);
  quader(.16, .22, .02, "#6FA05B", .1, .98, .16, K.g); quader(.12, .1, .02, "#2E4A6B", -.12, .2, .14, K.g);
  K.al.rotation.x = K.ar.rotation.x = -1.4; return K; }
function kriegerModell(d){ const team = TEAMFARBE[d.team] || "#D32F2F";
  const K = koerper({hose:"#4A3A2A", hemd:d.farbe, haut:"#F2C9A0", arm:d.farbe});
  quader(.52, .08, .32, team, 0, .78, 0, K.g); quader(.46, .72, .04, team, 0, .76, -.18, K.g);
  quader(.07, .07, .02, "#0B1F45", -.1, .26, .23, K.kopf); quader(.07, .07, .02, "#0B1F45", .1, .26, .23, K.kopf);
  if (d.helm === "helm"){ quader(.5, .3, .5, "#B0B7BE", 0, .36, 0, K.kopf); quader(.5, .04, .02, "#333333", 0, .3, .26, K.kopf); quader(.06, .14, .06, team, 0, .55, 0, K.kopf); }
  else if (d.helm === "wikinger"){ quader(.5, .2, .5, "#9AA5B1", 0, .42, 0, K.kopf); for (const s of [-1, 1]){ const h = quader(.08, .26, .08, "#F4F1EA", s * .3, .52, 0, K.kopf); h.rotation.z = -s * .5; } }
  else if (d.helm === "krone"){ quader(.46, .12, .46, "#F5C518", 0, .47, 0, K.kopf); for (const [x, z] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]]) quader(.08, .1, .08, "#F5C518", x, .58, z, K.kopf); }
  else if (d.helm === "kappe"){ quader(.48, .12, .48, team, 0, .46, 0, K.kopf); }
  const w = gelenk(K.ar, 0, -.6, .05); const art = d.waffe;
  if (art === "schwert"){ quader(.06, .75, .02, "#D8DEE4", 0, .42, 0, w); quader(.22, .04, .06, "#C9A64A", 0, .05, 0, w); quader(.05, .14, .05, "#5A3A20", 0, -.04, 0, w); w.rotation.x = H2; }
  else if (art === "axt"){ quader(.05, .85, .05, "#6D4C33", 0, .3, 0, w); quader(.26, .22, .04, "#9AA5B1", .1, .62, 0, w); w.rotation.x = H2; }
  else if (art === "speer"){ quader(.04, 1.9, .04, "#8B5E3C", 0, .3, 0, w); const s = new T.Mesh(geom("g.06,.22,4", () => new T.ConeGeometry(.06, .22, 4)), mat("#D8DEE4", {})); s.position.y = 1.35; w.add(s); w.rotation.x = H2; }
  else if (art === "hammer"){ quader(.05, .8, .05, "#6D4C33", 0, .3, 0, w); quader(.32, .2, .2, "#6E6E6E", 0, .7, 0, w); w.rotation.x = H2; }
  else if (art === "bogen"){ const b = gelenk(K.al, 0, -.6, .08); quader(.04, .5, .04, "#8B5E3C", 0, .2, .06, b).rotation.x = .35; quader(.04, .5, .04, "#8B5E3C", 0, -.2, .06, b).rotation.x = -.35; quader(.01, .86, .01, "#EEEEEE", 0, 0, -.02, b); w.rotation.x = H2; quader(.02, .5, .02, "#C9A64A", 0, .2, 0, w); }
  if (d.schild){ quader(.42, .52, .05, team, 0, -.38, .16, K.al); quader(.12, .12, .06, "#C9A64A", 0, -.38, .19, K.al); }
  return K; }
function wesenNeu(art, x, y, z, d){
  const K = art === "zombie" ? zombieModell() : art === "tier" ? tierModell(d) : art === "monster" ? monsterModell(d) : kriegerModell(d);
  const w = {art, K, d, team:art === "zombie" ? "Z" : art === "tier" ? "T" : art === "monster" ? (d.wild ? "W" : "V") : d.team, x, y, z, vy:0, kx:0, kz:0, boden:false, phase:Math.random() * 6, cd:0, tot:false, gier:0, getroffen:0, schlag:0, blitz:0};
  if (art === "tier"){ const td = TIERE[d]; w.hp = w.hpMax = td.hp; w.tempo = td.tempo; w.b = td.b; w.h = td.h; w.farbe = td.farbe; w.name = td.n; w.tArt = d; w.sch = 0; w.rw = 0; w.cdMax = 9; w.warten = Math.random() * 3; }
  else if (art === "zombie"){ const st = STUFEN[zombieStufe] || STUFEN[1]; w.hp = w.hpMax = st.hp * (1 + (welle - 1) * .12); w.tempo = st.tempo * Math.min(1.5, 1 + (welle - 1) * .05); w.klettern = st.klettern; w.sch = st.sch; w.rw = 1.25; w.cdMax = 1; }
  else if (art === "monster"){ w.hp = w.hpMax = 10; w.sch = 1; w.tempo = 2; w.rw = 1.3; w.cdMax = 1.1; }
  else { const wf = WAFFEN[d.waffe] || WAFFEN.schwert; w.hp = w.hpMax = 4 + d.L * 2.4; w.sch = wf.sch * (.6 + d.S * .2); w.tempo = 1.8 + d.T * .45; w.rw = wf.rw; w.cdMax = wf.cd; w.fern = !!wf.fern; w.schild = !!d.schild; }
  const bar = new T.Group(); bar.position.y = 2.12; quader(.8, .08, .01, "#222222", 0, 0, 0, bar); w.fg = quader(.78, .06, .012, "#4CAF50", 0, 0, .006, bar, {em:true}); w.bar = bar; bar.visible = false; bar.position.y = art === "tier" ? TIERE[d].h + .35 : 2.12; K.g.add(bar);
  if (art === "krieger"){ const s = schild(d.n); s.position.y = 2.45; s.scale.set(1.7, .42, 1); K.g.add(s); }
  K.g.userData.wesen = w; K.g.position.set(x, y, z); wesenGruppe.add(K.g); wesen.push(w); return w; }
function wesenWeg(w){ w.tot = true; wesenGruppe.remove(w.K.g); }
function wesenLeeren(){ wesen.forEach(w => wesenGruppe.remove(w.K.g)); wesen.length = 0; pfeile.forEach(p => scene.remove(p.m)); pfeile.length = 0; }
function zombiesWeg(){ wesen.filter(w => w.team === "Z").forEach(wesenWeg); aufraeumen(); }
function aufraeumen(){ for (let i = wesen.length - 1; i >= 0; i--) if (wesen[i].tot) wesen.splice(i, 1); }

/* Aufstellung (gespeichert im Projekt): [x, y, z, Krieger, Blickrichtung] */
function aufstellungZeigen(){ wesen.filter(w => TEAMFARBE[w.team] && !w.begleiter).forEach(wesenWeg); aufraeumen(); pfeile.forEach(p => scene.remove(p.m)); pfeile.length = 0;
  aufstellung.forEach((a, i) => { const w = wesenNeu("krieger", a[0], a[1], a[2], a[3]); w.gier = a[4] || 0; w.aIdx = i; w.K.g.rotation.y = w.gier; }); zeichne(); hud(); }
function kriegerSetzen([x, y, z], i){
  if (kampfAn) return say("⚔️ Gerade läuft ein Kampf – erst ⏹️ stoppen, dann neue Krieger aufstellen.");
  const d = kDesigns[i]; if (!d) return; if (!inWelt(x, y, z) || !istFrei(x, y, z) || !istFrei(x, y + 1, z) || fester(x, y, z)) return say("Hier ist kein Platz für einen Krieger.");
  if (aufstellung.length >= 40) return say("Mehr als 40 Krieger gehen nicht – sonst wird es zu eng.");
  if (aufstellung.some(a => Math.floor(a[0]) === x && Math.floor(a[2]) === z && Math.abs(a[1] - y) < 1.5)) return say("Da steht schon ein Krieger.");
  aufstellung.push([x + .5, y, z + .5, Object.assign({}, d), rot * H2]); aufstellungZeigen(); speichernBald(); ton("setzen");
  const anz = {}; aufstellung.forEach(a => { anz[a[3].team] = (anz[a[3].team] || 0) + 1; }); const teams = Object.keys(anz);
  say("⚔️ " + d.n + " steht bereit. " + teams.map(t => TEAMICON[t] + " " + TEAMNAME[t] + ": " + anz[t]).join(" · ") + (teams.length > 1 || spielerTeam ? " – drück „⚔️ Kampf starten“!" : " – stell auch Krieger in einer anderen Teamfarbe auf.")); }
function kriegerEntfernen(w){
  if (w.team === "T"){ wesenWeg(w); aufraeumen(); hau([w.x - .5, w.y, w.z - .5], w.farbe); speichernBald(); zeichne(); return; }
  if (w.team === "Z"){ wesenWeg(w); aufraeumen(); hau([w.x - .5, w.y + .3, w.z - .5], "#7FB069"); zeichne(); return; }
  if (kampfAn) return say("Während des Kampfs kannst du keine Krieger wegnehmen.");
  if (w.aIdx !== undefined){ aufstellung.splice(w.aIdx, 1); hau([w.x - .5, w.y + .3, w.z - .5], w.d.farbe); aufstellungZeigen(); speichernBald(); ton("hauen"); } }

/* Bewegung & Kampf */
const WB = .3, WH = 1.8;
function wesenBewegen(w, mx, mz, dt){ wesenPruef = true; try { wesenBewegenK(w, mx, mz, dt); } finally { wesenPruef = false; } }
function wesenBewegenK(w, mx, mz, dt){ w.blockiert = false; const WB = w.b || .3, WH = w.h || 1.8;
  const tf = (w.tf || 1) * (w.getroffen > 0 ? .5 : 1), dx = (mx * w.tempo * tf + w.kx) * dt, dz = (mz * w.tempo * tf + w.kz) * dt; w.kx *= Math.max(0, 1 - 6 * dt); w.kz *= Math.max(0, 1 - 6 * dt);
  const nx = w.x + dx; if (!kollidiertK(nx, w.y, w.z, WB, WH)) w.x = nx; else if (w.boden && !kollidiertK(nx, w.y + 1.01, w.z, WB, WH) && !kollidiertK(w.x, w.y + 1.01, w.z, WB, WH)){ w.x = nx; w.y += 1.01; } else if (Math.abs(mx) > .2) w.blockiert = true;
  const nz = w.z + dz; if (!kollidiertK(w.x, w.y, nz, WB, WH)) w.z = nz; else if (w.boden && !kollidiertK(w.x, w.y + 1.01, nz, WB, WH) && !kollidiertK(w.x, w.y + 1.01, w.z, WB, WH)){ w.z = nz; w.y += 1.01; } else if (Math.abs(mz) > .2) w.blockiert = true;
  if (w.klettert){ w.vy = w.klettern; w.boden = false; } else w.vy = Math.max(w.vy - 25 * dt, -40); const ny = w.y + w.vy * dt;
  if (!kollidiertK(w.x, ny, w.z, WB, WH)){ w.y = ny; w.boden = false; }
  else { if (w.vy < 0){ let yy = Math.floor(ny) + 1; while (kollidiertK(w.x, yy, w.z, WB, WH) && yy < HOEHE) yy++; w.y = yy; w.boden = true; } w.vy = 0; }
  if (w.y < -5){ w.y = obenFrei(w.x, w.z); w.vy = 0; } }
function feind(w, o){ if (o === w || o.tot || o.imBall) return false; if (w.team === "W") return o.team === "Z" || (!!w.kampf && !!o.mon && o.team === "V"); if (w.team === "V") return o.team === "Z" || (!!w.mon && o.team === "W" && !!o.kampf); if (w.team === "S") return zielbar(o); if (w.team === "Z") return o.team !== "Z" && o.team !== "T"; if (o.team === "Z") return true; if (o.team === "T") return false; return kampfAn && o.team !== w.team; }
function zielSuchen(w){ let best = null, bd = 1e9;
  for (const o of wesen){ if (!feind(w, o)) continue; const d = Math.hypot(o.x - w.x, o.z - w.z) + Math.abs(o.y - w.y) * .5; if (d < bd){ bd = d; best = o; } }
  if (w.team !== "Z" && kampfAn && spielerTeam && w.team !== spielerTeam && laufen && !spielerTot){ const d = Math.hypot(SP.x - w.x, SP.z - w.z) + Math.abs(SP.y - w.y) * .5; if (d < bd){ best = "spieler"; bd = d; } }
  if (w.team === "Z" && laufen && !spielerTot){ const d = Math.hypot(SP.x - w.x, SP.z - w.z) + Math.abs(SP.y - w.y) * .5; if (d < bd){ best = "spieler"; bd = d; } }
  if (best && best !== "spieler" && w.team !== "Z" && best.team === "Z" && !kampfAn && bd > 12) return [null, bd];
  if (best && best !== "spieler" && w.mon && bd > 22) return [null, bd];
  return [best, bd]; }
function schaden(z, s, von){
  if (z === "spieler") return spielerTreffer(s);
  if (z.tot || z.imBall) return; if (z.schild) s *= .7; if (z.team === "W" && (von === "spieler" || (von && von.team === "V"))) z.kampf = true;
  if (von && von.mon && z.mon){ const f = typFaktor(von, z); s *= f; if (f !== 1 && !fangSayT && laufen){ fangSayT = 4; say(f > 1 ? "💥 " + von.name + " ist sehr wirksam gegen " + z.name + "!" : "🛡️ " + von.name + " richtet gegen " + z.name + " nur wenig aus."); } } z.hp -= s; z.getroffen = .25; z.blitz = .2; z.bar.visible = true;
  const hatPos = von && von !== "spieler" && Number.isFinite(von.x), vx = von === "spieler" ? z.x - SP.x : hatPos ? z.x - von.x : 0, vz = von === "spieler" ? z.z - SP.z : hatPos ? z.z - von.z : 0, l = Math.hypot(vx, vz) || 1; z.kx += vx / l * 5; z.kz += vz / l * 5;
  if (z.team === "T"){ z.flucht = 3; z.fx = von === "spieler" ? SP.x : hatPos ? von.x : z.x - 1; z.fz = von === "spieler" ? SP.z : hatPos ? von.z : z.z; }
  if (z.hp <= 0) sterben(z, von); }
function sterben(z, von){ if (z.mon) return monsterAus(z, von); if (z.team === "Z" && von && von.mon && von.eintrag) xpGeben(von.eintrag, 5); if (z.team === "T"){ wesenWeg(z); hau([z.x - .5, z.y, z.z - .5], z.farbe); hau([z.x - .5, z.y + .3, z.z - .5], z.farbe); ton("hauen"); say(z.name + " hat sich in Klötzchen aufgelöst."); speichernBald(); return; } wesenWeg(z); hau([z.x - .5, z.y + .2, z.z - .5], z.team === "Z" ? "#7FB069" : z.d.farbe); hau([z.x - .5, z.y + 1.1, z.z - .5], z.team === "Z" ? "#3F7F6E" : TEAMFARBE[z.team] || "#D32F2F");
  if (z.team === "Z" && (von === "spieler" || von === null || (von && von.team === "V"))){ kills++; ton("punkt"); }
  else if (z.gerettet) say("😢 Ein Geretteter wurde von den Zombies erwischt.");
  else if (z.team !== "Z" && von && von !== "spieler") say("⚔️ " + z.d.n + " (Team " + TEAMNAME[z.team] + (z.team === spielerTeam ? ", dein Team" : "") + ") ist gefallen.");
  hud(); }
/* Sonnenbogen (Zombie → Mensch) und Schattenbogen (Tier/gutes Wesen → Zombie) */
let gerettet = 0;
const zauberZiel = (art, o) => !o.tot && !o.imBall && (art === "heil" ? o.team === "Z" : (o.team !== "Z" && zielbar(o)));
const MENSCHFARBEN = ["#3F7FBF", "#C0504D", "#9BBB59", "#F79646", "#8064A2", "#4BACC6", "#E0A030"];
function zauberTreffer(o, art){ const x = o.x, y = o.y, z = o.z, alt = o.name || (o.d && o.d.n) || "Wesen"; wesenWeg(o); aufraeumen();
  if (art === "heil"){ gerettet++; const helfer = wesen.filter(w => w.gerettet && !w.tot).length;
    const m = wesenNeu("krieger", x, y, z, {n:"Geretteter", team:"V", waffe:"schwert", helm:"ohne", schild:false, farbe:MENSCHFARBEN[gerettet % MENSCHFARBEN.length], L:3, S:3, T:3});
    m.gerettet = true; if (helfer < 8){ m.begleiter = true; m.formation = Math.random() * PI * 2; m.formR = 2.2 + Math.random() * 1.5; }
    funke(new T.Vector3(x, y + 1, z), "#FFD54A", 16, {kraft:5, em:true}); funke(new T.Vector3(x, y + 1.6, z), "#FFFFFF", 8, {kraft:3, em:true}); ton("sieg");
    say("🌅 Der Zombie ist wieder ein Mensch! " + (helfer < 8 ? "Er hilft dir jetzt gegen die Zombies." : "Er bleibt hier stehen – du hast schon 8 Helfer.") + " Gerettet: " + gerettet + "."); }
  else { wesenNeu("zombie", x, y, z); funke(new T.Vector3(x, y + 1, z), "#9B4DFF", 16, {kraft:5, em:true}); funke(new T.Vector3(x, y + .6, z), "#2A1040", 8, {kraft:3}); ton("fehler");
    say("🌑 " + alt + " wurde vom Schattenbogen in einen Zombie verwandelt! Mit dem 🌅 Sonnenbogen machst du daraus wieder einen Menschen."); }
  hud(); simStart(); }
function angreifen(w, z, zx, zy, zz){ w.cd = w.cdMax; w.schlag = .25; if (w.fern) return pfeil(w, zx, zy + 1.2, zz); schaden(z, w.sch, w); if (w.team !== "Z" || z !== "spieler") ton("zug"); }
function pfeil(w, tx, ty, tz, art){ art = art || {}; const lang = art.lang || .55, dick = art.dick || .04, m = new T.Mesh(geom("b" + dick + "," + dick + "," + lang, () => new T.BoxGeometry(dick, dick, lang)), mat(art.farbe || "#8B5E3C", {em:!!art.leucht}));
  const sx = art.von ? art.von[0] : w.x, sy = art.von ? art.von[1] : w.y + 1.35, sz = art.von ? art.von[2] : w.z; m.position.set(sx, sy, sz);
  const v = new T.Vector3(tx - sx, ty - sy, tz - sz); const l = v.length() || 1; v.multiplyScalar((art.tempo || 18) / l); m.lookAt(sx + v.x, sy + v.y, sz + v.z); scene.add(m); pfeile.push({m, v, von:w, t:0, sch:art.sch || w.sch, quelle:art.quelle, schwer:art.schwer, boom:art.boom, zauber:art.zauber}); }
function pfeileSchritt(dt){ for (let i = pfeile.length - 1; i >= 0; i--){ const p = pfeile[i]; p.t += dt; if (p.schwer){ p.v.y -= 12 * dt; } p.m.position.addScaledVector(p.v, dt); const P = p.m.position; if (p.schwer) p.m.lookAt(P.x + p.v.x, P.y + p.v.y, P.z + p.v.z); let weg_ = p.t > (p.schwer || p.boom ? 4 : 1.6) || P.y < 0 || fester(Math.floor(P.x), Math.floor(P.y), Math.floor(P.z));
    if (weg_ && p.quelle){ const c = [Math.floor(P.x), Math.floor(P.y), Math.floor(P.z)]; if (belegt.get(key(...c)) === p.quelle) weg_ = p.t > 1.6; }
    if (p.zauber && p.t > .05 && Math.random() < .5) funke(P.clone(), p.zauber === "heil" ? "#FFE27A" : "#B58CFF", 1, {kraft:.6, em:true});
    if (p.zauber){ const schritte = Math.max(1, Math.ceil(p.v.length() * dt / .25)); suche: for (let k = 1; k <= schritte; k++){ const f = k / schritte, qx = P.x - p.v.x * dt * (1 - f), qy = P.y - p.v.y * dt * (1 - f), qz = P.z - p.v.z * dt * (1 - f);
        for (const o of wesen){ if (!zauberZiel(p.zauber, o)) continue; if (Math.abs(o.x - qx) < (o.b || .3) + .2 && Math.abs(o.z - qz) < (o.b || .3) + .2 && qy > o.y - .1 && qy < o.y + (o.h || 1.9) + .1){ zauberTreffer(o, p.zauber); weg_ = true; break suche; } } } }
    else if (!weg_) for (const o of wesen){ if (!feind(p.von, o)) continue; if (Math.abs(o.x - P.x) < (o.b || .3) + .14 && Math.abs(o.z - P.z) < (o.b || .3) + .14 && P.y > o.y && P.y < o.y + (o.h || 1.9)){ if (!p.boom) schaden(o, p.sch, p.von.team === "S" ? "spieler" : p.von); weg_ = true; break; } }
    if (!weg_ && kampfAn && laufen && !spielerTot && TEAMFARBE[p.von.team] && p.von.team !== spielerTeam && spielerTeam && Math.abs(SP.x - P.x) < .45 && Math.abs(SP.z - P.z) < .45 && P.y > SP.y && P.y < SP.y + 1.8){ spielerTreffer(p.sch); weg_ = true; }
    if (weg_){ if (p.boom) explosion(P.clone(), p.boom, p.sch, p.von); scene.remove(p.m); pfeile.splice(i, 1); } } }
function animieren(w, geht, dt){ if (w.mon) return monAnim(w, geht, dt); const K = w.K; w.phase += dt * w.tempo * 3 * geht; const sw = Math.sin(w.phase) * .6 * geht;
  K.bl.rotation.x = sw; K.br.rotation.x = -sw; w.schlag = Math.max(0, w.schlag - dt);
  if (w.team === "Z"){ K.al.rotation.x = -1.4 + Math.sin(w.phase * .7) * .12; K.ar.rotation.x = -1.4 - Math.sin(w.phase * .7) * .12 - (w.schlag > 0 ? .5 : 0); }
  else { K.al.rotation.x = w.fern ? -1.45 : -sw * .6; K.ar.rotation.x = w.schlag > 0 ? -2 * (w.schlag / .25) : (w.fern ? -1.45 : sw * .6); }
  w.blitz = Math.max(0, w.blitz - dt); K.rumpf.material.emissive.set(w.blitz > 0 ? "#FF2020" : "#000000"); K.rumpf.material.emissiveIntensity = w.blitz > 0 ? .8 : 0;
  K.g.position.set(w.x, w.y, w.z); K.g.rotation.y = w.gier; }
function balkenAusrichten(){ for (const w of wesen){ if (w.tot) continue; w.bar.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z) - w.gier; const f = Math.max(0, w.hp / w.hpMax); w.fg.scale.x = Math.max(.01, f); w.fg.position.x = -.39 * (1 - f); } }
function zombieSpawnen(){ const punkte = []; for (const m of welt.values()){ const u = m.userData; if (u.obj && (gDef(u.t) || {}).spawn) punkte.push(u); }
  if (punkte.length){ for (let v = 0; v < 15; v++){ const u = punkte[Math.floor(Math.random() * punkte.length)], [W, , D] = masse(gDef(u.t), u.r | 0), x = u.x + .4 + Math.random() * (W - .8), z = u.z + .4 + Math.random() * (D - .8);
      if (laufen && Math.hypot(x - SP.x, z - SP.z) < 1.5) continue; const y = obenFrei(x, z); if (y >= HOEHE - 2) continue; wesenNeu("zombie", x, y, z); funke(new T.Vector3(x, y + .3, z), "#7CFF6B", 6, {kraft:3, em:true}); return; } }
  for (let v = 0; v < 15; v++){ const a = Math.random() * PI * 2, r = 12 + Math.random() * 12, h = GROESSE / 2 - 1;
  const x = Math.max(-h, Math.min(h, SP.x + Math.sin(a) * r)), z = Math.max(-h, Math.min(h, SP.z + Math.cos(a) * r)); if (Math.hypot(x - SP.x, z - SP.z) < 7) continue;
  const y = obenFrei(x, z); if (y >= HOEHE - 2) continue; wesenNeu("zombie", x, y, z); return; } }
const simAktiv = () => (laufen && FANG.an) || (laufen && wesen.some(w => w.team === "Z" && !w.tot)) || fangWuerfe.length > 0 || kampfAn || (laufen && (zombieStufe > 0 || wesen.some(w => w.begleiter && !w.tot))) || wesen.some(w => w.team === "T" && !w.tot);
function simSchritt(dt){
  if (!simAktiv()){ if (wesen.length) balkenAusrichten(); return; }
  schutz = Math.max(0, schutz - dt);
  if (zombieStufe && laufen && !spielerTot) wellenSchritt(dt);
  for (const w of wesen){ if (w.tot) continue; w.cd = Math.max(0, w.cd - dt); w.getroffen = Math.max(0, w.getroffen - dt);
    if (w.team === "T"){ tierSchritt(w, dt); continue; } if (w.imBall) continue;
    if (w.team === "W" && !zielSuchen(w)[0]){ tierSchritt(w, dt); if (w.flieg) w.K.g.position.y += .35; continue; }
    const [z, d] = zielSuchen(w); let mx = 0, mz = 0;
    if (z){ const zx = z === "spieler" ? SP.x : z.x, zy = z === "spieler" ? SP.y : z.y, zz = z === "spieler" ? SP.z : z.z, dx = zx - w.x, dz = zz - w.z, l = Math.hypot(dx, dz) || 1;
      w.gier = Math.atan2(dx, dz); if (l > w.rw * .85){ mx = dx / l; mz = dz / l; }
      if (l <= w.rw && Math.abs(zy - w.y) < (w.fern ? 6 : 1.6) && w.cd <= 0) angreifen(w, z, zx, zy, zz);
      if (w.team === "Z" && d > 50){ wesenWeg(w); continue; } }
    w.tf = 1; if (!z && w.begleiter && laufen && !spielerTot){ const fx = SP.x + Math.sin(w.formation) * w.formR, fz = SP.z + Math.cos(w.formation) * w.formR, dx = fx - w.x, dz = fz - w.z, l = Math.hypot(dx, dz);
      if (l > 35){ w.x = fx; w.z = fz; w.y = obenFrei(fx, fz); w.vy = 0; } else if (l > 1.2){ mx = dx / l; mz = dz / l; w.gier = Math.atan2(dx, dz); w.tf = l > 5 ? 1.9 : 1.2; } }
    if (w.team === "Z"){ const zielY = z ? (z === "spieler" ? SP.y : z.y) : w.y; w.klettert = !!(mx || mz) && (w.blockiert || (zielY > w.y + .5 && leiterBei(w.x, w.y + .05, w.z, WB + .08, WH))) && w.y < HOEHE - 2; }
    if (w.team === "Z"){ const u = zelle(Math.floor(w.x), Math.floor(w.y + .1), Math.floor(w.z)); if (u && u.userData.obj && gDef(u.userData.t).draht){ w.getroffen = Math.max(w.getroffen, .1); w.drahtT = (w.drahtT || 0) + dt; if (w.drahtT > .6){ w.drahtT = 0; schaden(w, .8, null); } } }
    const vx = w.x, vz = w.z; wesenBewegen(w, mx, mz, dt);
    if (!w.klettert && (mx || mz) && w.boden && Math.hypot(w.x - vx, w.z - vz) < w.tempo * dt * .3){ w.haengt = (w.haengt || 0) + dt; if (w.haengt > .6){ w.vy = 8; w.boden = false; w.haengt = 0; } } else w.haengt = 0;
    animieren(w, mx || mz ? 1 : 0, dt); }
  for (let i = 0; i < wesen.length; i++) for (let j = i + 1; j < wesen.length; j++){ const a = wesen[i], b = wesen[j]; if (a.tot || b.tot) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d < .6 && d > 1e-4 && Math.abs(a.y - b.y) < 1.5){ const p = (.6 - d) / 2, ux = dx / d * p, uz = dz / d * p; if (!kollidiertK(a.x - ux, a.y, a.z - uz, WB, WH)){ a.x -= ux; a.z -= uz; } if (!kollidiertK(b.x + ux, b.y, b.z + uz, WB, WH)){ b.x += ux; b.z += uz; } } }
  tuermeSchritt(dt); pfeileSchritt(dt); fangSchritt(dt); aufraeumen(); kampfPruefen(); balkenAusrichten(); }

/* Wellen: Pause → Welle mit fester Anzahl → alle besiegt → nächste Welle */
function wellenSchritt(dt){ const st = STUFEN[zombieStufe];
  if (wellePause > 0){ wellePause -= dt; const s = Math.ceil(wellePause); if (s !== pauseAnzeige){ pauseAnzeige = s; hud(); if (s === 3) say("🌊 Welle " + welle + " kommt in 3 Sekunden – " + welleGroesse(welle) + " Zombies!"); }
    if (wellePause <= 0){ wellePause = 0; zuSpawnen = welleGroesse(welle); spawnT = 0; ton("fehler"); say("🧟 Welle " + welle + " ist da!"); hud(); } return; }
  const lebend = wesen.filter(w => w.team === "Z" && !w.tot).length;
  if (zuSpawnen > 0){ spawnT -= dt; if (spawnT <= 0 && lebend < st.max + welle){ spawnT = st.takt * (.6 + Math.random() * .8); zuSpawnen--; zombieSpawnen(); hud(); } }
  else if (!lebend){ if (welle > rekord()) try { localStorage.setItem(rekordKey(), welle); } catch(e){} ton("sieg"); say("🏆 Welle " + welle + " geschafft! Kurz durchatmen – Welle " + (welle + 1) + " kommt in " + st.pause + " Sekunden (" + welleGroesse(welle + 1) + " Zombies, schneller und zäher)."); welle++; wellePause = st.pause; leben = Math.min(10, leben + 2); hud(); } }

/* Stationäre Waffen: schießen selbst auf Zombies in Reichweite, wenn die Sicht frei ist */
const tuerme = new Map(); // Schlüssel → Zustand
function sichtFrei(ax, ay, az, bx, by, bz, eigen){ const d = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(d / .25);
  for (let i = 1; i < n; i++){ const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n), z = Math.floor(az + (bz - az) * i / n); if (belegt.get(key(x, y, z)) === eigen) continue; if (fester(x, y, z)) return false; } return true; }
function tuermeSchritt(dt){ if (!tuerme.size) return; const zombies = wesen.filter(w => !w.tot && w.team === "Z");
  tuerme.forEach((st, k) => { const m = welt.get(k); if (!m || !m.userData.obj || !gDef(m.userData.t).turm){ tuerme.delete(k); return; } const g = gDef(m.userData.t), W = g.turm; st.cd = Math.max(0, st.cd - dt); if (!zombies.length) return;
    const [Wd, , Dd] = masse(g, m.userData.r), ax = m.userData.x + Wd / 2, ay = m.userData.y + W.hoehe, az = m.userData.z + Dd / 2; let best = null, bd = W.rw;
    for (const z of zombies){ const d = Math.hypot(z.x - ax, z.y + 1 - ay, z.z - az); if (d < bd && sichtFrei(ax, ay, az, z.x, z.y + 1.1, z.z, k)){ bd = d; best = z; } }
    const kopf = st.kopf || (st.kopf = m.getObjectByName("kopf")); if (!best || !kopf) return;
    const ziel = Math.atan2(best.x - ax, best.z - az) - m.rotation.y, diff = ((ziel - kopf.rotation.y) % (2 * PI) + 3 * PI) % (2 * PI) - PI; kopf.rotation.y += Math.max(-6 * dt, Math.min(6 * dt, diff));
    if (st.cd <= 0 && Math.abs(diff) < .25){ st.cd = W.cd; const rw = kopf.rotation.y + m.rotation.y, sx = ax + Math.sin(rw) * W.lauf, sz = az + Math.cos(rw) * W.lauf;
      pfeil({team:"V", sch:W.sch, x:ax, z:az}, best.x + best.kx * .1, best.y + 1.1, best.z + best.kz * .1, {von:[sx, ay, sz], tempo:W.tempo, sch:W.sch, farbe:W.farbe, lang:W.lang, dick:W.dick, leucht:W.leucht, quelle:k});
      if (W.blitz){ const f = st.feuer || (st.feuer = m.getObjectByName("feuer")); if (f){ f.visible = true; setTimeout(() => { f.visible = false; }, 50); } } ton(W.ton); } }); }

/* Spieler: Leben, Treffer, Waffen, eigenes Team */
const TEAMFARBE = {R:"#D32F2F", B:"#1E5BC6", G:"#2E9E44", Y:"#F5C518"}, TEAMNAME = {R:"Rot", B:"Blau", G:"Grün", Y:"Gelb"}, TEAMICON = {R:"🔴", B:"🔵", G:"🟢", Y:"🟡"};
let spielerTeam = "";
const hudEl = document.createElement("div"); hudEl.className = "bk-hud"; hudEl.style.display = "none"; wrap.append(hudEl);
const rotEl = document.createElement("div"); rotEl.className = "bk-rotblitz"; wrap.append(rotEl);
const feuerEl = document.createElement("button"); feuerEl.type = "button"; feuerEl.className = "bk-feuer"; feuerEl.textContent = "💥"; feuerEl.setAttribute("aria-label", "Angreifen (gedrückt halten = Dauerfeuer)"); feuerEl.style.display = "none"; wrap.append(feuerEl);
let feuerHalten = false;
feuerEl.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); feuerHalten = true; angriff(); });
["pointerup","pointercancel","pointerleave"].forEach(ev => feuerEl.addEventListener(ev, () => { feuerHalten = false; }));
document.addEventListener("mouseup", () => { feuerHalten = false; });

/* Waffen des Spielers: nah = Schlag, schuss = Sofort-Treffer (auch Dauerfeuer), geschoss = fliegt (Pfeil, Granate, Rakete), flamme = Kegel */
const SPW = [
  {id:"schaufel", n:"Schaufel", i:"🪏", art:"nah", sch:2.5, rw:2.7, cd:.45},
  {id:"schwert", n:"Schwert", i:"🗡️", art:"nah", sch:3.2, rw:2.9, cd:.4},
  {id:"axt", n:"Kampfaxt", i:"🪓", art:"nah", sch:4.5, rw:2.7, cd:.7},
  {id:"saege", n:"Kettensäge", i:"🪚", art:"nah", auto:true, sch:.9, rw:2.5, cd:.1},
  {id:"pistole", n:"Pistole", i:"🔫", art:"schuss", sch:1.8, cd:.28, mag:12, lade:1.1, streu:.012},
  {id:"revolver", n:"Revolver", i:"🤠", art:"schuss", sch:3.5, cd:.55, mag:6, lade:1.8, streu:.008},
  {id:"flinte", n:"Schrotflinte", i:"💥", art:"schuss", sch:1.1, cd:.85, mag:6, lade:1.6, streu:.065, kugeln:7},
  {id:"mp", n:"Maschinenpistole", i:"🔫", art:"schuss", auto:true, sch:.8, cd:.075, mag:30, lade:1.6, streu:.035},
  {id:"gewehr", n:"Sturmgewehr", i:"🎯", art:"schuss", auto:true, sch:1.3, cd:.11, mag:30, lade:1.9, streu:.018},
  {id:"minigun", n:"Minigun", i:"⚙️", art:"schuss", auto:true, sch:.75, cd:.04, mag:150, lade:3.2, streu:.055},
  {id:"sniper", n:"Scharfschützengewehr", i:"🔭", art:"schuss", sch:9, cd:1.1, mag:5, lade:2.2, streu:0, durch:3, weit:70},
  {id:"laser", n:"Laserkanone", i:"🟢", art:"schuss", auto:true, sch:.6, cd:.05, mag:60, lade:2, streu:0, durch:2, farbe:"#39FF14"},
  {id:"bogen", n:"Bogen", i:"🏹", art:"geschoss", sch:3, cd:.6, mag:1, lade:.55, tempo:32, farbe:"#8B5E3C", lang:.6},
  {id:"armbrust", n:"Armbrust", i:"🎯", art:"geschoss", sch:4.5, cd:.4, mag:1, lade:1.1, tempo:42, farbe:"#5A3A20", lang:.45, dick:.05},
  {id:"sonnenbogen", n:"Sonnenbogen", i:"🌅", art:"geschoss", zauber:"heil", sch:0, cd:.7, mag:1, lade:.6, tempo:30, farbe:"#FFD54A", lang:.6, leucht:true},
  {id:"schattenbogen", n:"Schattenbogen", i:"🌑", art:"geschoss", zauber:"schatten", sch:0, cd:.7, mag:1, lade:.6, tempo:30, farbe:"#9B4DFF", lang:.6, leucht:true},
  {id:"granate", n:"Granatwerfer", i:"💣", art:"geschoss", sch:6, cd:.7, mag:6, lade:2.5, tempo:20, schwer:true, boom:3.2, farbe:"#3B4A2A", lang:.14, dick:.14},
  {id:"rakete", n:"Raketenwerfer", i:"🚀", art:"geschoss", sch:9, cd:.5, mag:1, lade:2.2, tempo:30, boom:3.8, farbe:"#B0B7BE", lang:.5, dick:.1},
  {id:"flamme", n:"Flammenwerfer", i:"🔥", art:"flamme", auto:true, sch:.45, cd:.06, mag:100, lade:2.5, rw:6.5}
];
const waffeDef = () => SPW.find(w => w.id === waffe) || SPW[0];
let waffe = "schaufel", nachladen = 0, waffeCd = 0, schwung = 0, blitzZeit = 0, regenHud = 0; const muni = {}; SPW.forEach(w => { if (w.mag) muni[w.id] = w.mag; });

/* Waffen in der Hand (Ego-Ansicht) */
const waffeG = new T.Group(); cam.add(waffeG); waffeG.position.set(.42, -.36, -.72); waffeG.scale.setScalar(.85); waffeG.visible = false;
const handModelle = {};
function rohr(par, r, l, c, x, y, z, o){ const m = new T.Mesh(geom("c" + r + "," + r + "," + l + ",10", () => new T.CylinderGeometry(r, r, l, 10)), mat(c, o || {})); m.rotation.x = H2; m.position.set(x, y, z - l / 2); par.add(m); return m; }
function handModell(id){ if (handModelle[id]) return handModelle[id]; const g = new T.Group(); let mz = -.7;
  if (id === "schaufel"){ quader(.04, .75, .04, "#8B5E3C", 0, .05, 0, g); quader(.22, .26, .02, "#9AA5B1", 0, .53, 0, g); quader(.14, .04, .05, "#333333", 0, -.33, 0, g); g.rotation.set(-.5, .3, .25); }
  else if (id === "schwert"){ quader(.05, .8, .015, "#D8DEE4", 0, .5, 0, g); quader(.22, .04, .06, "#C9A64A", 0, .08, 0, g); quader(.05, .16, .05, "#5A3A20", 0, -.04, 0, g); g.rotation.set(-.5, .3, .25); }
  else if (id === "axt"){ quader(.05, .85, .05, "#6D4C33", 0, .1, 0, g); quader(.3, .24, .04, "#9AA5B1", .12, .45, 0, g); g.rotation.set(-.5, .3, .25); }
  else if (id === "saege"){ quader(.16, .18, .34, "#F07C1B", 0, 0, 0, g); quader(.04, .1, .55, "#9AA5B1", 0, 0, -.42, g); quader(.06, .12, .6, "#333333", 0, 0, -.42, g, {s:[.5, 1, 1]}); quader(.04, .1, .12, "#222222", 0, .12, .05, g); mz = -.7; }
  else if (id === "pistole" || id === "revolver"){ quader(.06, .09, id === "revolver" ? .3 : .22, "#2B2B2B", 0, 0, -.08, g); quader(.06, .14, .07, "#5A3A20", 0, -.1, .02, g); if (id === "revolver") rohr(g, .045, .1, "#555555", 0, -.01, -.06); mz = id === "revolver" ? -.25 : -.2; }
  else if (id === "flinte"){ for (const x of [-.035, .035]) rohr(g, .03, .75, "#2B2B2B", x, 0, 0); quader(.12, .08, .3, "#6D4C33", 0, -.05, -.2, g); quader(.1, .16, .38, "#6D4C33", 0, -.08, .2, g); mz = -.75; }
  else if (id === "mp"){ quader(.08, .11, .4, "#333333", 0, 0, -.1, g); rohr(g, .025, .25, "#1F1F1F", 0, .01, -.3); quader(.05, .22, .07, "#222222", 0, -.15, -.1, g); quader(.05, .12, .06, "#222222", 0, -.1, .07, g); mz = -.55; }
  else if (id === "gewehr"){ quader(.08, .12, .55, "#3B4A2A", 0, 0, -.1, g); rohr(g, .025, .35, "#1F1F1F", 0, .02, -.37); quader(.06, .22, .08, "#222222", 0, -.16, -.18, g); quader(.08, .14, .3, "#3B4A2A", 0, -.03, .3, g); quader(.04, .06, .2, "#111111", 0, .1, -.05, g); mz = -.72; }
  else if (id === "minigun"){ for (let k = 0; k < 6; k++) rohr(g, .02, .7, "#2B2B2B", Math.sin(k * 1.047) * .06, Math.cos(k * 1.047) * .06, 0); quader(.2, .2, .3, "#555555", 0, 0, .1, g); quader(.06, .2, .06, "#222222", 0, -.18, .15, g); g.name = "dreh"; mz = -.72; }
  else if (id === "sniper"){ quader(.07, .1, .7, "#2E3B2E", 0, 0, -.05, g); rohr(g, .022, .55, "#1F1F1F", 0, .02, -.4); rohr(g, .04, .3, "#111111", 0, .11, -.05); quader(.06, .16, .3, "#2E3B2E", 0, -.05, .4, g); mz = -.95; }
  else if (id === "laser"){ quader(.12, .14, .5, "#E8E8E8", 0, 0, -.05, g); rohr(g, .04, .3, "#39FF14", 0, 0, -.3, {em:true}); quader(.04, .14, .08, "#333333", 0, -.13, .05, g); quader(.13, .03, .3, "#39FF14", 0, .08, -.05, g, {em:true}); mz = -.62; }
  else if (id === "bogen"){ const b = new T.Group(); b.position.set(-.05, 0, -.3); g.add(b); quader(.03, .45, .03, "#8B5E3C", 0, .2, 0, b).rotation.x = .3; quader(.03, .45, .03, "#8B5E3C", 0, -.2, 0, b).rotation.x = -.3; quader(.01, .8, .01, "#EEEEEE", 0, 0, .1, b); quader(.02, .02, .5, "#C9A64A", 0, 0, -.05, g); mz = -.35; }
  else if (id === "sonnenbogen" || id === "schattenbogen"){ const hell = id === "sonnenbogen", holz = hell ? "#E8B923" : "#3A1A55", seh = hell ? "#FFF6C2" : "#B58CFF", spitze = hell ? "#FFD54A" : "#9B4DFF", b = new T.Group(); b.position.set(-.05, 0, -.3); g.add(b);
    quader(.035, .45, .035, holz, 0, .2, 0, b, {em:hell}).rotation.x = .3; quader(.035, .45, .035, holz, 0, -.2, 0, b, {em:hell}).rotation.x = -.3; quader(.012, .8, .012, seh, 0, 0, .1, b, {em:true}); quader(.06, .06, .06, spitze, 0, .44, -.07, b, {em:true}); quader(.06, .06, .06, spitze, 0, -.44, -.07, b, {em:true}); quader(.02, .02, .5, spitze, 0, 0, -.05, g, {em:true}); mz = -.35; }
  else if (id === "armbrust"){ quader(.08, .08, .55, "#6D4C33", 0, 0, -.1, g); quader(.6, .04, .05, "#4A3221", 0, .02, -.35, g); quader(.6, .01, .01, "#EEEEEE", 0, .03, -.25, g); quader(.03, .03, .35, "#5A3A20", 0, .06, -.25, g); mz = -.4; }
  else if (id === "granate"){ rohr(g, .07, .45, "#3B4A2A", 0, 0, 0); quader(.08, .16, .1, "#222222", 0, -.12, .05, g); quader(.1, .12, .25, "#3B4A2A", 0, -.04, .3, g); mz = -.45; }
  else if (id === "rakete"){ rohr(g, .07, .9, "#4A5A3A", 0, .03, .05); quader(.05, .16, .07, "#222222", 0, -.12, -.15, g); quader(.07, .08, .1, "#333333", 0, .12, -.3, g); mz = -.88; }
  else if (id === "flamme"){ rohr(g, .035, .55, "#555555", 0, 0, -.05); quader(.08, .12, .3, "#B71C1C", 0, -.08, .1, g); const t = new T.Mesh(geom("c.09,.09,.4,12", () => new T.CylinderGeometry(.09, .09, .4, 12)), mat("#C62828", {})); t.position.set(.1, -.14, -.05); t.scale.setScalar(.75); g.add(t); quader(.04, .04, .04, "#FFC23A", 0, 0, -.6, g, {em:true}); mz = -.62; }
  const f = quader(.16, .16, .05, "#FFC23A", 0, 0, mz, g, {em:true}); f.visible = false; g.userData.feuer = f; g.userData.mz = mz; g.visible = false; waffeG.add(g); handModelle[id] = g; return g; }
function waffeZeigen(){ waffeG.visible = laufen && modus === "waffe" && !spielerTot; Object.values(handModelle).forEach(m => m.visible = false); if (waffeG.visible) handModell(waffe).visible = true; hud(); }
function waffeWaehlen(id){ waffe = id; nachladen = 0; if (modus !== "waffe") setModus("waffe"); waffeZeigen(); const w = waffeDef(); say(w.i + " " + w.n + (w.auto ? " – Dauerfeuer: gedrückt halten." : "") + (w.mag ? " Magazin: " + w.mag + "." : "") + (w.boom ? " Explodiert beim Aufprall." : "") + " Wechseln: Taste G, Mausrad oder Zahlen 1–9 (im Waffen-Modus)."); }
function waffeWechseln(r){ const i = SPW.findIndex(w => w.id === waffe); waffeWaehlen(SPW[(i + (r || 1) + SPW.length) % SPW.length].id); }
function waffeSchritt(dt){ waffeCd = Math.max(0, waffeCd - dt); schwung = Math.max(0, schwung - dt); blitzZeit = Math.max(0, blitzZeit - dt);
  const w = waffeDef(); if (nachladen > 0){ nachladen -= dt; if (nachladen <= 0){ nachladen = 0; muni[w.id] = w.mag; hud(); } }
  if (feuerHalten && w.auto && modus === "waffe") angriff();
  const m = handModelle[waffe]; if (m){ if (w.art === "nah") m.rotation.x = -.5 - Math.sin(Math.min(1, (.3 - schwung) / .3) * PI) * (schwung > 0 ? 1.3 : 0) + (w.id === "saege" && feuerHalten ? Math.random() * .04 : 0);
    else { m.position.z = blitzZeit > 0 ? .06 : 0; m.rotation.x = nachladen > 0 ? -.6 : 0; } m.userData.feuer.visible = blitzZeit > 0 && w.art !== "nah"; if (w.id === "minigun" && feuerHalten) m.rotation.z += dt * 25; }
  seitTreffer += dt; if ((zombieStufe || spielerTeam) && !spielerTot && seitTreffer > 5 && leben < 10){ leben = Math.min(10, leben + .4 * dt); regenHud += dt; if (regenHud > .5){ regenHud = 0; hud(); } } }
function funke(p, farbe, anz, o){ const g = geom("funke", () => new T.BoxGeometry(.07, .07, .07)), mt = mat(farbe, {em:!!(o && o.em)}); for (let i = 0; i < (anz || 4); i++){ const m = new T.Mesh(g, mt); m.position.copy(p); m.userData.v = new T.Vector3(Math.random() - .5, Math.random(), Math.random() - .5).multiplyScalar(o && o.kraft || 3); m.userData.t = .2; if (o && o.gross) m.scale.setScalar(o.gross); if (o && o.leicht) m.userData.leicht = true; scene.add(m); splitter.push(m); } }
const effekte = [];
function spur(a, b, farbe){ const g = new T.BufferGeometry().setFromPoints([a, b]), l = new T.Line(g, new T.LineBasicMaterial({color:farbe || "#FFE27A", transparent:true, opacity:.9})); scene.add(l); effekte.push({m:l, t:0, max:.06, weg:() => { g.dispose(); l.material.dispose(); }}); }
function knall(p, r){ const k = new T.Mesh(geom("k1", () => new T.SphereGeometry(1, 14, 10)), new T.MeshBasicMaterial({color:"#FFB300", transparent:true, opacity:.85})); k.position.copy(p); k.scale.setScalar(.3); scene.add(k); effekte.push({m:k, t:0, max:.35, r, weg:() => k.material.dispose()});
  funke(p, "#FF7A1A", 10, {kraft:7, em:true}); funke(p, "#555555", 8, {kraft:5}); ton("hauen"); }
function effekteSchritt(dt){ for (let i = effekte.length - 1; i >= 0; i--){ const e = effekte[i]; e.t += dt; if (e.r){ e.m.scale.setScalar(.3 + e.r * e.t / e.max); e.m.material.opacity = .85 * (1 - e.t / e.max); } if (e.t > e.max){ scene.remove(e.m); e.weg(); effekte.splice(i, 1); } } }
function explosion(p, r, s, von){ knall(p, r); for (const o of wesen){ if (!feind(von, o)) continue; const d = Math.hypot(o.x - p.x, o.y + .9 - p.y, o.z - p.z); if (d < r) schaden(o, s * (1 - d / r * .5), von.team === "S" ? "spieler" : von); } }
const spielerWesen = {team:"S", get x(){ return SP.x; }, get z(){ return SP.z; }, get y(){ return SP.y; }, sch:0};
const zielbar = o => !o.tot && !o.imBall && !o.eintrag && (o.team === "Z" || o.team === "T" || (o.team !== spielerTeam && !o.begleiter));
function angriff(){ if (!laufen || spielerTot || waffeCd > 0 || modus !== "waffe") return; const w = waffeDef(), blick = new T.Vector3(); cam.getWorldDirection(blick); const auge = cam.position.clone();
  const ziele = wesen.filter(zielbar);
  if (w.art === "nah"){ waffeCd = w.cd; schwung = .3; let traf = false;
    for (const o of ziele){ const to = new T.Vector3(o.x - auge.x, o.y + (o.h || 1.8) * .6 - auge.y, o.z - auge.z), d = to.length(); if (d < w.rw && to.normalize().dot(blick) > .7){ schaden(o, w.sch, "spieler"); traf = true; } }
    if (w.id !== "saege" || traf) ton(traf ? "hauen" : "schritt"); return; }
  if (nachladen > 0) return; if (muni[w.id] <= 0){ nachladen = w.lade; hud(); return; }
  muni[w.id]--; waffeCd = w.cd; blitzZeit = .05; const hm = handModell(waffe), mund = new T.Vector3(0, 0, hm.userData.mz).applyMatrix4(hm.matrixWorld);
  if (w.art === "schuss"){ ton(w.auto ? "zug" : "hauen"); const gruppen = ziele.map(o => o.K.g);
    for (let i = 0; i < (w.kugeln || 1); i++){ const r = blick.clone().add(new T.Vector3((Math.random() - .5) * w.streu * 2, (Math.random() - .5) * w.streu * 2, (Math.random() - .5) * w.streu * 2)).normalize(); ray.set(auge, r); ray.far = w.weit || 30;
      const hb = ray.intersectObjects(gruppe.children, true)[0], wand = hb ? hb.distance : ray.far; let treffer = ray.intersectObjects(gruppen, true).filter(h => h.distance < wand), getroffen = new Set(), ende = auge.clone().addScaledVector(r, wand);
      for (const h of treffer){ let o = h.object; while (o && !(o.userData && o.userData.wesen)) o = o.parent; if (!o || getroffen.has(o.userData.wesen)) continue; getroffen.add(o.userData.wesen); schaden(o.userData.wesen, w.sch, "spieler"); funke(h.point, o.userData.wesen.team === "Z" ? "#7FB069" : o.userData.wesen.farbe || "#BBBBBB", 3); ende = h.point; if (getroffen.size >= (w.durch || 1)) break; }
      if (!getroffen.size && hb) funke(hb.point, "#BBBBBB", 3); if (i < 2) spur(mund, ende, w.farbe); } }
  else if (w.art === "geschoss"){ ton(w.boom ? "sprung" : "zug"); const ziel = auge.clone().addScaledVector(blick, 40); if (w.schwer) ziel.y += 6;
    pfeil(spielerWesen, ziel.x, ziel.y, ziel.z, {von:[mund.x, mund.y, mund.z], tempo:w.tempo, sch:w.sch, farbe:w.farbe, lang:w.lang, dick:w.dick, schwer:w.schwer, boom:w.boom, zauber:w.zauber, leucht:w.leucht}); }
  else if (w.art === "flamme"){ for (const o of ziele){ const to = new T.Vector3(o.x - auge.x, o.y + 1 - auge.y, o.z - auge.z), d = to.length(); if (d < w.rw && to.normalize().dot(blick) > .9){ schaden(o, w.sch, "spieler"); o.blitz = .1; } }
    const g = geom("flamme", () => new T.BoxGeometry(.18, .18, .18)); for (let i = 0; i < 3; i++){ const m = new T.Mesh(g, mat(i ? "#FF7A1A" : "#FFD54A", {em:true})); m.position.copy(mund); m.userData.v = blick.clone().multiplyScalar(9).add(new T.Vector3((Math.random() - .5) * 1.5, Math.random() * .8, (Math.random() - .5) * 1.5)); m.userData.t = .1 + Math.random() * .2; m.userData.leicht = true; scene.add(m); splitter.push(m); } }
  if (muni[w.id] <= 0) nachladen = w.lade; hud(); }

/* Mein Team: Begleiter in meiner Farbe folgen mir und kämpfen mit */
function teamArtOptionen(){ const s = $("#teamArt"), alt = s.value; s.innerHTML = "<option value=\"-1\">🎲 gemischt</option>" + kDesigns.map((d, i) => "<option value=\"" + i + "\">" + (WAFFEN[d.waffe] || WAFFEN.schwert).i + " " + esc(d.n) + "</option>").join(""); s.value = alt && +alt < kDesigns.length ? alt : "-1"; }
let teamCfg = {t:"", n:5, a:-1};
function spielerFarbe(){ const c = spielerTeam ? TEAMFARBE[spielerTeam] : "#1E5BC6"; figur.children[0].material.color.set(c); zeichne(); }
function begleiterRufen(stumm){ setTimeout(badges, 0); wesen.filter(w => w.begleiter && !w.mon && !w.gerettet).forEach(wesenWeg); aufraeumen(); spielerTeam = teamCfg.t; spielerFarbe();
  if (!spielerTeam){ hud(); if (!stumm) say("🛡️ Kein Team – du bist allein unterwegs."); return; }
  const n = Math.max(0, Math.min(30, teamCfg.n | 0));
  for (let i = 0; i < n; i++){ const d = Object.assign({}, kDesigns[teamCfg.a >= 0 ? teamCfg.a : i % kDesigns.length] || KV.ritter); d.team = spielerTeam; const a = i / Math.max(1, n) * PI * 2, r = 2 + (i % 3);
    let x = SP.x + Math.sin(a) * r, z = SP.z + Math.cos(a) * r; const h = GROESSE / 2 - 1; x = Math.max(-h, Math.min(h, x)); z = Math.max(-h, Math.min(h, z));
    const w = wesenNeu("krieger", x, obenFrei(x, z), z, d); w.begleiter = true; w.formation = a; w.formR = 2 + (i % 4) * .8; }
  hud(); simStart(); zeichne(); speichernBald();
  if (!stumm) say("🛡️ Team " + TEAMNAME[spielerTeam] + " " + TEAMICON[spielerTeam] + ": " + n + " Begleiter folgen dir beim 🚶 Laufen und kämpfen gegen Zombies und – bei „⚔️ Kampf starten“ – gegen die anderen Teams. Du selbst trägst jetzt die Teamfarbe."); }

let hudAlt = "";
function hud(){ const z = zombieStufe > 0, teams = {}; wesen.forEach(w => { if (!w.tot && TEAMFARBE[w.team]) teams[w.team] = (teams[w.team] || 0) + 1; }); const wd = waffeDef(), mitWaffe = laufen && modus === "waffe"; let h = ""; if (typeof FANG !== "undefined" && FANG && FANG.an) h += "<span>🟢 " + FANG.kugeln + " <small>Fangkugeln</small> · 📖 " + FANG.gefangen.length + "/" + MONSTER.length + "</span>";
  if (z || spielerTeam || mitWaffe) h += "<span>" + (spielerTot ? "💀" : "❤️") + " " + Math.ceil(leben) + "/10</span>";
  if (z) h += "<span>🧟 " + kills + "</span><span>🌊 Welle " + welle + " " + (wellePause > 0 ? "<small>startet in " + Math.ceil(wellePause) + " s</small>" : "<small>noch " + (zuSpawnen + wesen.filter(w => !w.tot && w.team === "Z").length) + "</small>") + " <small>· Rekord " + rekord() + "</small></span>";
  if (mitWaffe) h += "<span class=\"bk-w\"><button type=\"button\" data-wn=\"-1\">◂</button><button type=\"button\" class=\"an\" data-wn=\"1\">" + wd.i + " " + wd.n + (wd.mag ? " " + (nachladen > 0 ? "lädt …" : muni[wd.id] + "/" + wd.mag) : "") + "</button><button type=\"button\" data-wn=\"1\">▸</button></span>";
  const tk = Object.keys(teams); if (tk.length) h += "<span>" + tk.map(t => TEAMICON[t] + " " + teams[t] + (t === spielerTeam ? " <small>+ du</small>" : "")).join(" · ") + "</span>";
  hudEl.style.display = h ? "" : "none"; if (h !== hudAlt){ hudAlt = h; hudEl.innerHTML = h; hudEl.querySelectorAll("[data-wn]").forEach(b => b.onclick = e => { e.stopPropagation(); waffeWechseln(+b.dataset.wn); }); }
  feuerEl.style.display = touch && mitWaffe && !spielerTot ? "" : "none"; if (typeof FANG !== "undefined") fangKnoepfe(); }
function spielerTreffer(s){ if (spielerTot || schutz > 0) return; leben -= s; seitTreffer = 0; ton("fehler"); rotEl.style.transition = "none"; rotEl.style.opacity = ".55"; requestAnimationFrame(() => { rotEl.style.transition = "opacity .5s"; rotEl.style.opacity = "0"; });
  if (leben <= 0){ leben = 0; spielerTot = true; feuerHalten = false; ton("verloren"); waffeZeigen(); if (document.pointerLockElement) document.exitPointerLock();
    say(zombieStufe ? "💀 Die Zombies haben dich in Welle " + welle + " erwischt! " + kills + " besiegt (Rekord: Welle " + rekord() + " geschafft). Gleich geht’s weiter …" : "💀 Du bist gefallen! In 3 Sekunden bist du wieder dabei.");
    setTimeout(() => { leben = 10; spielerTot = false; schutz = 3; if (zombieStufe){ zombiesWeg(); kills = 0; welle = 1; wellePause = 8; zuSpawnen = 0; say("🧟 Neue Runde – Welle 1 kommt in 8 Sekunden. Stell Armbrust-Türme und MG-Stände auf (Gruppe „🏰 Verteidigung“)!"); } else say("❤️ Du bist wieder da – 3 Sekunden Schutz."); waffeZeigen(); hud(); }, 3000); }
  hud(); }

/* Simulation in der Draufsicht (beim Laufen übernimmt laufSchritt) */
let tSim = 0;
function simStart(){ if (simLaeuft || laufen || !simAktiv()) return; simLaeuft = true; tSim = 0; requestAnimationFrame(simLoop); }
function simLoop(t){ if (laufen || !simAktiv()){ simLaeuft = false; zeichne(); return; } const dt = Math.min(.05, (t - (tSim || t)) / 1000); tSim = t; if (!lesePause){ splitterSchritt(dt); simSchritt(dt); } renderer.render(scene, cam); requestAnimationFrame(simLoop); }

/* Kampf der Krieger */
function kampfKnopf(){ badges(); const b = $("#kampf"); b.textContent = kampfAn ? "⏹️ Kampf stoppen" : "⚔️ Kampf starten"; b.classList.toggle("an", kampfAn); b.classList.toggle("alt", !kampfAn); }
function kampfUmschalten(){
  if (kampfAn){ kampfAn = false; aufstellungZeigen(); if (spielerTeam) begleiterRufen(true); kampfKnopf(); say("⏹️ Kampf gestoppt – alle Krieger stehen wieder auf ihrem Platz."); return; }
  const begl = wesen.some(w => w.begleiter && !w.tot);
  if (!aufstellung.length && !begl){ kat = "Krieger"; paletteZeigen(); waehle(KR); return say("⚔️ Stell zuerst Krieger auf: Unten ist „⚔️ Krieger“ gewählt – such dir einen aus und tippe auf die Wiese. Oder ruf unter „🛡️ Mein Team“ eigene Begleiter."); }
  aufstellungZeigen(); kampfAn = true; kampfTeams = new Set(aufstellung.map(a => a[3].team)); if (spielerTeam && (begl || laufen)) kampfTeams.add(spielerTeam); kampfKnopf(); ton("zug");
  const namen = [...kampfTeams].map(t => TEAMICON[t] + " " + TEAMNAME[t] + (t === spielerTeam ? " (dein Team)" : ""));
  say(kampfTeams.size > 1 ? "⚔️ Kampf! " + namen.join(" gegen ") + " – wer bleibt übrig?" + (spielerTeam && !laufen ? " Tipp: 🚶 Laufen und selbst mitkämpfen!" : "") : "⚔️ Nur ein Team steht auf dem Feld – stell Gegner in einer anderen Farbe auf oder schalte die 🧟 Zombies ein und geh 🚶 laufen."); simStart(); }
function kampfPruefen(){ if (!kampfAn || kampfTeams.size < 2) return; const lebend = new Set(wesen.filter(w => !w.tot && TEAMFARBE[w.team]).map(w => w.team)); if (spielerTeam && laufen && !spielerTot && kampfTeams.has(spielerTeam)) lebend.add(spielerTeam); if (lebend.size > 1) return;
  kampfAn = false; kampfKnopf(); const s = [...lebend][0], n = wesen.filter(w => !w.tot && w.team === s).length; ton(s && s !== spielerTeam && spielerTeam ? "verloren" : "sieg");
  say(s ? "🏆 Team " + TEAMNAME[s] + " " + TEAMICON[s] + " gewinnt" + (s === spielerTeam ? " – dein Team! 🎉" : "!") + " " + n + " Krieger " + (n === 1 ? "steht" : "stehen") + " noch. Nochmal? Einfach „⚔️ Kampf starten“." : "Unentschieden – keiner ist übrig geblieben."); hud(); }

/* Zombie-Modus an/aus */
const himmelLicht = scene.children.find(o => o.isHemisphereLight);
function zombieModus(st){ const war = zombieStufe; zombieStufe = st; $("#zombies").value = String(st); 
  himmelSetzen();
  if (!st){ zombiesWeg(); if (modus === "waffe") setModus("bauen"); leben = 10; spielerTot = false; kills = 0; welle = 1; say("🧟 Zombie-Modus aus – Ruhe auf der Wiese."); }
  else { if (!war){ kills = 0; welle = 1; leben = 10; schutz = 2; wellePause = 6; zuSpawnen = 0; } else wesen.filter(w => w.team === "Z").forEach(w => { const s2 = STUFEN[st]; w.tempo = s2.tempo; w.sch = s2.sch; });
    setModus("waffe"); say("🧟 Zombie-Modus „" + STUFEN[st].n + "“: " + (laufen ? "" : "Drück 🚶 Laufen – ") + "die Zombies kommen in Wellen und klettern auch über Mauern! 17 Waffen von Schaufel bis Minigun (Taste G, Mausrad oder Gruppe „🔫 Waffen“), Bauen mit B, zurück zur Waffe mit V. Unter „🏰 Verteidigung“ gibt es Armbrust-Türme, MG-Stände und Stacheldraht."); }
  waffeZeigen(); hud(); badges(); zeichne(); }
$("#zombies").onchange = () => zombieModus(+$("#zombies").value);
$("#kampf").onclick = kampfUmschalten;

/* Mein-Team-Leiste */
function teamFelder(){ $("#meinTeam").value = teamCfg.t; $("#teamAnz").value = teamCfg.n; teamArtOptionen(); $("#teamArt").value = String(teamCfg.a); }
$("#meinTeam").onchange = () => { teamCfg.t = $("#meinTeam").value; begleiterRufen(); };
$("#teamAnz").onchange = () => { teamCfg.n = Math.max(0, Math.min(30, +$("#teamAnz").value | 0)); $("#teamAnz").value = teamCfg.n; };
$("#teamArt").onchange = () => { teamCfg.a = +$("#teamArt").value; };
$("#teamRufen").onclick = () => { teamCfg.n = Math.max(0, Math.min(30, +$("#teamAnz").value | 0)); if (!teamCfg.t){ teamCfg.t = "B"; $("#meinTeam").value = "B"; } begleiterRufen(); };

/* Menü-Reiter */
function reiterOeffnen(r){ document.querySelectorAll("[data-reiter]").forEach(b => { const an = b.dataset.reiter === r; b.classList.toggle("an", an); b.setAttribute("aria-selected", an); }); document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== r); }
document.querySelectorAll("[data-reiter]").forEach(b => b.onclick = () => reiterOeffnen(b.classList.contains("an") ? "" : b.dataset.reiter));
function badges(){ $("#zombieBadge").textContent = zombieStufe ? STUFEN[zombieStufe].n : ""; $("#kampfBadge").textContent = kampfAn ? "läuft" : spielerTeam ? TEAMICON[spielerTeam] : ""; }
const gruppeWaehlen = k => { kat = k; suche.value = ""; paletteZeigen(); erstesWaehlen(); pal.scrollIntoView({block:"nearest", behavior:"smooth"}); };
$("#kriegerAuswahl").onclick = () => gruppeWaehlen("Krieger");
$("#waffenAuswahl").onclick = () => { gruppeWaehlen("Waffen"); setModus("waffe"); };
$("#abwehrAuswahl").onclick = () => gruppeWaehlen("Verteidigung");
$("#hilfeKnopf").onclick = () => { const h = $("#hilfe"); h.open = true; h.scrollIntoView({behavior:"smooth", block:"start"}); };
let nacht = false;
function himmelSetzen(){ const n = nacht || zombieStufe > 0, c = zombieStufe ? "#33415C" : nacht ? "#1B2A4A" : "#8EC9F5"; scene.background.set(c); scene.fog.color.set(c); himmelLicht.intensity = n ? (zombieStufe ? .6 : .45) : .9; sonne.intensity = n ? (zombieStufe ? .7 : .35) : 1.2; $("#tagnacht").textContent = n ? "☀️ Tag" : "🌙 Nacht"; zeichne(); }
$("#tagnacht").onclick = () => { if (zombieStufe) return say("🧟 Im Zombie-Modus ist es immer Nacht."); nacht = !nacht; himmelSetzen(); say(nacht ? "🌙 Nacht – Laternen, Lampen und Kamine leuchten." : "☀️ Tag."); };
(() => { const leiste = $("#export").parentNode, mk = (id, t) => { const b = document.createElement("button"); b.type = "button"; b.className = "gbtn alt"; b.id = id; b.textContent = t; leiste.prepend(b); return b; };
  const box = document.createElement("div"); box.className = "bk-sicherungen"; box.hidden = true; leiste.after(box);
  mk("pLoeschen", "❌ Projekt löschen").onclick = function(){ if (this.dataset.sicher !== "1"){ this.dataset.sicher = "1"; this.textContent = "Wirklich löschen?"; setTimeout(() => { this.dataset.sicher = ""; this.textContent = "❌ Projekt löschen"; }, 3000); return; }
    this.dataset.sicher = ""; this.textContent = "❌ Projekt löschen"; sicherung("vor Löschen", true).then(() => { const p = meta.liste[projekt]; try { localStorage.removeItem(PDATEN(projekt)); } catch(e){} idbTx("projekte", "readwrite", st => st.delete(p.id)); meta.liste.splice(projekt, 1); if (!meta.liste.length){ meta.naechste = (meta.naechste || 0) + 1; meta.liste.push({id:meta.naechste, name:"Projekt 1", g:64, n:0}); } metaSpeichern(); laden(0); kamera(); say("❌ „" + p.name + "“ gelöscht. Unter 🛟 Sicherungen kannst du es noch zurückholen."); }); };
  mk("pKopie", "📄 Kopie").onclick = () => { speichern(); const d = projektDaten(), name = meta.liste[projekt].name; neuesProjekt(name.slice(0, 16) + " (Kopie)", true); allesSetzen(d.steine); aufstellung = d.krieger || []; aufstellungZeigen(); speichern(); say("📄 Kopie von „" + name + "“ angelegt."); };
  mk("pSicher", "🛟 Sicherungen").onclick = () => { if (!box.hidden){ box.hidden = true; return; } box.hidden = false; box.innerHTML = "<p>Lade …</p>"; sicherung("von Hand", true).then(() =>
    idbTx("sicherungen", "readonly", st => st.getAll())).then(alle => { alle = (alle || []).sort((a, b) => b.zeit - a.zeit).slice(0, 60);
      const wolke = angemeldet() ? (GHKonto.get(WIDX) || []).flatMap(e => { const w = GHKonto.get(WK(e.pid)) || {}; return [["a", w.a], ["b", w.b]].filter(x => x[1]).map(([f, v]) => ({k:"w" + e.pid + f, wolke:true, pid:e.pid, f, name:w.name || e.name, zeit:v.zeit, n:v.n, grund:"☁️ Spielkonto (" + (f === "a" ? "neueste Fassung" : "ältere Fassung") + ")"})); }) : [];
      alle = wolke.concat(alle); if (!alle.length){ box.innerHTML = "<p>Noch keine Sicherungen.</p>"; return; }
      box.innerHTML = "<p><b>🛟 Sicherungen</b> – automatisch alle 2 Minuten beim Bauen und vor jedem Löschen/Ersetzen. ☁️ = mit 💾 Speichern im Spielkonto abgelegt, auf jedem Gerät abrufbar" + (angemeldet() ? "" : " (dafür oben mit 👤 anmelden)") + ". „Zurückholen“ öffnet sie als neues Projekt.</p>" + alle.map(s => "<div><span><b>" + esc(s.name) + "</b> · " + new Date(s.zeit).toLocaleString("de-DE", {day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit"}) + " · " + s.n.toLocaleString("de-DE") + " Steine<br><small>" + esc(s.grund) + "</small></span><button type='button' class='gbtn' data-k='" + s.k + "'>Zurückholen</button></div>").join("");
      box.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => { const s = alle.find(x => String(x.k) === b.dataset.k); if (!s) return; if (s.wolke){ b.textContent = "…"; try { const w = GHKonto.get(WK(s.pid)) || {}; s.daten = await entpacken((w[s.f] || {}).z); } catch(e){ s.daten = null; } if (!s.daten){ b.textContent = "Fehler"; return; } } if (laufen) laufenAn(false); neuesProjekt(s.name.slice(0, 16) + " (" + new Date(s.zeit).toLocaleTimeString("de-DE", {hour:"2-digit", minute:"2-digit"}) + ")", true); feldSetzen(s.daten.g || 64); allesSetzen(s.daten.steine || []); aufstellung = s.daten.krieger || []; aufstellungZeigen(); tiereLaden(s.daten.tiere); speichern(); kamera(); box.hidden = true; say("🛟 Sicherung zurückgeholt: " + welt.size.toLocaleString("de-DE") + " Steine als eigenes Projekt."); ton("sieg"); }); }); };
  mk("pNeu", "➕ Neues Projekt").onclick = () => { if (laufen) laufenAn(false); neuesProjekt(); };
})();
$("#export").onclick = () => { speichern(); let d = null; try { d = JSON.parse(localStorage.getItem(PDATEN(projekt)) || "null"); } catch(e){}
  if (!d) return say("Das Projekt ist noch leer."); const name = meta.liste[projekt].name || "Welt", blob = new Blob([JSON.stringify({format:"geldhirn-baukasten", version:1, name, daten:d})], {type:"application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "baukasten-" + name.replace(/[^\wäöüÄÖÜß-]+/g, "-") + ".json"; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); say("💾 „" + name + "“ als Datei gesichert – zum Wiederherstellen „📂 Datei öffnen“."); };
$("#import").onclick = () => $("#importDatei").click();
$("#importDatei").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const j = JSON.parse(await f.text()); if (j.format !== "geldhirn-baukasten" || !j.daten || !Array.isArray(j.daten.steine)) throw 0;
    if (laufen) laufenAn(false); if (kampfAn){ kampfAn = false; kampfKnopf(); } if (welt.size) neuesProjekt(String(j.name || "Welt"), true); try { localStorage.setItem(PDATEN(projekt), JSON.stringify(j.daten)); } catch(e2){ idbTx("projekte", "readwrite", st => st.put({zeit:Date.now(), daten:j.daten}, meta.liste[projekt].id)); meta.liste[projekt].nurIdb = true; } meta.liste[projekt].name = String(j.name || "Welt").slice(0, 24); metaSpeichern(); laden(projekt); speichern(); kamera(); say("📂 „" + meta.liste[projekt].name + "“ geladen (" + welt.size + " Steine)."); }
  catch(err){ say("Diese Datei ist keine Baukasten-Welt."); } };

/* Krieger-Werkstatt */
const wsEl = document.createElement("div"); wsEl.className = "bk-werkstatt"; wsEl.hidden = true; $("#bk-leiste").append(wsEl);
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"})[c]);
function werkstatt(i){
  const d = i >= 0 ? Object.assign({}, kDesigns[i]) : {n:"Krieger " + (kDesigns.length + 1), team:"R", waffe:"schwert", helm:"helm", schild:false, farbe:"#9AA5B1", L:4, S:4, T:4};
  wsEl.innerHTML = "<h3>" + (i >= 0 ? "✏️ Krieger bearbeiten" : "⚔️ Neuen Krieger zusammenstellen") + "</h3><div class=\"bk-ws-grid\">"
    + "<label>Name<input id=\"ws-n\" maxlength=\"14\" autocomplete=\"off\" value=\"" + esc(d.n) + "\"></label>"
    + "<label>Team<select id=\"ws-team\"><option value=\"R\">🔴 Rot</option><option value=\"B\">🔵 Blau</option><option value=\"G\">🟢 Grün</option><option value=\"Y\">🟡 Gelb</option></select></label>"
    + "<label>Waffe<select id=\"ws-waffe\">" + Object.entries(WAFFEN).map(([k, w]) => "<option value=\"" + k + "\">" + w.i + " " + w.n + "</option>").join("") + "</select></label>"
    + "<label>Kopf<select id=\"ws-helm\">" + Object.entries(HELME).map(([k, n]) => "<option value=\"" + k + "\">" + n + "</option>").join("") + "</select></label>"
    + "<label>Rüstungsfarbe<input id=\"ws-farbe\" type=\"color\" value=\"" + esc(d.farbe) + "\"></label>"
    + "<label class=\"bk-ws-cb\"><input id=\"ws-schild\" type=\"checkbox\"" + (d.schild ? " checked" : "") + "> 🛡️ Schild (30 % weniger Schaden)</label></div>"
    + "<p class=\"bk-ws-punkte\">Verteile " + PUNKTE + " Punkte – noch <b id=\"ws-rest\"></b> frei</p>"
    + [["L","❤️ Leben"],["S","💪 Stärke"],["T","⚡ Tempo"]].map(([k, n]) => "<label class=\"bk-ws-wert\"><span>" + n + "</span><input type=\"range\" min=\"1\" max=\"7\" id=\"ws-" + k + "\" value=\"" + d[k] + "\"><b id=\"ws-" + k + "v\">" + d[k] + "</b></label>").join("")
    + "<p class=\"bk-ws-info\" id=\"ws-info\"></p><div class=\"sp-bar\"><button type=\"button\" class=\"gbtn\" id=\"ws-ok\">💾 Speichern</button>" + (i >= 0 ? "<button type=\"button\" class=\"gbtn alt\" id=\"ws-del\">🗑️ Löschen</button>" : "") + "<button type=\"button\" class=\"gbtn alt\" id=\"ws-x\">Abbrechen</button></div>";
  $("#ws-team").value = d.team; $("#ws-waffe").value = d.waffe; $("#ws-helm").value = d.helm;
  const werte = () => ({L:+$("#ws-L").value, S:+$("#ws-S").value, T:+$("#ws-T").value});
  const info = () => { const v = werte(), wf = WAFFEN[$("#ws-waffe").value]; ["L","S","T"].forEach(k => $("#ws-" + k + "v").textContent = v[k]); $("#ws-rest").textContent = PUNKTE - v.L - v.S - v.T;
    $("#ws-info").textContent = "Leben " + Math.round(4 + v.L * 2.4) + " · Schaden " + (wf.sch * (.6 + v.S * .2)).toFixed(1).replace(".", ",") + " · Reichweite " + (wf.fern ? "weit (Pfeile)" : String(wf.rw).replace(".", ",")) + " · Tempo " + (1.8 + v.T * .45).toFixed(1).replace(".", ","); };
  ["L","S","T"].forEach(k => $("#ws-" + k).addEventListener("input", () => { const v = werte(), zuviel = v.L + v.S + v.T - PUNKTE; if (zuviel > 0) $("#ws-" + k).value = v[k] - zuviel; info(); }));
  $("#ws-waffe").onchange = info; info();
  $("#ws-x").onclick = () => { wsEl.hidden = true; };
  $("#ws-ok").onclick = () => { const v = werte(); const neu = {n:($("#ws-n").value.trim() || "Krieger").slice(0, 14), team:$("#ws-team").value, waffe:$("#ws-waffe").value, helm:$("#ws-helm").value, schild:$("#ws-schild").checked, farbe:$("#ws-farbe").value, L:v.L, S:v.S, T:v.T};
    let nr = i; if (i >= 0) kDesigns[i] = neu; else { if (kDesigns.length >= 16) return say("Mehr als 16 Krieger-Vorlagen gehen nicht – lösch erst eine."); kDesigns.push(neu); nr = kDesigns.length - 1; }
    kSpeichern(); teamArtOptionen(); wsEl.hidden = true; kat = "Krieger"; paletteZeigen(); waehle(KR + nr); say("💾 " + neu.n + " gespeichert. Tippe auf die Wiese, um ihn aufzustellen (bereits aufgestellte Krieger behalten ihre alte Ausrüstung)."); };
  if (i >= 0) $("#ws-del").onclick = () => { kDesigns.splice(i, 1); kSpeichern(); teamArtOptionen(); wsEl.hidden = true; paletteZeigen(); waehle(kDesigns.length ? KR : 0); };
  wsEl.hidden = false; wsEl.scrollIntoView({block:"nearest", behavior:"smooth"}); }

/* Zusätzliche Darstellung */
(() => { const st = document.createElement("style"); st.textContent = ".bk-kats{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:thin}.bk-kat{flex:0 0 auto;border:2px solid #CBD5E1;background:#F8FAFC;border-radius:999px;padding:5px 11px;font-size:.85rem;cursor:pointer;white-space:nowrap}.bk-kat.an{border-color:#0A4DB0;background:#0A4DB0;color:#fff}"
  + ".bk-stein{position:relative}.bk-stein.bk-rot{border-color:#EF9A9A}.bk-stein.bk-blau{border-color:#90CAF9}.bk-stein.bk-rot.an,.bk-stein.bk-blau.an{border-color:#F5B301}.bk-edit{position:absolute;top:-6px;right:-6px;font-style:normal;font-size:.8rem;background:#fff;border:1px solid #CBD5E1;border-radius:50%;width:22px;height:22px;line-height:20px;text-align:center}.bk-neu{border-style:dashed}"
  + ".bk-hud{position:absolute;top:44px;left:8px;right:60px;display:flex;flex-wrap:wrap;gap:6px;z-index:3;pointer-events:none}.bk-hud>span{background:rgba(11,31,69,.78);color:#fff;border-radius:999px;padding:4px 10px;font-size:.9rem;font-weight:600}.bk-hud small{opacity:.75;font-weight:400}.bk-hud .bk-w{pointer-events:auto;display:flex;gap:4px;padding:3px 5px}.bk-hud .bk-w button{border:0;border-radius:999px;padding:2px 9px;background:rgba(255,255,255,.15);color:#fff;font-size:.9rem;cursor:pointer}.bk-hud .bk-w button.an{background:#F5B301;color:#0B1F45}"
  + ".bk-rotblitz{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(255,0,0,0) 40%,rgba(200,0,0,.9));opacity:0;pointer-events:none;z-index:2}.bk-feuer{position:absolute;right:16px;bottom:96px;width:66px;height:66px;border-radius:50%;border:3px solid #fff;background:rgba(211,47,47,.85);font-size:1.7rem;z-index:3;touch-action:none}"
  + ".bk-werkstatt{border:2px solid #0A4DB0;border-radius:14px;padding:12px 14px;margin:8px 0;background:#F8FAFF}.bk-werkstatt h3{margin:0 0 8px;font-size:1.05rem}.bk-ws-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.bk-ws-grid label{display:flex;flex-direction:column;font-size:.82rem;gap:3px}.bk-ws-grid input,.bk-ws-grid select{font-size:.95rem;padding:5px;border:1px solid #CBD5E1;border-radius:8px}.bk-ws-grid input[type=color]{height:36px;padding:2px}.bk-ws-grid .bk-ws-cb{flex-direction:row;align-items:center;gap:6px}"
  + ".bk-werkzeug{flex-wrap:wrap}.bk-reiter{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 4px}.bk-reiter button{border:2px solid #CBD5E1;background:#fff;border-radius:12px;padding:7px 12px;font-size:.9rem;font-weight:600;cursor:pointer;color:#0B1F45}.bk-reiter button.an{border-color:#0A4DB0;background:#EAF2FF}.bk-badge{font-size:.72rem;background:#F5B301;color:#0B1F45;border-radius:999px;padding:1px 7px;margin-left:3px}.bk-badge:empty{display:none}"
  + ".bk-sicherungen{max-height:46vh;overflow:auto;border:2px solid #DCE6F5;border-radius:12px;padding:8px;margin:6px 0;background:#fff}.bk-sicherungen div{display:flex;align-items:center;gap:8px;padding:6px 4px;border-bottom:1px solid #EEF2F7}.bk-sicherungen div span{flex:1;font-size:.86rem}.bk-sicherungen p{margin:4px 2px;font-size:.84rem;color:#334155}.bk-panel{border:2px solid #DCE6F5;border-radius:14px;padding:10px 12px;margin:4px 0 8px;background:#F8FAFF}.bk-panel .sp-bar{margin:4px 0}.bk-panel-tipp{font-size:.82rem;color:#475569;margin:6px 2px 0}.bk-karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}.bk-karte{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid #CBD5E1;background:#fff;border-radius:12px;padding:8px 6px;cursor:pointer}.bk-karte span{font-size:1.6rem}.bk-karte b{font-size:.9rem}.bk-karte small{color:#64748B;font-size:.75rem}.bk-karte.warn{border-color:#F5B301;background:#FFF7E6}"
  + ".bk-sub{padding-top:0}.bk-sub .bk-kat{font-size:.8rem;padding:4px 10px;background:#fff}.bk-sub .bk-kat.an{background:#0A4DB0;color:#fff;border-color:#0A4DB0}.bk-suchzeile{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:2px 0 6px}.bk-suche{flex:1 1 220px;min-width:180px;padding:7px 10px;border:2px solid #CBD5E1;border-radius:10px;font-size:.92rem}.bk-zuletzt{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.bk-zuletzt small{color:#64748B;margin-right:2px}.bk-mini{width:34px;height:34px;border:2px solid #CBD5E1;background:#fff;border-radius:9px;font-size:1.05rem;cursor:pointer;padding:0}.bk-mini.an{border-color:#F5B301}"
  + ".bk-hilfe{margin-top:12px;border:2px solid #DCE6F5;border-radius:14px;padding:8px 14px;background:#fff}.bk-hilfe summary{cursor:pointer;font-weight:700;padding:4px 0}.bk-hilfe .sp-hint{margin:8px 0}"
  + ".bk-ws-punkte{margin:10px 0 4px;font-size:.9rem}.bk-ws-wert{display:grid;grid-template-columns:90px 1fr 26px;align-items:center;gap:8px;font-size:.9rem}.bk-ws-info{font-size:.85rem;color:#334155;margin:6px 0}";
  document.head.append(st); })();

/* ---------- Tiere: laufen herum, flüchten bei Treffern, zerfallen in Klötzchen ---------- */
const TIERE = [
  {n:"Kuh", i:"🐄", hp:8, tempo:1.2, b:.42, h:1.4, farbe:"#F4F4F4", m:{len:1.3, br:.72, ho:.62, bein:.6, fell:"#F4F4F4", bf:"#F4F4F4", kopf:.44},
    extra:K => { for (const [x, y, z] of [[.37,.95,.2],[-.37,.85,-.3],[.37,.8,-.35],[-.37,1,.3]]) quader(.02, .25, .3, "#222222", x, y, z, K.g); quader(.3, .16, .06, "#F2A7A0", 0, -.1, .47, K.kopf); for (const x of [-.17,.17]) quader(.06, .14, .06, "#E8E0C8", x, .27, .2, K.kopf); }},
  {n:"Schwein", i:"🐖", hp:6, tempo:1.4, b:.32, h:.95, farbe:"#F4A6B6", m:{len:.95, br:.6, ho:.5, bein:.3, fell:"#F4A6B6", bf:"#F4A6B6", kopf:.42},
    extra:K => { quader(.2, .14, .06, "#E68A9E", 0, -.06, .45, K.kopf); for (const x of [-.14,.14]) quader(.1, .08, .04, "#E68A9E", x, .22, .1, K.kopf); }},
  {n:"Schaf", i:"🐑", hp:6, tempo:1.2, b:.38, h:1.2, farbe:"#F2F0E6", m:{len:1, br:.72, ho:.62, bein:.42, fell:"#F2F0E6", bf:"#3B3B3B", kopf:.34, kf:"#4A4A4A"},
    extra:K => { quader(.42, .14, .3, "#F2F0E6", 0, .2, .1, K.kopf); }},
  {n:"Ziege", i:"🐐", hp:5, tempo:1.6, b:.26, h:1.15, farbe:"#D9C7A7", m:{len:.9, br:.45, ho:.5, bein:.5, fell:"#D9C7A7", bf:"#C4B08F", kopf:.3},
    extra:K => { for (const x of [-.08,.08]){ const h = quader(.05, .22, .05, "#8A7A60", x, .25, -.02, K.kopf); h.rotation.x = -.5; } quader(.08, .14, .06, "#F4F1EA", 0, -.2, .28, K.kopf); }},
  {n:"Pferd", i:"🐎", hp:10, tempo:2.2, b:.38, h:2, farbe:"#7A4E2A", m:{len:1.5, br:.55, ho:.7, bein:.9, fell:"#7A4E2A", bf:"#5A3A20", kopf:.34, kopfY:.55},
    extra:K => { const hals = quader(.3, .7, .32, "#7A4E2A", 0, 1.75, .62, K.g); hals.rotation.x = .45; quader(.08, .6, .34, "#2B1A10", 0, 1.8, .52, K.g).rotation.x = .45; quader(.08, .5, .08, "#2B1A10", 0, 1.3, -.8, K.g).rotation.x = .5; for (const x of [-.1,.1]) quader(.06, .14, .06, "#5A3A20", x, .22, .05, K.kopf); }},
  {n:"Hund", i:"🐕", hp:5, tempo:2.6, b:.22, h:.9, farbe:"#A0703C", m:{len:.8, br:.34, ho:.36, bein:.34, fell:"#A0703C", bf:"#A0703C", kopf:.3},
    extra:K => { for (const x of [-.14,.14]) quader(.08, .16, .1, "#6E4520", x, .14, .08, K.kopf); quader(.12, .08, .1, "#2B1A10", 0, -.04, .33, K.kopf); const s = quader(.06, .06, .3, "#A0703C", 0, .7, -.5, K.g); s.rotation.x = -.6; }},
  {n:"Huhn", i:"🐔", hp:2, tempo:1.5, b:.16, h:.7, farbe:"#FFFFFF", m:{len:.38, br:.28, ho:.28, bein:.2, fell:"#FFFFFF", bf:"#F5B301", kopf:.18, kopfY:.14, zwei:true},
    extra:K => { quader(.04, .08, .1, "#E53935", 0, .12, .1, K.kopf); quader(.06, .04, .06, "#F5B301", 0, -.02, .2, K.kopf); quader(.04, .06, .03, "#E53935", 0, -.08, .17, K.kopf); quader(.06, .16, .14, "#EEEEEE", 0, .38, -.2, K.g); }},
  {n:"Hase", i:"🐇", hp:2, tempo:2.4, b:.16, h:.6, farbe:"#B8946A", m:{len:.42, br:.26, ho:.26, bein:.12, fell:"#B8946A", bf:"#A07E58", kopf:.2, kopfY:.05},
    extra:K => { for (const x of [-.05,.05]) quader(.05, .24, .04, "#B8946A", x, .2, .02, K.kopf); quader(.1, .1, .08, "#F4F1EA", 0, .3, -.24, K.g); }}
];
function tierModell(i){ const td = TIERE[i], o = td.m, g = new T.Group(), K = {g, beine:[]};
  K.rumpf = quader(o.br, o.ho, o.len, o.fell, 0, o.bein + o.ho / 2, 0, g); K.rumpf.material = K.rumpf.material.clone();
  const pos = o.zwei ? [[-.07, 0], [.07, 0]] : [[-o.br * .32, o.len * .36], [o.br * .32, o.len * .36], [-o.br * .32, -o.len * .36], [o.br * .32, -o.len * .36]], bd = o.zwei ? .04 : Math.min(.2, o.br * .3);
  pos.forEach(([x, z]) => { const l = gelenk(g, x, o.bein, z); quader(bd, o.bein, bd, o.bf, 0, -o.bein / 2, 0, l); K.beine.push(l); });
  const k = o.kopf; K.kopf = gelenk(g, 0, o.bein + o.ho * .75 + (o.kopfY || 0), o.len / 2);
  quader(k, k, k * 1.1, o.kf || o.fell, 0, 0, k * .45, K.kopf); for (const x of [-k * .28, k * .28]) quader(.05, .05, .02, "#111111", x, k * .15, k + .005, K.kopf);
  if (td.extra) td.extra(K); return K; }
function tierSchritt(w, dt){ let mx = 0, mz = 0, schnell = 1; const h = GROESSE / 2 - 1;
  if (w.flucht > 0){ w.flucht -= dt; const dx = w.x - w.fx, dz = w.z - w.fz, l = Math.hypot(dx, dz) || 1; mx = dx / l; mz = dz / l; schnell = 2.2; }
  else if (w.warten > 0) w.warten -= dt;
  else if (!w.zielP || Math.hypot(w.zielP[0] - w.x, w.zielP[1] - w.z) < .5 || (w.haengt || 0) > 1.2){ w.zielP = [Math.max(-h, Math.min(h, w.x + (Math.random() - .5) * 10)), Math.max(-h, Math.min(h, w.z + (Math.random() - .5) * 10))]; w.haengt = 0; if (Math.random() < .55) w.warten = 1 + Math.random() * 4; }
  else { const dx = w.zielP[0] - w.x, dz = w.zielP[1] - w.z, l = Math.hypot(dx, dz) || 1; mx = dx / l; mz = dz / l; }
  if (mx || mz) w.gier = Math.atan2(mx, mz);
  const t0 = w.tempo; w.tempo = t0 * schnell; const vx = w.x, vz = w.z; wesenBewegen(w, mx, mz, dt); w.tempo = t0;
  if ((mx || mz) && Math.hypot(w.x - vx, w.z - vz) < t0 * dt * .3) w.haengt = (w.haengt || 0) + dt; else w.haengt = 0;
  const geht = mx || mz ? 1 : 0; w.phase += dt * t0 * schnell * 4 * geht; const sw = Math.sin(w.phase) * .5 * geht, n = w.K.beine.length;
  w.K.beine.forEach((b, i) => b.rotation.x = (n === 2 ? (i ? -1 : 1) : (i === 0 || i === 3 ? 1 : -1)) * sw);
  w.K.kopf.rotation.x = !geht && w.warten > 0 ? .45 + Math.sin(performance.now() / 260 + w.phase) * .08 : 0;
  w.blitz = Math.max(0, w.blitz - dt); const m = w.K.rumpf.material; m.emissive.set(w.blitz > 0 ? "#FF2020" : "#000000"); m.emissiveIntensity = w.blitz > 0 ? .7 : 0;
  w.K.g.position.set(w.x, w.y, w.z); w.K.g.rotation.y = w.gier; }
const tiereDaten = () => wesen.filter(w => w.team === "T" && !w.tot).map(w => [+w.x.toFixed(2), +w.y.toFixed(2), +w.z.toFixed(2), w.tArt]);
function tiereLaden(liste){ wesen.filter(w => w.team === "T").forEach(wesenWeg); aufraeumen(); (liste || []).forEach(([x, y, z, a]) => { if (TIERE[a]){ const w = wesenNeu("tier", x, y, z, a); w.gier = Math.random() * 6.28; w.K.g.rotation.y = w.gier; } }); }
function tierSetzen([x, y, z], i){ if (!inWelt(x, y, z) || fester(x, y, z)) return say("Hier ist kein Platz für ein Tier.");
  if (wesen.filter(w => w.team === "T" && !w.tot).length >= 60) return say("Mehr als 60 Tiere gehen nicht – sonst wird es zu voll.");
  const w = wesenNeu("tier", x + .5, y, z + .5, i); w.gier = rot * H2; w.K.g.rotation.y = w.gier; speichernBald(); ton("setzen"); simStart(); zeichne();
  say(TIERE[i].i + " " + TIERE[i].n + " läuft jetzt herum. Mit einem Zaun drumherum bleibt es auf der Weide."); }

/* ---------- Fertige Karten ---------- */
const S = {gras:0, erde:1, stein:2, holz:3, ziegel:4, sand:5, glas:6, wasser:7, laub:8, schnee:9, gold:10, rot:11, blau:12, gelb:13, gruen:14, weiss:15, schwarz:16, orange:17};
const oi = n => OBJ + G.findIndex(g => g.n === n), tn = n => TIERE.findIndex(t => t.n === n);
const KV = {ritter:{n:"Ritter", team:"R", waffe:"schwert", helm:"helm", schild:true, farbe:"#9AA5B1", L:5, S:4, T:3}, speer:{n:"Speerträger", team:"R", waffe:"speer", helm:"kappe", schild:false, farbe:"#B4432C", L:4, S:4, T:4},
  wiki:{n:"Wikinger", team:"B", waffe:"axt", helm:"wikinger", schild:true, farbe:"#8B5E3C", L:5, S:5, T:2}, bogen:{n:"Bogenschütze", team:"B", waffe:"bogen", helm:"ohne", schild:false, farbe:"#2E7D32", L:3, S:4, T:5},
  koenig:{n:"König", team:"R", waffe:"hammer", helm:"krone", schild:true, farbe:"#7B1FA2", L:6, S:4, T:2}, rbogen:{n:"Armbruster", team:"R", waffe:"bogen", helm:"kappe", schild:false, farbe:"#B4432C", L:3, S:4, T:5},
  bhammer:{n:"Hammerheld", team:"B", waffe:"hammer", helm:"helm", schild:false, farbe:"#455A64", L:5, S:5, T:2}};
function kartenBauer(g){ const steine = [], belegtK = new Map(), krieger = [], tiere = [], h = g / 2, k = {g, sp:[0, 0, 6], steine, krieger, tiere};
  const ok = (x, y, z) => Math.abs(x + .5) < h && Math.abs(z + .5) < h && y >= 0 && y < HOEHE;
  k.s = (x, y, z, t) => { const kk = key(x, y, z); if (!ok(x, y, z) || belegtK.has(kk)) return; belegtK.set(kk, steine.length); steine.push([x, y, z, t]); };
  k.weg = (x, y, z) => { const kk = key(x, y, z), i = belegtK.get(kk); if (i === undefined) return; steine[i] = null; belegtK.delete(kk); };
  k.o = (x, y, z, n, r) => { if (ok(x, y, z)) steine.push([x, y, z, oi(n), r || 0]); };
  k.box = (x0, y0, z0, x1, y1, z1, t) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) k.s(x, y, z, t); };
  k.wand = (x0, z0, x1, z1, y0, y1, t) => { for (let y = y0; y <= y1; y++){ for (let x = x0; x <= x1; x++){ k.s(x, y, z0, t); k.s(x, y, z1, t); } for (let z = z0 + 1; z < z1; z++){ k.s(x0, y, z, t); k.s(x1, y, z, t); } } };
  k.baum = (x, z, hoch, laub) => { hoch = hoch || 4; for (let y = 0; y < hoch; y++) k.s(x, y, z, S.holz); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dz) + dy < 4 && !(dx === 0 && dz === 0 && dy === 0)) k.s(x + dx, hoch - 1 + dy, z + dz, laub === undefined ? S.laub : laub); };
  k.tanne = (x, z) => { for (let y = 0; y < 2; y++) k.s(x, y, z, S.holz); [[2, 2], [1, 4], [0, 6]].forEach(([r, y0]) => { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + 1){ k.s(x + dx, y0, z + dz, S.laub); k.s(x + dx, y0 + 1, z + dz, Math.abs(dx) + Math.abs(dz) <= r ? S.laub : S.schnee); } }); k.s(x, 8, z, S.schnee); };
  k.palme = (x, z) => { for (let y = 0; y < 5; y++) k.s(x + (y > 2 ? 1 : 0), y, z, S.holz); const t = x + 1; [[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].forEach(([dx, dz]) => k.s(t + dx, Math.abs(dx) + Math.abs(dz) > 1 ? 4 : 5, z + dz, S.laub)); k.s(t, 5, z, S.laub); };
  // Haus mit Boden, Wänden, Fenstern, Tür (vorne = +z) und Dach; innen(x0, z0, x1, z1) richtet es ein
  k.haus = (x0, z0, w, d, o) => { o = o || {}; const x1 = x0 + w - 1, z1 = z0 + d - 1, hh = o.h || 3, wt = o.wand === undefined ? S.ziegel : o.wand, dach = o.dach === undefined ? S.rot : o.dach;
    k.box(x0, 0, z0, x1, 0, z1, o.boden === undefined ? S.holz : o.boden); k.wand(x0, z0, x1, z1, 1, hh, wt);
    for (let x = x0 + 2; x < x1 - 1; x += 3) for (const z of [z0, z1]){ k.weg(x, 2, z); k.s(x, 2, z, S.glas); }
    for (let z = z0 + 2; z < z1 - 1; z += 3) for (const x of [x0, x1]){ k.weg(x, 2, z); k.s(x, 2, z, S.glas); }
    const tx = o.tuerX === undefined ? x0 + Math.floor(w / 2) : o.tuerX, tz = o.tuerNord ? z0 : z1;
    if (o.tor){ for (let dx = -1; dx <= 1; dx++) for (let y = 1; y <= Math.min(3, hh); y++) k.weg(tx + dx, y, tz); } else { k.weg(tx, 1, tz); k.weg(tx, 2, tz); k.o(tx, 1, tz, "Tür", o.tuerNord ? 2 : 0); }
    k.box(x0 - 1, hh + 1, z0 - 1, x1 + 1, hh + 1, z1 + 1, dach); if (w > 4 && d > 4) k.box(x0 + 1, hh + 2, z0 + 1, x1 - 1, hh + 2, z1 - 1, dach);
    const kb = o.tuerNord ? Object.assign(Object.create(k), {o:(x, y, z, n, r) => { const r2 = ((r || 0) + 2) % 4, D = masse(gDef(oi(n)), r2)[2]; k.o(x, y, z0 + z1 - z - (D - 1), n, r2); }}) : k;
    if (o.innen) o.innen(x0, z0, x1, z1, kb); return tx; };
  k.zaun = (x0, z0, x1, z1, torX) => { for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) if (!(z === z1 && torX !== undefined && Math.abs(x - torX) < 1)) k.o(x, 0, z, "Zaun", 0); for (let z = z0 + 1; z < z1; z++) for (const x of [x0, x1]) k.o(x, 0, z, "Zaun", 1); };
  k.kr = (x, z, v, gier, y) => krieger.push([x + .5, y || 0, z + .5, Object.assign({}, KV[v]), gier || 0]);
  k.tier = (x, z, n, y) => tiere.push([x + .5, y || 0, z + .5, tn(n)]);
  k.weg_ = () => { const l = steine.filter(Boolean); steine.length = 0; steine.push(...l); };
  return k; }
const wohnung = (k, x0, z0, x1, z1, art) => { // einfache Einrichtungen, je nach Art
  if (art === 0){ k.o(x0 + 1, 1, z0 + 1, "Bett", 0); k.o(x0 + 2, 1, z0 + 1, "Nachttisch"); k.o(x0 + 2, 2, z0 + 1, "Tischlampe"); k.o(x1 - 1, 1, z0 + 1, "Kühlschrank", 0); k.o(x1 - 2, 1, z0 + 1, "Herd", 0); k.o(x1 - 2, 2, z0 + 1, "Toaster"); k.o(x1 - 3, 1, z0 + 1, "Spüle", 0);
    k.o(x0 + 3, 1, z0 + 3, "Esstisch", 0); k.o(x0 + 3, 1, z0 + 4, "Stuhl", 2); k.o(x0 + 4, 1, z0 + 4, "Stuhl", 2); k.o(x0 + 3, 2, z0 + 3, "Blumenvase"); k.o(x1 - 1, 1, z1 - 1, "Topfpflanze"); }
  else if (art === 1){ k.o(x0 + 1, 1, z0 + 1, "Doppelbett", 0); k.o(x0 + 3, 1, z0 + 1, "Kleiderschrank", 0); k.o(x1 - 2, 1, z0 + 1, "TV-Board", 0); k.o(x1 - 2, 2, z0 + 1, "Fernseher", 0); k.o(x1 - 2, 1, z0 + 3, "Sofa", 2); k.o(x1 - 2, 1, z0 + 2, "Teppich", 0); k.o(x0 + 1, 1, z1 - 1, "Stehlampe"); k.o(x1 - 1, 1, z1 - 1, "Zimmerpalme"); }
  else { k.o(x0 + 1, 1, z0 + 1, "Bücherregal", 0); k.o(x0 + 2, 1, z0 + 1, "Bücherregal", 0); k.o(x0 + 4, 1, z0 + 1, "Kamin", 0); k.o(x0 + 4, 3, z0 + 1, "Wanduhr", 0); k.o(x1 - 1, 1, z0 + 1, "Sessel", 2); k.o(x0 + 2, 1, z0 + 3, "Schreibtisch", 0); k.o(x0 + 2, 2, z0 + 3, "Laptop", 2); k.o(x0 + 2, 1, z0 + 4, "Bürostuhl", 2); k.o(x1 - 1, 1, z1 - 1, "Monstera"); k.o(x1 - 2, 1, z1 - 1, "Aquarium"); } };
const KARTEN = [
  {n:"Bauernhof", i:"🏡", g:64, txt:"Wohnhaus, rote Scheune, Weide mit Kühen, Schafen, Schweinen und Pferd, Hühner, Hund, Teich und Felder.", bau:k => {
    k.box(-19, 0, -12, -17, 0, 31, S.sand); k.o(-16, 0, 30, "Briefkasten", 0);
    k.haus(-23, -20, 9, 7, {wand:S.weiss, dach:S.rot, tuerX:-19, innen:(x0, z0, x1, z1) => wohnung(k, x0, z0, x1, z1, 0)});
    k.o(-25, 0, -15, "Hundehütte", 1); k.tier(-25, -12, "Hund"); k.o(-14, 0, -13, "Gartenbank", 2); k.o(-14, 0, -11, "Grill", 0);
    k.haus(4, -24, 13, 9, {wand:S.rot, dach:S.schwarz, h:4, tor:true, innen:(x0, z0, x1, z1) => { k.box(x0 + 1, 1, z0 + 1, x0 + 4, 2, z0 + 2, S.gelb); k.box(x1 - 3, 1, z0 + 1, x1 - 1, 3, z0 + 3, S.gelb); k.tier(x0 + 6, z0 + 4, "Pferd"); }});
    for (let i = 0; i < 5; i++) k.tier(6 + i * 2, -11, "Huhn"); k.o(16, 0, -10, "Mülleimer", 0);
    k.zaun(-14, 0, 2, 16, -12); k.tier(-10, 4, "Kuh"); k.tier(-6, 8, "Kuh"); k.tier(0, 5, "Kuh"); k.tier(-11, 12, "Schaf"); k.tier(-8, 13, "Schaf"); k.tier(-1, 11, "Schaf"); k.tier(-3, 3, "Schwein"); k.tier(0, 13, "Schwein"); k.tier(-1, 2, "Ziege");
    k.box(10, 0, 5, 17, 0, 9, S.wasser); k.box(9, 0, 4, 18, 0, 10, S.sand); k.o(12, 0, 2, "Gartenbank", 0);
    for (let z = 18; z <= 28; z += 2){ k.box(2, 0, z, 24, 0, z, S.erde); for (let x = 2; x <= 24; x += 2) k.s(x, 1, z, z % 4 ? S.laub : S.gruen); }
    for (const [x, z] of [[-28,-26],[22,-6],[26,14],[-4,26],[-28,26],[0,-28]]) k.baum(x, z, 4); k.o(24, 0, 0, "Apfelbaum", 0); k.o(26, 0, 4, "Apfelbaum", 0); k.o(-6, 0, -18, "Apfelbaum", 0);
    k.sp = [-18, 1, -10]; }},
  {n:"Ritterburg", i:"🏰", g:128, txt:"Burg mit Wassergraben, Türmen, Bergfried und Leitern – Team Rot verteidigt, Team Blau greift an. Drück „⚔️ Kampf starten“!", bau:k => { const R = 14;
    for (let x = -R - 5; x <= R + 5; x++) for (let z = -R - 5; z <= R + 5; z++){ const m = Math.max(Math.abs(x), Math.abs(z)); if (m >= R + 3 && m <= R + 4) k.s(x, 0, z, Math.abs(x) <= 1 && z > 0 ? S.holz : S.wasser); }
    k.wand(-R, -R, R, R, 0, 5, S.stein); for (let x = -R; x <= R; x += 2) for (const z of [-R, R]) k.s(x, 6, z, S.stein); for (let z = -R; z <= R; z += 2) for (const x of [-R, R]) k.s(x, 6, z, S.stein);
    for (let x = -1; x <= 1; x++) for (let y = 0; y <= 3; y++) k.weg(x, y, R);
    for (const cx of [-R, R]) for (const cz of [-R, R]){ k.box(cx - 2, 0, cz - 2, cx + 2, 8, cz + 2, S.stein); for (let dx = -2; dx <= 2; dx += 2) for (let dz = -2; dz <= 2; dz += 2) k.s(cx + dx, 9, cz + dz, S.stein); for (let y = 9; y <= 11; y++) k.s(cx, y, cz, S.holz); k.s(cx + 1, 11, cz, S.rot); k.s(cx + 2, 11, cz, S.rot); k.s(cx + 1, 10, cz, S.rot); }
    for (let y = 0; y <= 4; y++){ k.o(-R + 1, y, 0, "Leiter", 1); k.o(R - 1, y, 0, "Leiter", 3); }
    k.box(-R + 2, 4, -2, -R + 3, 4, 2, S.holz); k.box(R - 3, 4, -2, R - 2, 4, 2, S.holz);
    k.haus(-5, -12, 11, 9, {wand:S.ziegel, dach:S.stein, h:6, innen:(x0, z0, x1, z1) => { k.o(x0 + 5, 1, z0 + 1, "Sessel", 0); k.o(x0 + 5, 1, z0 + 3, "Teppich", 0); k.o(x0 + 1, 1, z0 + 1, "Kamin", 0); k.o(x1 - 2, 1, z0 + 1, "Bücherregal", 0); k.o(x1 - 1, 1, z0 + 1, "Bücherregal", 0); k.o(x0 + 1, 1, z1 - 2, "Esstisch", 0); k.o(x0 + 1, 2, z1 - 2, "Kerzen"); k.o(x1 - 1, 1, z1 - 1, "Standspiegel", 2); }});
    k.kr(0, 6, "koenig", 0); [[-4,4],[-2,4],[2,4],[4,4]].forEach(([x, z]) => k.kr(x, z, "ritter", 0)); [[-3,6],[3,6],[-5,8],[5,8]].forEach(([x, z]) => k.kr(x, z, "speer", 0)); [[-6,R - 2],[6,R - 2]].forEach(([x, z]) => k.kr(x, z, "rbogen", 0));
    [[-6,R + 9],[-3,R + 9],[0,R + 9],[3,R + 9],[6,R + 9]].forEach(([x, z]) => k.kr(x, z, "wiki", PI)); [[-4,R + 12],[0,R + 12],[4,R + 12]].forEach(([x, z]) => k.kr(x, z, "bogen", PI)); [[-2,R + 11],[2,R + 11]].forEach(([x, z]) => k.kr(x, z, "bhammer", PI));
    k.tier(-8, -2, "Pferd"); k.tier(8, -3, "Pferd"); for (const [x, z] of [[-30,-26],[-24,30],[30,-20],[26,28],[-34,8],[34,6]]) k.baum(x, z, 5);
    k.sp = [10, 0, R + 16]; }},
  {n:"Zombie-Festung", i:"🧟", g:64, tipp:"Schalte die 🧟 Zombies ein (z. B. Mittel) und geh 🚶 laufen – die Türme schießen mit!", txt:"Steinfestung mit MG-Ständen auf den Ecktürmen, Armbrust-Türmen auf der Mauer, Leitern, Stacheldraht und Bunker.", bau:k => { const R = 9;
    k.box(-R, 0, -R, R, 0, R, S.stein); k.wand(-R, -R, R, R, 1, 2, S.stein); for (const x of [0, 1]) for (const y of [1, 2]) k.weg(x, y, R);
    for (const cx of [-R, R]) for (const cz of [-R, R]){ k.box(cx - 1, 1, cz - 1, cx + 1, 3, cz + 1, S.ziegel); k.o(cx, 4, cz, "MG-Stand", 0); const lx = cx + (cx < 0 ? 1 : -1), lz = cz + (cz < 0 ? 2 : -2); for (let y = 1; y <= 3; y++) k.o(lx, y, lz, "Leiter", cz < 0 ? 0 : 2); }
    k.o(0, 3, -R, "Armbrust-Turm", 0); k.o(-R, 3, 0, "Armbrust-Turm", 1); k.o(R, 3, 0, "Armbrust-Turm", 3);
    for (const x of [-2, -1, 2, 3]) k.o(x, 1, R - 1, "Sandsäcke", 0);
    for (let x = -R - 3; x <= R + 3; x += 1) if (Math.abs(x) > 2) { k.o(x, 0, R + 3, "Stacheldraht", 0); k.o(x, 0, -R - 3, "Stacheldraht", 0); }
    k.haus(-4, -5, 8, 6, {wand:S.stein, dach:S.stein, boden:S.stein, innen:(x0, z0, x1, z1) => { k.o(x0 + 1, 1, z0 + 1, "Bett", 0); k.o(x0 + 2, 1, z0 + 1, "Bett", 0); k.o(x1 - 1, 1, z0 + 1, "Kühlschrank", 0); k.o(x1 - 2, 1, z0 + 1, "Küchenschrank", 0); k.o(x1 - 2, 2, z0 + 1, "Kaffeemaschine"); k.o(x0 + 6, 1, z0 + 3, "Laterne"); }});
    k.o(-6, 1, 5, "Laterne", 0); k.o(6, 1, 5, "Laterne", 0); for (const [x, z] of [[-24,-22],[22,24],[-22,22],[24,-20]]) k.baum(x, z, 4);
    k.sp = [0, 1, 4]; }},
  {n:"Dorf", i:"🏘️", g:128, txt:"Zwölf eingerichtete Häuser an zwei Straßen, Marktplatz mit Brunnen, Laternen, Bänke, Gärten und Tiere.", bau:k => {
    k.box(-48, 0, -1, 48, 0, 1, S.stein); k.box(-1, 0, -40, 1, 0, 40, S.stein);
    let n = 0; for (const x of [-40, -26, -12, 14, 28, 42]) for (const z of [-11, 4]){ const nord = z < 0, art = n % 3; k.haus(x - 4, z, 9, 7, {tuerNord:!nord, wand:[S.ziegel, S.weiss, S.holz, S.sand][n % 4], dach:[S.rot, S.schwarz, S.orange, S.blau][n % 4], innen:(x0, z0, x1, z1, kb) => wohnung(kb, x0, z0, x1, z1, art)});
      if (!nord){ k.zaun(x - 4, z + 8, x + 4, z + 12, x); k.o(x - 2, 0, z + 10, "Blumenbeet", 0); k.o(x + 2, 0, z + 10, "Gartenzwerg", 0); k.o(x - 3, 0, z + 11, "Busch", 0); } else k.o(x + 3, 0, z + 8, "Briefkasten", 0); n++; }
    k.wand(-6, -6, 6, 6, 0, 0, S.stein); k.box(-5, 0, -5, 5, 0, 5, S.sand); k.wand(-1, -1, 1, 1, 1, 1, S.stein); k.s(0, 1, 0, S.wasser);
    for (const [x, z, r] of [[-4,-4,0],[4,4,2],[-4,4,2],[4,-4,0]]) k.o(x, 1, z, "Gartenbank", r); k.o(-3, 1, 2, "Sonnenschirm", 0); k.o(3, 1, -2, "Sonnenschirm", 0);
    for (let x = -44; x <= 44; x += 8) if (Math.abs(x) > 7){ k.o(x, 0, -3, "Laterne", 0); k.o(x, 0, 3, "Laterne", 0); }
    for (let z = -38; z <= 38; z += 8) if (Math.abs(z) > 7){ k.o(-3, 0, z, "Laterne", 0); k.o(3, 0, z, "Laterne", 0); }
    for (const [x, z] of [[-14,-24],[16,-26],[-14,26],[14,28],[-48,-24],[48,24],[-30,32],[30,-34]]) k.baum(x, z, 5);
    k.tier(-6, 10, "Hund"); k.tier(8, -8, "Hund"); for (let i = 0; i < 4; i++) k.tier(24 + i, 18, "Huhn"); k.tier(-38, 18, "Hase"); k.tier(-36, 19, "Hase");
    k.sp = [0, 1, 12]; }},
  {n:"Insel", i:"🏝️", g:32, txt:"Kleine Sandinsel im Meer mit Palmen, Strandhütte, Sonnenschirm, Grill und Steg.", bau:k => {
    for (let z = 10; z <= 15; z++) k.s(0, 0, z, S.holz);
    for (let x = -16; x < 16; x++) for (let z = -16; z < 16; z++){ const d = Math.hypot(x + .5, z + .5); k.s(x, 0, z, d > 10.5 ? S.wasser : d < 5 ? S.gras : S.sand); }
    k.haus(-3, -5, 6, 5, {wand:S.holz, dach:S.gelb, boden:S.holz, innen:(x0, z0, x1, z1) => { k.o(x0 + 1, 1, z0 + 1, "Bett", 1); k.o(x1 - 1, 1, z0 + 1, "Kühlschrank", 0); k.o(x1 - 1, 1, z1 - 1, "Topfpflanze"); }});
    k.palme(-7, 3); k.palme(5, 4); k.palme(-4, 8); k.palme(7, -4);
    k.o(3, 1, 7, "Sonnenschirm", 0); k.o(2, 1, 8, "Gartenbank", 0); k.o(-6, 1, -6, "Grill", 0); k.o(6, 1, 0, "Kaktus"); k.o(-8, 1, -1, "Busch", 0); k.tier(-2, 6, "Hund", 1);
    k.sp = [0, 1, 6]; }},
  {n:"Winterdorf", i:"❄️", g:32, txt:"Verschneite Hütte mit Kamin, Weihnachtsbaum und Geschenken, Tannen, Schneemänner und ein Teich.", bau:k => {
    for (let x = -16; x < 16; x++) for (let z = -16; z < 16; z++){ const d = Math.hypot(x - 7.5, z - 7.5); k.s(x, 0, z, d < 3.5 ? S.wasser : S.schnee); }
    k.haus(-10, -9, 10, 7, {wand:S.holz, dach:S.schnee, boden:S.holz, innen:(x0, z0, x1, z1) => { k.o(x0 + 1, 1, z0 + 1, "Kamin", 0); k.o(x0 + 4, 1, z0 + 1, "Weihnachtsbaum", 0); k.o(x0 + 5, 1, z0 + 2, "Geschenk"); k.o(x0 + 3, 1, z0 + 2, "Geschenk"); k.o(x1 - 2, 1, z0 + 2, "Sofa", 2); k.o(x1 - 2, 1, z0 + 3, "Teppich", 0); k.o(x1 - 1, 1, z0 + 1, "Stehlampe"); k.o(x0 + 1, 1, z1 - 1, "Kerzen"); k.o(x1 - 2, 1, z1 - 1, "Kuscheltier"); }});
    for (const [x, z] of [[-13,6],[-6,11],[3,-12],[11,-6],[13,2],[-13,-13]]) k.tanne(x, z);
    k.o(1, 1, 2, "Schneemann", 2); k.o(-3, 1, 6, "Schneemann", 2); k.o(-1, 1, -1, "Laterne", 0); k.o(5, 1, 3, "Gartenbank", 1); k.tier(2, 6, "Hund", 1); k.tier(-8, 3, "Hase", 1);
    k.sp = [-2, 1, 3]; }},
  {n:"Arena", i:"⚔️", g:32, txt:"Runde Kampfarena: 6 Rote gegen 6 Blaue stehen bereit. Drück „⚔️ Kampf starten“!", bau:k => {
    for (let x = -16; x < 16; x++) for (let z = -16; z < 16; z++){ const d = Math.hypot(x + .5, z + .5); if (d < 12.5) k.s(x, 0, z, S.sand); else if (d < 14) for (let y = 0; y <= 2; y++) k.s(x, y, z, S.stein); else if (d < 15.2) for (let y = 0; y <= 3; y++) k.s(x, y, z, y === 3 ? S.rot : S.stein); }
    for (const [x, z] of [[-10,-5],[10,-5],[-10,5],[10,5]]) k.o(x, 1, z, "Laterne", 0);
    [-5, -3, -1, 1, 3, 5].forEach((x, i) => k.kr(x, -8, ["ritter","speer","koenig","ritter","speer","rbogen"][i], 0, 1));
    [-5, -3, -1, 1, 3, 5].forEach((x, i) => k.kr(x, 8, ["wiki","bogen","bhammer","wiki","bogen","wiki"][i], PI, 1));
    k.sp = [11, 1, 0]; }},
  {n:"Tierpark", i:"🦁", g:64, txt:"Wege, Gehege mit Kühen, Pferden, Schafen, Ziegen, Schweinen, Hasen und Hühnern, Bänke, Kiosk und Bäume.", bau:k => {
    k.box(-30, 0, -1, 30, 0, 1, S.sand); k.box(-1, 0, -30, 1, 0, 30, S.sand);
    const geh = [["Kuh", -26, -24, 3], ["Pferd", 4, -24, 2], ["Schaf", -26, 4, 4], ["Ziege", 4, 4, 4], ["Schwein", -14, -24, 3], ["Hase", 16, 4, 5]];
    for (const [t, x0, z0, anz] of geh){ const x1 = x0 + 10, z1 = z0 + 9; k.zaun(x0, z0, x1, z1); for (let i = 0; i < anz; i++) k.tier(x0 + 2 + (i * 3) % 7, z0 + 2 + Math.floor(i / 3) * 3, t); k.o(x0 + 5, 0, z0 < 0 ? z1 + 2 : z0 - 2, "Gartenbank", z0 < 0 ? 2 : 0); }
    for (let i = 0; i < 6; i++) k.tier(16 + i, -14, "Huhn");
    k.haus(-14, 6, 6, 5, {wand:S.weiss, dach:S.orange, innen:(x0, z0, x1, z1) => { k.o(x0 + 1, 1, z0 + 1, "Küchenschrank", 0); k.o(x0 + 1, 2, z0 + 1, "Kaffeemaschine"); k.o(x0 + 2, 1, z0 + 1, "Kühlschrank", 0); k.o(x1 - 1, 1, z0 + 1, "Mülleimer", 0); }});
    for (const [x, z] of [[-6,-6],[6,-6],[-6,6],[6,6]]) k.o(x, 0, z, "Laterne", 0); for (const [x, z] of [[-30,-30],[28,-30],[-30,28],[28,28],[-8,20],[20,-24]]) k.baum(x, z, 4);
    k.sp = [0, 1, 3]; }}
];
function karteBauen(i){ const K = KARTEN[i], k = kartenBauer(K.g); K.bau(k); k.weg_(); return k; }
function karteLaden(i){ const K = KARTEN[i], k = karteBauen(i);
  if (laufen) laufenAn(false); if (kampfAn){ kampfAn = false; kampfKnopf(); }
  leeren(); feldSetzen(K.g); allesSetzen(k.steine); aufstellung = k.krieger; aufstellungZeigen(); tiereLaden(k.tiere);
  SP.x = k.sp[0] + .5; SP.z = k.sp[2] + .5; SP.y = obenFrei(SP.x, SP.z); SP.vy = 0; SP.gesetzt = true; verlauf = []; begleiterRufen(true);
  meta.liste[projekt].name = K.n; $("#pname").value = K.n; speichern(); $("#anzahl").textContent = welt.size; ziel.set(0, 2, 0); abst = Math.min(Math.max(34, K.g * .55), 140); $("#feldgroesse").value = String(K.g); figurZeigen(); kamera(); simStart();
  say(K.i + " Karte „" + K.n + "“ geladen (" + K.g + "×" + K.g + "): " + K.txt + (K.tipp ? " " + K.tipp : "")); ton("sieg"); }
(() => { const grid = $("#kartenGrid"); let wartet = -1, tm = 0;
  KARTEN.forEach((K, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "bk-karte"; b.innerHTML = "<span>" + K.i + "</span><b>" + K.n + "</b><small>" + K.g + "×" + K.g + "</small>"; b.title = K.txt;
    b.onclick = () => { if (welt.size){ sicherung("vor Karte „" + K.n + "“", true); neuesProjekt(K.n, true); } karteLaden(i); say(K.i + " Karte „" + K.n + "“ als eigenes Projekt geladen – deine anderen Projekte bleiben unverändert."); }; grid.append(b); }); })();

/* ---------- Größe & Zeichnen ---------- */
let zgeplant = false; function zeichne(){ if (zgeplant || anim || laufen || simLaeuft) return; zgeplant = true; requestAnimationFrame(() => { zgeplant = false; renderer.render(scene, cam); }); }
function groesse(){ const vb = document.documentElement.classList.contains("gh-vollbild"); const w = vb ? window.innerWidth : wrap.clientWidth;
  const h = vb ? Math.max(200, window.innerHeight - wrap.getBoundingClientRect().top - 4) : Math.max(320, Math.min(window.innerHeight * .68, 640));
  wrap.style.height = h + "px"; renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px"; cam.aspect = w / h; cam.updateProjectionMatrix(); zeichne(); }
window.addEventListener("resize", groesse); new MutationObserver(() => setTimeout(groesse, 50)).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});

/* ---------- Online zusammen bauen ---------- */
let netzGast = false, netzInit = false, weltT = null, posAlt = "";
const andere = new Map(); function NZ(){ return !!(window.GHNetz && GHNetz.aktiv); }
const steineListe = () => [...welt.values()].map(steinDaten);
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
      n.nachricht("b", d => { if (d[0] === "t"){ const m = zelle(d[1], d[2], d[3]); if (m && m.userData.obj && gDef(m.userData.t).tuer){ tuerStellen(m, !!d[4]); zeichne(); } return; } if (d[0] === "+") setze(d[1], d[2], d[3], d[4], false, d[5]); else weg(d[1], d[2], d[3], false, !!d[4]); if (!netzGast) speichernBald(); else $("#anzahl").textContent = welt.size; zeichne(); });
      n.nachricht("welt", d => { if (n.host) return; if (!netzGast && welt.size) sicherung("vor Mitspielen", true); leeren(); feldSetzen(d.g); allesSetzen(d.steine); if (kollidiert(SP.x, SP.y, SP.z)) SP.y = obenFrei(SP.x, SP.z); $("#anzahl").textContent = welt.size; kamera(); say("🧱 Du baust jetzt in der Welt von " + ((GHNetz.spieler.find(s => s.host) || {}).name || "deinem Freund") + " mit."); });
      n.nachricht("p", (d, v) => { const a = bauer(v); if (!a.z) a.g.position.set(d[0], d[1], d[2]); a.z = d; if (andere.size === 1 && !a.lauf){ a.lauf = true; requestAnimationFrame(netzBild); } zeichne(); });
      n.an("beitritt", s => { posAlt = ""; if (n.host) n.senden("welt", {g:GROESSE, steine:steineListe()}, {an:s.id}); });
      n.an("abgang", id => { const a = andere.get(id); if (a){ scene.remove(a.g); andere.delete(id); zeichne(); } });
      n.an("emoji", (id, e) => { const g = id === n.ich ? figur : (andere.get(id) || {}).g; if (!g) return; const s = schild(e, true); s.position.y = 3; g.add(s); zeichne(); setTimeout(() => { g.remove(s); zeichne(); }, 3000); }); }
    netzGast = !n.host; posAlt = "";
    say(n.host ? "🌐 Deine Welt ist offen (Code " + n.code + ") – alle im Raum bauen jetzt mit." : "🌐 Verbunden – die Welt wird geladen …");
  },
  trennen(){ andere.forEach(a => scene.remove(a.g)); andere.clear(); if (netzGast){ netzGast = false; laden(projekt); say("Zurück in deinem eigenen Projekt."); } zeichne(); } };

/* ---------- Fang-Modus: eigene Fantasie-Wesen fangen, trainieren, gegen Zombies kämpfen ---------- */
const TYPEN = {feuer:{n:"Feuer", i:"🔥"}, wasser:{n:"Wasser", i:"💧"}, blatt:{n:"Blatt", i:"🍃"}, stein:{n:"Stein", i:"🪨"}, wind:{n:"Wind", i:"🌪️"}, frost:{n:"Frost", i:"❄️"}};
const VORTEIL = {feuer:["blatt","frost"], wasser:["feuer","stein"], blatt:["wasser","stein"], stein:["wind","feuer"], wind:["blatt"], frost:["wind","blatt"]};
const MONSTER = [
  {n:"Glutluchs", typ:"feuer", s:1, hp:20, sch:2.2, tempo:2.6, b:.24, h:.95, farbe:"#E8692C", m:{len:.8, br:.4, ho:.4, bein:.34, fell:"#E8692C", bf:"#B8481A", kopf:.34}, info:"Flink und mutig – sein Schweif glüht wie Kohle.",
    extra:K => { quader(.12, .12, .3, "#FFD166", 0, .7, -.5, K.g, {em:true}); quader(.1, .1, .14, "#FF8A3D", 0, .8, -.68, K.g, {em:true}); for (const x of [-.11,.11]) quader(.07, .14, .05, "#3A2A20", x, .24, .1, K.kopf); quader(.24, .14, .06, "#FFE7C2", 0, -.08, .37, K.kopf); }},
  {n:"Bachbiber", typ:"wasser", s:1, hp:24, sch:1.9, tempo:2.0, b:.26, h:.8, farbe:"#3A86C8", m:{len:.75, br:.5, ho:.42, bein:.2, fell:"#3A86C8", bf:"#1E4E79", kopf:.36}, info:"Gemütlich, aber zäh – baut Dämme aus Licht-Wasser.",
    extra:K => { const s = quader(.34, .05, .36, "#1E4E79", 0, .32, -.52, K.g); s.rotation.x = .3; quader(.3, .2, .02, "#BFE3FF", 0, .4, .38, K.g); quader(.1, .08, .03, "#FFFFFF", 0, -.12, .41, K.kopf); for (const x of [-.13,.13]) quader(.08, .08, .05, "#1E4E79", x, .2, .05, K.kopf); }},
  {n:"Moosbock", typ:"blatt", s:1, hp:22, sch:2.0, tempo:2.2, b:.25, h:1, farbe:"#6FAF4A", m:{len:.78, br:.42, ho:.42, bein:.38, fell:"#6FAF4A", bf:"#4E3A2A", kopf:.32}, info:"Trägt eine Moosmähne und kleine Wurzelhörner.",
    extra:K => { quader(.3, .12, .6, "#3E7A2E", 0, .86, -.02, K.g); for (const x of [-.09,.09]){ const h = quader(.05, .16, .05, "#7A5A3A", x, .24, 0, K.kopf); h.rotation.x = -.6; } quader(.12, .02, .1, "#9BD13A", 0, .2, .12, K.kopf); }},
  {n:"Kieselkäfer", typ:"stein", s:1, hp:26, sch:1.6, tempo:1.4, b:.28, h:.6, farbe:"#8D8D8D", m:{len:.7, br:.56, ho:.26, bein:.16, fell:"#8D8D8D", bf:"#4A4A4A", kopf:.24}, info:"Rollt sich bei Gefahr zu einem harten Kiesel zusammen.",
    extra:K => { quader(.5, .14, .54, "#B0ABA4", 0, .46, -.04, K.g); quader(.3, .08, .3, "#C9C4BC", 0, .56, -.04, K.g); for (const x of [-.06,.06]){ const f = quader(.03, .16, .03, "#4A4A4A", x, .14, .08, K.kopf); f.rotation.x = .5; } }},
  {n:"Nebelkauz", typ:"wind", s:2, hp:18, sch:2.3, tempo:2.4, b:.22, h:.9, farbe:"#C9D2E3", flieg:true, m:{len:.4, br:.42, ho:.5, bein:.14, fell:"#C9D2E3", bf:"#E0B040", kopf:.38, kopfY:.05, zwei:true}, info:"Gleitet lautlos durch den Morgennebel.",
    extra:K => { for (const s of [-1,1]){ const f = gelenk(K.g, s * .22, .55, 0); quader(.36, .06, .32, "#9EAAC2", s * .18, 0, 0, f); (K.fluegel = K.fluegel || []).push(f); } for (const x of [-.09,.09]) quader(.11, .11, .02, "#F5C518", x, .05, .2, K.kopf, {em:true}); quader(.06, .06, .06, "#E0B040", 0, -.05, .21, K.kopf); }},
  {n:"Frostwiesel", typ:"frost", s:2, hp:17, sch:2.4, tempo:3.0, b:.2, h:.6, farbe:"#E8F4FF", m:{len:.9, br:.26, ho:.24, bein:.18, fell:"#E8F4FF", bf:"#B8D8F0", kopf:.24}, info:"Superschnell – hinterlässt Reifspuren.",
    extra:K => { quader(.1, .1, .4, "#9AD8F0", 0, .38, -.6, K.g, {em:true}); for (const x of [-.07,.07]) quader(.05, .07, .04, "#B8D8F0", x, .15, .04, K.kopf); }},
  {n:"Aschekröte", typ:"feuer", s:1, hp:23, sch:1.8, tempo:1.5, b:.3, h:.6, farbe:"#5A3B32", m:{len:.6, br:.6, ho:.34, bein:.12, fell:"#5A3B32", bf:"#3E2620", kopf:.36, kopfY:-.05}, info:"Wärmt sich gern an Lagerfeuern auf.",
    extra:K => { for (const [x, z] of [[-.18,.1],[.2,-.12],[0,-.2],[.15,.15]]) quader(.08, .03, .08, "#FF8A3D", x, .47, z, K.g, {em:true}); for (const x of [-.12,.12]) quader(.1, .1, .1, "#3E2620", x, .2, .1, K.kopf); }},
  {n:"Schilfreiher", typ:"wasser", s:2, hp:19, sch:2.3, tempo:2.2, b:.2, h:1.5, farbe:"#9FB7C9", m:{len:.5, br:.3, ho:.36, bein:.7, fell:"#9FB7C9", bf:"#E0A030", kopf:.2, kopfY:.42, zwei:true}, info:"Steht stundenlang still am Ufer.",
    extra:K => { quader(.1, .5, .1, "#9FB7C9", 0, 1.15, .2, K.g); quader(.05, .05, .3, "#E0A030", 0, -.02, .32, K.kopf); quader(.24, .06, .3, "#7F97A9", 0, .96, -.3, K.g); }},
  {n:"Pilzschnecke", typ:"blatt", s:1, hp:21, sch:1.6, tempo:1.1, b:.26, h:.8, farbe:"#D9C7A7", m:{len:.7, br:.3, ho:.2, bein:.04, fell:"#D9C7A7", bf:"#D9C7A7", kopf:.22}, info:"Langsam, aber ihr Hut ist erstaunlich stabil.",
    extra:K => { quader(.5, .18, .5, "#8A5A3A", 0, .5, -.08, K.g); quader(.36, .14, .36, "#A06A44", 0, .64, -.08, K.g); for (const [x, z] of [[-.14,.02],[.12,-.18],[.05,.1]]) quader(.07, .03, .07, "#F4E6C8", x, .73, z - .08, K.g); for (const x of [-.06,.06]) quader(.03, .16, .03, "#D9C7A7", x, .18, .05, K.kopf); }},
  {n:"Granitbär", typ:"stein", s:3, hp:34, sch:2.8, tempo:1.6, b:.4, h:1.4, farbe:"#6E6A64", m:{len:1.1, br:.7, ho:.62, bein:.4, fell:"#6E6A64", bf:"#4F4B46", kopf:.44}, info:"Selten. Auf seinem Rücken wachsen Kristalle.",
    extra:K => { for (const [x, z, h] of [[-.15,.1,.3],[.1,-.1,.4],[0,-.35,.26],[.18,.25,.22]]) quader(.12, h, .12, "#9AD8F0", x, 1.02 + h / 2, z, K.g, {em:true}); for (const x of [-.16,.16]) quader(.1, .1, .06, "#4F4B46", x, .26, 0, K.kopf); quader(.18, .12, .06, "#4F4B46", 0, -.08, .48, K.kopf); }},
  {n:"Sturmfalke", typ:"wind", s:2, hp:18, sch:2.6, tempo:3.0, b:.22, h:.9, farbe:"#7A6A5A", flieg:true, m:{len:.5, br:.34, ho:.4, bein:.16, fell:"#7A6A5A", bf:"#E0A030", kopf:.28, zwei:true}, info:"Stößt pfeilschnell aus den Wolken herab.",
    extra:K => { for (const s of [-1,1]){ const f = gelenk(K.g, s * .17, .6, 0); quader(.5, .05, .28, "#5A4A3A", s * .25, 0, -.04, f); (K.fluegel = K.fluegel || []).push(f); } quader(.26, .26, .04, "#F4F1EA", 0, .55, .26, K.g); quader(.06, .06, .1, "#E0A030", 0, -.04, .3, K.kopf); }},
  {n:"Eiszapfling", typ:"frost", s:2, hp:22, sch:2.1, tempo:1.6, b:.24, h:1, farbe:"#9AD8F0", m:{len:.4, br:.42, ho:.5, bein:.22, fell:"#9AD8F0", bf:"#6FB8D8", kopf:.34, kopfY:.06, zwei:true}, info:"Ein lebendiger Eiszapfen mit warmem Herz.",
    extra:K => { quader(.12, .3, .12, "#E8F4FF", 0, .32, 0, K.kopf, {em:true}); quader(.14, .14, .03, "#E8F4FF", 0, .48, .22, K.g, {em:true}); }},
  {n:"Glimmwurm", typ:"feuer", s:2, hp:18, sch:2.4, tempo:1.8, b:.18, h:.5, farbe:"#C85A2C", m:{len:1.1, br:.24, ho:.22, bein:.04, fell:"#C85A2C", bf:"#C85A2C", kopf:.26, kopfY:-.04}, info:"Leuchtet nachts wie eine Laterne.",
    extra:K => { for (const z of [-.15,-.4]) quader(.26, .04, .06, "#8A3A1A", 0, .2, z, K.g); quader(.14, .14, .14, "#FFD166", 0, .14, -.6, K.g, {em:true}); }},
  {n:"Seerosenfrosch", typ:"blatt", s:1, hp:20, sch:1.9, tempo:2.0, b:.24, h:.7, farbe:"#4FA35A", m:{len:.5, br:.46, ho:.3, bein:.12, fell:"#4FA35A", bf:"#3A7A44", kopf:.32, kopfY:-.02}, info:"Trägt ein Seerosenblatt als Sonnenhut.",
    extra:K => { quader(.46, .03, .46, "#2E9E44", 0, .2, .12, K.kopf); quader(.1, .06, .1, "#F7C8E0", 0, .24, .12, K.kopf); for (const x of [-.1,.1]) quader(.09, .09, .09, "#3A7A44", x, .16, .14, K.kopf); }},
  {n:"Wolkenlamm", typ:"wind", s:3, hp:28, sch:2.0, tempo:2.0, b:.3, h:1, farbe:"#F4F6FA", flieg:true, m:{len:.7, br:.6, ho:.5, bein:.18, fell:"#F4F6FA", bf:"#B8C2D6", kopf:.28, kf:"#B8C2D6"}, info:"Selten. Schwebt wie eine kleine Wolke über dem Boden.",
    extra:K => { for (const [x, y, z] of [[-.25,.7,.1],[.25,.68,-.15],[0,.78,-.25],[.1,.72,.25]]) quader(.28, .22, .28, "#FFFFFF", x, y, z, K.g); }},
  {n:"Kristallhirsch", typ:"frost", s:3, hp:32, sch:2.9, tempo:2.6, b:.32, h:1.7, farbe:"#B8D8F0", m:{len:1.1, br:.45, ho:.55, bein:.7, fell:"#B8D8F0", bf:"#8AB0D0", kopf:.3, kopfY:.3}, info:"Sehr selten. Sein Geweih funkelt wie Raureif.",
    extra:K => { for (const s of [-1,1]){ const a = quader(.05, .4, .05, "#E8F4FF", s * .1, .36, 0, K.kopf, {em:true}); a.rotation.z = -s * .4; quader(.04, .18, .04, "#E8F4FF", s * .2, .48, .04, K.kopf, {em:true}).rotation.z = -s * 1.1; } quader(.26, .5, .3, "#B8D8F0", 0, 1.25, .45, K.g).rotation.x = .35; }}
];
const STARTER = [0, 1, 2], FANG_MAX_DABEI = 6, FANG_KEY = "gh-bk-fang", FANG_ALT = "bk-fang-v1"; // „gh-“ = wird mit dem Spielkonto abgeglichen
var FANG = {an:false, starter:null, kugeln:150, team:[], gesehen:[], gefangen:[]};
try { const roh = localStorage.getItem(FANG_KEY), alt = !roh && localStorage.getItem(FANG_ALT), d = JSON.parse(roh || alt || "null"); if (d && Array.isArray(d.team)) FANG = Object.assign(FANG, d, {an:false}); if (alt){ localStorage.setItem(FANG_KEY, alt); localStorage.removeItem(FANG_ALT); } } catch(e){}
function fangSpeichern(){ try { localStorage.setItem(FANG_KEY, JSON.stringify({starter:FANG.starter, kugeln:FANG.kugeln, team:FANG.team.map(e => ({a:e.a, lvl:e.lvl, xp:e.xp, id:e.id, dabei:e.dabei})), gesehen:FANG.gesehen, gefangen:FANG.gefangen})); } catch(e){} }
const fangWuerfe = []; let fangSpawnT = 3, fangSayT = 0;
function typFaktor(a, b){ if ((VORTEIL[a.typ] || []).includes(b.typ)) return 1.5; if ((VORTEIL[b.typ] || []).includes(a.typ)) return .7; return 1; }
function monsterModell(d){ const md = MONSTER[d.a], o = md.m, g = new T.Group(), K = {g, beine:[]};
  K.rumpf = quader(o.br, o.ho, o.len, o.fell, 0, o.bein + o.ho / 2, 0, g); K.rumpf.material = K.rumpf.material.clone();
  const pos = o.zwei ? [[-.09, 0], [.09, 0]] : [[-o.br * .32, o.len * .34], [o.br * .32, o.len * .34], [-o.br * .32, -o.len * .34], [o.br * .32, -o.len * .34]], bd = o.zwei ? .06 : Math.min(.18, o.br * .3);
  if (o.bein > .05) pos.forEach(([x, z]) => { const l = gelenk(g, x, o.bein, z); quader(bd, o.bein, bd, o.bf, 0, -o.bein / 2, 0, l); K.beine.push(l); });
  const k = o.kopf; K.kopf = gelenk(g, 0, o.bein + o.ho * .75 + (o.kopfY || 0), o.len / 2);
  quader(k, k, k * 1.05, o.kf || o.fell, 0, 0, k * .4, K.kopf); for (const x of [-k * .27, k * .27]){ quader(.07, .08, .02, "#FFFFFF", x, k * .14, k * .93, K.kopf); quader(.04, .05, .02, "#111111", x, k * .14, k * .95, K.kopf); }
  if (md.extra) md.extra(K); return K; }
function monAnim(w, geht, dt){ const K = w.K; w.phase += dt * w.tempo * 4 * geht; const sw = Math.sin(w.phase) * .55 * geht, n = K.beine.length;
  K.beine.forEach((b, i) => b.rotation.x = (n === 2 ? (i ? -1 : 1) : (i === 0 || i === 3 ? 1 : -1)) * sw);
  w.schlag = Math.max(0, w.schlag - dt); K.kopf.rotation.x = w.schlag > 0 ? -.5 * (w.schlag / .25) : 0;
  if (K.fluegel) K.fluegel.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * Math.sin(performance.now() / (geht ? 90 : 220)) * .5);
  w.blitz = Math.max(0, w.blitz - dt); const m = K.rumpf.material; m.emissive.set(w.blitz > 0 ? "#FF2020" : "#000000"); m.emissiveIntensity = w.blitz > 0 ? .7 : 0;
  K.g.position.set(w.x, w.y + (w.flieg ? .35 + Math.sin(performance.now() / 400 + w.phase) * .08 : 0), w.z); K.g.rotation.y = w.gier; }
function monWerte(w){ const md = MONSTER[w.mArt], l = w.lvl; w.hpMax = Math.round(md.hp * (1 + (l - 1) * .12)); w.sch = md.sch * (1 + (l - 1) * .08); }
function monSchild(w){ if (w.schildM){ w.K.g.remove(w.schildM); w.schildM.material.map.dispose(); w.schildM.material.dispose(); }
  const c = document.createElement("canvas"); c.width = 384; c.height = 64; const x = c.getContext("2d"), text = TYPEN[w.typ].i + " " + w.name + " · Lv " + w.lvl; let f = 30; do { x.font = "bold " + f + "px system-ui"; f -= 2; } while (x.measureText(text).width > 350 && f > 14);
  const bw = Math.min(380, x.measureText(text).width + 26); x.fillStyle = w.team === "W" ? "rgba(11,31,69,.78)" : "rgba(27,122,72,.88)"; x.beginPath(); x.roundRect((384 - bw) / 2, 10, bw, 44, 22); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 192, 33);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({map:t, depthTest:false, transparent:true})); s.renderOrder = 5; s.position.y = w.h + .7; s.scale.set(2.1, .35, 1); w.K.g.add(s); w.schildM = s; }
function monsterNeu(a, lvl, x, z, wild, eintrag){ const md = MONSTER[a], y = obenFrei(x, z); const w = wesenNeu("monster", x, y, z, {a, wild, farbe:md.farbe}); w.mon = true; w.mArt = a; w.lvl = lvl; w.typ = md.typ; w.name = md.n; w.flieg = !!md.flieg;
  w.tempo = md.tempo; w.b = md.b; w.h = md.h; w.farbe = md.farbe; w.rw = 1.1 + md.b; w.cdMax = 1.1; w.warten = Math.random() * 2; monWerte(w); w.hp = eintrag && eintrag.hp ? Math.min(eintrag.hp, w.hpMax) : w.hpMax;
  w.bar.position.y = md.h + .35; monSchild(w); if (eintrag){ w.eintrag = eintrag; w.begleiter = true; } w.gier = Math.random() * 6.28; return w; }
function xpGeben(e, n){ if (!e || e.lvl >= 50) return; e.xp = (e.xp || 0) + n; let auf = false; while (e.lvl < 50 && e.xp >= e.lvl * 20){ e.xp -= e.lvl * 20; e.lvl++; auf = true; }
  if (auf){ const w = wesen.find(o => !o.tot && o.eintrag === e); if (w){ const f = w.hp / w.hpMax; w.lvl = e.lvl; monWerte(w); w.hp = Math.max(1, w.hpMax * f); monSchild(w); funke(new T.Vector3(w.x, w.y + w.h, w.z), "#F5C518", 10, {kraft:4, em:true}); }
    ton("sieg"); say("⭐ " + MONSTER[e.a].n + " ist jetzt Level " + e.lvl + "!"); }
  fangSpeichern(); fangPanel(); }
function monsterAus(z, von){ wesenWeg(z); hau([z.x - .5, z.y + .2, z.z - .5], z.farbe); funke(new T.Vector3(z.x, z.y + .5, z.z), "#FFFFFF", 6, {kraft:3, em:true});
  if (z.team === "W"){ const xp = 8 + z.lvl * 3; if (von && von.mon && von.eintrag) xpGeben(von.eintrag, xp); else wesen.filter(o => !o.tot && o.eintrag).forEach(o => xpGeben(o.eintrag, Math.ceil(xp / 2)));
    FANG.kugeln++; fangSpeichern(); ton("punkt"); say("💫 Das wilde " + z.name + " (Lv " + z.lvl + ") ist erschöpft davongelaufen. +" + xp + " Erfahrung, +1 Fangkugel."); }
  else if (z.eintrag){ z.eintrag.weg = Date.now() + 15000; z.eintrag.hp = 0; ton("fehler"); say("😵 " + z.name + " ist erschöpft und ruht sich 15 Sekunden in seiner Fangkugel aus."); }
  hud(); }
function fangKugelModell(){ const g = new T.Group(); const k = new T.Mesh(geom("fk", () => new T.SphereGeometry(.17, 14, 10)), mat("#2BB673", {})); g.add(k);
  const r = new T.Mesh(geom("fr", () => new T.TorusGeometry(.18, .03, 6, 18)), mat("#E8C547", {em:true})); r.rotation.x = PI / 2; g.add(r);
  quader(.07, .07, .07, "#FFFFFF", 0, .19, 0, g, {em:true}); return g; }
function fangZiel(maxD){ const blick = new T.Vector3(); cam.getWorldDirection(blick); const auge = cam.position; let best = null, bw = .9;
  for (const o of wesen){ if (o.tot || o.team !== "W" || o.imBall) continue; const to = new T.Vector3(o.x - auge.x, o.y + o.h * .5 - auge.y, o.z - auge.z), d = to.length(); if (d > maxD) continue; const dot = to.normalize().dot(blick) + (d < 4 ? .05 : 0); if (dot > bw){ bw = dot; best = o; } }
  return best; }
function fangWerfen(){ if (!FANG.an) return say("🐾 Starte zuerst den Fang-Modus (Reiter „🐾 Fang-Modus“)."); if (!laufen) return say("🐾 Fangkugeln wirfst du beim 🚶 Laufen.");
  if (spielerTot) return; if (FANG.kugeln <= 0) return say("Keine Fangkugeln mehr – besiege wilde Wesen, dann bekommst du neue.");
  if (fangWuerfe.length) return; const z = fangZiel(16); if (!z) return say("🎯 Ziel mit dem Fadenkreuz auf ein wildes Wesen (höchstens 16 Felder weit) und wirf dann.");
  FANG.kugeln--; fangSpeichern(); const m = fangKugelModell(), blick = new T.Vector3(); cam.getWorldDirection(blick); const a = cam.position.clone().addScaledVector(blick, .6); a.y -= .25; m.position.copy(a); scene.add(m);
  const d = Math.hypot(z.x - a.x, z.z - a.z); fangWuerfe.push({m, a, z, t:0, dauer:.45 + d * .03, hoch:.8 + d * .08, phase:"flug"}); ton("sprung"); hud(); }
function fangWurfSchritt(dt){ for (let i = fangWuerfe.length - 1; i >= 0; i--){ const f = fangWuerfe[i], z = f.z; f.t += dt;
  if (f.phase === "flug"){ if (z.tot){ scene.remove(f.m); fangWuerfe.splice(i, 1); say("Die Fangkugel ist ins Leere geflogen."); continue; }
    const p = Math.min(1, f.t / f.dauer), ziel = new T.Vector3(z.x, z.y + z.h * .5, z.z); f.m.position.lerpVectors(f.a, ziel, p); f.m.position.y += Math.sin(p * PI) * f.hoch; f.m.rotation.x += dt * 12;
    if (p >= 1){ f.phase = "wackeln"; f.t = 0; z.imBall = true; z.kampf = false; wesenGruppe.remove(z.K.g); f.m.position.set(z.x, z.y + .18, z.z); f.m.rotation.set(0, 0, 0); funke(f.m.position.clone(), "#E8C547", 8, {kraft:3, em:true}); ton("setzen");
      const selten = MONSTER[z.mArt].s; f.chance = Math.max(.08, Math.min(.95, .3 + .65 * (1 - z.hp / z.hpMax) - (selten - 1) * .12 - Math.max(0, z.lvl - 10) * .006)); f.ok = Math.random() < f.chance; } continue; }
  if (f.phase === "wackeln"){ f.m.rotation.z = Math.sin(f.t * 10) * .45 * (f.t < 1.9 ? 1 : 0);
    if (f.t > (f.ok ? 2.1 : 1.3)){ scene.remove(f.m); fangWuerfe.splice(i, 1);
      if (f.ok){ wesenWeg(z); aufraeumen(); const neu = !FANG.gefangen.includes(z.mArt); if (neu) FANG.gefangen.push(z.mArt); const dabei = FANG.team.filter(e => e.dabei).length < FANG_MAX_DABEI;
        FANG.team.push({a:z.mArt, lvl:z.lvl, xp:0, id:Date.now() + "" + Math.floor(Math.random() * 1e4), dabei}); fangSpeichern(); funke(new T.Vector3(z.x, z.y + .4, z.z), "#F5C518", 14, {kraft:5, em:true}); ton("sieg");
        say("🎉 Gefangen! " + z.name + " (Lv " + z.lvl + ", " + TYPEN[z.typ].i + " " + TYPEN[z.typ].n + ")" + (neu ? " – neu im 📖 Fangbuch!" : "") + (dabei ? " Es läuft jetzt in deinem Team mit." : " Dein Team ist voll (6) – es wartet in der Box.")); }
      else { z.imBall = false; z.kampf = true; wesenGruppe.add(z.K.g); funke(new T.Vector3(z.x, z.y + .4, z.z), "#FFFFFF", 6, {kraft:4}); ton("fehler"); say("💨 " + z.name + " hat sich befreit! Schwäche es erst im Kampf, dann klappt das Fangen leichter."); }
      fangPanel(); hud(); } } } }
function fangKampf(){ if (!FANG.an || !laufen) return say("⚔️ Kämpfe startest du beim 🚶 Laufen im Fang-Modus."); const z = fangZiel(25);
  if (!z) return say("🎯 Ziel mit dem Fadenkreuz auf ein wildes Wesen, dann „⚔️ Kämpfen“ (Taste K)."); if (!wesen.some(o => !o.tot && o.eintrag)) return say("Dein Team ruht sich gerade aus – warte kurz oder drück „💚 Team heilen“.");
  z.kampf = true; ton("zug"); say("⚔️ Kampf gegen das wilde " + z.name + " (Lv " + z.lvl + ", " + TYPEN[z.typ].i + " " + TYPEN[z.typ].n + ")! Ist es schwach, wirf eine Fangkugel (F)."); }
function fangHeilen(){ if (wesen.some(o => !o.tot && o.team === "W" && o.kampf)) return say("💚 Mitten im Kampf geht das nicht – erst den Kampf beenden.");
  FANG.team.forEach(e => { e.hp = 0; e.weg = 0; }); wesen.filter(o => !o.tot && o.eintrag).forEach(o => { o.hp = o.hpMax; funke(new T.Vector3(o.x, o.y + .8, o.z), "#4CAF50", 6, {kraft:2, em:true}); }); ton("punkt"); say("💚 Dein ganzes Team ist wieder fit."); }
function fangSchritt(dt){ fangSayT = Math.max(0, fangSayT - dt);
  if (fangWuerfe.length) fangWurfSchritt(dt);
  if (!FANG.an || !laufen || spielerTot) return; const jetzt = Date.now(), h = GROESSE / 2 - 1;
  const dabei = FANG.team.filter(e => e.dabei).slice(0, FANG_MAX_DABEI);
  wesen.forEach(o => { if (!o.tot && o.eintrag){ if (!dabei.includes(o.eintrag)) wesenWeg(o); else o.eintrag.hp = o.hp; } });
  dabei.forEach((e, i) => { if (e.weg && e.weg > jetzt) return; if (e.weg){ e.weg = 0; e.hp = 0; } if (wesen.some(o => !o.tot && o.eintrag === e)) return;
    const a = i / dabei.length * PI * 2, x = Math.max(-h, Math.min(h, SP.x + Math.sin(a) * 2)), z = Math.max(-h, Math.min(h, SP.z + Math.cos(a) * 2)); const w = monsterNeu(e.a, e.lvl, x, z, false, e); w.formation = a; w.formR = 1.8 + (i % 2) * .7; });
  wesen.forEach(o => { if (!o.tot && o.team === "W" && !o.kampf && !o.imBall && Math.hypot(o.x - SP.x, o.z - SP.z) > 42) wesenWeg(o); }); aufraeumen();
  fangSpawnT -= dt; const wilde = wesen.filter(o => !o.tot && o.team === "W").length;
  if (fangSpawnT <= 0){ fangSpawnT = 4 + Math.random() * 5; if (wilde < (GROESSE >= 128 ? 6 : 4)){ for (let v = 0; v < 12; v++){ const a = Math.random() * PI * 2, r = 9 + Math.random() * 10, x = Math.max(-h, Math.min(h, SP.x + Math.sin(a) * r)), z = Math.max(-h, Math.min(h, SP.z + Math.cos(a) * r));
    if (Math.hypot(x - SP.x, z - SP.z) < 6) continue; const y = obenFrei(x, z); if (y >= HOEHE - 2) continue;
    const pool = []; MONSTER.forEach((m, i) => { for (let k = 0; k < 4 - m.s; k++) pool.push(i); }); const art = pool[Math.floor(Math.random() * pool.length)];
    const basis = Math.max(1, ...FANG.team.map(e => e.lvl)), lvl = Math.max(1, Math.min(50, basis - 3 + Math.floor(Math.random() * 5)));
    monsterNeu(art, lvl, x, z, true); if (!FANG.gesehen.includes(art)){ FANG.gesehen.push(art); fangSpeichern(); fangPanel(); } break; } } } }
function fangPanel(){ const el = document.getElementById("fangInfo"); if (!el) return; const btn = document.getElementById("fangAn"); if (btn) btn.textContent = FANG.an ? "⏹️ Fang-Modus beenden" : "🐾 Fang-Modus starten";
  if (!FANG.starter && FANG.starter !== 0){ el.innerHTML = "<p class=\"bk-panel-tipp\">Noch kein Partner – beim Start suchst du dir eins von drei Start-Wesen aus und bekommst 150 Fangkugeln.</p>"; return; }
  const zeile = e => { const md = MONSTER[e.a]; return "<button type=\"button\" class=\"bk-fang-chip" + (e.dabei ? " an" : "") + "\" data-fid=\"" + e.id + "\" title=\"" + esc(md.info) + "\">" + TYPEN[md.typ].i + " " + esc(md.n) + " <small>Lv " + e.lvl + (e.weg && e.weg > Date.now() ? " · ruht" : "") + "</small></button>"; };
  el.innerHTML = "<p class=\"bk-fang-zahlen\">🟢 <b>" + FANG.kugeln + "</b> Fangkugeln · 📖 Fangbuch <b>" + FANG.gefangen.length + "/" + MONSTER.length + "</b> gefangen, " + FANG.gesehen.length + " gesehen</p>"
    + "<p class=\"bk-fang-zahlen\">Im Team (tippen = in die Box / ins Team, höchstens 6):</p><div class=\"bk-fang-liste\">" + FANG.team.map(zeile).join("") + "</div>"
    + "<details class=\"bk-fang-buch\"><summary>📖 Fangbuch ansehen</summary><div class=\"bk-fang-liste\">" + MONSTER.map((m, i) => "<span class=\"bk-fang-eintrag" + (FANG.gefangen.includes(i) ? " ja" : "") + "\">" + (FANG.gesehen.includes(i) || FANG.gefangen.includes(i) ? TYPEN[m.typ].i + " " + esc(m.n) + (FANG.gefangen.includes(i) ? " ✔" : "") : "❔ ???") + "</span>").join("") + "</div><p class=\"bk-panel-tipp\">Typen: 🔥 schlägt 🍃 ❄️ · 💧 schlägt 🔥 🪨 · 🍃 schlägt 💧 🪨 · 🪨 schlägt 🌪️ 🔥 · 🌪️ schlägt 🍃 · ❄️ schlägt 🌪️ 🍃</p></details>";
  el.querySelectorAll("[data-fid]").forEach(b => b.onclick = () => { const e = FANG.team.find(x => x.id === b.dataset.fid); if (!e) return; if (e.dabei){ if (FANG.team.filter(x => x.dabei).length <= 1) return say("Mindestens ein Wesen muss im Team bleiben."); e.dabei = false; }
    else { if (FANG.team.filter(x => x.dabei).length >= FANG_MAX_DABEI) return say("Dein Team ist voll (6). Schick erst eins in die Box."); e.dabei = true; } fangSpeichern(); fangPanel(); }); }
function fangKnoepfe(){ const an = FANG.an && laufen && !spielerTot; document.querySelectorAll(".bk-fangknopf").forEach(b => b.style.display = an ? "" : "none"); }
function starterWahl(){ const o = document.createElement("div"); o.className = "bk-fang-wahl";
  o.innerHTML = "<div class=\"bk-fang-box\"><h3>Wähle deinen Partner</h3><p>Es begleitet dich, kämpft gegen wilde Wesen und Zombies und wird mit jedem Kampf stärker. Dazu bekommst du 150 Fangkugeln.</p><div class=\"bk-fang-karten\">"
    + STARTER.map(i => { const m = MONSTER[i]; return "<button type=\"button\" data-st=\"" + i + "\"><span class=\"bk-fang-gross\">" + TYPEN[m.typ].i + "</span><b>" + esc(m.n) + "</b><small>" + TYPEN[m.typ].n + "</small><small>" + esc(m.info) + "</small></button>"; }).join("")
    + "</div><button type=\"button\" class=\"gbtn alt\" data-st=\"x\">Abbrechen</button></div>";
  document.body.append(o); o.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { o.remove(); if (b.dataset.st === "x") return; const i = +b.dataset.st;
    FANG.starter = i; FANG.kugeln = 150; FANG.team = [{a:i, lvl:5, xp:0, id:"s" + Date.now(), dabei:true}]; if (!FANG.gefangen.includes(i)) FANG.gefangen.push(i); if (!FANG.gesehen.includes(i)) FANG.gesehen.push(i); fangSpeichern(); ton("sieg"); fangStarten(); }); }
function fangStarten(){ if (!FANG.starter && FANG.starter !== 0) return starterWahl(); FANG.an = true; fangSpawnT = 2; fangPanel(); hud();
  say("🐾 Fang-Modus an! Beim 🚶 Laufen tauchen wilde Wesen auf. Fadenkreuz drauf: K = kämpfen lassen, F = Fangkugel werfen. Je schwächer das Wesen, desto leichter fängst du es."); if (!laufen) laufenAn(true); else simStart(); }
function fangStoppen(){ FANG.an = false; wesen.filter(o => o.mon).forEach(wesenWeg); aufraeumen(); fangWuerfe.forEach(f => scene.remove(f.m)); fangWuerfe.length = 0; fangSpeichern(); fangPanel(); hud(); zeichne(); say("🐾 Fang-Modus beendet. Dein Team und deine Fangkugeln bleiben gespeichert."); }
$("#fangAn").onclick = () => FANG.an ? fangStoppen() : fangStarten();
$("#fangWurf").onclick = () => fangWerfen(); $("#fangKampf").onclick = () => fangKampf(); $("#fangHeilen").onclick = () => fangHeilen();
document.querySelectorAll(".bk-fangknopf").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (b.dataset.fk === "wurf") fangWerfen(); else fangKampf(); }));
document.addEventListener("keydown", e => { if (!laufen || !FANG.an || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (k === "f") fangWerfen(); else if (k === "k") fangKampf(); });
(() => { const st = document.createElement("style"); st.textContent = ".bk-fang-zahlen{margin:6px 0;font-size:.92rem}.bk-fang-liste{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}"
  + ".bk-fang-chip{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:5px 10px;font:inherit;font-size:.88rem;cursor:pointer;opacity:.6}.bk-fang-chip.an{opacity:1;border-color:#2BB673;background:#ecfdf3}"
  + ".bk-fang-eintrag{border:1px dashed #cbd5e1;border-radius:8px;padding:4px 8px;font-size:.85rem;color:#64748b}.bk-fang-eintrag.ja{border-style:solid;border-color:#2BB673;color:#0f172a}.bk-fang-buch{margin:6px 0}"
  + ".bk-fang-wahl{position:fixed;inset:0;background:rgba(11,31,69,.6);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}.bk-fang-box{background:#fff;border-radius:16px;padding:18px;max-width:640px;width:100%;text-align:center}"
  + ".bk-fang-box h3{margin:0 0 6px}.bk-fang-box p{margin:0 0 12px;color:#334155}.bk-fang-karten{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}"
  + ".bk-fang-karten button{display:flex;flex-direction:column;gap:4px;align-items:center;border:2px solid #e2e8f0;border-radius:14px;background:#f8fafc;padding:12px;font:inherit;cursor:pointer}.bk-fang-karten button:hover{border-color:#2BB673}.bk-fang-gross{font-size:2.2rem}"
  + ".bk-fangknopf{display:none;position:absolute;right:18px;width:62px;height:62px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(11,31,69,.45);color:#fff;font-size:1.6rem;touch-action:none;z-index:3}"
  + ".bk-fangknopf[data-fk=wurf]{bottom:110px}.bk-fangknopf[data-fk=kampf]{bottom:184px}@media (pointer:fine){.bk-fangknopf{right:14px;width:52px;height:52px;font-size:1.3rem}.bk-fangknopf[data-fk=wurf]{bottom:14px}.bk-fangknopf[data-fk=kampf]{bottom:74px}}";
  document.head.append(st); })();
fangPanel();

(() => { const k = document.getElementById("massKnopf"), box = document.getElementById("massBox"); if (!k || !box) return;
  k.onclick = () => { box.hidden = !box.hidden; };
  box.querySelectorAll("[data-mass]").forEach(b => b.onclick = () => { const [bb, hh, tt] = b.dataset.mass.split(",").map(Number); massStellen({b:bb, h:hh, t:tt}); if (modus !== "bauen" && modus !== "abbauen") setModus("bauen");
    say(bb * hh * tt > 1 ? "📐 " + b.textContent.trim() + ": jeder Klick setzt bzw. baut " + Math.min(MASS_GESAMT, bb * hh * tt) + " Steine. Breite geht nach rechts, Tiefe von dir weg, Höhe nach oben (beim Abbauen nach unten). Der Rahmen zeigt vorher, was passiert." : "📐 Wieder einzeln: ein Stein pro Klick."); });
  box.querySelectorAll("[data-massplus]").forEach(b => b.onclick = () => { const [a, d] = b.dataset.massplus.split(","); massStellen(Object.assign({}, bauMass, {[a]:bauMass[a] + +d})); });
  massZeigen(); })();
(() => { const st = document.createElement("style"); st.textContent = ".bk-massbox{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px;margin:6px 0}.bk-massvor{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.bk-massvor .gbtn{padding:6px 10px;font-size:.88rem}"
  + ".bk-massstell{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:.92rem}.bk-massstell span{display:inline-flex;align-items:center;gap:6px}.bk-massstell button{width:34px;height:34px;border-radius:50%;border:1px solid #cbd5e1;background:#f8fafc;font:inherit;font-size:1.1rem;cursor:pointer}.bk-massstell b{min-width:22px;text-align:center}.bk-massstell small{color:#64748b}";
  document.head.append(st); })();

/* ---------- Lesepause: alle 15 Minuten Spielzeit kommt eine Lese- und Rechtschreibaufgabe (2 Fragen) ---------- */
const LESE_ZIEL = 900, LESE_KEY = "gh-bk-lesen"; // 900 Sekunden = alle 15 Minuten Spielzeit
const LESETEXTE = [
  {t:"Die Welt aus Steinen", x:"Im Baukasten ist alles aus Steinen gebaut. Es gibt Steine aus Holz, aus Glas, aus Sand und aus roten Ziegeln. Jeder Stein ist ein kleiner Würfel. Man kann so viele Steine setzen, wie man möchte, denn sie gehen nie aus. Mit dem Knopf mit dem Lineal kann man sogar viele Steine auf einmal bauen, zum Beispiel eine ganze Mauer.",
    q:[["Welche Form hat jeder Stein?", ["Würfel"]], ["Aus welchem Stoff ist ein durchsichtiger Stein?", ["Glas"]], ["Was kann man mit dem Lineal-Knopf auf einmal bauen? Schreibe das Wort aus dem Text.", ["Mauer", "Steine"]]]},
  {t:"Mila und Jonas", x:"Mila ist neun Jahre alt und baut am liebsten Gärten mit Blumen. Ihr kleiner Bruder heißt Jonas. Er ist sieben Jahre alt. Jonas baut am liebsten hohe Türme. Damit er nach oben klettern kann, baut er immer eine Leiter dazu. Die beiden wohnen bei ihrer Oma Hilde in einem Haus aus roten Ziegeln.",
    q:[["Wie heißt der Bruder von Mila?", ["Jonas"]], ["Was baut Jonas immer zu seinen Türmen dazu?", ["Leiter", "eine Leiter"]], ["Wie heißt die Oma der Kinder?", ["Hilde", "Oma Hilde"]]]},
  {t:"Die zwei Bogen", x:"Im alten Turm lagen zwei Zauberbogen. Der Sonnenbogen ist golden und leuchtet warm. Seine Pfeile verwandeln Zombies wieder in Menschen. Der Schattenbogen ist lila und schwarz. Seine Pfeile verwandeln Tiere in Zombies. Darum hatte man beide Bogen hinter einer dicken Tür eingeschlossen.",
    q:[["Welche Farbe hat der Sonnenbogen?", ["golden", "gold"]], ["Wie heißt der lila und schwarze Bogen?", ["Schattenbogen", "der Schattenbogen"]], ["Wo lagen die beiden Bogen?", ["Turm", "im Turm", "im alten Turm"]]]},
  {t:"Der Nebelmeister", x:"Der Nebelmeister wohnt ganz allein im Nebelwald. Er trägt einen langen grauen Mantel und hat einen grauen Bart. Weil er so einsam war, nahm er den Schattenbogen aus dem Turm. Er dachte, mit Zombies wäre er nicht mehr allein. Doch Zombies können nicht lachen und nicht trösten.",
    q:[["Wo wohnt der Nebelmeister?", ["Nebelwald", "im Nebelwald"]], ["Welche Farbe hat sein Mantel?", ["grau"]], ["Wie hat sich der Nebelmeister gefühlt? Schreibe das Wort aus dem Text.", ["einsam", "allein"]]]},
  {t:"Der Zombie-Startpunkt", x:"Ein Zombie-Startpunkt ist ein großer Kreis auf dem Boden. In der Mitte ist er dunkel, und am Rand leuchten acht grüne Steine. Wenn man im Spiel einen Startpunkt baut, kommen die Zombies genau dort heraus. Man findet ihn bei den Bauteilen unter Verteidigung.",
    q:[["Welche Form hat der Startpunkt?", ["Kreis", "ein Kreis"]], ["Wie viele Steine leuchten am Rand? Schreibe die Zahl als Wort.", ["acht"]], ["In welcher Farbe leuchten die Steine?", ["grün"]]]},
  {t:"Die Portale", x:"Im Baukasten gibt es zehn Portale. Jedes Portal hat ein Schild mit einer Nummer von eins bis zehn. Wenn du durch ein Portal läufst, kommst du bei einem anderen Portal mit der gleichen Nummer wieder heraus. Zombies können nicht durch Portale gehen. Für sie ist ein Portal wie eine feste Wand.",
    q:[["Wie viele Portale gibt es? Schreibe die Zahl als Wort.", ["zehn"]], ["Wer kann nicht durch ein Portal gehen?", ["Zombies", "die Zombies"]], ["Wie ist ein Portal für die Zombies? Wie eine feste ...", ["Wand"]]]},
  {t:"Der Glutluchs", x:"Der Glutluchs ist ein Feuer-Wesen. Sein Fell ist orange, und sein Schweif glüht am Ende wie Kohle. Er ist flink und mutig. Gegen Blatt-Wesen ist er besonders stark, denn Feuer verbrennt Blätter. Gegen Wasser-Wesen ist er schwach, denn Wasser löscht Feuer.",
    q:[["Welche Farbe hat das Fell des Glutluchses?", ["orange"]], ["Womit vergleicht man seinen glühenden Schweif?", ["Kohle", "mit Kohle"]], ["Was löscht Feuer?", ["Wasser"]]]},
  {t:"Der Bachbiber", x:"Der Bachbiber ist ein Wasser-Wesen mit blauem Fell. Er hat einen flachen Schwanz, der aussieht wie ein Paddel. Vorne hat er zwei große weiße Zähne. Der Bachbiber ist gemütlich, aber sehr zäh. Gegen Stein-Wesen ist er stark, denn Wasser macht sogar Felsen mit der Zeit rund.",
    q:[["Welche Farbe hat das Fell des Bachbibers?", ["blau"]], ["Wie sieht sein Schwanz aus? Wie ein ...", ["Paddel"]], ["Gegen welche Wesen ist er stark? Schreibe das Wort aus dem Text.", ["Stein-Wesen", "Steinwesen", "Stein"]]]},
  {t:"Der Moosbock", x:"Der Moosbock ist ein Blatt-Wesen. Auf seinem Rücken wächst eine grüne Mähne aus weichem Moos. Auf dem Kopf trägt er zwei kleine Hörner, die wie Wurzeln aussehen. Der Moosbock ist ruhig und weise. Er spricht mit einer tiefen Stimme.",
    q:[["Woraus ist die Mähne des Moosbocks?", ["Moos", "aus Moos"]], ["Wie sehen seine Hörner aus? Wie ...", ["Wurzeln"]], ["Wie ist seine Stimme?", ["tief"]]]},
  {t:"Fangkugeln", x:"Fangkugeln sind grün und haben einen goldenen Ring in der Mitte. Zu Beginn bekommt man hundertfünfzig Stück. Bevor man ein wildes Wesen fängt, sollte man erst mit ihm kämpfen. Je müder das Wesen ist, desto leichter bleibt es in der Kugel. Die Kugel wackelt dreimal, dann ist das Wesen gefangen.",
    q:[["Welche Farbe hat der Ring an der Fangkugel?", ["golden", "gold"]], ["Was soll man tun, bevor man ein Wesen fängt?", ["kämpfen"]], ["Wie oft wackelt die Kugel? Schreibe das Wort aus dem Text.", ["dreimal"]]]},
  {t:"Das Fangbuch", x:"Im Fangbuch stehen alle Wesen, die es im Baukasten gibt. Es sind sechzehn verschiedene. Wenn man ein Wesen fängt, bekommt es im Fangbuch ein Häkchen. Wesen, die man noch nicht gesehen hat, zeigen nur ein Fragezeichen. Manche Wesen sind sehr selten, zum Beispiel der Kristallhirsch.",
    q:[["Wie viele verschiedene Wesen gibt es? Schreibe die Zahl als Wort.", ["sechzehn"]], ["Was zeigt ein Wesen, das man noch nicht gesehen hat?", ["Fragezeichen", "ein Fragezeichen"]], ["Welches sehr seltene Wesen wird genannt?", ["Kristallhirsch", "der Kristallhirsch"]]]},
  {t:"Der Kieselkäfer", x:"Der Kieselkäfer ist rund und grau. Sein Rücken ist mit glatten Steinen bedeckt wie ein Panzer. Wenn er Angst hat, rollt er sich zu einer harten Kugel zusammen. Feuer kann ihm kaum etwas anhaben. Aber mit Wasser kann man ihn gut besiegen.",
    q:[["Welche Farbe hat der Kieselkäfer?", ["grau"]], ["Was macht er, wenn er Angst hat? Er rollt sich zu einer ...", ["Kugel"]], ["Womit kann man ihn gut besiegen?", ["Wasser", "mit Wasser"]]]},
  {t:"Der Nebelkauz", x:"Der Nebelkauz ist eine Eule mit silbergrauen Federn und großen gelben Augen. Er ist ein Wind-Wesen. Er fliegt ganz lautlos durch den Nebel und verirrt sich nie. In der Geschichte zeigt er Mila und Jonas den Weg durch den dunklen Nebelwald.",
    q:[["Welches Tier ist der Nebelkauz?", ["Eule", "eine Eule"]], ["Welche Farbe haben seine Augen?", ["gelb"]], ["Wie fliegt er durch den Nebel?", ["lautlos"]]]},
  {t:"Der Sonnenbogen im Spiel", x:"Den Sonnenbogen findest du im Spiel in der Gruppe Waffen. Seine Pfeile glühen gelb und ziehen eine Spur aus Funken hinter sich her. Trifft ein Pfeil einen Zombie, funkelt es golden. Dann steht dort wieder ein Mensch. Bis zu acht Gerettete laufen mit dir mit und helfen dir.",
    q:[["In welcher Gruppe findest du den Sonnenbogen?", ["Waffen"]], ["Was zieht der Pfeil hinter sich her? Eine Spur aus ...", ["Funken"]], ["Was wird aus dem Zombie?", ["Mensch", "ein Mensch"]]]},
  {t:"Herr Krümel", x:"Herr Krümel ist der Bäcker im Dorf. Er trägt eine weiße Schürze und eine Bäckermütze. Eines Nachts wurde er in einen Zombie verwandelt. Mila hat ihn mit dem Sonnenbogen gerettet. Danach hat er einen großen Apfelkuchen mit Zimt gebacken.",
    q:[["Welchen Beruf hat Herr Krümel?", ["Bäcker"]], ["Welche Farbe hat seine Schürze?", ["weiß"]], ["Welchen Kuchen hat er gebacken?", ["Apfelkuchen"]]]},
  {t:"Die Mauer", x:"Zombies sind langsam, aber sie geben nie auf. Eine Mauer hält sie eine Weile auf. Doch Vorsicht: Zombies können klettern! Darum ist eine Mauer allein nicht genug. Eine feste Tür, Stacheldraht und Türme mit Armbrust helfen zusätzlich, das Dorf zu schützen.",
    q:[["Was können Zombies, obwohl sie langsam sind?", ["klettern"]], ["Was hält die Zombies eine Weile auf?", ["Mauer", "eine Mauer"]], ["Welche Waffe steht auf den Türmen?", ["Armbrust"]]]},
  {t:"Tag und Nacht", x:"Im Baukasten gibt es Tag und Nacht. Am Abend wird der Himmel erst orange, dann rosa und dann dunkelblau. In der Nacht leuchten nur die Sterne und die Fenster der Häuser. Am Morgen geht die Sonne wieder auf und macht alles hell.",
    q:[["Welche Farbe hat der Himmel zuerst am Abend?", ["orange"]], ["Was leuchtet in der Nacht außer den Fenstern?", ["Sterne", "die Sterne"]], ["Was geht am Morgen auf?", ["Sonne", "die Sonne"]]]},
  {t:"Der Granitbär", x:"Der Granitbär ist riesig und sehr selten. Sein Fell ist grau und hart wie Felsen. Auf seinem Rücken wachsen blaue Kristalle, die leuchten. Er sieht gefährlich aus, aber er beschützt nur seinen Wald. Wer freundlich zu ihm ist, darf weitergehen.",
    q:[["Wie hart ist sein Fell? So hart wie ...", ["Felsen"]], ["Welche Farbe haben die Kristalle?", ["blau"]], ["Was beschützt der Granitbär?", ["Wald", "seinen Wald"]]]},
  {t:"Das Rätsel der Steintafel", x:"Auf einer alten Steintafel stand ein Rätsel: Nimm die Zahl, die nach der Sechs kommt. Gleiche Zahlen bringen dich ans Ziel. Jonas zählte an seinen Fingern bis zur Sechs. Dann rief er laut: Sieben! Die Kinder liefen durch Portal sieben und standen sofort vor dem Turm.",
    q:[["Auf was stand das Rätsel?", ["Steintafel", "auf einer Steintafel", "auf einer alten Steintafel"]], ["Womit zählte Jonas?", ["Finger", "Fingern", "mit seinen Fingern"]], ["Durch welches Portal liefen die Kinder? Schreibe die Zahl als Wort.", ["sieben"]]]},
  {t:"Freunde", x:"Am Ende der Geschichte versteht Mila etwas Wichtiges. Wer einsam ist, braucht keinen Zauberbogen. Er braucht einen Freund. Darum lädt sie den Nebelmeister ins Dorf ein. Er heißt eigentlich Gustav und erzählt wunderbare Geschichten aus dem Nebelwald.",
    q:[["Was braucht jemand, der einsam ist?", ["Freund", "einen Freund", "Freunde"]], ["Wie heißt der Nebelmeister eigentlich?", ["Gustav"]], ["Wohin lädt Mila ihn ein?", ["Dorf", "ins Dorf"]]]},
  {t:"Das Wolkenlamm", x:"Das Wolkenlamm ist ein seltenes Wind-Wesen. Es ist weiß und flauschig wie eine Wolke. Es läuft nicht wie andere Tiere, sondern schwebt ein Stück über dem Boden. Man sieht es am besten in klaren Nächten, wenn es hoch am Himmel vorbeizieht.",
    q:[["Wie fühlt sich das Wolkenlamm an? Schreibe das Wort aus dem Text.", ["flauschig"]], ["Was macht es statt zu laufen?", ["schweben", "schwebt", "es schwebt"]], ["Wann sieht man es am besten? In klaren ...", ["Nächten"]]]},
  {t:"Der Schattenbogen im Spiel", x:"Den Schattenbogen findest du ebenfalls bei den Waffen. Er leuchtet violett. Seine Pfeile machen aus Tieren, wilden Wesen und Kriegern Zombies. Dein eigenes Team und deine Geretteten trifft er aber nie. Beide Bogen machen keinen Schaden, sie verwandeln nur.",
    q:[["In welcher Farbe leuchtet der Schattenbogen?", ["violett", "lila"]], ["Was wird aus einem Tier, wenn der Pfeil trifft?", ["Zombie", "ein Zombie"]], ["Was machen die Bogen nur? Schreibe das Verb aus dem Text.", ["verwandeln"]]]}
];
var LESE = {punkte:0, geloest:0, naechster:0};
try { const d = JSON.parse(localStorage.getItem(LESE_KEY) || "null"); if (d) LESE = Object.assign(LESE, d); } catch(e){}
let lesePause = false, leseDeckel = false, leseLauf = 0, leseSpeichernT = 0;
function leseSpeichern(){ try { localStorage.setItem(LESE_KEY, JSON.stringify(LESE)); } catch(e){} }
function lesePunkte(n){} // früher: Punkte für Steine/Schritte – jetzt zählt nur noch die Spielzeit
if (LESE.v !== 2){ LESE.v = 2; LESE.punkte = 0; leseSpeichern(); } // alte Stein-Punkte nicht als Sekunden werten
// Zählt jede Sekunde, in der die Seite sichtbar ist und keine Lesepause läuft
setInterval(() => { if (lesePause || document.visibilityState !== "visible") return; LESE.punkte++;
  if (Date.now() - leseSpeichernT > 10000){ leseSpeichernT = Date.now(); leseSpeichern(); } if (LESE.punkte >= LESE_ZIEL) leseZeigen(); }, 1000);
function leseNorm(s){ return s.normalize("NFC").replace(/[„“"'.!?]/g, "").replace(/\s+/g, " ").trim(); }
function leseAbstand(a, b){ const m = a.length, n = b.length, d = Array.from({length:m + 1}, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
// ---- Jubel: Applaus, Fanfare und Feuerwerk nach gelöster Lesepause ----
let jubelCtx = null;
function jubelTon(){ let st = null; try { st = localStorage.getItem("gh-ton"); } catch(e){} if (st === "0") return;
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  try { if (!jubelCtx) jubelCtx = new A(); const c = jubelCtx; if (c.state === "suspended") c.resume(); const t0 = c.currentTime + .03;
    const m = c.createGain(); m.gain.value = .5; m.connect(c.destination);
    // Fanfare: C – E – G – hohes C (Akkord)
    [[523.25,0,.16],[659.25,.16,.16],[783.99,.32,.16],[1046.5,.5,.7],[783.99,.5,.7],[659.25,.5,.7]].forEach(([f, s, d]) => { ["triangle","square"].forEach((typ, k) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = typ; o.frequency.value = f * (k ? 1.002 : 1); const v = k ? .035 : .16;
      g.gain.setValueAtTime(0, t0 + s); g.gain.linearRampToValueAtTime(v, t0 + s + .02); g.gain.setValueAtTime(v, t0 + s + d * .7); g.gain.exponentialRampToValueAtTime(.0005, t0 + s + d);
      o.connect(g); g.connect(m); o.start(t0 + s); o.stop(t0 + s + d + .05); }); });
    // Rauschpuffer für Klatschen und Knallen
    const len = c.sampleRate * .25, buf = c.createBuffer(1, len, c.sampleRate), dt = buf.getChannelData(0); for (let i = 0; i < len; i++) dt[i] = Math.random() * 2 - 1;
    const knall = (zeit, laut, frq, dauer) => { const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; bp.type = "bandpass"; bp.frequency.value = frq; bp.Q.value = .9;
      g.gain.setValueAtTime(laut, zeit); g.gain.exponentialRampToValueAtTime(.0005, zeit + dauer); s.connect(bp); bp.connect(g); g.connect(m); s.start(zeit, Math.random() * .1); s.stop(zeit + dauer + .02); };
    // Applaus: viele Hände, die durcheinander klatschen (an- und abschwellend)
    for (let i = 0; i < 230; i++){ const x = Math.random(), z = t0 + .35 + x * 2.9, huelle = Math.sin(Math.min(1, x * 1.6) * Math.PI / 2) * (1 - Math.max(0, x - .6) / .4);
      knall(z, (.12 + Math.random() * .18) * huelle, 1100 + Math.random() * 1600, .045 + Math.random() * .04); }
    // Feuerwerk: Pfeifen + Knall + Knistern
    [.9, 1.6, 2.3].forEach((s, k) => { const z = t0 + s; const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(700 + k * 120, z - .45); o.frequency.exponentialRampToValueAtTime(2200 + k * 200, z - .02);
      g.gain.setValueAtTime(.0001, z - .45); g.gain.linearRampToValueAtTime(.05, z - .2); g.gain.linearRampToValueAtTime(.0001, z - .01); o.connect(g); g.connect(m); o.start(z - .45); o.stop(z);
      knall(z, .55, 180, .35); knall(z, .3, 900, .2); for (let j = 0; j < 14; j++) knall(z + .08 + Math.random() * .6, .07 + Math.random() * .06, 3000 + Math.random() * 3000, .02); });
  } catch(e){} }
function feuerwerk(){ const cv = document.createElement("canvas"); cv.className = "bk-feuerwerk"; document.body.appendChild(cv);
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, x2 = cv.getContext("2d");
  const FARBEN = ["#FFD54A","#FF5DA2","#4ADEDE","#7CFF6B","#B388FF","#FF8A3D","#FFFFFF"], teile = [], raketen = [];
  [[.2,.32,.15],[.8,.28,.85],[.5,.2,1.55],[.33,.4,2.15],[.68,.38,2.4]].forEach(([fx, fy, s]) => raketen.push({ x: fx * W, zy: fy * H, y: H, s, farbe: FARBEN[Math.floor(Math.random() * FARBEN.length)], weg: false }));
  for (let i = 0; i < 90; i++) teile.push({ x: Math.random() * W, y: -Math.random() * H * .5, vx: (Math.random() - .5) * 60 * dpr, vy: (80 + Math.random() * 120) * dpr, f: FARBEN[i % FARBEN.length], konf: true, r: Math.random() * 6, w: (5 + Math.random() * 5) * dpr, leben: 4 });
  let alt = performance.now(), zeit = 0;
  const schritt = now => { const dt = Math.min(.05, (now - alt) / 1000); alt = now; zeit += dt;
    x2.globalCompositeOperation = "source-over"; x2.clearRect(0, 0, W, H); x2.globalCompositeOperation = "lighter";
    raketen.forEach(r => { if (r.weg || zeit < r.s - .45) return; if (zeit < r.s){ const p = 1 - (r.s - zeit) / .45; const y = H - (H - r.zy) * p; x2.fillStyle = "#FFE9A8"; x2.beginPath(); x2.arc(r.x, y, 3 * dpr, 0, 7); x2.fill(); return; }
      r.weg = true; for (let i = 0; i < 70; i++){ const a = Math.random() * Math.PI * 2, v = (120 + Math.random() * 170) * dpr; teile.push({ x: r.x, y: r.zy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, f: Math.random() < .2 ? "#FFFFFF" : r.farbe, leben: 1.2 + Math.random() * .7, max: 1.9 }); } });
    for (let i = teile.length - 1; i >= 0; i--){ const p = teile[i]; p.leben -= dt; if (p.leben <= 0 || p.y > H + 20){ teile.splice(i, 1); continue; }
      if (p.konf){ p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; x2.globalCompositeOperation = "source-over"; x2.save(); x2.translate(p.x, p.y); x2.rotate(p.r); x2.fillStyle = p.f; x2.globalAlpha = Math.min(1, p.leben); x2.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); x2.restore(); x2.globalCompositeOperation = "lighter"; continue; }
      p.vx *= Math.pow(.25, dt); p.vy = p.vy * Math.pow(.25, dt) + 90 * dpr * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      x2.globalAlpha = Math.max(0, Math.min(1, p.leben / 1.2)); x2.fillStyle = p.f; x2.beginPath(); x2.arc(p.x, p.y, 2.2 * dpr, 0, 7); x2.fill(); }
    x2.globalAlpha = 1; if (zeit < 4.6) requestAnimationFrame(schritt); else cv.remove(); };
  requestAnimationFrame(schritt); }
function jubeln(){ jubelTon(); feuerwerk(); }
// Zustand einfrieren: Spieler, Kamera und alle Eingaben bleiben exakt, wie sie waren
let leseStand = null;
function leseEingabenLeeren(){ tasten.clear(); feuerHalten = false; springen = false; stick.x = stick.y = 0; stickId = null; if (knauf) knauf.style.transform = ""; tz.clear(); zeiger.clear(); start = null; pinch = null; bewegt = false; }
function leseEinfrieren(){ leseStand = { sp: {x:SP.x, y:SP.y, z:SP.z, vx:SP.vx, vy:SP.vy, vz:SP.vz, gier:SP.gier, nick:SP.nick, boden:SP.boden}, ziel: ziel.clone(), dreh, neig, abst, camP: cam.position.clone(), camQ: cam.quaternion.clone(), lock: !!document.pointerLockElement }; leseEingabenLeeren(); }
function leseAuftauen(){ const st = leseStand; leseStand = null; leseEingabenLeeren(); if (!st) return; Object.assign(SP, st.sp); ziel.copy(st.ziel); dreh = st.dreh; neig = st.neig; abst = st.abst; cam.position.copy(st.camP); cam.quaternion.copy(st.camQ); tLauf = 0; tSim = 0;
  if (st.lock && laufen && !touch){ try { const r = renderer.domElement.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch(e){} } }
// Während der Lesepause erreichen Tasten, Maus und Touch das Spiel nicht
["keydown","keyup","pointerdown","pointermove","pointerup","mousedown","mousemove","wheel","touchstart","touchmove","contextmenu"].forEach(ev => window.addEventListener(ev, e => { if (!lesePause) return; if (e.target && e.target.closest && e.target.closest(".bk-lese")) return; e.stopImmediatePropagation(); if (ev !== "keyup" && ev !== "pointerup" && e.cancelable && ev !== "pointermove" && ev !== "mousemove") e.preventDefault(); }, {capture:true, passive:false}));
function leseZeigen(){ if (lesePause || LESE.punkte < LESE_ZIEL) return; leseEinfrieren(); lesePause = true; if (document.pointerLockElement) document.exitPointerLock();
  const a0 = LESETEXTE[LESE.naechster % LESETEXTE.length], a = {t:a0.t, x:a0.x, q:a0.q.slice(0, 2)}, o = document.createElement("div"); o.className = "bk-lese";
  o.innerHTML = "<div class=\"bk-lese-box\" role=\"dialog\" aria-modal=\"true\"><div class=\"bk-lese-kopf\">📖 Lesepause <small>Lies genau und schreib richtig – dann geht es weiter!</small></div><h3>" + esc(a.t) + "</h3><p class=\"bk-lese-text\">" + esc(a.x) + "</p>"
    + a.q.map((q, i) => "<label class=\"bk-lese-frage\"><span>" + (i + 1) + ". " + esc(q[0]) + "</span><input type=\"text\" autocomplete=\"off\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" data-i=\"" + i + "\"><em class=\"bk-lese-hinweis\" data-h=\"" + i + "\"></em></label>").join("")
    + "<div class=\"bk-lese-fuss\"><span class=\"bk-lese-info\">Achte auf Groß- und Kleinschreibung.</span><button type=\"button\" class=\"gbtn\" data-pruefen>Prüfen ✔</button></div></div>";
  document.body.append(o); const fehl = [0, 0, 0], ok = [false, false, false];
  o.querySelectorAll("input").forEach(inp => inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") pruefen(); }));
  const erstes = o.querySelector("input"); setTimeout(() => erstes && erstes.focus(), 50);
  function pruefen(){ let alle = true;
    a.q.forEach((q, i) => { if (ok[i]) return; const inp = o.querySelector("[data-i=\"" + i + "\"]"), h = o.querySelector("[data-h=\"" + i + "\"]"), v = leseNorm(inp.value), ziel = q[1].map(leseNorm);
      if (ziel.includes(v)){ ok[i] = true; inp.classList.add("ok"); inp.classList.remove("falsch"); inp.readOnly = true; h.textContent = "✔ Richtig!"; h.className = "bk-lese-hinweis gut"; return; }
      alle = false; if (!v){ h.textContent = "Bitte schreib eine Antwort."; h.className = "bk-lese-hinweis"; return; }
      fehl[i]++; inp.classList.add("falsch"); h.className = "bk-lese-hinweis schlecht";
      const klein = ziel.some(z => z.toLowerCase() === v.toLowerCase()), nah = ziel.some(z => leseAbstand(z.toLowerCase(), v.toLowerCase()) <= 2);
      h.textContent = klein ? "Fast! Achte auf Groß- und Kleinschreibung." : nah ? "Fast richtig – prüfe die Rechtschreibung Buchstabe für Buchstabe." : "Lies den Text noch einmal genau.";
      if (fehl[i] >= 3){ const w = q[1][0]; h.textContent += " Tipp: " + w.length + " Buchstaben, es beginnt mit „" + w[0] + "“."; } });
    if (alle){ LESE.geloest++; LESE.punkte = 0; LESE.naechster = (LESE.naechster + 1) % LESETEXTE.length; leseSpeichern(); jubeln();
      let bonus = ""; if (typeof FANG !== "undefined" && (FANG.starter || FANG.starter === 0)){ FANG.kugeln += 5; fangSpeichern(); fangPanel(); bonus = " +5 Fangkugeln als Belohnung!"; }
      o.querySelector(".bk-lese-fuss").innerHTML = "<span class=\"bk-lese-info gut\">🌟 Super gelesen! Gelöste Leseaufgaben: " + LESE.geloest + "." + bonus + "</span><button type=\"button\" class=\"gbtn\" data-weiter>Weiterspielen ▶</button>";
      o.querySelector("[data-weiter]").onclick = () => { o.remove(); leseAuftauen(); lesePause = false; hud(); if (laufen) say("📖 Weiter geht's! Die nächste Lesepause kommt in 15 Minuten."); }; o.querySelector("[data-weiter]").focus(); }
    else { ton("fehler"); const f = o.querySelector("input:not(.ok)"); if (f) f.focus(); } }
  o.querySelector("[data-pruefen]").onclick = pruefen; }
(() => { const st = document.createElement("style"); st.textContent = ".bk-lese{position:fixed;inset:0;background:rgba(11,31,69,.72);display:flex;align-items:center;justify-content:center;z-index:10000;padding:12px;overflow:auto}"
  + ".bk-lese-box{background:#FFFDF5;border-radius:18px;max-width:620px;width:100%;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-size:1.05rem;color:#1f2937;max-height:96vh;overflow:auto}"
  + ".bk-lese-kopf{font-weight:800;color:#0B1F45;display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}.bk-lese-kopf small{font-weight:500;color:#64748b;font-size:.85rem}"
  + ".bk-lese-box h3{margin:10px 0 6px;font-size:1.25rem;color:#7a4b00}.bk-lese-text{line-height:1.75;font-size:1.12rem;background:#fff;border:1px solid #f1e3b5;border-radius:12px;padding:12px 14px;margin:0 0 12px}"
  + ".bk-lese-frage{display:block;margin:10px 0}.bk-lese-frage span{display:block;font-weight:600;margin-bottom:4px}.bk-lese-frage input{width:100%;font:inherit;font-size:1.1rem;padding:9px 12px;border:2px solid #cbd5e1;border-radius:10px;box-sizing:border-box}"
  + ".bk-lese-frage input.ok{border-color:#2BB673;background:#ecfdf3}.bk-lese-frage input.falsch{border-color:#e11d48;background:#fff1f2}.bk-lese-hinweis{display:block;font-style:normal;font-size:.9rem;margin-top:3px;color:#64748b}.bk-lese-hinweis.gut{color:#15803d}.bk-lese-hinweis.schlecht{color:#be123c}"
  + ".bk-feuerwerk{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:10001}.bk-lese-info.gut{font-size:1.05rem}"
  + ".bk-lese-fuss{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:14px}.bk-lese-info{font-size:.9rem;color:#64748b}.bk-lese-info.gut{color:#15803d;font-weight:600}";
  document.head.append(st); })();
if (LESE.punkte >= LESE_ZIEL) setTimeout(leseZeigen, 1500);

metaLaden(); paletteZeigen(); laden(projekt); groesse(); kamera(); setModus("bauen"); figurZeigen(); hud(); badges();
})();
