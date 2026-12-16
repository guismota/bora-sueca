'use strict';
/* ================= BORA SUECA ================= */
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
  9:  { title: 'CONTINÊNCIA', kind: 'nine', text: 'Guarda essa carta. Quando quiser, mão na testa, bem discreto. O último a imitar <b>bebe</b>.', note: 'É segredo: o app não mostra quem guardou. O último a imitar marca em ALGUÉM BEBEU.' },
  10: { title: 'PUTINHA', kind: 'pet', band: 'r', text: 'Escolhe sua putinha e dá um nome novo. Chamou pelo nome real: <b>bebe</b>. Cafetão bebeu, putinha bebe junto.', note: 'Virou putinha da própria putinha? Os dois tomam 2 sempre que um beber.' },
  J:  { title: 'VALETE', kind: 'left', text: 'Quem tá à sua <b>esquerda</b> bebe.' },
  Q:  { title: 'DAMA', kind: 'women', band: 'r', text: '<b>Todas as mulheres</b> bebem.' },
  K:  { title: 'REI', kind: 'men', text: '<b>Todos os homens</b> bebem.' },
  // coringas (não fazem parte do baralho normal)
  '★1': { title: 'QUEM É MAIS PROVÁVEL', kind: 'likely', band: 'y', glyph: '★', joker: true, text: '', note: 'Conta até 3 e todo mundo aponta. O mais apontado <b>bebe</b>.' },
  '★2': { title: 'VERDADE OU SHOT', kind: 'truth', band: 'r', glyph: '★', joker: true, text: '', note: 'Responde a verdade ou toma <b>2 shots</b>.' },
};
const LIKELY = ['vomitar hoje', 'mandar mensagem pro ex hoje', 'casar primeiro', 'ser preso um dia', 'esquecer o nome de alguém daqui', 'virar coach', 'sumir da festa sem avisar', 'ficar com alguém dessa roda',
  'chorar bêbado hoje', 'dormir primeiro', 'perder o celular hoje', 'ser cancelado na internet', 'ficar rico do nada', 'postar story bêbado hoje', 'ter um perfil fake', 'ligar pra mãe bêbado',
  'chegar atrasado no próprio casamento', 'comer o lanche dos outros', 'mentir a idade', 'acordar sem lembrar de nada', 'virar meme', 'pagar mico no karaokê', 'se perder voltando pra casa', 'dar PT hoje'];
const TRUTHS = ['Qual foi o pior beijo da sua vida?', 'Quem dessa roda você pegaria?', 'Qual a maior mentira que você já contou pros seus pais?', 'Stalkeou ex essa semana?',
  'Qual o print mais vergonhoso do seu celular?', 'Qual a coisa mais idiota que você já fez bêbado?', 'Quem aqui você bloquearia?', 'Já mandou mensagem pra pessoa errada? Conta.',
  'Qual seu crush famoso mais vergonhoso?', 'Qual a pior desculpa que já deu pra furar um rolê?', 'Já fingiu que tava doente pra não trabalhar?', 'Qual o ex que você mais se arrepende?',
  'Mostra a última foto da galeria.', 'Quem da roda tem o pior gosto pra gente?', 'Qual o lugar mais estranho que você já dormiu?', 'Lê em voz alta a última mensagem que você mandou.',
  'Qual a compra mais idiota que você já fez?', 'Já ficou com alguém só por interesse?', 'O que você nunca contaria pra sua mãe?', 'Qual a sua maior red flag?'];

/* ---------- CAOS ---------- */
const CHAOS = [
  { id: 'dbl', title: 'VALE DOBRO', text: 'A próxima carta vale o <b>DOBRO</b> de shots.' },
  { id: 'rev', title: 'A RODA INVERTEU', text: 'Agora a vez anda pro <b>outro lado</b>.' },
  { id: 'all', title: 'SAÚDE GERAL', text: '<b>Todo mundo</b> bebe 1. Brinda e vira.' },
  { id: 'hand', title: 'MÃO PRO ALTO', text: 'O <b>último</b> a levantar a mão bebe.' },
  { id: 'saint', title: 'O SANTO PAGA', text: 'Quem tá com <b>menos shots</b> bebe 2. Chega de moleza.' },
];

/* ================= ESTADO ================= */
const KEY = 'sueca-v1';
const ICON_M = '<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.6" r="2.7"/><rect x="7.8" y="8.4" width="8.4" height="7.4" rx="1.9"/><rect x="8.9" y="14" width="2.7" height="8.2" rx="1.1"/><rect x="12.4" y="14" width="2.7" height="8.2" rx="1.1"/></svg>';
const ICON_F = '<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.6" r="2.7"/><path d="M10 8.4h4c.8 0 1.4.5 1.6 1.2l2.3 7.6c.2.6-.3 1.2-.9 1.2H7c-.6 0-1.1-.6-.9-1.2l2.3-7.6c.2-.7.8-1.2 1.6-1.2z"/><rect x="9.4" y="17" width="2.2" height="5.2" rx="1"/><rect x="12.4" y="17" width="2.2" height="5.2" rx="1"/></svg>';
const ICON_UNDO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 14.5 3.5 9.5l5-5"/><path d="M3.8 9.5H14a6 6 0 0 1 0 12h-3.5"/></svg>';
const ICON_REDO = '<span class="flipx">' + ICON_UNDO + '</span>';
const withIcons = h => h.replace(/↶/g, '<span class="ic-in">' + ICON_UNDO + '</span>').replace(/↷/g, '<span class="ic-in">' + ICON_REDO + '</span>');
const CREDIT = 'feito por @guilherme.smota · beta · não comercializar';
const fresh = () => ({ players: [], turn: 0, r8: null, cs: false, nines: [], pets: [], cards: 0, started: false, muted: false, hist: [], custom: {} });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = fresh(); }
addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try { S = Object.assign(fresh(), JSON.parse(e.newValue)); } catch (err) { return; }
  if (render[screen] && !$('#cardLayer').classList.contains('open')) render[screen]();
  toast('Atualizado pela outra aba');
});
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
  if (AC.state !== 'running') { try { AC.resume(); } catch (e) {} }
  return AC;
}
function tone(f, dur, { type = 'square', vol = .06, at = 0, to = 0 } = {}) {
  if (!fxOn()) return; const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur = .12, vol = .08, at = 0) {
  if (!fxOn()) return; const a = ac(); if (!a) return;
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
const fxOn = () => !S.muted && (!S.opts || S.opts.sfx !== false);
const buzz = p => { if (!fxOn()) return;  try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function shake() { const a = $('#app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }

/* ================= PARTÍCULAS ================= */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], raf = 0;
function sizeFx() { const r = devicePixelRatio || 1, h = Math.max(innerHeight, $("#app").clientHeight); cv.width = innerWidth * r; cv.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0); }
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
  if (id !== 'mesa' && id !== 'rapido' && typeof wl !== 'undefined' && wl) { try { wl.release(); } catch (e) {} wl = null; }
  if (push && id !== screen) prev.push(screen);
  const old = $('#' + screen);
  const backward = !push;
  if (old && screen !== id && old.classList.contains('active')) {
    old.classList.remove('active'); old.classList.add('leaving', backward ? 'to-right' : 'to-left');
    setTimeout(() => old.classList.remove('leaving', 'to-right', 'to-left'), 170);
  }
  screen = id;
  $$('.screen').forEach(s => { if (s.id !== id) s.classList.remove('active', 'from-left'); });
  const nw = $('#' + id); nw.classList.toggle('from-left', backward); nw.classList.add('active');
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
if (navigator.standalone === true) {
  // iOS instalado: a altura da janela vem menor que a tela (some a barra de status). Usa a tela inteira.
  const fixH = () => { const sh = Math.round((window.screen && window.screen.height) || 0); const h = Math.max(innerHeight, sh) || innerHeight; document.documentElement.style.setProperty('--appH', h + 'px'); };
  document.documentElement.classList.add('ios-app'); fixH();
  addEventListener('resize', fixH); addEventListener('orientationchange', () => setTimeout(fixH, 300));
}
const needsInstall = isIOS && !isInstalled;
$('#btnSkipInstall').onclick = () => { sfx.tap(); if (prev.length) back(); else go('home', false); };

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
  confirmSheet('NOVO JOGO?', 'Apaga os shots, as regras do 6 e do 8, as putinhas, as conquistas e a retrospectiva. Os nomes da roda e as cartas que vocês editaram ficam. Não dá pra desfazer.', 'COMEÇAR DO ZERO', () => { resetGame(); go('roda'); });
};
function resetGame() {
  undoStack.length = 0; redoStack.length = 0;
  S.players.forEach(p => p.shots = 0);
  Object.assign(S, { turn: 0, r8: null, cs: false, nines: [], pets: [], cards: 0, started: false, hist: [], stats: null, streak: {}, startedAt: null, dir: 1, chaosIn: 4 + rand(13), ach: {}, dry: {} });
  save();
}

/* ---------- RODA ---------- */
render.roda = () => {
  const L = $('#rodaList');
  L.innerHTML = S.players.map((p, i) => `
    <div class="prow" data-id="${p.id}">
      <span class="num">${String(i + 1).padStart(2, '0')}</span>
      <input value="${esc(p.name)}" maxlength="14" data-name>
      <button class="gtag ${p.g}" data-g aria-label="${p.g === 'f' ? 'Mulher' : 'Homem'}, toca pra trocar">${p.g === 'f' ? ICON_F : ICON_M}</button>
      <button class="mini" data-up>▲</button>
      <button class="mini" data-del>✕</button>
    </div>`).join('') || '<p class="hint" style="margin-top:30px">Adiciona a galera aqui embaixo 👇</p>';
  $('#btnStart').disabled = S.players.length < 2;
};
$('#rodaList').addEventListener('input', e => {
  if (!e.target.matches('[data-name]')) return;
  const p = P(e.target.closest('.prow').dataset.id), v = e.target.value.trim();
  const dup = v && S.players.some(x => x.id !== p.id && x.name.toLowerCase() === v.toLowerCase());
  e.target.closest('.prow').classList.toggle('dup', !!dup);
  if (v && !dup) { p.name = v; save(); }
});
$('#rodaList').addEventListener('focusout', e => {
  if (!e.target.matches('[data-name]')) return;
  const row = e.target.closest('.prow'), p = P(row.dataset.id);
  if (row.classList.contains('dup')) toast('Já tem ' + e.target.value.trim() + '. Põe um apelido');
  row.classList.remove('dup');
  if (p) e.target.value = p.name;
});
$('#rodaList').addEventListener('click', e => {
  const row = e.target.closest('.prow'); if (!row) return;
  const i = S.players.findIndex(p => p.id === row.dataset.id), p = S.players[i];
  if (e.target.closest('[data-g]')) { p.g = p.g === 'f' ? 'm' : 'f'; sfx.tap(); }
  else if (e.target.closest('[data-up]') && i > 0) {
    const turnId = S.players.length ? cur().id : null;
    [S.players[i - 1], S.players[i]] = [S.players[i], S.players[i - 1]]; sfx.tap();
    if (turnId) S.turn = Math.max(0, S.players.findIndex(x => x.id === turnId));
  }
  else if (e.target.closest('[data-del]')) {
    const doIt = () => { snap(); removePlayer(p.id); sfx.bad(); save(); render.roda(); };
    if (S.started && (p.shots > 0 || S.cards > 0)) {
      confirmSheet('TIRAR ' + p.name.toUpperCase() + '?', `${p.shots} shots, putinhas e conquistas de ${p.name} somem do jogo. Dá pra voltar com ↶ na mesa.`, 'TIRAR', doIt);
      return;
    }
    doIt(); return;
  }
  else return;
  save(); render.roda();
});
function removePlayer(id) {
  const i = S.players.findIndex(p => p.id === id);
  const n = S.players.length;
  S.players.splice(i, 1);
  if (i < S.turn) S.turn--;
  else if (i === S.turn && (S.dir || 1) < 0) S.turn = (i - 1 + n) % n > i ? (i - 1 + n) % n - 1 : (i - 1 + n) % n;
  if (S.turn >= S.players.length || S.turn < 0) S.turn = 0;
  S.nines = S.nines.filter(x => x !== id);
  S.pets = S.pets.filter(x => x.pet !== id && x.pimp !== id);
}
let lastG = null;
function addPlayer(g) {
  const inp = $('#addName'), name = inp.value.trim();
  if (!name) { inp.focus(); return; }
  if (S.players.some(p => p.name.toLowerCase() === name.toLowerCase())) { toast('Já tem ' + name + '. Põe um apelido'); inp.focus(); return; }
  lastG = g;
  S.players.push({ id: uid(), name, g, shots: 0 });
  inp.value = ''; save(); render.roda(); sfx.coin(0); buzz(15);
  const L = $('#rodaList'); L.scrollTop = L.scrollHeight;
  inp.focus();
}
$$('[data-addg]').forEach(b => b.onclick = () => addPlayer(b.dataset.addg));
$('#addName').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); if ($('#addName').value.trim()) { if (lastG) addPlayer(lastG); else { $('#addName').blur(); toast('Toca no bonequinho pra adicionar'); } } }
});
$('#btnStart').onclick = () => {
  if (S.players.length < 2) return;
  const pending = $('#addName').value.trim();
  if (pending) { toast('Toca no bonequinho pra adicionar ' + pending); return; }
  S.started = true; S.startedAt = S.startedAt || Date.now(); save(); sfx.reveal(); buzz(30);
  prev = ['home']; go('mesa', false);
};

