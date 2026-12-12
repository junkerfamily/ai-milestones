{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ── The Go board ── */
const P = i => 20 + i * 20, board = $("#board"), [tx, ty] = GAME2[36];
const stone = (x, y, black, cls = "") => `<g class="${cls}"><ellipse cx="${P(x) + 1.5}" cy="${P(y) + 2.5}" rx="9.4" ry="9.2" fill="#7a4d12" opacity=".5"/><circle cx="${P(x)}" cy="${P(y)}" r="9.4" fill="url(#${black ? "bk" : "wt"})"/></g>`;
let guess = null, shown = false;
function drawBoard() {
  let s = `<defs><radialGradient id="bk" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6f665d"/><stop offset=".55" stop-color="#17130f"/></radialGradient><radialGradient id="wt" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f1ece2"/><stop offset="1" stop-color="#cfc5b4"/></radialGradient><linearGradient id="wd" x2="1" y2="1"><stop offset="0" stop-color="#f7cf83"/><stop offset="1" stop-color="#e6ab4c"/></linearGradient></defs>
  <rect y="10" width="400" height="402" rx="5" fill="#9c6419"/><rect width="400" height="400" rx="4" fill="url(#wd)"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${22 + i * 45} 0q${i % 2 ? 14 : -12} 200 ${i % 3 * 6 - 4} 400" stroke="#d1933a" stroke-width="${1 + i % 3}" opacity=".35" fill="none"/>`;
  for (let i = 0; i < 19; i++) s += `<path d="M20 ${P(i)}H380M${P(i)} 20V380" stroke="#4d3510" stroke-width="${i % 18 ? .7 : 1.4}"/>`;
  for (const a of [3, 9, 15]) for (const b of [3, 9, 15]) s += `<circle cx="${P(a)}" cy="${P(b)}" r="2.4" fill="#4d3510"/>`;
  GAME2.slice(0, 36).forEach(([x, y], i) => s += stone(x, y, i % 2 == 0));
  if (guess) s += `<circle cx="${P(guess[0])}" cy="${P(guess[1])}" r="8.5" fill="#1f3f8f55" stroke="#1f3f8f" stroke-width="2"/>`;
  if (shown) s += stone(tx, ty, true, "drop") + `<circle cx="${P(tx)}" cy="${P(ty)}" r="14" fill="none" stroke="#c92a1c" stroke-width="3"/>`;
  board.innerHTML = s;
}
function reveal() {
  shown = true; drawBoard();
  const hit = guess && guess[0] == tx && guess[1] == ty;
  const open = hit ? "You found it. Very few would." : guess ? "It went somewhere else entirely." : "There it is, ringed in red.";
  $("#say").innerHTML = `<strong>${open}</strong><p>AlphaGo put the odds of a human playing there at 1 in 10,000. Lee Sedol took an unusually long time to answer. The computer won the game, and people who had studied Go all their lives began learning from it.</p>`;
  $("#reveal").textContent = "Try again";
}
board.onclick = e => {
  if (shown) return;
  const r = board.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(r);
  const x = Math.round((p.x - 20) / 20), y = Math.round((p.y - 20) / 20);
  if (x < 0 || y < 0 || x > 18 || y > 18 || GAME2.slice(0, 36).some(m => m[0] == x && m[1] == y)) return;
  guess = [x, y]; reveal();
};
$("#reveal").onclick = () => {
  if (!shown) return reveal();
  shown = false; guess = null; drawBoard();
  $("#say").innerHTML = `<p class="ask">Black to play. Tap the board where you would go.</p>`; $("#reveal").textContent = "Show me the move";
};
drawBoard();

/* ── One drawing per era ── */
const svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
const art = {
  dream() { // a punch card with a notched corner
    let s = `<path d="M8 26h364v158H8z" fill="#b98a35"/><path d="M22 8H368v166H4V28z" fill="#fffaf0"/>`;
    for (let c = 0; c < 40; c++) for (let r = 0; r < 10; r++) { const on = (c * 7 + r * 13 + c * r) % 11 == 0; s += `<rect x="${16 + c * 8.6}" y="${26 + r * 14}" width="4.4" height="9" fill="${on ? "#17130f" : "#ecd9b0"}"/>`; }
    return svg(376, 190, s);
  },
  games() { // a king in front of a chessboard
    let s = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { const y = 110 + [0, 14, 34, 62][r], y2 = 110 + [14, 34, 62, 100][r], f = v => 1 + (v - 110) / 60, x = (i, v) => 180 + (i - 5) * 36 * f(v); s += `<path d="M${x(c, y)} ${y}H${x(c + 1, y)}L${x(c + 1, y2)} ${y2}H${x(c, y2)}z" fill="${(r + c) % 2 ? "#e9b04f" : "#5a4630"}"/>`; }
    return svg(360, 210, s + `<ellipse cx="200" cy="186" rx="62" ry="9" fill="#17130f" opacity=".5"/><path d="M174 4h12v13h13v12h-13v12h-12V29h-13V17h13zM146 62q34-34 68 0l-14 46h-40zM158 112h44l8 48h-60zM138 162h84v22h-84z" fill="#fff"/><path d="M188 47q16 4 26 15l-14 46h-12zM190 112h12l8 48h-18zM196 162h26v22h-26z" fill="#cfc5b4"/>`);
  },
  see() { // a cat as a computer sees it: a grid of pixels
    const m = ["0100000100", "1210001210", "1221112210", "1222222210", "1242224210", "1222522210", "1122222110", "0112221100", "0012221000"], k = { 1: "#17130f", 2: "#fff", 4: "#1f3f8f", 5: "#c92a1c" };
    let s = ""; m.forEach((l, y) => [...l].forEach((c, x) => { s += `<rect x="${92 + x * 20}" y="${6 + y * 20}" width="18.5" height="18.5" fill="${k[c] || "#d9983a"}"/>`; }));
    return svg(380, 192, s);
  },
  talk() { // a protein helix
    let back = "", front = ""; const n = 64;
    for (let i = 0; i < n; i++) { const a = i / 5.2, x = 14 + i * 5.6, y = 96 + Math.sin(a) * 56, z = Math.cos(a), c = `<circle cx="${x}" cy="${y}" r="${12 + z * 4}" fill="${z > 0 ? (i % 4 ? "#e9b04f" : "#fff") : "#7d93cf"}" stroke="#1f3f8f" stroke-width="1.5"/>`; z > 0 ? front += c : back += c; }
    return svg(380, 192, back + front);
  },
  work() { // dots joined wherever they sit exactly one unit apart
    const u = 38, pts = []; let s = "";
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) pts.push([10 + c * u + (r % 2) * u / 2, 12 + r * u * .866]);
    pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { if (Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - u) < .5) s += `<path d="M${a}L${b}" stroke="#ffc9c2" stroke-width="1.5"/>`; }));
    return svg(384, 190, s + pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${i % 7 == 3 ? "#e9b04f" : "#fff"}"/>`).join(""));
  }
};

