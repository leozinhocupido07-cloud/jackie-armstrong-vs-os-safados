'use strict';

// Combo, estilhaços, tremor de tela e caixas de poder.
const PODERES = {
  furia:  { nome: 'FÚRIA',    aviso: 'MUNIÇÃO INFINITA!',   cor: '#ff5cf0' },
  triplo: { nome: 'DANO x3',  aviso: 'DANO TRIPLO!',        cor: '#c04bff' },
  bomba:  { nome: 'BOMBA',    aviso: 'BOMBA DE ENERGIA!',   cor: '#8f6bff' },
  tempo:  { nome: 'TEMPO',    aviso: 'BULLET TIME PRONTO!', cor: '#dcb8ff' },
};

const multiplicador = () => Math.min(5, 1 + Math.floor(J.combo / 10));

function contarCombo(e) {
  J.combo++;
  J.comboTempo = 2.6;
  if (!J.desafio) save.recordeCombo = Math.max(save.recordeCombo || 0, J.combo);
  J.maiorCombo = Math.max(J.maiorCombo, J.combo);
  J.pontos += (e.chefe ? 10 : 1) * 10 * multiplicador();   // campanha e infinito: só pontos, sem dinheiro extra
  somAbate(J.combo);
  if (J.combo % 10 === 0) {
    const grito = ['BOA!', 'INSANO!', 'MONSTRO!', 'SOLTEIRÃO!', 'LENDÁRIO!'][Math.min(4, J.combo / 10 - 1)];
    J.grito = `${grito}  x${J.combo}`;
    J.gritoTempo = 1.3;
    J.tremor = 0.25;
    sequencia([523, 659, 784, 1047], 0.06, 'square', 0.06);
  }
}

function estilhacar(x, y, quantos) {
  if (J.efeitos.length > 260) return;
  for (let i = 0; i < quantos; i++) {
    const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 320;
    J.efeitos.push({ tipo: 'estilhaco', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150,
      cor: sorteia(['#a24bff', '#d63dff', '#f0a6ff', '#7b4dff']), vida: 0.4 + Math.random() * 0.4 });
  }
}

function soltarCaixa() {
  J.inimigos.push({
    proj: 'caixa', poder: escolhe(rndExtra, Object.keys(PODERES)),
    x: (rndExtra() - 0.5) * 1.2, z: 0.6, vx: 0, troca: 9,
    hp: 1, max: 1, vel: 0.085, fase: 0, lento: 0, fora: 0, atingido: 0,
  });
}

function ativarPoder(tipo) {
  if (tipo === 'tempo' && regra('semBT')) tipo = 'triplo';   // regra do dia sem Bullet Time
  const p = PODERES[tipo];
  J.grito = p.aviso;
  J.gritoTempo = 1.3;
  sequencia([392, 523, 784, 1047, 1319], 0.05, 'triangle', 0.1);
  if (tipo === 'furia') { J.furia = 8; J.recarregando = 0; J.municao = J.s.pente; }
  else if (tipo === 'triplo') J.triplo = 8;
  else if (tipo === 'tempo') J.energia = 100;
  else {
    J.tremor = 0.5;
    J.efeitos.push({ tipo: 'explosao', x: 640, y: 380, vida: 0.25 });
    for (const e of [...J.inimigos]) {
      if (e.fora || e.proj === 'caixa') continue;
      if (e.chefe && !e.clone) e.hp -= Math.min(e.hp - 1, e.max * 0.12);
      else { const q = projetar(e); estilhacar(q.x, (q.topo + q.pe) / 2, 8); ferir(e, e.hp + 1); }
    }
  }
}

function desenharCaixa(e, p) {
  const y = p.pe - 100 * p.esc + Math.sin(relogio / 150) * 6, r = 22 * p.esc + 10;
  const info = PODERES[e.poder];
  ctx.save();
  ctx.globalAlpha = e.fora ? 0.3 : 1;
  circulo(p.x, y, r * 1.7, 'rgba(240,166,255,0.28)');
  ctx.translate(p.x, y);
  ctx.rotate(Math.PI / 4 + Math.sin(relogio / 300) * 0.15);
  ret(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6, info.cor);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.strokeRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
  ctx.restore();
  txt(info.nome, p.x, y - r * 1.5 - 6, 18, '#fff');
}
