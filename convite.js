// Roteiro, som, jogo e interações do convite.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const espera = ms => new Promise(r => setTimeout(r, ms)), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const guarda = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const seguro = u => /^https?:\/\//i.test(u) ? u : '';
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
const icone = k => { if (!Mundo.icons[k]) return el('span', '', { hibisco: 'flor', coracao: 'amor' }[k] || k); const i = new Image(); i.src = Mundo.icons[k]; i.alt = ''; return i; };
$$('[data-c]').forEach(e => e.textContent = CONVITE[e.dataset.c]);
// o endereço vai em duas linhas: a rua e, embaixo, bairro e cidade
{ const [rua, ...resto] = CONVITE.endereco.split(', '); $$('[data-rua]').forEach(e => e.textContent = rua.replace(/^R\. /, 'Rua ')); $$('[data-bairro]').forEach(e => e.textContent = resto.join(' · ')); }
document.documentElement.style.setProperty('--bolha', `url(${Mundo.icons.bolha || ''})`);

/* ---------- som ---------- */
let A, master, mus, tocando = false, faixa, relogio, passo = 0, prox = 0;
function audio() { if (!A) { A = new (window.AudioContext || webkitAudioContext)(); master = A.createDynamicsCompressor(); master.connect(A.destination); mus = A.createGain(); mus.gain.value = .5; mus.connect(master); } if (A.state === 'suspended') A.resume(); return A; }
const hz = m => 440 * 2 ** ((m - 69) / 12);
function nota(m, q, d, v = .2, tipo = 'sine', saida = master, fim) { const o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(hz(m), q); fim && o.frequency.exponentialRampToValueAtTime(hz(fim), q + d); g.gain.setValueAtTime(.0001, q); g.gain.exponentialRampToValueAtTime(v, q + .008); g.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(g).connect(saida); o.start(q); o.stop(q + d + .02); }
let rb; function chiado(q, d, v, f, saida = master, tipo = 'highpass') { if (!rb) { rb = A.createBuffer(1, A.sampleRate, A.sampleRate); const x = rb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = rb; b.type = tipo; b.frequency.value = f; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.0001, q + d); s.connect(b).connect(g).connect(saida); s.start(q, Math.random() * .5, d + .02); }
const som = nome => { try { audio(); const q = A.currentTime + .01; ({
  pop() { nota(62, q, .1, .35, 'sine', master, 92); chiado(q, .04, .15, 3000); },
  msg() { nota(79, q, .18, .16, 'triangle'); nota(84, q + .09, .16, .16, 'triangle'); nota(91, q + .18, .4, .14, 'triangle'); },
  bolhas() { for (let i = 0; i < 16; i++) nota(58 + Math.random() * 22, q + i * .055 + Math.random() * .04, .09, .1, 'sine', master, 84 + Math.random() * 14); },
  chama() { for (let i = 0; i < 7; i++) nota(i % 2 ? 45 : 48, q + i * .06, .07, .16, 'square'); },
  tique() { nota(88, q, .03, .06, 'square'); },
  para() { nota(50, q, .14, .4, 'triangle', master, 38); nota(76, q, .1, .1); },
  quase() { [67, 65, 62, 58].forEach((n, i) => nota(n, q + i * .13, .2, .13, 'triangle')); },
  erro() { [52, 58, 64].forEach(n => nota(n, q, .3, .13, 'sawtooth')); [51, 57].forEach(n => nota(n, q + .13, .34, .12, 'square')); },
  ganhou() { [72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => { nota(n, q + i * .1, .3, .17, 'triangle'); nota(n - 12, q + i * .1, .25, .08, 'square'); }); [72, 76, 79, 84, 88].forEach(n => nota(n, q + .85, 1.6, .1, 'triangle')); for (let i = 0; i < 24; i++) nota(84 + [0, 4, 7, 12][i % 4] + (i % 3) * 2, q + .9 + i * .06, .12, .05); chiado(q + .85, 1.2, .14, 6000); },
})[nome](); } catch {} };
// faixa de teste original, sintetizada na hora (some quando CONVITE.musica é preenchido)
const AC = [[53, 69, 72, 76], [55, 71, 74, 79], [57, 72, 76, 79], [52, 67, 71, 76]], MEL = [84, 0, 81, 0, 0, 79, 0, 76, 79, 0, 0, 81, 0, 0, 0, 0, 83, 0, 81, 0, 0, 79, 0, 74, 76, 0, 0, 79, 0, 0, 0, 0];
function batida() { const S = 60 / 114 / 4; while (prox < A.currentTime + .25) { const p = passo % 16, c = AC[(passo >> 4) % 4], q = prox;
  if (p % 4 === 0) nota(46, q, .2, .55, 'sine', mus, 26); if (p === 4 || p === 12) chiado(q, .14, .2, 1600, mus, 'bandpass'); if (p % 2 === 0) chiado(q, .035, p % 4 ? .12 : .05, 8000, mus);
  if ([0, 3, 6, 8, 11, 14].includes(p)) c.slice(1).forEach(n => nota(n, q, .2, .075, 'triangle', mus)); if ([0, 3, 6, 10, 12].includes(p)) nota(c[0] - 12, q, .24, .3, 'triangle', mus);
  const m = MEL[passo % 32]; if (m && (passo >> 5) % 4 > 0) { nota(m, q, .32, .11, 'sine', mus); nota(m + 12, q, .12, .03, 'triangle', mus); } prox += S; passo++; } }
