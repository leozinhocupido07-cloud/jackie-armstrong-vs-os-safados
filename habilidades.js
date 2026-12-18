'use strict';

// Habilidades do Q: uso, efeitos, ícones e o botão redondo do HUD.
// Os dados (nomes, recargas, valores) ficam em dados/habilidades.js.
const HQ = JACKIE.dados.habilidadesQ;
const qValor = id => HQ[id].base + HQ[id].passo * nivel('hab_' + id);
const qRecarga = id => HQ[id].recarga * Math.pow(0.85, nivel('hab_' + id)) * Math.pow(0.8, carta('dedoQ'));
const SLOT_Q = { x: W - 270, y: H - 50, r: 30 };

function usarQ() {
  if (!J.qId || J.qRec > 0) return;
  const id = J.qId, v = qValor(id);
  J.qRec = J.qMax = qRecarga(id);
  J.qFlash = 0.4;
  if (id === 'bloquear') {
    J.bloqueio += Math.round(v);
    J.grito = 'CONTATO BLOQUEADO!'; J.gritoTempo = 1.2;
    sequencia([330, 247], 0.08, 'triangle', 0.1);
  } else if (id === 'ligacao') {
    for (const e of J.inimigos) if (!e.fora && e.proj !== 'caixa') e.atordoado = v;
    J.ligacaoT = 1.8;
    sequencia([880, 0, 880, 0, 880, 0, 880], 0.07, 'square', 0.05);
    soltarPiada('Atende, Jackie... é a Antonella. De novo.');
  } else if (id === 'furia') {
    J.furia = v; J.recarregando = 0; J.municao = J.s.pente;
    J.grito = 'FÚRIA DO SOLTEIRO!'; J.gritoTempo = 1.2;
    sequencia([196, 262, 392, 523], 0.06, 'sawtooth', 0.08);
  } else if (id === 'oculos') {
    J.oculos = v;
    J.grito = 'ÓCULOS ESCUROS!'; J.gritoTempo = 1.2;
    sequencia([660, 880, 1320], 0.06, 'triangle', 0.09);
  } else if (id === 'visualizou') {
    for (const e of J.inimigos) {
      if (e.fora || e.proj === 'caixa') continue;
      e.atordoado = v;
      e.z = Math.min(1, e.z + (e.chefe ? 0.04 : 0.15));
    }
    J.grito = 'VISUALIZOU ✓✓'; J.gritoTempo = 1.4;
    sequencia([1200, 900], 0.1, 'sine', 0.1);
    soltarPiada('Visualizou às 14:32. Sem resposta. Que paz.');
  } else if (id === 'granada') {
    const m = alvoMira();
    J.granada = { x: m.x, y: m.y, t: 0.55, total: 0.55 };
    som(300, 0.3, 'sine', 0.1, 2);
  }
}

function levarBeijo(dano) {   // devolve true se o Bloquear Contato segurou o beijo
  if (J.bloqueio > 0) {
    J.bloqueio--;
    texto3d(W / 2, 430, 'BLOQUEADO!', '#b9a2ff', 34);
    som(500, 0.12, 'triangle', 0.1, 0.5);
    return true;
  }
  if (carta('blindado') && J.blindT <= 0) {
    J.blindT = 12;
    texto3d(W / 2, 430, 'CORAÇÃO BLINDADO!', '#ffcf4d', 34);
    som(700, 0.2, 'triangle', 0.1, 0.6);
    return true;
  }
  J.vida -= dano;
  J.levouBeijos++;
  perderCombo();
  return false;
}

function explodirGranada(g) {
  J.granada = null;
  abalar(0.5);
  J.efeitos.push({ tipo: 'explosao', x: g.x, y: g.y, vida: 0.25, r: 170 });
  som(90, 0.5, 'sawtooth', 0.16, 0.3);
  sequencia([1568, 1319, 1047, 1760], 0.04, 'triangle', 0.08);
  const cores = ['#a24bff', '#f0a6ff', '#fff', '#ffd86b', '#7b4dff', '#ff8cf5'];
  for (let i = 0; i < 40 && J.efeitos.length < 280; i++) {
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 380;
    J.efeitos.push({ tipo: 'estilhaco', x: g.x, y: g.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200,
      cor: cores[i % cores.length], vida: 0.5 + Math.random() * 0.6 });
  }
  const dano = J.s.danoBala * qValor('granada');
  for (const e of [...J.inimigos]) {
    if (e.fora || e.proj === 'caixa') continue;
    const p = projetar(e), cy = (p.topo + p.pe) / 2;
    if (Math.hypot(p.x - g.x, cy - g.y) < 170) ferir(e, dano, 'critico', { x: p.x, y: cy }, 'CONFETE!');
  }
}

// chamado todo quadro por atualizar()
function atualizarHabilidades(dt) {
  J.qRec -= dt;
  J.qFlash -= dt;
  J.oculos -= dt;
  J.ligacaoT -= dt;
  if (J.granada) {
    J.granada.t -= dt;
    if (J.granada.t <= 0) explodirGranada(J.granada);
  }
  // Bullet Time: batida grave enquanto dura e "swoosh" quando acaba
  if (J.lentidao > 0) {
    J.btAtivo = true;
    J.batida -= dt;
    if (J.batida <= 0) { som(55, 0.3, 'sine', 0.18, 0.5); J.batida = 0.75; }
  } else if (J.btAtivo) {
    J.btAtivo = false;
    som(1400, 0.35, 'sine', 0.07, 0.2);
  }
}

