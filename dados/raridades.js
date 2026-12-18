'use strict';

// Raridades: um padrão único para cartas, baús, skins e conquistas.
// peso = chance relativa de sair num baú (60/28/10/2, como no plano).
JACKIE.dados.raridades = {
  comum:    { nome: 'Comum',    cor: '#b8b8c4', peso: 60 },
  raro:     { nome: 'Raro',     cor: '#4da3ff', peso: 28 },
  epico:    { nome: 'Épico',    cor: '#b14dff', peso: 10 },
  lendario: { nome: 'Lendário', cor: '#ffcf4d', peso: 2 },
};
JACKIE.dados.ordemRaridade = ['comum', 'raro', 'epico', 'lendario'];
