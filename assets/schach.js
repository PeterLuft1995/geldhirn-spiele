/* Geldhirn Spiele – Schach (2 Spieler am selben Gerät oder gegen den Computer) */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const GLYPH = {K:"♚",Q:"♛",R:"♜",B:"♝",N:"♞",P:"♟"};
const FUN = {w:{K:"🤑",Q:"💎",R:"🏦",B:"💳",N:"🐂",P:"💶"}, b:{K:"😎",Q:"💰",R:"🏛️",B:"📈",N:"🐻",P:"🪙"}};
let theme = "geld"; try { theme = localStorage.getItem("gh-spiele-design") || "geld"; } catch(e){} if (theme === "eigen") theme = "geld"; if (window.GHThema && GHThema.aktiv()) theme = GHThema.t;
function pieceEl(t, col){ const s = document.createElement("span"); if ((theme === "krypto" || theme === "aktien") && window.GHThema){ s.className = "muenze tk " + col; s.innerHTML = GLYPH[t] + GHThema.kachel("KQRBNP".indexOf(t)); s.title = GHThema.name("KQRBNP".indexOf(t)); return s; } if (theme === "geld"){ s.className = "muenze " + col; s.textContent = FUN[col][t]; s.dataset.cur = col === "w" ? "€" : "₿"; } else { s.className = "pc " + col; s.textContent = GLYPH[t]; } return s; }
const NAME = {Q:"Dame",R:"Turm",B:"Läufer",N:"Springer"};
const VAL = {P:100,N:320,B:330,R:500,Q:900,K:0};
// Positionstabellen (aus Sicht von Weiß, Index 0 = a8)
const PST = {
P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]
};
const isW = p => p !== "." && p === p.toUpperCase();
const colorOf = p => p === "." ? null : (isW(p) ? "w" : "b");
const rc = i => [i >> 3, i & 7];
const sqName = i => "abcdefgh"[i & 7] + (8 - (i >> 3));

