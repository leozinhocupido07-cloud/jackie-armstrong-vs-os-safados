'use strict';

// Armas do jogo. Cada arma tem os valores-base abaixo; as melhorias da loja somam em cima deles.
JACKIE.dados.armas = {
  m16: {
    nome: 'M16',
    dano: 10,
    intervalo: 0.13,   // segundos entre tiros
    pente: 40,
    recarga: 2.0,      // segundos
    coice: 9,          // quanto a mira sobe por tiro
    espalha: 11,       // raio do espalhamento, em pixels
    calibre: 6,        // folga para acertar, em pixels
    perfura: 1,        // quantos inimigos cada bala atravessa
  },
};