function musica(liga = !tocando) { audio(); tocando = liga;
  if (CONVITE.musica) {  liga ? faixa.play().catch(() => { tocando = false; marca(); }) : faixa.pause(); }
  else { clearInterval(relogio); mus.gain.cancelScheduledValues(0); mus.gain.setTargetAtTime(liga ? .5 : 0, A.currentTime, .05); if (liga) { prox = A.currentTime + .08; batida(); relogio = setInterval(batida, 80); } }
  marca(); }
const marca = () => { for (const s of ['#player', '#mini']) $(s).classList.toggle('on', tocando); };
$('#play').onclick = $('#mini').onclick = () => musica();
let voltar = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { voltar = tocando; if (tocando) musica(false); } else if (voltar) musica(true); });

if (CONVITE.musica) faixa = Object.assign(new Audio(), { loop: true, volume: .7, preload: 'metadata', src: CONVITE.musica });

/* ---------- navegação ---------- */
const rolo = $('#scroll'), secs = $$('section'), feito = new Set(); let indo = false;
Mundo.cada = () => { Mundo.scroll = rolo.scrollTop / (rolo.clientHeight || 1); $('#mini').classList.toggle('off', Mundo.scroll < .6); const n = Math.round(Mundo.scroll); if (!indo && Math.abs(Mundo.scroll - n) < .05 && !feito.has(n)) { feito.add(n); chegou[n]?.(); } if (Mundo.jack && Math.random() < .14) Mundo.chuva(); };
function ir(n) { if (indo) return; indo = true; for (let i = 0; i <= n; i++) secs[i].hidden = false; guarda.set('convite-ate', Math.max(n, +guarda.get('convite-ate') || 0));
  som('bolhas'); Mundo.subir(); Mundo.pulo = 1; rolo.style.scrollSnapType = 'none'; const de = rolo.scrollTop, t0 = performance.now(), D = calmo ? 1 : 1500;
  const acaba = () => { rolo.scrollTop = secs[n].offsetTop; rolo.style.scrollSnapType = ''; indo = false; };
  (function f(a) { let k = Math.min(1, Math.max(0, (a - t0) / D)); const e = k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2; rolo.scrollTop = de + (n * rolo.clientHeight - de) * e; k < 1 ? requestAnimationFrame(f) : acaba(); })(t0); }
$$('[data-go]').forEach(b => b.onclick = () => ir(+b.dataset.go));
// arrastar para baixo no fim de uma tela vale como tocar no botão dela
const avanca = () => { const n = Math.round(rolo.scrollTop / rolo.clientHeight); if (indo || Mundo.jack || (secs[n + 1] && !secs[n + 1].hidden) || !$('#erros').hidden) return; const b = secs[n].querySelector('.go'); if (b && !b.hidden && b.style.visibility !== 'hidden') b.click(); };
let ty = null; rolo.addEventListener('touchstart', e => ty = e.target.type === 'range' ? null : e.touches[0].clientY, { passive: true }); rolo.addEventListener('touchend', e => { if (ty !== null && ty - e.changedTouches[0].clientY > 60) avanca(); ty = null; });
let roda = 0; rolo.addEventListener('wheel', e => { if (e.deltaY > 25 && performance.now() - roda > 1800) { roda = performance.now(); avanca(); } }, { passive: true });
function fala(id, txt, s = 'msg') { const f = $(id), n = f.querySelector('span'); delete n.dataset.v; n.textContent = txt; f.style.animation = 'none'; f.offsetWidth; f.style.animation = ''; Mundo.pulo = 1; s && som(s); }
const treme = () => { const s = $('#stage'); s.classList.remove('shake'); s.offsetWidth; s.classList.add('shake'); navigator.vibrate?.([60, 40, 60, 40, 90]); };
const CUT = ['Não gosto de ser cutucada!', 'Você já tá me irritando!']; let cut = 0, tCut;
$$('[data-buddy]').forEach(b => b.onclick = () => { som('chama'); treme(); Mundo.pulo = 1.4; const txt = CUT[Math.min(cut++, 1)], sec = b.closest('section'), f = sec.querySelector('.fala:not(.cutuca) span'); clearTimeout(tCut); $$('.cutuca').forEach(e => e.remove());
  if (f) { f.dataset.v ||= f.textContent; f.textContent = txt; tCut = setTimeout(() => { if (f.dataset.v) f.textContent = f.dataset.v; delete f.dataset.v; }, 2000); }
  else { const c = el('div', 'fala cutuca'); c.append(el('span', '', txt)); c.style.top = Math.max(14, b.offsetTop - 26) + 'px'; sec.append(c); tCut = setTimeout(() => c.remove(), 2000); } });

