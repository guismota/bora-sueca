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
const fresh = () => ({ players: [], turn: 0, r8: null, cs: false, nines: [], pets: [], cards: 0, started: false, muted: false, hist: [], custom: {} });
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
  laugh: () => { for (let i = 0; i < 6; i++) { const f = 560 - i * 30 + (i % 2) * 70; tone(f, .07, { type: 'square', vol: .05, at: i * .11, to: f * .7 }); noise(.04, .03, i * .11); } },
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
  if (typeof rTimer !== 'undefined') clearTimeout(rTimer);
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
  Object.assign(S, { turn: 0, r8: null, cs: false, nines: [], pets: [], cards: 0, started: false, hist: [], stats: null, streak: {}, startedAt: null });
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
  S.started = true; S.startedAt = S.startedAt || Date.now(); save(); sfx.reveal(); buzz(30);
  prev = ['home']; go('mesa', false);
};

/* ---------- MESA ---------- */
render.mesa = () => {
  if (S.players.length < 2) { go('roda', false); return; }
  $('#cardCount').textContent = 'CARTA ' + S.cards + ' ▾';
  keepAwake();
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
      snap();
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
    <button class="btn yellow small" data-m="retro">FIM DA NOITE · RETROSPECTIVA</button>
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

/* ---------- DESFAZER ---------- */
const undoStack = [];
function snap() {
  const c = JSON.parse(JSON.stringify(S)); delete c.muted;
  undoStack.push(JSON.stringify(c)); if (undoStack.length > 25) undoStack.shift();
}
function undo() {
  if (!undoStack.length) { toast('Nada pra desfazer'); return; }
  const muted = S.muted;
  S = Object.assign(fresh(), JSON.parse(undoStack.pop()), { muted });
  save(); render.mesa(); sfx.swoosh(); buzz(20); toast('DESFEITO ↶');
}
$('#btnUndo').onclick = () => { sfx.tap(); undo(); };

/* ---------- TELA SEMPRE ACESA ---------- */
let wl = null;
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && !wl && document.visibilityState === 'visible') {
      wl = await navigator.wakeLock.request('screen');
      wl.addEventListener('release', () => { wl = null; });
    }
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });

/* ---------- ÚLTIMAS CARTAS ---------- */
$('#cardCount').onclick = () => {
  sfx.tap();
  const h = S.hist || [];
  openSheet(`<div class="sheet-title">ÚLTIMAS CARTAS</div>
    ${h.length ? `<div class="hist">${h.map(x => `
      <div class="hrow"><span class="mc ${x.red ? 'r' : ''}">${x.r}<small>${x.s}</small></span>
        <div><b>${esc(card(x.r).title)}</b><small>${esc(x.by)} tirou</small></div></div>`).join('')}</div>`
      : '<div class="sheet-sub">Nenhuma carta ainda.</div>'}
    <button class="btn blue small" data-c>FECHAR</button>`, box => { $('[data-c]', box).onclick = closeSheet; });
};

/* ---------- ZOEIRA ---------- */
const ZOE = {
  self: ['SE FUDEU KKKKK', 'BEBE AÍ, OTÁRIO', 'O UNIVERSO TE ODEIA', 'KKKKKKK SÓ VOCÊ', 'SEM CHORO, PORRA', 'AUTOGOL KKKK', 'TOMA, BURRO', 'DEUS TÁ RINDO DE TU'],
  left: ['SOBROU PRO VIZINHO KKKK', 'SENTOU NO LUGAR ERRADO', 'AZAR O SEU, PARÇA', 'A CULPA É DE QUEM SENTOU AÍ'],
  women: ['DAMAS PRIMEIRO KKKK', 'BEBE, RAINHA', 'AS MINA BEBE', 'SEM FRESCURA, GATA'],
  men: ['BEBE, REI', 'SAÚDE, MEU REI', 'SEM FRESCURA, PARÇA', 'VIRA, VIRA, VIRA'],
  give: ['HORA DA VINGANÇA', 'ESCOLHE A VÍTIMA', 'PODER NA MÃO', 'QUEM TE DEVE?'],
  game: ['FOCO, BÊBADO', 'QUERO VER AGORA', 'ERROU, BEBEU', 'VAI TRAVAR KKKK'],
  cs: ['CALA A BOCA AGORA KKKK', 'BOA SORTE FALANDO', 'FICOU MUDO, NÉ?'],
  rule: ['VOCÊ MANDA AGORA', 'DITADOR DA RODADA', 'FAZ MALDADE'],
  nine: ['SHHH... GUARDA', 'ESPIÃO ATIVADO', 'NINGUÉM VIU NADA'],
  pet: ['ARRUMOU UMA PUTINHA KKKK', 'CAFETÃO DA NOITE', 'ESCOLHE COM CARINHO'],
};
const LAUGH = ['self', 'left', 'women', 'men'];
const zoe = k => { const a = ZOE[k]; return a ? a[rand(a.length)] : ''; };
const plain = s => String(s).replace(/<\/?b>/g, '');
function card(r) {
  const C = CARDS[r], c = (S.custom || {})[r];
  return c ? { ...C, title: c.title || C.title, text: esc(c.text || plain(C.text)), note: '', edited: true } : C;
}

