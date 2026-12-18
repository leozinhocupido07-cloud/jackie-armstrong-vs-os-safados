'use strict';

// Molduras de raridade (cartas, baús e álbum) e a arte da Árvore Paranormal.
// O que não muda é pintado uma vez e guardado.
const MOLDURAS = {};

// enfeite: 0 = simples (comum) até 3 = lendário
function moldura(x, y, w, h, cor, enfeite = 0, fundoCor = '#1a0f2e') {
  const chave = [w, h, cor, enfeite, fundoCor].join('|');
  if (!MOLDURAS[chave]) {
    const c = document.createElement('canvas'), k = c.getContext('2d'), m = 8;
    c.width = (w + m * 2) * 2; c.height = (h + m * 2) * 2; k.scale(2, 2); k.translate(m, m);
    const caminho = new Path2D(); caminho.roundRect(0, 0, w, h, 12);
    const f = k.createLinearGradient(0, 0, w * 0.4, h);
    f.addColorStop(0, tom(fundoCor, 1.16)); f.addColorStop(0.5, fundoCor); f.addColorStop(1, tom(fundoCor, 0.5));
    k.fillStyle = f; k.fill(caminho);
    k.save(); k.clip(caminho);
    k.fillStyle = cor;   // estampa de corações bem de leve
    for (let i = 0, yy = 12; yy < h; yy += 26, i++) for (let xx = i % 2 ? 24 : 8; xx < w + 10; xx += 32) {
      k.globalAlpha = 0.07; k.beginPath(); k.moveTo(xx, yy + 5);
      k.bezierCurveTo(xx - 8, yy - 1, xx - 4, yy - 7, xx, yy - 2); k.bezierCurveTo(xx + 4, yy - 7, xx + 8, yy - 1, xx, yy + 5); k.fill();
    }
    k.globalAlpha = 0.28;   // luz da raridade no alto
    const l = k.createRadialGradient(w / 2, 0, 5, w / 2, 0, Math.max(w, h) * 0.6);
    l.addColorStop(0, cor); l.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = l; k.fillRect(0, 0, w, h);
    k.restore();
    const borda = k.createLinearGradient(0, 0, w, h);
    borda.addColorStop(0, tom(cor, 1.5)); borda.addColorStop(0.5, cor); borda.addColorStop(1, tom(cor, 0.5));
    k.strokeStyle = '#0c0616'; k.lineWidth = 6; k.stroke(caminho);
    k.strokeStyle = borda; k.lineWidth = 3; k.stroke(caminho);
    if (enfeite) { k.globalAlpha = 0.45; k.strokeStyle = cor; k.lineWidth = 1.2; k.beginPath(); k.roundRect(6, 6, w - 12, h - 12, 8); k.stroke(); k.globalAlpha = 1; }
    const t = Math.min(1, w / 170);
    for (const [cx, cy, a] of [[0, 0, 0], [w, 0, 1], [w, h, 2], [0, h, 3]]) {
      if (!enfeite) break;
      k.save(); k.translate(cx, cy); k.rotate(a * Math.PI / 2); k.scale(t, t);
      const volta = new Path2D(enfeite === 1 ? 'M-4 26V4Q-4-4 4-4H26L19 4H8Q4 4 4 8V19Z' : 'M-5 40V4Q-5-5 4-5H40Q30 1 24 4Q16 4 12 12Q4 16 4 24Q1 30-5 40Z');
      k.strokeStyle = '#0c0616'; k.lineWidth = 3; k.stroke(volta); k.fillStyle = borda; k.fill(volta);
      if (enfeite > 1) { k.fillStyle = enfeite > 2 ? '#ff5c9a' : tom(cor, 1.7); k.beginPath(); k.moveTo(6, -1); k.lineTo(12, 5); k.lineTo(6, 13); k.lineTo(-1, 5); k.closePath(); k.stroke(); k.fill(); }
      k.restore();
    }
    if (enfeite > 2) {   // coroinha no alto do lendário
      k.save(); k.translate(w / 2, -1); k.scale(t, t);
      const p = new Path2D('M-20 5L-23-7L-11-1L0-8L11-1L23-7L20 5Z'); k.strokeStyle = '#0c0616'; k.lineWidth = 3; k.stroke(p); k.fillStyle = borda; k.fill(p); k.restore();
    }
    MOLDURAS[chave] = c;
  }
  ctx.drawImage(MOLDURAS[chave], x - 8, y - 8, w + 16, h + 16);
}
const ENFEITE = { comum: 0, raro: 1, epico: 2, lendario: 3 };

// ---------- Árvore Paranormal ----------
const RAIZ = { x: W / 2, y: 552 };
const curvaDo = n => { const de = n.pede ? ARVORE[n.pede] : RAIZ; return [de.x, de.y, de.x, de.y - 70, n.x, n.y + 80, n.x, n.y]; };
function pontoNaCurva([x0, y0, x1, y1, x2, y2, x3, y3], t) {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3];
}

