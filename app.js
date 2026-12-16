'use strict';
/* ================= SUECA ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = n => Math.floor(Math.random() * n);
const uid = () => Math.random().toString(36).slice(2, 9);

const SUITS = [{ s: '♥', red: true }, { s: '♦', red: true }, { s: '♠', red: false }, { s: '♣', red: false }];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

const CARDS = {
  A:  { title: 'DISTRIBUI 1', kind: 'give', n: 1, band: 'y', text: 'Escolhe quem toma <b>1 shot</b>.' },
  2:  { title: 'DISTRIBUI 2', kind: 'give', n: 2, band: 'y', text: '<b>2 shots</b>. Pra uma ou duas pessoas.' },
  3:  { title: 'DISTRIBUI 3', kind: 'give', n: 3, band: 'y', text: '<b>3 shots</b>. Divide ou dá tudo pra alguém.' },
  4:  { title: 'BEBE AÍ', kind: 'self', band: 'r', text: 'Você mesmo toma <b>1 shot</b>.' },
  5:  { title: 'JOGO DA MEMÓRIA', kind: 'game', text: 'Você fala uma palavra. O próximo repete e soma outra. Errou ou travou: <b>bebe</b>.', note: '"jacaré" → "jacaré televisão" → "jacaré televisão brigadeiro"…' },
  6:  { title: 'CS COMPOSTO', kind: 'cs', band: 'r', text: 'A partir de agora ninguém fala palavra que começa com <b>C</b> ou <b>S</b>, nem palavra composta. Errou: <b>bebe</b>.', note: 'Modo extremo: proibido qualquer palavra que TENHA C ou S. "massa", "cansado"…' },
  7:  { title: 'JOGO DO PI', kind: 'game', text: 'Contem em voz alta. Múltiplo de 3, ou número que começa/termina com 3 → fala <b>"PI"</b>. Errou ou demorou: <b>bebe</b>.', note: 'Quem puxou pode trocar o 3 pelo 4.' },
  8:  { title: 'REGRA GERAL', kind: 'rule', band: 'y', text: 'Cria uma regra pra todo mundo. Vale até sair outro 8. Quebrou: <b>bebe</b>.', note: 'Ex: "não pode falar shot", "quem bebe dança antes".' },
  9:  { title: 'CONTINÊNCIA', kind: 'nine', text: 'Guarda essa carta. Quando quiser, mão na testa, bem discreto. O último a imitar <b>bebe</b>.', note: 'Quando usar, toca no chip 9 lá em cima.' },
  10: { title: 'PUTINHA', kind: 'pet', band: 'r', text: 'Escolhe sua putinha e dá um nome novo. Chamou pelo nome real: <b>bebe</b>. Cafetão bebeu, putinha bebe junto.', note: 'Virou putinha da própria putinha? Os dois tomam 2 sempre que um beber.' },
  J:  { title: 'VALETE', kind: 'left', text: 'Quem tá à sua <b>esquerda</b> bebe.' },
  Q:  { title: 'DAMA', kind: 'women', band: 'r', text: '<b>Todas as mulheres</b> bebem.' },
  K:  { title: 'REI', kind: 'men', text: '<b>Todos os homens</b> bebem.' },
};

/* ================= ESTADO ================= */
const KEY = 'sueca-v1';
const fresh = () => ({ players: [], turn: 0, r8: null, cs: false, nines: [], pets: [], cards: 0, started: false, muted: false });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const P = id => S.players.find(p => p.id === id);
const nick = id => (S.pets.find(x => x.pet === id) || {}).nick;
const dname = id => nick(id) || (P(id) || {}).name || '?';
const cur = () => S.players[S.turn % S.players.length];
const leftOf = id => { const i = S.players.findIndex(p => p.id === id); return S.players[(i + 1) % S.players.length]; };