/* ---------- TIRAR CARTA ---------- */
let busy = false;
$('#deck').onclick = () => {
  if (busy || !S.players.length) return; busy = true;
  ac(); sfx.swoosh(); buzz(20); keepAwake();
  snap();
  const rank = RANKS[rand(13)], suit = SUITS[rand(4)];
  S.cards++; bumpStat(stats().ranks, rank);
  S.hist = [{ r: rank, s: suit.s, red: suit.red, by: dname(cur().id) }, ...(S.hist || [])].slice(0, 30);
  save();
  showCard(rank, suit, cur().id);
};

function cardWidth() {
  const h = innerHeight - 260;
  return Math.round(Math.min(innerWidth * .86, 380, h / 1.4));
}

function sheetInput({ title, sub = '', html, okLabel, onOk }) {
  openSheet(`<div class="sheet-title">${esc(title)}</div>${sub ? `<div class="sheet-sub">${sub}</div>` : ''}${html}
    <div class="row2"><button class="btn blue small" data-c>VOLTAR</button><button class="btn yellow small" data-v>${okLabel}</button></div>`, box => {
    $('[data-c]', box).onclick = () => { sfx.tap(); closeSheet(); };
    $('[data-v]', box).onclick = () => onOk(box);
    const f = $('input', box); if (f && !$('.pgrid', box)) setTimeout(() => f.focus(), 250);
  });
}