// ---------- desenho ----------
function desenharIcone(id, x, y, r, cor) {
  ctx.save();
  ctx.fillStyle = cor; ctx.strokeStyle = cor; ctx.lineWidth = Math.max(2, r * 0.18); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const poli = pts => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(x + a * r, y + b * r) : ctx.moveTo(x + a * r, y + b * r)); ctx.closePath(); ctx.fill(); };
  if (id === 'bloquear') poli([[-0.75, -0.7], [0.75, -0.7], [0.75, 0.05], [0, 0.95], [-0.75, 0.05]]);
  else if (id === 'ligacao') {
    ctx.beginPath(); ctx.roundRect(x - r * 0.4, y - r * 0.85, r * 0.8, r * 1.7, r * 0.15); ctx.fill();
    ctx.fillStyle = '#150d24'; ctx.fillRect(x - r * 0.28, y - r * 0.65, r * 0.56, r * 1.05);
    ctx.beginPath(); ctx.arc(x, y + r * 0.62, r * 0.12, 0, 7); ctx.fillStyle = '#150d24'; ctx.fill();
  } else if (id === 'furia') poli([[0.2, -1], [-0.55, 0.1], [-0.05, 0.1], [-0.3, 1], [0.6, -0.2], [0.05, -0.2]]);
  else if (id === 'oculos') {
    ctx.beginPath(); ctx.ellipse(x - r * 0.48, y, r * 0.44, r * 0.3, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.48, y, r * 0.44, r * 0.3, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - r * 0.1, y - r * 0.05); ctx.lineTo(x + r * 0.1, y - r * 0.05);
    ctx.moveTo(x - r * 0.92, y - r * 0.05); ctx.lineTo(x - r * 1.05, y - r * 0.25);
    ctx.moveTo(x + r * 0.92, y - r * 0.05); ctx.lineTo(x + r * 1.05, y - r * 0.25); ctx.stroke();
  } else if (id === 'visualizou') {
    ctx.beginPath();
    for (const dx of [-0.45, 0.2]) { ctx.moveTo(x + (dx - 0.45) * r, y); ctx.lineTo(x + (dx - 0.05) * r, y + r * 0.4); ctx.lineTo(x + (dx + 0.6) * r, y - r * 0.5); }
    ctx.stroke();
  } else if (id === 'granada') {
    ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.62, 0, 7); ctx.fill();
    ctx.fillRect(x - r * 0.2, y - r * 0.7, r * 0.4, r * 0.32);
    ctx.beginPath(); ctx.arc(x + r * 0.38, y - r * 0.62, r * 0.24, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

function desenharSlotQ() {
  if (!J.qId) return;
  const { x, y, r } = SLOT_Q, h = HQ[J.qId], pronto = J.qRec <= 0;
  circulo(x, y, r + 3, '#000a');
  circulo(x, y, r, '#150d24');
  desenharIcone(J.qId, x, y, r * 0.55, pronto ? h.cor : '#6d5a8a');
  if (!pronto) {   // relógio de recarga
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, J.qRec / J.qMax)); ctx.closePath(); ctx.fill();
    txt(String(Math.ceil(J.qRec)), x, y, 20, '#fff');
  }
  ctx.strokeStyle = pronto && Math.sin(relogio / 120) > 0 ? '#fff' : h.cor; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  circulo(x - r * 0.75, y + r * 0.75, 11, '#b14dff');
  txt('Q', x - r * 0.75, y + r * 0.75, 14, '#fff');
  if (J.qFlash > 0) { ctx.strokeStyle = `rgba(255,255,255,${J.qFlash * 2})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r + (0.4 - J.qFlash) * 60, 0, 7); ctx.stroke(); }
  if (J.bloqueio > 0) txt(`BLOQUEIOS ×${J.bloqueio}`, x, y - r - 16, 15, '#b9a2ff');
}

// marcas e efeitos que as habilidades põem em cima dos inimigos e da tela
function desenharEfeitosHab() {
  for (const e of J.inimigos) {
    if (e.fora || e.proj === 'caixa') continue;
    const p = projetar(e);
    if (e.atordoado > 0) {
      for (let i = 0; i < 3; i++) {
        const a = relogio / 200 + i * 2.1;
        circulo(p.x + Math.cos(a) * 22 * p.esc, p.topo - 6 + Math.sin(a) * 6, 4, '#ffd86b');
      }
    }
    if (J.oculos > 0 && !e.proj) {
      const cy = p.topo + (p.pe - p.topo) * 0.11, rr = 15 * p.esc + 6;
      ctx.strokeStyle = '#ff5cf0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, cy, rr, 0, 7);
      ctx.moveTo(p.x - rr * 1.4, cy); ctx.lineTo(p.x + rr * 1.4, cy); ctx.moveTo(p.x, cy - rr * 1.4); ctx.lineTo(p.x, cy + rr * 1.4); ctx.stroke();
    }
  }
  if (J.granada) {   // granada voando em arco
    const g = J.granada, k = 1 - g.t / g.total;
    const x = W * 0.62 + (g.x - W * 0.62) * k, y = H - 60 + (g.y - (H - 60)) * k - Math.sin(k * Math.PI) * 160;
    circulo(x, y, 9 - k * 3, '#f0a6ff'); circulo(x, y, 4, '#fff');
  }
}

function desenharLigacao() {
  if (J.ligacaoT <= 0) return;
  const a = Math.min(1, J.ligacaoT);
  ctx.save(); ctx.globalAlpha = a;
  caixa(W - 360, 290, 320, 110, '#000d', '#ff8cf5');
  const s = SPRITES.antonella;
  if (s.complete && s.naturalWidth) arte(s, W - 300, 296, 100);
  txt('ANTONELLA LIGANDO...', W - 160, 330, 16, '#ff8cf5');
  txt('Todo mundo atordoado!', W - 160, 362, 17, '#fff', 'center', 'normal');
  ctx.restore();
}