/* ---------- MESA ---------- */
render.mesa = () => {
  if (S.players.length < 2) { go('roda', false); return; }
  keepAwake();
  if (S.pending && !busy && !$('#cardLayer').classList.contains('open')) {
    const pd = S.pending;
    if (P(pd.d) && (CARDS[pd.r])) { busy = true; turnDouble = !!pd.dbl; setTimeout(() => { showCard(pd.r, pd.s, pd.d); toast('Voltou na carta que tava aberta'); }, 380); }
    else { S.pending = null; save(); }
  }
  $('.vez').textContent = (S.dir || 1) < 0 ? 'VEZ DE · ↺ RODA INVERTIDA' : 'VEZ DE';
  const tn = $('#turnName'), nm = dname(cur().id);
  if (tn.textContent !== nm) { tn.textContent = nm; tn.classList.remove('swap'); void tn.offsetWidth; tn.classList.add('swap'); }
  renderChips(); renderStrip();
};
function renderChips() {
  const c = [];
  if (S.r8) c.push(`<button class="chip y" data-chip="r8"><b>8</b>${esc(S.r8)}</button>`);
  if (S.cs) c.push(`<button class="chip" data-chip="cs"><b>6</b>CS Composto</button>`);
  S.pets.forEach((x, i) => c.push(`<button class="chip r" data-chip="pet" data-i="${i}"><b>10</b>${esc(P(x.pet).name)} é "${esc(x.nick)}" · de ${esc(dname(x.pimp))}</button>`));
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
function switchesHTML() {
  return SWITCHES.map(x => `
    <button class="sw-row" data-sw="${x.k}" role="switch" aria-checked="${opts()[x.k] !== false}">
      <span class="sw-t"><b>${x.t}</b><small>${x.d}</small></span>
      <span class="sw ${opts()[x.k] !== false ? 'on' : ''}"><i></i></span>
    </button>`).join('');
}
function toggleSwitch(e) {
  const t = e.target.closest('[data-sw]'); if (!t) return false;
  const k = t.dataset.sw; opts()[k] = opts()[k] === false; save(); sfx.tap(); buzz(10);
  if (k === 'music') syncMusic();
  const on = opts()[k] !== false;
  t.setAttribute('aria-checked', on); $('.sw', t).classList.toggle('on', on);
  return true;
}
const SWITCHES = [
  { k: 'jokers', t: 'CORINGAS', d: 'carta surpresa às vezes' },
  { k: 'chaos', t: 'CAOS', d: 'evento doido de vez em quando' },
  { k: 'music', t: 'MÚSICA', d: 'trilha lo-fi de fundo' },
  { k: 'sfx', t: 'EFEITOS', d: 'sons das cartas e vibração' },
];
$('#btnMenu').onclick = () => {
  sfx.tap();
  const sw = switchesHTML;
  openSheet(`
    <div class="menu-head"><div class="sheet-title">MENU</div><button class="icon" data-x aria-label="Fechar">✕</button></div>
    <button class="btn yellow shine menu-big" data-m="fim">★ FIM DA NOITE</button>
    <button class="btn blue small" data-m="roda">EDITAR RODA</button>
    <div class="row2"><button class="btn blue small" data-m="tutorial">COMO JOGAR</button><button class="btn blue small" data-m="regras">CARTAS</button></div>
    <div class="menu-sec">AJUSTES</div>
    <div class="sw-list">${sw()}</div>
    ${needsInstall ? '<button class="linkbtn" data-m="instalar">Instalar no iPhone</button>' : ''}
    <div class="row2 menu-danger"><button class="btn blue small" data-m="home">SAIR PRO INÍCIO</button><button class="btn red small" data-m="novo">NOVO JOGO</button></div>`, box => {
    box.onclick = e => {
      if (e.target.closest('[data-x]')) { sfx.tap(); closeSheet(); return; }
      if (toggleSwitch(e)) return;
      const m = e.target.closest('[data-m]'); if (!m) return; sfx.tap();
      const v = m.dataset.m;
      if (v === 'novo') { confirmSheet('NOVO JOGO?', 'Apaga os shots, as regras do 6 e do 8, as putinhas, as conquistas e a retrospectiva. Os nomes da roda e as cartas que vocês editaram ficam. Não dá pra desfazer.', 'COMEÇAR DO ZERO', () => { resetGame(); go('roda'); }); return; }
      if (v === 'home') { confirmSheet('SAIR PRO INÍCIO?', 'Nada se perde: o jogo fica salvo do jeito que tá. Depois é só tocar em CONTINUAR.', 'SAIR', () => { prev = []; go('home', false); }); return; }
      closeSheet();
      if (v === 'fim') { retroEnd = true; go('retro'); }
      else go(v);
    };
  });
};
$('#btnDrank').onclick = () => { sfx.tap(); drinkSheet({ title: 'QUEM BEBEU?', sub: 'Errou regra, falou nome real, quebrou o 8…', label: 'BEBERAM ▸' }); };

/* ---------- DESFAZER ---------- */
const undoStack = [];
const KEEP = ['muted', 'custom', 'opts', 'tutSeen'];
const redoStack = [];
function gameState() { const c = JSON.parse(JSON.stringify(S)); KEEP.forEach(k => delete c[k]); return JSON.stringify(c); }
function snap() {
  undoStack.push(gameState()); if (undoStack.length > 25) undoStack.shift();
  redoStack.length = 0;
}
function rewindFx(fwd = false) {
  const b = $('#btnUndo'); if (b) { b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); }
  const fx = document.createElement('div'); fx.className = 'rewind';
  fx.innerHTML = fwd ? '<div class="rw-tag fwd">FORWARD <i></i><i></i></div><div class="rw-lines"></div>' : '<div class="rw-tag"><i></i><i></i> REWIND</div><div class="rw-lines"></div>';
  $('#app').appendChild(fx); setTimeout(() => fx.remove(), 900);
  const m = $('#mesa'); m.classList.remove('rw', 'ff'); void m.offsetWidth; m.classList.add(fwd ? 'ff' : 'rw');
  // som de fita voltando
  if (fxOn()) { noise(.45, .06); if (fwd) { tone(150, .45, { type: 'sawtooth', vol: .035, to: 1100 }); } else { tone(900, .45, { type: 'sawtooth', vol: .035, to: 120 }); tone(1400, .3, { type: 'square', vol: .02, at: .05, to: 300 }); } }
  buzz([15, 25, 15, 25, 15]);
}
function undo() {
  if (!undoStack.length) { toast('Nada pra desfazer'); return; }
  const keep = {}; KEEP.forEach(k => keep[k] = S[k]);
  const before = S.cards, h = (S.hist || [])[0];
  const oldShots = {}; S.players.forEach(p => oldShots[p.id] = p.shots);
  const oldTurn = cur() && cur().id;
  redoStack.push(gameState());
  S = Object.assign(fresh(), JSON.parse(undoStack.pop()), keep);
  save(); rewindFx();
  setTimeout(() => {
    render.mesa();
    S.players.forEach(p => { if (oldShots[p.id] !== p.shots) { const el = $(`#strip .pl[data-id="${p.id}"]`); if (el) el.classList.add('flash'); } });
    const tn = $('#turnName'); tn.classList.remove('flash'); void tn.offsetWidth;
    if (cur() && cur().id !== oldTurn) tn.classList.add('flash');
    toast(S.cards < before && h ? `Voltou: carta ${(CARDS[h.r] && CARDS[h.r].glyph) || h.r} de ${h.by}` : 'Voltou o último shot');
  }, 380);
}
$('#strip').addEventListener('click', e => {
  const el = e.target.closest('.pl'); if (!el || !P(el.dataset.id)) return;
  snap();
  const t = chain({ [el.dataset.id]: 1 }).total;
  giveShots(t);
  const extra = Object.keys(t).length - 1;
  toast(`${dname(el.dataset.id)} +1${extra ? ' (+ putinha)' : ''} · errou? toca no ↶`);
});
function redo() {
  if (!redoStack.length) { toast('Nada pra refazer'); return; }
  const keep = {}; KEEP.forEach(k => keep[k] = S[k]);
  const oldShots = {}; S.players.forEach(p => oldShots[p.id] = p.shots);
  undoStack.push(gameState());
  S = Object.assign(fresh(), JSON.parse(redoStack.pop()), keep);
  save(); rewindFx(true);
  setTimeout(() => {
    render.mesa();
    S.players.forEach(p => { if (oldShots[p.id] !== p.shots) { const el = $(`#strip .pl[data-id="${p.id}"]`); if (el) el.classList.add('flash'); } });
    toast('↷ Refeito. Voltou o que tinha desfeito');
  }, 380);
}
// toque = desfaz · segurar 0,8s = refazer (com confirmação)
(() => {
  const b = $('#btnUndo'); let t = 0, long = false;
  const cancel = () => { clearTimeout(t); b.classList.remove('holding'); };
  b.addEventListener('pointerdown', () => {
    long = false; b.classList.add('holding');
    t = setTimeout(() => {
      long = true; b.classList.remove('holding'); buzz(30); sfx.tap();
      if (!redoStack.length) { toast('Nada pra refazer'); return; }
      confirmSheet('REFAZER?', 'Volta o que você acabou de desfazer, do jeito que tava antes do ↶.', 'REFAZER', redo);
    }, 800);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, cancel));
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.onclick = () => { if (long) { long = false; return; } sfx.tap(); undo(); };
})();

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
      <div class="hrow"><span class="mc ${x.red ? 'r' : ''}">${(CARDS[x.r] && CARDS[x.r].glyph) || x.r}<small>${CARDS[x.r] && CARDS[x.r].glyph ? '' : x.s}</small></span>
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
  likely: ['APONTA SEM DÓ', 'AMIZADE ACABA AQUI', 'TODO MUNDO SABE QUEM É'],
  truth: ['SEM MENTIRA, HEIN', 'CONFESSA LOGO', 'A RODA QUER SABER'],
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
  const o = opts();
  const joker = o.jokers && rand(8) === 0;
  const rank = joker ? (rand(2) ? '★1' : '★2') : RANKS[rand(13)];
  const suit = joker ? { s: '★', red: false } : SUITS[rand(4)];
  S.cards++; bumpStat(stats().ranks, rank);
  S.hist = [{ r: rank, s: suit.s, red: suit.red, by: dname(cur().id) }, ...(S.hist || [])].slice(0, 30);
  if (typeof S.chaosIn !== 'number') S.chaosIn = 4 + rand(13);
  S.chaosIn--;
  const chaos = o.chaos && S.chaosIn <= 0;
  if (S.chaosIn <= 0) S.chaosIn = 4 + rand(13);
  S.pending = { r: rank, s: suit, d: cur().id };
  save();
  if (chaos) showChaos(CHAOS[rand(CHAOS.length)], cur().id, () => showCard(rank, suit, cur().id));
  else showCard(rank, suit, cur().id);
};
function opts() {
  S.opts = S.opts || {};
  for (const [k, v] of Object.entries({ jokers: true, chaos: true, music: true, sfx: true })) if (!(k in S.opts)) S.opts[k] = v;
  return S.opts;
}
let turnDouble = false;