function showCard(rank, suit, drawer) {
  const C = card(rank), L = $('#cardLayer');
  const cw = cardWidth();
  const col = suit.red ? 'red-s' : '';
  const z = zoe(C.kind), lol = LAUGH.includes(C.kind);
  L.innerHTML = `
    <div class="who">${esc(dname(drawer))} tirou</div>
    <div class="flip" style="--cw:${cw}px">
      <div class="flipper">
        <div class="card face">
          <div class="corner tl ${col}">${rank}<br>${suit.s}</div>
          <div class="corner br ${col}">${rank}<br>${suit.s}</div>
          <div class="big ${col}">${rank}</div>
          <div class="band ${C.band || ''}">${esc(C.title)}</div>
          <div class="txt">${C.text}</div>
          ${C.note ? `<div class="note">${C.note}</div>` : ''}
        </div>
        <div class="back"></div>
      </div>
      ${z ? `<div class="stamp ${lol ? 'lol' : ''}">${esc(z)}</div>` : ''}
    </div>
    <div class="actions" id="acts"></div>`;
  L.classList.add('open');

  if (C.kind === 'cs') S.cs = true;
  if (C.kind === 'nine') S.nines.push(drawer);
  save();

  setTimeout(() => {
    const [x, y] = centerOf($('.flipper', L));
    burst(x, y, 46, 10); shake(); buzz([30, 40, 60]);
    if (lol) { sfx.bad(); setTimeout(sfx.laugh, 350); } else sfx.reveal();
  }, 430);

  const A = $('#acts', L);
  const next = (pop) => endTurn(pop === true ? true : undefined);

  // carta grande + barra "quem bebe" + botão; ajustar abre gaveta
  const drinkFlow = preset => {
    let sel = { ...preset };
    const draw = () => {
      const { total } = chain(sel);
      const ids = Object.keys(total).filter(id => total[id] > 0 && P(id));
      const names = ids.map(id => dname(id) + (total[id] > 1 ? ' ×' + total[id] : ''));
      A.innerHTML = `
        <button class="who-bar" id="adj"><span class="wb-l">BEBE</span><span class="wb-n">${names.length ? esc(names.join(', ')) : 'Ninguém'}</span><span class="wb-e">AJUSTAR</span></button>
        <button class="btn yellow shine" id="ok">${!ids.length ? 'PRÓXIMA ▸' : ids.length > 1 ? 'BEBERAM ▸' : 'BEBEU ▸'}</button>`;
      $('#adj', A).onclick = () => {
        sfx.tap();
        openSheet(`<div class="sheet-title">QUEM BEBE?</div><div class="sheet-sub">Toca no nome pra somar. No − pra tirar.</div><div id="sdp"></div>`, box => {
          drinkPanel($('#sdp', box), { preset: sel, label: 'OK ▸', okAlways: true, onCancel: closeSheet, onConfirm: (t, base) => { sel = base; closeSheet(); draw(); } });
        });
      };
      $('#ok', A).onclick = () => endTurn(chain(sel).total);
    };
    draw();
  };

  switch (C.kind) {
    case 'self': drinkFlow({ [drawer]: 1 }); break;
    case 'left': drinkFlow({ [leftOf(drawer).id]: 1 }); break;
    case 'women': case 'men': {
      const g = C.kind === 'women' ? 'f' : 'm', pre = {};
      S.players.filter(p => p.g === g).forEach(p => pre[p.id] = 1);
      drinkFlow(pre); break;
    }
    case 'give':
      A.innerHTML = `<button class="btn yellow shine" id="ok">DISTRIBUIR ${C.n} ▸</button>`;
      $('#ok', A).onclick = () => {
        sfx.tap();
        openSheet(`<div class="sheet-title">DISTRIBUI ${C.n}</div><div class="sheet-sub">${esc(dname(drawer))} escolhe quem bebe.</div><div id="sdp"></div>`, box => {
          drinkPanel($('#sdp', box), { quota: C.n, label: 'PRONTO ▸', onCancel: closeSheet, onConfirm: t => { closeSheet(); bumpStat(stats().given, drawer, sumT(t)); endTurn(t); } });
        });
      };
      break;
    case 'game': case 'cs': case 'nine':
      A.innerHTML = C.kind === 'nine'
        ? `<button class="btn yellow" id="nx">GUARDEI ▸</button>`
        : `<div class="row2"><button class="btn red small" id="err">QUEM ERROU?</button><button class="btn yellow small" id="nx">PRÓXIMA ▸</button></div>`;
      $('#nx', A).onclick = () => { sfx.tap(); next(); };
      if ($('#err', A)) $('#err', A).onclick = () => { sfx.tap(); drinkSheet({ title: 'QUEM ERROU?', label: 'BEBEU ▸', onTurn: t => endTurn(t) }); };
      break;
    case 'rule':
      A.innerHTML = `<div class="row2"><button class="btn blue small" id="skip">PULAR</button><button class="btn yellow small" id="ok">CRIAR REGRA ▸</button></div>`;
      $('#skip', A).onclick = () => { sfx.tap(); next(); };
      $('#ok', A).onclick = () => {
        sfx.tap();
        sheetInput({
          title: 'REGRA NOVA', sub: S.r8 ? 'Troca a atual: "' + esc(S.r8) + '"' : 'Vale até sair outro 8.',
          html: '<input class="field" id="r8" maxlength="60" placeholder="Ex: proibido falar shot" enterkeyhint="done">',
          okLabel: 'VALENDO ▸',
          onOk: box => {
            const v = $('#r8', box).value.trim(); if (!v) { $('#r8', box).focus(); return; }
            S.r8 = v; save(); closeSheet(); sfx.rule(); buzz(40); next(true);
          },
        });
      };
      break;
    case 'pet':
      A.innerHTML = `<div class="row2"><button class="btn blue small" id="skip">PULAR</button><button class="btn yellow small" id="ok">ESCOLHER ▸</button></div>`;
      $('#skip', A).onclick = () => { sfx.tap(); next(); };
      $('#ok', A).onclick = () => {
        sfx.tap(); let pick = null;
        sheetInput({
          title: 'QUEM VAI SER?', sub: esc(dname(drawer)) + ' escolhe a putinha e o nome novo.',
          html: `<div class="pgrid" id="pg">${S.players.filter(p => p.id !== drawer).map(p => `<button class="pbtn" data-id="${p.id}"><span>${esc(dname(p.id))}</span></button>`).join('')}</div>
            <input class="field" id="nk" maxlength="16" placeholder="Nome novo..." enterkeyhint="done">`,
          okLabel: 'FECHADO ▸',
          onOk: box => {
            const v = $('#nk', box).value.trim();
            if (!pick) { toast('Escolhe quem vai ser'); return; }
            if (!v) { $('#nk', box).focus(); return; }
            S.pets = S.pets.filter(x => x.pet !== pick);
            S.pets.push({ pimp: drawer, pet: pick, nick: v }); bumpStat(stats().pet, pick);
            save(); closeSheet(); sfx.rule(); buzz(40); next(true);
          },
        });
        $('#pg').onclick = e => {
          const b = e.target.closest('.pbtn'); if (!b) return; sfx.tap();
          pick = b.dataset.id; $$('#pg .pbtn').forEach(x => x.classList.toggle('sel', x === b));
        };
      };
      break;
  }
}

