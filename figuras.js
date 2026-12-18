'use strict';

// Personagens desenhados em código. Cada quadro da animação é pintado uma vez num canvas guardado;
// na partida só se copia a imagem. Coordenadas: (0,0) = chão entre os pés, para cima é negativo.
const FIGURAS = {};          // id: pintar({ passo, estado, variante, t }) — os chefes estão em figuras_chefes.js
const QUADROS = 8;
const FIG_K = 1.5;                                        // nitidez de cada quadro
const tamanhoDoQuadro = id => TIPOS[id] ? [250, 284] : [380, 326];   // os chefes são maiores e abrem mais os braços
const LINHA = '#12081c';
let g = null;                // contexto do quadro que está sendo pintado

// ---------- ferramentas de pintura ----------
const emHex = cor => cor[0] === '#' ? cor : '#' + cor.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('');
const claro = (cor, k = 1.35) => emHex(tom(cor, k)), escuro = (cor, k = 0.55) => emHex(tom(cor, k));

function volume(x0, y0, x1, y1, cor, forca = 1) {   // três tons: luz, cor, sombra
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, claro(cor, 1 + 0.28 * forca)); gr.addColorStop(0.42, cor); gr.addColorStop(1, escuro(cor, 1 - 0.55 * forca));
  return gr;
}

// d = caminho SVG. o: { luz: [x0,y0,x1,y1], linha, dobras: [caminhos escuros], brilhos: [caminhos claros], forca }
function forma(d, cor, o = {}) {
  const p = new Path2D(d);
  g.lineJoin = g.lineCap = 'round';
  if (o.linha !== 0) { g.strokeStyle = LINHA; g.lineWidth = o.linha || 5; g.stroke(p); }
  g.fillStyle = o.luz ? volume(...o.luz, cor, o.forca) : cor;
  g.fill(p);
  if (!o.dobras && !o.brilhos) return;
  g.save(); g.clip(p);
  for (const s of o.dobras || []) { g.strokeStyle = escuro(cor, 0.5); g.globalAlpha = 0.75; g.lineWidth = 2.4; g.stroke(new Path2D(s)); }
  for (const s of o.brilhos || []) { g.strokeStyle = claro(cor, 1.6); g.globalAlpha = 0.55; g.lineWidth = 2.6; g.stroke(new Path2D(s)); }
  g.restore();
}

const bola = (x, y, r, cor, o = {}) => oval(x, y, r, r, cor, o);
function oval(x, y, rx, ry, cor, o = {}) {
  g.beginPath(); g.ellipse(x, y, rx, ry, o.giro || 0, 0, 7);
  if (o.linha !== 0) { g.strokeStyle = LINHA; g.lineWidth = o.linha || 5; g.stroke(); }
  g.fillStyle = o.liso ? cor : volume(x - rx * 0.6, y - ry * 0.8, x + rx * 0.7, y + ry * 0.9, cor, o.forca);
  g.fill();
}

// braço ou perna: três pontos [x, y, raio]
function membro(a, b, c, cor, o = {}) {
  const casco = (p, q, folga) => {
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.PI / 2;
    g.beginPath();
    g.arc(p[0], p[1], p[2] + folga, ang + n, ang - n); g.arc(q[0], q[1], q[2] + folga, ang - n, ang + n); g.closePath();
  };
  for (const [p, q] of [[a, b], [b, c]]) { casco(p, q, 2.6); g.fillStyle = LINHA; g.fill(); }
  for (const [p, q] of [[a, b], [b, c]]) {
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), r = Math.max(p[2], q[2]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    let nx = Math.sin(ang), ny = -Math.cos(ang);
    if (nx + ny * 0.6 > 0) { nx = -nx; ny = -ny; }   // luz sempre de cima e da esquerda
    casco(p, q, 0); g.fillStyle = volume(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r, cor, o.forca); g.fill();
  }
}

