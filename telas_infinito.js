'use strict';

// Telas do modo infinito: escolha de cartas, baú do elite, Bar do Jackie e Árvore Paranormal.
// Também desenha a parte do HUD com as cartas da partida.

function quebrarCentro(t, x, y, largura, tam, cor, peso = 'bold') {
  ctx.font = `${peso} ${tam}px "Trebuchet MS", sans-serif`;
  const linhas = [''];
  for (const p of t.split(' ')) {
    const l = linhas[linhas.length - 1];
    if (l && ctx.measureText(l + ' ' + p).width > largura) linhas.push(p);
    else linhas[linhas.length - 1] = l ? l + ' ' + p : p;
  }
  linhas.forEach((l, i) => txt(l, x, y + i * tam * 1.25, tam, cor, 'center', peso));
  return linhas.length;
}

const CARTA_W = 220, CARTA_H = 320;

// uma carta de frente, virando entre 0 e 1 (0 = de costas). nivelNovo: mostra "nível 1 → 2"
function desenharCarta(id, x, y, virada, nivelMostrado, acao, rodape = '') {
  const c = CARTAS[id], r = JACKIE.dados.raridades[c.rar], cor = c.maldita ? '#ff3b4e' : r.cor, cx = x + CARTA_W / 2;
  const sobre = acao && mouse.x > x && mouse.x < x + CARTA_W && mouse.y > y && mouse.y < y + CARTA_H;
  if (acao) botoes.push({ x, y, w: CARTA_W, h: CARTA_H, acao });
  ctx.save();
  ctx.translate(cx, y + CARTA_H / 2);
  const k = sobre ? 1.05 : 1;
  ctx.scale(Math.max(0.02, Math.abs(Math.cos((1 - virada) * Math.PI))) * k, k);
  ctx.translate(-cx, -(y + CARTA_H / 2));
  if (virada < 0.5) {
    caixa(x, y, CARTA_W, CARTA_H, '#2a0f45', '#b14dff');
    coracao(cx, y + CARTA_H / 2, 50, '#5b2a86'); coracao(cx, y + CARTA_H / 2, 34, '#b14dff');
  } else {
    if (c.maldita) {
      ctx.shadowColor = cor; ctx.shadowBlur = 16 + Math.sin(relogio / 150) * 8;
      caixa(x, y, CARTA_W, CARTA_H, '#240a12', cor); ctx.shadowBlur = 0;
      ctx.lineWidth = 5; ctx.stroke();
    } else desenharRaridade(x, y, CARTA_W, CARTA_H, c.rar, relogio / 1000);
    txt(c.maldita ? 'AMALDIÇOADA' : c.par ? 'EVOLUÇÃO' : r.nome.toUpperCase(), cx, y + 24, 14, cor);
    txt(c.icone, cx, y + 80, 56, '#fff');
    const l = quebrarCentro(c.nome, cx, y + 138, CARTA_W - 24, 20, '#fff');
    const d = quebrarCentro(c.desc, cx, y + 148 + l * 25, CARTA_W - 28, 15, '#dcd0f0', 'normal');
    if (c.custo) quebrarCentro(c.custo, cx, y + 160 + l * 25 + d * 19, CARTA_W - 28, 15, '#ff8a96');
    if (nivelMostrado && c.max > 1 && c.max < 99) txt(nivelMostrado, cx, y + CARTA_H - 46, 14, cor);
    if (rodape) txt(rodape, cx, y + CARTA_H - 22, 18, '#ffd86b');
  }
  ctx.restore();
}

const xDaCarta = (i, n) => W / 2 - (n * CARTA_W + (n - 1) * 20) / 2 + i * (CARTA_W + 20);
const viradaDe = i => Math.max(0, Math.min(1, ((relogio - J.painel.t0) / 1000 - i * 0.1) / 0.3));
const subiu = id => `nível ${carta(id)} → ${carta(id) + 1} de ${CARTAS[id].max}`;

function fundoDoPainel() {
  desenharPartida();
  ret(0, 0, W, H, 'rgba(8,3,18,0.84)');
}

function telaCartas() {
  fundoDoPainel();
  const ids = J.painel.ids, pronto = painelPronto();
  txt(`NÍVEL ${J.nivelRun - J.pendentes}!`, W / 2, 70, 50, '#f0a6ff');
  txt('Escolha uma carta', W / 2, 118, 22, '#dcb8ff', 'center', 'normal');
  ids.forEach((id, i) => {
    desenharCarta(id, xDaCarta(i, ids.length), 165, viradaDe(i), subiu(id), pronto ? () => escolherCarta(i) : null);
    txt(`tecla ${i + 1}`, xDaCarta(i, ids.length) + CARTA_W / 2, 508, 14, '#9a88bb', 'center', 'normal');
  });
  botao(`SORTEAR OUTRAS (${J.rerrolagens})`, W / 2 - 170, 540, 340, 52, rerrolar, pronto && J.rerrolagens > 0);
  desenharBuild(W / 2 - 16 * 20, 635, 16);
}

