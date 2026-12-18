'use strict';

// Telas: menu, fases, fala do Jackie, loja, resultados e pausa.
function irLoja(origem) { voltarDaLoja = origem; tela = 'loja'; }
const briefing = fase => { J = { fase }; tela = 'fala'; };

function telaMenu() {
  fundo();
  arte(ART.armas, 960, 40, 660);
  txt(TITULO, 360, 100, 62);
  txt(SUBTITULO, 360, 162, 48, '#c58bff');
  txt('atire para não casar', 360, 208, 22, '#dcb8ff');
  botao(save.fase > 1 ? `CONTINUAR (fase ${save.fase})` : 'INICIAR', 200, 260, 320, 60, () => briefing(save.fase));
  botao('ESCOLHER FASE', 200, 335, 320, 60, () => tela = 'fases');
  botao('MODO INFINITO', 200, 410, 320, 60, () => iniciar(1, true));
  botao('MELHORIAS', 200, 485, 320, 60, () => irLoja('menu'));
  botao('APAGAR PROGRESSO', 200, 560, 320, 44, () => {
    if (confirm('Apagar todo o progresso?')) { save = novoSave(); gravar(); }
  }, true, '#5a2a7a');
  txt(`$ ${save.dinheiro}   ✦ ${save.fragmentos}   recorde: onda ${save.recorde} · combo ${save.recordeCombo || 0}`, 360, 650, 20, '#ddd');
}

function telaFases() {
  fundo();
  txt('ESCOLHA A FASE', W / 2, 80, 40);
  for (let i = 1; i <= TOTAL_FASES; i++) {
    const x = 150 + ((i - 1) % 5) * 200, y = 130 + Math.floor((i - 1) / 5) * 96;
    botao(String(i), x, y, 180, 56, () => briefing(i), i <= save.fase);
    txt(NOMES_FASE[i - 1], x + 90, y + 72, 15, i <= save.fase ? '#ddd' : '#666');
  }
  botao('VOLTAR', W / 2 - 110, 640, 220, 52, () => tela = 'menu');
}

function telaFala() {
  fundo(temaDaFase(J.fase));
  ret(0, 0, W, H, '#0006');
  const f = J.fase;
  const i = f % 3 === 0 ? ART.busto : ART.bracos;
  arte(i, 280, 150, 570);
  txt(`FASE ${f} · ${NOMES_FASE[f - 1]}`, 840, 120, 42, '#c58bff');
  txt('chefe: ' + chefeDaFase(f).nome, 840, 175, 26, '#e58bff');
  caixa(520, 220, 660, 220, '#000c', '#a24bff');
  txt('JACKIE', 550, 255, 24, '#dcb8ff', 'left');
  quebrar(FALAS[f - 1], 550, 305, 600, 28, '#fff');
  botao('BORA', 520, 480, 320, 64, () => iniciar(f, false));
  botao('MELHORIAS', 860, 480, 320, 64, () => irLoja('fala'));
  botao('MENU', 520, 566, 660, 48, () => tela = 'menu');
}

function comprar(m, moeda, preco) {
  if (save[moeda] < preco) return;
  save[moeda] -= preco;
  save.up[m.id] = nivel(m.id) + 1;
  som(500, 0.2, 'triangle', 0.1, 2);
  gravar();
}

