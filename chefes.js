'use strict';

// Um chefe por fase. "agir" roda a cada quadro e devolve o multiplicador de avanço.
// vida = multiplicador sobre a vida de um inimigo comum da mesma fase.
const CHEFES = [
  { nome: 'TOURO SAFADÃO', dica: 'Ele para, raspa o pé e dispara. Descarregue enquanto ele está parado.',
    cor: '#b3261e', vida: 14, enfeite: 'chifres',
    agir(e, dt) {
      e.t -= dt;
      if (e.modo === 'correr') { if (e.t <= 0) { e.modo = 'parado'; e.t = 2.2; } return 7; }
      if (e.modo === 'preparar') {
        e.x += Math.sin(e.fase * 5) * dt * 0.5;
        if (e.t <= 0) { e.modo = 'correr'; e.t = 0.55; }
        return 0;
      }
      if (e.t <= 0) { e.modo = 'preparar'; e.t = 0.9; fala(e, 'MUUUU, GOSTOSO!'); }
      return 0.4;
    } },
  { nome: 'O SERESTEIRO', dica: 'Cada música chama mais gente. Acabe com o show.',
    cor: '#1f7a8c', vida: 15, enfeite: 'violao',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = 4.5;
        fala(e, '♪ Chega mais, meu bem ♪');
        for (let i = 0; i < 3; i++) invocar(e, i - 1);
      }
      return 0.7;
    } },
  { nome: 'ANTONELLA, A EX', sprite: 'antonella', dica: 'Some e reaparece onde você menos espera. Como toda ex.',
    cor: '#6d1f6d', vida: 15, enfeite: 'celular',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = 1.7;
        e.x = (e.r() - 0.5) * 1.6;
        e.z = Math.min(0.95, Math.max(0.12, e.z + (e.r() - 0.55) * 0.22));
        som(900, 0.15, 'sine', 0.07, 0.3);
        if (e.r() < 0.4) fala(e, 'Oi, sumido...');
      }
      return 0.8;
    } },
  { nome: 'O MAROMBEIRO', dica: 'Quando flexiona, fica imune. Espere o escudo cair.',
    cor: '#d98b1f', vida: 16, enfeite: 'halter',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.escudo = !e.escudo;
        e.t = e.escudo ? 2.2 : 3;
        if (e.escudo) fala(e, 'OLHA ESSE SHAPE!');
      }
      return e.escudo ? 0.5 : 1;
    } },
  { nome: 'DAKRY EM DOBRO', sprite: 'dakry_corvo', dica: 'Só um é de verdade. Os clones caem rápido.',
    cor: '#2f9e57', vida: 17, enfeite: 'laco',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = 5.5;
        fala(e, 'Qual de nós você quer?');
        for (let i = J.inimigos.filter(o => o.clone).length; i < 3; i++) {
          J.inimigos.push({ ...e, clone: true, chefe: true, hp: e.max * 0.06, max: e.max * 0.06, sprite: e.sprite,
            x: (e.r() - 0.5) * 1.7, z: Math.min(1, e.z + e.r() * 0.15), vel: e.vel * 0.8, fora: 0,
            r: JACKIE.rng(Math.floor(e.r() * 4294967296)) });
        }
        e.x = (e.r() - 0.5) * 1.7;
      }
      return 0.8;
    } },
  { nome: 'MEDUSA CUPIDA', sprite: 'demonio', dica: 'Atire nas flechas antes que acertem você.',
    cor: '#e0457b', vida: 17, enfeite: 'asas',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = 1.9;
        lancar(e, 'flecha');
      }
      return e.z < 0.55 ? 0.1 : 0.8;
    } },
  { nome: 'MEDUSA VIÚVA-NEGRA', sprite: 'aranha', dica: 'Se você parar de acertar, ela se cura.',
    cor: '#2456b8', vida: 17, enfeite: 'microfone',
    agir(e, dt) {
      e.t -= dt;
      e.semLevar += dt;
      if (e.semLevar > 1 && e.hp < e.max) {
        e.hp = Math.min(e.max, e.hp + e.max * 0.07 * dt);
        if (e.t <= 0) { e.t = 1.5; fala(e, 'Cai na minha teia, amor...'); }
      }
      return 0.85;
    } },
  { nome: 'MEDUSA GHOSTING', sprite: 'mascara', dica: 'Fica invisível. A barra de vida entrega onde ela está.',
    cor: '#9fb4c7', vida: 17, enfeite: 'lencol',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.invisivel = !e.invisivel;
        e.t = e.invisivel ? 2.8 : 2;
        if (e.invisivel) fala(e, 'visto por último...');
      }
      return e.invisivel ? 1.3 : 0.6;
    } },
  { nome: 'A FUSÃO', sprite: 'fusao', dica: 'Medusa + Dakry. O clarão te cega: memorize onde cada um estava.',
    cor: '#3a3a46', vida: 18, enfeite: 'camera',
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = 4.2;
        J.clarao = 1.4;
        fala(e, 'AGORA SOMOS DOIS TE AMANDO!');
        som(1800, 0.3, 'sine', 0.08, 0.2);
        invocar(e, e.r() < 0.5 ? -1 : 1);
      }
      return 0.75;
    } },
  { nome: 'MEDUSA, A RAINHA NOIVA', sprite: 'rainha', dica: 'Invoca padrinhos, joga buquês e, ferida, avança com tudo.',
    cor: '#f4f0fa', vida: 34, enfeite: 'veu',
    agir(e, dt) {
      e.t -= dt;
      const furia = e.hp < e.max * 0.4;
      if (e.t <= 0) {
        e.t = furia ? 2.2 : 3;
        e.ataque = (e.ataque || 0) + 1;
        if (e.ataque % 2) { lancar(e, 'buque'); lancar(e, 'buque'); fala(e, 'PEGA O BUQUÊ!'); }
        else { invocar(e, -1); invocar(e, 1); fala(e, 'PADRINHOS, SEGUREM ELE!'); }
      }
      return furia ? 1.7 : 0.9;
    } },
];