function endTurn(total, rulePop) {
  const L = $('#cardLayer');
  L.classList.remove('open'); L.innerHTML = '';
  S.turn = (S.turn + 1) % S.players.length;
  const hits = streakTurn(total && typeof total === 'object' ? total : null);
  save(); render.mesa(); busy = false;
  if (total && typeof total === 'object') {
    giveShots(total);
    const n = Object.keys(total).filter(k => total[k] > 0).length;
    if (hits.length) setTimeout(() => comboPop(hits), 140 * n + 350);
  }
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

function drinkPanel(host, { preset = {}, quota = 0, label = 'BEBERAM ▸', okAlways = false, onConfirm, onCancel }) {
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
        <button class="btn yellow small shine" data-ok>${given || okAlways ? label : 'NINGUÉM ▸'}</button>
      </div>`;
  };
  host.onclick = e => {
    const m = e.target.closest('[data-minus]');
    if (m) { const id = m.dataset.minus; if (--sel[id] <= 0) delete sel[id]; sfx.tap(); draw(); return; }
    const b = e.target.closest('.pbtn');
    if (b) { const id = b.dataset.id; sel[id] = (sel[id] || 0) + 1; sfx.coin(0); buzz(10); draw(); return; }
    if (e.target.closest('[data-cancel]')) { sfx.tap(); onCancel(); return; }
    if (e.target.closest('[data-ok]')) onConfirm(chain(sel).total, { ...sel });
  };
  draw();
}

function drinkSheet({ title, sub = '', label, onDone, onTurn }) {
  openSheet(`<div class="sheet-title">${esc(title)}</div>${sub ? `<div class="sheet-sub">${esc(sub)}</div>` : ''}<div id="sdp"></div>`, box => {
    drinkPanel($('#sdp', box), {
      label,
      onCancel: closeSheet,
      onConfirm: t => { if (!$('#cardLayer').classList.contains('open')) snap(); closeSheet(); if (onTurn) return onTurn(t); if (onDone) onDone(); giveShots(t); },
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
  const titles = L.g === 'f' ? ['Rainha do open bar', 'Fígado em greve', 'Lenda viva', 'Patroa da noite', 'Já era, amanhã não lembra'] : ['Rei do open bar', 'Fígado em greve', 'Lenda viva', 'Patrão da noite', 'Já era, amanhã não lembra'];
  $('#rank').innerHTML = `
    <div class="lead shine"><div class="crown">♛</div>
      <div><div class="nm">${esc(dname(L.id))}</div><div class="tt">${L.shots ? titles[S.cards % titles.length] : 'Ninguém bebeu ainda'}</div></div>
      <div class="sc">${L.shots}</div></div>
    ${rest.map((p, i) => `<div class="rrow"><span class="pos">${i + 2}</span><span class="nm">${esc(dname(p.id))}</span>
      <div class="bar"><i style="width:${p.shots / max * 100}%;animation-delay:${i * .06}s"></i></div><span class="sc">${p.shots}</span></div>`).join('')}`;
  if (L.shots) setTimeout(() => { const [x, y] = centerOf($('.lead')); burst(x, y, 30, 8); sfx.reveal(); }, 250);
};
$('#btnZerar').onclick = () => confirmSheet('ZERAR PLACAR?', 'Todo mundo volta pra zero shots.', 'ZERAR', () => {
  snap(); S.players.forEach(p => p.shots = 0); S.cards = 0; save(); render.placar();
});

/* ---------- REGRAS ---------- */
render.regras = () => {
  $('#regrasList').innerHTML = RANKS.map((r, i) => {
    const C = card(r);
    return `<div class="rg"><div class="mc ${i % 2 ? '' : 'r'}">${r}</div>
      <div style="flex:1"><h3>${esc(C.title)}${C.edited ? ' <span class="tag">editada</span>' : ''}</h3><p>${plain(C.text)}</p>${C.note ? `<small>${C.note}</small>` : ''}</div>
      <button class="edit" data-edit="${r}" aria-label="Editar">✎</button></div>`;
  }).join('') + '<p class="hint" style="margin-top:6px">Toca no ✎ pra mudar a regra do jeito que vocês jogam.</p><div class="credit">feito por @guilherme.smota</div>';
};
$('#regrasList').addEventListener('click', e => {
  const b = e.target.closest('[data-edit]'); if (!b) return; sfx.tap();
  const r = b.dataset.edit, C = CARDS[r], c = (S.custom || {})[r] || {};
  openSheet(`<div class="sheet-title">CARTA ${r}</div><div class="sheet-sub">Muda o texto do jeito que vocês jogam. O que o app faz na carta continua igual.</div>
    <input class="field" id="et" maxlength="24" value="${esc(c.title || C.title)}">
    <textarea class="field" id="ex" rows="4" maxlength="240">${esc(c.text || plain(C.text))}</textarea>
    <div class="row2"><button class="btn blue small" data-reset>ORIGINAL</button><button class="btn yellow small" data-save>SALVAR</button></div>`, box => {
    $('[data-reset]', box).onclick = () => { if (S.custom) delete S.custom[r]; save(); closeSheet(); render.regras(); sfx.tap(); toast('Voltou ao original'); };
    $('[data-save]', box).onclick = () => {
      S.custom = S.custom || {};
      S.custom[r] = { title: $('#et', box).value.trim().toUpperCase() || C.title, text: $('#ex', box).value.trim() || plain(C.text) };
      save(); closeSheet(); render.regras(); sfx.rule(); toast('SALVO');
    };
  });
});

/* ---------- PLACAR EM IMAGEM ---------- */
async function sharePlacar() {
  sfx.tap();
  try { await document.fonts.ready; } catch (e) {}
  const ps = [...S.players].sort((a, b) => b.shots - a.shots);
  if (!ps.length) return;
  const tot = ps.reduce((a, p) => a + p.shots, 0), max = Math.max(1, ...ps.map(p => p.shots));
  const W = 1080, RH = 104, H = Math.max(1350, 640 + (ps.length - 1) * RH + 200);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W * .4, H); gr.addColorStop(0, '#2a5cff'); gr.addColorStop(.45, '#1638b8'); gr.addColorStop(1, '#070d2b');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
  const T = (t, x, y, { f = 'Bungee', s = 40, col = '#fff5dc', al = 'left', w = '' } = {}) => {
    g.font = `${w} ${s}px ${f}, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y);
  };
  const box = (x, y, w, h, fill, r = 26) => {
    g.fillStyle = '#0a0f2e'; g.beginPath(); g.roundRect ? g.roundRect(x, y + 10, w, h, r) : g.rect(x, y + 10, w, h); g.fill();
    g.fillStyle = fill; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#0a0f2e'; g.stroke();
  };
  const fit = (t, max, s, f = 'Bungee', w = '') => { g.font = `${w} ${s}px ${f}, sans-serif`; while (g.measureText(t).width > max && t.length > 2) t = t.slice(0, -1); return t; };
  g.save(); g.translate(W / 2, 200); g.rotate(-.05);
  T('SUECA', 0, 24, { s: 170, col: '#0a0f2e', al: 'center' });
  T('SUECA', 0, 12, { s: 170, col: '#ff3a3a', al: 'center' });
  T('SUECA', 0, 0, { s: 170, col: '#ffcc2e', al: 'center' });
  g.restore();
  T('PLACAR DA NOITE · ' + new Date().toLocaleDateString('pt-BR'), W / 2, 300, { s: 34, col: '#7fb2ff', al: 'center' });
  T(`${S.cards} cartas · ${tot} shots`, W / 2, 352, { f: 'Rubik', w: '700', s: 32, al: 'center' });
  const L = ps[0];
  box(80, 400, W - 160, 190, '#ff3a3a');
  T('♛', 130, 528, { s: 90, col: '#ffcc2e' });
  T(fit(dname(L.id).toUpperCase(), 560, 62), 250, 500, { s: 62 });
  T(L.shots ? (L.g === 'f' ? 'Campeã do fígado' : 'Campeão do fígado') : 'Ninguém bebeu ainda', 252, 552, { f: 'Rubik', w: '700', s: 30, col: '#ffe3e3' });
  T(String(L.shots), W - 130, 535, { s: 110, col: '#ffcc2e', al: 'right' });
  ps.slice(1).forEach((p, i) => {
    const y = 640 + i * RH;
    box(80, y, W - 160, 84, 'rgba(7,13,43,.92)', 18);
    T(String(i + 2), 120, y + 56, { s: 34, col: '#7fb2ff' });
    T(fit(dname(p.id), 330, 38, 'Rubik', '900'), 180, y + 56, { f: 'Rubik', w: '900', s: 38 });
    g.fillStyle = '#1a2560'; g.fillRect(540, y + 32, 330, 20);
    g.fillStyle = '#ffcc2e'; g.fillRect(540, y + 32, 330 * p.shots / max, 20);
    T(String(p.shots), W - 120, y + 58, { s: 40, col: '#ffcc2e', al: 'right' });
  });
  T('feito por @guilherme.smota', W / 2, H - 70, { f: 'Rubik', w: '700', s: 30, col: '#7fb2ff', al: 'center' });
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'sueca-placar.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Placar Sueca' }); } catch (e) {}
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sueca-placar.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
}
$('#btnShare').onclick = sharePlacar;