/* ---------- 1: conversa ---------- */
const log = $('#log'), resp = $('#resp');
const limpa = () => { const t = log.getBoundingClientRect().top; while (log.children.length > 1 && log.firstChild.getBoundingClientRect().top < t - 1) log.firstChild.remove(); }; // tira as mensagens que não cabem mais
const diz = (quem, txt) => { log.append(el('p', quem, txt)); limpa(); };
async function ela(txt) { const p = el('p', 'ela'); p.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; log.append(p); limpa(); await espera(calmo ? 200 : 850); p.remove(); diz('ela', txt); som('msg'); Mundo.pulo = 1; }
const escolhe = (...ops) => new Promise(r => { resp.replaceChildren(...ops.map((o, i) => { const b = el('button', 'btn' + (i ? ' orange' : ' pink')); b.append(el('span', '', o)); b.onclick = () => { resp.replaceChildren(); diz('eu', o); som('pop'); r(i); }; return b; })); });
async function conversa() {
  log.replaceChildren(); await ela('O verão chegou! E isso significa que logo o sol estará entrando em aquário.'); await ela('Ou seja: meu aniversário tá chegando!');
  await ela(await escolhe('Já? Que dia?', 'Eu sabia!') ? 'Claro que sabia, é quase feriado.' : 'Calma, já já você descobre.');
  await ela('Eu quero comemorar esta data com as pessoas que me fazem feliz.');
  await escolhe('E eu tô nessa lista?', 'Que fofa!'); await ela('É claro que você é uma delas! Bora barbarizar comigo?');
  const b = el('button', 'btn pink go'); b.append(el('span', '', 'Bora!')); b.onclick = () => ir(2); resp.replaceChildren(b);
}

/* ---------- 2: bolhas ---------- */
let pop = 0;
[['drink', 'Vai ter drink'], ['nota', 'Vai ter música'], ['golfinho', 'Vai ter piscina']].forEach(([k, txt], i) => { const b = el('button', 'bolha'); b.style.backgroundImage = 'var(--bolha)'; b.setAttribute('aria-label', 'Estourar bolha ' + (i + 1)); b.append(icone(k), el('span', '', txt));
  b.onclick = () => { if (b.classList.contains('pop')) return; const r = b.getBoundingClientRect(); b.classList.add('pop'); b.setAttribute('aria-label', txt); som('pop'); navigator.vibrate?.(20); Mundo.estourar(r.left + r.width / 2, r.top + r.height / 2, ['bolha', 'bolha', k], 20);
    if (++pop === 3) setTimeout(() => { delete $('#f2 span').dataset.v; fala('#f2', 'E as outras informações? Isso você vai ter que ganhar.'); $('#b2').style.visibility = ''; }, 700); }; $('#bolhas').append(b); });

