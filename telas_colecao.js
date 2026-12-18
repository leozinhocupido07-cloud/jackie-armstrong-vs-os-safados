'use strict';

// Telas de baús, Álbum de Foras, conquistas e desafio do dia.
function cabecalho(titulo, cor) {
  fundo();
  ret(0, 0, W, H, 'rgba(8,3,18,0.8)');
  txt(titulo, W / 2, 46, 40, cor);
}

// ---------- baús ----------
let bau = null;   // { t0, res, fagulhas, estourou }
const BAU_ABRE = 1.3, BAU_FIM = 2.3;

function abrirNaTela(tipo) {
  const res = abrirBauSkin(tipo);
  if (!res) return;
  bau = { t0: relogio, res, fagulhas: [], estourou: false };
  som(90, 1.1, 'sawtooth', 0.06, 3);
}

function desenharBauGrande(x, y, aberto, cor, brilho) {
  ctx.save();
  if (brilho) { ctx.shadowColor = cor; ctx.shadowBlur = brilho; }
  if (aberto) { ctx.fillStyle = cor; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(x - 95, y - 20); ctx.lineTo(x - 200, y - 330); ctx.lineTo(x + 200, y - 330); ctx.lineTo(x + 95, y - 20); ctx.fill(); ctx.globalAlpha = 1; }
  caixa(x - 110, y - 20, 220, 130, '#4a2463', cor);
  ret(x - 80, y - 20, 14, 130, '#7d46a0'); ret(x + 66, y - 20, 14, 130, '#7d46a0');
  const ty = aberto ? y - 110 : y - 85;
  caixa(x - 120, ty, 240, 68, '#5b2a86', cor);
  ret(x - 80, ty, 14, 68, '#9a5cc4'); ret(x + 66, ty, 14, 68, '#9a5cc4');
  ctx.restore();
  if (!aberto) { circulo(x, y - 10, 24, cor); coracao(x, y - 10, 13, '#2a0845'); ctx.strokeStyle = '#2a0845'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x - 4, y - 10); ctx.lineTo(x + 4, y - 5); ctx.lineTo(x, y + 4); ctx.stroke(); }
}

