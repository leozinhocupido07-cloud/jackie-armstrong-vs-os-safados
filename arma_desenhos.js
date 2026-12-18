'use strict';

// Desenho em primeira pessoa da escopeta, sniper, uzis, lança-buquê e besta (a M16 está em arma.js).
// Como na M16: t = 0 na parte perto do jogador, t = 1 na ponta. "lat" desloca para o lado, "alt" para cima.
// As cores vêm de PAL (skins.js), que muda conforme a skin equipada.

function kitArma(base, ponta) {
  const eixo = (t, alt = 0, lat = 0) => ({
    x: base.x + (ponta.x - base.x) * t + lat * (1 - t * 0.5),
    y: base.y + (ponta.y - base.y) * t - alt * (1 - t * 0.6),
  });
  const risco = (x0, y0, x1, y1, cor, larg) => {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.stroke();
  };
  const peca = (t0, w0, t1, w1, cores, alt = 0, lat = 0) => {
    const a = eixo(t0, alt, lat), b = eixo(t1, alt, lat), g = ctx.createLinearGradient(a.x - w0, 0, a.x + w0, 0);
    cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c));
    ctx.beginPath(); ctx.moveTo(a.x - w0, a.y); ctx.lineTo(b.x - w1, b.y); ctx.lineTo(b.x + w1, b.y); ctx.lineTo(a.x + w0, a.y); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#0a0a0f'; ctx.lineWidth = 2.5; ctx.stroke();
  };
  // luva preta com a manga do sobretudo; w = meia largura da arma naquele ponto
  const mao = (t, lado, braco, w, desce = 0) => {
    const p = eixo(t), cx = p.x + lado * (w + 14), cy = p.y + 18 + desce;
    risco(cx + lado * braco, cy + 230, cx + lado * 18, cy + 34, '#1c1a23', 92);
    risco(cx + lado * (braco * 0.5 + 6), cy + 142, cx + lado * (braco * 0.3 + 12), cy + 96, '#4a1f66', 12);
    risco(cx + lado * 22, cy + 38, cx, cy + 8, '#26252e', 64);
    for (let i = 0; i < 4; i++) {
      const y = cy - 30 + i * 22;
      risco(cx + lado * 4, y + 12, cx - lado * 40, y, '#0c0c11', 23);
      risco(cx + lado * 4, y + 12, cx - lado * 40, y, '#33323d', 18);
      risco(cx - lado * 10, y + 7, cx - lado * 18, y + 5, '#575666', 5);
    }
  };
  return { eixo, risco, peca, mao };
}

// clarão do tiro: brilho redondo com uma estrela no meio
// fixo = não troca a cor pela skin de tiro (usado nas miniaturas)
function clarao(p, r, brilho, miolo, pontas = 12, fixo = false) {
  const cor = fixo ? null : rgbDoTiro(null);
  if (cor) { brilho = cor; miolo = '#fff'; }
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
  g.addColorStop(0, `rgba(${brilho},0.95)`); g.addColorStop(1, `rgba(${brilho},0)`);
  ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
  ctx.fillStyle = miolo; ctx.beginPath();
  for (let i = 0; i < pontas; i++) {
    const raio = r * (i % 2 ? 0.1 : 0.25 + (fixo ? 0.2 : Math.random() * 0.3)), a = i * Math.PI * 2 / pontas;
    ctx.lineTo(p.x + Math.cos(a) * raio, p.y + Math.sin(a) * raio * 0.8);
  }
  ctx.fill();
}

// posição comum: a arma acompanha a mira e desce enquanto recarrega
function poseArma(mira, coice, recarga, pontaY = 450) {
  const desvio = mira.x - 640;
  return kitArma({ x: 650 + desvio * 0.12, y: 800 + coice + recarga * 120 },
    { x: 640 + desvio * 0.72, y: pontaY + (mira.y - 360) * 0.32 + coice + recarga * 160 });
}