/* ---------- 3: caça-níquel ---------- */
const SIM = ['hibisco', 'drink', 'golfinho', 'coco', 'coracao', 'hibiscoLaranja'];
const RES = [['hibisco', 'hibisco', 'golfinho'], ['drink', 'hibisco', 'hibisco'], ['hibisco', 'hibisco', 'hibisco']]; // a 3ª rodada sempre ganha
// o visor só abre quando ganhar; antes disso é pura sorte
const MSG = ['Quase! Tenta de novo, a sorte tá rondando.', 'Não foi dessa vez... Última ficha. Boa sorte!'];
const visor = f => $$('.led b').forEach((e, i) => e.textContent = ganhou ? [CONVITE.data, CONVITE.hora, 'liberado'][i] : f());
let rodada = 0, girando = false, ganhou = false;
const reels = [0, 1, 2].map(i => { const r = el('div', 'reel'), s = el('div', 'strip'); r.append(s); $('#reels').append(r); return { s, atual: [SIM[(i + 1) % 5], SIM[(i * 2) % 5], SIM[(i + 3) % 5]] }; });
const monta = (r, lista) => r.s.replaceChildren(...lista.map(k => { const d = el('div'); d.append(icone(k)); return d; }));
const celula = () => $('.strip div').getBoundingClientRect().height || 80, repouso = c => -(c * .35);
const assenta = () => reels.forEach(r => r.s.style.transform = `translateY(calc(var(--c) * -.35))`);
reels.forEach(r => monta(r, r.atual)); assenta();
$('#fichas').append(...[0, 1, 2].map(() => icone('hibiscoAmarelo')));
$('#girar').onclick = async () => {
  if (ganhou) return ir(4); if (girando) return; girando = true; const b = $('#girar'); b.disabled = true; som('pop'); Mundo.pulo = .8; navigator.vibrate?.(30);
  $('#fichas').children[2 - rodada]?.classList.add('gasta'); const res = RES[Math.min(rodada, 2)], final = rodada >= 2;
  const led = setInterval(() => { visor(() => String(Math.random() * 90 + 10 | 0)); som('tique'); }, 85);
  await Promise.all(reels.map((r, i) => new Promise(ok => { // arranca, corre em velocidade constante, freia e dá um tranco; com par na tela, o 3º rolo demora mais
    const suspense = i === 2 && res[0] === res[1], sobe = 200, freia = suspense ? 1800 : 450, D = 1500 + i * 700 + (suspense ? 1400 : 0), n = Math.round(.02 * (D - (sobe + freia) / 2)), alt = SIM.filter(k => k !== res[i]), al = () => SIM[Math.random() * SIM.length | 0];
    const lista = [alt[Math.random() * alt.length | 0], res[i], alt[Math.random() * alt.length | 0], ...Array.from({ length: n - 3 }, al), ...r.atual]; monta(r, lista); r.atual = lista.slice(0, 3);
    const c = celula(), de = -(lista.length - 3) * c + repouso(c), ate = repouso(c), v = (ate - de) / (D - (sobe + freia) / 2), ritmo = calmo ? .3 : 1, t0 = performance.now(); let parou = false;
    (function f(a) { const t = Math.max(0, a - t0) / ritmo - 170; let y, correndo = false;
      if (t < 0) y = de - Math.sin((t + 170) / 170 * Math.PI) * c * .2;
      else if (t < sobe) y = de + v * t * t / (2 * sobe);
      else if (t < D - freia) { y = de + v * (t - sobe / 2); correndo = true; }
      else if (t < D) y = ate - v * (D - t) ** 2 / (2 * freia);
      else { y = ate + Math.sin(Math.min(1, (t - D) / 260) * Math.PI) * c * .16; if (!parou) { parou = true; som('para'); navigator.vibrate?.(25); } }
      r.s.style.transform = `translateY(${y}px)`; r.s.style.filter = correndo ? 'blur(2px)' : '';
      if (t < D + 260) requestAnimationFrame(f); else { r.s.style.filter = ''; monta(r, r.atual); r.s.style.transform = 'translateY(calc(var(--c) * -.35))'; ok(); } })(t0); })));
  clearInterval(led); rodada++; ganhou = final; visor(() => '??');
  if (final) { await espera(350); premio(); }
  else { delete $('#f3 span').dataset.v; fala('#f3', MSG[rodada - 1], 'quase'); }
  girando = false; b.disabled = false;
};
$('#premio').style.backgroundImage = 'var(--bolha)'; $('#premio').append(icone('coracao'));
function premio() { Mundo.jack = true; $('#jack').hidden = false; secs[3].style.cssText = 'opacity:0;pointer-events:none;transition:opacity .4s'; rolo.style.overflow = 'hidden'; som('ganhou'); treme(); for (let i = 0; i < 5; i++) setTimeout(() => Mundo.estourar(innerWidth * (.2 + Math.random() * .6), innerHeight * (.2 + Math.random() * .4), ['hibisco', 'coracao', 'hibiscoLaranja', 'bolha'], 22, 1.5), i * 260); $('#abrir').focus({ preventScroll: true }); }
$('#premio').onclick = $('#abrir').onclick = () => { if (!Mundo.jack || $('#jack').hidden) return; som('pop'); const r = $('#premio').getBoundingClientRect(); Mundo.estourar(r.left + r.width / 2, r.top + r.height / 2, ['bolha', 'coracao', 'hibisco'], 44, 1.8); $('#jack').hidden = true; Mundo.jack = false; rolo.style.overflow = ''; ir(4);
  setTimeout(() => { secs[3].style.cssText = ''; $('#f3 span').textContent = 'Você ganhou! O convite tá logo ali embaixo.'; $('#girar span').textContent = 'Ver convite'; }, 1700); };

