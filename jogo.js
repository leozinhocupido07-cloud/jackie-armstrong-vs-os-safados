'use strict';

const TITULO = 'JACKIE ARMSTRONG';
const SUBTITULO = 'VS OS SAFADOS';
const W = 1280, H = 720, HORIZONTE = 250;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

function ajustar() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = W * k + 'px';
  cv.style.height = H * k + 'px';
}
addEventListener('resize', ajustar);
ajustar();

// ---------- imagens ----------
function img(src) { const i = new Image(); i.src = src; return i; }
const ART = {
  armas: img('assets/jackie_armas.png'),
  busto: img('assets/jackie_busto.png'),
  bracos: img('assets/jackie_bracos.png'),
};
const SPRITES = {};
for (const n of ['vermelho', 'jaqueta', 'demonio', 'mascara', 'rainha', 'aranha']) SPRITES[n] = img(`assets/medusa_${n}.png`);
for (const n of ['dakry', 'dakry_corvo', 'fusao', 'antonella']) SPRITES[n] = img(`assets/${n}.png`);

// ---------- melhorias ----------
const MELHORIAS = {
  balas: [
    { id: 'dano', nome: 'Munição pesada', desc: '+35% de dano · AUMENTA o recuo', max: 12, custo: 250 },
    { id: 'perfura', nome: 'Bala perfurante', desc: 'atravessa +1 alvo · AUMENTA o recuo', max: 3, custo: 900 },
    { id: 'calibre', nome: 'Calibre grosso', desc: 'mais fácil acertar', max: 4, custo: 350 },
  ],
  arma: [
    { id: 'cadencia', nome: 'Gatilho leve', desc: '+12% de cadência · AUMENTA recuo e espalhamento', max: 8, custo: 300 },
    { id: 'freio', nome: 'Compensador', desc: '-15% de recuo', max: 4, custo: 350 },
    { id: 'precisao', nome: 'Cano de precisão', desc: 'tiros 18% menos espalhados', max: 4, custo: 350 },
    { id: 'pente', nome: 'Pente estendido', desc: '+15 balas no pente', max: 8, custo: 200 },
    { id: 'recarga', nome: 'Mão rápida', desc: 'recarga 15% mais rápida', max: 4, custo: 300 },
  ],
  paranormal: [
    { id: 'sangue', nome: 'ENERGIA · Descarga', desc: 'tiros explodem em área', max: 5, custo: 200, cor: '#c04bff' },
    { id: 'morte', nome: 'ENERGIA · Distorção', desc: 'tiros deixam o alvo lento', max: 5, custo: 180, cor: '#8f6bff' },
    { id: 'conhecimento', nome: 'ENERGIA · Sobrecarga', desc: 'chance de dano triplo', max: 5, custo: 180, cor: '#e58bff' },
    { id: 'energia', nome: 'ENERGIA · Corrente', desc: 'raio pula para outro alvo', max: 5, custo: 250, cor: '#a24bff' },
  ],
};
const precoDe = (m, n) => Math.round(m.custo * Math.pow(m.cor ? 1.8 : 1.32, n) / 5) * 5;

// ---------- progresso salvo ----------
const novoSave = () => ({ dinheiro: 0, fragmentos: 0, fase: 1, recorde: 0, up: {} });
let save = novoSave();
try { Object.assign(save, JSON.parse(localStorage.getItem('jackie-save') || '{}')); } catch (e) {}
function gravar() { try { localStorage.setItem('jackie-save', JSON.stringify(save)); } catch (e) {} }
const nivel = id => save.up[id] || 0;

// ---------- estado ----------
let tela = 'menu';
let botoes = [];
let mouse = { x: W / 2, y: H / 2, baixo: false };
let J = null;          // partida em andamento
let aba = 'balas';
let voltarDaLoja = 'menu';
let relogio = 0;

// ---------- partida ----------
function stats() {
  return {
    dano: 10 * (1 + 0.35 * nivel('dano')),
    perfura: 1 + nivel('perfura'),
    calibre: 6 + 6 * nivel('calibre'),
    intervalo: 0.13 / (1 + 0.12 * nivel('cadencia')),
    pente: 40 + 15 * nivel('pente'),
    recarga: 2.0 * Math.pow(0.85, nivel('recarga')),
    coice: (9 + 1.1 * nivel('dano') + 0.7 * nivel('cadencia') + 1.5 * nivel('perfura')) * (1 - 0.15 * nivel('freio')),
    espalha: (11 + 1.4 * nivel('cadencia')) * (1 - 0.18 * nivel('precisao')),
  };
}

function iniciar(fase, infinito) {
  const s = stats();
  J = {
    fase, infinito, onda: 1, s,
    vida: 100, energia: 0, lentidao: 0, recuo: 0, lado: 0, disp: s.espalha, municao: s.pente, recarregando: 0, espera: 0,
    inimigos: [], efeitos: [], clarao: 0, piada: '', piadaTempo: 0, anuncio: null, anuncioTempo: 0, restantes: 0, proximo: 0.8,
    combo: 0, comboTempo: 0, grito: '', gritoTempo: 0, tremor: 0, furia: 0, triplo: 0, caixaTempo: 7,
    abates: 0, ganhoD: 0, ganhoF: 0, flash: 0, dor: 0, aviso: 0,
  };
  prepararOnda();
  tela = 'jogo';
}

const forca = () => J.infinito ? J.onda : J.fase;

