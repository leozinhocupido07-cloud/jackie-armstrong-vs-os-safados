'use strict';

// Desenho da partida: cenário, inimigos, efeitos, arma e a interface por cima.
function desenharPartida() {
  ctx.save();
  if (J.tremor > 0) ctx.translate((Math.random() - 0.5) * J.tremor * 30, (Math.random() - 0.5) * J.tremor * 30);
  if (J.zoom > 0.01) {   // luneta: amplia em volta do ponto da mira, então o que está sob a mira não muda
    const m = alvoMira(), k = 1 + J.s.zoom * J.zoom;
    ctx.translate(m.x, m.y); ctx.scale(k, k); ctx.translate(-m.x, -m.y);
  }
  fundo(temaDaFase(forca()));
  [...J.inimigos].sort((a, b) => b.z - a.z).forEach(desenharInimigo);
  desenharEfeitosHab();
  desenharBuques();
  for (const f of J.efeitos) {
    if (f.tipo === 'texto') txt(f.t, f.x, f.y, f.tam, f.cor);
    else if (f.tipo === 'dano') desenharDano(f);
    else if (f.tipo === 'partido') {
      coracao(f.x, f.y, 18, '#b14dff');
      ctx.strokeStyle = '#1c1626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(f.x, f.y - 9); ctx.lineTo(f.x - 6, f.y); ctx.lineTo(f.x + 5, f.y + 6); ctx.lineTo(f.x, f.y + 18); ctx.stroke();
    } else if (f.tipo === 'faisca') circulo(f.x + (Math.random() - 0.5) * 10, f.y + (Math.random() - 0.5) * 10, 5, `rgb(${rgbDoTiro('255,233,168')})`);
    else if (f.tipo === 'glifo') { ctx.globalAlpha = Math.min(1, f.vida * 3); txt(f.t, f.x, f.y, f.tam, '#fff'); ctx.globalAlpha = 1; }
    else if (f.tipo === 'estilhaco') ret(f.x - 4, f.y - 4, 8, 8, f.cor);
    else if (f.tipo === 'explosao') circulo(f.x, f.y, (f.r || 90) * (1 - f.vida / 0.25) + 20, f.cor || 'rgba(192,75,255,0.45)');
    else if (f.tipo === 'rastro') {
      ctx.strokeStyle = `rgba(${rgbDoTiro('220,180,255')},${f.vida / f.total * 0.8})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(f.x, f.y); ctx.stroke();
    }
    else if (f.tipo === 'raio') {
      ctx.strokeStyle = f.cor || '#c58bff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(f.x, f.y);
      for (let i = 1; i < 6; i++) ctx.lineTo(f.x + (f.x2 - f.x) * i / 6 + (Math.random() - 0.5) * 30, f.y + (f.y2 - f.y) * i / 6 + (Math.random() - 0.5) * 30);
      ctx.lineTo(f.x2, f.y2); ctx.stroke();
    }
  }
  ctx.restore();
  desenharCartasAtivas();
  desenharMoedas();
  if (J.lentidao > 0) {   // Bullet Time: tela roxa com vinheta
    ret(0, 0, W, H, 'rgba(110,60,220,0.22)');
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, 'rgba(60,10,140,0)'); v.addColorStop(1, 'rgba(60,10,140,0.6)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  desenharArma(alvoMira(), J.flash, J.recarregando ? Math.sin(Math.PI * (1 - J.recarregando / J.s.recarga)) : 0);
  if (J.clarao > 0) ret(0, 0, W, H, `rgba(255,255,255,${Math.min(0.96, J.clarao)})`);
  if (J.dor > 0) ret(0, 0, W, H, `rgba(177,77,255,${J.dor})`);

  caixa(20, 20, 300, 62, '#000a', '#b14dff');
  txt('BARRA DE SOLTEIRO', 34, 38, 16, '#dcb8ff', 'left');
  ret(34, 52, 272, 16, '#333');
  ret(34, 52, 272 * Math.max(0, J.vida) / J.vidaMax, 16, '#b14dff');
  caixa(W - 320, 20, 300, 62, '#000a', '#a24bff');
  txt(J.infinito ? (J.desafio ? (J.desafio.valendo ? 'DESAFIO DO DIA' : 'DESAFIO (treino)') : 'MODO INFINITO') + ' · onda ' + J.onda : `FASE ${J.fase}/${TOTAL_FASES} · ${NOMES_FASE[J.fase - 1]}`, W - 170, 38, 18);
  txt(J.infinito ? `✦ ${Math.round(J.exibF)}   $ ${Math.round(J.exibD)}` : `$ ${Math.round(J.exibD)}`, W - 170, 62, J.bump > 0 ? 22 : 18, J.infinito ? '#c58bff' : '#e3c9ff');
  caixa(W - 220, H - 80, 200, 60, '#000a', '#888');
  txt(J.recarregando ? 'RECARREGANDO' : `${J.municao} / ${J.s.pente}`, W - 120, H - 50, J.recarregando ? 20 : 28);
  txt(ARMAS[J.arma].curto, W - 120, H - 94, 15, ARMAS[J.arma].cor);
  txt((J.s.zoom ? 'direito: zoom · ' : '') + 'clique: atirar · Espaço: Bullet Time · Q: habilidade · R: recarregar · M: som · Esc: pausar', 20, H - 22, 15, '#aaa', 'left', 'normal');
  desenharHudCartas();
  if (J.desafio) { icone(REGRAS[J.desafio.regra].icone, W - 310, 98, 24); txt(REGRAS[J.desafio.regra].desc, W - 292, 98, 14, '#9dffcf', 'left'); }
  desenharSlotQ();
  desenharLigacao();
  if (J.aviso > 0) {
    txt(J.infinito ? 'ONDA ' + J.onda : NOMES_FASE[J.fase - 1].toUpperCase(), W / 2, 150, 54, `rgba(255,255,255,${Math.min(1, J.aviso)})`);
  }
  const pronta = J.energia >= 100, ativa = J.lentidao > 0;
  caixa(W / 2 - 180, 20, 360, 62, '#000a', pronta ? '#fff' : '#c58bff');
  txt(ativa ? 'BULLET TIME!' : pronta ? 'APERTE ESPAÇO!' : 'BULLET TIME', W / 2, 38, 16, pronta && Math.sin(relogio / 100) > 0 ? '#fff' : '#dcb8ff');
  ret(W / 2 - 165, 52, 330, 16, '#333');
  ret(W / 2 - 165, 52, 330 * (ativa ? J.lentidao / J.btTotal : J.energia / 100), 16, ativa ? '#a24bff' : '#c58bff');
  if (J.anuncioTempo > 0) {
    caixa(W / 2 - 330, 96, 660, 78, '#000d', '#e58bff');
    txt('CHEFE: ' + J.anuncio.nome, W / 2, 120, 28, '#e58bff');
    txt(J.anuncio.dica, W / 2, 153, 17, '#fff', 'center', 'normal');
  }
  if (J.piadaTempo > 0) {
    caixa(20, H - 190, 440, 140, '#000d', '#a24bff');
    arte(ART.busto, 80, H - 175, 110);
    txt('JACKIE', 145, H - 168, 18, '#dcb8ff', 'left');
    quebrar(J.piada, 145, H - 140, 295, 18, '#fff');
  }
  if (J.combo >= 3) {
    const pulo = 1 + Math.max(0, J.comboTempo - 2.4) * 1.5;
    txt(`${J.combo} COMBO`, W - 150, 150, 34 * pulo, '#f0a6ff');
    if (J.infinito) txt(`✦ x${multiplicador()}`, W - 150, 188, 24, '#dcb8ff');
    ret(W - 230, 210, 160 * Math.max(0, J.comboTempo / 2.6), 7, '#d63dff');
  } else if (J.comboPerdidoT > 0) {
    txt('COMBO PERDIDO', W - 150, 150, 22, `rgba(190,170,220,${Math.min(1, J.comboPerdidoT)})`);
  }
  if (J.pontos > 0) txt(`${J.pontos} pts`, W - 150, J.combo >= 3 ? 236 : 126, 18, '#b9a2dd');
  [[J.furia, 'FÚRIA'], [J.triplo, 'DANO x3'], [J.oculos, 'ÓCULOS']].filter(x => x[0] > 0)
    .forEach(([t, nome], i) => txt(`${nome} ${Math.ceil(t)}s`, W - 150, 272 + i * 32, 24, '#ff8cf5'));
  if (J.gritoTempo > 0) {
    ctx.lineWidth = 8; ctx.strokeStyle = '#2a0845';
    const tam = 52 + Math.max(0, J.gritoTempo - 1) * 90;
    ctx.font = `bold ${tam}px "Trebuchet MS", sans-serif`; ctx.textAlign = 'center';
    ctx.strokeText(J.grito, W / 2, 225);
    txt(J.grito, W / 2, 225, tam, '#f0a6ff');
  }
  // mira
  if (J.zoom > 0.6) { desenharMarcador(); return; }   // a luneta já tem a própria mira
  const idMira = save.equip.mira, m = alvoMira();
  ctx.strokeStyle = idMira ? SKINS[idMira].cor : '#c58bff'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(m.x, m.y, J.disp + J.s.calibre * 0.4, 0, Math.PI * 2);
  if (!idMira) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(m.x + dx * 4, m.y + dy * 4);
    ctx.lineTo(m.x + dx * 14, m.y + dy * 14);
  }
  ctx.stroke();
  if (idMira) desenharFormaMira(idMira, m.x, m.y);
  if (J.s.raio) {   // área que o buquê vai pegar
    ctx.strokeStyle = 'rgba(255,140,245,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(m.x, m.y, J.s.raio, 0, Math.PI * 2); ctx.stroke();
  }
  desenharMarcador();
}
