'use strict';

// Telas: menu, fases, fala do Jackie, preparo, loja, resultados e pausa.
// (a tela "subiu de nível" está em conta.js)
function irLoja(origem) { voltarDaLoja = origem; armaLoja = ''; tela = 'loja'; }
const briefing = fase => { J = { fase }; tela = 'fala'; };

// escolha da habilidade do Q antes da partida (fica salva em save.habQ)
function seletorHabilidade(x, y) {
  if (!slotQLiberado()) {
    txt(`Tecla Q: habilidade libera no nível ${nivelDaRecompensa('slotQ', 'q')}`, x, y + 36, 16, '#9a88bb', 'left', 'normal');
    return;
  }
  const atual = habEscolhida();
  txt('HABILIDADE (tecla Q)', x, y, 15, '#dcb8ff', 'left');
  Object.keys(HQ).forEach((id, i) => {
    const ok = habDesbloqueada(id), bx = x + i * 60, sel = id === atual;
    botao('', bx, y + 14, 52, 52, () => { save.habQ = id; gravar(); }, ok, sel ? '#fff' : HQ[id].cor);
    icone(id, bx + 26, y + 40, 40, !ok);
    if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(bx - 3, y + 11, 58, 58); }
    if (!ok) txt('Nv ' + nivelDaRecompensa('habilidade', id), bx + 26, y + 78, 12, '#7a6a99');
  });
  if (atual) {
    txt(HQ[atual].nome, x + 380, y + 28, 20, HQ[atual].cor, 'left');
    quebrar(HQ[atual].desc, x + 380, y + 52, 300, 14, '#ccc');
  }
}

// escolha da arma antes da partida (fica salva em save.arma)
function seletorArma(x, y) {
  const atual = armaEscolhida();
  txt('ARMA', x, y, 15, '#dcb8ff', 'left');
  Object.keys(ARMAS).forEach((id, i) => {
    const ok = armaDesbloqueada(id), bx = x + i * 111, sel = id === atual, cor = ok ? ARMAS[id].cor : '#4a3d60';
    botao('', bx, y + 14, 105, 60, () => { save.arma = id; gravar(); }, ok, sel ? '#fff' : cor);
    desenharIconeArma(id, bx + 52, y + 36, 19, cor);
    txt(ok ? ARMAS[id].curto : 'Nível ' + nivelDaRecompensa('arma', id), bx + 52, y + 65, 12, ok ? '#fff' : '#8a7aa5');
    if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(bx - 2, y + 12, 109, 64); }
  });
  txt(ARMAS[atual].desc, x, y + 92, 15, '#ccc', 'left', 'normal');
}

function telaMenu() {
  if (nivelJackie() > save.nivelVisto) { seguirOuNivel(() => { tela = 'menu'; }); return; }
  fundo();
  arte(ART.armas, 960, 40, 660);
  txt(TITULO, 360, 100, 62);
  txt(SUBTITULO, 360, 162, 48, '#c58bff');
  txt('atire para não casar', 360, 208, 22, '#dcb8ff');
  verificarConquistas();
  botao(save.fase > 1 ? `CONTINUAR (fase ${save.fase})` : 'INICIAR', 100, 245, 520, 58, () => briefing(save.fase));
  botao('ESCOLHER FASE', 100, 313, 255, 54, () => tela = 'fases');
  botao('MODO INFINITO', 365, 313, 255, 54, () => tela = 'preparo');
  botao('DESAFIO DO DIA', 100, 377, 255, 54, () => tela = 'desafio', true, '#3fa57a');
  botao('MELHORIAS', 365, 377, 255, 54, () => irLoja('menu'));
  botao('BAÚS DE SKIN', 100, 441, 255, 54, () => tela = 'baus', true, '#e06fb8');
  botao('ÁLBUM DE FORAS', 365, 441, 255, 54, () => tela = 'album', true, '#e06fb8');
  botao('CONQUISTAS', 100, 505, 255, 54, () => tela = 'conquistas', true, '#c9a13a');
  botao('APAGAR TUDO', 365, 505, 255, 54, () => {
    if (confirm('Apagar todo o progresso? Melhorias, skins e conquistas somem.')) { const s = save.som; save = novoSave(); save.som = s; gravar(); }
  }, true, '#5a2a7a');
  botao('', W - 74, 18, 56, 56, () => tela = 'som');
  icone(save.som.mudo ? 'somDesligado' : 'somLigado', W - 46, 46, 38);
  const selo = (x, y, t) => { circulo(x, y, 14, '#ff3b7a'); txt(t, x, y + 1, 14, '#fff'); };
  if (desafioValendo()) selo(351, 381, '!');
  if (bausParaAbrir()) selo(351, 445, Math.min(99, bausParaAbrir()));
  // nível do Jackie
  const n = nivelJackie(), base = NIVEIS.xpTotal(n), falta = NIVEIS.xpTotal(n + 1) - base, tem = save.xp - base;
  txt(`JACKIE · NÍVEL ${n}`, 200, 600, 18, '#e3c9ff', 'left');
  txt(`${tem} / ${falta} XP`, 520, 600, 14, '#aaa', 'right', 'normal');
  ret(200, 612, 320, 12, '#333');
  ret(200, 612, 320 * Math.min(1, tem / falta), 12, '#b14dff');
  txt(`$ ${save.dinheiro}   ✦ ${save.fragmentos}   💔 ${save.coracoes}`, 360, 650, 20, '#ddd');
  txt(`recorde: onda ${save.recorde} · combo ${save.recordeCombo || 0}`, 360, 680, 16, '#aaa', 'center', 'normal');
}