function mao(x, y, r, pele, dedos = null) {
  bola(x, y, r, pele, { linha: 4 });
  if (dedos === null) return;   // dedos abertos na direção dada (radianos)
  for (let i = -1.5; i <= 1.5; i++) membro([x, y, r * 0.35], [x + Math.cos(dedos + i * 0.36) * r * 1.2, y + Math.sin(dedos + i * 0.36) * r * 1.2, r * 0.3], [x + Math.cos(dedos + i * 0.4) * r * 1.95, y + Math.sin(dedos + i * 0.4) * r * 1.95, r * 0.24], pele);
  oval(x, y, r * 0.92, r * 0.92, pele, { linha: 0 });
}

// perna vista de frente. s = passo de -1 a 1 (positivo: no ar, vindo para a frente)
function perna(lado, s, o) {
  const sobe = Math.max(0, s) * (o.sobe || 20), tras = Math.max(0, -s) * 5, x = lado * o.x, pe = -9 - sobe - tras;
  const jy = -o.alto * 0.52 - sobe * 0.9, jx = lado * (o.x + 2 + sobe * 0.12);
  const noAr = s > 0.25;
  if (o.sapato && noAr) sapato(x + lado * 2, pe + 2, o.pe || 12, o.sapato, lado, true);
  membro([lado * o.quadril, -o.alto, o.r], [jx, jy, o.r * 0.82], [x, pe - 5, o.r * (o.boca || 0.62)], o.cor);
  if (o.sapato && !noAr) sapato(x + lado * 2, pe + 2, o.pe || 12, o.sapato, lado, false);
  if (o.joelho) { g.strokeStyle = escuro(o.cor, 0.45); g.lineWidth = 2; g.beginPath(); g.arc(jx, jy - 3, o.r * 0.6, 0.5, 2.5); g.stroke(); }
}

function sapato(x, y, r, cor, lado, ponta) {
  if (ponta) { oval(x, y - 1, r * 0.95, r * 1.05, '#2a2430', { linha: 4 }); oval(x, y - 4, r * 0.72, r * 0.72, cor, { linha: 0 }); return; }   // sola aparecendo
  oval(x + lado * 2, y + 2, r * 1.14, r * 0.72, '#d9d2e2', { linha: 4 });
  oval(x + lado * 2, y - 1.5, r * 1.12, r * 0.76, cor, { linha: 0 });
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 5, r * 0.5, r * 0.25, 0, 3.4, 5.6); g.stroke();
}

function coracaoEm(x, y, r, cor, linha = 0) {
  const d = `M${x} ${y + r}C${x - r * 1.7} ${y - r * 0.2} ${x - r * 0.75} ${y - r * 1.35} ${x} ${y - r * 0.4}C${x + r * 0.75} ${y - r * 1.35} ${x + r * 1.7} ${y - r * 0.2} ${x} ${y + r}Z`;
  forma(d, cor, { linha });
}