/* ── The milestones ── */
const themes = { all: "Everything", games: "Games", language: "Language and thinking", science: "Science and health", making: "Seeing and creating", world: "Out in the world" };
const count = t => ERAS.flatMap(e => e.items).filter(m => t == "all" || m.theme == t).length;
$("#chips").innerHTML = Object.entries(themes).map(([k, v]) => `<button data-t="${k}" aria-pressed="${k == "all"}">${v} (${count(k)})</button>`).join("");
function draw(t) {
  $("#eras").innerHTML = ERAS.map(e => {
    const items = e.items.filter(m => t == "all" || m.theme == t);
    return items.length ? `<section id="${e.id}"><div class="era-head band"><div><p class="yrs">${e.years}</p><h2>${esc(e.name)}</h2><p>${esc(e.note)}</p></div>${art[e.id]()}</div>
    <ol class="list band">${items.map(m => `<li class="${m.sober ? "sober" : ""}"><div class="yr"><span class="stone ${m.sober ? "red" : ""}"></span>${m.year}</div>
      <div><h3>${esc(m.title)}</h3><div class="jump"><span class="was"><span class="vh">Before: </span>${esc(m.before)}</span><span class="now"><span class="vh">After: </span>${esc(m.after)}</span></div></div>
      <div><p>${esc(m.text)}</p><p class="catch"><b>The catch:</b> ${esc(m.catch)}</p><p class="src"><a href="${esc(m.src[1])}" target="_blank" rel="noopener">${esc(m.src[0])}</a></p></div></li>`).join("")}</ol></section>` : "";
  }).join("");
}
$("#chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll("#chips button").forEach(x => x.setAttribute("aria-pressed", x == b)); draw(b.dataset.t); };
draw("all");

/* ── The working week ── */
$("#cal").innerHTML = ["Mon", "Tue", "Wed", "Thu", "Fri"].map(d => `<div><h4>${d}</h4>${"<i></i>".repeat(32)}</div>`).join("");
const cells = [...document.querySelectorAll("#cal i")];
const showWeek = () => {
  const h = HORIZON[$("#model").value];
  cells.forEach((c, i) => c.style.setProperty("--f", Math.max(0, Math.min(1, h.min / 15 - i)) * 100 + "%"));
  $("#job").innerHTML = `<p>${h.when}, ${h.name}</p><b>${h.say}</b><p>${h.like}</p>`;
  $("#model").setAttribute("aria-valuetext", `${h.name}, ${h.say}`); $("#cal").setAttribute("aria-label", `${h.say} of a 40-hour working week filled in`);
};
$("#model").oninput = showWeek; showWeek();

/* ── ELIZA ── */
const flip = s => s.replace(/\b(i am|i'm|i was|i|me|my|mine|myself|you are|you're|you|your|yours)\b/gi, w => ({ "i am": "you are", "i'm": "you are", "i was": "you were", i: "you", me: "you", my: "your", mine: "yours", myself: "yourself", "you are": "I am", "you're": "I am", you: "me", your: "my", yours: "mine" }[w.toLowerCase()]));
const rules = [
  [/\b(?:hello|hi|hey)\b/i, ["How do you do. Please state your problem."]],
  [/\bi need (.+)/i, ["Why do you need $?", "Would it really help you to get $?"]],
  [/\bi (?:want|wish) (.+)/i, ["What would it mean to you if you got $?", "Suppose you got $ soon?"]],
  [/\bi(?:'m| am) (.+)/i, ["How long have you been $?", "Do you believe it is normal to be $?", "Did you come to me because you are $?"]],
  [/\bi feel (.+)/i, ["Do you often feel $?", "Tell me more about such feelings."]],
  [/\bi (?:can't|cannot) (.+)/i, ["How do you know you can't $?", "Perhaps you could $ if you tried."]],
  [/\bbecause (.+)/i, ["Is that the real reason?", "Does that reason explain anything else?"]],
  [/\b(?:mother|mom|mum|father|dad|sister|brother|wife|husband|son|daughter|family)\b/i, ["Tell me more about your family.", "Who else in your family comes to mind?"]],
  [/\b(?:computer|machine|robot|ai)s?\b/i, ["Do computers worry you?", "What do you think machines have to do with your problem?"]],
  [/\byou are (.+)/i, ["What makes you think I am $?"]], [/\bare you (.+)/i, ["Why are you interested in whether I am $?"]],
  [/\bmy (.+)/i, ["Your $?", "Why do you say your $?"]], [/\b(?:sorry)\b/i, ["Please don't apologize."]],
  [/\b(?:yes)\b/i, ["You seem quite sure."]], [/\b(?:no)\b/i, ["Why not?", "Are you saying no just to be negative?"]], [/\?$/, ["Why do you ask?", "What answer would please you most?"]],
  [/./, ["Please go on.", "I see. What does that suggest to you?", "Can you elaborate on that?", "I am not sure I understand you fully."]]
], turn = new Map();
const put = (t, me) => { const p = document.createElement("p"); if (me) p.className = "me"; p.textContent = (me ? "YOU: " : "ELIZA: ") + t; $("#log").append(p); $("#log").scrollTop = 1e6; };
put("How do you do. Please tell me your problem.");
$("#chat").onsubmit = e => {
  e.preventDefault(); const v = $("#line").value.trim(); if (!v) return; $("#line").value = ""; put(v, true);
  const clean = v.replace(/’/g, "'"), [re, out] = rules.find(r => r[0].test(clean)), n = turn.get(re) || 0; turn.set(re, n + 1);
  const bit = flip((clean.match(re)[1] || "").replace(/[.!?]+$/, ""));
  setTimeout(() => put(out[n % out.length].replace("$", () => bit)), 450);
};

/* ── Guess the year ── */
const pool = ERAS.flatMap(e => e.items); let round, off, set;
const lo = 1950, hi = 2026;
function start() { set = [...pool].map(m => [Math.random(), m]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(a => a[1]); round = 0; off = 0; ask(); }
function ask() {
  const m = set[round];
  $("#q").innerHTML = `<p>${round + 1} of 5</p><h3>${esc(m.title)}</h3><output id="yv" for="yr">1990</output><label class="vh" for="yr">Your guess</label><input type="range" id="yr" min="${lo}" max="${hi}" value="1990"><div class="ends"><span>${lo}</span><span>${hi}</span></div><div class="row"><button class="btn" id="lock">Lock it in</button></div>`;
  $("#yr").oninput = e => $("#yv").textContent = e.target.value;
  $("#lock").onclick = () => {
    const d = Math.abs($("#yr").value - m.year); off += d;
    $("#q").innerHTML = `<p>You said ${$("#yr").value}. It was</p><output>${m.year}</output><h3>${d == 0 ? "Spot on." : d == 1 ? "One year out." : d + " years out."}</h3><p>${esc(m.text)}</p><div class="row"><button class="btn" id="next">${round < 4 ? "Next one" : "See my score"}</button></div>`;
    $("#next").onclick = () => ++round < 5 ? ask() : end(); $("#next").focus({ preventScroll: true });
  };
}
function end() {
  const a = off / 5;
  $("#q").innerHTML = `<p>On average you were out by</p><output>${a.toFixed(1)} years</output><h3>${a < 3 ? "You have been paying attention." : a < 9 ? "A good feel for it." : "AI history surprises almost everyone."}</h3><div class="row"><button class="btn" id="again">Play again</button></div>`;
  $("#again").onclick = start;
}
start();
}
