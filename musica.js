'use strict';

// Tocador das trilhas de dados/musicas.js. As notas são agendadas um pouco antes da hora,
// para a música não engasgar se o jogo perder um quadro.
const MUSICAS = JACKIE.dados.musicas;
const FOLGA = 0.25;                    // segundos agendados na frente
const ONDE_PAROU = {};                 // compasso em que cada trilha foi interrompida
let toca = null;                       // { id, m, passo, prox, saida, canais }
let silencioAte = 0;

const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function frequencia(nome) {
  const [, n, oitava] = /^([A-G][#b]?)(\d)$/.exec(nome);
  return 440 * Math.pow(2, (SEMI[n] + 12 * (+oitava + 1) - 69) / 12);
}

// texto -> números, uma vez só
for (const m of Object.values(MUSICAS)) {
  m.notas = m.acordes.map(a => a.split(' ').map(frequencia));
  m.canto = {};
  m.melodia.forEach((compasso, c) => {
    let p = 0;
    for (const n of compasso.split(' ')) {
      const [nome, dur] = n.split('/');
      if (nome !== '-') m.canto[c * 16 + p] = [frequencia(nome), +dur];
      p += +dur;
    }
  });
}

// ---------- instrumentos (ac = contexto de áudio) ----------
let ruidoBranco = null;
function ruido(ac) {
  if (!ruidoBranco || ruidoBranco.ac !== ac) {
    const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ruidoBranco = { ac, b };
  }
  return ruidoBranco.b;
}

// volume que entra em "a" segundos, segura até "dur" e some em "r"
function envelope(ac, t, vol, a, dur, r, para) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.setValueAtTime(vol, t + Math.max(a, dur));
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, dur) + r);
  g.connect(para);
  return g;
}
function osc(ac, tipo, f, t, fim, para, cents = 0) {
  const o = ac.createOscillator();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = cents;
  o.connect(para); o.start(t); o.stop(fim);
  return o;
}
function batida(ac, t, tipo, freq, vol, r, para) {   // ruído filtrado: caixa e prato
  const s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = ruido(ac); f.type = tipo; f.frequency.value = freq;
  s.connect(f).connect(envelope(ac, t, vol, 0.001, 0.001, r, para));
  s.start(t, Math.random() * 0.6); s.stop(t + r + 0.02);
}

const TOCAR = {
  bumbo(ac, t, v, para) {
    const o = osc(ac, 'sine', 150, t, t + 0.3, envelope(ac, t, 0.8 * v, 0.002, 0.03, 0.24, para));
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
  },
  caixa(ac, t, v, para) {
    batida(ac, t, 'highpass', 1100, 0.75 * v, 0.2, para);
    osc(ac, 'triangle', 190, t, t + 0.14, envelope(ac, t, 0.34 * v, 0.001, 0.01, 0.11, para));
  },
  prato(ac, t, v, para) { batida(ac, t, 'highpass', 6500, 0.4 * v, 0.05, para); },
  baixo(ac, t, f, dur, para) {
    const filtro = ac.createBiquadFilter(), g = envelope(ac, t, 0.15, 0.004, dur * 0.7, 0.06, para);
    filtro.type = 'lowpass'; filtro.Q.value = 5;
    filtro.frequency.setValueAtTime(1100, t); filtro.frequency.exponentialRampToValueAtTime(220, t + Math.max(0.08, dur));
    filtro.connect(g);
    osc(ac, 'sawtooth', f, t, t + dur + 0.1, filtro); osc(ac, 'square', f, t, t + dur + 0.1, filtro, -9);
  },
  acorde(ac, t, notas, dur, para) {
    const g = envelope(ac, t, 0.075, 0.12, dur * 0.9, 0.35, para);
    for (const f of notas) { osc(ac, 'sawtooth', f, t, t + dur + 0.4, g, -8); osc(ac, 'sawtooth', f, t, t + dur + 0.4, g, 8); }
  },
  sinte(ac, t, f, dur, vol, para) {
    const g = envelope(ac, t, vol, 0.015, dur * 0.8, 0.16, para), fim = t + dur + 0.3;
    const a = osc(ac, 'sawtooth', f, t, fim, g, -6), b = osc(ac, 'square', f, t, fim, g, 6);
    if (dur > 0.45) {   // vibrato nas notas longas
      const lfo = ac.createOscillator(), q = ac.createGain();
      lfo.frequency.value = 5.4; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(11, t + 0.45);
      lfo.connect(q); q.connect(a.detune); q.connect(b.detune); lfo.start(t); lfo.stop(fim);
    }
  },
  sino(ac, t, f, dur, vol, para) {
    for (const [k, v, r] of [[2, 1, 1.3], [5.52, 0.35, 0.7], [10.8, 0.15, 0.3]]) osc(ac, 'sine', f * k, t, t + r + 0.05, envelope(ac, t, vol * 1.5 * v, 0.002, 0.004, r, para));
  },
  orgao(ac, t, f, dur, vol, para) {
    const g = envelope(ac, t, vol * 0.75, 0.02, dur * 0.92, 0.12, para);
    for (const [k, v] of [[0.5, 0.6], [1, 1], [2, 0.6], [3, 0.35], [4, 0.25]]) { const q = ac.createGain(); q.gain.value = v; q.connect(g); osc(ac, 'sine', f * k, t, t + dur + 0.2, q); }
  },
};

