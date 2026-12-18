'use strict';

// Tiro e dano: posição dos inimigos na tela, acerto, habilidade e recarga.
// posição na tela: z=1 é longe, z=0 é na cara do Jackie
function projetar(e) {
  const perto = 1 - e.z;
  const esc = (0.45 + perto * perto * 1.15 + perto * 0.25) * (e.chefe ? (e.tipo.rainha ? 2.1 : 1.65) : 1);
  const pe = HORIZONTE + 40 + perto * perto * 330 - (e.pulo || 0) * esc;
  const x = W / 2 + e.x * (260 + perto * 330);
  return { x, pe, esc, topo: pe - alturaDe(e) * esc };
}

const alvoMira = () => ({ x: mouse.x + J.lado, y: mouse.y - J.recuo });

function naMira(e, folga, ponto) {
  const p = projetar(e);
  if (e.proj) return Math.hypot(ponto.x - p.x, ponto.y - (p.pe - 100 * p.esc)) < 34 * p.esc + 14 + folga;
  return Math.abs(ponto.x - p.x) < 36 * larguraDe(e) * p.esc + folga &&
         ponto.y > p.topo - folga && ponto.y < p.pe + folga;
}

function texto3d(x, y, t, cor, tam = 22) {
  efeito({ tipo: 'texto', x, y, t, cor, tam, vida: 0.8 });
}

// cat: 'normal' | 'cabeca' | 'critico' (só muda o número de dano mostrado); ponto: onde mostrar o número
function ferir(e, dano, cat = 'normal', ponto = null, rotulo = '') {
  if (e.fora) return;
  if (e.escudo) { tocar('imune'); if (Math.random() < 0.15) texto3d(mouse.x, mouse.y, 'IMUNE', '#dcb8ff'); return; }
  e.semLevar = 0;
  e.hp -= dano;
  e.atingido = 0.1;
  const p = projetar(e);
  if (e.proj !== 'caixa') {
    numeroDano(ponto ? ponto.x : p.x, ponto ? ponto.y - 14 : p.topo + (p.pe - p.topo) * 0.25, dano, cat, rotulo);
    if (!e.proj) e.z = Math.min(1, e.z + (e.chefe ? 0.003 : 0.012));   // leva um tranco para trás
  }
  if (carta('nota') && !e.chefe && !e.proj && e.hp > 0 && e.hp <= e.max * 0.08 * carta('nota')) { e.hp = 0; texto3d(p.x, p.topo - 30, 'TEXTÃO!', '#9dffcf'); }
  if (e.hp > 0) return;
  e.fora = 0.001;
  if (e.proj === 'caixa') { e.fora = 0.6; estilhacar(p.x, p.pe - 100 * p.esc, 14); ativarPoder(e.poder); return; }
  if (e.proj || e.clone) { e.fora = 0.6; tocar('projetil'); return; }
  J.abates++;
  save.est.foras++;
  if (e.chefe) {
    save.est.chefes++;
    if (e.beijosAntes === J.levouBeijos) save.est.limpos++;   // ninguém encostou desde que o chefe entrou
    if (e.tipo.elite) save.est.elites++;
  }
  ganharXP(e.chefe ? 40 : 2);
  contarCombo(e);
  efeitoFora(p.x, (p.topo + p.pe) / 2, e.chefe ? 60 : J.infinito ? 12 : 7);
  if (e.chefe) { abalar(0.6); parar(0.08); }
  carregarHabilidade(e.chefe ? JACKIE.dados.habilidades.bulletTime.cargaChefe : JACKIE.dados.habilidades.bulletTime.cargaAbate);
  if (e.chefe) {
    // some junto com o chefe tudo que era dele
    for (const o of J.inimigos) if (o.proj || o.clone) o.fora = 9;
    soltarPiada(e.tipo.nome + ' tomou um fora. Anota na lápide.');
  } else if (J.abates % 7 === 0) soltarPiada(sorteia(DURANTE));
  efeito({ tipo: 'partido', x: p.x, y: p.topo, vida: 1 });
  if (J.infinito) {
    const f = (e.chefe ? 30 : 1) * multiplicador() * saqueDoAbate(e, p);
    J.ganhoF += f; save.fragmentos += f;
    soltarMoedas(p.x, (p.topo + p.pe) / 2, f, 'F');
    const d = JACKIE.dados.dinheiroInfinito[e.chefe ? 'chefe' : 'abate'](J.onda);
    J.ganhoD += d; save.dinheiro += d;
    if (e.chefe) soltarMoedas(p.x, (p.topo + p.pe) / 2, d, 'D');   // nos comuns só o contador sobe, para não encher a tela
  } else {
    const d = (e.chefe ? 150 + J.fase * 40 : 8 + J.fase * 2);
    J.ganhoD += d; save.dinheiro += d;
    soltarMoedas(p.x, (p.topo + p.pe) / 2, d, 'D');
  }
}

