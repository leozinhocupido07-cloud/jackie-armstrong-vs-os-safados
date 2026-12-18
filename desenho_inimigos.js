'use strict';

// Desenho dos inimigos e chefes.
// versão clara da imagem (inimigo levando tiro), feita uma vez só: ctx.filter a cada quadro é muito pesado
const CLAROS = {};
function spriteClaro(id, i, larg, alt) {
  if (!CLAROS[id]) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(larg * 2); c.height = alt * 2;
    const g = c.getContext('2d');
    g.filter = 'brightness(2.2)';
    g.drawImage(i, 0, 0, c.width, c.height);
    CLAROS[id] = c;
  }
  return CLAROS[id];
}

// personagem com imagem: balança e inclina enquanto anda
function desenharSprite(e) {
  const i = SPRITES[e.sprite];
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  if (!i.complete || !i.naturalWidth) return;
  const alt = 240, larg = i.naturalWidth * alt / i.naturalHeight;
  ctx.save();
  ctx.rotate(Math.sin(e.fase * 0.5) * 0.03);
  ctx.drawImage(e.atingido > 0 ? spriteClaro(e.sprite, i, larg, alt) : i, -larg / 2, -alt - Math.abs(Math.sin(e.fase)) * 4, larg, alt);
  ctx.restore();
  if (e.fora) { circulo(-8, -160, 4, '#6cc4ff'); circulo(8, -160, 4, '#6cc4ff'); }
}

function estadoDoComum(e) {
  if (e.fora) return 'fora';
  if (e.comum === 'saltitante') return e.pulo > 0 ? 'ar' : 'chao';
  return e.pose > 0 ? 'ataque' : 'andar';
}

function desenharBeijo(x, y, r) {
  coracao(x, y + r * 0.1, r * 1.25, 'rgba(255,79,141,0.35)');
  ctx.fillStyle = '#e0245e'; ctx.strokeStyle = '#4a0a22'; ctx.lineWidth = Math.max(2, r * 0.14); ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x - r * 0.45, y - r * 0.85, x, y - r * 0.4); ctx.quadraticCurveTo(x + r * 0.45, y - r * 0.85, x + r, y);
  ctx.quadraticCurveTo(x, y + r * 1.25, x - r, y); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - r * 0.8, y); ctx.quadraticCurveTo(x, y + r * 0.3, x + r * 0.8, y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.38); ctx.quadraticCurveTo(x - r * 0.1, y + r * 0.55, x + r * 0.15, y + r * 0.5); ctx.stroke();
}

// (0,0) do desenho = pés do inimigo
function desenharInimigo(e) {
  const p = projetar(e);
  if (e.proj === 'caixa') return desenharCaixa(e, p);
  if (e.proj) {
    const y = p.pe - 100 * p.esc, r = 20 * p.esc + 8;
    ctx.globalAlpha = e.fora ? 0.3 : 1;
    circulo(p.x, y, r * 1.4, 'rgba(177,77,255,0.3)');
    if (e.proj === 'buque') {
      ret(p.x - 3, y, 6, r, '#2f8f4e');
      for (const [dx, dy, c] of [[-0.5, 0, '#ff5c5c'], [0.5, 0, '#ffd24a'], [0, -0.55, '#ff8ac2']]) circulo(p.x + dx * r, y + dy * r, r * 0.55, c);
    } else if (e.proj === 'beijo') desenharBeijo(p.x, y, r);
    else {
      coracao(p.x, y, r, '#b14dff');
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(p.x - r * 1.5, y - r); ctx.lineTo(p.x + r * 1.5, y + r); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (e.chefe && e.tipo.elite && !e.fora && !e.invisivel) {   // aura dourada do elite
    const pulsa = 1 + Math.sin(relogio / 180) * 0.06;
    ctx.fillStyle = 'rgba(255,207,77,0.16)'; ctx.strokeStyle = 'rgba(255,207,77,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, (p.topo + p.pe) / 2, 85 * p.esc * pulsa, (p.pe - p.topo) * 0.56 * pulsa, 0, 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.save();
  ctx.translate(p.x, p.pe);
  ctx.scale(p.esc, p.esc);
  if (e.fora) { ctx.globalAlpha = Math.max(0, 1 - e.fora / 0.9); ctx.translate(e.fora * 160 * (e.x < 0 ? -1 : 1), 0); }
  if (e.invisivel) ctx.globalAlpha *= 0.07;
  if (e.sprite) desenharSprite(e);
  else {
    const pulo = e.pulo || 0;
    ctx.fillStyle = `rgba(0,0,0,${0.4 - pulo * 0.002})`;
    ctx.beginPath(); ctx.ellipse(0, pulo, 46 * larguraDe(e) - pulo * 0.15, 10, 0, 0, Math.PI * 2); ctx.fill();
    if (e.comum) desenharFigura(e.comum, estadoDoComum(e), e.fase * (e.comum === 'emocionado' ? 1.6 : e.comum === 'grude' ? 0.7 : 1), e.variante, 1, e.atingido > 0);
    else desenharFigura(e.tipo.figura, e.fora ? 'fora' : estadoDoChefe(e), e.fase, 0, 190 / 240, e.atingido > 0);   // 240 = altura em que os chefes foram desenhados
  }
  if (e.escudo) {
    ctx.strokeStyle = '#dcb8ff'; ctx.fillStyle = 'rgba(197,139,255,0.25)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -100, 104, 122, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (!e.fora && (e.chefe || e.hp < e.max)) {
    const w = 60 * p.esc;
    ret(p.x - w / 2, p.topo - 14, w, 6, '#000a');
    ret(p.x - w / 2, p.topo - 14, w * Math.max(0, e.hp / e.max), 6, e.chefe ? '#e58bff' : '#b14dff');
  }
}