function fala(e, texto) {
  const p = projetar(e);
  J.efeitos.push({ tipo: 'texto', x: p.x, y: Math.max(130, p.topo - 30), t: texto, cor: '#e9d4ff', tam: 22, vida: 1.4 });
}

function invocar(chefe, lado) {
  if (J.inimigos.length > 14) return;
  const e = criarInimigo(false, chefe.r);
  e.x = Math.max(-0.95, Math.min(0.95, chefe.x + lado * 0.3));
  e.z = Math.min(1, chefe.z + 0.08);
  e.hp = e.max = e.max * 0.6;
}

function lancar(chefe, tipo) {
  const hp = 10 + forca() * 2;
  J.inimigos.push({
    proj: tipo, x: chefe.x + (chefe.r() - 0.5) * 0.5, z: chefe.z, vx: 0, troca: 9,
    hp, max: hp, vel: 0.3 + forca() * 0.006, fase: 0, lento: 0, fora: 0, atingido: 0,
  });
}

function desenharEnfeite(ctx, tipo, tempo) {
  const circ = (x, y, r, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const ret = (x, y, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(x, y, w, h); };
  const poli = (pts, cor) => {
    ctx.fillStyle = cor; ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.fill();
  };
  if (tipo === 'chifres') {
    for (const s of [-1, 1]) poli([[s * 18, -172], [s * 52, -188], [s * 56, -212], [s * 40, -192], [s * 14, -182]], '#efe3c2');
    circ(0, -143, 8, '#d9a066'); circ(-3, -143, 2, '#222'); circ(3, -143, 2, '#222');
  } else if (tipo === 'violao') {
    circ(-8, -80, 20, '#b8732e'); circ(12, -95, 15, '#b8732e'); circ(0, -86, 6, '#3a2410');
    ctx.strokeStyle = '#5a3318'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(14, -98); ctx.lineTo(52, -128); ctx.stroke();
  } else if (tipo === 'celular') {
    ret(36, -128, 20, 34, '#111'); ret(39, -124, 14, 24, '#7fd4ff'); circ(54, -128, 7, '#ff2d2d');
  } else if (tipo === 'halter') {
    ret(-62, -100, 124, 7, '#9aa0ab');
    for (const s of [-1, 1]) { ret(s * 58 - 8, -116, 16, 40, '#1a1a20'); circ(s * 30, -118, 13, '#d9a066'); }
  } else if (tipo === 'laco') {
    poli([[0, -184], [-24, -200], [-24, -174]], '#ffd24a'); poli([[0, -184], [24, -200], [24, -174]], '#ffd24a'); circ(0, -184, 7, '#e0a51f');
  } else if (tipo === 'asas') {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++)
      circ(s * (42 + i * 13), -130 - i * 9 + Math.sin(tempo * 6) * 5, 15 - i * 2, 'rgba(255,255,255,0.85)');
  } else if (tipo === 'microfone') {
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -158, 28, -0.2, 1.2); ctx.stroke();
    circ(11, -140, 5, '#111'); poli([[-6, -128], [6, -128], [9, -80], [0, -70], [-9, -80]], '#c9202c');
  } else if (tipo === 'lencol') {
    ctx.globalAlpha *= 0.7;
    poli([[-32, -168], [0, -196], [32, -168], [44, -30], [22, -48], [0, -28], [-22, -48], [-44, -30]], '#eef4ff');
    circ(-10, -158, 6, '#223'); circ(10, -158, 6, '#223');
  } else if (tipo === 'camera') {
    ret(-24, -112, 48, 32, '#111'); circ(0, -96, 12, '#444'); circ(0, -96, 7, '#6cc4ff'); ret(10, -122, 12, 10, '#fffbe0');
  } else if (tipo === 'veu') {
    poli([[0, -196], [54, -70], [30, -70], [0, -180], [-30, -70], [-54, -70]], 'rgba(255,255,255,0.5)');
    for (let i = -2; i <= 2; i++) circ(i * 10, -184 + Math.abs(i) * 3, 6, '#ff8ac2');
  }
}
