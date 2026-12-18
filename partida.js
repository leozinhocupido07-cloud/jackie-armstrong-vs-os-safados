'use strict';

// Partida: estado, ondas, criação de inimigos e o passo de atualização.
// id = arma usada. Balas e Energia valem para todas; o resto é da própria arma (a M16 usa os ids sem prefixo)
function stats(id) {
  const b = ARMAS[id], n = k => nivel(id === 'm16' ? k : `${id}_${k}`), esp = b.especial ? n(b.especial.id) : 0;
  const perfuraTudo = b.perfura >= 99 || b.raio;   // nessas, "Bala perfurante" vira dano
  const tiros = (b.tiros || 1) + (id === 'escopeta' ? esp : 0);
  const dano = b.dano * (1 + 0.35 * nivel('dano')) * (perfuraTudo ? 1 + 0.1 * nivel('perfura') : 1);
  return {
    dano, tiros, danoTiro: dano * tiros,
    danoBala: ARMAS.m16.dano * (1 + 0.35 * nivel('dano')),   // base da Granada de Confete: igual com qualquer arma
    perfura: b.perfura + nivel('perfura'),
    calibre: b.calibre + 6 * nivel('calibre'),
    intervalo: b.intervalo / (1 + 0.12 * n('cadencia')),
    pente: b.pente + b.pentePasso * n('pente'),
    recarga: b.recarga * Math.pow(0.85, n('recarga')),
    coice: (b.coice + (1.1 * nivel('dano') + 0.7 * n('cadencia') + 1.5 * nivel('perfura')) * (b.coice / 9)) * (1 - 0.15 * n('freio')),
    espalha: (b.espalha + 1.4 * n('cadencia') * (b.espalha / 11)) * (1 - 0.18 * n('precisao')),
    abre: b.abre, abreMax: b.abreMax, volta: b.volta, flash: b.flash, zoom: b.zoom || 0,
    queda: b.queda || 0, empurra: b.empurra || 0,
    cabeca: (b.cabeca || 2.2) + (id === 'sniper' ? 0.5 * esp : 0),
    duplo: id === 'uzis' ? 0.08 * esp : 0,
    raio: b.raio ? b.raio * (1 + 0.15 * esp) + 6 * nivel('calibre') : 0,
    prende: b.prende ? b.prende + 0.5 * esp : 0,
    // Bullet Time (melhorias da aba BULLET TIME)
    btDur: JACKIE.dados.habilidades.bulletTime.duracao + nivel('bt_duracao'),
    btCarga: 1 + 0.2 * nivel('bt_carga'),
    btEscala: JACKIE.dados.habilidades.bulletTime.escalas[nivel('bt_parar')],
  };
}

