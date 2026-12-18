'use strict';

// Telas: menu, fases, fala do Jackie, preparo, loja, resultados e pausa.
// (a tela "subiu de nível" está em conta.js)
function irLoja(origem) { voltarDaLoja = origem; tela = 'loja'; }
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
    desenharIcone(id, bx + 26, y + 40, 16, ok ? HQ[id].cor : '#4a3d60');
    if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(bx - 3, y + 11, 58, 58); }
    if (!ok) txt('Nv ' + nivelDaRecompensa('habilidade', id), bx + 26, y + 78, 12, '#7a6a99');
  });
  if (atual) {
    txt(HQ[atual].nome, x + 380, y + 28, 20, HQ[atual].cor, 'left');
    quebrar(HQ[atual].desc, x + 380, y + 52, 300, 14, '#ccc');
  }
}

function telaMenu() {
  if (nivelJackie() > save.nivelVisto) { seguirOuNivel(() => { tela = 'menu'; }); return; }
  fundo();
  arte(ART.armas, 960, 40, 660);
  txt(TITULO, 360, 100, 62);
  txt(SUBTITULO, 360, 162, 48, '#c58bff');
  txt('atire para não casar', 360, 208, 22, '#dcb8ff');
  botao(save.fase > 1 ? `CONTINUAR (fase ${save.fase})` : 'INICIAR', 200, 260, 320, 60, () => briefing(save.fase));
  botao('ESCOLHER FASE', 200, 335, 320, 60, () => tela = 'fases');
  botao('MODO INFINITO', 200, 410, 320, 60, () => { if (slotQLiberado()) tela = 'preparo'; else iniciar(1, true); });
  botao('MELHORIAS', 200, 485, 320, 60, () => irLoja('menu'));
  botao('APAGAR PROGRESSO', 200, 560, 320, 44, () => {
    if (confirm('Apagar todo o progresso?')) { save = novoSave(); gravar(); }
  }, true, '#5a2a7a');
  // nível do Jackie
  const n = nivelJackie(), base = NIVEIS.xpTotal(n), falta = NIVEIS.xpTotal(n + 1) - base, tem = save.xp - base;
  txt(`JACKIE · NÍVEL ${n}`, 200, 630, 18, '#e3c9ff', 'left');
  txt(`${tem} / ${falta} XP`, 520, 630, 14, '#aaa', 'right', 'normal');
  ret(200, 642, 320, 12, '#333');
  ret(200, 642, 320 * Math.min(1, tem / falta), 12, '#b14dff');
  txt(`$ ${save.dinheiro}   ✦ ${save.fragmentos}   recorde: onda ${save.recorde} · combo ${save.recordeCombo || 0}`, 360, 682, 18, '#ddd');
}

function telaPreparo() {
  fundo();
  ret(0, 0, W, H, '#0008');
  txt('MODO INFINITO', W / 2, 110, 46, '#c58bff');
  txt('Escolha a habilidade que o Jackie leva no Q', W / 2, 165, 22, '#dcb8ff', 'center', 'normal');
  caixa(300, 230, 680, 120, '#000c', '#a24bff');
  seletorHabilidade(330, 245);
  botao('COMEÇAR', W / 2 - 160, 420, 320, 64, () => iniciar(1, true));
  botao('VOLTAR', W / 2 - 160, 500, 320, 52, () => tela = 'menu');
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
  botao('BORA', 520, 470, 320, 60, () => iniciar(f, false));
  botao('MELHORIAS', 860, 470, 320, 60, () => irLoja('fala'));
  botao('MENU', 520, 540, 660, 44, () => tela = 'menu');
  seletorHabilidade(520, 610);
}

function comprar(m, moeda, preco) {
  if (save[moeda] < preco) return;
  save[moeda] -= preco;
  save.up[m.id] = nivel(m.id) + 1;
  som(500, 0.2, 'triangle', 0.1, 2);
  gravar();
}

const ABAS = [['balas', 'BALAS'], ['arma', 'ARMA'], ['paranormal', 'PARANORMAL'], ['bullet', 'BULLET TIME'], ['habilidades', 'HABILIDADES Q']];