// ---------- trilha ----------
function abrirCanais(ac, m, destino) {
  const g = v => { const x = ac.createGain(); x.gain.value = v; return x; };
  const filtro = hz => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; return f; };
  const saida = g(0.0001), eco = ac.createDelay(1), volta = g(0.34), manda = g(0.3);
  eco.delayTime.value = 60 / m.bpm * 0.75;
  manda.connect(eco); eco.connect(volta).connect(eco); eco.connect(saida);
  const c = { saida, seco: g(1), acorde: filtro(1500), solo: filtro(3400) };
  c.seco.connect(saida); c.acorde.connect(saida); c.solo.connect(saida); c.solo.connect(manda);
  saida.connect(destino);
  return c;
}

// agenda tudo que cai em um passo (1/16). animo: 0 = base, 1 = + arpejo, 2 = + melodia
function agendarPasso(ac, m, c, passo, t, d, animo) {
  const i = passo % 16, volta = passo % 128, comp = Math.floor(volta / 16), notas = m.notas[comp];
  const parteB = m.tudo || passo % 256 >= 128;   // oito compassos sem melodia, oito com
  const forca = ch => ch === 'x' ? 1 : ch === 'o' ? 0.45 : 0;
  const virada = passo % 128 >= 124;             // repique no fim de cada oito compassos
  if (forca(m.bumbo[i])) TOCAR.bumbo(ac, t, forca(m.bumbo[i]), c.seco);
  if (virada) TOCAR.caixa(ac, t, 0.4 + (passo % 4) * 0.2, c.seco);
  else if (forca(m.caixa[i])) TOCAR.caixa(ac, t, forca(m.caixa[i]), c.seco);
  if (forca(m.prato[i])) TOCAR.prato(ac, t, forca(m.prato[i]), c.seco);
  else if (animo > 1) TOCAR.prato(ac, t, 0.35, c.seco);
  const b = m.baixo[i];
  if (b !== '.') {
    let raiz = notas[0] / 2;
    while (raiz > 100) raiz /= 2;
    TOCAR.baixo(ac, t, raiz * (b === '8' ? 2 : b === '5' ? 1.4983 : 1), m.baixo[(i + 1) % 16] === '.' ? d * 1.7 : d, c.seco);
  }
  if (i === 0) TOCAR.acorde(ac, t, notas, d * 16, c.acorde);
  const a = m.arpejo[i];
  if (a !== '.' && (parteB || animo > 0)) TOCAR[m.arpTimbre](ac, t, (a === '4' ? notas[0] * 2 : notas[a - 1]) * (m.arpTimbre === 'orgao' ? 1 : 2), d * 0.9, 0.06, c.solo);
  const n = m.canto[volta];
  if (n && (parteB || animo > 1)) TOCAR[m.timbre](ac, t, n[0], n[1] * d, 0.15, c.solo);
}

// ---------- o que tocar em cada momento ----------
const EM_PARTIDA = { jogo: 1, pausa: 1, cartas: 1, bau: 1, bar: 1 };
function trilhaDaTela() {
  if (!J || !EM_PARTIDA[tela]) return 'menu';
  if (J.inimigos.some(e => e.chefe && !e.clone && !e.fora)) return 'chefe';
  return TEMAS[temaDaFase(forca())].nome;
}

function calarMusica(segundos) {
  if (!audio) return;
  silencioAte = audio.currentTime + segundos;
  pararTrilha(0.25);
}
function pararTrilha(some) {
  if (!toca) return;
  ONDE_PAROU[toca.id] = Math.floor(toca.passo / 16) * 16;
  const g = toca.c.saida.gain, t = audio.currentTime, velha = toca.c.saida;
  g.cancelScheduledValues(t); g.setTargetAtTime(0.0001, t, some / 3);
  setTimeout(() => velha.disconnect(), some * 1000 + 600);
  toca = null;
}

let abafado = 18000;
function atualizarMusica() {
  if (!audio) return;
  const agora = audio.currentTime;
  if (save.som.mudo || !save.som.musica) { pararTrilha(0.1); return; }
  if (agora < silencioAte) return;
  const id = trilhaDaTela();
  if (!toca || toca.id !== id) {
    pararTrilha(0.9);
    const m = MUSICAS[id], c = abrirCanais(audio, m, mesa.abafo);
    c.saida.gain.setTargetAtTime(1, agora, id === 'chefe' ? 0.08 : 0.5);
    toca = { id, m, c, passo: id === 'menu' || id === 'chefe' ? 0 : ONDE_PAROU[id] || 0, prox: agora + 0.08 };
  }
  const lento = tela === 'jogo' && J.lentidao > 0;
  const corte = lento ? 520 : EM_PARTIDA[tela] && tela !== 'jogo' ? 750 : 18000;
  if (corte !== abafado) { abafado = corte; mesa.abafo.frequency.setTargetAtTime(corte, agora, 0.12); }
  if (toca.prox < agora) toca.prox = agora + 0.05;   // a aba dormiu: recomeça daqui
  const animo = EM_PARTIDA[tela] ? (J.combo >= 15 ? 2 : J.combo >= 5 ? 1 : 0) : 0;
  while (toca.prox < agora + FOLGA) {
    const d = 15 / toca.m.bpm * (lento ? 1.7 : 1);
    agendarPasso(audio, toca.m, toca.c, toca.passo, toca.prox, d, animo);
    toca.prox += d; toca.passo++;
  }
}