function telaPreparo() {
  fundo();
  ret(0, 0, W, H, '#0008');
  txt('MODO INFINITO', W / 2, 110, 46, '#c58bff');
  txt('Escolha a arma e a habilidade do Jackie', W / 2, 160, 22, '#dcb8ff', 'center', 'normal');
  caixa(270, 195, 740, 250, '#000c', '#a24bff');
  seletorArma(307, 220);
  seletorHabilidade(307, 345);
  botao('COMEÇAR', W / 2 - 160, 475, 320, 64, () => iniciar(1, true));
  botao('ÁRVORE PARANORMAL', W / 2 - 160, 549, 320, 52, () => irArvore('preparo'), true, '#e58bff');
  botao('VOLTAR', W / 2 - 160, 611, 320, 48, () => tela = 'menu');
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
  txt(`FASE ${f} · ${NOMES_FASE[f - 1]}`, 850, 55, 40, '#c58bff');
  txt('chefe: ' + chefeDaFase(f).nome, 850, 102, 24, '#e58bff');
  caixa(520, 130, 660, 215, '#000c', '#a24bff');
  txt('JACKIE', 550, 162, 24, '#dcb8ff', 'left');
  quebrar(FALAS[f - 1], 550, 208, 600, 28, '#fff');
  botao('BORA', 520, 360, 320, 56, () => iniciar(f, false));
  botao('MELHORIAS', 860, 360, 320, 56, () => irLoja('fala'));
  botao('MENU', 520, 426, 660, 40, () => tela = 'menu');
  seletorArma(520, 490);
  seletorHabilidade(520, 610);
}

function comprar(m, moeda, preco) {
  if (save[moeda] < preco) return;
  save[moeda] -= preco;
  save.up[m.id] = nivelComprado(m.id) + 1;
  tocar('compra');
  gravar();
}

const ABAS = [['balas', 'BALAS'], ['arma', 'ARMAS'], ['paranormal', 'PARANORMAL'], ['bullet', 'BULLET TIME'], ['habilidades', 'HABILIDADES Q']];

function telaLoja() {
  fundo();
  ret(0, 0, W, H, '#0008');
  txt('MELHORIAS', W / 2, 45, 40);
  txt(`$ ${save.dinheiro}     ✦ ${save.fragmentos}`, W / 2, 88, 26, '#e9dcff');
  ABAS.forEach(([id, nome], i) => {
    botao((aba === id ? '▶ ' : '') + nome, 100 + i * 220, 115, 205, 46, () => aba = id);
  });
  // aba ARMAS: um botão por arma no topo; a lista mostra as melhorias da arma marcada
  const armas = aba === 'arma', qual = armaLoja || armaEscolhida(), semArma = armas && !armaDesbloqueada(qual);
  if (armas) Object.keys(ARMAS).forEach((id, i) => {
    const ok = armaDesbloqueada(id), cor = ok ? ARMAS[id].cor : '#6d5a8a', bx = 200 + i * 148;
    botao('', bx, 172, 140, 50, () => armaLoja = id, true, id === qual ? '#fff' : cor);
    desenharIconeArma(id, bx + 28, 197, 15, cor);
    txt(ARMAS[id].curto, bx + 92, ok ? 197 : 189, 14, ok ? '#fff' : '#8a7aa5');
    if (!ok) txt('nível ' + nivelDaRecompensa('arma', id), bx + 92, 208, 12, '#8a7aa5');
    if (id === qual) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(bx - 2, 170, 144, 54); }
  });
  const moeda = aba === 'paranormal' ? 'fragmentos' : 'dinheiro';
  const lista = armas ? JACKIE.dados.melhoriasDaArma(qual) : MELHORIAS[aba];
  const topo = armas ? 234 : 178, h = armas ? 54 : lista.length > 5 ? 58 : 72, passo = h + 8;
  lista.forEach((m, i) => {
    const y = topo + i * passo, n = nivelComprado(m.id), preco = precoDe(m, n);
    const trancada = semArma || (m.hab && !habDesbloqueada(m.hab));
    caixa(200, y, 880, h, '#150d24ee', trancada ? '#333' : (m.cor || '#555'));
    if (m.hab) icone(m.hab, 232, y + h / 2, 36, trancada);
    const x0 = m.hab ? 262 : 224;
    txt(m.nome, x0, y + h * 0.32, h > 60 ? 24 : 20, trancada ? '#777' : (m.cor || '#fff'), 'left');
    txt(trancada ? `Libera no nível ${semArma ? nivelDaRecompensa('arma', qual) : nivelDaRecompensa('habilidade', m.hab)} do Jackie` : m.desc, x0, y + h * 0.72, 15, '#bbb', 'left', 'normal');
    for (let k = 0; k < m.max; k++) ret(625 + k * (240 / m.max), y + h / 2 - 8, 240 / m.max - 4, 16, k < n ? (m.cor || '#a24bff') : '#333');
    const rotulo = n >= m.max ? 'MÁXIMO' : (moeda === 'dinheiro' ? `$ ${preco}` : `✦ ${preco}`);
    botao(rotulo, 880, y + (h - 46) / 2, 180, 46, () => comprar(m, moeda, preco), !trancada && n < m.max && save[moeda] >= preco);
  });
  txt(aba === 'paranormal' ? 'Fragmentos ✦ só se ganham no Modo Infinito.' : 'Dinheiro se ganha nas 25 fases (pode repetir fase).', W / 2, 618, 18, '#bbb');
  if (aba === 'paranormal') botao('ÁRVORE PARANORMAL (só no infinito)', 200, 510, 880, 60, () => irArvore('loja'), true, '#e58bff');
  botao('VOLTAR', W / 2 - 110, 645, 220, 48, () => tela = voltarDaLoja);
}