function prepararOnda() {
  const n = forca();
  J.restantes = J.infinito ? 18 + n * 5 : Math.min(50, 12 + n * 2);
  J.aviso = 2;
  // todo nivel tem chefe; ele entra na metade da onda
  J.chefePendente = J.infinito ? (n % 3 === 0 ? chefeDaFase(1 + Math.floor(Math.random() * Math.min(TOTAL_FASES, n * 2))) : null) : chefeDaFase(n);
  J.metade = Math.floor(J.restantes / 2);
}

const sorteia = a => a[Math.floor(Math.random() * a.length)];
const vidaBase = n => J.infinito ? 16 + n * 7 + n * n * 0.9 : 34 + n * 11 + n * n * 0.55;

function criarInimigo(chefe) {
  const n = forca();
  const hp = vidaBase(n) * (chefe ? chefe.vida : 1);
  const e = {
    chefe: !!chefe, tipo: chefe || null,
    sprite: chefe ? chefe.sprite : sorteia(['vermelho', 'jaqueta', 'dakry', 'dakry_corvo']),
    x: (Math.random() - 0.5) * (chefe ? 0.6 : 1.5),
    z: 1,
    vx: 0, troca: 0,
    hp, max: hp,
    vel: chefe ? 0.032 + Math.min(n, 30) * 0.0008 : (0.074 + Math.min(n, 30) * 0.0034) * (0.8 + Math.random() * 0.4),
    pele: sorteia(['#f1c7a3', '#d9a066', '#a8703f', '#6e4526']),
    roupa: chefe ? chefe.cor : sorteia(['#2f7fd1', '#2fa36b', '#d1782f', '#c0394f', '#3b3f8f', '#7a8a2a']),
    cabelo: sorteia(['#1c1410', '#5a3318', '#d9b45a', '#8a2d1c']),
    mulher: chefe ? /^A /.test(chefe.nome) : Math.random() < 0.5,
    presente: sorteia(['anel', 'flor', 'coracao']),
    fase: Math.random() * 6,
    lento: 0, fora: 0, atingido: 0,
    t: 2, modo: 'parado', semLevar: 0, escudo: false, invisivel: false,
  };
  J.inimigos.push(e);
  return e;
}

// posição na tela: z=1 é longe, z=0 é na cara do Jackie
function projetar(e) {
  const perto = 1 - e.z;
  const esc = (0.45 + perto * perto * 1.15 + perto * 0.25) * (e.chefe ? (e.tipo.rainha ? 2.1 : 1.65) : 1);
  const pe = HORIZONTE + 40 + perto * perto * 330;
  const x = W / 2 + e.x * (260 + perto * 330);
  return { x, pe, esc, topo: pe - (e.sprite ? 240 : 190) * esc };
}

const alvoMira = () => ({ x: mouse.x + J.lado, y: mouse.y - J.recuo });

function naMira(e, folga, ponto) {
  const p = projetar(e);
  if (e.proj) return Math.hypot(ponto.x - p.x, ponto.y - (p.pe - 100 * p.esc)) < 34 * p.esc + 14 + folga;
  return Math.abs(ponto.x - p.x) < 36 * p.esc + folga &&
         ponto.y > p.topo - folga && ponto.y < p.pe + folga;
}

function texto3d(x, y, t, cor, tam = 22) {
  J.efeitos.push({ tipo: 'texto', x, y, t, cor, tam, vida: 0.8 });
}

function ferir(e, dano) {
  if (e.fora) return;
  if (e.escudo) { if (Math.random() < 0.15) texto3d(mouse.x, mouse.y, 'IMUNE', '#dcb8ff'); return; }
  e.semLevar = 0;
  e.hp -= dano;
  e.atingido = 0.08;
  if (e.hp > 0) return;
  e.fora = 0.001;
  const p = projetar(e);
  if (e.proj === 'caixa') { e.fora = 0.6; estilhacar(p.x, p.pe - 100 * p.esc, 14); ativarPoder(e.poder); return; }
  if (e.proj || e.clone) { e.fora = 0.6; som(700, 0.1, 'triangle', 0.06, 0.4); return; }
  J.abates++;
  contarCombo(e);
  estilhacar(p.x, (p.topo + p.pe) / 2, e.chefe ? 60 : J.infinito ? 12 : 7);
  if (e.chefe) J.tremor = 0.6;
  carregarHabilidade(e.chefe ? 40 : 8);
  if (e.chefe) {
    // some junto com o chefe tudo que era dele
    for (const o of J.inimigos) if (o.proj || o.clone) o.fora = 9;
    soltarPiada(e.tipo.nome + ' tomou um fora. Anota na lápide.');
  } else if (J.abates % 7 === 0) soltarPiada(sorteia(DURANTE));
  J.efeitos.push({ tipo: 'partido', x: p.x, y: p.topo, vida: 1 });
  if (J.infinito) {
    const f = (e.chefe ? 30 : 1) * multiplicador();
    J.ganhoF += f; save.fragmentos += f;
    texto3d(p.x, p.topo - 20, '+' + f + ' ✦', '#c58bff');
  } else {
    const d = (e.chefe ? 150 + J.fase * 40 : 8 + J.fase * 2);
    J.ganhoD += d; save.dinheiro += d;
    texto3d(p.x, p.topo - 20, '+$' + d, '#e3c9ff');
  }
}