function telaBau() {
  fundoDoPainel();
  const t = (relogio - J.painel.t0) / 1000, ids = J.painel.ids;
  txt('BAÚ DO ELITE', W / 2, 70, 50, '#ffcf4d');
  txt('O chefe deixou a pensão. É tudo seu.', W / 2, 118, 22, '#dcb8ff', 'center', 'normal');
  if (t < 0.7) {   // baú tremendo antes de abrir
    const tr = Math.sin(t * 60) * 8 * t;
    caixa(W / 2 - 100 + tr, 300, 200, 130, '#5b2a86', '#ffcf4d');
    caixa(W / 2 - 110 + tr, 255, 220, 60, '#7d46a0', '#ffcf4d');
    circulo(W / 2 + tr, 320, 18, '#ffcf4d'); coracao(W / 2 + tr, 320, 9, '#5b2a86');
    return;
  }
  ids.forEach((id, i) => desenharCarta(id, xDaCarta(i, ids.length), 165, Math.max(0, Math.min(1, (t - 0.7 - i * 0.2) / 0.3)), `nível ${carta(id)} de ${CARTAS[id].max}`, null));
  botao('CONTINUAR', W / 2 - 160, 540, 320, 56, proximaTela, t > 1);
}

function telaBar() {
  fundoDoPainel();
  const p = J.painel, pronto = painelPronto();
  // balcão, luminária e letreiro
  ret(0, 560, W, 160, '#24103a'); ret(0, 556, W, 8, '#b14dff');
  ctx.save(); ctx.shadowColor = '#ff5cf0'; ctx.shadowBlur = 22;
  txt('BAR DO JACKIE', W / 2 + 120, 62, 50, '#ff9bf5'); ctx.restore();
  arte(ART.busto, 150, 150, 400);
  caixa(270, 100, 730, 56, '#000c', '#a24bff');
  quebrar(p.frase, 290, 128, 700, 18, '#fff');
  txt(`🍺 ${J.gorjetas} gorjetas`, 1130, 128, 24, '#ffd86b');
  txt(`vida ${Math.ceil(J.vida)} / ${J.vidaMax}`, 1130, 160, 15, '#dcb8ff', 'center', 'normal');
  p.ids.forEach((id, i) => {
    const x = 310 + i * 240, preco = precoNoBar.carta(id), vendida = p.vendidas.includes(i);
    const da = pronto && !vendida && J.gorjetas >= preco && carta(id) < CARTAS[id].max;
    ctx.globalAlpha = vendida ? 0.35 : 1;
    desenharCarta(id, x, 180, viradaDe(i), vendida ? '' : subiu(id), da ? () => comprarNoBar('carta', i) : null, vendida ? 'VENDIDA' : `🍺 ${preco}`);
    ctx.globalAlpha = 1;
  });
  const cura = precoNoBar.cura(), dado = precoNoBar.rerrolar();
  botao(`Cura 40 · 🍺 ${cura}`, 1035, 215, 210, 56, () => comprarNoBar('cura'), pronto && J.gorjetas >= cura && J.vida < J.vidaMax);
  botao(`+1 sorteio · 🍺 ${dado}`, 1035, 285, 210, 56, () => comprarNoBar('rerrolar'), pronto && J.gorjetas >= dado);
  txt(`sorteios guardados: ${J.rerrolagens}`, 1140, 360, 14, '#9a88bb', 'center', 'normal');
  botao('VOLTAR PRA BRIGA', W / 2 - 180, 585, 360, 58, proximaTela, pronto);
  txt('As gorjetas só valem nesta partida.', W / 2, 670, 15, '#9a88bb', 'center', 'normal');
}

// ---------- cartas no HUD e no resumo ----------
function desenharBuild(x, y, porLinha, tam = 34) {
  Object.keys(J.cartas).filter(id => id !== 'cura').forEach((id, i) => {
    const c = CARTAS[id], bx = x + (i % porLinha) * (tam + 6), by = y + Math.floor(i / porLinha) * (tam + 6);
    caixa(bx, by, tam, tam, '#150d24cc', c.maldita ? '#ff3b4e' : JACKIE.dados.raridades[c.rar].cor);
    txt(c.icone, bx + tam / 2, by + tam / 2 + 1, tam * 0.55, '#fff');
    if (J.cartas[id] > 1) { circulo(bx + tam - 4, by + tam - 4, 8, '#2a0845'); txt(J.cartas[id], bx + tam - 4, by + tam - 3, 11, '#fff'); }
  });
}

