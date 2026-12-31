/* Geldhirn Spiele – Dame (deutsche Regeln: Schlagzwang, Steine schlagen vor- und rückwärts, Damen fliegen) */
(function(){
"use strict";
const $ = s => document.querySelector(s);
// Brett: Array 64, "." leer, w/b Stein, W/B Dame. Weiß spielt von unten (Reihe 7) nach oben.
function startPos(){ const b = Array(64).fill("."); for (let i = 0; i < 64; i++){ const r = i >> 3, c = i & 7; if ((r + c) % 2){ if (r < 3) b[i] = "b"; else if (r > 4) b[i] = "w"; } } return {b, turn:"w"}; }
let theme = "geld"; try { theme = localStorage.getItem("gh-spiele-design") || "geld"; } catch(e){} if (window.GHThema && GHThema.aktiv()) theme = GHThema.t;
function steinEl(p){ const s = document.createElement("span"); const col = p.toLowerCase();
  if ((theme === "krypto" || theme === "aktien") && window.GHThema){ const i = col === "w" ? 0 : 1; s.className = "stein-tk"; s.style.background = GHThema.farbe(i); s.innerHTML = (isKing(p) ? "<i>👑</i>" : "") + GHThema.kurz(i); s.title = GHThema.name(i); return s; }
  if (theme === "eigen" && window.GHFiguren){ const f = GHFiguren.load()[col]; s.className = "muenze eigen"; s.style.background = f.c; s.style.color = GHFiguren.hell(f.c) ? "#111" : "#fff"; s.textContent = f.e; if (isKing(p)) s.dataset.cur = "👑"; return s; }
  if (theme === "geld"){ s.className = "muenze " + col; s.textContent = isKing(p) ? (col === "w" ? "🤑" : "😎") : (col === "w" ? "€" : "₿"); if (isKing(p)) s.dataset.cur = col === "w" ? "€" : "₿"; else s.classList.add("plain"); } else { s.className = "stein " + col; if (isKing(p)) s.textContent = "♛"; } return s; }
const own = (p, col) => p !== "." && p.toLowerCase() === col;
const isKing = p => p === "W" || p === "B";
const DIRS = [[-1,-1],[-1,1],[1,-1],[1,1]];
const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
function captures(b, from, col, piece, taken){
  // liefert Liste von Sequenzen [{path:[...], caps:[...]}]
  const r0 = from >> 3, c0 = from & 7, res = [];
  for (const [dr, dc] of DIRS){
    if (isKing(piece)){
      let r = r0 + dr, c = c0 + dc;
      while (inB(r, c) && b[r*8+c] === "."){ r += dr; c += dc; }
      if (!inB(r, c)) continue; const mid = r*8+c;
      if (own(b[mid], col) || b[mid] === "." || taken.includes(mid)) continue;
      r += dr; c += dc;
      while (inB(r, c) && b[r*8+c] === "."){
        const to = r*8+c; const nb = b.slice(); nb[to] = piece; nb[from] = ".";
        const more = captures(nb, to, col, piece, taken.concat(mid));
        if (more.length) for (const m of more) res.push({path:[to].concat(m.path), caps:[mid].concat(m.caps)});
        else res.push({path:[to], caps:[mid]});
        r += dr; c += dc;
      }
    } else {
      const mr = r0 + dr, mc = c0 + dc, tr = r0 + 2*dr, tc = c0 + 2*dc;
      if (!inB(tr, tc)) continue; const mid = mr*8+mc, to = tr*8+tc;
      if (b[mid] === "." || own(b[mid], col) || taken.includes(mid) || b[to] !== ".") continue;
      const nb = b.slice(); nb[to] = piece; nb[from] = ".";
      const promoRow = col === "w" ? 0 : 7;
      const more = tr === promoRow ? [] : captures(nb, to, col, piece, taken.concat(mid));
      if (more.length) for (const m of more) res.push({path:[to].concat(m.path), caps:[mid].concat(m.caps)});
      else res.push({path:[to], caps:[mid]});
    }
  }
  return res;
}
function moves(st){
  const b = st.b, col = st.turn, caps = [], quiet = [];
  for (let i = 0; i < 64; i++){
    if (!own(b[i], col)) continue; const p = b[i];
    for (const s of captures(b, i, col, p, [])) caps.push({from:i, path:s.path, caps:s.caps});
    if (caps.length) continue;
    const r0 = i >> 3, c0 = i & 7;
    for (const [dr, dc] of DIRS){
      if (!isKing(p) && dr !== (col === "w" ? -1 : 1)) continue;
      let r = r0 + dr, c = c0 + dc;
      while (inB(r, c) && b[r*8+c] === "."){ quiet.push({from:i, path:[r*8+c], caps:[]}); if (!isKing(p)) break; r += dr; c += dc; }
    }
  }
  return caps.length ? caps : quiet;
}
function apply(st, m){
  const b = st.b.slice(); let p = b[m.from]; const to = m.path[m.path.length - 1];
  b[m.from] = "."; for (const c of m.caps) b[c] = ".";
  if (p === "w" && to < 8) p = "W"; if (p === "b" && to >= 56) p = "B";
  b[to] = p; return {b, turn: st.turn === "w" ? "b" : "w"};
}
function evaluate(st, col){
  let s = 0; for (let i = 0; i < 64; i++){ const p = st.b[i]; if (p === ".") continue; const r = i >> 3;
    let v = isKing(p) ? 300 : 100 + (p === "w" ? (7 - r) * 4 : r * 4); const c = i & 7; if (c === 0 || c === 7) v += 3;
    s += own(p, col) ? v : -v; }
  return s;
}
function search(st, depth, alpha, beta, col){
  const ms = moves(st);
  if (!ms.length) return st.turn === col ? -100000 - depth : 100000 + depth;
  if (depth === 0) return evaluate(st, col);
  const maxi = st.turn === col;
  ms.sort((a, b) => b.caps.length - a.caps.length);
  if (maxi){ let v = -1e9; for (const m of ms){ v = Math.max(v, search(apply(st, m), depth - 1, alpha, beta, col)); alpha = Math.max(alpha, v); if (alpha >= beta) break; } return v; }
  let v = 1e9; for (const m of ms){ v = Math.min(v, search(apply(st, m), depth - 1, alpha, beta, col)); beta = Math.min(beta, v); if (alpha >= beta) break; } return v;
}
function bestMove(st, level){
  const ms = moves(st); if (!ms.length) return null;
  if (level === "leicht" && Math.random() < .5) return ms[Math.floor(Math.random() * ms.length)];
  const depth = level === "leicht" ? 1 : level === "mittel" ? 3 : level === "schwer" ? 6 : 8, noise = level === "extrem" ? 0 : level === "schwer" ? 2 : 15;
  let best = null, bv = -1e12;
  for (const m of ms){ const v = search(apply(st, m), depth - 1, -1e9, 1e9, st.turn) + Math.random() * noise; if (v > bv){ bv = v; best = m; } }
  return best;
}
/* ---------- Oberfläche ---------- */
let gen = 0, passCount = 0; let S = startPos(), mode = "zwei", level = "mittel", human = "w", sel = -1, partial = null, last = null, over = false, busy = false, hist = [];
const boardEl = $("#brett"), statusEl = $("#status");
const flip = () => mode === "ki" && human === "b";
function legalNow(){ const ms = moves(S); if (sel < 0) return ms; return ms.filter(m => m.from === sel && (!partial || partial.every((p, k) => m.path[k] === p))); }
function render(){
  boardEl.innerHTML = ""; const ms = sel >= 0 ? legalNow() : [], step = partial ? partial.length : 0;
  const targ = new Set(ms.map(m => m.path[step]).filter(x => x !== undefined));
  const mustMove = new Set(!over && sel < 0 && !(mode === "ki" && S.turn !== human) ? moves(S).filter(m => m.caps.length).map(m => m.from) : []);
  for (let k = 0; k < 64; k++){
    const i = flip() ? 63 - k : k, r = i >> 3, c = i & 7, p = S.b[i];
    const d = document.createElement("button"); d.type = "button";
    d.className = "fld " + ((r + c) % 2 ? "dk" : "lt") + (i === sel ? " sel" : "") + (last && last.includes(i) ? " last" : "") + (targ.has(i) ? " hit" : "") + (mustMove.has(i) ? " sel" : "");
    if (p !== "." && !(partial && i === sel)) d.append(steinEl(p));
    if (partial && i === partial[partial.length - 1]) d.append(steinEl(S.b[sel]));
    d.setAttribute("aria-label", "abcdefgh"[c] + (8 - r) + (p === "." ? " leer" : " Stein")); d.onclick = () => click(i); boardEl.append(d);
  }
  const cnt = col => S.b.filter(p => own(p, col)).length;
  $("#capw").textContent = "Weiß: " + cnt("w") + " Steine"; $("#capb").textContent = "Schwarz: " + cnt("b") + " Steine";
}
function after(){
  sel = -1; partial = null; const ms = moves(S), who = S.turn === "w" ? "Weiß" : "Schwarz";
  const own0 = S.b.some(p => own(p, S.turn));
  if (!own0){ over = true; statusEl.textContent = who + " hat keine Steine mehr – " + (S.turn === "w" ? "Schwarz" : "Weiß") + " gewinnt! 🎉"; render(); return; }
  if (!ms.length){
    const T = Object.assign({}, S, {turn: S.turn === "w" ? "b" : "w"});
    if (!moves(T).length || passCount >= 2){ over = true; statusEl.textContent = "Beide können nicht mehr ziehen – unentschieden."; render(); return; }
    if (mode === "ki" && S.turn !== human){ statusEl.textContent = who + " kann nicht ziehen und setzt aus."; render(); const g = gen; busy = true; setTimeout(() => { if (g !== gen) return; busy = false; passTurn(true); }, 900); return; }
    statusEl.textContent = who + " kann gerade nicht ziehen – tippe „⏭ Zug überspringen“."; render(); return;
  }
  statusEl.textContent = who + " ist am Zug" + (ms[0].caps.length ? " – Schlagzwang!" : "") + (mode === "ki" && S.turn !== human ? " (Computer denkt …)" : "");
  render();
  if (mode === "ki" && S.turn !== human){ busy = true; const g = gen; setTimeout(() => { if (g !== gen) return; const m = bestMove(S, level); busy = false; if (m) doMove(m); else passTurn(true); }, 400); }
}
function passTurn(auto){ if (over || (!auto && (busy || (mode === "ki" && S.turn !== human)))) return; hist.push({S, last}); passCount++; S = Object.assign({}, S, {turn: S.turn === "w" ? "b" : "w"}); last = null; after(); }
function doMove(m){ passCount = 0; hist.push({S, last}); last = [m.from].concat(m.path); S = apply(S, m); after(); }
function click(i){
  if (over || busy || (mode === "ki" && S.turn !== human)) return;
  if (sel >= 0){
    const step = partial ? partial.length : 0, ms = legalNow().filter(m => m.path[step] === i);
    if (ms.length){
      const done = ms.find(m => m.path.length === step + 1);
      if (done && ms.length === 1) return doMove(done);
      if (done && ms.every(m => m.path.length === step + 1)) return doMove(done);
      partial = (partial || []).concat(i); render(); statusEl.textContent = "Weiter schlagen – nächstes Feld antippen."; return;
    }
    if (partial) return; // Mehrfachschlag muss zu Ende geführt werden
  }
  if (own(S.b[i], S.turn) && moves(S).some(m => m.from === i)){ sel = i; partial = null; } else sel = -1;
  render();
}
function newGame(){ mode = $("#modus").value; level = $("#stufe").value; human = $("#farbe").value; $("#kiopts").hidden = mode !== "ki"; S = startPos(); last = null; over = false; busy = false; hist = []; gen++; passCount = 0; after(); }
$("#neu").onclick = newGame; const dsel = $("#design"); if (dsel){ for (const [v, l] of [["krypto","₿ Krypto (größte Coins)"],["aktien","📈 Aktien (größte Firmen)"]]) if (!dsel.querySelector(`option[value="${v}"]`)){ const o = document.createElement("option"); o.value = v; o.textContent = l; dsel.append(o); } dsel.value = theme; dsel.onchange = () => { theme = dsel.value; try { localStorage.setItem("gh-spiele-design", theme); } catch(e){} if (window.GHThema){ GHThema.set(theme === "krypto" || theme === "aktien" ? theme : "standard"); } if (theme === "eigen" && window.GHFiguren) GHFiguren.editor(render); render(); }; const fb = $("#figbtn"); if (fb) fb.onclick = () => { theme = dsel.value = "eigen"; try { localStorage.setItem("gh-spiele-design", theme); } catch(e){} GHFiguren.editor(render); }; } $("#modus").onchange = () => { $("#kiopts").hidden = $("#modus").value !== "ki"; };
{ const pb = document.createElement("button"); pb.type = "button"; pb.className = "gbtn alt"; pb.id = "passen"; pb.textContent = "⏭ Zug überspringen"; pb.title = "Wenn nichts mehr geht: diesen Zug aussetzen"; pb.onclick = () => passTurn(false); $("#zurueck").after(pb); }
$("#zurueck").onclick = () => { if (busy || !hist.length) return; gen++; passCount = 0; let n = mode === "ki" && S.turn === human && hist.length >= 2 ? 2 : 1; let h; while (n--) h = hist.pop(); S = h.S; last = h.last; over = false; after(); };
newGame();
window.GeldhirnDame = {startPos, moves, apply, bestMove};
window.GHNetzSpiel = {art:"duell", drehen:"#brett", namen:["Weiß","Schwarz"], zug:() => over ? -1 : (S.turn === "w" ? 0 : 1), neu:() => { $("#modus").value = "zwei"; $("#modus").onchange(); newGame(); }};
})();
