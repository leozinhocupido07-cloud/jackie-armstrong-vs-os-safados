'use strict';

// Toca os efeitos de dados/sons.js. Cada um é calculado uma vez pelo ZzFX e guardado.
// Aqui só se usa Math.random: som nunca mexe nos sorteios da partida.
const SONS = JACKIE.dados.sons;
const ONDAS = { seno: 0, tri: 1, serra: 2, ruido: 4, quad: 5 };
const SONS_PRONTOS = {}, ULTIMA_VEZ = {};
const MAX_VOZES = 28;
let vozes = 0;

// camada legível -> lista de parâmetros do ZzFX
function camadaZzfx(c) {
  const dur = (c.a || 0) + (c.s || 0) + (c.r || 0.1);
  const desliza = c.ate ? (c.ate - c.f) / (500 * dur) : 0;
  const filtro = c.al ? c.al / 2 : c.bx ? -c.bx / 2 : 0;
  return ZZFX.buildSamples(1, 0, c.f, c.a || 0, c.s || 0, c.r || 0.1, ONDAS[c.o], 1, desliza, 0, 0, 0, c.rep || 0, 0, c.m || 0, 0, c.eco || 0, 1, 0, c.tr || 0, filtro);
}

// soma as camadas e deixa o pico em 1: quem manda no volume é o "vol" de cada som
function calcularSom(def) {
  const sr = ZZFX.sampleRate, partes = def.camadas.map(c => [Math.floor((c.t || 0) * sr), camadaZzfx(c), c.v === undefined ? 1 : c.v]);
  const total = new Float32Array(Math.max(...partes.map(([t, s]) => t + s.length)) + 1);
  for (const [t, s, v] of partes) for (let i = 0; i < s.length; i++) total[t + i] += s[i] * v;
  let pico = 0;
  for (const x of total) if (Math.abs(x) > pico) pico = Math.abs(x);
  if (pico) for (let i = 0; i < total.length; i++) total[i] /= pico;
  return total;
}

function bufferDoSom(id) {
  if (!SONS_PRONTOS[id]) {
    const s = calcularSom(SONS[id]);
    SONS_PRONTOS[id] = audio.createBuffer(1, s.length, ZZFX.sampleRate);
    SONS_PRONTOS[id].getChannelData(0).set(s);
  }
  return SONS_PRONTOS[id];
}

// prepara um som por quadro, para nenhum engasgar na primeira vez
let filaDeSons = null;
function aquecerSons() {
  if (!audio) return;
  if (!filaDeSons) filaDeSons = Object.keys(SONS);
  if (filaDeSons.length) bufferDoSom(filaDeSons.shift());
}

// o: { tom: multiplicador da altura, vol: multiplicador do volume, atraso: segundos }
function tocar(id, o = {}) {
  if (!audio || save.som.mudo || !save.som.efeitos) return;
  const def = SONS[id], t = audio.currentTime + (o.atraso || 0);
  if (t - (ULTIMA_VEZ[id] === undefined ? -9 : ULTIMA_VEZ[id]) < (def.pausa || 0.015) && !o.atraso) return;
  if (vozes >= MAX_VOZES) return;
  ULTIMA_VEZ[id] = t;
  const lento = !def.fixo && tela === 'jogo' && J && J.lentidao > 0 ? 0.68 : 1;   // no Bullet Time tudo fica grave
  const fonte = audio.createBufferSource(), g = audio.createGain();
  fonte.buffer = bufferDoSom(id);
  fonte.playbackRate.value = (o.tom || 1) * lento * (1 + (Math.random() * 2 - 1) * (def.varia || 0));
  g.gain.value = def.vol * (o.vol === undefined ? 1 : o.vol);
  fonte.connect(g).connect(mesa.efeitos);
  vozes++;
  fonte.onended = () => { vozes--; g.disconnect(); };
  fonte.start(t);
}

const semitom = n => Math.pow(2, n / 12);

// ---------- sons que mudam conforme a situação ----------
const somTiro = id => tocar('tiro_' + id);

// [som de cada estalo, quantos] da recarga de cada arma, espalhados pelo tempo dela
const RECARGA_SOM = { m16: ['pente_sai', 'pente_entra'], escopeta: ['cartucho', 'cartucho', 'cartucho', 'cartucho'], sniper: ['pente_sai', 'pente_entra'],
  uzis: ['pente_sai', 'pente_sai', 'pente_entra', 'pente_entra'], lanca: ['pente_sai', 'cartucho', 'pente_entra'], besta: ['pente_sai', 'cartucho'] };
const RECARGA_TOM = { m16: 1, escopeta: 1, sniper: 0.85, uzis: 1.25, lanca: 0.7, besta: 1.1 };
function somRecarga(id) {
  const l = RECARGA_SOM[id], passo = J.s.recarga / (l.length + 1);
  l.forEach((s, i) => tocar(s, { tom: RECARGA_TOM[id] * (1 + i * 0.04), atraso: 0.02 + i * passo }));
}
const somRecarregou = id => tocar('arma_pronta', { tom: RECARGA_TOM[id] });

const ESCALA_PENTA = [0, 2, 4, 7, 9];
function somAbate(combo) {   // sobe por degraus de escala pentatônica
  const passo = Math.min(combo, 15) - 1;
  const n = ESCALA_PENTA[passo % 5] + 12 * Math.floor(passo / 5);
  tocar('abate', { tom: semitom(n) });
  if (combo % 5 === 0) tocar('abate_5', { tom: semitom(n - 12) });
}
const somMoeda = i => tocar('moeda', { tom: semitom(Math.min(i, 10) * 1.2) });
const somLinha = i => tocar('linha', { tom: semitom(i * 2) });
function somRaridade(id) {
  tocar(id);
  if (id === 'lendario') { abaixarMusica(1.8); if (J) abalar(0.4); }
}
function somChefe(tipo) {
  abaixarMusica(1.5, 0.15);
  tocar('chefe_' + tipo.toque);
}
