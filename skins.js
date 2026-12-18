'use strict';

// Skins: qual está equipada, cores das armas, do tiro, do fora e da mira.
const SKINS = JACKIE.dados.skins;
const temSkin = id => !!save.skins[id];
const PREVIA = { ativa: null };   // o álbum mostra uma skin sem equipar: { arma, tiro }
const skinEquipada = tipo => SKINS[PREVIA.ativa && tipo === 'tiro' ? PREVIA.ativa.tiro : save.equip[tipo]] || null;

function equipar(id, tipo, arma) {   // id vazio = visual padrão
  if (id && (!temSkin(id) || SKINS[id].tipo !== tipo || (SKINS[id].so && SKINS[id].so !== arma))) return false;
  if (tipo === 'arma') save.equip.arma[arma] = id; else save.equip[tipo] = id;
  gravar();
  return true;
}

// ---------- cores da arma na mão ----------
const PAL_PADRAO = {
  metal: ['#15161b', '#4b4e5a', '#8a8f9f', '#4b4e5a', '#15161b'],
  preto: ['#101115', '#2e3038', '#50535f', '#2e3038', '#101115'],
  madeira: ['#1f0f2b', '#4a2463', '#7d46a0', '#4a2463', '#1f0f2b'],
  detalhe: '#b14dff', pino: '#c58bff',
};
let PAL = PAL_PADRAO;   // desenharArma() troca a cada quadro

function tom(hex, k) {   // k < 1 escurece, k > 1 clareia
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)));
  return `rgb(${c.join()})`;
}
const cilindro = hex => [tom(hex, 0.25), tom(hex, 0.75), tom(hex, 1.45), tom(hex, 0.75), tom(hex, 0.25)];

const ANIMADAS = {
  lava(t) {
    const p = 0.5 + 0.5 * Math.sin(t * 3), q = 0.5 + 0.5 * Math.sin(t * 3 + 2);
    return ['#2a0703', `hsl(${8 + p * 18},95%,${28 + p * 14}%)`, `hsl(${30 + q * 18},100%,${50 + q * 18}%)`, `hsl(${8 + q * 18},95%,${28 + q * 14}%)`, '#2a0703'];
  },
  holo: t => [0, 1, 2, 3, 4, 5, 6].map(i => `hsl(${(t * 60 + i * 45) % 360},85%,${i % 6 ? 70 : 40}%)`),
  portal(t) {
    const p = (t * 0.4) % 1;   // faixa clara andando pela arma
    return [0, 1, 2, 3, 4, 5, 6].map(i => { const d = Math.abs(i / 6 - p), k = Math.max(0, 1 - Math.min(d, 1 - d) * 4); return `hsl(${272 + k * 38},90%,${14 + k * 62}%)`; });
  },
};

function paletaDe(id, t = relogio / 1000) {
  const s = SKINS[id];
  if (!s) return PAL_PADRAO;
  if (s.anima) { const f = ANIMADAS[s.anima](t); return { metal: f, preto: cilindro(tom2hex(s.base, 0.45)), madeira: f, detalhe: s.detalhe, pino: s.detalhe }; }
  if (!s.pal) s.pal = { metal: s.faixas || cilindro(s.base), preto: cilindro(tom2hex(s.base, 0.45)), madeira: s.faixas ? cilindro(tom2hex(s.base, 0.7)) : cilindro(tom2hex(s.base, 0.75)), detalhe: s.detalhe, pino: s.detalhe };
  return s.pal;
}
const tom2hex = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// ---------- cor do tiro ----------
function rgbDoTiro(padrao, skin = skinEquipada('tiro')) {
  if (!skin) return padrao;
  if (skin.rgb !== 'gira') return skin.rgb;
  const h = relogio / 80, c = i => Math.round(155 + 100 * Math.sin(h + i * 2.1));
  return `${c(0)},${c(1)},${c(2)}`;
}

