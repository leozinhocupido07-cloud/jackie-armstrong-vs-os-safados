'use strict';

// M16 vista por trás e por cima, como em jogo de tiro em primeira pessoa.
// t = 0 na culatra (perto do jogador), t = 1 na ponta do cano.
function desenharM16(ctx, mira, flash, recarga) {
  const desvio = mira.x - 640;
  const coice = flash > 0 ? 12 : 0;
  const base = { x: 650 + desvio * 0.12, y: 800 + coice + recarga * 110 };
  const ponta = { x: 640 + desvio * 0.72, y: 440 + (mira.y - 360) * 0.32 + coice + recarga * 150 };
  const eixo = (t, alt = 0) => ({
    x: base.x + (ponta.x - base.x) * t,
    y: base.y + (ponta.y - base.y) * t - alt * (1 - t * 0.6),
  });
  const peca = (t0, w0, t1, w1, cores, alt0 = 0, alt1 = alt0) => {
    const a = eixo(t0, alt0), b = eixo(t1, alt1);
    const g = ctx.createLinearGradient(a.x - w0, 0, a.x + w0, 0);
    cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c));
    ctx.beginPath();
    ctx.moveTo(a.x - w0, a.y); ctx.lineTo(b.x - w1, b.y); ctx.lineTo(b.x + w1, b.y); ctx.lineTo(a.x + w0, a.y);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#0a0a0f'; ctx.lineWidth = 2.5; ctx.stroke();
  };
  const risco = (x0, y0, x1, y1, cor, larg) => {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.stroke();
  };
  const METAL = PAL.metal, POLIMERO = PAL.preto;   // cores da skin (skins.js)

  ctx.lineJoin = 'round';
  // cano e quebra-chama
  peca(0.76, 13, 0.97, 9, METAL);
  peca(0.94, 13, 1, 12, POLIMERO);
  // massa de mira: torre triangular com o pino
  const f = eixo(0.84, 0);
  ctx.beginPath(); ctx.moveTo(f.x - 22, f.y + 4); ctx.lineTo(f.x - 8, f.y - 44); ctx.lineTo(f.x + 8, f.y - 44); ctx.lineTo(f.x + 22, f.y + 4); ctx.closePath();
  ctx.fillStyle = '#2b2d35'; ctx.fill(); ctx.strokeStyle = '#0a0a0f'; ctx.lineWidth = 2.5; ctx.stroke();
  risco(f.x - 12, f.y - 42, f.x - 12, f.y - 58, '#2b2d35', 5);
  risco(f.x + 12, f.y - 42, f.x + 12, f.y - 58, '#2b2d35', 5);
  risco(f.x, f.y - 42, f.x, f.y - 56, PAL.pino, 4);

  // carregador aparecendo na lateral
  const c = eixo(0.4);
  const cai = recarga * 120;
  ctx.beginPath(); ctx.moveTo(c.x - 52, c.y + cai); ctx.lineTo(c.x - 104, c.y + 40 + cai); ctx.lineTo(c.x - 112, c.y + 140 + cai); ctx.lineTo(c.x - 58, c.y + 110 + cai); ctx.closePath();
  ctx.fillStyle = '#3a3d47'; ctx.fill(); ctx.stroke();

  // guarda-mão com fileiras de ventilação
  peca(0.46, 50, 0.76, 29, POLIMERO);
  for (let i = 0; i < 9; i++) {
    const t = 0.485 + i * 0.03, p = eixo(t), w = 50 - (t - 0.46) * 70;
    for (const [de, ate] of [[-0.66, -0.3], [-0.14, 0.14], [0.3, 0.66]]) risco(p.x + w * de, p.y, p.x + w * ate, p.y - 1, '#08080c', 5);
  }
  peca(0.76, 31, 0.785, 29, METAL);

  // caixa da culatra com trilho
  peca(0.08, 98, 0.46, 56, METAL);
  peca(0.12, 38, 0.46, 24, POLIMERO, 8);
  for (let i = 0; i < 11; i++) {
    const t = 0.15 + i * 0.027, p = eixo(t, 8), w = 36 - (t - 0.12) * 38;
    risco(p.x - w, p.y, p.x + w, p.y, '#0b0c11', 4);
  }
  // janela de ejeção, alavanca e detalhes
  const j = eixo(0.34);
  ctx.fillStyle = '#0d0e13'; ctx.beginPath(); ctx.roundRect(j.x + 34, j.y - 20, 20, 46, 6); ctx.fill();
  const al = eixo(0.09);
  peca(0.06, 46, 0.1, 40, POLIMERO, 14);
  risco(al.x - 44, al.y - 10, al.x + 44, al.y - 10, '#1b1c22', 9);

  // alça de mira traseira com o anel (vê-se o pino da frente através dele)
  const r = eixo(0.2, 34);
  peca(0.17, 46, 0.23, 40, POLIMERO, 14);
  ctx.beginPath(); ctx.arc(r.x, r.y - 22, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#25272f'; ctx.lineWidth = 13; ctx.stroke();
  ctx.beginPath(); ctx.arc(r.x, r.y - 22, 32, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#7d8191'; ctx.lineWidth = 2; ctx.stroke();
  for (const l of [-1, 1]) risco(r.x + l * 40, r.y + 6, r.x + l * 36, r.y - 40, '#2b2d35', 12);

  // mãos com luvas pretas e manga do sobretudo (forro roxo)
  const mao = (t, lado, braco) => {
    const p = eixo(t), w = 98 - t * 90;
    const cx = p.x + lado * (w + 14), cy = p.y + 18 + (lado < 0 ? recarga * 90 : 0);
    risco(cx + lado * braco, cy + 230, cx + lado * 18, cy + 34, '#1c1a23', 96);
    risco(cx + lado * (braco * 0.5 + 6), cy + 142, cx + lado * (braco * 0.3 + 12), cy + 96, '#4a1f66', 12);
    risco(cx + lado * 22, cy + 38, cx, cy + 8, '#26252e', 66);
    for (let i = 0; i < 4; i++) {
      const y = cy - 30 + i * 22;
      risco(cx + lado * 4, y + 12, cx - lado * 44, y, '#0c0c11', 23);
      risco(cx + lado * 4, y + 12, cx - lado * 44, y, '#33323d', 18);
      risco(cx - lado * 10, y + 7, cx - lado * 18, y + 5, '#575666', 5);
    }
  };
  mao(0.57, -1, 190);
  mao(0.12, 1, 120);

  // clarão do tiro
  if (flash > 0) {
    const p = eixo(1.04), cor = rgbDoTiro(null);
    if (cor) { clarao(p, 120, cor, '#fff'); return; }
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 110);
    g.addColorStop(0, 'rgba(255,225,140,0.95)'); g.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = g; ctx.fillRect(p.x - 110, p.y - 110, 220, 220);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const raio = i % 2 ? 10 : 26 + Math.random() * 34, a = i * Math.PI / 6;
      ctx.lineTo(p.x + Math.cos(a) * raio, p.y + Math.sin(a) * raio * 0.8);
    }
    ctx.fill();
  }
}