/* ---------- ESTATÍSTICAS / COMBO ---------- */
function stats() { S.stats = S.stats || { given: {}, combo: {}, ranks: {}, pet: {} }; return S.stats; }
const bumpStat = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const sumT = t => Object.values(t || {}).reduce((a, b) => a + (b > 0 ? b : 0), 0);

// conta quantas cartas seguidas cada um bebeu
function streakTurn(total) {
  S.streak = S.streak || {};
  const hits = [];
  S.players.forEach(p => {
    if (total && total[p.id] > 0) {
      const n = (S.streak[p.id] || 0) + 1; S.streak[p.id] = n;
      const st = stats(); if (n > (st.combo[p.id] || 0)) st.combo[p.id] = n;
      if (n >= 2) hits.push([p.id, n]);
    } else S.streak[p.id] = 0;
  });
  return hits.sort((a, b) => b[1] - a[1]);
}
const COMBO_TXT = ['', '', 'DE NOVO KKKK', 'TÁ FREGUÊS', 'ALGUÉM SALVA', 'LENDÁRIO', 'CHAMA O SAMU'];
function comboPop(hits) {
  if (!hits.length) return;
  const [id, n] = hits[0];
  const el = document.createElement('div');
  el.className = 'combo' + (n >= 4 ? ' mega' : '');
  el.innerHTML = `<div class="c1">COMBO</div><div class="c2">x${n}</div><div class="c3">${esc(dname(id))}</div><div class="c4">${COMBO_TXT[Math.min(n, 6)]}</div>`;
  $('#app').appendChild(el);
  for (let i = 0; i < n + 2; i++) tone(330 * Math.pow(1.19, i), .12, { at: i * .07, vol: .06 });
  tone(330 * Math.pow(1.19, n + 2), .4, { at: (n + 2) * .07, type: 'sawtooth', vol: .05 });
  buzz([40, 30, 40, 30, 120]);
  const [x, y] = [innerWidth / 2, innerHeight * .42];
  burst(x, y, 30 + n * 15, 9 + n); shake();
  setTimeout(() => { burst(x, y, 20 + n * 10, 12); }, 300);
  setTimeout(() => el.remove(), 2100);
}