// rosto de frente. o: { pele, cabelo, olho, barba, batom, sobrancelha, boca: 'riso'|'bico'|'dentes' }
function rosto(x, y, r, o, chora) {
  const s = (v, e) => v * r, P = (a, b) => `${(x + s(a)).toFixed(1)} ${(y + s(b)).toFixed(1)}`;
  for (const l of [-1, 1]) oval(x + l * r * 0.96, y + r * 0.1, r * 0.17, r * 0.27, o.pele, { linha: 4 });   // orelhas
  forma(`M${P(-0.94, -0.4)}C${P(-1, 0.35)} ${P(-0.72, 0.86)} ${P(-0.3, 1.1)}Q${P(0, 1.24)} ${P(0.3, 1.1)}C${P(0.72, 0.86)} ${P(1, 0.35)} ${P(0.94, -0.4)}C${P(0.8, -1.15)} ${P(-0.8, -1.15)} ${P(-0.94, -0.4)}Z`,
    o.pele, { luz: [x - r * 0.8, y - r * 0.7, x + r * 1.05, y + r * 1.1], forca: 0.8 });
  g.fillStyle = 'rgba(214,60,90,0.24)';   // bochechas
  for (const l of [-1, 1]) { g.beginPath(); g.ellipse(x + l * r * 0.58, y + r * 0.42, r * 0.24, r * 0.15, 0, 0, 7); g.fill(); }
  if (o.barba) forma(`M${P(-0.92, 0.12)}C${P(-0.92, 0.9)} ${P(-0.5, 1.4)} ${P(0, 1.46)}C${P(0.5, 1.4)} ${P(0.92, 0.9)} ${P(0.92, 0.12)}C${P(0.75, 0.5)} ${P(0.5, 0.42)} ${P(0, 0.44)}C${P(-0.5, 0.42)} ${P(-0.75, 0.5)} ${P(-0.92, 0.12)}Z`, o.barba, { linha: 2.5, luz: [x - r, y, x + r, y + r * 1.4], dobras: [`M${P(-0.45, 0.95)}L${P(-0.35, 1.3)}M${P(0.4, 0.95)}L${P(0.3, 1.3)}`] });
  // olhos
  for (const l of [-1, 1]) {
    const ex = x + l * r * 0.4, ey = y + r * 0.02;
    if (chora) {
      g.strokeStyle = LINHA; g.lineWidth = r * 0.11; g.beginPath(); g.arc(ex, ey - r * 0.04, r * 0.2, 0.35, 2.8); g.stroke();
      forma(`M${ex - r * 0.13} ${ey + r * 0.16}C${ex - r * 0.2} ${ey + r * 0.6} ${ex - r * 0.16} ${ey + r * 0.98} ${ex} ${ey + r * 0.98}C${ex + r * 0.16} ${ey + r * 0.98} ${ex + r * 0.2} ${ey + r * 0.6} ${ex + r * 0.13} ${ey + r * 0.16}Z`, '#6cc9ff', { linha: 2, luz: [ex - 4, ey, ex + 5, ey + r] });
    } else {
      oval(ex, ey, r * 0.27, r * 0.25, '#fbf4f2', { linha: 0, liso: true });
      coracaoEm(ex, ey + r * 0.02, r * 0.21, o.olho || '#d62a66');
      bola(ex - r * 0.08, ey - r * 0.08, r * 0.06, '#fff', { linha: 0, liso: true });
      g.strokeStyle = LINHA; g.lineWidth = r * (o.cilios ? 0.13 : 0.09); g.beginPath(); g.ellipse(ex, ey + r * 0.02, r * 0.29, r * 0.27, 0, 3.35, 6.08); g.stroke();
      if (o.cilios) { g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(ex + l * r * 0.26, ey - r * 0.08); g.lineTo(ex + l * r * 0.42, ey - r * 0.2); g.stroke(); }
    }
    g.strokeStyle = o.sobrancelha || o.cabelo; g.lineWidth = r * (o.cilios ? 0.1 : 0.15); g.beginPath();
    const c = chora ? -0.12 : 0.1;
    g.moveTo(ex - l * r * 0.2, y - r * (0.36 - c * 0.2 + (chora ? 0.14 : 0))); g.quadraticCurveTo(ex + l * r * 0.06, y - r * 0.52, ex + l * r * 0.3, y - r * (0.36 + c * 0.2)); g.stroke();
  }
  g.strokeStyle = escuro(o.pele, 0.55); g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(x + r * 0.03, y + r * 0.12); g.quadraticCurveTo(x + r * 0.17, y + r * 0.42, x - r * 0.04, y + r * 0.42); g.stroke();   // nariz
  // boca
  if (chora) { g.strokeStyle = LINHA; g.lineWidth = r * 0.1; g.beginPath(); g.arc(x, y + r * 0.94, r * 0.24, 3.6, 5.8); g.stroke(); }
  else if (o.boca === 'bico') { oval(x, y + r * 0.7, r * 0.15, r * 0.17, '#c83a5c', { linha: 2.5 }); oval(x, y + r * 0.7, r * 0.05, r * 0.06, LINHA, { linha: 0 }); }
  else {
    forma(`M${P(-0.34, 0.6)}Q${P(0, 0.7)} ${P(0.34, 0.6)}Q${P(0.24, 1)} ${P(0, 1)}Q${P(-0.24, 1)} ${P(-0.34, 0.6)}Z`, '#5a1226', { linha: r * 0.09 });
    forma(`M${P(-0.29, 0.63)}Q${P(0, 0.72)} ${P(0.29, 0.63)}L${P(0.24, 0.74)}Q${P(0, 0.82)} ${P(-0.24, 0.74)}Z`, '#fff', { linha: 0 });
    if (o.batom) { g.strokeStyle = o.batom; g.lineWidth = r * 0.08; g.stroke(new Path2D(`M${P(-0.34, 0.6)}Q${P(0, 0.7)} ${P(0.34, 0.6)}Q${P(0.24, 1)} ${P(0, 1)}Q${P(-0.24, 1)} ${P(-0.34, 0.6)}Z`)); }
  }
}