function desenharEscopeta(mira, flash, recarga) {
  const k = poseArma(mira, flash > 0 ? 34 : 0, recarga, 455), { eixo, risco, peca, mao } = k;
  for (const l of [-1, 1]) peca(0.4, 25, 1, 17, PAL.metal, 0, l * 25);            // dois canos
  for (const l of [-1, 1]) {
    const b = eixo(1, 0, l * 25);
    ctx.beginPath(); ctx.ellipse(b.x, b.y, 16, 8, 0, 0, 7); ctx.fillStyle = '#050507'; ctx.fill();
    ctx.strokeStyle = '#8a8f9f'; ctx.lineWidth = 3; ctx.stroke();
  }
  peca(0.4, 7, 0.97, 4, PAL.preto, 6);                                              // fita entre os canos
  const m = eixo(0.96, 12); circulo(m.x, m.y, 6, '#f0a6ff');                         // massa de mira
  peca(0.46, 66, 0.74, 50, PAL.madeira);                                            // telha de madeira
  for (let i = 0; i < 6; i++) { const p = eixo(0.5 + i * 0.04), w = 56 - i * 3; risco(p.x - w, p.y, p.x + w, p.y, '#1f0f2b', 4); }
  peca(0.14, 88, 0.46, 64, PAL.metal);                                              // báscula
  peca(0.3, 30, 0.42, 26, PAL.preto, 8);
  for (let i = 0; i < 4; i++) {                                                      // cartuchos na lateral
    const p = eixo(0.18 + i * 0.065, 0, 74);
    risco(p.x - 8, p.y, p.x + 20, p.y - 3, PAL.detalhe, 17); risco(p.x + 20, p.y - 3, p.x + 26, p.y - 4, '#ffd86b', 17);
  }
  const c = eixo(0.24); coracao(c.x, c.y, 17, PAL.detalhe);                            // coração rachado gravado
  risco(c.x, c.y - 10, c.x - 6, c.y, '#15161b', 3); risco(c.x - 6, c.y, c.x + 3, c.y + 12, '#15161b', 3);
  mao(0.6, -1, 190, 56, recarga * 90);
  mao(0.1, 1, 120, 84);
  if (flash > 0) clarao(eixo(1.05), 190, '255,150,60', '#fff0c4', 18);
}

function desenharSniper(mira, flash, recarga) {
  const k = poseArma(mira, flash > 0 ? 40 : 0, recarga, 400), { eixo, risco, peca, mao } = k;
  peca(0.6, 15, 0.95, 9, PAL.metal);                                                // cano longo
  peca(0.92, 17, 1, 15, PAL.preto);                                                 // freio de boca
  for (const t of [0.945, 0.97]) { const p = eixo(t); risco(p.x - 11, p.y, p.x + 11, p.y, '#050507', 4); }
  for (const l of [-1, 1]) { const p = eixo(0.72); risco(p.x + l * 12, p.y, p.x + l * 62, p.y + 62, '#2b2d35', 9); }   // bipé
  peca(0.1, 84, 0.66, 30, PAL.madeira);                                             // coronha e telha
  peca(0.2, 40, 0.58, 24, PAL.metal, 6);
  const f = eixo(0.28, 0, 70);                                                       // ferrolho
  risco(f.x - 24, f.y, f.x + 34, f.y + 12, '#8a8f9f', 11); circulo(f.x + 40, f.y + 15, 13, '#b6bac8');
  mao(0.5, -1, 190, 38, recarga * 60);
  // luneta: tubo, anéis e a lente de trás virada para o jogador
  peca(0.3, 36, 0.62, 27, PAL.preto, 70);
  peca(0.56, 36, 0.66, 34, PAL.preto, 70);
  for (const t of [0.36, 0.52]) { const p = eixo(t, 60); risco(p.x - 32, p.y, p.x + 32, p.y, '#4b4e5a', 9); }
  const l = eixo(0.27, 72);
  circulo(l.x, l.y, 46, '#0b0c11');
  const g = ctx.createRadialGradient(l.x - 12, l.y - 14, 3, l.x, l.y, 38);
  g.addColorStop(0, '#f3e4ff'); g.addColorStop(0.35, '#a24bff'); g.addColorStop(1, '#2a0845');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, 36, 0, 7); ctx.fill();
  risco(l.x - 34, l.y, l.x + 34, l.y, '#12061f', 2); risco(l.x, l.y - 34, l.x, l.y + 34, '#12061f', 2);
  mao(0.1, 1, 120, 78);
  if (flash > 0) clarao(eixo(1.03), 150, '170,200,255', '#ffffff', 8);
}