/* ---------- RETROSPECTIVA ---------- */
function topOf(obj, valid = () => true) {
  let best = null;
  for (const [k, v] of Object.entries(obj || {})) if (valid(k) && v > 0 && (!best || v > best[1])) best = [k, v];
  return best;
}
function retroData() {
  const st = stats(), ps = S.players;
  const tot = ps.reduce((a, p) => a + p.shots, 0);
  const mins = S.startedAt ? Math.max(1, Math.round((Date.now() - S.startedAt) / 60000)) : 0;
  const dur = mins >= 60 ? `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}` : `${mins} min`;
  const sorted = [...ps].sort((a, b) => b.shots - a.shots);
  const alive = id => !!P(id);
  const out = [];
  out.push({ k: 'A NOITE EM NÚMEROS', big: `${S.cards} cartas`, num: tot, unit: 'shots', cap: mins ? `em ${dur} de jogo. Ninguém aqui tá sóbrio.` : 'Ninguém aqui tá sóbrio.' });
  if (sorted[0] && sorted[0].shots) out.push({ k: sorted[0].g === 'f' ? 'RAINHA DO FÍGADO' : 'REI DO FÍGADO', big: dname(sorted[0].id), num: sorted[0].shots, unit: 'shots', cap: 'Amanhã não lembra de nada. A gente lembra.' });
  const g = topOf(st.given, alive);
  if (g) out.push({ k: 'O CARRASCO', big: dname(g[0]), num: g[1], unit: 'shots dados', cap: 'Distribuiu sofrimento sem dó.' });
  const c = topOf(st.combo, alive);
  if (c && c[1] >= 2) out.push({ k: 'COMBO MAIS BRUTAL', big: dname(c[0]), num: 'x' + c[1], unit: 'seguidas', cap: 'O baralho tinha algo pessoal contra.' });
  const r = topOf(st.ranks);
  if (r) out.push({ k: 'CARTA DA NOITE', big: (CARDS[r[0]] ? card(r[0]).title : r[0]), num: r[0], unit: `saiu ${r[1]}x`, cap: 'A mais tirada da rodada.' });
  const pt = topOf(st.pet, alive);
  if (pt) out.push({ k: 'PUTINHA OFICIAL', big: dname(pt[0]), num: pt[1], unit: pt[1] > 1 ? 'vezes' : 'vez', cap: 'Todo mundo quis. Ninguém respeitou.' });
  const low = [...ps].sort((a, b) => a.shots - b.shots)[0];
  if (low && sorted.length > 2 && low.shots < sorted[0].shots) out.push({ k: 'O SANTO', big: dname(low.id), num: low.shots, unit: 'shots', cap: 'Suspeito. Muito suspeito.' });
  out.push({ final: true });
  return out;
}

