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
    tocar('q_bloquear');
  } else if (id === 'ligacao') {
    for (const e of J.inimigos) if (!e.fora && e.proj !== 'caixa') e.atordoado = v;
    J.ligacaoT = 1.8;
    tocar('q_ligacao');
    soltarPiada('Atende, Jackie... é a Antonella. De novo.');
  } else if (id === 'furia') {
    J.furia = v; J.recarregando = 0; J.municao = J.s.pente;
    J.grito = 'FÚRIA DO SOLTEIRO!'; J.gritoTempo = 1.2;
    tocar('q_furia');
  } else if (id === 'oculos') {
    J.oculos = v;
    J.grito = 'ÓCULOS ESCUROS!'; J.gritoTempo = 1.2;
    tocar('q_oculos');
  } else if (id === 'visualizou') {
    for (const e of J.inimigos) {
      if (e.fora || e.proj === 'caixa') continue;
      e.atordoado = v;
      e.z = Math.min(1, e.z + (e.chefe ? 0.04 : 0.15));
    }
    J.grito = 'VISUALIZOU ✓✓'; J.gritoTempo = 1.4;
    tocar('q_visualizou');
    soltarPiada('Visualizou às 14:32. Sem resposta. Que paz.');
  } else if (id === 'granada') {
    const m = alvoMira();
    J.granada = { x: m.x, y: m.y, t: 0.55, total: 0.55 };
    tocar('q_granada');
  }
}

function levarBeijo(dano) {   // devolve true se o Bloquear Contato segurou o beijo
  if (J.bloqueio > 0) {
    J.bloqueio--;
    texto3d(W / 2, 430, 'BLOQUEADO!', '#b9a2ff', 34);
    tocar('bloqueado');
    return true;
  }
  if (carta('blindado') && J.blindT <= 0) {
    J.blindT = 12;
    texto3d(W / 2, 430, 'CORAÇÃO BLINDADO!', '#ffcf4d', 34);
    tocar('blindado');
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
  tocar('confete');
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
    if (J.batida <= 0) { tocar('bt_batida'); J.batida = 0.75; }
  } else if (J.btAtivo) {
    J.btAtivo = false;
    tocar('bt_sai');
  }
}

// ---------- desenho ----------
function desenharSlotQ() {
  if (!J.qId) return;
  const { x, y, r } = SLOT_Q, h = HQ[J.qId], pronto = J.qRec <= 0;
  circulo(x, y, r + 3, '#000a');
  circulo(x, y, r, '#150d24');
  icone(J.qId, x, y, r * 1.3, !pronto);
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