// dano de um projétil (ou explosão) em um inimigo, com Sobrecarga e tiro na cabeça
function calcularDano(e, base, cabeca) {
  const r = { d: base * (J.triplo > 0 ? 3 : 1) * danoDaPartida(), critico: false, cabeca: false };
  if (rndTiro() < 0.08 * nv('conhecimento')) { r.d *= 3; r.critico = true; }
  if (cabeca || (J.oculos > 0 && !e.proj)) { r.d *= J.s.cabeca; r.cabeca = !e.escudo; }   // Óculos Escuros: todo acerto vale cabeça
  else if (regra('cabeca') && !e.proj) r.d *= 0.5;
  return r;
}

// aplica o dano já somado em um inimigo; devolve true se foi na cabeça
function aplicarAcerto(e, r, ponto) {
  const cat = r.critico ? 'critico' : r.cabeca ? 'cabeca' : 'normal';
  const rotulo = r.critico ? (r.cabeca ? 'FORA NA CABEÇA!' : 'FORA!') : r.cabeca ? 'NA CABEÇA!' : '';
  if (r.cabeca) {
    tocar('cabeca'); J.cabecas++; save.est.cabecas++;
    if (r.critico) parar(0.04);
  }
  if (nv('morte')) e.lento = 0.5 + 0.35 * nv('morte');
  ferir(e, r.d, cat, ponto, rotulo);
  if (!e.fora && !e.escudo && !e.proj) {
    if (J.s.empurra) e.z = Math.min(1, e.z + J.s.empurra * (1 - e.z) * (e.chefe ? 0.2 : 1));
    if (J.s.prende) prender(e);
  }
  return r.cabeca;
}

// poderes de Energia que saem de um acerto: Descarga (área) e Corrente (raio)
function energiaNoAcerto(alvos, ponto) {
  const centro = alvos[0], c = projetar(centro);
  const outros = J.inimigos.filter(e => !e.fora && !alvos.includes(e));
  if (nv('sangue') && rndTiro() < 0.3) {
    efeito({ tipo: 'explosao', x: ponto.x, y: ponto.y, vida: 0.25 });
    for (const e of outros) {
      if (Math.abs(projetar(e).x - c.x) < 150 && Math.abs(e.z - centro.z) < 0.25) {
        ferir(e, J.s.danoTiro * 0.4 * nv('sangue'));
      }
    }
  }
  if (nv('energia') && rndTiro() < 0.25) {
    const perto = outros.filter(e => !e.fora)
      .sort((a, b) => Math.abs(a.z - centro.z) - Math.abs(b.z - centro.z))[0];
    if (perto) {
      const q = projetar(perto);
      efeito({ tipo: 'raio', x: c.x, y: (c.topo + c.pe) / 2, x2: q.x, y2: (q.topo + q.pe) / 2, vida: 0.15 });
      ferir(perto, J.s.danoTiro * 0.6 * nv('energia'));
    }
  }
  cartasNoAcerto(alvos, ponto);
}