function desenharHudCartas() {
  if (!J.infinito) return;
  txt(`Nv ${J.nivelRun}`, 24, 99, 15, '#9dffcf', 'left');
  ret(70, 94, 250, 9, '#333');
  ret(70, 94, 250 * Math.min(1, J.xpRun / xpParaNivel(J.nivelRun)), 9, '#9dffcf');
  txt(`🍺 ${J.gorjetas}`, 24, 124, 16, '#ffd86b', 'left');
  if (carta('blindado') && J.blindT <= 0) txt('💟 escudo pronto', 90, 124, 14, '#ffcf4d', 'left');
  desenharBuild(22, 142, 7);
}

// ---------- Árvore Paranormal ----------
let voltarDaArvore = 'menu';
function irArvore(origem) { voltarDaArvore = origem; tela = 'arvore'; }

function galho(x0, y0, x1, y1, aceso, larg) {
  for (const [cor, l] of aceso ? [['rgba(177,77,255,0.35)', larg + 12], ['#c58bff', larg]] : [['#2f2340', larg]]) {
    ctx.strokeStyle = cor; ctx.lineWidth = l; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0, y0 - 70, x1, y1 + 80, x1, y1); ctx.stroke();
  }
}

function telaArvore() {
  fundo();
  ret(0, 0, W, H, 'rgba(8,3,18,0.82)');
  txt('ÁRVORE PARANORMAL', W / 2, 45, 40, '#c58bff');
  txt(`✦ ${save.fragmentos} fragmentos`, W / 2, 86, 24, '#e9dcff');
  txt('Vale para sempre, só no modo infinito.', W / 2, 114, 15, '#9a88bb', 'center', 'normal');
  // tronco
  ctx.fillStyle = '#2f2340';
  ctx.beginPath(); ctx.moveTo(590, 622); ctx.quadraticCurveTo(620, 590, 618, 545); ctx.lineTo(662, 545); ctx.quadraticCurveTo(660, 590, 690, 622); ctx.fill();
  for (const [id, n] of Object.entries(ARVORE)) {
    const de = n.pede ? ARVORE[n.pede] : { x: W / 2, y: 552 };
    galho(de.x, de.y, n.x, n.y, temNo(id), n.pede ? 7 : 11);
  }
  let foco = null;
  for (const [id, n] of Object.entries(ARVORE)) {
    const tem = temNo(id), livre = noLiberado(id), da = !tem && livre && save.fragmentos >= n.preco, r = 33;
    const sobre = Math.hypot(mouse.x - n.x, mouse.y - n.y) < r + 4;
    if (sobre) foco = id;
    ctx.save();
    if (tem || da) { ctx.shadowColor = tem ? '#c58bff' : '#9dffcf'; ctx.shadowBlur = tem ? 24 : 10 + Math.sin(relogio / 200) * 6; }
    circulo(n.x, n.y, r + (sobre ? 4 : 0), tem ? '#5b2a86' : '#150d24');
    ctx.strokeStyle = tem ? '#e9dcff' : da ? '#9dffcf' : livre ? '#8a6bb0' : '#3a2f4d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = tem || livre ? 1 : 0.35;
    txt(n.icone, n.x, n.y + 2, 28, '#fff');
    ctx.beginPath(); ctx.roundRect(n.x - 72, n.y + 40, 144, 38, 8); ctx.fillStyle = 'rgba(11,5,24,0.88)'; ctx.fill();   // fundo do nome, por cima dos galhos
    txt(n.nome, n.x, n.y + 50, 14, tem ? '#e9dcff' : livre ? '#dcb8ff' : '#8a7aa5');
    txt(tem ? 'comprado' : `✦ ${n.preco}`, n.x, n.y + 68, 13, tem ? '#9a88bb' : da ? '#9dffcf' : '#8a7aa5');
    ctx.globalAlpha = 1;
    if (da) botoes.push({ x: n.x - r, y: n.y - r, w: r * 2, h: r * 2, acao: () => comprarNo(id) });
  }
  caixa(60, 630, 900, 66, '#000c', '#a24bff');
  if (foco) {
    const n = ARVORE[foco];
    txt(n.nome, 82, 650, 20, '#e58bff', 'left');
    txt(n.desc + (temNo(foco) ? '' : noLiberado(foco) ? ` · custa ✦ ${n.preco}` : ` · precisa de "${ARVORE[n.pede].nome}" antes`), 82, 677, 16, '#ddd', 'left', 'normal');
  } else txt('Passe o mouse em um nó para ver o que ele faz. Clique para comprar.', 82, 663, 17, '#bbb', 'left', 'normal');
  botao('VOLTAR', 985, 637, 235, 52, () => tela = voltarDaArvore);
}

Object.assign(TELAS, { cartas: telaCartas, bau: telaBau, bar: telaBar, arvore: telaArvore });