function showChaos(ev, drawer, cont, quick = false) {
  const L = $('#cardLayer');
  L.innerHTML = `
    <div class="chaos">
      <div class="ch-warn">⚠ EVENTO DE CAOS ⚠</div>
      <div class="ch-title">${ev.title}</div>
      <div class="ch-text">${ev.text}</div>
    </div>
    <div class="actions" id="acts"></div>`;
  clearTimeout(layerT); L.classList.remove('leaving', 'timing');
  L.classList.add('open', 'caos');
  MUSIC.duck(3); sfx.bad(); setTimeout(() => sfx.reveal(), 200); buzz([60, 40, 60, 40, 200]); shake();
  setTimeout(() => { burst(innerWidth / 2, innerHeight * .35, 60, 12); shake(); }, 300);
  const A = $('#acts', L);
  const go2 = () => { L.classList.remove('caos'); cont(); };
  if (quick) {
    if (ev.id === 'dbl') turnDouble = true;
    A.innerHTML = `<button class="btn yellow shine" id="ok">${ev.id === 'dbl' ? 'VER A CARTA ▸' : 'BORA ▸'}</button>`;
    $('#ok', A).onclick = go2; return;
  }
  const drinks = pre => {
    let sel = { ...pre };
    const draw = () => {
      const { total } = chain(sel);
      const ids = Object.keys(total).filter(id => total[id] > 0 && P(id));
      A.innerHTML = `
        <button class="who-bar" id="adj"><span class="wb-l">BEBE</span><span class="wb-n">${ids.length ? esc(ids.map(id => dname(id) + (total[id] > 1 ? ' ×' + total[id] : '')).join(', ')) : 'Toca em AJUSTAR'}</span><span class="wb-e">AJUSTAR</span></button>
        <button class="btn yellow shine" id="ok">${ids.length ? 'BEBERAM, BORA ▸' : 'SEGUE ▸'}</button>`;
      $('#adj', A).onclick = () => {
        sfx.tap();
        openSheet(`<div class="sheet-title">QUEM BEBE?</div><div id="sdp"></div>`, box => {
          drinkPanel($('#sdp', box), { preset: sel, label: 'OK ▸', okAlways: true, onCancel: closeSheet, onConfirm: (t, base) => { sel = base; closeSheet(); draw(); } });
        });
      };
      $('#ok', A).onclick = () => { const t = chain(sel).total; go2(); giveShots(t); };
    };
    draw();
  };
  if (ev.id === 'dbl') { turnDouble = true; A.innerHTML = `<button class="btn yellow shine" id="ok">VER A CARTA ▸</button>`; $('#ok', A).onclick = go2; }
  else if (ev.id === 'rev') { S.dir = -(S.dir || 1); save(); A.innerHTML = `<button class="btn yellow shine" id="ok">VER A CARTA ▸</button>`; $('#ok', A).onclick = go2; }
  else if (ev.id === 'all') { const pre = {}; S.players.forEach(p => pre[p.id] = 1); drinks(pre); }
  else if (ev.id === 'hand') drinks({});
  else if (ev.id === 'saint') { const low = [...S.players].sort((a, b) => a.shots - b.shots)[0]; drinks(low ? { [low.id]: 2 } : {}); }
}

function cardSize() {
  const h = innerHeight - 225;
  const w = Math.round(Math.min(innerWidth * .92, 430, h / 1.35));
  return { w, h: Math.round(Math.min(h, w * 1.6)) };
}

function sheetInput({ title, sub = '', html, okLabel, onOk }) {
  openSheet(`<div class="sheet-title">${esc(title)}</div>${sub ? `<div class="sheet-sub">${sub}</div>` : ''}${html}
    <div class="row2"><button class="btn blue small" data-c>VOLTAR</button><button class="btn yellow small" data-v>${okLabel}</button></div>`, box => {
    $('[data-c]', box).onclick = () => { sfx.tap(); closeSheet(); };
    $('[data-v]', box).onclick = () => onOk(box);
    $$('[data-enter]', box).forEach(f => f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); onOk(box); } }));
    const f = $('input', box); if (f && !$('.pgrid', box)) setTimeout(() => f.focus(), 250);
  });
}