// desafio = { data, regra, arma, q, valendo } no desafio diário (desafio.js)
function iniciar(fase, infinito, semente = JACKIE.semente(), desafio = null) {
  semMelhorias = !!desafio;
  const arma = desafio ? desafio.arma : armaEscolhida(), s = stats(arma);
  J = {
    fase, infinito, onda: 1, arma, s, semente, tempo: 0,
    // três fluxos de sorteio (ver base.js): mundo (ondas e inimigos), extras (caixas de poder) e tiro
    rng: { mundo: JACKIE.rng(semente), extras: JACKIE.rng(semente ^ 0x9e3779b9), tiro: JACKIE.rng(semente ^ 0x85ebca6b) },
    vida: 100, energia: 0, lentidao: 0, recuo: 0, lado: 0, disp: s.espalha, municao: s.pente, recarregando: 0, espera: 0,
    inimigos: [], efeitos: [], clarao: 0, piada: '', piadaTempo: 0, anuncio: null, anuncioTempo: 0, restantes: 0, proximo: 0.8,
    combo: 0, comboTempo: 0, grito: '', gritoTempo: 0, tremor: 0, furia: 0, triplo: 0, caixaTempo: 7,
    abates: 0, ganhoD: 0, ganhoF: 0, flash: 0, dor: 0, aviso: 0,
    // suco (suco.js)
    parada: 0, marcadorT: 0, marcadorG: false, moedas: [], pendD: 0, pendF: 0, exibD: save.dinheiro, exibF: save.fragmentos,
    plinT: 0, plinTom: 0, bump: 0, pontos: 0, cabecas: 0, maiorCombo: 0, comboPerdidoT: 0,
    resSomN: 0, resDing: false, resPula: false,
    // nível do Jackie e habilidades (conta.js, habilidades.js)
    xpGanho: 0, btTotal: s.btDur, btAtivo: false, batida: 0,
    qId: desafio ? desafio.q : habEscolhida(), qRec: 0, qMax: 1, qFlash: 0, bloqueio: 0, oculos: 0, granada: null, ligacaoT: 0,
    // armas (arsenal.js)
    zoom: 0, ladoTiro: 1, buques: [],
    // cartas do infinito (cartas.js, cartas_efeitos.js)
    desafio, ganhoC: 0, levouBeijos: 0, confere: 0,
    vidaMax: 100, cartas: {}, cartasPegas: 0, xpRun: 0, nivelRun: 1, pendentes: 0, fila: [], painel: null, rerrolagens: 0, gorjetas: 0, usouChance: false,
    droneT: 0, coracoes: 0, coracaoT: 0, blindT: 0, fantasmaT: 0, fantasmaV: 0, raioT: 0,
  };
  if (infinito) iniciarCartas();
  prepararOnda();
  tela = 'jogo';
}

const forca = () => J.infinito ? J.onda : J.fase;

const rnd = () => J.rng.mundo();
const rndExtra = () => J.rng.extras();
const rndTiro = () => J.rng.tiro();

function prepararOnda() {
  const n = forca();
  J.restantes = J.infinito ? 18 + n * 5 : Math.min(50, 12 + n * 2);
  J.aviso = 2;
  // todo nivel tem chefe; ele entra na metade da onda
  J.chefePendente = J.infinito ? (n % (regra('elites') ? 3 : 5) === 0 ? chefeElite(n) : n % 3 === 0 ? chefeDaFase(1 + Math.floor(rnd() * Math.min(TOTAL_FASES, n * 2))) : null) : chefeDaFase(n);
  J.metade = Math.floor(J.restantes / 2);
}

const vidaBase = n => J.infinito ? (16 + n * 7 + n * n * 0.9) * Math.pow(JACKIE.config.crescimentoInfinito, Math.max(0, n - 8)) : 34 + n * 11 + n * n * 0.55;

// aparência antiga (roupa, cabelo...) usava estes sorteios; pular mantém as ondas iguais para a mesma semente
function pularSorteios(fonte, n) { while (n--) fonte(); }

// fonte = de onde vêm os sorteios (por padrão o mundo; chefes usam o próprio fluxo)
function criarInimigo(chefe, fonte = rnd) {
  const n = forca();
  const dif = J.infinito ? null : JACKIE.dificuldadeDa(n);   // dados/dificuldade.js
  const hp = vidaBase(n) * (chefe ? chefe.vida : 1) * (dif ? (chefe ? dif.chefe : dif.vida) : 1);
  const e = {
    chefe: !!chefe, tipo: chefe || null,
    sprite: chefe ? chefe.sprite : escolhe(fonte, ['vermelho', 'jaqueta', 'dakry', 'dakry_corvo']),
    x: (fonte() - 0.5) * (chefe ? 0.6 : 1.5),
    z: 1,
    vx: 0, troca: 0,
    hp, max: hp,
    vel: chefe ? 0.032 + Math.min(n, 30) * 0.0008 : (0.074 + Math.min(n, 30) * 0.0034) * (0.8 + fonte() * 0.4),
    fase: (pularSorteios(fonte, chefe ? 3 : 5), fonte() * 6),
    r: JACKIE.rng(Math.floor(fonte() * 4294967296)),   // sorteio próprio deste inimigo
    lento: 0, fora: 0, atingido: 0, beijosAntes: J.levouBeijos,
    t: 2, modo: 'parado', semLevar: 0, escudo: false, invisivel: false,
  };
  if (dif && !chefe) e.vel *= dif.vel;
  if (!chefe) sortearTipo(e);
  J.inimigos.push(e);
  return e;
}