function startPos(){
  const b = "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR".split("");
  return {b, turn:"w", cas:{K:1,Q:1,k:1,q:1}, ep:-1, half:0, hist:[]};
}
function attacked(st, sq, by){
  const b = st.b, [r, c] = rc(sq);
  const pawnDir = by === "w" ? 1 : -1; // weißer Bauer greift von unten an
  for (const dc of [-1, 1]){ const rr = r + pawnDir, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8){ const p = b[rr*8+cc]; if (p === (by === "w" ? "P" : "p")) return true; } }
  for (const [dr, dc] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){ const rr = r+dr, cc = c+dc; if (rr>=0&&rr<8&&cc>=0&&cc<8){ const p = b[rr*8+cc]; if (p === (by === "w" ? "N" : "n")) return true; } }
  for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){
    let rr = r+dr, cc = c+dc, dist = 1;
    while (rr>=0&&rr<8&&cc>=0&&cc<8){
      const p = b[rr*8+cc];
      if (p !== "."){
        if (colorOf(p) === by){ const t = p.toUpperCase(); const diag = dr !== 0 && dc !== 0;
          if (t === "Q" || (diag && t === "B") || (!diag && t === "R") || (t === "K" && dist === 1)) return true; }
        break;
      }
      rr += dr; cc += dc; dist++;
    }
  }
  return false;
}
function kingSq(st, col){ const k = col === "w" ? "K" : "k"; return st.b.indexOf(k); }
function inCheck(st, col){ return attacked(st, kingSq(st, col), col === "w" ? "b" : "w"); }
function pseudo(st){
  const b = st.b, me = st.turn, mv = [];
  for (let i = 0; i < 64; i++){
    const p = b[i]; if (p === "." || colorOf(p) !== me) continue;
    const t = p.toUpperCase(), [r, c] = rc(i);
    const add = (to, extra) => mv.push(Object.assign({from:i, to}, extra || {}));
    if (t === "P"){
      const d = me === "w" ? -1 : 1, start = me === "w" ? 6 : 1, last = me === "w" ? 0 : 7;
      const one = (r+d)*8+c;
      if (r+d >= 0 && r+d < 8 && b[one] === "."){
        if (r+d === last) for (const pr of "QRBN") add(one, {promo:pr}); else add(one);
        if (r === start && b[(r+2*d)*8+c] === ".") add((r+2*d)*8+c, {dbl:1});
      }
      for (const dc of [-1, 1]){ const cc = c+dc, rr = r+d; if (cc<0||cc>7||rr<0||rr>7) continue; const to = rr*8+cc;
        if (b[to] !== "." && colorOf(b[to]) !== me){ if (rr === last) for (const pr of "QRBN") add(to, {promo:pr, cap:b[to]}); else add(to, {cap:b[to]}); }
        else if (to === st.ep) add(to, {epc:1, cap:me === "w" ? "p" : "P"});
      }
    } else if (t === "N" || t === "K"){
      const D = t === "N" ? [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dr, dc] of D){ const rr = r+dr, cc = c+dc; if (rr<0||rr>7||cc<0||cc>7) continue; const to = rr*8+cc; if (b[to] === "." || colorOf(b[to]) !== me) add(to, b[to] !== "." ? {cap:b[to]} : null); }
      if (t === "K"){
        const opp = me === "w" ? "b" : "w", row = me === "w" ? 7 : 0;
        if (i === row*8+4 && !attacked(st, i, opp)){
          const kS = me === "w" ? "K" : "k", qS = me === "w" ? "Q" : "q";
          if (st.cas[kS] && b[row*8+5] === "." && b[row*8+6] === "." && b[row*8+7] === (me === "w" ? "R" : "r") && !attacked(st, row*8+5, opp) && !attacked(st, row*8+6, opp)) add(row*8+6, {castle:"K"});
          if (st.cas[qS] && b[row*8+3] === "." && b[row*8+2] === "." && b[row*8+1] === "." && b[row*8] === (me === "w" ? "R" : "r") && !attacked(st, row*8+3, opp) && !attacked(st, row*8+2, opp)) add(row*8+2, {castle:"Q"});
        }
      }
    } else {
      const D = t === "B" ? [[1,1],[1,-1],[-1,1],[-1,-1]] : t === "R" ? [[1,0],[-1,0],[0,1],[0,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dr, dc] of D){ let rr = r+dr, cc = c+dc; while (rr>=0&&rr<8&&cc>=0&&cc<8){ const to = rr*8+cc; if (b[to] === "."){ add(to); } else { if (colorOf(b[to]) !== me) add(to, {cap:b[to]}); break; } rr += dr; cc += dc; } }
    }
  }
  return mv;
}
function make(st, m){
  const b = st.b, p = b[m.from], me = st.turn;
  const undo = {m, p, cap:b[m.to], cas:Object.assign({}, st.cas), ep:st.ep, half:st.half};
  b[m.to] = m.promo ? (me === "w" ? m.promo : m.promo.toLowerCase()) : p; b[m.from] = ".";
  if (m.epc){ const capSq = m.to + (me === "w" ? 8 : -8); undo.epSq = capSq; b[capSq] = "."; }
  if (m.castle){ const row = me === "w" ? 7 : 0; if (m.castle === "K"){ b[row*8+5] = b[row*8+7]; b[row*8+7] = "."; } else { b[row*8+3] = b[row*8]; b[row*8] = "."; } }
  if (p === "K"){ st.cas.K = 0; st.cas.Q = 0; } if (p === "k"){ st.cas.k = 0; st.cas.q = 0; }
  for (const [sq, k] of [[63,"K"],[56,"Q"],[7,"k"],[0,"q"]]) if (m.from === sq || m.to === sq) st.cas[k] = 0;
  st.ep = m.dbl ? (m.from + m.to) / 2 : -1;
  st.half = (p.toUpperCase() === "P" || m.cap) ? 0 : st.half + 1;
  st.turn = me === "w" ? "b" : "w";
  return undo;
}
function unmake(st, u){
  const b = st.b, m = u.m; st.turn = st.turn === "w" ? "b" : "w";
  b[m.from] = u.p; b[m.to] = u.cap;
  if (m.epc){ b[m.to] = "."; b[u.epSq] = st.turn === "w" ? "p" : "P"; }
  if (m.castle){ const row = st.turn === "w" ? 7 : 0; if (m.castle === "K"){ b[row*8+7] = b[row*8+5]; b[row*8+5] = "."; } else { b[row*8] = b[row*8+3]; b[row*8+3] = "."; } }
  st.cas = u.cas; st.ep = u.ep; st.half = u.half;
}
function legal(st){
  const me = st.turn, out = [];
  for (const m of pseudo(st)){ const u = make(st, m); if (!inCheck(st, me)) out.push(m); unmake(st, u); }
  return out;
}
function evaluate(st){ // aus Sicht des Spielers am Zug
  let s = 0; const b = st.b;
  for (let i = 0; i < 64; i++){ const p = b[i]; if (p === ".") continue; const t = p.toUpperCase();
    if (isW(p)) s += VAL[t] + PST[t][i]; else s -= VAL[t] + PST[t][(7 - (i >> 3)) * 8 + (i & 7)]; }
  return st.turn === "w" ? s : -s;
}
const order = ms => ms.sort((a, b) => ((b.cap ? VAL[b.cap.toUpperCase()] * 10 - VAL[(stRef.b[b.from] || "P").toUpperCase()] : 0) + (b.promo ? 800 : 0)) - ((a.cap ? VAL[a.cap.toUpperCase()] * 10 - VAL[(stRef.b[a.from] || "P").toUpperCase()] : 0) + (a.promo ? 800 : 0)));
let stRef = null, nodes = 0;
function quiesce(st, alpha, beta, depth){
  nodes++; const stand = evaluate(st); if (stand >= beta) return beta; if (alpha < stand) alpha = stand; if (depth <= 0) return alpha;
  const me = st.turn; stRef = st;
  const caps = order(pseudo(st).filter(m => m.cap || m.promo === "Q"));
  for (const m of caps){ const u = make(st, m); if (inCheck(st, me)){ unmake(st, u); continue; } const sc = -quiesce(st, -beta, -alpha, depth - 1); unmake(st, u); if (sc >= beta) return beta; if (sc > alpha) alpha = sc; }
  return alpha;
}
let deadline = 0, aborted = false;
function negamax(st, depth, alpha, beta, ply){
  nodes++; if (deadline){ if ((nodes & 1023) === 0 && Date.now() > deadline) aborted = true; if (aborted) return 0; } else if (nodes > 300000) return evaluate(st);
  if (depth === 0) return quiesce(st, alpha, beta, 4);
  const me = st.turn; stRef = st; const ms = order(pseudo(st)); let any = false, best = -1e9;
  for (const m of ms){ const u = make(st, m); if (inCheck(st, me)){ unmake(st, u); continue; } any = true;
    const sc = -negamax(st, depth - 1, -beta, -alpha, ply + 1); unmake(st, u);
    if (sc > best) best = sc; if (sc > alpha) alpha = sc; if (alpha >= beta) break; }
  if (!any) return inCheck(st, me) ? -100000 + ply : 0;
  return best;
}
function bestMove(st, level){
  const ms = legal(st); if (!ms.length) return null;
  if (level === "leicht"){ // schwache Suche + viel Zufall
    if (Math.random() < .45) return ms[Math.floor(Math.random() * ms.length)];
    const sc = ms.map(m => { const u = make(st, m); const v = -evaluate(st) + Math.random() * 120; unmake(st, u); return [v, m]; });
    sc.sort((a, b) => b[0] - a[0]); return sc[0][1];
  }
  if (level === "extrem"){ // iterative Vertiefung, ca. 3,5 Sekunden, kein Zufall
    deadline = Date.now() + 3500; aborted = false; nodes = 0; let list = order(ms.slice()), best = list[0];
    for (let d = 2; d <= 10; d++){ let bS = -1e9, bM = null; const sc = [];
      for (const m of list){ stRef = st; const u = make(st, m); const v = -negamax(st, d - 1, -1e9, -bS, 1); unmake(st, u); if (aborted) break; sc.push([v, m]); if (v > bS){ bS = v; bM = m; } }
      if (bM && (!aborted || sc.length)) best = bM; if (aborted || Math.abs(bS) > 90000) break;
      const rest = list.filter(m => !sc.some(x => x[1] === m)); sc.sort((a, b) => b[0] - a[0]); list = sc.map(x => x[1]).concat(rest); }
    deadline = 0; aborted = false; return best;
  }
  const depth = level === "mittel" ? 2 : 4; nodes = 0; stRef = st;
  let best = null, bestSc = -1e9; const list = order(ms.slice());
  for (const m of list){ const u = make(st, m); const sc = -negamax(st, depth - 1, -1e9, -bestSc, 1) + (level === "mittel" ? Math.random() * 25 : Math.random() * 4); unmake(st, u); if (sc > bestSc){ bestSc = sc; best = m; } }
  return best;
}
/* ---------- Oberfläche ---------- */
let gen = 0; let S = startPos(), mode = "zwei", level = "mittel", human = "w", sel = -1, targets = [], last = null, over = false, busy = false;
const boardEl = $("#brett"), statusEl = $("#status"), capW = $("#capw"), capB = $("#capb"), movesEl = $("#zuege");
let moveList = [], snaps = [];
function flip(){ return mode === "ki" && human === "b"; }
function render(){
  boardEl.innerHTML = ""; const chk = inCheck(S, S.turn) ? kingSq(S, S.turn) : -1;
  for (let k = 0; k < 64; k++){
    const i = flip() ? 63 - k : k, [r, c] = rc(i), p = S.b[i];
    const d = document.createElement("button"); d.type = "button";
    d.className = "fld " + ((r + c) % 2 ? "dk" : "lt") + (i === sel ? " sel" : "") + (last && (i === last.from || i === last.to) ? " last" : "") + (i === chk ? " chk" : "") + (targets.some(m => m.to === i) ? (p !== "." || targets.some(m => m.to === i && m.epc) ? " hitcap" : " hit") : "");
    d.setAttribute("aria-label", sqName(i) + (p !== "." ? " " + (isW(p) ? "weiß " : "schwarz ") + p.toUpperCase() : ""));
    if (p !== ".") d.append(pieceEl(p.toUpperCase(), isW(p) ? "w" : "b"));
    if ((flip() ? c === 7 : c === 0)){ const l = document.createElement("i"); l.className = "co r"; l.textContent = 8 - r; d.append(l); }
    if ((flip() ? r === 0 : r === 7)){ const l = document.createElement("i"); l.className = "co f"; l.textContent = "abcdefgh"[c]; d.append(l); }
    d.onclick = () => click(i); boardEl.append(d);
  }
  const lost = {w:"", b:""}; const count = {}; for (const p of S.b) if (p !== ".") count[p] = (count[p] || 0) + 1;
  const full = {P:8,N:2,B:2,R:2,Q:1};
  for (const t of "QRBNP"){ const gw = theme === "geld" ? FUN.w[t] : GLYPH[t], gb = theme === "geld" ? FUN.b[t] : GLYPH[t]; for (let n = 0; n < Math.max(0, full[t] - (count[t] || 0)); n++) lost.w += gw; for (let n = 0; n < Math.max(0, full[t] - (count[t.toLowerCase()] || 0)); n++) lost.b += gb; }
  capW.textContent = lost.b; capB.textContent = lost.w;
  movesEl.textContent = moveList.map((m, i) => (i % 2 ? "" : (i / 2 + 1) + ". ") + m).join("  ");
}
function setStatus(t){ statusEl.textContent = t; }
function after(){
  const ms = legal(S), who = S.turn === "w" ? "Weiß" : "Schwarz";
  if (!ms.length){ over = true; if (inCheck(S, S.turn)) setStatus("Schachmatt! " + (S.turn === "w" ? "Schwarz" : "Weiß") + " gewinnt. 🎉"); else setStatus("Patt – unentschieden."); render(); return; }
  if (S.half >= 100){ over = true; setStatus("Remis (50 Züge ohne Schlagen oder Bauernzug)."); render(); return; }
  const mat = S.b.filter(p => p !== "." && p.toUpperCase() !== "K"); if (!mat.length || (mat.length === 1 && "NBnb".includes(mat[0]))){ over = true; setStatus("Remis – zu wenig Material."); render(); return; }
  setStatus(who + " ist am Zug" + (inCheck(S, S.turn) ? " – Schach!" : "") + (mode === "ki" && S.turn !== human ? " (Computer denkt …)" : ""));
  render();
  if (mode === "ki" && S.turn !== human && !over){ busy = true; const g = gen; setTimeout(() => { if (g !== gen) return; const m = bestMove(S, level); busy = false; if (m) doMove(m); }, 350); }
}
function san(m){ const p = S.b[m.from].toUpperCase(); if (m.castle) return m.castle === "K" ? "0-0" : "0-0-0"; return (p === "P" ? (m.cap ? "abcdefgh"[m.from & 7] : "") : "KDTLS"["KQRBN".indexOf(p)]) + (m.cap ? "x" : "") + sqName(m.to) + (m.promo ? "=" + "DTLS"["QRBN".indexOf(m.promo)] : ""); }
function doMove(m){
  snaps.push(JSON.stringify({b:S.b, turn:S.turn, cas:S.cas, ep:S.ep, half:S.half, last, moveList}));
  const s = san(m); make(S, m); moveList.push(s + (inCheck(S, S.turn) ? "+" : "")); last = {from:m.from, to:m.to}; sel = -1; targets = []; after();
}
function click(i){
  if (over || busy) return; if (mode === "ki" && S.turn !== human) return;
  const p = S.b[i];
  if (sel >= 0){
    const cands = targets.filter(m => m.to === i);
    if (cands.length){
      if (cands[0].promo){ askPromo(S.turn).then(pr => doMove(cands.find(m => m.promo === pr))); return; }
      return doMove(cands[0]);
    }
  }
  if (p !== "." && colorOf(p) === S.turn){ sel = i; targets = legal(S).filter(m => m.from === i); } else { sel = -1; targets = []; }
  render();
}
function askPromo(col){
  return new Promise(res => { const box = $("#promo"); box.innerHTML = "<b>Bauer wird zu:</b>";
    for (const t of "QRBN"){ const b = document.createElement("button"); b.type = "button"; b.className = "gbtn"; b.textContent = (theme === "geld" ? FUN[col][t] : GLYPH[t]) + " " + NAME[t]; b.onclick = () => { box.hidden = true; res(t); }; box.append(b); }
    box.hidden = false; });
}
function newGame(){ gen++;
  mode = $("#modus").value; level = $("#stufe").value; human = $("#farbe").value;
  $("#kiopts").hidden = mode !== "ki";
  S = startPos(); sel = -1; targets = []; last = null; over = false; busy = false; moveList = []; snaps = [];
  after();
}
$("#neu").onclick = newGame; const dsel = $("#design"); if (dsel){ for (const [v, l] of [["krypto","₿ Krypto (größte Coins)"],["aktien","📈 Aktien (größte Firmen)"]]) if (!dsel.querySelector(`option[value="${v}"]`)){ const o = document.createElement("option"); o.value = v; o.textContent = l; dsel.append(o); } dsel.value = theme; dsel.onchange = () => { theme = dsel.value; try { localStorage.setItem("gh-spiele-design", theme); } catch(e){} if (window.GHThema){ GHThema.set(theme === "krypto" || theme === "aktien" ? theme : "standard"); } render(); }; } $("#modus").onchange = () => { $("#kiopts").hidden = $("#modus").value !== "ki"; };
$("#zurueck").onclick = () => { if (busy) return; gen++;
  if (busy || !snaps.length) return; let n = mode === "ki" ? (S.turn === human ? 2 : 1) : 1; if (n > snaps.length) n = snaps.length;
  let snap; for (let k = 0; k < n; k++) snap = snaps.pop(); const o = JSON.parse(snap);
  S.b = o.b; S.turn = o.turn; S.cas = o.cas; S.ep = o.ep; S.half = o.half; last = o.last; moveList = o.moveList; over = false; sel = -1; targets = []; after();
};
newGame();
window.GeldhirnSchach = {startPos, legal, make, unmake, bestMove, inCheck};
window.GHNetzSpiel = {art:"duell", drehen:"#brett", namen:["Weiß","Schwarz"], zug:() => over ? -1 : (S.turn === "w" ? 0 : 1), neu:() => { $("#modus").value = "zwei"; $("#modus").onchange(); newGame(); }};
})();
