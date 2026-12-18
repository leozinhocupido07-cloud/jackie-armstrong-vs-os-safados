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

// admirador desenhado em coordenadas próprias: (0,0) = pés, altura 190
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
    } else {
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
  const passo = Math.sin(e.fase) * 8;
  if (e.sprite) desenharSprite(e);
  else {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  ret(-20, -62, 15, 62 + Math.min(0, passo), '#23202c');
  ret(5, -62, 15, 62 + Math.min(0, -passo), '#23202c');
  if (e.mulher) { ctx.fillStyle = e.cabelo; ctx.beginPath(); ctx.roundRect(-30, -184, 60, 82, 24); ctx.fill(); }
  ctx.fillStyle = e.atingido > 0 ? '#fff' : e.roupa;
  ctx.beginPath();
  if (e.mulher) { ctx.moveTo(-22, -130); ctx.lineTo(22, -130); ctx.lineTo(38, -45); ctx.lineTo(-38, -45); }
  else { ctx.moveTo(-33, -130); ctx.lineTo(33, -130); ctx.lineTo(23, -56); ctx.lineTo(-23, -56); }
  ctx.fill();
  // braços estendidos querendo um abraço
  ctx.strokeStyle = e.pele;
  ctx.lineWidth = e.mulher ? 10 : 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -122); ctx.lineTo(-44, -96 + passo);
  ctx.moveTo(24, -122); ctx.lineTo(44, -96 - passo);
  ctx.stroke();
  circulo(0, -155, 25, e.pele);
  ctx.fillStyle = e.cabelo;
  ctx.beginPath(); ctx.arc(0, -160, 26, Math.PI, Math.PI * 2); ctx.fill();
  if (e.fora) {
    ret(-13, -157, 7, 3, '#222'); ret(6, -157, 7, 3, '#222');
    circulo(-10, -147, 4, '#6cc4ff'); circulo(10, -147, 4, '#6cc4ff');
  } else {
    coracao(-10, -156, 6, '#b14dff'); coracao(10, -156, 6, '#b14dff');
  }
  circulo(0, -141, 4, '#a8324a');
  const gx = 46, gy = -96 - passo;
  if (e.chefe) desenharEnfeite(ctx, e.tipo.enfeite, relogio / 1000);
  else if (e.presente === 'coracao') coracao(gx, gy - 8, 14, '#b14dff');
  else if (e.presente === 'flor') {
    for (const [dx, dy, c] of [[-7, -14, '#ff5c5c'], [7, -14, '#ffd24a'], [0, -24, '#ff8ac2']]) circulo(gx + dx, gy + dy, 8, c);
    ret(gx - 3, gy - 10, 6, 18, '#2f8f4e');
  } else {
    ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(gx, gy - 8, 9, 0, Math.PI * 2); ctx.stroke();
    circulo(gx, gy - 19, 5, '#bdf3ff');
  }
  }
  if (e.escudo) {
    ctx.strokeStyle = '#dcb8ff'; ctx.fillStyle = 'rgba(197,139,255,0.25)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -100, 75, 115, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (!e.fora && (e.chefe || e.hp < e.max)) {
    const w = 60 * p.esc;
    ret(p.x - w / 2, p.topo - 14, w, 6, '#000a');
    ret(p.x - w / 2, p.topo - 14, w * Math.max(0, e.hp / e.max), 6, e.chefe ? '#e58bff' : '#b14dff');
  }
}