// luz ambiente roxa por cima de tudo, para combinar com o cenário e com as artes pintadas
function acabamento(alt, FIG_W, FIG_H) {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  let s = g.createLinearGradient(0, -alt, 0, 0);
  s.addColorStop(0, 'rgba(30,8,60,0)'); s.addColorStop(0.55, 'rgba(30,8,60,0.06)'); s.addColorStop(1, 'rgba(20,4,44,0.5)');
  g.fillStyle = s; g.fillRect(-FIG_W / 2, -FIG_H, FIG_W, FIG_H + 20);
  s = g.createLinearGradient(-70, 0, 75, 0);
  s.addColorStop(0, 'rgba(190,130,255,0.12)'); s.addColorStop(0.35, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(24,4,60,0.34)');
  g.fillStyle = s; g.fillRect(-FIG_W / 2, -FIG_H, FIG_W, FIG_H + 20);
  g.restore();
}

// ---------- quadros guardados ----------
const GUARDADOS = {};
function quadroDe(id, estado, n, variante) {
  const [FIG_W, FIG_H] = tamanhoDoQuadro(id);
  const chave = `${id}|${estado}|${n}|${variante}`;
  if (GUARDADOS[chave]) return GUARDADOS[chave];
  const c = document.createElement('canvas');
  c.width = FIG_W * FIG_K; c.height = FIG_H * FIG_K;
  const antes = g;
  g = c.getContext('2d');
  g.scale(FIG_K, FIG_K); g.translate(FIG_W / 2, FIG_H - 14);
  FIGURAS[id]({ passo: Math.sin(n / QUADROS * Math.PI * 2), t: n / QUADROS, estado, variante });
  acabamento(250, FIG_W, FIG_H);
  g = antes;
  return (GUARDADOS[chave] = c);
}

// desenha com os pés em (0,0) do ctx. escala: tamanho do desenho; aceso = levando tiro
function desenharFigura(id, estado, fase, variante, escala, aceso) {
  const n = estado === 'fora' ? 0 : ((Math.floor(fase / (Math.PI * 2) * QUADROS) % QUADROS) + QUADROS) % QUADROS;
  const c = quadroDe(id, estado, n, variante), [fw, fh] = tamanhoDoQuadro(id), w = fw * escala, h = fh * escala;
  ctx.drawImage(c, -w / 2, -h + 14 * escala, w, h);
  if (!aceso) return;
  const a = ctx.globalAlpha;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.7;
  ctx.drawImage(c, -w / 2, -h + 14 * escala, w, h);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
}

// ---------- os quatro comuns ----------
const PELES = ['#e8b48c', '#8d5a3a', '#c98d62'];

FIGURAS.emocionado = ({ passo: s, estado, variante: v }) => {
  const blusa = ['#d8433f', '#2f8fc4', '#e0a02c'][v], calca = ['#33456e', '#3a3540', '#4d3a2c'][v], pele = PELES[v], cab = ['#3a2014', '#17110f', '#a8692c'][v];
  const chora = estado === 'fora', y = -Math.abs(s) * 5;
  for (const l of s > 0 ? [1, -1] : [-1, 1]) perna(l, l * s, { x: 19, quadril: 13, alto: 104, r: 15, cor: calca, sapato: '#f1eef6', sobe: 34, pe: 13, joelho: true, boca: 0.66 });
  g.save(); g.translate(0, y);
  if (chora) for (const l of [-1, 1]) { membro([l * 31, -160, 12], [l * 43, -130, 10.5], [l * 30, -106, 9], blusa); mao(l * 29, -101, 8.5, pele); }
  else for (const l of [-1, 1]) { membro([l * 30, -162, 12.5], [l * 60, -150 + l * s * 5, 10.5], [l * 84, -176 + l * s * 9, 9], blusa); mao(l * 92, -183 + l * s * 9, 9, pele, l > 0 ? -0.8 : -2.35); }
  // moletom aberto com camiseta de coração
  forma('M-15-176C-36-174-42-158-38-140L-30-96Q0-86 30-96L38-140C42-158 36-174 15-176Z', '#efe9f5', { luz: [-30, -170, 34, -100] });
  coracaoEm(0, -136, 13, '#d62a66', 2);
  for (const l of [-1, 1]) forma(`M${l * 11}-178C${l * 34}-178 ${l * 44}-164 ${l * 40}-140L${l * 33}-92Q${l * 22}-87 ${l * 13}-91C${l * 22}-120 ${l * 20}-150 ${l * 11}-178Z`, blusa, { luz: l < 0 ? [-42, -170, -8, -100] : [10, -170, 44, -96], dobras: [`M${l * 36}-128Q${l * 26}-122 ${l * 20}-126M${l * 34}-108Q${l * 26}-102 ${l * 18}-106`] });
  forma('M-22-178Q0-160 22-178Q18-190 0-190Q-18-190-22-178Z', blusa, { luz: [-20, -190, 20, -165] });   // capuz
  oval(0, -181, 10, 11, pele, { linha: 4, forca: 1.2 });
  rosto(0, -204, 21, { pele, cabelo: cab }, chora);
  forma('M-22-206C-30-232-12-242-2-236C6-246 28-236 22-207C20-216 15-221 10-222C2-217-8-217-13-222C-18-219-20-213-22-206Z', cab, { luz: [-18, -238, 18, -208], brilhos: ['M-12-232Q-4-226 4-230M8-236Q16-230 18-222'] });
  if (!chora) for (const [a, b] of [[-31, -222], [31, -214]]) forma(`M${a} ${b}q-4 7 0 9q4-2 0-9Z`, '#8fdcff', { linha: 2 });   // suor de emoção
  g.restore();
};

FIGURAS.grude = ({ passo: s, estado, variante: v }) => {
  const la = ['#3f7d5a', '#7a3b6e', '#b5662f'][v], urso = ['#c58a55', '#e6a5bd', '#8fa6c9'][v], pele = PELES[(v + 2) % 3], cab = ['#2a1a12', '#6b3a1e', '#1b1512'][v];
  const chora = estado === 'fora', giro = s * 0.035;
  for (const l of s > 0 ? [1, -1] : [-1, 1]) perna(l, l * s, { x: 27, quadril: 22, alto: 92, r: 22, cor: '#3b3346', sapato: '#6a3f26', sobe: 13, pe: 16, boca: 0.7 });
  g.save(); g.rotate(giro);
  forma('M-24-190C-62-186-74-160-70-124L-60-72Q0-56 60-72L70-124C74-160 62-186 24-190Z', la, { luz: [-60, -180, 62, -80] });
  g.save(); g.clip(new Path2D('M-24-190C-62-186-74-160-70-124L-60-72Q0-56 60-72L70-124C74-160 62-186 24-190Z'));
  g.strokeStyle = claro(la, 1.5); g.globalAlpha = 0.55; g.lineWidth = 5; g.setLineDash([7, 6]);   // tricô
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-76, -158 + i * 34); g.quadraticCurveTo(0, -144 + i * 34, 76, -158 + i * 34); g.stroke(); }
  g.restore();
  oval(0, -187, 17, 13, pele, { linha: 4 });
  forma('M-22-188Q0-172 22-188L20-178Q0-162-20-178Z', escuro(la, 0.75), {});
  rosto(0, -212, 24, { pele, cabelo: cab, barba: cab }, chora);
  forma('M-25-214C-32-240-14-250 0-249C16-250 32-240 25-214C22-226 14-232 0-231C-14-232-22-226-25-214Z', cab, { luz: [-20, -248, 22, -216], brilhos: ['M-12-243Q0-238 12-243'] });
  // urso gigante
  for (const l of [-1, 1]) { oval(l * 23, -76, 15, 19, urso, { giro: l * 0.4 }); oval(l * 24, -71, 9, 10, claro(urso, 1.5), { linha: 0, giro: l * 0.4 }); }
  oval(0, -106, 34, 36, urso); oval(0, -100, 21, 23, claro(urso, 1.4), { linha: 0, forca: 0.5 });
  for (const l of [-1, 1]) { bola(l * 22, -171, 10, urso); bola(l * 22, -171, 5, claro(urso, 1.5), { linha: 0 }); }
  oval(0, -151, 28, 24, urso); oval(0, -143, 12, 9, claro(urso, 1.5), { linha: 0 });
  for (const l of [-1, 1]) { bola(l * 11, -156, 3.6, '#1a0f14', { linha: 0, liso: true }); bola(l * 11 - 1, -157.5, 1.2, '#fff', { linha: 0, liso: true }); }
  oval(0, -147, 4.5, 3.2, '#3a1d1a', { linha: 0 });
  forma('M0-128L-16-136L-15-120ZM0-128L16-136L15-120Z', '#d62a66', { linha: 4 }); bola(0, -128, 4.5, '#ff7aa8', { linha: 2 });
  // braços apertando o urso
  membro([-58, -164, 21], [-70, -116, 18], [-22, -101, 14], la); membro([58, -164, 21], [70, -112, 18], [20, -92, 14], la);
  mao(-12, -100, 12, pele); mao(10, -90, 12, pele);
  for (const [x, y] of [[-12, -100], [10, -90]]) { g.strokeStyle = escuro(pele, 0.6); g.lineWidth = 2; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(x - 6, y + i * 5); g.lineTo(x + 6, y + i * 5 + 1); g.stroke(); } }
  g.restore();
};

