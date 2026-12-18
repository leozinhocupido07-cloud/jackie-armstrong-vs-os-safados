'use strict';

// Arsenal: arma escolhida, buquê explosivo, flecha que prende, sons e ícones das armas.
// Os números de cada arma ficam em dados/armas.js; os desenhos em primeira pessoa, em arma.js e arma_desenhos.js.
const ARMAS = JACKIE.dados.armas;
const armaDesbloqueada = id => id === 'm16' || nivelJackie() >= nivelDaRecompensa('arma', id);
const armaEscolhida = () => armaDesbloqueada(save.arma) ? save.arma : 'm16';

// ---------- sons ----------
function somTiro(id) {
  const v = Math.random();   // pequena variação de tom, só no som
  if (id === 'escopeta') {
    som(95 + v * 15, 0.3, 'sawtooth', 0.15, 0.3); som(420, 0.12, 'square', 0.07, 0.15);
    som(260, 0.05, 'square', 0.05, 0.7, 0.32); som(340, 0.05, 'square', 0.05, 0.7, 0.44);   // "chac-chac"
  } else if (id === 'sniper') {
    som(2600, 0.07, 'square', 0.06, 0.2); som(70, 0.6, 'sawtooth', 0.16, 0.35);
    som(500, 0.04, 'square', 0.04, 0.8, 0.6); som(380, 0.04, 'square', 0.04, 0.8, 0.75);     // ferrolho
  } else if (id === 'uzis') {
    som(250 + v * 90, 0.045, 'sawtooth', 0.04, 0.4); som(1300, 0.02, 'square', 0.014, 0.3);
  } else if (id === 'lanca') {
    som(170, 0.22, 'sine', 0.2, 0.4); som(520, 0.16, 'triangle', 0.07, 2);
  } else if (id === 'besta') {
    som(310 + v * 30, 0.16, 'triangle', 0.15, 0.4); som(1700, 0.12, 'sine', 0.05, 0.3);
  } else {
    som(150 + v * 40, 0.07, 'sawtooth', 0.045, 0.4); som(900, 0.03, 'square', 0.02, 0.2);
  }
}

// [tom, quantos estalos] de cada recarga
const RECARGA_SOM = { m16: [300, 1], escopeta: [220, 4], sniper: [420, 2], uzis: [360, 2], lanca: [160, 3], besta: [260, 2] };
function somRecarga(id) {
  const [tom, vezes] = RECARGA_SOM[id], passo = J.s.recarga / (vezes + 1);
  for (let i = 0; i < vezes; i++) som(tom * (1 + i * 0.08), 0.1, 'square', 0.05, 1.5, i * passo);
}
const somRecarregou = id => som(RECARGA_SOM[id][0] * 2, 0.1, 'square', 0.05, 1.3);

// ---------- Besta do Anticupido ----------
function prender(e) {
  if (e.chefe) {   // chefe escapa: metade do tempo, e só pode ser preso de novo depois de 4 s
    if (J.tempo < (e.livreAte || 0)) return;
    e.livreAte = J.tempo + J.s.prende * 0.5 + 4;
  }
  e.atordoado = Math.max(e.atordoado || 0, J.s.prende * (e.chefe ? 0.5 : 1));
  e.flecha = true;
}

function desenharFlechaPresa(e, p) {
  const y = p.topo + (p.pe - p.topo) * 0.42, t = 34 * p.esc;
  ctx.save();
  ctx.strokeStyle = '#e9dcff'; ctx.lineWidth = Math.max(2, 4 * p.esc); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x + t, y - t * 0.7); ctx.stroke();
  ctx.strokeStyle = '#b14dff';
  ctx.beginPath(); ctx.moveTo(p.x + t, y - t * 0.7); ctx.lineTo(p.x + t * 1.3, y - t * 0.6); ctx.moveTo(p.x + t, y - t * 0.7); ctx.lineTo(p.x + t, y - t * 1.05); ctx.stroke();
  ctx.restore();
}

// ---------- Lança-buquê ----------
function lancarBuque(ponto) {
  J.buques.push({ x: ponto.x, y: ponto.y, x0: alvoMira().x, t: 0.3, total: 0.3 });
}

function atualizarBuques(dt) {
  for (const b of J.buques) { b.t -= dt; if (b.t <= 0) explodirBuque(b); }
  J.buques = J.buques.filter(b => b.t > 0);
}

// distância do ponto até o corpo do inimigo na tela (0 = em cima dele)
function distanciaDoCorpo(e, x, y) {
  const p = projetar(e);
  if (e.proj) return Math.max(0, Math.hypot(x - p.x, y - (p.pe - 100 * p.esc)) - 34 * p.esc);
  return Math.hypot(Math.max(0, Math.abs(x - p.x) - 36 * p.esc), Math.max(0, p.topo - y, y - p.pe));
}