/* ================= SOM / VIBRA ================= */
let AC;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, dur, { type = 'square', vol = .06, at = 0, to = 0 } = {}) {
  if (S.muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur = .12, vol = .08, at = 0) {
  if (S.muted) return; const a = ac(); if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = vol;
  s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + at);
}
const sfx = {
  tap: () => tone(520, .05, { type: 'triangle', vol: .05 }),
  swoosh: () => { noise(.18, .07); tone(220, .2, { type: 'sine', vol: .05, to: 660 }); },
  reveal: () => { tone(523, .09, { at: .0 }); tone(659, .09, { at: .07 }); tone(784, .09, { at: .14 }); tone(1047, .22, { at: .21, vol: .07 }); },
  coin: i => { tone(988, .06, { at: i * .07 }); tone(1319, .14, { at: i * .07 + .05 }); },
  bad: () => { tone(300, .25, { type: 'sawtooth', vol: .05, to: 90 }); },
  rule: () => { tone(392, .1); tone(523, .1, { at: .09 }); tone(784, .25, { at: .18, type: 'triangle', vol: .08 }); },
};
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function shake() { const a = $('#app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }

/* ================= PARTÍCULAS ================= */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], raf = 0;
function sizeFx() { const r = devicePixelRatio || 1; cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
sizeFx(); addEventListener('resize', sizeFx);
const COLORS = ['#ffcc2e', '#ff3a3a', '#fff5dc', '#7fb2ff', '#2a5cff'];
function burst(x, y, n = 40, power = 9) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = power * (.35 + Math.random());
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, s: 4 + rand(6), c: COLORS[rand(COLORS.length)], life: 1, d: .012 + Math.random() * .02 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function tick() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .98; p.life -= p.d;
    cx.globalAlpha = Math.max(p.life, 0); cx.fillStyle = p.c;
    cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
  }
  cx.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(tick) : 0;
}
const centerOf = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ================= NAVEGAÇÃO ================= */
let screen = 'home', prev = [];
function go(id, push = true) {
  if (push && id !== screen) prev.push(screen);
  screen = id;
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  (render[id] || (() => {}))();
}
function back() { go(prev.pop() || 'home', false); }
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { sfx.tap(); go(g.dataset.go); }
  if (e.target.closest('[data-back]')) { sfx.tap(); back(); }
});

const render = {};

/* ---------- INÍCIO ---------- */
render.home = () => {
  const can = S.started && S.players.length >= 2;
  $('#btnPlay').textContent = can ? 'CONTINUAR' : 'JOGAR';
  $('#btnNew').hidden = !can;
};
$('#btnPlay').onclick = () => {
  sfx.tap(); ac();
  if (S.started && S.players.length >= 2) go('mesa');
  else if (!S.tutSeen) { tutThen = 'roda'; go('tutorial'); }
  else go('roda');
};

/* ---------- INSTALAR (iPhone) ---------- */
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInstalled = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const needsInstall = isIOS && !isInstalled;
$('#btnSkipInstall').onclick = () => { sfx.tap(); prev = []; go('home', false); };

