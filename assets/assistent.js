/* KI-Assistent – kleines Chatfenster für geldhirn.de, vermieterentlastung.de, spiele.geldhirn.de
   Einbinden: <script src="https://spiele.geldhirn.de/assets/assistent.js" data-site="geldhirn" defer></script> */
(function(){
"use strict";
if (window.__ghAssistent) return; window.__ghAssistent = true;
const me = document.currentScript || document.querySelector('script[src*="assistent.js"]');
const SITE = (me && me.dataset.site) || "geldhirn";
const API = "https://spielkonto.peter-luft.workers.dev/api/assist";
const CFG = {
  geldhirn: {farbe:"#0A4DB0", akzent:"#FFD54A", titel:"Geldhirn-Assistent", hallo:"Hallo! Ich bin der KI-Assistent von Geldhirn. Ich helfe Ihnen, den passenden Rechner zu finden, und erkläre Begriffe rund um Geld, Wohnen und Energie. Was möchten Sie wissen?", fragen:["Welcher Rechner passt zu mir?","Lohnt sich eine Wärmepumpe?","Was kostet ein Hauskauf nebenbei?"], ds:"https://geldhirn.de/datenschutz.html#ki-assistent"},
  vermieterentlastung: {farbe:"#15803D", akzent:"#FFD54A", titel:"Fragen zur Abrechnung?", hallo:"Hallo! Ich bin der KI-Assistent von Vermieterentlastung. Fragen Sie mich zu Preisen, Ablauf und Unterlagen für Ihre Nebenkostenabrechnung.", fragen:["Was kostet die Abrechnung?","Welche Unterlagen brauchen Sie?","Bis wann muss ich abrechnen?"], ds:"https://vermieterentlastung.de/datenschutz.html#ki-assistent"},
  spiele: {farbe:"#0A4DB0", akzent:"#FFD54A", titel:"Spiele-Helfer", hallo:"Hi! Ich bin der Spiele-Helfer (eine KI). Frag mich nach Regeln, Tipps oder dem Spielkonto.", fragen:["Wie geht Rommé?","Was ist Spielgeld?","Tipps für Schach?"], ds:"https://spiele.geldhirn.de/datenschutz.html#ki-assistent"}
}[SITE] || {};
const css = `
.gha-knopf{position:fixed;right:16px;bottom:16px;z-index:9998;background:${CFG.farbe};color:#fff;border:0;border-radius:999px;padding:12px 16px;font:700 15px/1 system-ui,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;display:flex;gap:8px;align-items:center}
.gha-knopf b{background:${CFG.akzent};color:#0B1F45;border-radius:999px;padding:2px 7px;font-size:11px}
.gha-fenster{position:fixed;right:16px;bottom:16px;z-index:9999;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 90px));background:#fff;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.35);display:flex;flex-direction:column;overflow:hidden;font:15px/1.45 system-ui,Arial,sans-serif;color:#0B1F45}
.gha-fenster[hidden],.gha-knopf[hidden]{display:none}
.gha-kopf{background:${CFG.farbe};color:#fff;padding:12px 14px;display:flex;align-items:center;gap:8px}.gha-kopf strong{flex:1}.gha-kopf small{display:block;font-weight:400;opacity:.85;font-size:11px}
.gha-kopf button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}
.gha-verlauf{flex:1;overflow:auto;padding:12px;background:#F1F5F9;display:flex;flex-direction:column;gap:8px}
.gha-m{max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}.gha-m.ki{background:#fff;border:1px solid #E2E8F0;align-self:flex-start;border-bottom-left-radius:4px}.gha-m.du{background:${CFG.farbe};color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
.gha-m a{color:inherit;text-decoration:underline}.gha-tippt{opacity:.6;font-style:italic}
.gha-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px;background:#F1F5F9}.gha-chips button{border:1px solid ${CFG.farbe};color:${CFG.farbe};background:#fff;border-radius:999px;padding:5px 10px;font-size:13px;cursor:pointer}
.gha-form{display:flex;gap:6px;padding:10px;border-top:1px solid #E2E8F0}.gha-form textarea{flex:1;resize:none;border:1px solid #CBD5E1;border-radius:10px;padding:9px 10px;font:inherit;height:42px;max-height:110px}
.gha-form button{background:${CFG.farbe};color:#fff;border:0;border-radius:10px;padding:0 14px;font-weight:700;cursor:pointer}
.gha-fuss{font-size:11px;color:#64748B;padding:0 12px 8px}.gha-fuss a{color:#64748B}
@media print{.gha-knopf,.gha-fenster{display:none!important}}`;
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
const knopf = document.createElement("button"); knopf.type = "button"; knopf.className = "gha-knopf"; knopf.setAttribute("aria-label", "KI-Assistent öffnen"); knopf.innerHTML = "💬 " + (SITE === "spiele" ? "Hilfe" : "Fragen?") + " <b>KI</b>";
const win = document.createElement("div"); win.className = "gha-fenster"; win.hidden = true; win.setAttribute("role", "dialog"); win.setAttribute("aria-label", CFG.titel);
win.innerHTML = `<div class="gha-kopf"><span>🤖</span><strong>${CFG.titel}<small>KI-Assistent · automatische Antworten, ohne Gewähr</small></strong><button type="button" aria-label="Schließen">×</button></div>
<div class="gha-verlauf" aria-live="polite"></div><div class="gha-chips"></div>
<form class="gha-form"><textarea rows="1" maxlength="1000" placeholder="Ihre Frage …" aria-label="Frage"></textarea><button type="submit">➤</button></form>
<div class="gha-fuss">Antworten erstellt eine KI und können Fehler enthalten – keine Rechts-, Steuer- oder Anlageberatung. Bitte keine persönlichen Daten eingeben. <a href="${CFG.ds}" target="_blank" rel="noopener">Datenschutz</a></div>`;
document.addEventListener("DOMContentLoaded", () => { document.body.append(knopf, win); });
if (document.readyState !== "loading") document.body.append(knopf, win);
const verlauf = win.querySelector(".gha-verlauf"), chips = win.querySelector(".gha-chips"), form = win.querySelector("form"), ta = form.querySelector("textarea");
let msgs = []; try { msgs = JSON.parse(sessionStorage.getItem("gha-" + SITE) || "[]"); } catch(e){}
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
function md(t){ let h = esc(t); const mails = []; h = h.replace(/[\w.+-]+@[\w-]+\.[\w.]*\w/g, m => { mails.push(m); return "\u0000" + (mails.length - 1) + "\u0000"; });
  h = h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|\n)[-*] /g, "$1• ");
  h = h.replace(/(https?:\/\/[^\s<)]+|(?:[a-z0-9-]+\.)?(?:geldhirn|vermieterentlastung|plauschpartner|gehaltshirn)\.de(?:\/[^\s<),]*)?)/g, m => { const c = m.replace(/[.,]$/, ""); const u = c.startsWith("http") ? c : "https://" + c; return `<a href="${u}" target="_blank" rel="noopener">${c}</a>` + m.slice(c.length); });
  return h.replace(/\u0000(\d+)\u0000/g, (_, i) => `<a href="mailto:${mails[i]}">${mails[i]}</a>`); }
