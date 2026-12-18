'use strict';

// Sons e música feitos no próprio navegador (sem arquivos de áudio).
let audio = null, mudo = false;

function som(freq, dur, tipo = 'square', vol = 0.05, queda = 0.5, atraso = 0) {
  if (mudo || !audio) return;
  const t = audio.currentTime + atraso;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * queda), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t + dur);
}

const sequencia = (notas, passo, tipo, vol) =>
  notas.forEach((n, i) => n && som(n, passo * 1.4, tipo, vol, 0.98, i * passo));

// perdeu = casou: marcha nupcial e depois a corneta triste
function somDerrota() {
  sequencia([196, 262, 262, 262, 0, 196, 294, 247, 262], 0.2, 'triangle', 0.14);
  [233, 220, 208, 196].forEach((n, i) => som(n, i === 3 ? 0.9 : 0.28, 'sawtooth', 0.07, i === 3 ? 0.8 : 0.95, 2 + i * 0.32));
}
const somVitoria = () => sequencia([392, 523, 659, 784, 0, 659, 784], 0.11, 'square', 0.07);
const somCabeca = () => { som(1500, 0.12, 'sine', 0.12, 1); som(2250, 0.18, 'sine', 0.07, 1, 0.04); };
const somHabilidade = () => { som(900, 1.1, 'sawtooth', 0.09, 0.08); som(450, 1.1, 'sine', 0.12, 0.1); };
const somPronto = () => sequencia([660, 880, 1320], 0.08, 'triangle', 0.1);

// musiquinha em loop durante a fase
const BAIXO = [110, 0, 110, 165, 0, 110, 147, 0, 98, 0, 98, 147, 0, 98, 131, 123];
const MELODIA = [440, 0, 0, 523, 0, 494, 440, 0, 392, 0, 0, 494, 0, 440, 330, 0];
let passoMusica = 0, proximaNota = 0;

function tocarMusica(lenta) {
  if (mudo || !audio) return;
  const t = audio.currentTime;
  if (t < proximaNota) return;
  proximaNota = t + (lenta ? 0.34 : 0.15);
  const i = passoMusica++ % 16, grave = lenta ? 0.5 : 1;
  if (BAIXO[i]) som(BAIXO[i] * grave, 0.13, 'triangle', 0.07, 0.9);
  if (MELODIA[i] && passoMusica % 64 > 31) som(MELODIA[i] * grave, 0.12, 'square', 0.018, 0.99);
  if (i % 4 === 0) som(120, 0.1, 'sine', 0.12, 0.3);
  if (i % 4 === 2) som(3000, 0.03, 'square', 0.012, 0.5);
}