let arvorePronta = null;
function pintarArvore() {
  const c = document.createElement('canvas'), k = c.getContext('2d'), r = JACKIE.rng(77);
  c.width = W; c.height = H; k.lineCap = k.lineJoin = 'round';
  // lua atrás da copa e chão
  let l = k.createRadialGradient(640, 300, 30, 640, 300, 470);
  l.addColorStop(0, 'rgba(150,80,230,0.30)'); l.addColorStop(1, 'rgba(60,20,120,0)'); k.fillStyle = l; k.fillRect(0, 0, W, H);
  l = k.createLinearGradient(0, 585, 0, 720); l.addColorStop(0, '#21123a'); l.addColorStop(1, '#0a0514');
  k.fillStyle = l; k.beginPath(); k.moveTo(0, 625); k.quadraticCurveTo(640, 575, 1280, 625); k.lineTo(1280, 720); k.lineTo(0, 720); k.fill();
  const folhas = (cx, cy, raio, n) => { for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * raio, x = cx + Math.cos(a) * d * 1.25, y = cy + Math.sin(a) * d * 0.8, t = 5 + r() * 7;
    k.save(); k.translate(x, y); k.rotate(r() * 6.28); k.globalAlpha = 0.35 + r() * 0.4; k.fillStyle = ['#3a1d63', '#55298c', '#7338b5', '#8d4fd0'][Math.floor(r() * 4)];
    k.beginPath(); k.moveTo(-t, 0); k.quadraticCurveTo(0, -t * 0.75, t, 0); k.quadraticCurveTo(0, t * 0.75, -t, 0); k.fill(); k.restore(); } };
  for (const n of Object.values(ARVORE)) folhas(n.x, n.y - 8, 74, 62);
  // galhos afinando, com casca
  const galhoDe = (curva, g0, g1) => {
    for (const [cor, extra, dx, dy] of [['#0d0618', 5, 0, 0], ['#3d2850', 0, 0, 0], ['#644680', -0.62, -0.18, -0.2]]) for (let i = 0; i <= 240; i++) {
      const t = i / 240, g = g0 + (g1 - g0) * t, [x, y] = pontoNaCurva(curva, t);
      k.fillStyle = cor; k.beginPath(); k.arc(x + dx * g, y + dy * g, Math.max(0.6, (extra < 0 ? g * (1 + extra) : g + extra) / (extra < 0 ? 1.4 : 1)), 0, 7); k.fill();
    }
    k.strokeStyle = 'rgba(13,6,24,0.6)'; k.lineWidth = 1.5;
    for (let i = 3; i < 56; i += 4) { const t = i / 60, g = g0 + (g1 - g0) * t, [x, y] = pontoNaCurva(curva, t), [x2, y2] = pontoNaCurva(curva, t + 0.04), q = (r() - 0.5) * g; k.beginPath(); k.moveTo(x + q, y + q * 0.5); k.lineTo(x2 + q, y2 + q * 0.5); k.stroke(); }
  };
  for (const n of Object.values(ARVORE)) if (n.pede) galhoDe(curvaDo(n), 8, 4.5);
  for (const n of Object.values(ARVORE)) if (!n.pede) galhoDe(curvaDo(n), 17, 8);
  // tronco com raízes e um coração entalhado
  const tronco = new Path2D('M520 634Q590 618 604 560Q606 540 614 528H666Q674 540 676 560Q690 618 760 634Q700 628 676 620Q660 640 640 624Q620 640 604 620Q580 628 520 634Z');
  l = k.createLinearGradient(600, 0, 690, 0); l.addColorStop(0, '#6b4a88'); l.addColorStop(0.4, '#452d5c'); l.addColorStop(1, '#22142f');
  k.strokeStyle = '#0d0618'; k.lineWidth = 8; k.stroke(tronco); k.fillStyle = l; k.fill(tronco);
  k.strokeStyle = 'rgba(13,6,24,0.65)'; k.lineWidth = 2;
  for (const [a, b] of [[616, 600], [626, 618], [655, 660], [666, 682]]) { k.beginPath(); k.moveTo(a, 535); k.quadraticCurveTo((a + b) / 2 + 4, 575, b, 612); k.stroke(); }
  for (const n of Object.values(ARVORE)) folhas(n.x, n.y + 4, 52, 16);   // algumas folhas na frente
  return c;
}

// galhos: acesos têm energia correndo da raiz até o nó
function desenharArvore(tem) {
  if (!arvorePronta) arvorePronta = pintarArvore();
  ctx.drawImage(arvorePronta, 0, 0);
  const t = relogio / 1000;
  ctx.lineCap = 'round';
  for (const [id, n] of Object.entries(ARVORE)) {
    if (!tem(id)) continue;
    const c = curvaDo(n);
    for (const [cor, l] of [['rgba(177,77,255,0.28)', 16], ['rgba(217,179,255,0.9)', 3]]) {
      ctx.strokeStyle = cor; ctx.lineWidth = l + Math.sin(t * 3) * l * 0.15;
      ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.bezierCurveTo(...c.slice(2)); ctx.stroke();
    }
    for (let i = 0; i < 4; i++) { const [x, y] = pontoNaCurva(c, (t * 0.45 + i / 4) % 1); circulo(x, y, 7, 'rgba(255,92,240,0.35)'); circulo(x, y, 3, '#fff'); }
  }
  coracao(640, 580, 10 + Math.sin(t * 2.5) * 1.2, '#c05cff');
  for (let i = 0; i < 5; i++) {   // névoa
    const x = ((t * (9 + i * 3) + i * 310) % 1700) - 210;
    ctx.fillStyle = 'rgba(160,110,220,0.07)'; ctx.beginPath(); ctx.ellipse(x, 625 + (i % 3) * 14, 230, 26, 0, 0, 7); ctx.fill();
  }
}