function telaResultado(titulo, cor, fala) {
  fundo();
  arte(ART.bracos, 280, 150, 570);
  txt(titulo, 850, 150, 46, cor);
  if (J.ganhoC) txt(`+${J.ganhoC} 💔 Corações Partidos`, 850, 195, 20, '#ff9bc8');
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
    ['XP', J.xpGanho, '+', '#c58bff'],
    ...(J.infinito ? [['CARTAS', J.cartasPegas, '', '#9dffcf']] : []),
  ], 550, 372);
  if (J.infinito) desenharBuild(520, 630, 16);
}

function telaVitoria() {
  telaResultado('FASE LIMPA!', '#e3c9ff', J.frase);
  botao('PRÓXIMA FASE', 520, 490, 320, 64, () => seguirOuNivel(() => briefing(J.fase + 1)));
  botao('MELHORIAS', 860, 490, 320, 64, () => irLoja('vitoria'));
  botao('MENU', 520, 570, 660, 48, () => seguirOuNivel(() => { tela = 'menu'; }));
}

function telaDerrota() {
  telaResultado(J.desafio ? (J.desafio.valendo ? 'DESAFIO CONCLUÍDO!' : 'FIM DO TREINO') : 'VOCÊ CASOU!', J.desafio ? '#9dffcf' : '#b14dff', J.frase);
  botao(J.desafio ? 'JOGAR TREINO' : 'TENTAR DE NOVO', 520, 490, 320, 64, () => seguirOuNivel(() => J.desafio ? iniciarDesafio() : iniciar(J.fase, J.infinito)));
  if (J.desafio) botao(rotuloCopiar(), 860, 490, 320, 64, () => copiar(textoResultado(resultadoDaPartida())), true, '#3fa57a');
  else botao('MELHORIAS', 860, 490, 320, 64, () => irLoja('derrota'));
  botao('MENU', 520, 570, 660, 48, () => seguirOuNivel(() => { tela = 'menu'; }));
}

function telaFinal() {
  telaResultado('SOLTEIRO PRA SEMPRE', '#f0a6ff', 'Vinte e cinco fases e nenhuma aliança. Ninguém segura Jackie Armstrong.');
  botao('MODO INFINITO', 520, 490, 660, 64, () => seguirOuNivel(() => { tela = 'preparo'; }));
  botao('MENU', 520, 570, 660, 48, () => seguirOuNivel(() => { tela = 'menu'; }));
}

function telaPausa() {
  desenharPartida();
  ret(0, 0, W, H, '#000b');
  txt('PAUSADO', W / 2, 150, 54);
  botao('CONTINUAR', W / 2 - 160, 205, 320, 60, () => tela = 'jogo');
  controlesDeSom(W / 2 - 250, 290, 500);
  botao('SAIR PARA O MENU', W / 2 - 160, 495, 320, 56, () => { if (J.desafio) terminarDesafio(); gravar(); tela = 'menu'; });
}

const TELAS = {
  menu: telaMenu, fases: telaFases, fala: telaFala, loja: telaLoja, jogo: desenharPartida, preparo: telaPreparo,
  pausa: telaPausa, som: telaSom, vitoria: telaVitoria, derrota: telaDerrota, final: telaFinal, nivelUp: telaNivelUp,
};