/* ---------- TUTORIAL ---------- */
let tutThen = null;
const slides = $('#slides');
const tutIdx = () => Math.round(slides.scrollLeft / slides.clientWidth);
function tutUpdate() {
  const i = tutIdx(), n = slides.children.length;
  $$('#dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  $('#btnTutNext').textContent = i >= n - 1 ? (tutThen ? 'BORA JOGAR ▸' : 'ENTENDI ▸') : 'PRÓXIMO ▸';
}
slides.addEventListener('scroll', () => requestAnimationFrame(tutUpdate), { passive: true });
render.tutorial = () => { slides.scrollLeft = 0; tutUpdate(); };
$('#btnTutNext').onclick = () => {
  sfx.tap();
  const i = Math.ceil(slides.scrollLeft / slides.clientWidth - .1), n = slides.children.length;
  if (i < n - 1) { slides.scrollTo({ left: (i + 1) * slides.clientWidth, behavior: 'smooth' }); return; }
  S.tutSeen = true; save();
  if (tutThen) { const t = tutThen; tutThen = null; go(t); } else back();
};
$('#btnNew').onclick = () => {
  confirmSheet('NOVO JOGO?', 'Zera placar e regras. A roda continua.', 'ZERAR', () => { resetGame(); go('roda'); });
};
function resetGame() {
  S.players.forEach(p => p.shots = 0);
  Object.assign(S, { turn: 0, r8: null, cs: false, nines: [], pets: [], cards: 0, started: false });
  save();
}

/* ---------- RODA ---------- */
render.roda = () => {
  const L = $('#rodaList');
  L.innerHTML = S.players.map((p, i) => `
    <div class="prow" data-id="${p.id}">
      <span class="num">${String(i + 1).padStart(2, '0')}</span>
      <input value="${esc(p.name)}" maxlength="14" data-name>
      <button class="gtag ${p.g}" data-g>${p.g === 'f' ? '♀' : '♂'}</button>
      <button class="mini" data-up>▲</button>
      <button class="mini" data-del>✕</button>
    </div>`).join('') || '<p class="hint" style="margin-top:30px">Adiciona a galera aqui embaixo 👇</p>';
  $('#btnStart').disabled = S.players.length < 2;
};
$('#rodaList').addEventListener('input', e => {
  if (!e.target.matches('[data-name]')) return;
  const p = P(e.target.closest('.prow').dataset.id); p.name = e.target.value.trim() || p.name; save();
});
$('#rodaList').addEventListener('click', e => {
  const row = e.target.closest('.prow'); if (!row) return;
  const i = S.players.findIndex(p => p.id === row.dataset.id), p = S.players[i];
  if (e.target.closest('[data-g]')) { p.g = p.g === 'f' ? 'm' : 'f'; sfx.tap(); }
  else if (e.target.closest('[data-up]') && i > 0) { [S.players[i - 1], S.players[i]] = [S.players[i], S.players[i - 1]]; sfx.tap(); }
  else if (e.target.closest('[data-del]')) { removePlayer(p.id); sfx.bad(); }
  else return;
  save(); render.roda();
});
function removePlayer(id) {
  const i = S.players.findIndex(p => p.id === id);
  S.players.splice(i, 1);
  if (i < S.turn) S.turn--;
  if (S.turn >= S.players.length) S.turn = 0;
  S.nines = S.nines.filter(x => x !== id);
  S.pets = S.pets.filter(x => x.pet !== id && x.pimp !== id);
}
function addPlayer(g) {
  const inp = $('#addName'), name = inp.value.trim();
  if (!name) { inp.focus(); return; }
  S.players.push({ id: uid(), name, g, shots: 0 });
  inp.value = ''; save(); render.roda(); sfx.coin(0); buzz(15);
  const L = $('#rodaList'); L.scrollTop = L.scrollHeight;
  inp.focus();
}
$$('[data-addg]').forEach(b => b.onclick = () => addPlayer(b.dataset.addg));
$('#addName').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); if ($('#addName').value.trim()) { $('#addName').blur(); toast('Toca em ♀ ou ♂ pra adicionar'); } }
});
$('#btnStart').onclick = () => {
  if (S.players.length < 2) return;
  const pending = $('#addName').value.trim();
  if (pending) { toast('Toca em ♀ ou ♂ pra adicionar ' + pending); return; }
  S.started = true; save(); sfx.reveal(); buzz(30);
  prev = ['home']; go('mesa', false);
};

/* ---------- MESA ---------- */
render.mesa = () => {
  if (S.players.length < 2) { go('roda', false); return; }
  $('#cardCount').textContent = 'CARTA ' + S.cards;
  $('#turnName').textContent = dname(cur().id);
  $('#btnMute').classList.toggle('off', S.muted);
  $('#btnMute').textContent = S.muted ? '✕' : '♪';
  renderChips(); renderStrip();
};
function renderChips() {
  const c = [];
  if (S.r8) c.push(`<button class="chip y" data-chip="r8"><b>8</b>${esc(S.r8)}</button>`);
  if (S.cs) c.push(`<button class="chip" data-chip="cs"><b>6</b>CS Composto</button>`);
  S.pets.forEach((x, i) => c.push(`<button class="chip r" data-chip="pet" data-i="${i}"><b>10</b>${esc(P(x.pet).name)} é "${esc(x.nick)}" · de ${esc(dname(x.pimp))}</button>`));
  S.nines.forEach((id, i) => c.push(`<button class="chip" data-chip="nine" data-i="${i}"><b>9</b>${esc(dname(id))} tá guardando</button>`));
  $('#chips').innerHTML = c.join('') || '<span class="chip empty">Nenhuma regra ativa</span>';
}
function renderStrip() {
  const max = Math.max(0, ...S.players.map(p => p.shots));
  $('#strip').innerHTML = S.players.map(p => `
    <div class="pl ${p.id === cur().id ? 'turn' : ''} ${max > 0 && p.shots === max ? 'hot' : ''}" data-id="${p.id}">
      <div class="n">${esc(dname(p.id))}</div><div class="s">${p.shots}</div>
    </div>`).join('');
  const t = $('#strip .turn'); if (t) t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}
