/* Standalone viewer. The archive contains original move records and no engine. */
"use strict";
(() => {
  const games = window.ROOKLINE_GAMES;
  const $ = id => document.getElementById(id);
  const names = {C:"R15 Lab", P:"Bastion", E:"Evolution", S:"Stockfish 19"};
  const pieces = {p:"pawn", k:"king", q:"queen", r:"rook", b:"bishop", n:"knight"};
  const shapes = {
    p: '<path d="M12 35Q13 29 19 24Q15 21 16 15C16 5 32 5 32 15Q33 21 29 24Q35 29 36 35Z"/>',
    r: '<path d="M10 7H16V13H21V7H27V13H32V7H38V18L33 22L35 35H13L15 22L10 18Z"/><path d="M15 22H33M12 18H36" fill="none"/>',
    k: '<path d="M24 4V15M19 9H29" stroke-width="3"/><path d="M14 35C11 31 4 23 10 18Q15 14 20 19Q18 14 24 13Q30 14 28 19Q33 14 38 18C44 23 37 31 34 35Z"/><path d="M14 30Q24 27 34 30M20 19L24 26L28 19" fill="none"/>',
    q: '<path d="M13 35L7 14L18 23L16 9L24 22L32 9L30 23L41 14L35 35Z"/><path d="M13 30Q24 27 35 30" fill="none"/><circle cx="7" cy="13" r="2.6"/><circle cx="16" cy="8" r="2.6"/><circle cx="32" cy="8" r="2.6"/><circle cx="41" cy="13" r="2.6"/>',
    b: '<circle cx="24" cy="7" r="3"/><path d="M16 30C9 23 16 15 24 9C32 15 39 23 32 30L35 35H13Z"/><path d="M16 30H32M21 22L29 14" fill="none" stroke-width="2.7"/>',
    n: '<path d="M12 35Q17 28 24 23L19 22L12 26L7 22L12 15L18 11L17 5L24 9L28 6Q39 14 36 35Z"/><path d="M27 12Q35 20 31 30" fill="none"/><circle cx="17" cy="16" r="1" />'
  };
  function icon(p) {
    const light = p === p.toUpperCase();
    const fill = light ? "#fffdf1" : "#19292f";
    const line = light ? "#223136" : "#e4ead9";
    return '<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" stroke="' +
      line + '" fill="' + fill + '" stroke-width="' + (light ? 2 : 1.65) + '">' +
      shapes[p.toLowerCase()] + '<path d="M12 35H36L39 41H9Z"/></svg>';
  }

  const state = {flipped:false, ply:0};
  function outcome(g) {
    if (g.result === "1/2-1/2") return "draw";
    return g.sides[g.result === "1-0" ? 0 : 1] === g.id[3] ? "win" : "loss";
  }
  function list() {
    const pair = $("pair").value;
    const pool = games.filter(g => g.id.slice(3,5) === pair);
    const n = k => pool.filter(g => outcome(g) === k).length;
    $("summary").textContent = names[pair[0]] + " · " + n("win") + " W / " + n("draw") + " D / " +
      n("loss") + " L · " + (100 * (n("win") + n("draw") / 2) / pool.length).toFixed(0) + "% score";
    for (const opt of $("outcome").options) opt.disabled = opt.value !== "all" && !n(opt.value);
    if ($("outcome").selectedOptions[0].disabled) $("outcome").value = "all";
    const chosen = $("outcome").value;
    $("game").replaceChildren();
    for (const g of pool) {
      if (chosen !== "all" && outcome(g) !== chosen) continue;
      const label = g.id.slice(0,2) + " · " + g.eco + " · " + names[g.sides[0]] + " – " +
        names[g.sides[1]] + " · " + g.result;
      $("game").add(new Option(label, g.id));
    }
  }
  function player(side, slot) {
    const g = state.g;
    $(slot).textContent = names[g.sides[side]] + (side ? " · Black" : " · White");
    $(slot).className = side ? "" : "white";
    let i = state.ply - 17;
    if ((i & 1) !== side) i--;
    const ms = i < 0 ? 4000 : g.ms[i];
    const clock = $(slot+"Time");
    clock.textContent = (ms / 1000).toFixed(3);
    clock.classList.toggle("active", state.ply >= 16 && state.ply < state.san.length && side === state.ply % 2);
    if (state.ply === state.san.length && g.termination === "TIME_FORFEIT" && side === state.ply % 2)
      clock.textContent = "Flag";
  }
  function draw(ply) {
    const {positions, uci, san, flipped, g} = state;
    const p = Math.max(0,Math.min(ply,san.length));
    state.ply = p;
    const touched = p ? [ChessReplay.index(uci[p-1]), ChessReplay.index(uci[p-1].slice(2))] : [];
    const desc = [];
    let html = "";
    for (let i=0;i<64;i++) {
      const k = flipped ? 63-i : i, name = ChessReplay.name(k), piece = positions[p][k];
      const dark = (Math.floor(i / 8) + i % 8) % 2;
      html += '<div class="square' + (dark ? " dark" : "") + (touched.includes(k) ? " last" : "") + '">';
      if (i % 8 === 0) html += "<b>" + name[1] + "</b>";
      if (i >= 56) html += "<i>" + name[0] + "</i>";
      if (piece !== ".") {
        desc.push((piece === piece.toUpperCase() ? "White " : "Black ") + pieces[piece.toLowerCase()] + " " + name);
        html += icon(piece);
      }
      html += "</div>";
    }
    $("board").innerHTML = html;
    $("board").setAttribute("aria-label",desc.join(", "));
    player(flipped ? 0 : 1,"far");
    player(flipped ? 1 : 0,"near");
    $("position").textContent = p === 0 ? "Initial position" : Math.ceil(p/2) +
      (p % 2 ? ". " : "... ") + san[p-1] + " · " + (p < 16 ? "Opening" : p === 16 ? "End of opening" :
      p === san.length ? "Game over" : (p % 2 ? "Black" : "White") + " to move");
    $("seek").value = p;
    $("first").disabled = $("prev").disabled = !p;
    $("last").disabled = $("next").disabled = p === san.length;
    const box = $("moves");
    const previous = box.querySelector("[aria-current]");
    if (previous) previous.removeAttribute("aria-current");
    const current = state.buttons[p - 1];
    if (current) {
      current.setAttribute("aria-current","true");
      const offset = current.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (offset < 5 || offset > box.clientHeight - 38) box.scrollTop += offset - box.clientHeight / 2 + 16;
    } else box.scrollTop = 0;
    const hash = "#" + g.id + "/" + p;
    if (location.hash !== hash) {
      try { history.replaceState(null,"",hash); } catch (_) { /* file URL restrictions */ }
    }
  }
  function load(ply = 16) {
    const g = games.find(v => v.id === $("game").value);
    state.g = g;
    state.uci = g.uci.split(" ");
    state.san = g.san.split(" ");
    state.positions = ChessReplay.frames(state.uci);
    state.buttons = [];
    $("seek").max = state.san.length;
    $("result").textContent = g.result;
    $("reason").textContent = g.termination.replaceAll("_"," ").toLowerCase();
    $("moves").replaceChildren();
    let row;
    state.san.forEach((m, i) => {
      if (i % 2 === 0) {
        row = document.createElement("div");
        row.className = "turn";
        const number = document.createElement("small");
        number.textContent = (i / 2 + 1) + ".";
        row.append(number);
        $("moves").append(row);
      }
      const b = document.createElement("button");
      b.textContent = m;
      b.onclick = () => draw(i+1);
      row.append(b);
      state.buttons.push(b);
    });
    const headers = {Event:"Rookline Round 20",Site:"Local",Date:"2026.12.??",Round:g.id,
      White:"" + (g.sides[0]==="S" ? "" : "Rookline ") + names[g.sides[0]],
      Black:"" + (g.sides[1]==="S" ? "" : "Rookline ") + names[g.sides[1]],
      Result:g.result,ECO:g.eco,TimeControl:"4+0.04",Termination:g.termination};
    const moves = state.san.map((s,i) => (i%2 ? "" : (i/2+1)+". ") + s +
      (i < 16 ? "" : " { [%clk 0:00:" + (g.ms[i-16]/1000).toFixed(3).padStart(6,"0") + "] }"));
    const pgn = Object.entries(headers).map(([k,v]) => '['+k+' "' + v + '"]').join("\n") +
      "\n\n" + moves.join(" ") + " " + g.result + "\n";
    if (state.url) URL.revokeObjectURL(state.url);
    state.url = URL.createObjectURL(new Blob([pgn], {type:"application/x-chess-pgn"}));
    $("save").href = state.url;
    $("save").download = "Rookline-" + g.id + ".pgn";
    draw(ply);
  }
  function route() {
    const [id, pos] = location.hash.slice(1).split("/");
    const g = games.find(v => v.id === id);
    $("pair").value = g ? g.id.slice(3,5) : "CS";
    $("outcome").value = "all";
    list();
    if (g) $("game").value = g.id;
    load(g && /^\d+$/.test(pos || "") ? Number(pos) : 16);
  }
  function step(delta) {draw(state.ply + delta)}
  $("first").onclick = () => draw(0);
  $("prev").onclick = () => step(-1);
  $("start").onclick = () => draw(16);
  $("next").onclick = () => step(1);
  $("last").onclick = () => draw(state.san.length);
  $("flip").onclick = () => {state.flipped = !state.flipped; draw(state.ply)};
  $("seek").oninput = e => draw(+e.target.value);
  $("pair").onchange = () => { $("outcome").value="all"; list(); load() };
  $("outcome").onchange = () => {list(); load()};
  $("game").onchange = () => load();
  $("returnGame").onclick = () => {
    const id = state.g.id;
    $("outcome").value = "all";
    list();
    $("game").value = id.slice(0,-1) + (id.endsWith("1") ? "0" : "1");
    load();
  };
  document.addEventListener("keydown", e => {
    if (/^(SELECT|INPUT)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    const action = {ArrowLeft:"prev", ArrowRight:"next", Home:"first", End:"last", f:"flip", F:"flip"}[e.key];
    if (action) {e.preventDefault(); $(action).click()}
  });
  window.addEventListener("hashchange", route);
  route();
})();