function telaBaus() {
  cabecalho('BAÚS DE SKIN', '#f0a6ff');
  const escondido = bau && !(bau.t1 !== undefined && (relogio - bau.t1) / 1000 >= BAU_FIM - BAU_ABRE) ? bau.res.volta : 0;   // não entrega a repetida antes da hora
  txt(`💔 ${save.coracoes - escondido} Corações Partidos`, W / 2, 92, 24, '#ff9bc8');
  const R = JACKIE.dados.raridades;
  if (bau) {
    const { res } = bau, cor = R[res.rar].cor, t = bau.pulou ? 99 : (relogio - bau.t0) / 1000, cx = W / 2, cy = 400;
    if (t < BAU_ABRE) {   // treme cada vez mais; a cor da raridade aparece no meio
      const k = t / BAU_ABRE, tr = Math.sin(t * 70) * 14 * k * k, revela = t > 0.6;
      desenharBauGrande(cx + tr, cy + Math.abs(Math.sin(t * 35)) * -10 * k, false, revela ? cor : '#b14dff', 10 + k * 50);
      botoes.push({ x: 0, y: 0, w: W, h: H, acao: () => { bau.pulou = true; } });
      return;
    }
    if (!bau.estourou) {
      bau.estourou = true;
      bau.t1 = relogio;
      somRaridade(res.rar);
      if (res.rar === 'comum') sequencia([523, 659], 0.08, 'triangle', 0.08);
      const n = { comum: 30, raro: 50, epico: 80, lendario: 130 }[res.rar];
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 520; bau.fagulhas.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: 3 + Math.random() * 5, cor: i % 3 ? cor : '#fff' }); }
    }
    const q = (relogio - bau.t1) / 1000, abre = Math.min(1, q / (BAU_FIM - BAU_ABRE));
    desenharBauGrande(cx, 520, true, cor, 30);
    for (const f of bau.fagulhas) if (q < 1.6) { ctx.globalAlpha = 1 - q / 1.6; circulo(cx + f.vx * q, 440 + f.vy * q + 320 * q * q, f.r, f.cor); }
    ctx.globalAlpha = 1;
    // a carta da skin sobe girando
    const y = 330 - abre * 190, giro = Math.cos((1 - abre) * Math.PI * 6);
    ctx.save();
    ctx.translate(cx, y + 130); ctx.scale(Math.max(0.04, Math.abs(giro)) * (0.4 + 0.6 * abre), 0.4 + 0.6 * abre); ctx.translate(-cx, -(y + 130));
    desenharRaridade(cx - 130, y, 260, 260, res.rar, relogio / 1000);
    txt(R[res.rar].nome.toUpperCase(), cx, y + 26, 16, cor);
    desenharSkin(res.id, cx, y + 115, 62);
    txt(SKINS[res.id].nome, cx, y + 202, 21, '#fff');
    txt(TIPOS_SKIN[SKINS[res.id].tipo], cx, y + 230, 15, '#dcb8ff', 'center', 'normal');
    ctx.restore();
    if (abre >= 1) {
      caixa(cx - 175, 408, 350, 44, '#0c0616f0', cor);
      txt(res.repetida ? `Repetida! Voltaram ${res.volta} 💔` : 'SKIN NOVA!', cx, 430, 24, res.repetida ? '#ff9bc8' : '#9dffcf');
      if (!res.repetida && !SKINS[res.id].so && SKINS[res.id].tipo !== 'arma') botao('EQUIPAR', cx + 170, 250, 190, 50, () => { equipar(res.id, SKINS[res.id].tipo); bau = null; });
      if (SKINS[res.id].tipo === 'arma' && !res.repetida) txt('Equipe no Álbum de Foras', cx + 270, 275, 15, '#dcb8ff', 'center', 'normal');
    } else botoes.push({ x: 0, y: 0, w: W, h: H, acao: () => { bau.t1 = -1e9; } });
    if (abre < 1) return;
  } else desenharBauGrande(W / 2, 330, false, '#b14dff', 16 + Math.sin(relogio / 300) * 8);
  // botões, chances e garantia
  botao(`ABRIR · 💔 ${BAUS.preco}`, 250, 640, 250, 54, () => abrirNaTela('coracoes'), save.coracoes >= BAUS.preco);
  botao(`GRÁTIS (${save.baus})`, 515, 640, 190, 54, () => abrirNaTela('gratis'), save.baus > 0);
  botao(`LENDÁRIO (${save.bausLendarios})`, 720, 640, 220, 54, () => abrirNaTela('lendario'), save.bausLendarios > 0, '#ffcf4d');
  botao('VOLTAR', 955, 640, 160, 54, () => { bau = null; tela = 'menu'; });
  caixa(40, 130, 260, 190, '#000c', '#a24bff');
  txt('CHANCES', 170, 152, 15, '#dcb8ff');
  JACKIE.dados.ordemRaridade.forEach((id, i) => { txt(R[id].nome, 62, 182 + i * 26, 17, R[id].cor, 'left'); txt(R[id].peso + '%', 278, 182 + i * 26, 17, '#fff', 'right'); });
  txt('repetida devolve corações', 170, 298, 13, '#9a88bb', 'center', 'normal');
  caixa(40, 335, 260, 92, '#000c', '#ffcf4d');
  const falta = BAUS.garantia - save.semLendario;
  txt(falta > 0 ? 'LENDÁRIO GARANTIDO EM' : 'O PRÓXIMO É LENDÁRIO!', 170, 358, 14, '#ffcf4d');
  if (falta > 0) txt(`${falta + 1} baús`, 170, 383, 22, '#fff');
  ret(60, 405, 220, 8, '#333'); ret(60, 405, 220 * Math.min(1, save.semLendario / BAUS.garantia), 8, '#ffcf4d');
}

// ---------- Álbum de Foras ----------
const TIPOS_SKIN = { arma: 'Skin de arma', tiro: 'Efeito de tiro', fora: 'Efeito de fora', mira: 'Mira' };
let abaAlbum = 'arma', armaAlbum = 'm16', focoAlbum = '';