function atirar() {
  const s = J.s;
  if (J.furia <= 0) J.municao--;
  J.espera = J.furia > 0 ? s.intervalo * 0.6 : s.intervalo;
  J.flash = 0.05;
  som(150 + Math.random() * 40, 0.07, 'sawtooth', 0.045, 0.4);
  som(900, 0.03, 'square', 0.02, 0.2);
  // a bala sai em um ponto sorteado dentro do circulo de espalhamento
  const mira = alvoMira();
  const ang = Math.random() * Math.PI * 2, raio = Math.sqrt(Math.random()) * J.disp;
  const tiro = { x: mira.x + Math.cos(ang) * raio, y: mira.y + Math.sin(ang) * raio };
  // depois do disparo a arma sobe e abre
  J.recuo = Math.min(170, J.recuo + s.coice * (J.furia > 0 ? 0.3 : 1));
  J.lado = Math.max(-60, Math.min(60, J.lado + (Math.random() - 0.5) * s.coice));
  J.disp = Math.min(s.espalha * 3.5, J.disp + s.espalha * 0.3);
  const alvos = J.inimigos.filter(e => !e.fora && naMira(e, s.calibre, tiro))
    .sort((a, b) => a.z - b.z).slice(0, s.perfura);
  J.efeitos.push({ tipo: 'faisca', x: tiro.x, y: tiro.y, vida: 0.12 });
  for (const e of alvos) {
    let d = s.dano * (J.triplo > 0 ? 3 : 1);
    if (Math.random() < 0.08 * nivel('conhecimento')) {
      d *= 3;
      texto3d(tiro.x, tiro.y, 'FORA!', '#f0a6ff', 28);
    }
    if (naCabeca(e, tiro)) {
      d *= 2.2;
      if (!e.escudo) { texto3d(tiro.x, tiro.y - 18, 'NA CABEÇA!', '#ff8cf5', 24); somCabeca(); }
    }
    if (nivel('morte')) e.lento = 0.5 + 0.35 * nivel('morte');
    ferir(e, d);
  }
  if (!alvos.length) return;
  const centro = alvos[0], c = projetar(centro);
  const outros = J.inimigos.filter(e => !e.fora && !alvos.includes(e));
  if (nivel('sangue') && Math.random() < 0.3) {
    J.efeitos.push({ tipo: 'explosao', x: tiro.x, y: tiro.y, vida: 0.25 });
    for (const e of outros) {
      if (Math.abs(projetar(e).x - c.x) < 150 && Math.abs(e.z - centro.z) < 0.25) {
        ferir(e, s.dano * 0.4 * nivel('sangue'));
      }
    }
  }
  if (nivel('energia') && Math.random() < 0.25) {
    const perto = outros.filter(e => !e.fora)
      .sort((a, b) => Math.abs(a.z - centro.z) - Math.abs(b.z - centro.z))[0];
    if (perto) {
      const q = projetar(perto);
      J.efeitos.push({ tipo: 'raio', x: c.x, y: (c.topo + c.pe) / 2, x2: q.x, y2: (q.topo + q.pe) / 2, vida: 0.15 });
      ferir(perto, s.dano * 0.6 * nivel('energia'));
    }
  }
}

const DURACAO_LENTA = 6;

function usarHabilidade() {
  if (J.energia < 100 || J.lentidao > 0) return;
  J.energia = 0;
  J.lentidao = DURACAO_LENTA;
  somHabilidade();
  soltarPiada('Calma aí, galera. Um de cada vez... e bem devagar.');
}

function carregarHabilidade(quanto) {
  if (J.lentidao > 0 || J.energia >= 100) return;
  J.energia = Math.min(100, J.energia + quanto);
  if (J.energia >= 100) somPronto();
}

function naCabeca(e, ponto) {
  if (e.proj) return false;
  const p = projetar(e);
  return Math.abs(ponto.x - p.x) < 22 * p.esc + J.s.calibre * 0.4 &&
         ponto.y > p.topo - 6 && ponto.y < p.topo + (p.pe - p.topo) * (e.sprite ? 0.21 : 0.31);
}

function soltarPiada(t) { J.piada = t; J.piadaTempo = 3.5; }

function recarregar() {
  if (J.recarregando || J.municao === J.s.pente) return;
  J.recarregando = J.s.recarga;
  som(300, 0.1, 'square', 0.05, 1.5);
}

