'use strict';

// Núcleo: constantes, tela, imagens, estado global, entrada do jogador e laço principal.
const TITULO = 'JACKIE ARMSTRONG';
const SUBTITULO = 'VS OS SAFADOS';
const W = 1280, H = 720, HORIZONTE = 250;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

function ajustar() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = W * k + 'px';
  cv.style.height = H * k + 'px';
}
addEventListener('resize', ajustar);
ajustar();

// ---------- imagens ----------
function img(src) { const i = new Image(); i.src = src; return i; }
const ART = {
  armas: img('assets/jackie_armas.png'),
  busto: img('assets/jackie_busto.png'),
  bracos: img('assets/jackie_bracos.png'),
};
const SPRITES = {};
for (const n of ['vermelho', 'jaqueta', 'demonio', 'mascara', 'rainha', 'aranha']) SPRITES[n] = img(`assets/medusa_${n}.png`);
for (const n of ['dakry', 'dakry_corvo', 'fusao', 'antonella']) SPRITES[n] = img(`assets/${n}.png`);

// dados editáveis (ficam em dados/)
const MELHORIAS = JACKIE.dados.melhorias;
const precoDe = JACKIE.dados.precoDe;

// ---------- estado ----------
let tela = 'menu';
let botoes = [];
let mouse = { x: W / 2, y: H / 2, baixo: false, direito: false, toque: false, segura: false };
let J = null;          // partida em andamento
let aba = 'balas';
let armaLoja = '';     // arma mostrada na aba ARMAS (vazio = a escolhida)
let voltarDaLoja = 'menu';
let relogio = 0;

// sorteio só visual (falas, cores de efeitos). O sorteio que muda o jogo usa rnd(), em partida.js
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const escolhe = (f, a) => a[Math.floor(f() * a.length)];

// ---------- controles ----------
function posicao(ev) {
  const r = cv.getBoundingClientRect();
  mouse.x = (ev.clientX - r.left) * W / r.width;
  mouse.y = (ev.clientY - r.top) * H / r.height;
}
// Com um botão já apertado, o navegador avisa o segundo botão por pointermove (e não por pointerdown).
// Sem isto a sniper não atiraria com o zoom ligado. ev.buttons diz quais botões estão apertados agora.
function botoesDoMouse(ev) {
  mouse.direito = (ev.buttons & 2) !== 0;
  mouse.segura = (ev.buttons & 1) !== 0;   // apertado em qualquer tela (baixo = atirando, só na partida)
  if (!(ev.buttons & 1)) mouse.baixo = false;
  else if (ev.button === 0 && tela === 'jogo') mouse.baixo = mouse.toque = true;   // toque: guarda o clique mais curto que um quadro
}
addEventListener('pointermove', ev => { posicao(ev); if (ev.button !== -1) botoesDoMouse(ev); });
cv.addEventListener('pointerdown', ev => {
  posicao(ev);
  ligarAudio();
  botoesDoMouse(ev);
  if (ev.button !== 0 || tela === 'jogo') return;
  const b = botoes.find(b => mouse.x > b.x && mouse.x < b.x + b.w && mouse.y > b.y && mouse.y < b.y + b.h);
  if (b) { botoes = []; if (!b.mudo) tocar('botao'); b.acao(); }
  else if (J && J.resIni !== undefined) J.resPula = true;   // clique fora dos botões pula a contagem
});
addEventListener('pointerup', ev => { posicao(ev); botoesDoMouse(ev); });
addEventListener('pointercancel', () => { mouse.baixo = mouse.direito = mouse.segura = false; });
cv.addEventListener('contextmenu', ev => { ev.preventDefault(); if (tela === 'jogo' && !J.s.zoom) recarregar(); });   // na sniper o botão direito é o zoom
addEventListener('keydown', ev => {
  ligarAudio();
  if (tela === 'cartas') {   // 1 a 5 escolhe a carta, R sorteia outras
    if (ev.key >= '1' && ev.key <= '5') escolherCarta(+ev.key - 1);
    else if (ev.key === 'r' || ev.key === 'R') rerrolar();
    return;
  }
  if (ev.key === 'F3') { ev.preventDefault(); JACKIE.fps.alternar(); }
  if (ev.code === 'Space' || ev.key === 'e' || ev.key === 'E') { ev.preventDefault(); if (tela === 'jogo') usarHabilidade(); }
  if (ev.key === 'q' || ev.key === 'Q') { if (tela === 'jogo') usarQ(); }
  if (ev.key === 'm' || ev.key === 'M') alternarMudo();
  if (ev.key === 'r' || ev.key === 'R') { if (tela === 'jogo') recarregar(); }
  if (ev.key === 'Escape' || ev.key === 'p') {
    if (tela === 'jogo') { tela = 'pausa'; mouse.baixo = false; }
    else if (tela === 'pausa') tela = 'jogo';
  }
});
addEventListener('blur', () => { mouse.baixo = mouse.direito = mouse.segura = false; if (tela === 'jogo') tela = 'pausa'; });

function quadro(agora) {
  const dt = Math.min(0.05, (agora - relogio) / 1000 || 0);
  JACKIE.fps.quadro((agora - relogio) / 1000);
  relogio = agora;
  if (tela === 'jogo') {
    if (J.parada > 0) J.parada -= dt; else atualizar(dt);   // parada = hitstop
  }
  aquecerSons();
  atualizarMusica();
  botoes = [];
  TELAS[tela]();
  desenharAvisos();
  if (JACKIE.fps.ligado) { ret(W - 96, H - 30, 90, 24, '#000a'); txt(`${JACKIE.fps.valor} FPS`, W - 51, H - 18, 15, '#9fffb0'); }
  cv.style.cursor = tela === 'jogo' ? 'none' : 'default';
  requestAnimationFrame(quadro);
}