FIGURAS.saltitante = ({ passo: s, estado, variante: v }) => {
  const roupa = ['#8f3fd0', '#d8327c', '#1f9a94'][v], ouro = '#f2c24a', pele = ['#9a613e', '#eabb95', '#6e4329'][v], cab = ['#2a1520', '#c2542a', '#1c1218'][v];
  const chora = estado === 'fora', ar = estado === 'ar', agacha = estado === 'chao' ? 1 : 0, dy = agacha * 10;
  // calça boca de sino
  for (const l of [-1, 1]) {
    const pe = ar ? -34 : -8, jx = l * (ar ? 34 : 21 + agacha * 8), px = l * (ar ? 24 : 22), jy = ar ? -72 : -56 + dy * 0.4;
    oval(px + l * 3, pe + 4, 14, 8, ouro, { linha: 4 }); ret2(px - 11 + l * 3, pe + 3, 22, 7, '#7a4a16');
    membro([l * 13, -110 + dy, 16], [jx, jy, 12], [px, pe - 14, 11], roupa);
    forma(`M${jx - 11} ${jy + 4}L${px - 21} ${pe}Q${px} ${pe + 6} ${px + 21} ${pe}L${jx + 11} ${jy + 4}Z`, roupa, { luz: [px - 20, jy, px + 22, pe], dobras: [`M${jx} ${jy + 14}L${px - 6} ${pe}M${jx + 4} ${jy + 18}L${px + 9} ${pe}`] });
  }
  g.save(); g.translate(0, dy);
  const bracos = chora ? [[-40, -128, -24, -112], [40, -128, 24, -112]] : ar ? [[-52, -186, -62, -216], [52, -186, 62, -216]] : [[-52, -140 + s * 6, -70, -160 + s * 8], [52, -140 - s * 6, 70, -160 - s * 8]];
  bracos.forEach(([a, b, c, d], i) => { const l = i ? 1 : -1; membro([l * 26, -166, 9], [a, b, 8], [c, d, 6.5], pele); mao(c, d - 4, 7.5, pele, chora ? null : -Math.PI / 2 + l * 0.35); bola(c, d + 8, 8, ouro, { linha: 3 }); });
  // macacão sem manga, cinto e brilho
  forma('M-18-176L-29-172C-33-150-24-136-21-126C-30-112-31-104-29-96Q0-86 29-96C31-104 30-112 21-126C24-136 33-150 29-172L18-176Q0-160-18-176Z', roupa, { luz: [-28, -172, 28, -98], dobras: ['M-24-146Q-10-138 0-142M24-146Q10-138 0-142'], brilhos: ['M-22-164Q-24-150-17-138'] });
  forma('M-23-129Q0-120 23-129L24-119Q0-109-24-119Z', ouro, { linha: 4, luz: [-24, -128, 24, -112] }); coracaoEm(0, -120, 6, '#d62a66', 2);
  for (const [x, y] of [[-12, -156], [9, -150], [-6, -104], [14, -106], [18, -160]]) forma(`M${x} ${y - 5}L${x + 1.5} ${y - 1.5}L${x + 5} ${y}L${x + 1.5} ${y + 1.5}L${x} ${y + 5}L${x - 1.5} ${y + 1.5}L${x - 5} ${y}L${x - 1.5} ${y - 1.5}Z`, '#fff', { linha: 0 });
  // cabelo volumoso atrás, pescoço, rosto
  for (const [x, y, r] of [[-26, -204, 19], [26, -204, 19], [-20, -226, 19], [20, -226, 19], [0, -232, 20], [-25, -186, 13], [25, -186, 13]]) bola(x, y + (ar ? 5 : -agacha * 2), r, cab, { linha: 5 });
  for (const [x, y, r] of [[-26, -204, 17], [26, -204, 17], [-18, -224, 18], [18, -224, 18], [0, -228, 19]]) bola(x, y + (ar ? 5 : -agacha * 2), r, cab, { linha: 0 });
  oval(0, -178, 8, 11, pele, { linha: 4, forca: 1.3 });
  rosto(0, -202, 19.5, { pele, cabelo: cab, cilios: true, batom: '#e0336e' }, chora);
  forma('M-21-206C-22-226-8-228 0-224C8-228 22-226 21-206C17-214 10-217 0-215C-10-217-17-214-21-206Z', cab, { linha: 3, luz: [-18, -226, 18, -206] });
  forma('M-22-212Q0-224 22-212L21-205Q0-217-21-205Z', ouro, { linha: 3 });
  for (const l of [-1, 1]) { g.strokeStyle = ouro; g.lineWidth = 2.5; g.beginPath(); g.arc(l * 21, -190, 6, 0, 7); g.stroke(); }
  g.restore();
};