function telaLoja() {
  fundo();
  ret(0, 0, W, H, '#0008');
  txt('MELHORIAS', W / 2, 50, 40);
  txt(`$ ${save.dinheiro}     ✦ ${save.fragmentos}`, W / 2, 95, 26, '#e9dcff');
  [['balas', 'BALAS'], ['arma', 'ARMA'], ['paranormal', 'PARANORMAL']].forEach(([id, nome], i) => {
    botao((aba === id ? '▶ ' : '') + nome, 250 + i * 270, 125, 240, 50, () => aba = id);
  });
  const moeda = aba === 'paranormal' ? 'fragmentos' : 'dinheiro';
  MELHORIAS[aba].forEach((m, i) => {
    const y = 190 + i * 82, n = nivel(m.id), preco = precoDe(m, n);
    caixa(200, y, 880, 72, '#150d24ee', m.cor || '#555');
    txt(m.nome, 224, y + 23, 24, m.cor || '#fff', 'left');
    txt(m.desc, 224, y + 52, 16, '#bbb', 'left', 'normal');
    for (let k = 0; k < m.max; k++) ret(625 + k * (240 / m.max), y + 28, 240 / m.max - 4, 16, k < n ? (m.cor || '#a24bff') : '#333');
    const rotulo = n >= m.max ? 'MÁXIMO' : (moeda === 'dinheiro' ? `$ ${preco}` : `✦ ${preco}`);
    botao(rotulo, 880, y + 11, 180, 50, () => comprar(m, moeda, preco), n < m.max && save[moeda] >= preco);
  });
  txt(aba === 'paranormal' ? 'Fragmentos ✦ só se ganham no Modo Infinito.' : 'Dinheiro se ganha nas 25 fases (pode repetir fase).', W / 2, 612, 18, '#bbb');
  botao('VOLTAR', W / 2 - 110, 640, 220, 52, () => tela = voltarDaLoja);
}

function telaResultado(titulo, cor, fala) {
  fundo();
  arte(ART.bracos, 280, 150, 570);
  txt(titulo, 850, 150, 46, cor);
  caixa(520, 220, 660, 130, '#000c', '#a24bff');
  quebrar(fala, 550, 265, 600, 26, '#fff');
  if (J.resIni === undefined) J.resIni = relogio;
  desenharContagem([
    ...(J.infinito ? [['ONDA', J.onda, '', '#e3c9ff']] : []),
    ['FORAS', J.abates, '', '#e3c9ff'],
    ['NA CABEÇA', J.cabecas, '', '#ff8cf5'],
    ['MAIOR COMBO', J.maiorCombo, 'x', '#f0a6ff'],
    ['PONTOS', J.pontos, '', '#e3c9ff'],
    J.infinito ? ['FRAGMENTOS', J.ganhoF, '+✦ ', '#c58bff'] : ['DINHEIRO', J.ganhoD, '+$', '#e3c9ff'],
  ], 550, 375);
}

function telaVitoria() {
  telaResultado('FASE LIMPA!', '#e3c9ff', J.frase);
  botao('PRÓXIMA FASE', 520, 490, 320, 64, () => briefing(J.fase + 1));
  botao('MELHORIAS', 860, 490, 320, 64, () => irLoja('vitoria'));
  botao('MENU', 520, 570, 660, 48, () => tela = 'menu');
}

function telaDerrota() {
  telaResultado('VOCÊ CASOU!', '#b14dff', J.frase);
  botao('TENTAR DE NOVO', 520, 490, 320, 64, () => iniciar(J.fase, J.infinito));
  botao('MELHORIAS', 860, 490, 320, 64, () => irLoja('derrota'));
  botao('MENU', 520, 570, 660, 48, () => tela = 'menu');
}

function telaFinal() {
  telaResultado('SOLTEIRO PRA SEMPRE', '#f0a6ff', 'Vinte e cinco fases e nenhuma aliança. Ninguém segura Jackie Armstrong.');
  botao('MODO INFINITO', 520, 490, 660, 64, () => iniciar(1, true));
  botao('MENU', 520, 570, 660, 48, () => tela = 'menu');
}

function telaPausa() {
  desenharPartida();
  ret(0, 0, W, H, '#000b');
  txt('PAUSADO', W / 2, 220, 54);
  botao('CONTINUAR', W / 2 - 160, 300, 320, 60, () => tela = 'jogo');
  botao(mudo ? 'LIGAR SOM' : 'DESLIGAR SOM', W / 2 - 160, 380, 320, 60, () => mudo = !mudo);
  botao('SAIR PARA O MENU', W / 2 - 160, 460, 320, 60, () => { gravar(); tela = 'menu'; });
}

const TELAS = {
  menu: telaMenu, fases: telaFases, fala: telaFala, loja: telaLoja, jogo: desenharPartida,
  pausa: telaPausa, vitoria: telaVitoria, derrota: telaDerrota, final: telaFinal,
};
