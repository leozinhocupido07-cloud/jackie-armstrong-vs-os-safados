'use strict';

// Tiro e dano: posição dos inimigos na tela, acerto, habilidade e recarga.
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

// cat: 'normal' | 'cabeca' | 'critico' (só muda o número de dano mostrado); ponto: onde mostrar o número
function ferir(e, dano, cat = 'normal', ponto = null, rotulo = '') {
  if (e.fora) return;
  if (e.escudo) { if (Math.random() < 0.15) texto3d(mouse.x, mouse.y, 'IMUNE', '#dcb8ff'); return; }
  e.semLevar = 0;
  e.hp -= dano;
  e.atingido = 0.1;
  const p = projetar(e);
  if (e.proj !== 'caixa') {
    numeroDano(ponto ? ponto.x : p.x, ponto ? ponto.y - 14 : p.topo + (p.pe - p.topo) * 0.25, dano, cat, rotulo);
    if (!e.proj) e.z = Math.min(1, e.z + (e.chefe ? 0.003 : 0.012));   // leva um tranco para trás
  }
  if (e.hp > 0) return;
  e.fora = 0.001;
  if (e.proj === 'caixa') { e.fora = 0.6; estilhacar(p.x, p.pe - 100 * p.esc, 14); ativarPoder(e.poder); return; }
  if (e.proj || e.clone) { e.fora = 0.6; som(700, 0.1, 'triangle', 0.06, 0.4); return; }
  J.abates++;
  ganharXP(e.chefe ? 40 : 2);
  contarCombo(e);
  estilhacar(p.x, (p.topo + p.pe) / 2, e.chefe ? 60 : J.infinito ? 12 : 7);
  if (e.chefe) { abalar(0.6); parar(0.08); }
  carregarHabilidade(e.chefe ? JACKIE.dados.habilidades.bulletTime.cargaChefe : JACKIE.dados.habilidades.bulletTime.cargaAbate);
  if (e.chefe) {
    // some junto com o chefe tudo que era dele
    for (const o of J.inimigos) if (o.proj || o.clone) o.fora = 9;
    soltarPiada(e.tipo.nome + ' tomou um fora. Anota na lápide.');
  } else if (J.abates % 7 === 0) soltarPiada(sorteia(DURANTE));
  J.efeitos.push({ tipo: 'partido', x: p.x, y: p.topo, vida: 1 });
  if (J.infinito) {
    const f = (e.chefe ? 30 : 1) * multiplicador();
    J.ganhoF += f; save.fragmentos += f;
    soltarMoedas(p.x, (p.topo + p.pe) / 2, f, 'F');
  } else {
    const d = (e.chefe ? 150 + J.fase * 40 : 8 + J.fase * 2);
    J.ganhoD += d; save.dinheiro += d;
    soltarMoedas(p.x, (p.topo + p.pe) / 2, d, 'D');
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
  const ang = rndTiro() * Math.PI * 2, raio = Math.sqrt(rndTiro()) * J.disp;
  const tiro = { x: mira.x + Math.cos(ang) * raio, y: mira.y + Math.sin(ang) * raio };
  // depois do disparo a arma sobe e abre
  J.recuo = Math.min(170, J.recuo + s.coice * (J.furia > 0 ? 0.3 : 1));
  J.lado = Math.max(-60, Math.min(60, J.lado + (rndTiro() - 0.5) * s.coice));
  J.disp = Math.min(s.espalha * 3.5, J.disp + s.espalha * 0.3);
  const alvos = J.inimigos.filter(e => !e.fora && naMira(e, s.calibre, tiro))
    .sort((a, b) => a.z - b.z).slice(0, s.perfura);
  J.efeitos.push({ tipo: 'faisca', x: tiro.x, y: tiro.y, vida: 0.12 });
  if (J.lentidao > 0) J.efeitos.push({ tipo: 'rastro', x: tiro.x, y: tiro.y, x0: W * 0.62, y0: H - 40, vida: 0.5, total: 0.5 });   // rastro da bala no Bullet Time
  let cabecaNoTiro = false;
  for (const e of alvos) {
    let d = s.dano * (J.triplo > 0 ? 3 : 1), cat = 'normal', rotulo = '', critico = false;
    if (rndTiro() < 0.08 * nivel('conhecimento')) { d *= 3; critico = true; cat = 'critico'; rotulo = 'FORA!'; }
    if ((J.oculos > 0 && !e.proj) || naCabeca(e, tiro)) {   // Óculos Escuros: todo acerto vale cabeça
      d *= 2.2;
      if (!e.escudo) {
        if (!critico) { cat = 'cabeca'; rotulo = 'NA CABEÇA!'; } else rotulo = 'FORA NA CABEÇA!';
        somCabeca(); J.cabecas++; cabecaNoTiro = true;
        if (critico) parar(0.04);
      }
    }
    if (nivel('morte')) e.lento = 0.5 + 0.35 * nivel('morte');
    ferir(e, d, cat, tiro, rotulo);
  }
  if (!alvos.length) return;
  marcarAcerto(cabecaNoTiro);
  abalar(cabecaNoTiro ? 0.09 : 0.05);
  const centro = alvos[0], c = projetar(centro);
  const outros = J.inimigos.filter(e => !e.fora && !alvos.includes(e));
  if (nivel('sangue') && rndTiro() < 0.3) {
    J.efeitos.push({ tipo: 'explosao', x: tiro.x, y: tiro.y, vida: 0.25 });
    for (const e of outros) {
      if (Math.abs(projetar(e).x - c.x) < 150 && Math.abs(e.z - centro.z) < 0.25) {
        ferir(e, s.dano * 0.4 * nivel('sangue'));
      }
    }
  }
  if (nivel('energia') && rndTiro() < 0.25) {
    const perto = outros.filter(e => !e.fora)
      .sort((a, b) => Math.abs(a.z - centro.z) - Math.abs(b.z - centro.z))[0];
    if (perto) {
      const q = projetar(perto);
      J.efeitos.push({ tipo: 'raio', x: c.x, y: (c.topo + c.pe) / 2, x2: q.x, y2: (q.topo + q.pe) / 2, vida: 0.15 });
      ferir(perto, s.dano * 0.6 * nivel('energia'));
    }
  }
}

// Bullet Time (antes "câmera lenta"): tecla Espaço/E, barra que enche derrubando inimigos
function usarHabilidade() {
  if (J.energia < 100 || J.lentidao > 0) return;
  J.energia = 0;
  J.lentidao = J.btTotal = J.s.btDur;
  somHabilidade();
  soltarPiada('Calma aí, galera. Um de cada vez... e bem devagar.');
}

function carregarHabilidade(quanto) {
  if (J.lentidao > 0 || J.energia >= 100) return;
  J.energia = Math.min(100, J.energia + quanto * J.s.btCarga);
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