$('#chips').addEventListener('click', e => {
  const ch = e.target.closest('[data-chip]'); if (!ch) return; sfx.tap();
  const k = ch.dataset.chip, i = +ch.dataset.i;
  if (k === 'nine') {
    const holder = S.nines[i];
    drinkSheet({
      title: 'CONTINÊNCIA!', sub: `${dname(holder)} usou o 9. Quem foi o último?`, label: 'BEBEU ▸',
      onDone: () => { S.nines.splice(i, 1); save(); render.mesa(); },
    });
  } else {
    const msg = k === 'r8' ? 'Tirar a regra do 8?' : k === 'cs' ? 'Desligar o CS Composto?' : 'Acabar com essa putinha?';
    confirmSheet('REMOVER?', msg, 'REMOVER', () => {
      if (k === 'r8') S.r8 = null; else if (k === 'cs') S.cs = false; else S.pets.splice(i, 1);
      save(); render.mesa();
    });
  }
});
$('#btnMute').onclick = () => { S.muted = !S.muted; save(); render.mesa(); sfx.tap(); };
$('#btnMenu').onclick = () => {
  sfx.tap();
  openSheet(`
    <div class="sheet-title">MENU</div>
    <button class="btn blue small" data-m="roda">EDITAR RODA</button>
    <button class="btn blue small" data-m="tutorial">COMO JOGAR</button>
    <button class="btn blue small" data-m="regras">REGRAS</button>
    ${needsInstall ? '<button class="btn blue small" data-m="instalar">INSTALAR NO IPHONE</button>' : ''}
    <button class="btn blue small" data-m="placar">PLACAR</button>
    <button class="btn red small" data-m="novo">NOVO JOGO</button>
    <button class="btn yellow small" data-m="home">INÍCIO</button>`, box => {
    box.onclick = e => {
      const m = e.target.closest('[data-m]'); if (!m) return; closeSheet(); sfx.tap();
      const v = m.dataset.m;
      if (v === 'novo') confirmSheet('NOVO JOGO?', 'Zera placar e regras. A roda continua.', 'ZERAR', () => { resetGame(); go('roda'); });
      else if (v === 'home') { prev = []; go('home', false); }
      else go(v);
    };
  });
};
$('#btnDrank').onclick = () => { sfx.tap(); drinkSheet({ title: 'QUEM BEBEU?', sub: 'Errou regra, falou nome real, quebrou o 8…', label: 'BEBERAM ▸' }); };

/* ---------- TIRAR CARTA ---------- */
let busy = false;
$('#deck').onclick = () => {
  if (busy || !S.players.length) return; busy = true;
  ac(); sfx.swoosh(); buzz(20);
  const rank = RANKS[rand(13)], suit = SUITS[rand(4)];
  S.cards++; save();
  showCard(rank, suit, cur().id);
};