function bubble(role, text){ const d = document.createElement("div"); d.className = "gha-m " + (role === "user" ? "du" : "ki"); d.innerHTML = role === "user" ? esc(text) : md(text); verlauf.append(d); verlauf.scrollTop = verlauf.scrollHeight; return d; }
function render(){ verlauf.innerHTML = ""; bubble("assistant", CFG.hallo); msgs.forEach(m => bubble(m.role, m.content));
  chips.innerHTML = ""; if (!msgs.length) (CFG.fragen || []).forEach(f => { const b = document.createElement("button"); b.type = "button"; b.textContent = f; b.onclick = () => senden(f); chips.append(b); }); }
let busy = false;
async function senden(text){
  text = (text || "").trim(); if (!text || busy) return; busy = true; ta.value = "";
  msgs.push({role:"user", content:text}); render(); const t = bubble("assistant", "…"); t.classList.add("gha-tippt"); t.textContent = "schreibt …";
  let a; try { const r = await fetch(API, {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({site: SITE, messages: msgs.slice(-8)})}); const j = await r.json(); a = j.antwort || j.fehler || "Das hat leider nicht geklappt."; }
  catch(e){ a = "Keine Verbindung zum Assistenten. Bitte später nochmal versuchen."; }
  msgs.push({role:"assistant", content:a}); try { sessionStorage.setItem("gha-" + SITE, JSON.stringify(msgs.slice(-20))); } catch(e){}
  busy = false; render();
}
knopf.onclick = () => { win.hidden = false; knopf.hidden = true; render(); setTimeout(() => ta.focus(), 50); };
win.querySelector(".gha-kopf button").onclick = () => { win.hidden = true; knopf.hidden = false; };
form.onsubmit = e => { e.preventDefault(); senden(ta.value); };
ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey){ e.preventDefault(); senden(ta.value); } });
})();
