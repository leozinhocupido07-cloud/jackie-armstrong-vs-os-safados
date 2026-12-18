'use strict';

// Árvore Paranormal: melhorias permanentes do modo infinito, pagas com fragmentos.
// pede = nó que precisa ser comprado antes ('' = sai direto do tronco); x, y = lugar na tela.
// O efeito de cada nó está em cartas.js (procure por arv('...')).
JACKIE.dados.arvore = {
  vida1:    { nome: 'Coração mole', desc: 'começa com +20 de vida máxima', preco: 60, pede: '', x: 160, y: 460, icone: 'coracao' },
  vida2:    { nome: 'Coração duro', desc: 'começa com mais +30 de vida máxima', preco: 180, pede: 'vida1', x: 90, y: 320, icone: 'coracaoDuro' },
  repouso:  { nome: 'Soninho', desc: 'cura 30 entre as ondas, em vez de 15', preco: 140, pede: 'vida1', x: 235, y: 320, icone: 'lua' },
  recaida:  { nome: 'Recaída', desc: 'uma vez por partida, em vez de casar, volta com metade da vida', preco: 600, pede: 'vida2', x: 90, y: 185, icone: 'volta' },
  sorte1:   { nome: 'Pé de coelho', desc: 'mais chance de cartas raras e épicas', preco: 100, pede: '', x: 480, y: 460, icone: 'trevo' },
  sorte2:   { nome: 'Trevo do cemitério', desc: 'ainda mais chance de cartas raras e épicas', preco: 250, pede: 'sorte1', x: 410, y: 320, icone: 'caixao' },
  quarta:   { nome: 'Carta na manga', desc: 'escolhe entre 4 cartas em vez de 3', preco: 500, pede: 'sorte1', x: 555, y: 320, icone: 'cartas' },
  bauCheio: { nome: 'Baú recheado', desc: 'o baú do elite tem pelo menos 2 cartas', preco: 300, pede: 'sorte2', x: 410, y: 185, icone: 'bau' },
  rerrola1: { nome: 'Segunda opinião', desc: '+1 rerrolagem por partida', preco: 80, pede: '', x: 800, y: 460, icone: 'dado' },
  rerrola2: { nome: 'Terceira opinião', desc: 'mais +1 rerrolagem por partida', preco: 200, pede: 'rerrola1', x: 725, y: 320, icone: 'dados' },
  inicio:   { nome: 'Já chega armado', desc: 'começa a partida com uma carta comum', preco: 180, pede: 'rerrola1', x: 870, y: 320, icone: 'carta' },
  gorjeta:  { nome: 'Conta no bar', desc: 'começa a partida com 30 gorjetas', preco: 150, pede: 'inicio', x: 870, y: 185, icone: 'caneca' },
  btCheio:  { nome: 'Acordou no pique', desc: 'Bullet Time começa com a barra cheia', preco: 120, pede: '', x: 1120, y: 460, icone: 'despertador' },
  estudo:   { nome: 'Aprende com o erro', desc: '+15% de XP da partida', preco: 250, pede: 'btCheio', x: 1120, y: 320, icone: 'livro' },
};
