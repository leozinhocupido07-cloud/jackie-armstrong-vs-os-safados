'use strict';

// Cenários desenhados uma vez só e guardados em cache.
const CENARIOS = {};
const TEMAS = [
  { nome: 'cidade',    ceu: ['#05030f', '#1d1045', '#6a2a8e'], chao: ['#2a1c38', '#08060d'], lua: '#f3eaff', neon: '#a24bff' },
  { nome: 'cemiterio', ceu: ['#04020c', '#1a1038', '#4d3a85'], chao: ['#1f1a30', '#07050c'], lua: '#ded4ff', neon: '#8f6bff' },
  { nome: 'boate',     ceu: ['#12001c', '#3d005e', '#a224c9'], chao: ['#2b0a40', '#0a0212'], lua: '#f0d1ff', neon: '#d63dff' },
  { nome: 'igreja',    ceu: ['#0c0416', '#33124f', '#8a3fb8'], chao: ['#261234', '#09040f'], lua: '#ead6ff', neon: '#c07bff' },
];
const temaDaFase = n => n % 10 === 0 || n === 25 ? 3 : Math.floor((n - 1) / 3) % 4;

function criarCenario(indice) {
  const t = TEMAS[indice];
  const c = document.createElement('canvas');
  c.width = 1280; c.height = 720;
  const g = c.getContext('2d');
  let semente = 7 + indice * 101;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const H0 = 258;

  const bloco = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  const poli = (pts, cor) => {
    g.fillStyle = cor; g.beginPath();
    pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.fill();
  };
  const brilho = (x, y, r, cor, alfa = 1) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, cor); rg.addColorStop(1, 'transparent');
    g.globalAlpha = alfa; bloco(x - r, y - r, r * 2, r * 2, rg); g.globalAlpha = 1;
  };

  const ceu = g.createLinearGradient(0, 0, 0, H0);
  t.ceu.forEach((cor, i) => ceu.addColorStop(i / 2, cor));
  bloco(0, 0, 1280, H0, ceu);
  for (let i = 0; i < 220; i++) bloco(rnd() * 1280, rnd() * 190, rnd() * 2 + 0.5, rnd() * 2 + 0.5, `rgba(255,255,255,${rnd() * 0.8})`);
  brilho(960, 100, 170, t.lua, 0.35);
  g.fillStyle = t.lua; g.beginPath(); g.arc(960, 100, 46, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.08)';
  for (const [x, y, r] of [[945, 86, 11], [975, 112, 8], [972, 82, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  // duas camadas de prédios ao longe
  for (const [cor, alto, janela] of [['#1b1230', 150, 0.1], ['#0c0816', 105, 0.22]]) {
    for (let x = -10; x < 1280;) {
      const w = 40 + rnd() * 70, h = 35 + rnd() * alto;
      bloco(x, H0 - h, w, h, cor);
      for (let jy = H0 - h + 8; jy < H0 - 10; jy += 13)
        for (let jx = x + 6; jx < x + w - 8; jx += 12)
          if (rnd() < janela) bloco(jx, jy, 4, 6, rnd() < 0.7 ? '#d9a8ff' : t.neon);
      x += w + rnd() * 8;
    }
  }

  const chao = g.createLinearGradient(0, H0, 0, 720);
  chao.addColorStop(0, t.chao[0]); chao.addColorStop(1, t.chao[1]);
  bloco(0, H0, 1280, 462, chao);
  // rua em perspectiva
  poli([[560, H0], [720, H0], [1260, 720], [20, 720]], 'rgba(0,0,0,0.45)');
  g.strokeStyle = t.neon; g.lineWidth = 3;
  g.globalAlpha = 0.6;
  g.beginPath(); g.moveTo(560, H0); g.lineTo(20, 720); g.moveTo(720, H0); g.lineTo(1260, 720); g.stroke();
  g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const a = i / 9, y = H0 + a * a * 460, h = 6 + a * 40, w = 2 + a * 12;
    poli([[640 - w / 3, y], [640 + w / 3, y], [640 + w, y + h], [640 - w, y + h]], 'rgba(255,255,255,0.14)');
  }
  for (let i = 0; i < 900; i++) {
    const y = H0 + rnd() * 460;
    bloco(rnd() * 1280, y, 1 + rnd() * 3, 1, `rgba(255,255,255,${rnd() * 0.07})`);
  }
  // poças refletindo o neon
  for (let i = 0; i < 7; i++) {
    const x = 220 + rnd() * 840, y = 340 + rnd() * 340;
    g.fillStyle = t.neon; g.globalAlpha = 0.09;
    g.beginPath(); g.ellipse(x, y, 30 + rnd() * 80, 6 + rnd() * 10, 0, 0, 7); g.fill();
    g.globalAlpha = 1;
  }

  // objetos nas laterais, do fundo para a frente
  for (let i = 1; i <= 6; i++) {
    const a = i / 6, esc = 0.25 + a * a * 1.2, y = H0 + 8 + a * a * 330;
    for (const lado of [-1, 1]) {
      const x = 640 + lado * (130 + a * a * 520);
      g.save(); g.translate(x, y); g.scale(esc * lado, esc);
      if (t.nome === 'cemiterio') {
        g.fillStyle = '#625a7a';
        g.beginPath(); g.roundRect(0, -75, 56, 75, [28, 28, 3, 3]); g.fill();
        bloco(8, -52, 40, 5, '#2e2940'); bloco(8, -38, 30, 4, '#2e2940');
        bloco(80, -120, 10, 120, '#423a58'); bloco(62, -98, 46, 10, '#423a58');
      } else if (t.nome === 'igreja') {
        bloco(10, -200, 44, 200, '#4f3a6b'); bloco(0, -214, 64, 16, '#6b508a'); bloco(0, -14, 64, 14, '#6b508a');
        g.fillStyle = '#f4e9ee';
        for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(12 + rnd() * 40, -218 - rnd() * 22, 9, 0, 7); g.fill(); }
        brilho(32, -232, 40, '#d9a8ff', 0.6);
      } else if (t.nome === 'boate') {
        bloco(0, -190, 70, 190, '#17061f');
        for (const [cy, r] of [[-150, 18], [-95, 28], [-35, 22]]) {
          g.fillStyle = '#000'; g.beginPath(); g.arc(35, cy, r, 0, 7); g.fill();
          g.strokeStyle = t.neon; g.lineWidth = 3; g.stroke();
        }
      } else {
        bloco(20, -230, 9, 230, '#15101d'); bloco(-14, -230, 40, 8, '#15101d');
        brilho(-12, -218, 55, '#c58bff', 0.85);
        bloco(-22, -226, 20, 7, '#f0e0ff');
        brilho(-12, -4, 60, '#c58bff', 0.18);
      }
      g.restore();
    }
  }
  // neblina no horizonte e escurecimento das bordas
  const nev = g.createLinearGradient(0, H0 - 40, 0, H0 + 70);
  nev.addColorStop(0, 'transparent'); nev.addColorStop(0.4, t.ceu[2]); nev.addColorStop(1, 'transparent');
  g.globalAlpha = 0.45; bloco(0, H0 - 40, 1280, 110, nev); g.globalAlpha = 1;
  const v = g.createRadialGradient(640, 360, 300, 640, 360, 780);
  v.addColorStop(0, 'transparent'); v.addColorStop(1, 'rgba(0,0,0,0.65)');
  bloco(0, 0, 1280, 720, v);
  return c;
}

function desenharCenario(ctx, indice, tempo) {
  CENARIOS[indice] = CENARIOS[indice] || criarCenario(indice);
  ctx.drawImage(CENARIOS[indice], 0, 0);
  const t = TEMAS[indice];
  if (t.nome === 'boate') {
    ctx.globalAlpha = 0.09;
    for (let i = 0; i < 4; i++) {
      const x = 640 + Math.sin(tempo * 0.8 + i * 1.7) * 560;
      ctx.fillStyle = i % 2 ? '#ff3dbd' : '#7b4dff';
      ctx.beginPath(); ctx.moveTo(160 + i * 320, 0); ctx.lineTo(x - 70, 600); ctx.lineTo(x + 70, 600); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // partículas flutuando
    ctx.fillStyle = t.neon;
    for (let i = 0; i < 28; i++) {
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(tempo * 2 + i);
      ctx.fillRect((i * 197 + Math.sin(tempo + i) * 30) % 1280, 640 - ((tempo * 18 + i * 71) % 420), 3, 3);
    }
    ctx.globalAlpha = 1;
  }
}
