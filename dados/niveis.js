'use strict';

// Nível do Jackie: curva de XP e tabela de recompensas (níveis 2 a 30).
// tipos: slotQ | habilidade | arma | bau | dinheiro | fragmentos
// habilidade, slotQ, dinheiro e fragmentos já funcionam; arma e baú ainda não existem (viram "em breve").
JACKIE.dados.niveis = {
  // XP para ir do nível n ao n+1
  xpPara: n => 80 + 25 * n,
  // XP total acumulado para chegar ao nível n
  xpTotal: n => 80 * (n - 1) + 25 * n * (n - 1) / 2,
  nivelDe(xp) {
    let n = 1;
    while (xp >= this.xpTotal(n + 1)) n++;
    return n;
  },
  recompensas: [
    { nivel: 2, tipo: 'bau', id: 'comum', nome: 'Baú grátis' },
    { nivel: 3, tipo: 'slotQ', id: 'q', nome: 'Espaço de habilidade (tecla Q)' },
    { nivel: 3, tipo: 'habilidade', id: 'bloquear' },
    { nivel: 4, tipo: 'arma', id: 'escopeta', nome: 'Escopeta "Separação Total"' },
    { nivel: 5, tipo: 'habilidade', id: 'furia' },
    { nivel: 6, tipo: 'bau', id: 'comum', nome: 'Baú grátis' },
    { nivel: 7, tipo: 'dinheiro', valor: 300 },
    { nivel: 8, tipo: 'habilidade', id: 'oculos' },
    { nivel: 9, tipo: 'arma', id: 'sniper', nome: 'Sniper "Visualizou e Não Respondeu"' },
    { nivel: 10, tipo: 'bau', id: 'comum', nome: 'Baú grátis' },
    { nivel: 11, tipo: 'fragmentos', valor: 80 },
    { nivel: 12, tipo: 'habilidade', id: 'granada' },
    { nivel: 13, tipo: 'arma', id: 'uzis', nome: 'Uzis duplas' },
    { nivel: 14, tipo: 'dinheiro', valor: 500 },
    { nivel: 15, tipo: 'habilidade', id: 'ligacao' },
    { nivel: 16, tipo: 'arma', id: 'lanca', nome: 'Lança-buquê' },
    { nivel: 17, tipo: 'fragmentos', valor: 150 },
    { nivel: 18, tipo: 'habilidade', id: 'visualizou' },
    { nivel: 19, tipo: 'dinheiro', valor: 800 },
    { nivel: 20, tipo: 'arma', id: 'besta', nome: 'Besta do Anticupido' },
    { nivel: 21, tipo: 'fragmentos', valor: 200 },
    { nivel: 22, tipo: 'bau', id: 'comum', nome: 'Baú grátis' },
    { nivel: 23, tipo: 'dinheiro', valor: 1200 },
    { nivel: 24, tipo: 'fragmentos', valor: 300 },
    { nivel: 25, tipo: 'bau', id: 'comum', nome: 'Baú grátis' },
    { nivel: 26, tipo: 'dinheiro', valor: 1800 },
    { nivel: 27, tipo: 'bau', id: 'comum', nome: 'Baú grátis' },
    { nivel: 28, tipo: 'fragmentos', valor: 400 },
    { nivel: 29, tipo: 'dinheiro', valor: 2500 },
    { nivel: 30, tipo: 'bau', id: 'lendario', nome: 'Baú Lendário' },
  ],
};