// ---------- o que voa quando alguém leva um fora ----------
function efeitoFora(x, y, quantos) {
  const s = skinEquipada('fora');
  if (!s) { estilhacar(x, y, quantos); return; }
  if (J.efeitos.length > 260) return;
  for (let i = 0; i < Math.min(16, quantos); i++) {
    const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 300;
    J.efeitos.push({ tipo: 'glifo', t: s.glifos[i % s.glifos.length], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 190, tam: 18 + Math.random() * 14, vida: 0.6 + Math.random() * 0.4 });
  }
  if (s.raio) J.efeitos.push({ tipo: 'raio', x: x + 60, y: 0, x2: x, y2: y, vida: 0.2, cor: s.ganha ? '#ffcf4d' : '#b14dff' });
}

// ---------- mira ----------
function desenharFormaMira(id, x, y, k = 1) {
  const s = SKINS[id];
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.strokeStyle = ctx.fillStyle = s.cor; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  if (id === 'ponto') { ctx.arc(0, 0, 4, 0, 7); ctx.fill(); }
  else if (id === 'xis') { for (const d of [-1, 1]) { ctx.moveTo(-11, -11 * d); ctx.lineTo(-4, -4 * d); ctx.moveTo(4, 4 * d); ctx.lineTo(11, 11 * d); } ctx.stroke(); }
  else if (id === 'carente') { ctx.moveTo(0, 11); ctx.bezierCurveTo(-18, -2, -8, -14, 0, -5); ctx.bezierCurveTo(8, -14, 18, -2, 0, 11); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill(); }
  else if (id === 'estrela') { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 6 : 14; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill(); }
  else if (id === 'olho') { ctx.moveTo(-17, 0); ctx.quadraticCurveTo(0, -15, 17, 0); ctx.quadraticCurveTo(0, 15, -17, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 4 + Math.sin(relogio / 250), 0, 7); ctx.fill(); }
  else { ctx.arc(0, 2, 11, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-6, -14); ctx.lineTo(-3, -18); ctx.lineTo(3, -18); ctx.lineTo(6, -14); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 2, 2, 0, 7); ctx.fill(); }
  ctx.restore();
}

const SILHUETAS = {};
function silhueta(g) {   // o emoji todo em uma cor só, guardado
  if (!SILHUETAS[g]) {
    const c = document.createElement('canvas'), k = c.getContext('2d');
    c.width = c.height = 96;
    k.font = '72px "Trebuchet MS", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText(g, 48, 50);
    k.globalCompositeOperation = 'source-in'; k.fillStyle = '#2c2140'; k.fillRect(0, 0, 96, 96);
    SILHUETAS[g] = c;
  }
  return SILHUETAS[g];
}

// ---------- miniatura (álbum e baú). sombra = ainda não tem ----------
function desenharSkin(id, x, y, r, sombra = false) {
  const s = SKINS[id];
  ctx.save();
  if (s.tipo === 'arma') {
    const g = ctx.createLinearGradient(-1, -0.5, 1, 0.5);   // coordenadas do ícone, que vai de -1 a 1
    const cores = paletaDe(id).metal;
    cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c));
    if (!sombra) { ctx.shadowColor = s.detalhe; ctx.shadowBlur = 10; }
    desenharIconeArma('m16', x, y, r, sombra ? '#2c2140' : g);
  } else if (s.tipo === 'tiro') {
    if (sombra) ctx.globalAlpha = 0.5;
    clarao({ x, y }, r, sombra ? '60,45,90' : rgbDoTiro('', s), sombra ? '#2c2140' : '#fff', 12, true);
  } else if (s.tipo === 'fora') {
    s.glifos.forEach((g, i) => { const gx = x + (i - 1) * r * 0.75, gy = y + (i % 2 ? -r * 0.35 : r * 0.2); if (sombra) ctx.drawImage(silhueta(g), gx - r * 0.5, gy - r * 0.5, r, r); else txt(g, gx, gy, r * 0.75, '#fff'); });
  } else {
    if (sombra) ctx.globalAlpha = 0.2;
    desenharFormaMira(id, x, y, r / 19);
  }
  ctx.restore();
}
