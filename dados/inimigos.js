'use strict';

// Inimigos comuns desenhados em código. Entram misturados com a Medusa e o Dakry.
//   vida, vel   multiplicadores sobre o inimigo comum da mesma fase
//   fase, onda  quando estreia na campanha e no modo infinito
//   alt         altura do desenho (as imagens pintadas têm 240)     larg  largura do corpo para o tiro
//   cabeca      parte de cima do corpo que vale como cabeça
//   imagem      nome de uma arte em SPRITES; se preencher, ela substitui o desenho (ver PEDIDOS_DE_ARTE.md)
// O jeito de andar de cada um está em inimigos.js; o desenho, em figuras.js.
JACKIE.dados.inimigos = {
  emocionado: { nome: 'O Emocionado', vida: 0.6, vel: 1.38, fase: 4, onda: 2, alt: 236, larg: 1, cabeca: 0.24, imagem: '' },
  grude:      { nome: 'O Grude', vida: 1.6, vel: 0.66, fase: 7, onda: 4, alt: 248, larg: 1.9, cabeca: 0.25, imagem: '' },
  saltitante: { nome: 'A Saltitante', vida: 0.8, vel: 0.95, fase: 11, onda: 6, alt: 248, larg: 1, cabeca: 0.3, imagem: '' },
  beijo:      { nome: 'O Manda-Beijo', vida: 0.9, vel: 1, fase: 14, onda: 8, alt: 238, larg: 1, cabeca: 0.24, imagem: '' },
};
JACKIE.dados.chanceInimigoNovo = 0.1;   // por tipo que já estreou: com os quatro, 40% dos comuns