function cardHTML(rank, suit, C, who, z, lol) {
  const { w: cw, h: ch } = cardSize();
  const col = suit.red ? 'red-s' : '';
  return `
    <div class="who">${who}</div>
    <div class="flip" style="--cw:${cw}px;--ch:${ch}px">
      <div class="flipper">
        <div class="card face">
          <div class="corner tl ${col}">${C.glyph ? '★' : rank + '<br>' + suit.s}</div>
          <div class="corner br ${col}">${C.glyph ? '★' : rank + '<br>' + suit.s}</div>
          <div class="big ${col} ${C.joker ? 'jk' : ''}">${C.glyph || rank}</div>
          ${C.joker ? '<div class="jtag">CORINGA</div>' : ''}
          <div class="band ${C.band || ''}">${esc(C.title)}</div>
          <div class="txt">${C.text}</div>
          ${C.note ? `<div class="note">${C.note}</div>` : ''}
        </div>
        <div class="back"></div>
      </div>
      ${z ? `<div class="stamp ${lol ? 'lol' : ''}">${esc(z)}</div>` : ''}
      ${turnDouble ? '<div class="dbl">x2 DOBRO</div>' : ''}
    </div>`;
}
function showCard(rank, suit, drawer) {
  const C = { ...card(rank) }, L = $('#cardLayer');
  if (C.kind === 'likely') C.text = `Quem aqui é mais provável de <b>${esc(LIKELY[rand(LIKELY.length)])}</b>?`;
  if (C.kind === 'truth') C.text = `<b>${esc(dname(drawer))}</b>: ${esc(TRUTHS[rand(TRUTHS.length)])}`;
  const z = zoe(C.kind), lol = LAUGH.includes(C.kind);
  L.innerHTML = cardHTML(rank, suit, C, esc(dname(drawer)) + ' tirou', z, lol) + '<div class="actions" id="acts"></div>';
  clearTimeout(layerT); L.classList.remove('leaving', 'timing');
  L.classList.add('open');

  if (C.kind === 'cs') S.cs = true;
  if (C.kind === 'nine' && !S.nines.includes(drawer)) S.nines.push(drawer);
  if (S.pending) S.pending.dbl = turnDouble;
  save();

  setTimeout(() => {
    const [x, y] = centerOf($('.flipper', L));
    burst(x, y, 46, 10); shake(); buzz([30, 40, 60]);
    MUSIC.duck();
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
          drinkPanel($('#sdp', box), { quota: C.n, label: 'PRONTO ▸', onCancel: closeSheet, onConfirm: t => { closeSheet(); bumpStat(stats().given, drawer, sumT(t) * (turnDouble ? 2 : 1)); endTurn(t); } });
        });
      };
      break;
    case 'game': case 'cs': case 'nine':
      A.innerHTML = C.kind === 'nine'
        ? `<button class="btn yellow" id="nx">GUARDEI ▸</button>`
        : `<button class="btn blue small timer-start" id="tm">⏱ CRONÔMETRO · 5s POR PESSOA</button>
           <div class="row2"><button class="btn red small" id="err">QUEM ERROU?</button><button class="btn yellow small" id="nx">PRÓXIMA ▸</button></div>`;
      $('#nx', A).onclick = () => { sfx.tap(); next(); };
      if ($('#err', A)) $('#err', A).onclick = () => { sfx.tap(); drinkSheet({ title: 'QUEM ERROU?', label: 'BEBEU ▸', onTurn: t => endTurn(t) }); };
      if ($('#tm', A)) $('#tm', A).onclick = () => { sfx.tap(); startTimer(A, drawer); };
      break;
    case 'rule':
      A.innerHTML = `<div class="row2"><button class="btn blue small" id="skip">PULAR</button><button class="btn yellow small" id="ok">CRIAR REGRA ▸</button></div>`;
      $('#skip', A).onclick = () => confirmSheet('PULAR O 8?', S.r8 ? `Ninguém cria regra nova. A atual continua: "${S.r8}".` : 'Ninguém cria regra dessa vez.', 'PULAR', () => next());
      $('#ok', A).onclick = () => {
        sfx.tap();
        sheetInput({
          title: 'REGRA NOVA', sub: S.r8 ? 'Troca a atual: "' + esc(S.r8) + '"' : 'Vale até sair outro 8.',
          html: '<input class="field" id="r8" maxlength="60" placeholder="Ex: proibido falar shot" enterkeyhint="done" data-enter>',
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
      $('#skip', A).onclick = () => confirmSheet('PULAR O 10?', 'Ninguém vira putinha dessa vez.', 'PULAR', () => next());
      $('#ok', A).onclick = () => {
        sfx.tap(); let pick = null;
        sheetInput({
          title: 'QUEM VAI SER?', sub: esc(dname(drawer)) + ' escolhe a putinha e o nome novo.',
          html: `<div class="pgrid" id="pg">${S.players.filter(p => p.id !== drawer).map(p => `<button class="pbtn" data-id="${p.id}"><span>${esc(dname(p.id))}</span></button>`).join('')}</div>
            <input class="field" id="nk" maxlength="16" placeholder="Nome novo..." enterkeyhint="done" data-enter>`,
          okLabel: 'FECHADO ▸',
          onOk: box => {
            const v = $('#nk', box).value.trim();
            if (!pick) { toast('Escolhe quem vai ser'); return; }
            if (!v) { $('#nk', box).focus(); return; }
            const low = v.toLowerCase();
            if (S.players.some(p => p.name.toLowerCase() === low) || S.pets.some(x => x.pet !== pick && x.nick.toLowerCase() === low)) { toast('Esse nome já tá na roda. Inventa outro'); $('#nk', box).focus(); return; }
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
    case 'likely':
      A.innerHTML = `<div class="row2"><button class="btn red small" id="err">QUEM FOI?</button><button class="btn yellow small" id="nx">PRÓXIMA ▸</button></div>`;
      $('#nx', A).onclick = () => { sfx.tap(); next(); };
      $('#err', A).onclick = () => { sfx.tap(); drinkSheet({ title: 'O MAIS APONTADO', label: 'BEBEU ▸', onTurn: t => endTurn(t) }); };
      break;
    case 'truth':
      A.innerHTML = `<div class="row2"><button class="btn red small" id="sh">PREFERIU 2 SHOTS</button><button class="btn yellow small" id="nx">RESPONDEU ▸</button></div>`;
      $('#nx', A).onclick = () => { sfx.tap(); next(); };
      $('#sh', A).onclick = () => { sfx.laugh(); endTurn(chain({ [drawer]: 2 }).total); };
      break;
  }
}

let layerT = 0;
function closeLayer() {
  const L = $('#cardLayer');
  setTimeout(() => L.classList.remove('timing'), 240);
  L.classList.add('leaving');
  clearTimeout(layerT);
  layerT = setTimeout(() => { L.classList.remove('open', 'leaving', 'caos'); L.innerHTML = ''; }, 230);
}
/* ---------- CRONÔMETRO ---------- */
let tmInt = 0;
function stopTimer() { clearInterval(tmInt); tmInt = 0; }
function startTimer(A, drawer, onEnd) {
  const LIM = 5;
  $('#cardLayer').classList.add('timing');
  let left = LIM, count = 0, last = Date.now();
  A.innerHTML = `
    <div class="timer"><svg viewBox="0 0 100 100"><circle class="tr-bg" cx="50" cy="50" r="44"/><circle class="tr" cx="50" cy="50" r="44"/></svg>
      <div class="tn" id="tn">${LIM}</div><div class="tc" id="tc">0 falaram</div></div>
    <button class="btn yellow shine big-tap" id="said">FALOU! ▸</button>
    <button class="linkbtn" id="tstop">parar cronômetro</button>`;
  const ring = $('.tr', A), C = 2 * Math.PI * 44;
  ring.style.strokeDasharray = C;
  const paint = () => {
    const f = Math.max(0, left) / LIM;
    ring.style.strokeDashoffset = C * (1 - f);
    ring.classList.toggle('hot', left <= 2);
    $('#tn', A).textContent = Math.ceil(Math.max(0, left));
  };
  paint();
  stopTimer();
  let lastSec = LIM;
  tmInt = setInterval(() => {
    const now = Date.now(); left -= (now - last) / 1000; last = now;
    const sec = Math.ceil(left);
    if (sec !== lastSec && sec > 0) { lastSec = sec; tone(sec <= 2 ? 1200 : 900, .05, { type: 'square', vol: .05 }); if (sec <= 2) buzz(15); }
    paint();
    if (left <= 0) {
      stopTimer();
      MUSIC.duck(2.5); sfx.bad(); setTimeout(sfx.laugh, 300); buzz([80, 40, 80, 40, 200]); shake();
      const fl = document.createElement('div'); fl.className = 'timeout'; fl.innerHTML = '<b>TRAVOU!</b><span>BEBE KKKK</span>';
      $('#app').appendChild(fl); setTimeout(() => fl.remove(), 1300);
      burst(innerWidth / 2, innerHeight / 2, 60, 12);
      if (onEnd) setTimeout(() => { A.innerHTML = '<button class="btn yellow shine" id="nx2">PRÓXIMA ▸</button>'; $('#nx2', A).onclick = onEnd; }, 900);
      else setTimeout(() => drinkSheet({ title: 'QUEM TRAVOU?', label: 'BEBEU ▸', onTurn: t => endTurn(t) }), 900);
    }
  }, 50);
  $('#said', A).onclick = () => {
    if (!tmInt) return;
    count++; left = LIM; lastSec = LIM; last = Date.now();
    sfx.coin(0); buzz(12);
    $('#tc', A).textContent = count + (count > 1 ? ' falaram' : ' falou');
    const t = $('.timer', A); t.classList.remove('kick'); void t.offsetWidth; t.classList.add('kick');
    paint();
  };
  $('#tstop', A).onclick = () => { stopTimer(); sfx.tap(); if (onEnd) onEnd(); else next(); };
  function next() { endTurn(); }
}

function endTurn(total, rulePop) {
  stopTimer();
  closeLayer();
  S.pending = null;
  if (turnDouble && total && typeof total === 'object') { total = { ...total }; for (const k in total) total[k] *= 2; }
  turnDouble = false;
  const n0 = S.players.length;
  S.turn = (S.turn + (S.dir || 1) + n0) % n0;
  const hits = streakTurn(total && typeof total === 'object' ? total : null);
  save(); render.mesa(); busy = false;
  if (total && typeof total === 'object') {
    giveShots(total);
    const n = Object.keys(total).filter(k => total[k] > 0).length;
    if (hits.length) setTimeout(() => comboPop(hits), 140 * n + 350);
  }
  checkAch(hits.length ? 2100 + hits[0][1] * 190 : 900);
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
  setTimeout(() => checkAch(0), 140 * list.length + 600);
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
$('#btnZerar').onclick = () => confirmSheet('ZERAR PLACAR?', 'Shots, cartas, combos, conquistas e retrospectiva voltam pro zero. As regras do 6, 8 e putinhas continuam. Dá pra voltar com ↶ na mesa.', 'ZERAR', () => {
  S.stats = null; S.streak = {}; S.hist = []; S.ach = {}; S.dry = {}; S.startedAt = Date.now();
  snap(); S.players.forEach(p => p.shots = 0); S.cards = 0; save(); render.placar();
});

/* ---------- REGRAS ---------- */
render.regras = () => {
  $('#regrasList').innerHTML = RANKS.map((r, i) => {
    const C = card(r);
    return `<div class="rg"><div class="mc ${i % 2 ? '' : 'r'}">${r}</div>
      <div style="flex:1"><h3>${esc(C.title)}${C.edited ? ' <span class="tag">editada</span>' : ''}</h3><p>${plain(C.text)}</p>${C.note ? `<small>${C.note}</small>` : ''}</div>
      <button class="edit" data-edit="${r}" aria-label="Editar">✎</button></div>`;
  }).join('') + `<h4 class="rsec">CORINGAS <small>~1 em 8 cartas</small></h4>` + ['★1', '★2'].map(r => `<div class="rg"><div class="mc">★</div><div style="flex:1"><h3>${CARDS[r].title}</h3><p>${r === '★1' ? 'Uma pergunta tipo "quem é mais provável de vomitar hoje?". Conta até 3, todo mundo aponta. O mais apontado bebe.' : 'Uma pergunta pra quem tirou. Responde a verdade ou toma 2 shots.'}</p></div></div>`).join('')
    + `<h4 class="rsec">EVENTOS DE CAOS <small>a cada 4 a 16 cartas</small></h4>` + CHAOS.map(e => `<div class="rg"><div class="mc r">!</div><div style="flex:1"><h3>${e.title}</h3><p>${plain(e.text)}</p></div></div>`).join('')
    + `<p class="hint" style="margin-top:6px">Liga e desliga coringas e caos no menu ≡ da mesa. Toca no ✎ pra mudar a regra do jeito que vocês jogam.</p><div class="credit">${CREDIT}</div>`;
};
$('#regrasList').addEventListener('click', e => {
  const b = e.target.closest('[data-edit]'); if (!b) return; sfx.tap();
  const r = b.dataset.edit, C = CARDS[r], c = (S.custom || {})[r] || {};
  openSheet(`<div class="sheet-title">CARTA ${r}</div><div class="sheet-sub">Muda o texto do jeito que vocês jogam. O que o app faz na carta continua igual.</div>
    <input class="field" id="et" maxlength="24" value="${esc(c.title || C.title)}">
    <textarea class="field" id="ex" rows="4" maxlength="240">${esc(c.text || plain(C.text))}</textarea>
    <div class="row2"><button class="btn blue small" data-reset>ORIGINAL</button><button class="btn yellow small" data-save>SALVAR</button></div>`, box => {
    $('[data-reset]', box).onclick = () => confirmSheet('VOLTAR AO ORIGINAL?', `O texto que vocês escreveram na carta ${r} some.`, 'VOLTAR AO ORIGINAL', () => { if (S.custom) delete S.custom[r]; save(); render.regras(); toast('Voltou ao original'); });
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
  if (!S.players.length) { toast('Sem jogadores ainda'); return; }
  toast('Gerando imagem…');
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
  T('BORA', 0, -150, { s: 64, col: '#0a0f2e', al: 'center' }); T('BORA', 0, -156, { s: 64, col: '#fff5dc', al: 'center' });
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
  T(CREDIT, W / 2, H - 60, { f: 'Rubik', w: '500', s: 22, col: 'rgba(127,178,255,.5)', al: 'center' });
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'bora-sueca-placar.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Placar Bora Sueca' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bora-sueca-placar.png'; a.click();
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
  S.streak = S.streak || {}; S.dry = S.dry || {};
  const hits = [];
  S.players.forEach(p => {
    S.dry[p.id] = total && total[p.id] > 0 ? 0 : (S.dry[p.id] || 0) + 1;
    if (total && total[p.id] > 0) {
      const n = (S.streak[p.id] || 0) + 1; S.streak[p.id] = n;
      const st = stats(); if (n > (st.combo[p.id] || 0)) st.combo[p.id] = n;
      if (n >= 2) hits.push([p.id, n]);
    } else S.streak[p.id] = 0;
  });
  return hits.sort((a, b) => b[1] - a[1]);
}
/* ---------- CONQUISTAS ---------- */
const ACH = [
  { id: 'first', t: 'PRIMEIRO GOLE', d: 'Primeiro shot da noite', test: (p, st) => p.shots >= 1 && !Object.values(S.ach || {}).some(a => a.includes('first')) },
  { id: 'f10', t: 'FÍGADO DE AÇO', d: '10 shots na noite', test: p => p.shots >= 10 },
  { id: 'f20', t: 'LENDA VIVA', d: '20 shots na noite', test: p => p.shots >= 20 },
  { id: 'f30', t: 'CHAMA O SAMU', d: '30 shots na noite', test: p => p.shots >= 30 },
  { id: 'fire', t: 'EM CHAMAS', d: 'Combo x3', test: (p, st) => (st.combo[p.id] || 0) >= 3 },
  { id: 'dry', t: 'INTOCÁVEL', d: '8 cartas seguidas sem beber', test: p => (S.dry || {})[p.id] >= 8 && S.players.length >= 3 },
  { id: 'exec', t: 'CARRASCO', d: 'Distribuiu 6 shots', test: (p, st) => (st.given[p.id] || 0) >= 6 },
  { id: 'pimp', t: 'CAFETÃO MASTER', d: '2 putinhas ao mesmo tempo', test: p => S.pets.filter(x => x.pimp === p.id).length >= 2 },
  { id: 'pet2', t: 'DISPUTADO', d: 'Virou putinha 2 vezes', test: (p, st) => (st.pet[p.id] || 0) >= 2 },
];
let achQ = [], achBusy = false;
function checkAch(delay = 900) {
  if (!S.players.length) return;
  S.ach = S.ach || {};
  const st = stats();
  for (const p of S.players) {
    const have = S.ach[p.id] = S.ach[p.id] || [];
    for (const a of ACH) if (!have.includes(a.id) && a.test(p, st)) { have.push(a.id); achQ.push([p.id, a]); }
  }
  save();
  if (achQ.length && !achBusy) { achBusy = true; setTimeout(nextAch, delay); }
}
function nextAch() {
  const it = achQ.shift(); if (!it) { achBusy = false; return; }
  achBusy = true;
  const [id, a] = it;
  const el = document.createElement('div'); el.className = 'ach';
  el.innerHTML = `<div class="ach-ic">★</div><div><small>CONQUISTA · ${esc(dname(id))}</small><b>${esc(a.t)}</b><em>${esc(a.d)}</em></div>`;
  $('#app').appendChild(el);
  [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, { at: i * .08, type: 'triangle', vol: .07 }));
  buzz([20, 30, 20]);
  setTimeout(() => { const r = el.getBoundingClientRect(); burst(r.left + 30, r.top + r.height / 2, 24, 6); }, 250);
  setTimeout(() => el.classList.add('out'), 2300);
  setTimeout(() => { el.remove(); nextAch(); }, 2600);
}

const COMBO_TXT = ['', '', 'DE NOVO KKKK', 'TÁ FREGUÊS', 'ALGUÉM SALVA', 'LENDÁRIO', 'CHAMA O SAMU'];
const COMBO_HUES = ['#ffcc2e', '#ffcc2e', '#ffb020', '#ff8a1e', '#ff5a1e', '#ff3a3a', '#ff2266'];
function comboPop(hits) {
  if (!hits.length) return;
  const [id, n] = hits[0];
  const el = document.createElement('div');
  el.className = 'combo' + (n >= 4 ? ' mega' : '');
  el.innerHTML = `<div class="c1">COMBO</div><div class="c2"><span id="cnum">x1</span></div><div class="c3">${esc(dname(id))}</div><div class="c4">${COMBO_TXT[Math.min(n, 6)]}</div>`;
  $('#app').appendChild(el);
  MUSIC.duck(2.5 + n * .2);
  buzz([40, 30, 40]);
  const num = $('#cnum', el), STEP = 190;
  // escada musical: sobe meio tom a cada degrau, em cima de uma base de cassino
  const base = 392; // sol
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  for (let i = 1; i <= n; i++) {
    setTimeout(() => {
      num.textContent = 'x' + i;
      num.style.color = COMBO_HUES[Math.min(i, COMBO_HUES.length - 1)];
      num.style.fontSize = (96 + i * 14) + 'px';
      num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick');
      const f = base * Math.pow(2, scale[Math.min(i - 1, scale.length - 1)] / 12);
      tone(f, .14, { type: 'square', vol: .06 }); tone(f * 2, .08, { type: 'triangle', vol: .03, at: .02 });
      buzz(20 + i * 6);
      const r = num.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 10 + i * 6, 5 + i);
      if (i === n) {
        // jackpot: arpejo + acorde
        setTimeout(() => {
          const top = base * Math.pow(2, scale[Math.min(n, scale.length - 1)] / 12);
          [1, 1.26, 1.5, 2].forEach((m, k) => tone(top * m, .5, { type: 'triangle', vol: .05, at: k * .05 }));
          tone(top / 2, .6, { type: 'sawtooth', vol: .035 });
          noise(.25, .05);
          el.classList.add('done'); shake(); buzz([30, 30, 80]);
          const r2 = num.getBoundingClientRect();
          burst(r2.left + r2.width / 2, r2.top + r2.height / 2, 40 + n * 12, 10 + n);
        }, 120);
      }
    }, 260 + (i - 1) * STEP);
  }
  setTimeout(() => el.classList.add('out'), 260 + n * STEP + 1300);
  setTimeout(() => el.remove(), 260 + n * STEP + 1700);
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
  out.push({ k: 'A NOITE EM NÚMEROS', big: `${S.cards} cartas`, num: tot, unit: 'shots', cap: !S.cards ? 'Nem começou a noite. Bora tirar carta.' : mins ? `em ${dur} de jogo. Ninguém aqui tá sóbrio.` : 'Ninguém aqui tá sóbrio.' });
  if (sorted[0] && sorted[0].shots) out.push({ k: sorted[0].g === 'f' ? 'RAINHA DO FÍGADO' : 'REI DO FÍGADO', big: dname(sorted[0].id), num: sorted[0].shots, unit: 'shots', cap: 'Amanhã não lembra de nada. A gente lembra.' });
  const g = topOf(st.given, alive);
  if (g) out.push({ k: 'O CARRASCO', big: dname(g[0]), num: g[1], unit: 'shots dados', cap: 'Distribuiu sofrimento sem dó.' });
  const c = topOf(st.combo, alive);
  if (c && c[1] >= 2) out.push({ k: 'COMBO MAIS BRUTAL', big: dname(c[0]), num: 'x' + c[1], unit: 'seguidas', cap: 'O baralho tinha algo pessoal contra.' });
  const r = topOf(st.ranks);
  if (r) out.push({ k: 'CARTA DA NOITE', big: (CARDS[r[0]] ? card(r[0]).title : r[0]), num: (CARDS[r[0]] && CARDS[r[0]].glyph) || r[0], unit: `saiu ${r[1]}x`, cap: 'A mais tirada da rodada.' });
  const pt = topOf(st.pet, alive);
  if (pt) out.push({ k: 'PUTINHA OFICIAL', big: dname(pt[0]), num: pt[1], unit: pt[1] > 1 ? 'vezes' : 'vez', cap: 'Todo mundo quis. Ninguém respeitou.' });
  const low = [...ps].sort((a, b) => a.shots - b.shots)[0];
  if (low && sorted.length > 2 && low.shots < sorted[0].shots) out.push({ k: 'O SANTO', big: dname(low.id), num: low.shots, unit: 'shots', cap: 'Suspeito. Muito suspeito.' });
  const achs = Object.entries(S.ach || {}).flatMap(([id, l]) => P(id) ? l.map(a => [id, a]) : []);
  if (achs.length) {
    const best = Object.entries(S.ach || {}).filter(([id]) => P(id)).sort((a, b) => b[1].length - a[1].length)[0];
    out.push({ k: 'CONQUISTAS DA NOITE', big: dname(best[0]), num: achs.length, unit: 'desbloqueadas', cap: `${dname(best[0])} pegou ${best[1].length}: ${best[1].map(a => (ACH.find(x => x.id === a) || {}).t).filter(Boolean).join(', ')}.` });
  }
  out.push({ final: true });
  return out;
}

let rIdx = 0, rList = [], rTimer = 0, retroEnd = false;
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
      <div class="row2"><button class="btn yellow shine small" id="rcards">CARTÕES DA NOITE</button><button class="btn blue small" id="rshare">POSTAR RESUMO</button></div>
      ${retroEnd ? '<div class="row2"><button class="btn blue small" id="rdone">CONTINUAR JOGANDO</button><button class="btn red small" id="rnew">JOGO NOVO</button></div>' : '<button class="btn blue small" id="rdone">FECHAR</button>'}
      <div class="credit">${CREDIT}</div>`;
    $('#rshare').onclick = shareStory;
    $('#rcards').onclick = () => { sfx.tap(); clearTimeout(rTimer); go('cartoes'); };
    $('#rdone').onclick = () => { sfx.tap(); retroEnd = false; back(); };
    if ($('#rnew')) $('#rnew').onclick = () => confirmSheet('FECHAR A NOITE?', 'Começa um jogo novo com a mesma roda. Shots, regras, putinhas e conquistas zeram. Posta a retrospectiva antes, se quiser guardar.', 'JOGO NOVO', () => { retroEnd = false; resetGame(); prev = ['home']; go('roda', false); });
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
  sfx.tap(); toast('Gerando imagem…');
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
  T('BORA', 0, -164, { s: 70, col: '#0a0f2e' }); T('BORA', 0, -170, { s: 70, col: '#fff5dc' });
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
  T(CREDIT, W / 2, H - 70, { f: 'Rubik', w: '500', s: 24, col: 'rgba(127,178,255,.5)' });
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'bora-sueca-retrospectiva.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Retrospectiva Bora Sueca' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bora-sueca-retrospectiva.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
}
$('#btnRetro').onclick = () => { sfx.tap(); retroEnd = false; go('retro'); };

/* ---------- CARTÕES DA NOITE (um por jogador) ---------- */
function nightCards() {
  const st = stats(), ps = [...S.players];
  if (!ps.length) return [];
  const sorted = [...ps].sort((a, b) => b.shots - a.shots);
  const fem = p => p.g === 'f';
  const achN = id => ((S.ach || {})[id] || []).length;
  const taken = new Set(), title = {};
  const give = (id, t, why) => { if (id && !taken.has(id)) { taken.add(id); title[id] = { t, why }; } };
  const top = (fn, min = 1) => { const c = ps.filter(p => fn(p) >= min).sort((a, b) => fn(b) - fn(a)); return c.find(p => !taken.has(p.id)); };
  let p;
  if ((p = top(x => x.shots)) ) give(p.id, fem(p) ? 'RAINHA DO FÍGADO' : 'REI DO FÍGADO', 'quem mais bebeu');
  if ((p = top(x => st.given[x.id] || 0, 2))) give(p.id, fem(p) ? 'A CARRASCA' : 'O CARRASCO', 'quem mais mandou beber');
  if ((p = top(x => st.combo[x.id] || 0, 2))) give(p.id, 'FREGUÊS DO BARALHO', 'maior combo da noite');
  if ((p = top(x => st.pet[x.id] || 0))) give(p.id, 'PUTINHA OFICIAL', 'mais vezes putinha');
  if ((p = top(x => achN(x.id), 2))) give(p.id, fem(p) ? 'COLECIONADORA' : 'COLECIONADOR', 'mais conquistas');
  if (ps.length > 2) { const low = [...ps].sort((a, b) => a.shots - b.shots).find(x => !taken.has(x.id)); if (low && low.shots < sorted[0].shots) give(low.id, fem(low) ? 'SANTA DO PAU OCO' : 'SANTO DO PAU OCO', 'quem menos bebeu'); }
  for (const x of ps) if (!taken.has(x.id)) {
    const t = x.shots === 0 ? 'FANTASMA DA RODADA' : x.shots <= 3 ? (fem(x) ? 'TURISTA' : 'TURISTA') : x.shots <= 7 ? 'FIRME E FORTE' : (fem(x) ? 'PROFISSIONAL' : 'PROFISSIONAL');
    give(x.id, t, 'estilo da noite');
  }
  return sorted.map((x, i) => ({
    id: x.id, pos: i + 1, name: dname(x.id), shots: x.shots, combo: st.combo[x.id] || 0, given: st.given[x.id] || 0,
    ach: ((S.ach || {})[x.id] || []).map(a => (ACH.find(z => z.id === a) || {}).t).filter(Boolean), ...title[x.id],
  }));
}
let cardsList = [];
render.cartoes = () => {
  cardsList = nightCards();
  const date = new Date().toLocaleDateString('pt-BR');
  $('#cardsTrack').innerHTML = cardsList.map(c => `
    <div class="ncard-wrap"><div class="ncard ${c.pos === 1 ? 'gold' : ''}">
      <div class="nc-top"><span>#${c.pos}</span><span>${date}</span></div>
      <div class="nc-crown">${c.pos === 1 ? '♛' : '★'}</div>
      <div class="nc-name">${esc(c.name)}</div>
      <div class="nc-title">${c.t}</div>
      <div class="nc-why">${c.why}</div>
      <div class="nc-stats">
        <div><b>${c.shots}</b><small>shots</small></div>
        <div><b>${c.combo ? 'x' + c.combo : '—'}</b><small>maior combo</small></div>
        <div><b>${c.given}</b><small>mandou beber</small></div>
      </div>
      <div class="nc-ach">${c.ach.length ? c.ach.slice(0, 4).map(a => `<span>★ ${esc(a)}</span>`).join('') : '<span class="none">sem conquistas… ainda</span>'}</div>
      <div class="nc-foot">BORA SUECA</div>
    </div>
    <button class="btn yellow small shine" data-post="${c.id}">POSTAR ESSE</button></div>`).join('')
    || '<p class="hint">Ninguém na roda ainda.</p>';
  $('#cardsDots').innerHTML = cardsList.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  $('#cardsTrack').scrollLeft = 0;
  setTimeout(() => { const r = $('#cardsTrack').getBoundingClientRect(); burst(innerWidth / 2, r.top + 120, 40, 9); sfx.reveal(); }, 300);
};
$('#cardsTrack').addEventListener('scroll', () => {
  const t = $('#cardsTrack'), i = Math.round(t.scrollLeft / t.clientWidth);
  $$('#cardsDots i').forEach((d, k) => d.classList.toggle('on', k === i));
}, { passive: true });
$('#cardsTrack').addEventListener('click', e => { const b = e.target.closest('[data-post]'); if (b) shareNightCard(b.dataset.post); });

async function shareNightCard(id) {
  sfx.tap(); toast('Gerando seu cartão…');
  try { await document.fonts.ready; } catch (e) {}
  const c = cardsList.find(x => x.id === id); if (!c) return;
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W * .5, H); gr.addColorStop(0, '#2a5cff'); gr.addColorStop(.5, '#1638b8'); gr.addColorStop(1, '#070d2b');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
  const T = (t, x, y, { f = 'Bungee', s = 40, col = '#fff5dc', al = 'center', w = '' } = {}) => { g.font = `${w} ${s}px ${f}, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); };
  const fit = (t, max, s, f = 'Bungee', w = '') => { let z = s; g.font = `${w} ${z}px ${f}, sans-serif`; while (g.measureText(t).width > max && z > 30) { z -= 4; g.font = `${w} ${z}px ${f}, sans-serif`; } return z; };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  // logo
  g.save(); g.translate(W / 2, 210); g.rotate(-.04);
  T('BORA', 0, -120, { s: 60, col: '#0a0f2e' }); T('BORA', 0, -126, { s: 60, col: '#fff5dc' });
  T('SUECA', 0, 18, { s: 150, col: '#0a0f2e' }); T('SUECA', 0, 8, { s: 150, col: '#ff3a3a' }); T('SUECA', 0, 0, { s: 150, col: '#ffcc2e' });
  g.restore();
  T('CARTÃO DA NOITE · ' + new Date().toLocaleDateString('pt-BR'), W / 2, 300, { s: 34, col: '#7fb2ff' });
  // carta
  const cx = 150, cy = 380, cw = W - 300, ch = 1260;
  g.save(); g.translate(W / 2, cy + ch / 2); g.rotate(-.025); g.translate(-W / 2, -(cy + ch / 2));
  g.fillStyle = '#0a0f2e'; rr(cx, cy + 18, cw, ch, 40); g.fill();
  g.fillStyle = c.pos === 1 ? '#ffcc2e' : '#fff5dc'; rr(cx, cy, cw, ch, 40); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#0a0f2e'; rr(cx, cy, cw, ch, 40); g.stroke();
  T('#' + c.pos, cx + 50, cy + 90, { s: 60, col: '#1638b8', al: 'left' });
  T(c.pos === 1 ? '♛' : '★', W / 2, cy + 270, { s: 170, col: c.pos === 1 ? '#ff3a3a' : '#1638b8' });
  let z = fit(c.name.toUpperCase(), cw - 120, 110);
  T(c.name.toUpperCase(), W / 2, cy + 430, { s: z, col: '#0a0f2e' });
  // faixa do título
  g.fillStyle = '#0a0f2e'; rr(cx + 30, cy + 480, cw - 60, 130, 18); g.fill();
  g.fillStyle = '#ff3a3a'; rr(cx + 30, cy + 470, cw - 60, 130, 18); g.fill();
  z = fit(c.t, cw - 120, 66);
  T(c.t, W / 2, cy + 560, { s: z, col: '#fff' });
  T(c.why, W / 2, cy + 670, { f: 'Rubik', w: '700', s: 36, col: '#3a4470' });
  // números
  const cols = [[String(c.shots), 'SHOTS'], [c.combo ? 'x' + c.combo : '—', 'MAIOR COMBO'], [String(c.given), 'MANDOU BEBER']];
  cols.forEach(([v, l], i) => {
    const x = cx + cw / 6 + i * cw / 3;
    T(v, x, cy + 830, { s: 96, col: '#0a0f2e' });
    T(l, x, cy + 880, { f: 'Rubik', w: '900', s: 26, col: '#3a4470' });
  });
  // conquistas
  const achs = c.ach.slice(0, 3);
  (achs.length ? achs : ['sem conquistas… ainda']).forEach((a, i) => {
    T((achs.length ? '★ ' : '') + a, W / 2, cy + 980 + i * 60, { f: 'Rubik', w: '900', s: 38, col: achs.length ? '#1638b8' : '#8a90a8' });
  });
  T('BORA SUECA', W / 2, cy + ch - 50, { s: 34, col: '#0a0f2e' });
  g.restore();
  T(CREDIT, W / 2, H - 70, { f: 'Rubik', w: '500', s: 24, col: 'rgba(127,178,255,.55)' });
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const file = new File([blob], 'bora-sueca-' + c.name.toLowerCase().replace(/[^\w]+/g, '-') + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Meu cartão da noite · Bora Sueca' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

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
    const clearHash = () => { if (location.hash) history.replaceState(null, '', location.pathname); };
    $('[data-no]', box).onclick = () => { sfx.tap(); closeSheet(); clearHash(); };
    $('[data-yes]', box).onclick = () => { closeSheet(); applyRules(rules); clearHash(); };
    const cp = $('[data-copy]', box);
    if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(location.hash.slice(1)); toast('CÓDIGO COPIADO'); } catch (e) { toast('Não deu pra copiar'); } };
  });
}
$('#btnShareRules').onclick = async () => {
  sfx.tap();
  const n = Object.keys(S.custom || {}).length;
  if (!n) { toast('Edita alguma carta no ✎ primeiro'); return; }
  const url = rulesLink();
  if (navigator.share) { try { await navigator.share({ title: 'Regras da casa · Bora Sueca', text: 'Nossas regras do Bora Sueca. Abre e toca em USAR:', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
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

/* ---------- MÚSICA DE FUNDO (lo-fi de cassino, gerada no app) ---------- */
const MUSIC = (() => {
  const BPM = 74, S16 = 60 / BPM / 4, VOL = .4;
  // Dm9 → G13 → Cmaj9 → A7(b9): ii-V-I com cara de cassino
  const PROG = [
    { root: 38, v: [53, 57, 60, 64], mel: [69, 72] },
    { root: 43, v: [53, 57, 59, 64], mel: [71, 67] },
    { root: 36, v: [52, 55, 59, 62], mel: [67, 64, 71] },
    { root: 45, v: [52, 55, 58, 61], mel: [64, 67] },
  ];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let on = false, bus, timer = 0, step = 0, nextT = 0, crack, noiseBuf;

  function nbuf(a) {
    if (noiseBuf) return noiseBuf;
    noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  function env(a, g, t, peak, att, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function keys(a, m, t, dur, vel) { // piano elétrico macio
    const g = a.createGain(), o1 = a.createOscillator(), o2 = a.createOscillator(), g2 = a.createGain();
    o1.type = 'sine'; o1.frequency.value = hz(m) * (1 + (Math.random() - .5) * .002);
    o2.type = 'sine'; o2.frequency.value = hz(m) * 2; g2.gain.value = .18;
    o1.connect(g); o2.connect(g2).connect(g); g.connect(bus);
    env(a, g, t, .05 * vel, .025, dur);
    o1.start(t); o2.start(t); o1.stop(t + dur + .05); o2.stop(t + dur + .05);
  }
  function bass(a, m, t, dur, vel = 1) {
    const g = a.createGain(), o = a.createOscillator(), f = a.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.value = 520;
    o.connect(f).connect(g).connect(bus); env(a, g, t, .16 * vel, .02, dur);
    o.start(t); o.stop(t + dur + .05);
  }
  function kick(a, t, vel = 1) {
    const g = a.createGain(), o = a.createOscillator();
    o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    o.connect(g).connect(bus); env(a, g, t, .32 * vel, .005, .28);
    o.start(t); o.stop(t + .3);
  }
  function hit(a, t, { f = 1800, q = .8, type = 'bandpass', peak = .06, dur = .14 } = {}) {
    const s = a.createBufferSource(), bf = a.createBiquadFilter(), g = a.createGain();
    s.buffer = nbuf(a); bf.type = type; bf.frequency.value = f; bf.Q.value = q;
    s.connect(bf).connect(g).connect(bus); env(a, g, t, peak, .003, dur);
    s.start(t, Math.random() * .5, dur + .05);
  }
  function crackle(a) { // chiado de vinil bem baixinho
    const len = a.sampleRate * 3, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * .08 + (Math.random() < .0006 ? (Math.random() - .5) * 1.6 : 0);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; s.loop = true; f.type = 'highpass'; f.frequency.value = 1200; g.gain.value = .05;
    s.connect(f).connect(g).connect(bus); s.start(); return s;
  }
  function play(a, s, t) {
    const bar = Math.floor(s / 16) % 4, b = s % 16, ch = PROG[bar];
    if (b === 0) ch.v.forEach((m, i) => keys(a, m, t + i * .012, S16 * 13, .9));
    if (b === 11) ch.v.slice(1).forEach((m, i) => keys(a, m, t + i * .01, S16 * 4, .45));
    if (b === 0) bass(a, ch.root, t, S16 * 5);
    if (b === 6) bass(a, ch.root + 7, t, S16 * 2, .6);
    if (b === 10) bass(a, ch.root + 12, t, S16 * 3, .7);
    if (b === 14) bass(a, ch.root + 10, t, S16 * 2, .5);
    if (b === 0 || b === 10) kick(a, t, b ? .7 : 1);
    if (b === 7 && bar % 2) kick(a, t, .45);
    if (b === 4 || b === 12) hit(a, t, { f: 1500, q: .7, peak: .05, dur: .16 });
    if (b % 2 === 0) hit(a, t, { f: 8000, type: 'highpass', q: .5, peak: b % 4 ? .012 : .02, dur: .045 });
    // melodia curta, de vez em quando
    if ((s >> 6) % 2 === 1 && (b === 8 || b === 12 || b === 14)) {
      const m = ch.mel[(b / 2) % ch.mel.length | 0]; if (m) keys(a, m + 12, t, S16 * 3, .55);
    }
  }
  function sched() {
    const a = AC; if (!a || !on) return;
    while (nextT < a.currentTime + .4) {
      play(a, step, nextT);
      nextT += step % 2 === 0 ? S16 * 1.18 : S16 * .82; // swing
      step = (step + 1) % 128;
    }
  }
  return {
    start() {
      const a = ac(); if (!a || on) return; on = true;
      bus = a.createGain(); bus.gain.value = 0.0001;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = .4;
      bus.connect(lp).connect(a.destination);
      bus.gain.setTargetAtTime(VOL, a.currentTime, .9);
      nextT = a.currentTime + .15; step = 0;
      crack = crackle(a);
      clearInterval(timer); timer = setInterval(sched, 90); sched();
    },
    stop() {
      if (!on) return; on = false; clearInterval(timer);
      const a = AC, b = bus, c = crack;
      try { b.gain.cancelScheduledValues(a.currentTime); b.gain.setTargetAtTime(0.0001, a.currentTime, .25); } catch (e) {}
      setTimeout(() => { try { c.stop(); b.disconnect(); } catch (e) {} }, 1500);
    },
    duck(sec = 2.2) {
      if (!on) return; const t = AC.currentTime;
      try { bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(VOL * .3, t, .06); bus.gain.setTargetAtTime(VOL, t + sec, .7); } catch (e) {}
    },
    get on() { return on; },
  };
})();
const wantMusic = () => !S.muted && opts().music !== false;
if (S.muted) { S.muted = false; save(); }
function syncMusic() { if (wantMusic() && document.visibilityState === 'visible') MUSIC.start(); else MUSIC.stop(); }
document.addEventListener('pointerdown', () => { if (wantMusic() && !MUSIC.on) MUSIC.start(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (AC) syncMusic(); });

/* ---------- MODO RÁPIDO ---------- */
const QUICK = { n: 0, chaosIn: 4 + rand(13) };
render.rapido = () => { $('#qcount').textContent = QUICK.n ? QUICK.n + (QUICK.n > 1 ? ' cartas' : ' carta') : 'bora'; keepAwake(); };
$('#btnQuick').onclick = () => { sfx.tap(); ac(); go('rapido'); };
$('#qdeck').onclick = () => {
  if (busy) return; busy = true;
  ac(); sfx.swoosh(); buzz(20); keepAwake();
  const o = opts(), joker = o.jokers && rand(8) === 0;
  const rank = joker ? (rand(2) ? '★1' : '★2') : RANKS[rand(13)];
  const suit = joker ? { s: '★', red: false } : SUITS[rand(4)];
  QUICK.n++; QUICK.chaosIn--;
  const chaos = o.chaos && QUICK.chaosIn <= 0;
  if (QUICK.chaosIn <= 0) QUICK.chaosIn = 4 + rand(13);
  render.rapido();
  if (chaos) showChaos(CHAOS[rand(CHAOS.length)], null, () => showQuick(rank, suit), true);
  else showQuick(rank, suit);
};
$('#btnQInfo').onclick = () => {
  sfx.tap();
  openSheet(`
    <div class="menu-head"><div class="sheet-title">MODO RÁPIDO</div><button class="icon" data-x aria-label="Fechar">✕</button></div>
    <div class="info-list">
      <div class="info-it"><b>COMO JOGA</b><p>Toca no monte, lê a carta em voz alta e passa o celular pro próximo. Não precisa pôr nome de ninguém.</p></div>
      <div class="info-it"><b>O QUE TEM</b><p>Todas as cartas da Sueca com as regras e a zoeira. <b>Coringas</b> (carta surpresa, ★) e <b>eventos de caos</b> (a cada 4 a 16 cartas) também aparecem.</p></div>
      <div class="info-it"><b>CRONÔMETRO</b><p>No 5, 6 e 7 dá pra ligar o ⏱. São 5 segundos por pessoa. Travou, bebe.</p></div>
      <div class="info-it"><b>O QUE NÃO TEM</b><p>Placar, combo, conquistas, putinha guardada e retrospectiva. A galera lembra das regras do 6, 8 e 10 de cabeça.</p></div>
      <div class="info-it"><b>QUER O JOGO COMPLETO?</b><p>Volta no ◂ e toca em <b>JOGAR</b>. Lá você põe os nomes e o app conta tudo.</p></div>
    </div>
    <button class="btn blue small" data-r>VER TODAS AS CARTAS</button>
    <div class="credit">${CREDIT}</div>`, box => {
    $('[data-x]', box).onclick = () => { sfx.tap(); closeSheet(); };
    $('[data-r]', box).onclick = () => { sfx.tap(); closeSheet(); go('regras'); };
  });
};
function showQuick(rank, suit) {
  const C = { ...card(rank) }, L = $('#cardLayer');
  if (C.kind === 'likely') C.text = `Quem aqui é mais provável de <b>${esc(LIKELY[rand(LIKELY.length)])}</b>?`;
  if (C.kind === 'truth') C.text = `<b>Quem tirou</b>: ${esc(TRUTHS[rand(TRUTHS.length)])}`;
  if (C.kind === 'truth' && !C.edited) C.note = 'Responde a verdade ou toma <b>2 shots</b>.';
  const z = zoe(C.kind), lol = LAUGH.includes(C.kind);
  L.innerHTML = cardHTML(rank, suit, C, 'modo rápido · carta ' + QUICK.n, z, lol) +
    `<div class="actions" id="acts">${C.kind === 'game' || C.kind === 'cs' ? '<button class="btn blue small timer-start" id="tm">⏱ CRONÔMETRO · 5s POR PESSOA</button>' : ''}
      <button class="btn yellow shine" id="nx">PRÓXIMA ▸</button></div>`;
  clearTimeout(layerT); L.classList.remove('leaving', 'timing', 'caos');
  L.classList.add('open');
  setTimeout(() => {
    const [x, y] = centerOf($('.flipper', L));
    burst(x, y, 46, 10); shake(); buzz([30, 40, 60]); MUSIC.duck();
    if (lol) { sfx.bad(); setTimeout(sfx.laugh, 350); } else sfx.reveal();
  }, 430);
  const A = $('#acts', L);
  const done = () => { stopTimer(); turnDouble = false; closeLayer(); busy = false; };
  $('#nx', A).onclick = () => { sfx.tap(); done(); };
  if ($('#tm', A)) $('#tm', A).onclick = () => { sfx.tap(); quickTimer(A, done); };
}
function quickTimer(A, done) {
  startTimer(A, null, done);
}

/* ---------- AJUSTES (início) ---------- */
render.ajustes = () => {
  $('#ajList').innerHTML = `
    <div class="menu-sec">SOM E JOGO</div>
    <div class="sw-list">${switchesHTML()}</div>
    <div class="menu-sec">CARTAS DA CASA</div>
    <button class="btn blue small" data-a="regras">EDITAR AS CARTAS</button>
    <div class="row2"><button class="btn blue small" data-a="share">COMPARTILHAR</button><button class="btn blue small" data-a="import">IMPORTAR</button></div>
    <div class="menu-sec">AJUDA</div>
    <button class="btn blue small" data-a="tutorial">COMO JOGAR</button>
    ${needsInstall ? '<button class="btn blue small" data-a="instalar">INSTALAR NO IPHONE</button>' : ''}
    <div class="menu-sec danger">ZONA DE PERIGO</div>
    <button class="btn red small" data-a="wipe">APAGAR TUDO</button>
    <div class="credit">${CREDIT}</div>`;
};
$('#ajList').addEventListener('click', e => {
  if (toggleSwitch(e)) return;
  const b = e.target.closest('[data-a]'); if (!b) return; sfx.tap();
  const v = b.dataset.a;
  if (v === 'share') $('#btnShareRules').click();
  else if (v === 'import') $('#btnImportRules').click();
  else if (v === 'wipe') confirmSheet('APAGAR TUDO?', 'Some a roda, o placar, as regras editadas e os ajustes. O app volta como novo. Não dá pra desfazer.', 'APAGAR TUDO', () => {
    try { localStorage.removeItem(KEY); } catch (e) {}
    S = fresh(); undoStack.length = 0; redoStack.length = 0; save();
    toast('Tudo apagado'); prev = []; go('home', false);
  });
  else go(v);
});

/* ---------- TECLADO (iPhone) ---------- */
if (window.visualViewport) {
  const vv = window.visualViewport;
  const kb = () => { const h = Math.max(0, innerHeight - vv.height - vv.offsetTop); document.documentElement.style.setProperty('--kb', h + 'px'); };
  vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && AC && AC.state !== 'running') { try { AC.resume(); } catch (e) {} } });

/* ---------- SHEET / TOAST ---------- */
let sheetT = 0;
function openSheet(html, bind) {
  const sh = $('#sheet');
  clearTimeout(sheetT); sh.classList.remove('closing');
  sh.innerHTML = `<div class="sheet-bg"></div><div class="sheet-box">${html}</div>`;
  sh.classList.add('open');
  $('.sheet-bg', sh).onclick = () => {
    if ($('input,textarea', sh)) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return; }
    closeSheet();
  };
  bind && bind($('.sheet-box', sh));
}
function closeSheet() {
  const sh = $('#sheet'); if (!sh.classList.contains('open')) return;
  sh.classList.add('closing');
  clearTimeout(sheetT);
  sheetT = setTimeout(() => { sh.classList.remove('open', 'closing'); sh.innerHTML = ''; }, 170);
}
function confirmSheet(title, msg, okLabel, onOk) {
  sfx.tap();
  openSheet(`<div class="sheet-title">${esc(title)}</div><div class="sheet-sub">${withIcons(esc(msg))}</div>
    <div class="row2"><button class="btn blue small" data-no>VOLTAR</button><button class="btn red small" data-yes>${esc(okLabel)}</button></div>`, box => {
    $('[data-no]', box).onclick = () => { sfx.tap(); closeSheet(); };
    $('[data-yes]', box).onclick = () => { closeSheet(); sfx.bad(); buzz(40); onOk(); };
  });
}
let toastT;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; $('#app').appendChild(t);
    Object.assign(t.style, { position: 'absolute', left: '50%', top: 'calc(env(safe-area-inset-top,0px) + 72px)', transform: 'translateX(-50%)', zIndex: 95,
      background: 'var(--yellow)', color: 'var(--ink)', border: '3px solid var(--ink)', borderRadius: '10px', padding: '10px 14px', fontWeight: 900,
      boxShadow: '0 4px 0 var(--ink)', whiteSpace: 'nowrap', transition: 'opacity .18s, transform .35s cubic-bezier(.34,1.56,.64,1)', pointerEvents: 'none' }); }
  t.innerHTML = withIcons(esc(msg)); t.style.opacity = 1; t.style.transform = 'translateX(-50%) translateY(0) scale(1)';
  clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateX(-50%) translateY(-14px) scale(.95)'; }, 2000);
}

/* ---------- INÍCIO ---------- */
go(needsInstall ? 'instalar' : 'home', false);
// some com a tela de carregamento quando as fontes chegam (no máximo 1,5 s)
(() => {
  const sp = document.getElementById('splash'); if (!sp) return;
  const t0 = performance.now();
  const hide = () => { setTimeout(() => { sp.classList.add('hide'); setTimeout(() => sp.remove(), 400); }, Math.max(0, 350 - (performance.now() - t0))); };
  // espera a fonte do app (Bungee) carregar de verdade, pra não piscar letra trocada
  const ready = () => { try { return [...document.fonts].some(f => f.family.replace(/["']/g, '') === 'Bungee' && f.status === 'loaded'); } catch (e) { return true; } };
  const poll = setInterval(() => { if (ready() || performance.now() - t0 > 1500) { clearInterval(poll); hide(); } }, 50);
  try { document.fonts.load('20px Bungee'); } catch (e) {}
})();
checkRulesLink();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
