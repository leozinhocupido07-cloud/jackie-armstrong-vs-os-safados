'use strict';

// Mesa de som: liga o áudio do navegador e separa os canais de música e de efeitos.
// Efeitos: efeitos_som.js. Música: musica.js. Controles na tela: volume.js.
let audio = null;    // só existe depois do primeiro clique ou tecla (regra dos navegadores)
let mesa = null;     // { geral, musica, abafo, efeitos }

const volumeReal = v => Math.pow(v / 100, 1.6);   // o ouvido não percebe volume em linha reta
const PESO_MUSICA = 0.34;                          // a música fica por baixo dos efeitos

function criarMesa(ac) {
  const ganho = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const m = { geral: ganho(1), musica: ganho(0), abafo: ac.createBiquadFilter(), desvio: ganho(1), efeitos: ganho(0) };
  const limite = ac.createDynamicsCompressor();   // segura os picos quando muita coisa toca junto
  limite.threshold.value = -9; limite.knee.value = 6; limite.ratio.value = 14; limite.attack.value = 0.002; limite.release.value = 0.16;
  m.abafo.type = 'lowpass'; m.abafo.frequency.value = 18000;
  m.abafo.connect(m.desvio).connect(m.musica).connect(m.geral);
  m.efeitos.connect(m.geral);
  m.geral.connect(limite).connect(ganho(0.62)).connect(ac.destination);   // o limitador aumenta o som sozinho; isto devolve o volume
  return m;
}

function ligarAudio() {
  if (!audio) {
    try { audio = new AudioContext(); mesa = criarMesa(audio); aplicarVolumes(true); } catch (e) { audio = mesa = null; }
  } else if (audio.state === 'suspended') audio.resume();
}

function aplicarVolumes(jaJa = false) {
  if (!mesa) return;
  const t = audio.currentTime, v = save.som;
  const por = (no, alvo) => jaJa ? no.gain.setValueAtTime(alvo, t) : no.gain.setTargetAtTime(alvo, t, 0.02);
  por(mesa.geral, v.mudo ? 0 : 1);
  por(mesa.musica, volumeReal(v.musica) * PESO_MUSICA);
  por(mesa.efeitos, volumeReal(v.efeitos));
}

function alternarMudo() {
  save.som.mudo = !save.som.mudo;
  aplicarVolumes();
  gravar();
}

// abaixa a música por um instante, para um som importante aparecer
function abaixarMusica(segundos, ate = 0.25) {
  if (!mesa) return;
  const g = mesa.desvio.gain, t = audio.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(ate, t, 0.04);
  g.setTargetAtTime(1, t + segundos, 0.35);
}