// moldura da luneta quando o zoom está ligado
function desenharLuneta(mira, forca) {
  const r = 250;
  ctx.save();
  ctx.globalAlpha = forca;
  ctx.fillStyle = 'rgba(5,2,10,0.96)';
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(mira.x, mira.y, r, 0, Math.PI * 2, true); ctx.fill();
  ctx.strokeStyle = '#4a1f66'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(mira.x, mira.y, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,166,255,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(mira.x - r, mira.y); ctx.lineTo(mira.x - 12, mira.y); ctx.moveTo(mira.x + 12, mira.y); ctx.lineTo(mira.x + r, mira.y);
  ctx.moveTo(mira.x, mira.y - r); ctx.lineTo(mira.x, mira.y - 12); ctx.moveTo(mira.x, mira.y + 12); ctx.lineTo(mira.x, mira.y + r);
  for (let i = 1; i < 5; i++) {
    ctx.moveTo(mira.x - 8, mira.y + i * 45); ctx.lineTo(mira.x + 8, mira.y + i * 45);
    for (const s of [-1, 1]) { ctx.moveTo(mira.x + s * i * 45, mira.y - 8); ctx.lineTo(mira.x + s * i * 45, mira.y + 8); }
  }
  ctx.stroke();
  circulo(mira.x, mira.y, 2.5, '#ff5cf0');
  ctx.restore();
}

function desenharUzis(mira, flash, recarga) {
  const desvio = mira.x - 640;
  for (const l of [-1, 1]) {
    const atira = flash > 0 && J.ladoTiro === l, coice = atira ? 20 : 0;
    const k = kitArma({ x: 640 + l * 300 + desvio * 0.1, y: 790 + coice + recarga * 170 },
      { x: 640 + l * 150 + desvio * 0.62, y: 455 + (mira.y - 360) * 0.3 + coice + recarga * 190 });
    const { eixo, risco, peca, mao } = k;
    peca(0.8, 19, 1, 15, PAL.metal);                                                // cano curto
    peca(0.16, 78, 0.84, 46, PAL.metal);                                            // corpo quadrado
    peca(0.2, 34, 0.8, 20, PAL.preto, 8);
    const a = eixo(0.56, 12); risco(a.x - 15, a.y, a.x + 15, a.y, '#b6bac8', 11);    // alavanca em cima
    const m = eixo(0.8, 10);
    risco(m.x - 13, m.y, m.x - 13, m.y - 20, '#2b2d35', 6); risco(m.x + 13, m.y, m.x + 13, m.y - 20, '#2b2d35', 6);
    risco(m.x, m.y, m.x, m.y - 14, '#ffe06b', 4);
    for (let i = 0; i < 3; i++) { const p = eixo(0.28 + i * 0.07); risco(p.x + l * 46, p.y, p.x + l * 62, p.y - 2, PAL.detalhe, 8); }
    mao(0.22, l, 130, 62, recarga * 60);
    if (atira) clarao(eixo(1.08), 85, '255,235,130', '#fffbe0', 10);
  }
}

function desenharLancaBuque(mira, flash, recarga) {
  const k = poseArma(mira, flash > 0 ? 36 : 0, recarga, 470), { eixo, risco, peca, mao } = k;
  const cheio = J.municao > 0 && !J.recarregando && J.espera < 0.45, b = eixo(1);
  ctx.beginPath(); ctx.ellipse(b.x, b.y, 76, 30, 0, 0, 7); ctx.fillStyle = '#12061f'; ctx.fill();
  if (cheio) desenharBuque(b.x, b.y - 14, 50);                                       // próximo buquê na boca
  peca(0.14, 84, 0.9, 62, PAL.madeira);                                             // tubo
  peca(0.86, 64, 1, 78, PAL.metal);                                                 // boca em sino
  for (const t of [0.34, 0.8]) peca(t, 84 - t * 24, t + 0.05, 82 - t * 24, PAL.metal);
  for (let i = 0; i < 3; i++) { const p = eixo(0.45 + i * 0.12); coracao(p.x, p.y, 17 - i * 2, '#ff8cf5'); }
  const l = eixo(0.82, 0, 0);                                                        // laço de fita
  for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(l.x + s * 22, l.y, 21, 11, s * 0.35, 0, 7); ctx.fill(); }
  circulo(l.x, l.y, 9, '#f0a6ff');
  mao(0.55, -1, 190, 66, recarga * 90);
  mao(0.1, 1, 120, 84);
  if (flash > 0) clarao(eixo(1.05), 170, '255,140,245', '#ffffff', 14);
}

