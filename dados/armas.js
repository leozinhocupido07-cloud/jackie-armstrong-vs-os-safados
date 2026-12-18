'use strict';

// Armas do jogo. As melhorias da loja somam em cima destes valores (conta feita em stats(), partida.js).
// Em que nível do Jackie cada uma libera: ver dados/niveis.js.
//   dano        por projétil            intervalo  segundos entre tiros
//   recarga     segundos                coice      quanto a mira sobe por tiro
//   espalha     raio do espalhamento    calibre    folga para acertar (os dois em pixels)
//   perfura     inimigos que cada projétil atravessa
//   abre/abreMax  quanto o espalhamento cresce por tiro e até quantas vezes o valor base
//   volta       velocidade com que a mira volta ao lugar enquanto atira
//   pentePasso  balas que cada nível de "Pente" acrescenta
JACKIE.dados.armas = {
  m16: {
    nome: 'M16', curto: 'M16', cor: '#c58bff',
    desc: 'Equilibrada. Controle o recuo.',
    dano: 10, intervalo: 0.13, pente: 40, recarga: 2.0, coice: 9, espalha: 11, calibre: 6, perfura: 1,
    abre: 0.3, abreMax: 3.5, volta: 1.2, pentePasso: 15, flash: 0.05,
  },
  escopeta: {
    nome: 'Escopeta "Separação Total"', curto: 'ESCOPETA', cor: '#ff9b5c', preco: 0.8,
    desc: 'Oito chumbos por tiro e um empurrão. Ótima de perto, péssima de longe.',
    dano: 16, intervalo: 0.65, pente: 7, recarga: 2.0, coice: 34, espalha: 58, calibre: 4, perfura: 1,
    abre: 0, abreMax: 1, volta: 4, pentePasso: 2, flash: 0.09,
    tiros: 8,          // projéteis por tiro
    queda: 0.85,       // quanto o dano cai com a distância
    empurra: 0.12,     // empurrão para trás (mais forte de perto; chefes levam bem menos)
    especial: { id: 'chumbo', nome: 'Mais chumbo', desc: '+1 projétil por tiro', max: 4, custo: 500 },
  },
  sniper: {
    nome: 'Sniper "Visualizou e Não Respondeu"', curto: 'SNIPER', cor: '#7bb6ff', preco: 0.8,
    desc: 'Atravessa todo mundo na linha. Cabeça vale 4x. Botão direito: zoom.',
    dano: 90, intervalo: 1.3, pente: 5, recarga: 2.8, coice: 60, espalha: 45, calibre: 4, perfura: 99,
    abre: 0.5, abreMax: 1.6, volta: 4, pentePasso: 1, flash: 0.08,
    cabeca: 4,         // multiplicador do tiro na cabeça (nas outras é 2,2)
    zoom: 0.9,         // quanto a luneta aproxima (0,9 = quase o dobro)
    especial: { id: 'luneta', nome: 'Luneta', desc: 'tiro na cabeça vale +0,5x', max: 4, custo: 500 },
  },
  uzis: {
    nome: 'Uzis duplas', curto: 'UZIS', cor: '#ffe06b', preco: 1.8,
    desc: 'Uma em cada mão: cadência absurda, pontaria nenhuma.',
    dano: 7.5, intervalo: 0.05, pente: 64, recarga: 1.7, coice: 3.5, espalha: 24, calibre: 6, perfura: 1,
    abre: 0.12, abreMax: 2.5, volta: 1.6, pentePasso: 20, flash: 0.04,
    duas: true,
    especial: { id: 'nervoso', nome: 'Dedo nervoso', desc: '+8% de chance de tiro duplo', max: 4, custo: 500 },
  },
  lanca: {
    nome: 'Lança-buquê', curto: 'BUQUÊ', cor: '#ff8cf5', preco: 1,
    desc: 'O buquê voa até a mira e explode em área. Recarga lenta.',
    dano: 75, intervalo: 1.0, pente: 4, recarga: 3.2, coice: 30, espalha: 6, calibre: 0, perfura: 1,
    abre: 0.3, abreMax: 2, volta: 4, pentePasso: 1, flash: 0.09,
    raio: 140,         // raio da explosão, em pixels
    especial: { id: 'arranjo', nome: 'Arranjo maior', desc: '+15% de raio da explosão', max: 4, custo: 500 },
  },
  besta: {
    nome: 'Besta do Anticupido', curto: 'BESTA', cor: '#9dffcf', preco: 0.9,
    desc: 'A flecha prende o inimigo no lugar por 2 s.',
    dano: 58, intervalo: 0.75, pente: 8, recarga: 2.0, coice: 15, espalha: 4, calibre: 8, perfura: 1,
    abre: 0.5, abreMax: 3, volta: 4, pentePasso: 2, flash: 0.08,
    prende: 2,         // segundos preso (chefes: metade, e só de novo depois de 4 s)
    especial: { id: 'corda', nome: 'Corda de aço', desc: 'prende por +0,5 s', max: 4, custo: 500 },
  },
};

// melhorias de cada arma na loja (a M16 usa a lista "arma" de dados/melhorias.js, com os ids antigos)
for (const [id, a] of Object.entries(JACKIE.dados.armas)) {
  if (id === 'm16') continue;
  const lista = JACKIE.dados.melhorias.arma.map(m => ({
    ...m, id: `${id}_${m.id}`, custo: Math.round(m.custo * a.preco / 10) * 10,
    desc: m.id === 'pente' ? `+${a.pentePasso} no pente` : m.desc,
  }));
  lista.push({ ...a.especial, id: `${id}_${a.especial.id}`, custo: Math.round(a.especial.custo * a.preco / 10) * 10 });
  JACKIE.dados.melhorias['arma_' + id] = lista;
}
JACKIE.dados.melhoriasDaArma = id => JACKIE.dados.melhorias[id === 'm16' ? 'arma' : 'arma_' + id];