function cardWidth(compact) {
  const h = innerHeight * (compact ? .4 : .55);
  return Math.round(Math.min(innerWidth * .74, 310, h / 1.4));
}
function showCard(rank, suit, drawer) {
  const C = CARDS[rank], L = $('#cardLayer');
  const compact = ['give', 'self', 'left', 'women', 'men', 'pet', 'rule'].includes(C.kind);
  const cw = cardWidth(compact);
  const col = suit.red ? 'red-s' : '';
  L.innerHTML = `
    <div class="who">${esc(dname(drawer))} tirou</div>
    <div class="flip" style="--cw:${cw}px">
      <div class="flipper">
        <div class="card face">
          <div class="corner tl ${col}">${rank}<br>${suit.s}</div>
          <div class="corner br ${col}">${rank}<br>${suit.s}</div>
          <div class="big ${col}">${rank}</div>
          <div class="band ${C.band || ''}">${C.title}</div>
          <div class="txt">${C.text}</div>
          ${C.note && !compact ? `<div class="note">${C.note}</div>` : ''}
        </div>
        <div class="back"></div>
      </div>
    </div>
    <div class="actions" id="acts"></div>`;
  L.classList.add('open');

  // efeitos imediatos da carta
  if (C.kind === 'cs') S.cs = true;
  if (C.kind === 'nine') S.nines.push(drawer);
  save();

  setTimeout(() => {
    const [x, y] = centerOf($('.flipper', L));
    burst(x, y, 46, 10); shake(); buzz([30, 40, 60]);
    if (['self', 'left', 'women', 'men'].includes(C.kind)) sfx.bad(); else sfx.reveal();
  }, 430);

  const A = $('#acts', L);
  const next = () => endTurn();
  const left = leftOf(drawer);

  switch (C.kind) {
    case 'give':
      A.innerHTML = `<div class="lbl">${esc(dname(drawer))} distribui ${C.n} · toca nos nomes</div><div id="dp"></div>`;
      drinkPanel($('#dp', A), { quota: C.n, label: 'PRONTO ▸', onConfirm: t => { endTurn(t); } });
      break;
    case 'self':
      A.innerHTML = `<div class="lbl">quem bebe</div><div id="dp"></div>`;
      drinkPanel($('#dp', A), { preset: { [drawer]: 1 }, label: 'BEBEU ▸', onConfirm: endTurn });
      break;
    case 'left':
      A.innerHTML = `<div class="lbl">à esquerda de ${esc(dname(drawer))}</div><div id="dp"></div>`;
      drinkPanel($('#dp', A), { preset: { [left.id]: 1 }, label: 'BEBEU ▸', onConfirm: endTurn });
      break;
    case 'women': case 'men': {
      const g = C.kind === 'women' ? 'f' : 'm', pre = {};
      S.players.filter(p => p.g === g).forEach(p => pre[p.id] = 1);
      A.innerHTML = `<div class="lbl">quem bebe · toca pra ajustar</div><div id="dp"></div>`;
      drinkPanel($('#dp', A), { preset: pre, label: 'BEBERAM ▸', onConfirm: endTurn });
      break;
    }
    case 'game': case 'cs': case 'nine':
      A.innerHTML = C.kind === 'nine'
        ? `<button class="btn yellow" id="nx">GUARDEI ▸</button>`
        : `<div class="row2"><button class="btn red small" id="err">QUEM ERROU?</button><button class="btn yellow small" id="nx">PRÓXIMA ▸</button></div>`;
      $('#nx', A).onclick = () => { sfx.tap(); next(); };
      if ($('#err', A)) $('#err', A).onclick = () => { sfx.tap(); drinkSheet({ title: 'QUEM ERROU?', label: 'BEBEU ▸', onDone: next }); };
      break;
    case 'rule':
      A.innerHTML = `
        <div class="lbl">${S.r8 ? 'troca a regra: "' + esc(S.r8) + '"' : 'a regra nova'}</div>
        <input class="field" id="r8" maxlength="60" placeholder="Ex: proibido falar shot" enterkeyhint="done">
        <div class="row2"><button class="btn blue small" id="skip">PULAR</button><button class="btn yellow small" id="ok">VALENDO ▸</button></div>`;
      $('#skip', A).onclick = () => { sfx.tap(); next(); };
      $('#ok', A).onclick = () => {
        const v = $('#r8', A).value.trim();
        if (!v) { $('#r8', A).focus(); return; }
        S.r8 = v; save(); sfx.rule(); buzz(40); next(true);
      };
      break;
    case 'pet': {
      let pick = null;
      A.innerHTML = `
        <div class="lbl">escolhe a putinha</div>
        <div class="pgrid" id="pg">${S.players.filter(p => p.id !== drawer).map(p => `<button class="pbtn" data-id="${p.id}"><span>${esc(dname(p.id))}</span></button>`).join('')}</div>
        <input class="field" id="nk" maxlength="16" placeholder="Nome novo..." enterkeyhint="done">
        <div class="row2"><button class="btn blue small" id="skip">PULAR</button><button class="btn yellow small" id="ok">FECHADO ▸</button></div>`;
      $('#pg', A).onclick = e => {
        const b = e.target.closest('.pbtn'); if (!b) return; sfx.tap();
        pick = b.dataset.id; $$('.pbtn', A).forEach(x => x.classList.toggle('sel', x === b));
      };
      $('#skip', A).onclick = () => { sfx.tap(); next(); };
      $('#ok', A).onclick = () => {
        const v = $('#nk', A).value.trim();
        if (!pick) { toast('Escolhe quem vai ser'); return; }
        if (!v) { $('#nk', A).focus(); return; }
        S.pets = S.pets.filter(x => x.pet !== pick);
        S.pets.push({ pimp: drawer, pet: pick, nick: v });
        save(); sfx.rule(); buzz(40); next(true);
      };
      break;
    }
  }
}