function atirar() {
  const s = J.s;
  if (J.furia <= 0) J.municao--;
  J.espera = J.furia > 0 ? s.intervalo * 0.6 : s.intervalo;
  J.flash = s.flash;
  J.ladoTiro = -J.ladoTiro;   // Uzis: uma de cada vez
  somTiro(J.arma);
  // cada projétil sai em um ponto sorteado dentro do círculo de espalhamento
  const mira = alvoMira(), tiros = [];
  const quantos = s.tiros + (s.duplo && rndTiro() < s.duplo ? 1 : 0);
  for (let i = 0; i < quantos; i++) {
    const ang = rndTiro() * Math.PI * 2, raio = Math.sqrt(rndTiro()) * J.disp;
    tiros.push({ x: mira.x + Math.cos(ang) * raio, y: mira.y + Math.sin(ang) * raio });
  }
  // depois do disparo a arma sobe e abre
  J.recuo = Math.min(170, J.recuo + s.coice * (J.furia > 0 ? 0.3 : 1));
  J.lado = Math.max(-60, Math.min(60, J.lado + (rndTiro() - 0.5) * s.coice));
  J.disp = Math.max(J.disp, Math.min(s.espalha * s.abreMax, J.disp + s.espalha * s.abre));
  if (s.raio) { lancarBuque(tiros[0]); return; }

  // soma o dano por inimigo: a escopeta mostra um número só em cada alvo
  const acertos = new Map();
  for (const tiro of tiros) {
    const alvos = J.inimigos.filter(e => !e.fora && naMira(e, s.calibre, tiro))
      .sort((a, b) => a.z - b.z).slice(0, s.perfura);
    efeito({ tipo: 'faisca', x: tiro.x, y: tiro.y, vida: 0.12 });
    if (J.lentidao > 0) efeito({ tipo: 'rastro', x: tiro.x, y: tiro.y, x0: W * (J.arma === 'uzis' ? 0.5 + J.ladoTiro * 0.25 : 0.62), y0: H - 40, vida: 0.5, total: 0.5 });   // rastro da bala no Bullet Time
    for (const e of alvos) {
      const r = calcularDano(e, s.dano * (s.queda ? Math.max(0.2, 1 - s.queda * e.z) : 1), naCabeca(e, tiro));
      const a = acertos.get(e);
      if (!a) acertos.set(e, { ...r, ponto: tiro });
      else { a.d += r.d; a.critico = a.critico || r.critico; a.cabeca = a.cabeca || r.cabeca; }
    }
  }
  if (!acertos.size) return;
  let cabecaNoTiro = false;
  for (const [e, a] of acertos) if (aplicarAcerto(e, a, a.ponto)) cabecaNoTiro = true;
  marcarAcerto(cabecaNoTiro);
  abalar(cabecaNoTiro ? 0.09 : 0.05);
  const alvos = [...acertos.keys()];
  energiaNoAcerto(alvos, acertos.get(alvos[0]).ponto);
}

// Bullet Time (antes "câmera lenta"): tecla Espaço/E, barra que enche derrubando inimigos
function usarHabilidade() {
  if (J.energia < 100 || J.lentidao > 0 || regra('semBT')) return;
  J.energia = 0;
  J.lentidao = J.btTotal = J.s.btDur;
  tocar('bt_entra');
  if (carta('pausa')) for (const e of J.inimigos) if (emJogo(e)) e.atordoado = Math.max(e.atordoado || 0, 3 * J.s.btEscala);   // o relógio do atordoamento anda devagar no Bullet Time
  soltarPiada('Calma aí, galera. Um de cada vez... e bem devagar.');
}

function carregarHabilidade(quanto) {
  if (J.lentidao > 0 || J.energia >= 100 || regra('semBT')) return;
  J.energia = Math.min(100, J.energia + quanto * J.s.btCarga);
  if (J.energia >= 100) tocar('bt_pronto');
}

function naCabeca(e, ponto) {
  if (e.proj) return false;
  const p = projetar(e);
  return Math.abs(ponto.x - p.x) < 22 * p.esc + J.s.calibre * 0.4 &&
         ponto.y > p.topo - 6 && ponto.y < p.topo + (p.pe - p.topo) * cabecaDe(e);
}

function soltarPiada(t) { J.piada = t; J.piadaTempo = 3.5; }

function recarregar() {
  if (J.recarregando || J.municao === J.s.pente) return;
  J.recarregando = J.s.recarga;
  somRecarga(J.arma);
}
