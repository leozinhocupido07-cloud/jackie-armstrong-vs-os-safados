'use strict';

const TOTAL_FASES = JACKIE.config.totalFases;
const NOMES_FASE = [
  'Olhares', 'Piscadinhas', 'A Ex', 'Bilhetinhos', 'Serenata', 'Declarações', 'Teia', 'Sumiço', 'Fusão', 'A Grande Noiva',
  'Recaída', 'Aliança', 'Ex Infernal', 'Primeiro Encontro', 'Intimidade', 'Almoço de Família', 'Cheiro de Amor', 'Compromisso',
  'A Sogra Vem Aí', 'Segundas Núpcias', 'Precisamos Conversar', 'Divórcio', 'Três da Manhã', 'Quase Lá', 'Até Que a Morte',
];

// qual chefe aparece em cada fase (posição na lista CHEFES) e a força dele (1, 2 ou 3)
const ROTEIRO = [
  [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1],
  [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2],
  [3, 3], [7, 3], [2, 3], [4, 3], [9, 3],
];

function chefeDaFase(n) {
  const [i, grau] = ROTEIRO[n - 1];
  const base = CHEFES[i];
  const rainha = base.sprite === 'rainha';
  return {
    ...base,
    rainha,
    nome: base.nome + ['', ' II', ' III'][grau - 1],
    dica: grau === 1 ? base.dica : grau === 2 ? base.dica + ' Agora também joga flechas.' : base.dica + ' Joga flechas e chama reforço.',
    vida: (rainha ? [18, 22, 24][grau - 1] : base.vida * [1, 1.05, 1.1][grau - 1]),
    agir(e, dt) {
      const k = base.agir(e, dt);
      if (grau >= 2) {
        e.t2 = (e.t2 || 3) - dt;
        if (e.t2 <= 0) { e.t2 = grau === 3 ? 3 : 4; lancar(e, 'flecha'); }
      }
      if (grau === 3 && !rainha) {
        e.t3 = (e.t3 || 5) - dt;
        if (e.t3 <= 0) { e.t3 = 8; invocar(e, -1); invocar(e, 1); }
      }
      return k;
    },
  };
}