function telaLoja() {
  fundo();
  ret(0, 0, W, H, '#0008');
  txt('MELHORIAS', W / 2, 45, 40);
  txt(`$ ${save.dinheiro}     ✦ ${save.fragmentos}`, W / 2, 88, 26, '#e9dcff');
  ABAS.forEach(([id, nome], i) => {
    botao((aba === id ? '▶ ' : '') + nome, 100 + i * 220, 115, 205, 46, () => aba = id);
  });
  const moeda = aba === 'paranormal' ? 'fragmentos' : 'dinheiro';
  const lista = MELHORIAS[aba], h = lista.length > 5 ? 58 : 72, passo = h + 8;
  lista.forEach((m, i) => {
    const y = 178 + i * passo, n = nivel(m.id), preco = precoDe(m, n);
    const trancada = m.hab && !habDesbloqueada(m.hab);
    caixa(200, y, 880, h, '#150d24ee', trancada ? '#333' : (m.cor || '#555'));
    if (m.hab) desenharIcone(m.hab, 232, y + h / 2, 15, trancada ? '#4a3d60' : m.cor);
    const x0 = m.hab ? 262 : 224;
    txt(m.nome, x0, y + h * 0.32, h > 60 ? 24 : 20, trancada ? '#777' : (m.cor || '#fff'), 'left');
    txt(trancada ? `Libera no nível ${nivelDaRecompensa('habilidade', m.hab)} do Jackie` : m.desc, x0, y + h * 0.72, 15, '#bbb', 'left', 'normal');
    for (let k = 0; k < m.max; k++) ret(625 + k * (240 / m.max), y + h / 2 - 8, 240 / m.max - 4, 16, k < n ? (m.cor || '#a24bff') : '#333');
    const rotulo = n >= m.max ? 'MÁXIMO' : (moeda === 'dinheiro' ? `$ ${preco}` : `✦ ${preco}`);
    botao(rotulo, 880, y + (h - 46) / 2, 180, 46, () => comprar(m, moeda, preco), !trancada && n < m.max && save[moeda] >= preco);
  });
  txt(aba === 'paranormal' ? 'Fragmentos ✦ só se ganham no Modo Infinito.' : 'Dinheiro se ganha nas 25 fases (pode repetir fase).', W / 2, 618, 18, '#bbb');
  botao('VOLTAR', W / 2 - 110, 645, 220, 48, () => tela = voltarDaLoja);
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
    ['XP', J.xpGanho, '+', '#c58bff'],
  ], 550, 372);
}

function telaVitoria() {
  telaResultado('FASE LIMPA!', '#e3c9ff', J.frase);
  botao('PRÓXIMA FASE', 520, 490, 320, 64, () => seguirOuNivel(() => briefing(J.fase + 1)));
  botao('MELHORIAS', 860, 490, 320, 64, () => irLoja('vitoria'));
  botao('MENU', 520, 570, 660, 48, () => seguirOuNivel(() => { tela = 'menu'; }));
}

function telaDerrota() {
  telaResultado('VOCÊ CASOU!', '#b14dff', J.frase);
  botao('TENTAR DE NOVO', 520, 490, 320, 64, () => seguirOuNivel(() => iniciar(J.fase, J.infinito)));
  botao('MELHORIAS', 860, 490, 320, 64, () => irLoja('derrota'));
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
  txt('PAUSADO', W / 2, 220, 54);
  botao('CONTINUAR', W / 2 - 160, 300, 320, 60, () => tela = 'jogo');
  botao(mudo ? 'LIGAR SOM' : 'DESLIGAR SOM', W / 2 - 160, 380, 320, 60, () => mudo = !mudo);
  botao('SAIR PARA O MENU', W / 2 - 160, 460, 320, 60, () => { gravar(); tela = 'menu'; });
}

const TELAS = {
  menu: telaMenu, fases: telaFases, fala: telaFala, loja: telaLoja, jogo: desenharPartida, preparo: telaPreparo,
  pausa: telaPausa, vitoria: telaVitoria, derrota: telaDerrota, final: telaFinal, nivelUp: telaNivelUp,
};
