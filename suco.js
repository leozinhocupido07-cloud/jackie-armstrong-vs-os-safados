'use strict';

// "Suco": retorno visual e sonoro de cada ação (números de dano, marcador de acerto, hitstop,
// moedas voando, contador girando, resultado contando e brilho de raridade).
// Tudo aqui usa Math.random só para efeito visual: não mexe na semente do jogo.

const MOEDA_ALVO = { x: W - 170, y: 62 };   // onde fica o contador no HUD

// ---------- efeitos de acerto ----------
function abalar(x) { if (J) J.tremor = Math.max(J.tremor, x); }
function parar(seg) { J.parada = Math.max(J.parada, seg); }   // congelamento de quadro (hitstop)

// Limite de efeitos na tela, para o jogo não engasgar. É o único lugar que põe algo em J.efeitos.
// Cheio: enfeite novo não entra; número de dano novo ocupa o lugar do mais antigo. Textos e avisos sempre entram.
const LIMITE_EFEITOS = { enfeite: 170, dano: 45, luz: 30 };
const GRUPO_EFEITO = { estilhaco: 'enfeite', glifo: 'enfeite', faisca: 'enfeite', rastro: 'enfeite', partido: 'enfeite', dano: 'dano', raio: 'luz', explosao: 'luz' };

function efeito(f) {
  const g = f.grupo = GRUPO_EFEITO[f.tipo];
  if (g) {
    let n = 0, velho = -1;
    for (let i = 0; i < J.efeitos.length; i++) if (J.efeitos[i].grupo === g) { if (velho < 0) velho = i; n++; }
    if (n >= LIMITE_EFEITOS[g]) {
      if (g === 'enfeite') return;
      J.efeitos.splice(velho, 1);
    }
  }
  J.efeitos.push(f);
}

const TIPOS_DANO = {
  normal:  { tam: 20, cor: '#efe2ff', borda: 3 },
  cabeca:  { tam: 30, cor: '#ff8cf5', borda: 5 },
  critico: { tam: 38, cor: '#ffd86b', borda: 6 },
};

function numeroDano(x, y, dano, cat = 'normal', rotulo = '') {
  efeito({ tipo: 'dano', x: x + (Math.random() - 0.5) * 36, y, t: String(Math.max(1, Math.round(dano))),
    cat, rotulo, vida: 0.8, total: 0.8 });
}

function desenharDano(f) {
  const info = TIPOS_DANO[f.cat], idade = f.total - f.vida;
  const pop = idade < 0.1 ? 0.6 + idade * 8 : Math.max(1, 1.4 - (idade - 0.1) * 2);
  const tam = Math.round(info.tam * pop / 2) * 2;   // só tamanhos pares: cada tamanho novo de letra custa caro ao navegador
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
  if (!cabeca) tocar('acerto');   // na cabeça o som é outro (tiro.js)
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
  if (J.combo >= 5) { tocar('combo_quebra'); J.comboPerdidoT = 1.2; }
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
      somMoeda(J.plinTom++);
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
    if (!J.resDing) { J.resDing = true; tocar('total'); }
    J.resSomN = linhas.length;
  } else {
    while (J.resSomN < linhas.length && tempo >= inicio(J.resSomN)) somLinha(J.resSomN++);
    if (!J.resDing && tempo >= inicio(linhas.length) + 0.1) { J.resDing = true; tocar('total'); }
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