function atualizar(dt) {
  J.espera -= dt;
  J.lentidao -= dt;
  const ritmo = J.lentidao > 0 ? 0.3 : 1;
  const atirando = mouse.baixo && !J.recarregando;
  const volta = Math.exp(-dt * (atirando ? 1.2 : 7));
  J.recuo *= volta;
  J.lado *= volta;
  J.disp = Math.max(J.s.espalha, J.disp - dt * (atirando ? 12 : 90));
  J.flash -= dt;
  J.dor -= dt;
  J.aviso -= dt;
  J.clarao -= dt;
  J.piadaTempo -= dt;
  J.comboTempo -= dt;
  if (J.comboTempo <= 0) J.combo = 0;
  J.gritoTempo -= dt;
  J.tremor -= dt;
  J.furia -= dt;
  J.triplo -= dt;
  if (J.infinito) {
    J.caixaTempo -= dt;
    if (J.caixaTempo <= 0) { soltarCaixa(); J.caixaTempo = 9 + Math.random() * 5; }
  }
  if (J.recarregando) {
    J.recarregando -= dt;
    if (J.recarregando <= 0) { J.recarregando = 0; J.municao = J.s.pente; som(600, 0.1, 'square', 0.05, 1.3); }
  } else if (mouse.baixo && J.espera <= 0) {
    if (J.municao > 0) atirar(); else recarregar();
  }

  if (J.chefePendente && J.restantes <= J.metade) {
    const tipo = J.chefePendente;
    J.chefePendente = null;
    criarInimigo(tipo);
    J.anuncio = tipo; J.anuncioTempo = 3.5;
    som(70, 0.8, 'sawtooth', 0.12, 1.8);
  }
  J.anuncioTempo -= dt;
  J.proximo -= dt * ritmo;
  if (J.restantes > 0 && J.proximo <= 0 && J.inimigos.length < 30) {
    criarInimigo(false);
    J.restantes--;
    const intervalo = J.infinito ? Math.max(0.16, 0.75 - J.onda * 0.05) : Math.max(0.45, 1.15 - J.fase * 0.035);
    J.proximo = intervalo * (0.7 + Math.random() * 0.6);
  }

  for (const e of J.inimigos) {
    e.fase += dt * 8 * ritmo;
    const de = dt * ritmo;
    e.atingido -= dt;
    if (e.fora) { e.fora += dt; continue; }
    e.lento -= de;
    let k = e.lento > 0 ? 1 - 0.12 * nivel('morte') * (e.chefe ? 0.5 : 1) : 1;
    e.troca -= de;
    if (e.troca <= 0) {
      e.troca = 0.4 + Math.random() * 1.1;
      e.vx = (Math.random() - 0.5) * (0.5 + Math.min(forca(), 14) * 0.08) * (e.chefe ? 0.4 : 1);
    }
    e.x += e.vx * de * k;
    if (Math.abs(e.x) > 0.95) { e.x = Math.sign(e.x) * 0.95; e.vx *= -1; }
    if (e.chefe && !e.clone) k *= e.tipo.agir(e, de);
    e.z -= e.vel * de * k;
    if (e.z <= 0 && e.proj === 'caixa') e.fora = 9;
    else if (e.z <= 0) {
      J.dor = 0.4;
      som(90, 0.35, 'sawtooth', 0.12, 0.5);
      if (e.chefe && !e.clone) {
        // chefe rouba um beijao e recua
        J.vida -= e.tipo.rainha ? 60 : 45;
        J.combo = 0;
        e.z = 0.7; e.modo = 'parado'; e.t = 1.5;
      } else {
        e.fora = 9;
        J.vida -= e.proj ? 10 : J.infinito ? 10 : 20;
        J.combo = 0;
      }
    }
  }
  J.inimigos = J.inimigos.filter(e => e.fora < 0.9);
  for (const f of J.efeitos) {
    f.vida -= dt;
    if (f.tipo === 'texto' || f.tipo === 'partido') f.y -= 50 * dt;
    else if (f.tipo === 'estilhaco') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; }
  }
  J.efeitos = J.efeitos.filter(f => f.vida > 0);

  if (J.vida <= 0) {
    if (J.infinito) save.recorde = Math.max(save.recorde, J.onda);
    gravar();
    mouse.baixo = false;
    J.frase = sorteia(DERROTAS);
    somDerrota();
    tela = 'derrota';
  } else if (!J.restantes && !J.chefePendente && !J.inimigos.length) {
    if (J.infinito) {
      J.onda++;
      save.recorde = Math.max(save.recorde, J.onda);
      J.vida = Math.min(100, J.vida + 15);
      J.grito = 'ONDA ' + J.onda + '!'; J.gritoTempo = 1.2;
      prepararOnda();
    } else {
      const bonus = 60 + J.fase * 30;
      save.dinheiro += bonus;
      J.ganhoD += bonus;
      save.fase = Math.min(TOTAL_FASES, Math.max(save.fase, J.fase + 1));
      mouse.baixo = false;
      J.frase = sorteia(VITORIAS);
      somVitoria();
      tela = J.fase === TOTAL_FASES ? 'final' : 'vitoria';
    }
    gravar();
  }
}