function explodirBuque(b) {
  const raio = J.s.raio;
  J.efeitos.push({ tipo: 'explosao', x: b.x, y: b.y, vida: 0.25, r: raio, cor: 'rgba(255,140,245,0.4)' });
  som(80, 0.45, 'sawtooth', 0.15, 0.3);
  sequencia([1047, 1319, 1568], 0.04, 'triangle', 0.06);
  const cores = ['#ff8cf5', '#f0a6ff', '#fff', '#c04bff', '#8f6bff'];
  for (let i = 0; i < 30 && J.efeitos.length < 260; i++) {   // pétalas
    const a = Math.random() * Math.PI * 2, v = 100 + Math.random() * 340;
    J.efeitos.push({ tipo: 'estilhaco', x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180, cor: cores[i % 5], vida: 0.5 + Math.random() * 0.5 });
  }
  abalar(0.25);
  const alvos = J.inimigos.map(e => [e, distanciaDoCorpo(e, b.x, b.y)]).filter(([e, d]) => !e.fora && d < raio).sort((a, c) => a[1] - c[1]);
  if (!alvos.length) return;
  let cabeca = false;
  for (const [e, d] of alvos) {   // na borda da explosão o dano é metade
    const p = projetar(e), r = calcularDano(e, J.s.dano * (1 - 0.5 * d / raio), false);
    if (aplicarAcerto(e, r, { x: p.x, y: p.topo + (p.pe - p.topo) * 0.3 })) cabeca = true;
  }
  marcarAcerto(cabeca);
  energiaNoAcerto(alvos.map(a => a[0]), b);
}

function desenharBuque(x, y, r) {
  ctx.fillStyle = '#e9dcff';
  ctx.beginPath(); ctx.moveTo(x, y + r * 1.5); ctx.lineTo(x - r * 0.8, y); ctx.lineTo(x + r * 0.8, y); ctx.closePath(); ctx.fill();
  const cores = ['#ff8cf5', '#c04bff', '#fff', '#f0a6ff', '#8f6bff', '#ff8cf5'];
  cores.forEach((cor, i) => {
    const a = i * 1.05, fx = x + Math.cos(a) * r * 0.55, fy = y - r * 0.25 + Math.sin(a) * r * 0.45;
    circulo(fx, fy, r * 0.42, cor); circulo(fx, fy, r * 0.15, '#3a1450');
  });
}

function desenharBuques() {
  for (const b of J.buques) {
    const k = 1 - b.t / b.total, x0 = W / 2 + (b.x0 - W / 2) * 0.72;
    desenharBuque(x0 + (b.x - x0) * k, 470 + (b.y - 470) * k - Math.sin(k * Math.PI) * 70, 34 - k * 20);
  }
  for (const e of J.inimigos) {
    if (e.atordoado > 0 && e.flecha && !e.fora) desenharFlechaPresa(e, projetar(e));
    else if (!(e.atordoado > 0)) e.flecha = false;
  }
}

// ---------- ícones (lojas e seletores) ----------
function desenharIconeArma(id, x, y, r, cor) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(r, r);
  ctx.fillStyle = ctx.strokeStyle = cor; ctx.lineWidth = 0.14; ctx.lineCap = 'round';
  const b = (x0, y0, w, h) => ctx.fillRect(x0, y0, w, h);
  const linha = (...p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
  if (id === 'm16') { b(-0.6, -0.2, 1.0, 0.26); b(0.4, -0.12, 0.7, 0.1); b(-1.1, -0.16, 0.5, 0.34); b(-0.05, 0.06, 0.2, 0.5); b(-0.45, 0.06, 0.16, 0.36); b(-0.25, -0.4, 0.4, 0.1); }
  else if (id === 'escopeta') { b(-0.3, -0.26, 1.4, 0.15); b(-0.3, -0.06, 1.2, 0.13); b(0.2, 0.05, 0.45, 0.2); b(-0.55, -0.26, 0.3, 0.36); linha(-0.6, 0, -1.05, 0.3); linha(-0.6, 0.06, -1.05, 0.4); }
  else if (id === 'sniper') { b(-0.5, -0.08, 0.8, 0.2); b(0.3, -0.04, 0.85, 0.08); b(-0.35, -0.42, 0.7, 0.18); b(-0.1, -0.26, 0.1, 0.2); b(-1.1, -0.02, 0.6, 0.3); linha(0.55, 0.05, 0.4, 0.5); linha(0.55, 0.05, 0.72, 0.5); }
  else if (id === 'uzis') { for (const [dx, dy] of [[-0.45, -0.45], [0.15, 0.2]]) { b(dx - 0.5, dy - 0.12, 0.95, 0.28); b(dx + 0.45, dy - 0.04, 0.22, 0.1); b(dx - 0.12, dy + 0.1, 0.18, 0.5); } }
  else if (id === 'lanca') { b(-1, -0.15, 1.3, 0.42); b(-0.6, 0.25, 0.18, 0.4); for (const [a, c] of [[0.5, -0.3], [0.85, 0.05], [0.5, 0.4], [0.55, 0.05]]) { ctx.beginPath(); ctx.arc(a, c, 0.27, 0, 7); ctx.fill(); } }
  else if (id === 'besta') { linha(-1, 0, 0.9, 0); linha(0.9, 0, 0.65, -0.18); linha(0.9, 0, 0.65, 0.18); ctx.beginPath(); ctx.arc(-0.25, 0, 0.9, -1.1, 1.1); ctx.stroke(); linha(0.16, -0.8, -0.55, 0, 0.16, 0.8); }
  ctx.restore();
}
