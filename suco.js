'use strict';

// "Suco": retorno visual e sonoro de cada ação (números de dano, marcador de acerto, hitstop,
// moedas voando, contador girando, resultado contando e brilho de raridade).
// Tudo aqui usa Math.random só para efeito visual: não mexe na semente do jogo.

const ESCALA_PENTA = [0, 2, 4, 7, 9];
const MOEDA_ALVO = { x: W - 170, y: 62 };   // onde fica o contador no HUD

// ---------- sons ----------
const somTic = () => som(1800, 0.04, 'square', 0.03, 0.6);
const somToc = () => som(180, 0.12, 'sine', 0.14, 0.4);
const somPlin = tom => {
  const f = 880 * Math.pow(1.122, Math.min(tom, 10));
  som(f, 0.12, 'sine', 0.045, 1);
  som(f * 2, 0.08, 'sine', 0.018, 1, 0.02);
};
const somLinha = i => som(440 * Math.pow(1.122, i), 0.12, 'triangle', 0.08, 0.9);
const somDing = () => sequencia([1047, 1568], 0.1, 'sine', 0.1);
function somVidro() {   // baixinho: vidro quebrando
  for (let i = 0; i < 6; i++) som(2600 + Math.random() * 1800, 0.05, 'square', 0.014, 0.4, i * 0.025);
  som(1800, 0.2, 'triangle', 0.012, 0.3, 0.05);
}
function somAbate(combo) {   // sobe por degraus de escala pentatônica
  const passo = Math.min(combo, 15) - 1;
  const semitons = ESCALA_PENTA[passo % 5] + 12 * Math.floor(passo / 5);
  const f = 330 * Math.pow(2, semitons / 12);
  som(f, 0.14, 'triangle', 0.08, 0.5);
  if (combo % 5 === 0) som(f * 2, 0.12, 'sine', 0.04, 0.9, 0.03);
}
function somRaridade(id) {
  if (id === 'raro') sequencia([659, 880], 0.08, 'triangle', 0.08);
  else if (id === 'epico') sequencia([523, 659, 784, 1047], 0.07, 'triangle', 0.09);
  else if (id === 'lendario') {
    sequencia([392, 523, 659, 784, 1047, 1319, 1568], 0.07, 'square', 0.07);
    som(60, 0.9, 'sawtooth', 0.12, 0.5);
    if (J) abalar(0.4);
  }
}

// ---------- efeitos de acerto ----------
function abalar(x) { if (J) J.tremor = Math.max(J.tremor, x); }
function parar(seg) { J.parada = Math.max(J.parada, seg); }   // congelamento de quadro (hitstop)

const TIPOS_DANO = {
  normal:  { tam: 20, cor: '#efe2ff', borda: 3 },
  cabeca:  { tam: 30, cor: '#ff8cf5', borda: 5 },
  critico: { tam: 38, cor: '#ffd86b', borda: 6 },
};

function numeroDano(x, y, dano, cat = 'normal', rotulo = '') {
  if (J.efeitos.length > 260) return;
  J.efeitos.push({ tipo: 'dano', x: x + (Math.random() - 0.5) * 36, y, t: String(Math.max(1, Math.round(dano))),
    cat, rotulo, vida: 0.8, total: 0.8 });
}