// mostra a arma de verdade, reduzida, com a skin em foco
function previaArma(x, y, w, h, arma, idArma, idTiro, flash) {
  const J0 = J, p0 = PREVIA.ativa;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  ret(x, y, w, h, '#0c0616');
  const k = w / 560;
  ctx.translate(x + w / 2 - 645 * k, y + h - 705 * k); ctx.scale(k, k);
  J = { arma, zoom: 0, ladoTiro: 1, municao: 1, recarregando: 0, espera: 0, infinito: false, cartas: {} };
  PREVIA.ativa = { arma: idArma, tiro: idTiro };
  try { desenharArma({ x: 660, y: 340 }, flash, 0); } finally { J = J0; PREVIA.ativa = p0; ctx.restore(); }
}

function telaAlbum() {
  cabecalho('ÁLBUM DE FORAS', '#c58bff');
  const todas = Object.keys(SKINS);
  txt(`${todas.filter(temSkin).length} de ${todas.length} skins`, W / 2, 84, 18, '#dcb8ff', 'center', 'normal');
  Object.entries(TIPOS_SKIN).forEach(([id, nome], i) => {
    const l = todas.filter(s => SKINS[s].tipo === id);
    botao((abaAlbum === id ? '▶ ' : '') + `${nome} ${l.filter(temSkin).length}/${l.length}`, 40 + i * 303, 108, 290, 44, () => { abaAlbum = id; focoAlbum = ''; });
  });
  const equipada = abaAlbum === 'arma' ? save.equip.arma[armaAlbum] || '' : save.equip[abaAlbum];
  const lista = ['', ...todas.filter(s => SKINS[s].tipo === abaAlbum)];
  let foco = null;
  lista.forEach((id, i) => {
    const x = 40 + (i % 5) * 152, y = 170 + Math.floor(i / 5) * 150, s = SKINS[id], tem = !id || temSkin(id);
    const cor = s ? JACKIE.dados.raridades[s.rar].cor : '#888888', naoServe = s && s.so && s.so !== armaAlbum;
    const sobre = mouse.x > x && mouse.x < x + 142 && mouse.y > y && mouse.y < y + 140;
    if (sobre) foco = id;
    caixa(x, y, 142, 140, sobre ? '#2a1545' : '#120a20ee', tem ? cor : tom2hex(cor, 0.55));
    if (id) desenharSkin(id, x + 71, y + 52, 38, !tem); else txt('padrão', x + 71, y + 52, 18, '#aaa', 'center', 'normal');
    quebrarCentro(id ? (tem ? s.nome : '???') : 'Visual de fábrica', x + 71, y + 98, 130, 13, tem ? '#fff' : '#8a7aa5');
    if (s) txt(JACKIE.dados.raridades[s.rar].nome, x + 71, y + 130, 11, cor);
    if (id === equipada) { ctx.strokeStyle = '#9dffcf'; ctx.lineWidth = 4; ctx.strokeRect(x - 1, y - 1, 144, 142); txt('✔', x + 126, y + 16, 18, '#9dffcf'); }
    if (tem && !naoServe) botoes.push({ x, y, w: 142, h: 140, acao: () => { equipar(id, abaAlbum, armaAlbum); som(700, 0.1, 'triangle', 0.07, 1.4); } });
  });
  // painel da direita: prévia do que está sob o mouse (ou do que está equipado)
  const id = foco !== null ? foco : equipada, s = SKINS[id], tem = !id || temSkin(id);
  caixa(815, 170, 425, 440, '#000c', '#a24bff');
  if (abaAlbum === 'arma') {
    Object.keys(ARMAS).forEach((a, i) => {
      const bx = 828 + i * 67;
      botao('', bx, 182, 62, 46, () => armaAlbum = a, true, a === armaAlbum ? '#fff' : '#5b2a86');
      desenharIconeArma(a, bx + 31, 205, 14, a === armaAlbum ? ARMAS[a].cor : '#8a7aa5');
    });
    txt(ARMAS[armaAlbum].curto, 1027, 244, 14, ARMAS[armaAlbum].cor);
  }
  if (!tem) { ret(830, 258, 395, 222, '#0c0616'); desenharSkin(id, 1027, 365, 70, true); }
  else if (abaAlbum === 'arma') previaArma(830, 258, 395, 222, armaAlbum, s && s.so && s.so !== armaAlbum ? '' : id, save.equip.tiro, 0);
  else if (abaAlbum === 'tiro') previaArma(830, 258, 395, 222, save.arma, save.equip.arma[save.arma] || '', id, relogio % 700 < 350 ? 0.05 : 0);
  else {
    ret(830, 258, 395, 222, '#0c0616');
    if (abaAlbum === 'mira') { ctx.strokeStyle = s ? s.cor : '#c58bff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1027, 369, 62, 0, 7); ctx.stroke(); if (id) desenharFormaMira(id, 1027, 369, 2.4); else { ctx.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(1027 + dx * 50, 369 + dy * 50); ctx.lineTo(1027 + dx * 80, 369 + dy * 80); } ctx.stroke(); } }
    else if (s) for (let i = 0; i < 14; i++) { const q = (relogio / 900 + i / 14) % 1, a = i * 2.4; ctx.globalAlpha = 1 - q; txt(s.glifos[i % 3], 1027 + Math.cos(a) * q * 170, 380 + Math.sin(a) * q * 100 - Math.sin(q * 3.14) * 40, 26, '#fff'); ctx.globalAlpha = 1; }
    else for (let i = 0; i < 14; i++) { const q = (relogio / 900 + i / 14) % 1, a = i * 2.4; ctx.globalAlpha = 1 - q; ret(1027 + Math.cos(a) * q * 170, 380 + Math.sin(a) * q * 100, 9, 9, ['#a24bff', '#f0a6ff', '#7b4dff'][i % 3]); ctx.globalAlpha = 1; }
  }
  txt(id ? (tem ? s.nome : '???') : 'Visual de fábrica', 1027, 508, 22, s ? JACKIE.dados.raridades[s.rar].cor : '#ddd');
  const aviso = !id ? '' : s.so && s.so !== armaAlbum && tem ? `Só serve na ${ARMAS[s.so].curto}` : tem ? (id === equipada ? 'equipada' : 'clique para equipar') : s.ganha ? 'Como ganhar: ' + s.ganha.texto : 'Sai nos baús';
  quebrarCentro(aviso, 1027, 540, 390, 16, tem ? '#9dffcf' : '#dcb8ff', 'normal');
  if (id && !tem && s.ganha) {
    const v = Math.min(s.ganha.meta, TOTAIS[s.ganha.de]());
    ret(860, 572, 334, 10, '#333'); ret(860, 572, 334 * v / s.ganha.meta, 10, '#ffcf4d'); txt(`${v} / ${s.ganha.meta}`, 1027, 594, 13, '#ddd');
  }
  botao('ABRIR BAÚS', 815, 640, 205, 50, () => { tela = 'baus'; });
  botao('VOLTAR', 1035, 640, 205, 50, () => tela = 'menu');
}

// ---------- conquistas ----------
function telaConquistas() {
  cabecalho('CONQUISTAS', '#ffcf4d');
  const total = CONQUISTAS.length * 3, feitas = Object.keys(save.conq).length;
  txt(`${feitas} de ${total} · cada medalha paga Corações Partidos 💔`, W / 2, 86, 17, '#dcb8ff', 'center', 'normal');
  CONQUISTAS.forEach((c, i) => {
    const x = 40 + (i % 2) * 605, y = 112 + Math.floor(i / 2) * 85, v = TOTAIS[c.de]();
    const prox = c.metas.findIndex((m, k) => !save.conq[conqId(c, k)]), fim = prox < 0, alvo = fim ? c.metas[2] : c.metas[prox];
    caixa(x, y, 595, 77, '#120a20ee', fim ? '#ffcf4d' : '#5b2a86');
    txt(c.icone, x + 36, y + 40, 34, '#fff');
    txt(c.nomes[fim ? 2 : prox], x + 72, y + 20, 19, fim ? '#ffcf4d' : '#fff', 'left');
    txt(`${Math.min(v, alvo)} / ${alvo} ${c.desc}`, x + 72, y + 42, 14, '#bbb', 'left', 'normal');
    ret(x + 72, y + 57, 340, 9, '#333'); ret(x + 72, y + 57, 340 * Math.min(1, v / alvo), 9, fim ? '#ffcf4d' : '#b14dff');
    MEDALHAS.forEach((m, k) => {
      const tem = save.conq[conqId(c, k)], mx = x + 455 + k * 50;
      circulo(mx, y + 32, 18, tem ? m.cor : '#2c2140'); circulo(mx, y + 32, 13, tem ? tom2hex(m.cor, 0.75) : '#1c1330');
      txt(tem ? '✔' : String(k + 1), mx, y + 33, 15, tem ? '#fff' : '#5b4a78');
      txt(`💔${m.premio}`, mx, y + 63, 11, tem ? '#8a7aa5' : '#ff9bc8');
    });
  });
  botao('VOLTAR', W / 2 - 110, 640, 220, 50, () => tela = 'menu');
}

// ---------- desafio do dia ----------
function telaDesafio() {
  const d = desafioDoDia(), r = REGRAS[d.regra], vale = desafioValendo(), s = save.diario, [, m, dia] = d.data.split('-');
  cabecalho(`DESAFIO DO DIA · ${dia}/${m}`, '#9dffcf');
  txt('A mesma partida para todo mundo. Ninguém leva melhorias: aqui é só a sua mão.', W / 2, 90, 18, '#dcb8ff', 'center', 'normal');
  caixa(140, 130, 1000, 130, '#000c', '#9dffcf');
  txt(r.icone, 215, 196, 60, '#fff');
  txt('REGRA DO DIA', 290, 158, 14, '#9dffcf', 'left'); txt(r.nome, 290, 190, 30, '#fff', 'left'); txt(r.desc, 290, 226, 19, '#ddd', 'left', 'normal');
  caixa(140, 278, 490, 120, '#000c', ARMAS[d.arma].cor);
  desenharIconeArma(d.arma, 220, 338, 44, ARMAS[d.arma].cor);
  txt('ARMA', 300, 308, 14, '#dcb8ff', 'left'); txt(ARMAS[d.arma].curto, 300, 344, 28, '#fff', 'left');
  caixa(650, 278, 490, 120, '#000c', HQ[d.q].cor);
  desenharIcone(d.q, 725, 338, 32, HQ[d.q].cor);
  txt('HABILIDADE (Q)', 790, 308, 14, '#dcb8ff', 'left'); txt(HQ[d.q].nome, 790, 344, 24, '#fff', 'left');
  caixa(140, 416, 1000, 110, '#000c', '#a24bff');
  if (vale) {
    const seguida = s.fim && s.data === vespera(d.data) ? s.serie + 1 : 1, G = BAUS.ganhos;
    txt(`Primeira tentativa do dia: vale 💔 ${G.desafio + Math.min(G.desafioMax, G.desafioDia * (seguida - 1))}`, W / 2, 452, 23, '#ff9bc8');
    txt(`Ela conta assim que começar. Dia ${seguida} seguido · 7 dias seguidos dão uma mira exclusiva.`, W / 2, 490, 16, '#ddd', 'center', 'normal');
  } else if (s.data === d.data && s.fim) {
    txt(`Seu resultado de hoje: onda ${s.onda} · combo ${s.combo} · ${s.pts} pts`, W / 2, 452, 23, '#fff');
    txt(`${s.serie} dia(s) seguido(s). Jogar de novo é treino, sem recompensa. Amanhã tem outro!`, W / 2, 490, 16, '#ddd', 'center', 'normal');
  } else {
    txt('A tentativa de hoje já foi usada.', W / 2, 452, 23, '#fff');
    txt('Jogar de novo é treino, sem recompensa. Amanhã tem outro!', W / 2, 490, 16, '#ddd', 'center', 'normal');
  }
  botao(vale ? 'JOGAR VALENDO' : 'JOGAR TREINO', 140, 556, 400, 66, iniciarDesafio, true, '#3fa57a');
  botao(rotuloCopiar(), 560, 556, 340, 66, () => copiar(textoResultado(s)), s.data === d.data && s.fim);
  botao('VOLTAR', 920, 556, 220, 66, () => tela = 'menu');
}

Object.assign(TELAS, { baus: telaBaus, album: telaAlbum, conquistas: telaConquistas, desafio: telaDesafio });