function endTurn(total, rulePop) {
  const L = $('#cardLayer');
  L.classList.remove('open'); L.innerHTML = '';
  S.turn = (S.turn + 1) % S.players.length;
  save(); render.mesa(); busy = false;
  if (total && typeof total === 'object') giveShots(total);
  if (rulePop === true || total === true) $$('#chips .chip').forEach(c => c.classList.add('pop'));
}

/* ---------- SHOTS ---------- */
// cadeia da putinha: cafetão bebeu → putinha bebe junto; dupla mútua → os dois tomam 2
function chain(base) {
  const total = { ...base }, extra = {}, why = {};
  for (let guard = 0, changed = true; changed && guard < 30; guard++) {
    changed = false;
    for (const pr of S.pets) {
      const mutual = S.pets.some(q => q.pimp === pr.pet && q.pet === pr.pimp);
      const a = total[pr.pimp] || 0, b = total[pr.pet] || 0;
      if (mutual) {
        if (a > 0 || b > 0) for (const id of [pr.pimp, pr.pet]) {
          if ((total[id] || 0) < 2) { extra[id] = (extra[id] || 0) + 2 - (total[id] || 0); total[id] = 2; why[id] = 'dupla mútua: 2 shots'; changed = true; }
        }
      } else if (a > b) {
        extra[pr.pet] = (extra[pr.pet] || 0) + a - b; total[pr.pet] = a; why[pr.pet] = 'putinha de ' + dname(pr.pimp); changed = true;
      }
    }
  }
  return { total, extra, why };
}

function drinkPanel(host, { preset = {}, quota = 0, label = 'BEBERAM ▸', onConfirm, onCancel }) {
  const sel = { ...preset };
  const draw = () => {
    const { extra, why } = chain(sel);
    const given = Object.values(sel).reduce((a, b) => a + b, 0);
    host.innerHTML = `
      ${quota ? `<div class="quota" style="margin-bottom:10px">${given}/${quota} SHOTS</div>` : ''}
      <div class="pgrid">${S.players.map(p => `
        <button class="pbtn ${sel[p.id] ? 'on' : ''}" data-id="${p.id}"><span>${esc(dname(p.id))}</span>
          ${sel[p.id] ? `<i>${sel[p.id]}</i><em data-minus="${p.id}">−</em>` : ''}</button>`).join('')}</div>
      ${Object.keys(extra).length ? `<div class="extras" style="margin-top:12px">${Object.entries(extra).map(([id, n]) => `<div>+${n} <b>${esc(dname(id))}</b> · ${esc(why[id])}</div>`).join('')}</div>` : ''}
      <div class="row2" style="margin-top:14px">
        ${onCancel ? '<button class="btn blue small" data-cancel>VOLTAR</button>' : ''}
        <button class="btn yellow small shine" data-ok>${given ? label : 'NINGUÉM ▸'}</button>
      </div>`;
  };
  host.onclick = e => {
    const m = e.target.closest('[data-minus]');
    if (m) { const id = m.dataset.minus; if (--sel[id] <= 0) delete sel[id]; sfx.tap(); draw(); return; }
    const b = e.target.closest('.pbtn');
    if (b) { const id = b.dataset.id; sel[id] = (sel[id] || 0) + 1; sfx.coin(0); buzz(10); draw(); return; }
    if (e.target.closest('[data-cancel]')) { sfx.tap(); onCancel(); return; }
    if (e.target.closest('[data-ok]')) onConfirm(chain(sel).total);
  };
  draw();
}

function drinkSheet({ title, sub = '', label, onDone }) {
  openSheet(`<div class="sheet-title">${esc(title)}</div>${sub ? `<div class="sheet-sub">${esc(sub)}</div>` : ''}<div id="sdp"></div>`, box => {
    drinkPanel($('#sdp', box), {
      label,
      onCancel: closeSheet,
      onConfirm: t => { closeSheet(); if (onDone) onDone(); giveShots(t); },
    });
  });
}

function giveShots(total) {
  const list = Object.entries(total).filter(([id, n]) => n > 0 && P(id));
  if (!list.length) return;
  list.forEach(([id, n]) => P(id).shots += n);
  save();
  if (screen === 'mesa') { renderStrip(); renderChips(); }
  list.forEach(([id, n], i) => setTimeout(() => {
    sfx.coin(0); buzz(25);
    const el = $(`#strip .pl[data-id="${id}"]`); if (!el) return;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    const [x, y] = centerOf(el);
    const f = document.createElement('div'); f.className = 'plus'; f.textContent = '+' + n;
    f.style.left = x + 'px'; f.style.top = (y - 30) + 'px'; $('#app').appendChild(f);
    setTimeout(() => f.remove(), 1000);
    burst(x, y - 10, 14, 5);
  }, 140 * i));
  if (list.length > 2) setTimeout(shake, 140 * list.length);
}

