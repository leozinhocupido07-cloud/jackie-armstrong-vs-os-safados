'use strict';

// Um chefe por fase. "agir" roda a cada quadro e devolve o multiplicador de avanço.
// vida = multiplicador sobre a vida de um inimigo comum da mesma fase.
const CHEFES = [
  { nome: 'TOURO SAFADÃO', dica: 'Ele para, raspa o pé e dispara. Descarregue enquanto ele está parado.',
    cor: '#b3261e', vida: 14, figura: 'touro',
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
    cor: '#1f7a8c', vida: 15, figura: 'seresteiro',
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
    cor: '#6d1f6d', vida: 15,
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
    cor: '#d98b1f', vida: 16, figura: 'marombeiro',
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
    cor: '#2f9e57', vida: 17,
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
    cor: '#e0457b', vida: 17,
    agir(e, dt) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = 1.9;
        lancar(e, 'flecha');
      }
      return e.z < 0.55 ? 0.1 : 0.8;
    } },
  { nome: 'MEDUSA VIÚVA-NEGRA', sprite: 'aranha', dica: 'Se você parar de acertar, ela se cura.',
    cor: '#2456b8', vida: 17,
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
    cor: '#9fb4c7', vida: 17,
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
    cor: '#3a3a46', vida: 18,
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
    cor: '#f4f0fa', vida: 34,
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
  const hp = tipo === 'beijo' ? 4 + forca() : 10 + forca() * 2;
  J.inimigos.push({
    proj: tipo, x: chefe.x + (chefe.r() - 0.5) * 0.5, z: chefe.z, vx: 0, troca: 9,
    hp, max: hp, vel: 0.3 + forca() * 0.006, fase: 0, lento: 0, fora: 0, atingido: 0,
  });
}