function desenharBesta(mira, flash, recarga) {
  const k = poseArma(mira, flash > 0 ? 14 : 0, recarga, 455), { eixo, risco, peca, mao } = k;
  const armada = J.municao > 0 && !J.recarregando && J.espera < 0.3;
  peca(0.08, 74, 0.5, 34, PAL.madeira);                                             // coronha
  peca(0.42, 30, 0.92, 18, PAL.madeira);                                            // trilho
  peca(0.3, 8, 0.92, 5, PAL.preto, 8);
  // braços do arco e corda (a corda fica puxada quando a besta está armada)
  const c = eixo(0.84), n = armada ? eixo(0.5, 8) : eixo(0.78, 8), larg = armada ? 205 : 235, alt = armada ? 62 : 26;
  ctx.lineCap = 'round';
  for (const [cor, w] of [['#0a0a0f', 24], [PAL === PAL_PADRAO ? '#5b5f6d' : PAL.metal[1], 17], [PAL === PAL_PADRAO ? '#b6bac8' : PAL.metal[2], 5]]) {
    ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(c.x - larg, c.y + alt); ctx.quadraticCurveTo(c.x - larg * 0.55, c.y - 30, c.x, c.y);
    ctx.quadraticCurveTo(c.x + larg * 0.55, c.y - 30, c.x + larg, c.y + alt); ctx.stroke();
  }
  const treme = flash > 0 ? (Math.random() - 0.5) * 16 : 0;
  risco(c.x - larg, c.y + alt, n.x, n.y + treme, '#f0e6ff', 4); risco(c.x + larg, c.y + alt, n.x, n.y + treme, '#f0e6ff', 4);
  if (armada) {                                                                      // flecha do anticupido
    const a = eixo(0.5, 10), p = eixo(1.06, 10);
    risco(a.x, a.y, p.x, p.y, '#0a0a0f', 11); risco(a.x, a.y, p.x, p.y, '#e9dcff', 7);
    for (const s of [-1, 1]) risco(a.x, a.y - 8, a.x + s * 15, a.y + 10, PAL.detalhe, 7);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, -1); coracao(0, 4, 17, PAL.detalhe); ctx.restore();   // ponta: coração de cabeça para baixo
  }
  mao(0.46, -1, 190, 32, recarga * 60);
  mao(0.1, 1, 120, 70);
}

function desenharArma(mira, flash, recarga) {
  PAL = paletaDe(PREVIA.ativa ? PREVIA.ativa.arma : save.equip.arma[J.arma]);
  if (J.zoom > 0.01) desenharLuneta(mira, J.zoom);
  if (J.zoom > 0.6) return;   // olhando pela luneta, a arma sai da frente
  switch (J.arma) {
    case 'escopeta': return desenharEscopeta(mira, flash, recarga);
    case 'sniper': return desenharSniper(mira, flash, recarga);
    case 'uzis': return desenharUzis(mira, flash, recarga);
    case 'lanca': return desenharLancaBuque(mira, flash, recarga);
    case 'besta': return desenharBesta(mira, flash, recarga);
    default: return desenharM16(ctx, mira, flash, recarga);
  }
}