let rIdx = 0, rList = [], rTimer = 0;
render.retro = () => {
  rList = retroData(); rIdx = 0;
  $('#rbars').innerHTML = rList.map(() => '<i><b></b></i>').join('');
  rShow();
};
function rShow() {
  clearTimeout(rTimer);
  const s = rList[rIdx], box = $('#story');
  $$('#rbars i').forEach((b, i) => b.className = i < rIdx ? 'done' : i === rIdx ? 'now' : '');
  if (s.final) {
    const ps = [...S.players].sort((a, b) => b.shots - a.shots);
    box.innerHTML = `<div class="sk">RANKING FINAL</div>
      <div class="rfinal">${ps.map((p, i) => `<div class="rf ${i === 0 ? 'top' : ''}"><span>${i === 0 ? '♛' : i + 1}</span><b>${esc(dname(p.id))}</b><em>${p.shots}</em></div>`).join('')}</div>
      <button class="btn yellow shine" id="rshare">POSTAR NOS STORIES</button>
      <button class="btn blue small" id="rdone">FECHAR</button>
      <div class="credit">feito por @guilherme.smota</div>`;
    $('#rshare').onclick = shareStory;
    $('#rdone').onclick = () => { sfx.tap(); back(); };
    box.classList.add('final');
    sfx.reveal(); burst(innerWidth / 2, innerHeight * .3, 50, 11);
    return;
  }
  box.classList.remove('final');
  box.innerHTML = `<div class="sk">${esc(s.k)}</div><div class="sbig">${esc(s.big)}</div>
    <div class="snum">${esc(String(s.num))}</div><div class="sunit">${esc(s.unit)}</div><div class="scap">${esc(s.cap)}</div>`;
  box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  sfx.coin(0); buzz(20);
  setTimeout(() => { const n = $('.snum', box); if (n) { const [x, y] = centerOf(n); burst(x, y, 30, 8); } }, 250);
  rTimer = setTimeout(rNext, 5200);
}
function rNext() { if (rIdx < rList.length - 1) { rIdx++; rShow(); } }
function rPrev() { if (rIdx > 0) { rIdx--; rShow(); } }
$('#rnext').onclick = () => { sfx.tap(); rNext(); };
$('#rprev').onclick = () => { sfx.tap(); rPrev(); };