// ---------- desenho ----------
function txt(t, x, y, tam, cor = '#fff', alinhar = 'center', peso = 'bold') {
  ctx.font = `${peso} ${tam}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = alinhar;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cor;
  ctx.fillText(t, x, y);
}

function quebrar(t, x, y, largura, tam, cor) {
  ctx.font = `bold ${tam}px "Trebuchet MS", sans-serif`;
  let linha = '';
  for (const palavra of t.split(' ')) {
    if (linha && ctx.measureText(linha + ' ' + palavra).width > largura) {
      txt(linha, x, y, tam, cor, 'left');
      y += tam * 1.35;
      linha = palavra;
    } else linha = linha ? linha + ' ' + palavra : palavra;
  }
  txt(linha, x, y, tam, cor, 'left');
}

function caixa(x, y, w, h, fundo, borda) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fillStyle = fundo;
  ctx.fill();
  if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = 2; ctx.stroke(); }
}

function botao(rotulo, x, y, w, h, acao, ativo = true, cor = '#a24bff') {
  const sobre = ativo && mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h;
  caixa(x, y, w, h, sobre ? cor : 'rgba(25,15,40,0.92)', ativo ? cor : '#444');
  txt(rotulo, x + w / 2, y + h / 2, 22, ativo ? '#fff' : '#777');
  if (ativo) botoes.push({ x, y, w, h, acao });
}

function arte(i, x, y, altura) {
  if (!i.complete || !i.naturalWidth) return;
  const w = i.naturalWidth * altura / i.naturalHeight;
  ctx.drawImage(i, x - w / 2, y, w, altura);
}

function coracao(x, y, r, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r);
  ctx.fill();
}

function circulo(x, y, r, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ret(x, y, w, h, cor) { ctx.fillStyle = cor; ctx.fillRect(x, y, w, h); }

function fundo(indice = 0) { desenharCenario(ctx, indice, relogio / 1000); }

// personagem com imagem: balança e inclina enquanto anda
function desenharSprite(e) {
  const i = SPRITES[e.sprite];
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  if (!i.complete || !i.naturalWidth) return;
  const alt = 240, larg = i.naturalWidth * alt / i.naturalHeight;
  ctx.save();
  ctx.rotate(Math.sin(e.fase * 0.5) * 0.03);
  if (e.atingido > 0) ctx.filter = 'brightness(2.2)';
  ctx.drawImage(i, -larg / 2, -alt - Math.abs(Math.sin(e.fase)) * 4, larg, alt);
  ctx.restore();
  if (e.fora) { circulo(-8, -160, 4, '#6cc4ff'); circulo(8, -160, 4, '#6cc4ff'); }
}

// admirador desenhado em coordenadas próprias: (0,0) = pés, altura 190
function desenharInimigo(e) {
  const p = projetar(e);
  if (e.proj === 'caixa') return desenharCaixa(e, p);
  if (e.proj) {
    const y = p.pe - 100 * p.esc, r = 20 * p.esc + 8;
    ctx.globalAlpha = e.fora ? 0.3 : 1;
    circulo(p.x, y, r * 1.4, 'rgba(177,77,255,0.3)');
    if (e.proj === 'buque') {
      ret(p.x - 3, y, 6, r, '#2f8f4e');
      for (const [dx, dy, c] of [[-0.5, 0, '#ff5c5c'], [0.5, 0, '#ffd24a'], [0, -0.55, '#ff8ac2']]) circulo(p.x + dx * r, y + dy * r, r * 0.55, c);
    } else {
      coracao(p.x, y, r, '#b14dff');
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(p.x - r * 1.5, y - r); ctx.lineTo(p.x + r * 1.5, y + r); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return;
  }
  ctx.save();
  ctx.translate(p.x, p.pe);
  ctx.scale(p.esc, p.esc);
  if (e.fora) { ctx.globalAlpha = Math.max(0, 1 - e.fora / 0.9); ctx.translate(e.fora * 160 * (e.x < 0 ? -1 : 1), 0); }
  if (e.invisivel) ctx.globalAlpha *= 0.07;
  const passo = Math.sin(e.fase) * 8;
  if (e.sprite) desenharSprite(e);
  else {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  ret(-20, -62, 15, 62 + Math.min(0, passo), '#23202c');
  ret(5, -62, 15, 62 + Math.min(0, -passo), '#23202c');
  if (e.mulher) { ctx.fillStyle = e.cabelo; ctx.beginPath(); ctx.roundRect(-30, -184, 60, 82, 24); ctx.fill(); }
  ctx.fillStyle = e.atingido > 0 ? '#fff' : e.roupa;
  ctx.beginPath();
  if (e.mulher) { ctx.moveTo(-22, -130); ctx.lineTo(22, -130); ctx.lineTo(38, -45); ctx.lineTo(-38, -45); }
  else { ctx.moveTo(-33, -130); ctx.lineTo(33, -130); ctx.lineTo(23, -56); ctx.lineTo(-23, -56); }
  ctx.fill();
  // braços estendidos querendo um abraço
  ctx.strokeStyle = e.pele;
  ctx.lineWidth = e.mulher ? 10 : 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -122); ctx.lineTo(-44, -96 + passo);
  ctx.moveTo(24, -122); ctx.lineTo(44, -96 - passo);
  ctx.stroke();
  circulo(0, -155, 25, e.pele);
  ctx.fillStyle = e.cabelo;
  ctx.beginPath(); ctx.arc(0, -160, 26, Math.PI, Math.PI * 2); ctx.fill();
  if (e.fora) {
    ret(-13, -157, 7, 3, '#222'); ret(6, -157, 7, 3, '#222');
    circulo(-10, -147, 4, '#6cc4ff'); circulo(10, -147, 4, '#6cc4ff');
  } else {
    coracao(-10, -156, 6, '#b14dff'); coracao(10, -156, 6, '#b14dff');
  }
  circulo(0, -141, 4, '#a8324a');
  const gx = 46, gy = -96 - passo;
  if (e.chefe) desenharEnfeite(ctx, e.tipo.enfeite, relogio / 1000);
  else if (e.presente === 'coracao') coracao(gx, gy - 8, 14, '#b14dff');
  else if (e.presente === 'flor') {
    for (const [dx, dy, c] of [[-7, -14, '#ff5c5c'], [7, -14, '#ffd24a'], [0, -24, '#ff8ac2']]) circulo(gx + dx, gy + dy, 8, c);
    ret(gx - 3, gy - 10, 6, 18, '#2f8f4e');
  } else {
    ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(gx, gy - 8, 9, 0, Math.PI * 2); ctx.stroke();
    circulo(gx, gy - 19, 5, '#bdf3ff');
  }
  }
  if (e.escudo) {
    ctx.strokeStyle = '#dcb8ff'; ctx.fillStyle = 'rgba(197,139,255,0.25)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -100, 75, 115, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (!e.fora && (e.chefe || e.hp < e.max)) {
    const w = 60 * p.esc;
    ret(p.x - w / 2, p.topo - 14, w, 6, '#000a');
    ret(p.x - w / 2, p.topo - 14, w * Math.max(0, e.hp / e.max), 6, e.chefe ? '#e58bff' : '#b14dff');
  }
}

function desenharPartida() {
  ctx.save();
  if (J.tremor > 0) ctx.translate((Math.random() - 0.5) * J.tremor * 30, (Math.random() - 0.5) * J.tremor * 30);
  fundo(temaDaFase(forca()));
  [...J.inimigos].sort((a, b) => b.z - a.z).forEach(desenharInimigo);
  for (const f of J.efeitos) {
    if (f.tipo === 'texto') txt(f.t, f.x, f.y, f.tam, f.cor);
    else if (f.tipo === 'partido') {
      coracao(f.x, f.y, 18, '#b14dff');
      ctx.strokeStyle = '#1c1626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(f.x, f.y - 9); ctx.lineTo(f.x - 6, f.y); ctx.lineTo(f.x + 5, f.y + 6); ctx.lineTo(f.x, f.y + 18); ctx.stroke();
    } else if (f.tipo === 'faisca') circulo(f.x + (Math.random() - 0.5) * 10, f.y + (Math.random() - 0.5) * 10, 5, '#ffe9a8');
    else if (f.tipo === 'estilhaco') ret(f.x - 4, f.y - 4, 8, 8, f.cor);
    else if (f.tipo === 'explosao') circulo(f.x, f.y, 90 * (1 - f.vida / 0.25) + 20, 'rgba(192,75,255,0.45)');
    else if (f.tipo === 'raio') {
      ctx.strokeStyle = '#c58bff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(f.x, f.y);
      for (let i = 1; i < 6; i++) ctx.lineTo(f.x + (f.x2 - f.x) * i / 6 + (Math.random() - 0.5) * 30, f.y + (f.y2 - f.y) * i / 6 + (Math.random() - 0.5) * 30);
      ctx.lineTo(f.x2, f.y2); ctx.stroke();
    }
  }
  ctx.restore();
  if (J.lentidao > 0) ret(0, 0, W, H, 'rgba(110,60,220,0.22)');
  desenharM16(ctx, alvoMira(), J.flash, J.recarregando ? Math.sin(Math.PI * (1 - J.recarregando / J.s.recarga)) : 0);
  if (J.clarao > 0) ret(0, 0, W, H, `rgba(255,255,255,${Math.min(0.96, J.clarao)})`);
  if (J.dor > 0) ret(0, 0, W, H, `rgba(177,77,255,${J.dor})`);

  caixa(20, 20, 300, 62, '#000a', '#b14dff');
  txt('BARRA DE SOLTEIRO', 34, 38, 16, '#dcb8ff', 'left');
  ret(34, 52, 272, 16, '#333');
  ret(34, 52, 272 * Math.max(0, J.vida) / 100, 16, '#b14dff');
  caixa(W - 320, 20, 300, 62, '#000a', '#a24bff');
  txt(J.infinito ? 'MODO INFINITO · onda ' + J.onda : `FASE ${J.fase}/${TOTAL_FASES} · ${NOMES_FASE[J.fase - 1]}`, W - 170, 38, 18);
  txt(J.infinito ? `✦ ${save.fragmentos} fragmentos` : `$ ${save.dinheiro}`, W - 170, 62, 18, J.infinito ? '#c58bff' : '#e3c9ff');
  caixa(W - 220, H - 80, 200, 60, '#000a', '#888');
  txt(J.recarregando ? 'RECARREGANDO' : `${J.municao} / ${J.s.pente}`, W - 120, H - 50, J.recarregando ? 20 : 28);
  txt('clique: atirar · Espaço: câmera lenta · R: recarregar · M: som · Esc: pausar', 20, H - 22, 15, '#aaa', 'left', 'normal');
  if (J.aviso > 0) {
    txt(J.infinito ? 'ONDA ' + J.onda : NOMES_FASE[J.fase - 1].toUpperCase(), W / 2, 150, 54, `rgba(255,255,255,${Math.min(1, J.aviso)})`);
  }
  const pronta = J.energia >= 100, ativa = J.lentidao > 0;
  caixa(W / 2 - 180, 20, 360, 62, '#000a', pronta ? '#fff' : '#c58bff');
  txt(ativa ? 'CÂMERA LENTA!' : pronta ? 'APERTE ESPAÇO!' : 'CÂMERA LENTA', W / 2, 38, 16, pronta && Math.sin(relogio / 100) > 0 ? '#fff' : '#dcb8ff');
  ret(W / 2 - 165, 52, 330, 16, '#333');
  ret(W / 2 - 165, 52, 330 * (ativa ? J.lentidao / DURACAO_LENTA : J.energia / 100), 16, ativa ? '#a24bff' : '#c58bff');
  if (J.anuncioTempo > 0) {
    caixa(W / 2 - 330, 96, 660, 78, '#000d', '#e58bff');
    txt('CHEFE: ' + J.anuncio.nome, W / 2, 120, 28, '#e58bff');
    txt(J.anuncio.dica, W / 2, 153, 17, '#fff', 'center', 'normal');
  }
  if (J.piadaTempo > 0) {
    caixa(20, H - 190, 440, 140, '#000d', '#a24bff');
    arte(ART.busto, 80, H - 175, 110);
    txt('JACKIE', 145, H - 168, 18, '#dcb8ff', 'left');
    quebrar(J.piada, 145, H - 140, 295, 18, '#fff');
  }
  if (J.combo >= 3) {
    const pulo = 1 + Math.max(0, J.comboTempo - 2.4) * 1.5;
    txt(`${J.combo} COMBO`, W - 150, 150, 34 * pulo, '#f0a6ff');
    if (J.infinito) txt(`✦ x${multiplicador()}`, W - 150, 188, 24, '#dcb8ff');
    ret(W - 230, 210, 160 * Math.max(0, J.comboTempo / 2.6), 7, '#d63dff');
  }
  [[J.furia, 'FÚRIA'], [J.triplo, 'DANO x3']].filter(x => x[0] > 0)
    .forEach(([t, nome], i) => txt(`${nome} ${Math.ceil(t)}s`, W - 150, 245 + i * 32, 24, '#ff8cf5'));
  if (J.gritoTempo > 0) {
    ctx.lineWidth = 8; ctx.strokeStyle = '#2a0845';
    const tam = 52 + Math.max(0, J.gritoTempo - 1) * 90;
    ctx.font = `bold ${tam}px "Trebuchet MS", sans-serif`; ctx.textAlign = 'center';
    ctx.strokeText(J.grito, W / 2, 225);
    txt(J.grito, W / 2, 225, tam, '#f0a6ff');
  }
  // mira
  ctx.strokeStyle = '#c58bff'; ctx.lineWidth = 3;
  ctx.beginPath();
  const m = alvoMira();
  ctx.arc(m.x, m.y, J.disp + J.s.calibre * 0.4, 0, Math.PI * 2);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(m.x + dx * 4, m.y + dy * 4);
    ctx.lineTo(m.x + dx * 14, m.y + dy * 14);
  }
  ctx.stroke();
}

// ---------- telas ----------
function irLoja(origem) { voltarDaLoja = origem; tela = 'loja'; }
const briefing = fase => { J = { fase }; tela = 'fala'; };

function telaMenu() {
  fundo();
  arte(ART.armas, 960, 40, 660);
  txt(TITULO, 360, 100, 62);
  txt(SUBTITULO, 360, 162, 48, '#c58bff');
  txt('atire para não casar', 360, 208, 22, '#dcb8ff');
  botao(save.fase > 1 ? `CONTINUAR (fase ${save.fase})` : 'INICIAR', 200, 260, 320, 60, () => briefing(save.fase));
  botao('ESCOLHER FASE', 200, 335, 320, 60, () => tela = 'fases');
  botao('MODO INFINITO', 200, 410, 320, 60, () => iniciar(1, true));
  botao('MELHORIAS', 200, 485, 320, 60, () => irLoja('menu'));
  botao('APAGAR PROGRESSO', 200, 560, 320, 44, () => {
    if (confirm('Apagar todo o progresso?')) { save = novoSave(); gravar(); }
  }, true, '#5a2a7a');
  txt(`$ ${save.dinheiro}   ✦ ${save.fragmentos}   recorde: onda ${save.recorde} · combo ${save.recordeCombo || 0}`, 360, 650, 20, '#ddd');
}

function telaFases() {
  fundo();
  txt('ESCOLHA A FASE', W / 2, 80, 40);
  for (let i = 1; i <= TOTAL_FASES; i++) {
    const x = 150 + ((i - 1) % 5) * 200, y = 130 + Math.floor((i - 1) / 5) * 96;
    botao(String(i), x, y, 180, 56, () => briefing(i), i <= save.fase);
    txt(NOMES_FASE[i - 1], x + 90, y + 72, 15, i <= save.fase ? '#ddd' : '#666');
  }
  botao('VOLTAR', W / 2 - 110, 640, 220, 52, () => tela = 'menu');
}

function telaFala() {
  fundo(temaDaFase(J.fase));
  ret(0, 0, W, H, '#0006');
  const f = J.fase;
  const i = f % 3 === 0 ? ART.busto : ART.bracos;
  arte(i, 280, 150, 570);
  txt(`FASE ${f} · ${NOMES_FASE[f - 1]}`, 840, 120, 42, '#c58bff');
  txt('chefe: ' + chefeDaFase(f).nome, 840, 175, 26, '#e58bff');
  caixa(520, 220, 660, 220, '#000c', '#a24bff');
  txt('JACKIE', 550, 255, 24, '#dcb8ff', 'left');
  quebrar(FALAS[f - 1], 550, 305, 600, 28, '#fff');
  botao('BORA', 520, 480, 320, 64, () => iniciar(f, false));
  botao('MELHORIAS', 860, 480, 320, 64, () => irLoja('fala'));
  botao('MENU', 520, 566, 660, 48, () => tela = 'menu');
}

function comprar(m, moeda, preco) {
  if (save[moeda] < preco) return;
  save[moeda] -= preco;
  save.up[m.id] = nivel(m.id) + 1;
  som(500, 0.2, 'triangle', 0.1, 2);
  gravar();
}

function telaLoja() {
  fundo();
  ret(0, 0, W, H, '#0008');
  txt('MELHORIAS', W / 2, 50, 40);
  txt(`$ ${save.dinheiro}     ✦ ${save.fragmentos}`, W / 2, 95, 26, '#e9dcff');
  [['balas', 'BALAS'], ['arma', 'ARMA'], ['paranormal', 'PARANORMAL']].forEach(([id, nome], i) => {
    botao((aba === id ? '▶ ' : '') + nome, 250 + i * 270, 125, 240, 50, () => aba = id);
  });
  const moeda = aba === 'paranormal' ? 'fragmentos' : 'dinheiro';
  MELHORIAS[aba].forEach((m, i) => {
    const y = 190 + i * 82, n = nivel(m.id), preco = precoDe(m, n);
    caixa(200, y, 880, 72, '#150d24ee', m.cor || '#555');
    txt(m.nome, 224, y + 23, 24, m.cor || '#fff', 'left');
    txt(m.desc, 224, y + 52, 16, '#bbb', 'left', 'normal');
    for (let k = 0; k < m.max; k++) ret(625 + k * (240 / m.max), y + 28, 240 / m.max - 4, 16, k < n ? (m.cor || '#a24bff') : '#333');
    const rotulo = n >= m.max ? 'MÁXIMO' : (moeda === 'dinheiro' ? `$ ${preco}` : `✦ ${preco}`);
    botao(rotulo, 880, y + 11, 180, 50, () => comprar(m, moeda, preco), n < m.max && save[moeda] >= preco);
  });
  txt(aba === 'paranormal' ? 'Fragmentos ✦ só se ganham no Modo Infinito.' : 'Dinheiro se ganha nas 25 fases (pode repetir fase).', W / 2, 612, 18, '#bbb');
  botao('VOLTAR', W / 2 - 110, 640, 220, 52, () => tela = voltarDaLoja);
}

function telaResultado(titulo, cor, fala) {
  fundo();
  arte(ART.bracos, 280, 150, 570);
  txt(titulo, 850, 150, 46, cor);
  caixa(520, 220, 660, 130, '#000c', '#a24bff');
  quebrar(fala, 550, 265, 600, 26, '#fff');
  txt(J.infinito ? `onda ${J.onda} · ${J.abates} foras · +${J.ganhoF} ✦` : `${J.abates} foras · +$${J.ganhoD}`, 850, 395, 24, '#ddd');
}

function telaVitoria() {
  telaResultado('FASE LIMPA!', '#e3c9ff', J.frase);
  botao('PRÓXIMA FASE', 520, 450, 320, 64, () => briefing(J.fase + 1));
  botao('MELHORIAS', 860, 450, 320, 64, () => irLoja('vitoria'));
  botao('MENU', 520, 536, 660, 48, () => tela = 'menu');
}

function telaDerrota() {
  telaResultado('VOCÊ CASOU!', '#b14dff', J.frase);
  botao('TENTAR DE NOVO', 520, 450, 320, 64, () => iniciar(J.fase, J.infinito));
  botao('MELHORIAS', 860, 450, 320, 64, () => irLoja('derrota'));
  botao('MENU', 520, 536, 660, 48, () => tela = 'menu');
}

function telaFinal() {
  telaResultado('SOLTEIRO PRA SEMPRE', '#f0a6ff', 'Vinte e cinco fases e nenhuma aliança. Ninguém segura Jackie Armstrong.');
  botao('MODO INFINITO', 520, 450, 660, 64, () => iniciar(1, true));
  botao('MENU', 520, 536, 660, 48, () => tela = 'menu');
}

function telaPausa() {
  desenharPartida();
  ret(0, 0, W, H, '#000b');
  txt('PAUSADO', W / 2, 220, 54);
  botao('CONTINUAR', W / 2 - 160, 300, 320, 60, () => tela = 'jogo');
  botao(mudo ? 'LIGAR SOM' : 'DESLIGAR SOM', W / 2 - 160, 380, 320, 60, () => mudo = !mudo);
  botao('SAIR PARA O MENU', W / 2 - 160, 460, 320, 60, () => { gravar(); tela = 'menu'; });
}

const TELAS = {
  menu: telaMenu, fases: telaFases, fala: telaFala, loja: telaLoja, jogo: desenharPartida,
  pausa: telaPausa, vitoria: telaVitoria, derrota: telaDerrota, final: telaFinal,
};

// ---------- controles ----------
function posicao(ev) {
  const r = cv.getBoundingClientRect();
  mouse.x = (ev.clientX - r.left) * W / r.width;
  mouse.y = (ev.clientY - r.top) * H / r.height;
}
addEventListener('pointermove', posicao);
cv.addEventListener('pointerdown', ev => {
  posicao(ev);
  if (!audio) try { audio = new AudioContext(); } catch (e) {}
  if (ev.button !== 0) return;
  if (tela === 'jogo') { mouse.baixo = true; return; }
  const b = botoes.find(b => mouse.x > b.x && mouse.x < b.x + b.w && mouse.y > b.y && mouse.y < b.y + b.h);
  if (b) { botoes = []; b.acao(); }
});
addEventListener('pointerup', () => mouse.baixo = false);
cv.addEventListener('contextmenu', ev => { ev.preventDefault(); if (tela === 'jogo') recarregar(); });
addEventListener('keydown', ev => {
  if (ev.code === 'Space' || ev.key === 'e' || ev.key === 'E') { ev.preventDefault(); if (tela === 'jogo') usarHabilidade(); }
  if (ev.key === 'm' || ev.key === 'M') mudo = !mudo;
  if (ev.key === 'r' || ev.key === 'R') { if (tela === 'jogo') recarregar(); }
  if (ev.key === 'Escape' || ev.key === 'p') {
    if (tela === 'jogo') { tela = 'pausa'; mouse.baixo = false; }
    else if (tela === 'pausa') tela = 'jogo';
  }
});
addEventListener('blur', () => { mouse.baixo = false; if (tela === 'jogo') tela = 'pausa'; });

function quadro(agora) {
  const dt = Math.min(0.05, (agora - relogio) / 1000 || 0);
  relogio = agora;
  if (tela === 'jogo') { atualizar(dt); tocarMusica(J.lentidao > 0); }
  botoes = [];
  TELAS[tela]();
  cv.style.cursor = tela === 'jogo' ? 'none' : 'default';
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
