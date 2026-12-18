'use strict';

// Base do jogo: o espaço de nomes JACKIE, o gerador de números com semente e o contador de FPS.
// É o primeiro script carregado.

const JACKIE = {
  config: {
    totalFases: 25,
    crescimentoInfinito: 1.25,   // a partir da onda 8, a vida dos inimigos do infinito é multiplicada por isto a cada onda
  },
  dados: {},   // listas editáveis: dados/*.js
};

// Gerador de números aleatórios com semente (mulberry32): a mesma semente dá sempre a mesma sequência.
// Uso: const r = JACKIE.rng(123); r() devolve um número de 0 a 1.
JACKIE.rng = function (semente) {
  let a = (semente >>> 0) || 0x9e3779b9;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// semente nova e aleatória (partida normal). No desafio diário (Etapa 6) a semente vem da data.
JACKIE.semente = () => (Math.random() * 4294967296) >>> 0;

// relógio do computador (o desafio diário usa a data local)
JACKIE.agora = () => new Date();

// Contador de FPS: tecla F3 liga e desliga.
JACKIE.fps = {
  ligado: false,
  valor: 0,
  _tempo: 0,
  _quadros: 0,
  alternar() { this.ligado = !this.ligado; },
  quadro(dt) {
    if (!this.ligado) return;
    this._tempo += dt;
    this._quadros++;
    if (this._tempo >= 0.5) {
      this.valor = Math.round(this._quadros / this._tempo);
      this._tempo = 0;
      this._quadros = 0;
    }
  },
};