async function shareStory() {
  sfx.tap();
  try { await document.fonts.ready; } catch (e) {}
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W * .5, H); gr.addColorStop(0, '#2a5cff'); gr.addColorStop(.5, '#1638b8'); gr.addColorStop(1, '#070d2b');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
  const T = (t, x, y, { f = 'Bungee', s = 40, col = '#fff5dc', al = 'center', w = '' } = {}) => { g.font = `${w} ${s}px ${f}, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); };
  const fit = (t, max, s, f = 'Bungee', w = '') => { g.font = `${w} ${s}px ${f}, sans-serif`; while (g.measureText(t).width > max && t.length > 2) t = t.slice(0, -1); return t; };
  const box = (x, y, w, h, fill, r = 26) => {
    g.fillStyle = '#0a0f2e'; g.beginPath(); g.roundRect ? g.roundRect(x, y + 10, w, h, r) : g.rect(x, y + 10, w, h); g.fill();
    g.fillStyle = fill; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#0a0f2e'; g.stroke();
  };
  g.save(); g.translate(W / 2, 260); g.rotate(-.05);
  T('SUECA', 0, 24, { s: 190, col: '#0a0f2e' }); T('SUECA', 0, 12, { s: 190, col: '#ff3a3a' }); T('SUECA', 0, 0, { s: 190, col: '#ffcc2e' });
  g.restore();
  T('RETROSPECTIVA · ' + new Date().toLocaleDateString('pt-BR'), W / 2, 370, { s: 38, col: '#7fb2ff' });
  const items = rList.filter(s => !s.final);
  let y = 440;
  items.slice(0, 7).forEach((s, i) => {
    box(80, y, W - 160, 150, i === 1 ? '#ff3a3a' : 'rgba(7,13,43,.92)', 22);
    T(s.k, 120, y + 52, { s: 30, col: i === 1 ? '#ffe3e3' : '#7fb2ff', al: 'left' });
    T(fit(String(s.big), 560, 52, 'Rubik', '900'), 120, y + 115, { f: 'Rubik', w: '900', s: 52, al: 'left' });
    T(String(s.num), W - 120, y + 100, { s: 76, col: '#ffcc2e', al: 'right' });
    T(s.unit, W - 120, y + 134, { f: 'Rubik', w: '700', s: 24, col: '#fff5dc', al: 'right' });
    y += 178;
  });
  T('feito por @guilherme.smota', W / 2, H - 90, { f: 'Rubik', w: '700', s: 32, col: '#7fb2ff' });
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'sueca-retrospectiva.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Retrospectiva Sueca' }); } catch (e) {}
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sueca-retrospectiva.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
}
$('#btnRetro').onclick = () => { sfx.tap(); go('retro'); };

/* ---------- REGRAS DA CASA (compartilhar) ---------- */
const b64e = str => { const b = new TextEncoder().encode(str); let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64d = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(s, ch => ch.charCodeAt(0))); };
function rulesCode() { return b64e(JSON.stringify(S.custom || {})); }
function rulesLink() { return location.origin + location.pathname + '#regras=' + rulesCode(); }
function parseRules(text) {
  const m = String(text).match(/regras=([A-Za-z0-9_-]+)/) || String(text).trim().match(/^([A-Za-z0-9_-]{4,})$/);
  if (!m) return null;
  try {
    const o = JSON.parse(b64d(m[1])), out = {};
    for (const r of RANKS) if (o[r] && typeof o[r] === 'object') out[r] = { title: String(o[r].title || '').slice(0, 24), text: String(o[r].text || '').slice(0, 240) };
    return out;
  } catch (e) { return null; }
}
function applyRules(rules) {
  snap(); S.custom = rules; save(); if (screen === 'regras') render.regras();
  sfx.rule(); buzz(40); toast('REGRAS DA CASA APLICADAS');
}
function offerRules(rules, fromLink) {
  const n = Object.keys(rules).length;
  openSheet(`<div class="sheet-title">REGRAS DA CASA</div>
    <div class="sheet-sub">${n ? `Alguém te mandou ${n} ${n > 1 ? 'cartas editadas' : 'carta editada'}.` : 'Essas são as regras originais.'} Usar elas? As suas regras editadas vão ser trocadas.</div>
    ${fromLink && needsInstall ? '<div class="sheet-sub" style="opacity:.65">Tem o app instalado na tela inicial? Ele guarda as regras separado. Copia o código e cola lá em REGRAS → IMPORTAR.</div>' : ''}
    <div class="row2"><button class="btn blue small" data-no>NÃO</button><button class="btn yellow small" data-yes>USAR</button></div>
    ${fromLink && needsInstall ? '<button class="btn blue small" data-copy>COPIAR CÓDIGO</button>' : ''}`, box => {
    $('[data-no]', box).onclick = () => { sfx.tap(); closeSheet(); };
    $('[data-yes]', box).onclick = () => { closeSheet(); applyRules(rules); };
    const cp = $('[data-copy]', box);
    if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(location.hash.slice(1)); toast('CÓDIGO COPIADO'); } catch (e) { toast('Não deu pra copiar'); } };
  });
}
$('#btnShareRules').onclick = async () => {
  sfx.tap();
  const n = Object.keys(S.custom || {}).length;
  if (!n) { toast('Edita alguma carta no ✎ primeiro'); return; }
  const url = rulesLink();
  if (navigator.share) { try { await navigator.share({ title: 'Regras da casa · Sueca', text: 'Nossas regras da Sueca. Abre e toca em USAR:', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('LINK COPIADO'); } catch (e) { toast('Não deu pra copiar'); }
};
$('#btnImportRules').onclick = () => {
  sfx.tap();
  sheetInput({
    title: 'IMPORTAR REGRAS', sub: 'Cola aqui o link ou o código que te mandaram.',
    html: '<textarea class="field" id="imp" rows="3" placeholder="https://...#regras=..."></textarea>',
    okLabel: 'IMPORTAR',
    onOk: box => {
      const r = parseRules($('#imp', box).value);
      if (!r) { toast('Código inválido'); return; }
      closeSheet(); applyRules(r);
    },
  });
};
function checkRulesLink() {
  if (!location.hash.includes('regras=')) return;
  const r = parseRules(location.hash);
  if (r) setTimeout(() => offerRules(r, true), 600);
  if (!needsInstall) history.replaceState(null, '', location.pathname);
}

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
checkRulesLink();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
