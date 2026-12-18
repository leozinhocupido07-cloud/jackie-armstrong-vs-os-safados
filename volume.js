'use strict';

// Controles de volume: usados na pausa e na tela SOM do menu.
let arrastando = null;   // 'musica' | 'efeitos'

function controleVolume(campo, rotulo, x, y, w) {
  const x0 = x + 130, larg = w - 200, v = save.som[campo], cor = campo === 'musica' ? '#a24bff' : '#e06fb8';
  const mudar = () => {
    save.som[campo] = Math.round(Math.max(0, Math.min(1, (mouse.x - x0) / larg)) * 20) * 5;   // de 5 em 5
    aplicarVolumes();
  };
  const soltar = () => { arrastando = null; gravar(); if (campo === 'efeitos') tocar('cabeca'); };
  if (arrastando === campo) { mudar(); if (!mouse.segura) soltar(); }
  caixa(x, y, w, 54, '#120a20ee', arrastando === campo ? '#fff' : cor);
  txt(rotulo, x + 18, y + 28, 18, '#e9dcff', 'left');
  ret(x0, y + 23, larg, 8, '#3a2a52');
  ret(x0, y + 23, larg * v / 100, 8, cor);
  circulo(x0 + larg * v / 100, y + 27, 12, '#140a22');
  circulo(x0 + larg * v / 100, y + 27, 9, '#fff');
  txt(`${v}%`, x + w - 16, y + 28, 16, v ? '#ddd' : '#888', 'right');
  botoes.push({ x: x0 - 14, y, w: larg + 28, h: 54, mudo: true, acao: () => { arrastando = campo; mudar(); } });
}

function controlesDeSom(x, y, w) {
  controleVolume('musica', 'MÚSICA', x, y, w);
  controleVolume('efeitos', 'EFEITOS', x, y + 64, w);
  botao(save.som.mudo ? 'LIGAR SOM (M)' : 'DESLIGAR TUDO (M)', x, y + 128, w, 50, alternarMudo);
}

function telaSom() {
  fundo();
  ret(0, 0, W, H, '#000a');
  txt('SOM', W / 2, 170, 48, '#e3c9ff');
  controlesDeSom(W / 2 - 250, 240, 500);
  botao('VOLTAR', W / 2 - 160, 460, 320, 56, () => tela = 'menu');
}
