'use strict';

// Cartas que agem sozinhas ou depois de um acerto: ricochete, balas divididas, drone, corações, fantasma e raios.
// Os alvos são sempre escolhidos por distância (sem sorteio), para a mesma semente dar o mesmo resultado.
const emJogo = e => !e.fora && e.proj !== 'caixa';
const centroDe = e => { const p = projetar(e); return { x: p.x, y: e.proj ? p.pe - 100 * p.esc : (p.topo + p.pe) / 2 }; };

function tracar(a, b, cor, vida = 0.15) {
  J.efeitos.push({ tipo: 'raio', x: a.x, y: a.y, x2: b.x, y2: b.y, vida, cor });
}

function maisPertoDe(ponto, fora) {
  let melhor = null, dist = 1e9;
  for (const e of J.inimigos) {
    if (!emJogo(e) || fora.includes(e)) continue;
    const c = centroDe(e), d = Math.hypot(c.x - ponto.x, c.y - ponto.y);
    if (d < dist) { dist = d; melhor = e; }
  }
  return melhor && { e: melhor, d: dist };
}

// pula de um inimigo para o outro, sempre para o mais perto que ainda não levou
function ricochetear(origem, ja, saltos, dano) {
  let ponto = origem;
  for (let i = 0; i < saltos; i++) {
    const alvo = maisPertoDe(ponto, ja);
    if (!alvo) return;
    const c = centroDe(alvo.e);
    tracar(ponto, c, '#9dffcf');
    ja.push(alvo.e);
    ferir(alvo.e, dano);
    ponto = c;
  }
}

// chamado depois de um tiro (ou explosão) que acertou alguém
function cartasNoAcerto(alvos, ponto) {
  if (!J.infinito) return;
  if (carta('ricochete')) ricochetear(ponto, [...alvos], carta('ricochete'), J.s.danoTiro * 0.5 * danoDaPartida());
  if (carta('divide')) {
    const ja = [...alvos];
    for (let i = 0; i < 2 * carta('divide'); i++) {
      const alvo = maisPertoDe(ponto, ja);
      if (!alvo || alvo.d > 280) break;
      ja.push(alvo.e);
      tracar(ponto, centroDe(alvo.e), '#ffd86b', 0.1);
      ferir(alvo.e, J.s.danoTiro * 0.3 * danoDaPartida());
    }
  }
}

const posDrone = i => ({ x: W / 2 + [0, -250, 250][i] + Math.sin(relogio / 700 + i * 2) * 60, y: 235 + Math.sin(relogio / 430 + i) * 14 });
const tempoCoracao = () => carta('blindado') ? 5 : 10;

function atualizarCartas(dt) {
  if (carta('drone')) {
    J.droneT -= dt;
    if (J.droneT <= 0) {
      const alvos = J.inimigos.filter(emJogo).sort((a, b) => a.z - b.z), grupo = carta('esquadrao');
      if (alvos.length) {
        J.droneT = 0.8;
        som(1500, 0.05, 'triangle', 0.03, 0.4);
        const dano = J.s.danoBala * (0.8 + 0.6 * carta('drone')) * danoDaPartida();
        for (let i = 0; i < (grupo ? 3 : 1); i++) {
          const e = alvos[i % alvos.length];
          if (e.fora) continue;
          const c = centroDe(e);
          tracar(posDrone(i), c, '#ff8cf5');
          ferir(e, dano);
          if (grupo) ricochetear(c, [e], 2, dano * 0.5);
        }
      }
    }
  }
  // corações: gastam um para dar fora em quem ia encostar
  const total = carta('coracoes');
  if (total) {
    if (J.coracoes < total) {
      J.coracaoT -= dt;
      if (J.coracaoT <= 0) { J.coracoes++; J.coracaoT = tempoCoracao(); som(880, 0.1, 'sine', 0.06, 1.3); }
    } else J.coracaoT = tempoCoracao();
    for (const e of J.inimigos) {
      if (!J.coracoes) break;
      if (!emJogo(e) || e.z > 0.07) continue;
      J.coracoes--;
      const c = centroDe(e);
      estilhacar(c.x, Math.min(H - 120, c.y), 10);
      som(330, 0.2, 'triangle', 0.1, 1.8);
      if (e.chefe && !e.clone) { ferir(e, e.max * 0.04); e.z = Math.max(e.z, 0.4); }
      else { e.escudo = false; ferir(e, e.hp + 1); }
    }
  }
  if (carta('blindado')) J.blindT -= dt;
  if (carta('fantasma')) {
    J.fantasmaT -= dt;
    const perto = J.fantasmaT <= 0 ? J.inimigos.filter(e => emJogo(e) && !e.proj && e.z < 0.45) : [];
    if (perto.length) {
      J.fantasmaT = 11 - 2 * carta('fantasma');
      J.fantasmaV = 1;
      for (const e of perto) e.z = Math.min(1, e.z + (e.chefe ? 0.08 : 0.2 + 0.05 * carta('fantasma')));
      sequencia([880, 740, 587], 0.12, 'sine', 0.08);
    }
  }
  J.fantasmaV -= dt;
  if (carta('tempestade')) {
    J.raioT -= dt;
    const alvos = J.raioT <= 0 ? J.inimigos.filter(emJogo).sort((a, b) => a.z - b.z).slice(0, 4) : [];
    if (alvos.length) {
      J.raioT = 1.1;
      som(90, 0.25, 'sawtooth', 0.07, 0.5);
      for (const e of alvos) {
        const c = centroDe(e);
        tracar({ x: c.x + 40, y: 0 }, c, '#e58bff', 0.2);
        ferir(e, J.s.danoBala * 4 * danoDaPartida());
      }
    }
  }
}

// ---------- desenho ----------
function desenharCupido(x, y) {
  const bate = Math.sin(relogio / 50) * 8;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const l of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + l * 24, y - 6, 17, 7, l * (-0.4 + bate * 0.03), 0, 7); ctx.fill(); }
  circulo(x, y, 14, '#5b2a86'); circulo(x, y, 9, '#ff8cf5');
  coracao(x, y, 6, '#fff');
  ret(x - 2, y + 12, 4, 10, '#b6bac8');
}

function desenharCartasAtivas() {
  if (!J.infinito) return;
  if (carta('drone')) for (let i = 0; i < (carta('esquadrao') ? 3 : 1); i++) { const p = posDrone(i); desenharCupido(p.x, p.y); }
  for (let i = 0; i < J.coracoes; i++) {
    const a = relogio / 600 + i * Math.PI * 2 / J.coracoes;
    coracao(W / 2 + Math.cos(a) * 330, H - 95 + Math.sin(a) * 45, 17 + Math.sin(a) * 4, carta('blindado') ? '#ffcf4d' : '#d63dff');
  }
  if (J.fantasmaV > 0) {
    const k = 1 - J.fantasmaV, x = -100 + k * (W + 200), y = 400 + Math.sin(k * 12) * 25;
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#e9dcff';
    ctx.beginPath(); ctx.arc(x, y, 55, Math.PI, 0); ctx.lineTo(x + 55, y + 100);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x + 41 - i * 27.5, y + (i % 2 ? 118 : 75), x + 27.5 - i * 27.5, y + 100);
    ctx.closePath(); ctx.fill();
    circulo(x - 18, y, 8, '#2a0845'); circulo(x + 18, y, 8, '#2a0845');
    txt('a gente precisa conversar...', x, y - 80, 22, '#fff');
    ctx.restore();
  }
}