/* ---------- PLACAR ---------- */
render.placar = () => {
  const ps = [...S.players].sort((a, b) => b.shots - a.shots);
  const tot = ps.reduce((a, p) => a + p.shots, 0), max = Math.max(1, ...ps.map(p => p.shots));
  $('#stats').textContent = `${S.cards} cartas · ${tot} shots`;
  if (!ps.length) { $('#rank').innerHTML = ''; return; }
  const [L, ...rest] = ps;
  const titles = L.g === 'f' ? ['Rainha da noite', 'Lenda viva', 'Fígado de aço'] : ['Rei da noite', 'Lenda viva', 'Fígado de aço'];
  $('#rank').innerHTML = `
    <div class="lead shine"><div class="crown">♛</div>
      <div><div class="nm">${esc(dname(L.id))}</div><div class="tt">${L.shots ? titles[S.cards % 3] : 'Ninguém bebeu ainda'}</div></div>
      <div class="sc">${L.shots}</div></div>
    ${rest.map((p, i) => `<div class="rrow"><span class="pos">${i + 2}</span><span class="nm">${esc(dname(p.id))}</span>
      <div class="bar"><i style="width:${p.shots / max * 100}%;animation-delay:${i * .06}s"></i></div><span class="sc">${p.shots}</span></div>`).join('')}`;
  if (L.shots) setTimeout(() => { const [x, y] = centerOf($('.lead')); burst(x, y, 30, 8); sfx.reveal(); }, 250);
};
$('#btnZerar').onclick = () => confirmSheet('ZERAR PLACAR?', 'Todo mundo volta pra zero shots.', 'ZERAR', () => {
  S.players.forEach(p => p.shots = 0); S.cards = 0; save(); render.placar();
});

/* ---------- REGRAS ---------- */
render.regras = () => {
  $('#regrasList').innerHTML = RANKS.map((r, i) => {
    const C = CARDS[r];
    return `<div class="rg"><div class="mc ${i % 2 ? '' : 'r'}">${r}</div>
      <div><h3>${C.title}</h3><p>${C.text.replace(/<\/?b>/g, '')}</p>${C.note ? `<small>${C.note}</small>` : ''}</div></div>`;
  }).join('');
};

/* ---------- SHEET / TOAST ---------- */
function openSheet(html, bind) {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sheet-bg"></div><div class="sheet-box">${html}</div>`;
  sh.classList.add('open');
  $('.sheet-bg', sh).onclick = closeSheet;
  bind && bind($('.sheet-box', sh));
}
function closeSheet() { const sh = $('#sheet'); sh.classList.remove('open'); sh.innerHTML = ''; }
function confirmSheet(title, msg, okLabel, onOk) {
  sfx.tap();
  openSheet(`<div class="sheet-title">${esc(title)}</div><div class="sheet-sub">${esc(msg)}</div>
    <div class="row2"><button class="btn blue small" data-no>VOLTAR</button><button class="btn red small" data-yes>${esc(okLabel)}</button></div>`, box => {
    $('[data-no]', box).onclick = () => { sfx.tap(); closeSheet(); };
    $('[data-yes]', box).onclick = () => { closeSheet(); sfx.bad(); buzz(40); onOk(); };
  });
}
let toastT;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; $('#app').appendChild(t);
    Object.assign(t.style, { position: 'absolute', left: '50%', bottom: 'calc(env(safe-area-inset-bottom,0px) + 100px)', transform: 'translateX(-50%)', zIndex: 95,
      background: 'var(--yellow)', color: 'var(--ink)', border: '3px solid var(--ink)', borderRadius: '10px', padding: '10px 14px', fontWeight: 900,
      boxShadow: '0 4px 0 var(--ink)', whiteSpace: 'nowrap', transition: 'opacity .2s' }); }
  t.textContent = msg; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 2000);
}

/* ---------- INÍCIO ---------- */
go(needsInstall ? 'instalar' : 'home', false);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