/* ---------- 4: convite ---------- */
const card = $('#card');
if (Mundo.ok) for (const [k, s] of [['hibisco', 'width:43%;left:-9%;top:-11%'], ['hibiscoLaranja', 'width:31%;right:-8%;top:-7%'], ['hibiscoAmarelo', 'width:25%;right:-8%;bottom:-13%'], ['drink', 'width:33%;left:-10%;bottom:-19%']]) { const i = icone(k); i.className = 'fl'; i.style.cssText = s; card.prepend(i); }
const inclina = (x, y) => { card.style.setProperty('--ry', x * 9 + 'deg'); card.style.setProperty('--rx', -y * 7 + 'deg'); card.style.setProperty('--sh', x * -70 + '%'); };
addEventListener('pointermove', e => { if (Math.round(Mundo.scroll) === 4 && !calmo) inclina(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
if (seguro(CONVITE.mapa)) Object.assign($('#mapa'), { href: CONVITE.mapa, target: '_blank', rel: 'noopener', hidden: false });
Object.assign($('#agenda'), { target: '_blank', rel: 'noopener', href: 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Pool party de aniversário', dates: CONVITE.agendaInicio + '/' + CONVITE.agendaFim, ctz: 'America/Recife', location: CONVITE.local + ', ' + CONVITE.endereco }) });

/* ---------- 5: o dia inteiro ---------- */
const sol = $('#sol');
sol.oninput = () => { const v = sol.value / 100; Mundo.sol = v; $('#diaTxt').textContent = v < .36 ? 'De manhã: chegar e pular na piscina.' : v < .8 ? 'De tarde: sol, comida e mais piscina.' : 'De noite: hora de ir embora!';
  if (v >= .8 && $('#valor').hidden) { $('#valor').hidden = false; $('#b5').style.visibility = ''; som('msg'); Mundo.pulo = 1; } };

/* ---------- 6: regras ---------- */
const doc = c => `<svg viewBox="0 0 48 48"><path d="M9 3h21l10 10v32H9z" fill="#fff" stroke="#4a90cc" stroke-width="1.5"/><path d="M30 3v10h10z" fill="#bfe2fa" stroke="#4a90cc" stroke-width="1.5"/><path d="M15 20h19M15 26h19M15 32h13" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const ICS = [['regras.txt', doc('#ff3f97')], ['fotos_2007', '<svg viewBox="0 0 48 48"><path d="M4 11q0-3 3-3h11l4 5h19q3 0 3 3v22q0 3-3 3H7q-3 0-3-3z" fill="#f5a80c"/><path d="M4 19h40v19q0 3-3 3H7q-3 0-3-3z" fill="#ffdc52"/><path d="M5 20h38v7Q24 24 5 31z" fill="#fff8"/></svg>'], ['lixeira', '<svg viewBox="0 0 48 48"><path d="M10 14h28l-4 30H14z" fill="#d9f3ffdd" stroke="#4a9fd4" stroke-width="1.5"/><path d="M18 19l1 20M24 19v20M30 19l-1 20" stroke="#7cc4ec" stroke-width="2"/><rect x="7" y="8" width="34" height="7" rx="3.5" fill="#8fd6fb" stroke="#4a9fd4" stroke-width="1.5"/></svg>']];
$('#icones').append(...ICS.map(([n, s], i) => { const b = el('button', 'ic' + (i ? '' : ' alvo')); b.innerHTML = s; b.append(el('span', '', n)); b.onclick = () => i ? fala('#f6', i === 1 ? 'Essa pasta não!' : 'Aí só tem desculpa pra não vir.') : regras(); return b; }));
const REGRAS = ['Beba sem se passar: nada de exagerar até perder a linha.', 'Cuide do lugar. A gente precisa entregar tudo limpo.', 'Quer levar alguém? Fale comigo antes.', 'Quem brigar ou pesar o clima vai pro cantinho do castigo.'];
const X = '<svg viewBox="0 0 48 48"><defs><radialGradient id="er" cx=".4" cy=".25" r=".9"><stop stop-color="#ff9a86"/><stop offset=".5" stop-color="#e8301c"/><stop offset="1" stop-color="#a30f05"/></radialGradient></defs><circle cx="24" cy="24" r="21" fill="url(#er)" stroke="#fff" stroke-width="2.5"/><path d="M16 16l16 16M32 16L16 32" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
let topo = 20;
function arrasta(w) { let x = 0, y = 0, p = null; // segura em qualquer parte da janela, menos nos botões
  w.addEventListener('pointerdown', e => { w.style.zIndex = ++topo; if (e.target.closest('button')) return; e.preventDefault(); p = { id: e.pointerId, x: e.clientX - x, y: e.clientY - y, l: w.offsetLeft, t: w.offsetTop }; w.setPointerCapture(p.id); w.classList.add('pega'); });
  w.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id) return; const W = w.parentElement.clientWidth, H = w.parentElement.clientHeight; x = Math.min(W - 90 - p.l, Math.max(90 - w.offsetWidth - p.l, e.clientX - p.x)); y = Math.min(H - 90 - p.t, Math.max(-p.t, e.clientY - p.y)); w.style.translate = `${x}px ${y}px`; });
  for (const n of ['pointerup', 'pointercancel']) w.addEventListener(n, () => { p = null; w.classList.remove('pega'); }); }
async function regras() { const box = $('#erros'); if (!box.hidden) return; box.replaceChildren(); box.hidden = false; $('.alvo')?.classList.remove('alvo'); let abertas = REGRAS.length;
  for (let i = REGRAS.length - 1; i >= 0; i--) { const w = el('div', 'win'); w.setAttribute('role', 'alertdialog'); w.setAttribute('aria-label', 'Regra ' + (i + 1)); w.style.setProperty('--o', ((REGRAS.length - 1) / 2 - i) * 11); w.innerHTML = `<div class="bar"><span>Atenção: regra ${i + 1} de ${REGRAS.length}</span><button class="x" aria-label="Fechar"><i></i></button></div><div class="pane"><div class="err">${X}<span></span></div><div><button class="btn"><span>Entendi</span></button></div></div>`; w.querySelector('.err span').textContent = REGRAS[i];
    arrasta(w); w.querySelector('.x').onclick = w.querySelector('.btn').onclick = () => { w.remove(); som('pop'); if (--abertas === 0) { box.hidden = true; $('#b6').hidden = false; delete $('#f6 span').dataset.v; fala('#f6', 'Prometido? Então falta só uma coisinha.'); } else box.lastElementChild?.querySelector('.btn')?.focus({ preventScroll: true }); };
    box.append(w); som('erro'); treme(); await espera(480); }
  box.lastElementChild?.querySelector('.btn')?.focus({ preventScroll: true }); }
const hora = () => $('#hora').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); hora(); setInterval(hora, 20000);

/* ---------- 7: grupo ---------- */
if (seguro(CONVITE.grupo)) $('#zap').href = CONVITE.grupo;
else $('#zap').onclick = () => fala('#f7', 'O link do grupo ainda vai entrar aqui!');
if (!seguro(CONVITE.grupo)) { $('#zap').setAttribute('role', 'button'); $('#zap').tabIndex = 0; $('#zap').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#zap').click(); } }; }
$('#copiar').onclick = async () => { const b = $('#copiar'); try { await navigator.clipboard.writeText(CONVITE.pix); b.textContent = 'Copiado!'; som('pop'); } catch { getSelection().selectAllChildren($('[data-c="pix"]')); b.textContent = 'Selecionado'; } setTimeout(() => b.textContent = 'Copiar', 2000); };
$('#denovo').onclick = () => { guarda.set('convite-ate', 0); location.reload(); };

const chegou = [null, conversa, () => fala('#f2', 'Estoure as bolhas pra pegar as pistas'), () => fala('#f3', 'Tire 3 hibiscos e o convite é seu!'), () => { som('msg'); const r = card.getBoundingClientRect(); Mundo.estourar(r.left + r.width / 2, r.top + 40, ['hibisco', 'coracao'], 18, 1.2); }, () => som('msg'), () => fala('#f6', 'Ei, antes de ir: abre esse documento pra mim?'), () => { som('ganhou'); Mundo.pulo = 1.4; }];
feito.add(0);
}