FIGURAS.beijo = ({ passo: s, estado, variante: v }) => {
  const terno = ['#7b1f3a', '#27407a', '#2f5a48'][v], gola = ['#1d1822', '#e9e2d4', '#3a2230'][v], pele = PELES[(v + 1) % 3], cab = ['#17110f', '#8a5426', '#2b1a14'][v];
  const chora = estado === 'fora', manda = estado === 'ataque';
  for (const l of s > 0 ? [1, -1] : [-1, 1]) perna(l, l * s, { x: 17, quadril: 12, alto: 108, r: 14.5, cor: '#231c2c', sapato: '#3a1c18', sobe: 16, pe: 12, boca: 0.6 });
  g.save(); g.translate(0, -Math.abs(s) * 2.5);
  if (chora) membro([-31, -172, 12], [-42, -138, 10.5], [-30, -112, 9], terno); else membro([-31, -172, 12], [-48, -138, 10.5], [-30, -116, 9], terno);
  mao(-29, -110, 8.5, pele);
  forma('M-14-184C-34-182-42-172-38-146L-31-90Q0-78 31-90L38-146C42-172 34-182 14-184Z', terno, { luz: [-34, -180, 36, -96], dobras: ['M-30-112Q-18-104-8-108M30-112Q20-104 10-106'], brilhos: ['M-33-160Q-34-140-29-122'] });
  forma('M-12-186L0-126L12-186Q0-178-12-186Z', gola, { linha: 3, luz: [-10, -184, 10, -130] });
  for (const l of [-1, 1]) forma(`M${l * 11}-187L${l * 25}-168L${l * 17}-160L${l * 20}-152L${l * 2}-120L${l * 4}-140Z`, escuro(terno, 0.72), { linha: 4, luz: [l * 2, -186, l * 24, -130], brilhos: [`M${l * 12}-184L${l * 22}-168`] });
  for (const y of [-112, -100]) bola(3, y, 2.6, '#f2c24a', { linha: 2 });
  bola(-24, -150, 7, '#d62a3f', { linha: 3 }); g.strokeStyle = '#7a0f24'; g.lineWidth = 1.6; g.beginPath(); g.arc(-24, -150, 3.5, 0, 4.6); g.stroke(); forma('M-24-143L-27-134', '#2f8f4e', { linha: 3 });   // rosa na lapela
  oval(0, -188, 9, 10, gola, { linha: 4 });
  rosto(0, -210, 21, { pele, cabelo: cab, boca: chora ? '' : 'bico' }, chora);
  g.strokeStyle = cab; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -198); g.quadraticCurveTo(-4, -203, 0, -200); g.quadraticCurveTo(4, -203, 10, -198); g.stroke();   // bigodinho
  forma('M-22-210C-27-234-12-243 2-240C20-240 27-230 22-210C20-221 14-226 6-227C-4-224-14-227-17-220Z', cab, { luz: [-18, -240, 20, -212], brilhos: ['M-12-234Q2-232 14-235M-8-229Q4-228 16-229'] });
  // braço do beijo: mão na boca ou já esticada soprando
  if (chora) { membro([31, -172, 12], [42, -138, 10.5], [30, -112, 9], terno); mao(29, -110, 8.5, pele); }
  else if (manda) { membro([31, -172, 12], [54, -160, 10.5], [66, -190, 8.5], terno); mao(70, -198, 9, pele, -0.5); coracaoEm(92, -214, 11, '#ff4f8d', 4); coracaoEm(108, -236, 7, '#ff8ab4', 3); }
  else { membro([31, -172, 12], [47, -144, 10.5], [20, -178 + s * 2, 8], terno); mao(13, -187 + s * 2, 8, pele); }
  g.restore();
};

function ret2(x, y, w, h, cor) { g.fillStyle = cor; g.fillRect(x, y, w, h); g.strokeStyle = LINHA; g.lineWidth = 3; g.strokeRect(x, y, w, h); }