function desenharDano(f) {
  const info = TIPOS_DANO[f.cat], idade = f.total - f.vida;
  const pop = idade < 0.1 ? 0.6 + idade * 8 : Math.max(1, 1.4 - (idade - 0.1) * 2);
  const tam = info.tam * pop;
  ctx.save();
  ctx.globalAlpha = Math.min(1, f.vida / 0.25);
  ctx.font = `bold ${tam}px "Trebuchet MS", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = info.borda; ctx.strokeStyle = '#1c0a33';
  ctx.strokeText(f.t, f.x, f.y);
  txt(f.t, f.x, f.y, tam, info.cor);
  if (f.rotulo) {
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif'; ctx.lineWidth = 4;
    ctx.strokeText(f.rotulo, f.x, f.y - tam * 0.85);
    txt(f.rotulo, f.x, f.y - tam * 0.85, 15, info.cor);
  }
  ctx.restore();
}

function marcarAcerto(cabeca) {
  J.marcadorT = 0.15;
  J.marcadorG = cabeca;
  if (cabeca) somToc(); else somTic();
}

function desenharMarcador() {
  if (J.marcadorT <= 0) return;
  const m = alvoMira(), g = J.marcadorG, k = J.marcadorT / 0.15;
  const r1 = (g ? 14 : 9) + (1 - k) * 6, r2 = r1 + (g ? 14 : 9);
  ctx.save();
  ctx.globalAlpha = k;
  ctx.strokeStyle = g ? '#ff8cf5' : '#fff'; ctx.lineWidth = g ? 5 : 3; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    ctx.moveTo(m.x + dx * r1, m.y + dy * r1);
    ctx.lineTo(m.x + dx * r2, m.y + dy * r2);
  }
  ctx.stroke();
  ctx.restore();
}

// ---------- combo ----------
function perderCombo() {
  if (J.combo >= 5) { somVidro(); J.comboPerdidoT = 1.2; }
  J.combo = 0;
}

// ---------- moedas voando até o contador ----------
// O ganho real já foi creditado no save; só o número do HUD acompanha as moedas.
function soltarMoedas(x, y, valor, m) {
  if (valor <= 0) return;
  const pend = 'pend' + m;
  if (J.moedas.length >= 40) return;   // excesso: o contador alcança sozinho
  const n = Math.min(valor, valor >= 30 ? 6 : valor >= 10 ? 4 : 3);
  const parte = Math.floor(valor / n);
  J[pend] += valor;
  for (let i = 0; i < n; i++) {
    J.moedas.push({
      m, v: i === n - 1 ? valor - parte * (n - 1) : parte, t: -i * 0.04, dur: 0.6 + Math.random() * 0.3,
      x0: x, y0: y, cx: x + (Math.random() - 0.5) * 260, cy: y - 80 - Math.random() * 120,
    });
  }
}

function atualizarSuco(dt) {
  J.marcadorT -= dt;
  J.comboPerdidoT -= dt;
  J.plinT -= dt;
  if (J.plinT <= 0) J.plinTom = 0;
  for (const c of J.moedas) {
    c.t += dt;
    if (c.t >= c.dur) {
      J['pend' + c.m] -= c.v;
      somPlin(J.plinTom++);
      J.plinT = 0.5;
      J.bump = 0.15;
    }
  }
  J.bump -= dt;
  J.moedas = J.moedas.filter(c => c.t < c.dur);
  // contador girando: sobe aos poucos até o valor real menos o que ainda está voando
  for (const [campo, real] of [['exibD', save.dinheiro - J.pendD], ['exibF', save.fragmentos - J.pendF]]) {
    const dif = real - J[campo];
    J[campo] = Math.abs(dif) < 1 ? real : J[campo] + dif * Math.min(1, dt * 10);
  }
}

function desenharMoedas() {
  for (const c of J.moedas) {
    if (c.t < 0) continue;
    const p = c.t / c.dur, q = 1 - p;
    const x = q * q * c.x0 + 2 * q * p * c.cx + p * p * MOEDA_ALVO.x;
    const y = q * q * c.y0 + 2 * q * p * c.cy + p * p * MOEDA_ALVO.y;
    if (c.m === 'D') { circulo(x, y, 8, '#fff'); circulo(x, y, 6, '#c58bff'); circulo(x, y, 2.5, '#fff'); }
    else {
      ctx.fillStyle = '#e8c6ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 10); ctx.lineTo(x - 7, y); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }
}

// ---------- resultado contando linha por linha ----------
// linhas: [[rotulo, valor, prefixo, cor], ...] em duas colunas
function desenharContagem(linhas, x, y) {
  const tempo = J.resPula ? 99 : (relogio - J.resIni) / 1000;
  const inicio = i => 0.4 + i * 0.5;
  if (J.resPula) {
    if (!J.resDing) { J.resDing = true; somDing(); }
    J.resSomN = linhas.length;
  } else {
    while (J.resSomN < linhas.length && tempo >= inicio(J.resSomN)) somLinha(J.resSomN++);
    if (!J.resDing && tempo >= inicio(linhas.length) + 0.1) { J.resDing = true; somDing(); }
  }
  linhas.forEach(([rotulo, valor, pre, cor], i) => {
    const cx = x + (i % 2) * 320, cy = y + Math.floor(i / 2) * 30;
    const p = Math.max(0, Math.min(1, (tempo - inicio(i)) / 0.45));
    txt(rotulo, cx, cy, 18, p > 0 ? '#dcb8ff' : '#5b4a78', 'left', 'normal');
    if (p > 0) txt(pre + Math.round(valor * (1 - Math.pow(1 - p, 3))), cx + 290, cy, 24, p >= 1 ? cor : '#fff', 'right');
  });
  if (!J.resPula && !J.resDing) txt('clique fora dos botões para pular', 1180, y - 15, 13, '#7a6a99', 'right', 'normal');
}

// ---------- raridade (brilho em volta de um cartão) ----------
function desenharRaridade(x, y, w, h, id, t) {
  const r = JACKIE.dados.raridades[id] || { cor: '#ff3b4e' }, pulsa = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.save();
  if (id === 'lendario') {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.strokeStyle = 'rgba(255,207,77,0.35)'; ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const a = t * 0.6 + i * Math.PI / 6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * w * 0.45, Math.sin(a) * h * 0.45);
      ctx.lineTo(Math.cos(a) * w * 0.95, Math.sin(a) * h * 0.95); ctx.stroke();
    }
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }
  if (id !== 'comum') { ctx.shadowColor = r.cor; ctx.shadowBlur = id === 'raro' ? 10 : 12 + pulsa * 12; }
  caixa(x, y, w, h, '#150d24', r.cor);
  ctx.shadowBlur = 0;
  moldura(x, y, w, h, r.cor, ENFEITE[id] === undefined ? 2 : ENFEITE[id], id === 'maldita' ? '#2c0a16' : '#1a0f2e');
  if (id === 'epico' || id === 'lendario') {
    for (let i = 0; i < 6; i++) {   // partículas girando em volta
      const a = t * 1.5 + i * 1.05, rx = w / 2 + 8, ry = h / 2 + 8;
      circulo(x + w / 2 + Math.cos(a) * rx, y + h / 2 + Math.sin(a) * ry, 2.5 + pulsa * 1.5, r.cor);
    }
  }
  ctx.restore();
}