function atualizar(dt) {
  J.tempo += dt;
  J.espera -= dt;
  J.lentidao -= dt;
  const ritmo = J.lentidao > 0 ? J.s.btEscala : 1;
  const atirando = mouse.baixo && !J.recarregando;
  const volta = Math.exp(-dt * (atirando ? J.s.volta : 7));
  J.recuo *= volta;
  J.lado *= volta;
  J.zoom += ((J.s.zoom && mouse.direito ? 1 : 0) - J.zoom) * Math.min(1, dt * 10);   // luneta da sniper
  J.disp = Math.max(J.s.espalha * (1 - 0.97 * J.zoom), J.disp - dt * (J.s.zoom ? 260 : atirando ? 12 : 90));
  J.flash -= dt;
  J.dor -= dt;
  J.aviso -= dt;
  J.clarao -= dt;
  J.piadaTempo -= dt;
  J.comboTempo -= dt;
  if (J.comboTempo <= 0 && J.combo) perderCombo();
  atualizarSuco(dt);
  atualizarHabilidades(dt);
  atualizarBuques(dt);
  if (J.infinito) atualizarCartas(dt);
  J.gritoTempo -= dt;
  J.tremor -= dt;
  J.furia -= dt;
  J.triplo -= dt;
  if (J.infinito) {
    J.caixaTempo -= dt;
    if (J.caixaTempo <= 0) { soltarCaixa(); J.caixaTempo = 9 + rndExtra() * 5; }
  }
  if (J.recarregando) {
    J.recarregando -= dt;
    if (J.recarregando <= 0) { J.recarregando = 0; J.municao = J.s.pente; somRecarregou(J.arma); }
  } else if ((mouse.baixo || mouse.toque) && J.espera <= 0) {
    if (J.municao > 0) atirar(); else recarregar();
  }
  mouse.toque = false;

  if (J.chefePendente && J.restantes <= J.metade) {
    const tipo = J.chefePendente;
    J.chefePendente = null;
    criarInimigo(tipo);
    J.anuncio = tipo; J.anuncioTempo = 3.5;
    somChefe(tipo);
  }
  J.anuncioTempo -= dt;
  J.proximo -= dt * ritmo;
  if (J.restantes > 0 && J.proximo <= 0 && J.inimigos.length < 30) {
    criarInimigo(false);
    J.restantes--;
    const intervalo = J.infinito ? Math.max(0.16, 0.75 - J.onda * 0.05) : Math.max(0.45, 1.15 - J.fase * 0.035);
    J.proximo = intervalo * (0.7 + rnd() * 0.6);
  }

  for (const e of J.inimigos) {
    e.fase += dt * 8 * ritmo;
    const de = dt * ritmo;
    e.atingido -= dt;
    if (e.fora) { e.fora += dt; continue; }
    if (e.atordoado > 0) { e.atordoado -= de; continue; }   // Ligação da Ex / Visualizou e Não Respondeu
    e.lento -= de;
    let k = e.lento > 0 ? 1 - 0.12 * Math.min(6, nv('morte')) * (e.chefe ? 0.5 : 1) : 1;
    e.troca -= de;
    if (e.troca <= 0) {
      e.troca = 0.4 + e.r() * 1.1;
      e.vx = (e.r() - 0.5) * (0.5 + Math.min(forca(), 14) * 0.08) * (e.chefe ? 0.4 : 1);
    }
    e.x += e.vx * de * k;
    if (Math.abs(e.x) > 0.95) { e.x = Math.sign(e.x) * 0.95; e.vx *= -1; }
    if (e.chefe && !e.clone) k *= e.tipo.agir(e, de);
    if (e.comum) k *= agirComum(e, de);
    if (carta('rancor') && !e.proj) k *= 1.2;
    if (regra('rapidos') && !e.proj) k *= 1.25;
    e.z -= e.vel * de * k;
    if (e.z <= 0 && e.proj === 'caixa') e.fora = 9;
    else if (e.z <= 0) {
      J.dor = 0.4;
      tocar('dor');
      if (e.chefe && !e.clone) {
        // chefe rouba um beijao e recua
        levarBeijo(e.tipo.rainha ? 60 : 45);
        e.z = 0.7; e.modo = 'parado'; e.t = 1.5;
      } else {
        e.fora = 9;
        levarBeijo(e.proj ? 10 : J.infinito ? 10 : 20);
      }
    }
  }
  J.inimigos = J.inimigos.filter(e => e.fora < 0.9);
  for (const f of J.efeitos) {
    f.vida -= dt;
    if (f.tipo === 'texto' || f.tipo === 'partido') f.y -= 50 * dt;
    else if (f.tipo === 'dano') f.y -= 70 * dt;
    else if (f.tipo === 'estilhaco' || f.tipo === 'glifo') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; }
  }
  J.efeitos = J.efeitos.filter(f => f.vida > 0);

  if (J.vida <= 0 && !segundaChance()) {
    if (J.desafio) terminarDesafio();
    else if (J.infinito) save.recorde = Math.max(save.recorde, J.onda);
    verificarConquistas();
    gravar();
    mouse.baixo = false;
    J.frase = sorteia(DERROTAS);
    calarMusica(4.4);
    tocar('derrota');
    tela = 'derrota';
  } else if (!J.restantes && !J.chefePendente && !J.inimigos.length) {
    if (J.infinito) {
      J.onda++;
      ganharXP(15 * J.onda);
      if (!J.desafio) {
        if (J.onda > save.recorde && J.onda % 5 === 0) ganharCoracoes(BAUS.ganhos.ondas5);
        save.recorde = Math.max(save.recorde, J.onda);
      }
      const d = JACKIE.dados.dinheiroInfinito.onda(J.onda - 1);
      J.ganhoD += d; save.dinheiro += d;
      soltarMoedas(W / 2, 300, d, 'D');
      texto3d(W / 2, 330, `+$ ${d}`, '#e3c9ff', 30);
      fimDaOnda(J.onda - 1);
      J.grito = 'ONDA ' + J.onda + '!'; J.gritoTempo = 1.2;
      prepararOnda();
    } else {
      const bonus = 60 + J.fase * 30;
      save.dinheiro += bonus;
      ganharXP(60 + J.fase * 10);
      J.ganhoD += bonus;
      const ultima = J.fase === TOTAL_FASES;
      if (ultima ? !save.est.zerou : J.fase === save.fase) ganharCoracoes(BAUS.ganhos.fase);   // só na primeira vez
      if (ultima) { save.est.zerou = 1; save.zerouCom[J.arma] = true; }
      save.fase = Math.min(TOTAL_FASES, Math.max(save.fase, J.fase + 1));
      verificarConquistas();
      mouse.baixo = false;
      J.frase = sorteia(VITORIAS);
      calarMusica(2.2);
      tocar('vitoria');
      tela = J.fase === TOTAL_FASES ? 'final' : 'vitoria';
    }
    gravar();
  }
  J.confere += dt;
  if (J.confere > 0.5 && tela === 'jogo') { J.confere = 0; verificarConquistas(); }
  if (J.infinito && tela === 'jogo' && (J.pendentes || J.fila.length)) proximaTela();
}
