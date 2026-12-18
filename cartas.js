'use strict';

// Roguelike do modo infinito: XP da partida, sorteio e efeito das cartas, elite, baú, bar e árvore.
// Nada daqui age na campanha: carta() e arv() devolvem 0 fora do infinito.
const CARTAS = JACKIE.dados.cartas;
const ARVORE = JACKIE.dados.arvore;
const PRECO_BAR = JACKIE.dados.precoBar;

const carta = id => (J && J.infinito && J.cartas[id]) || 0;
const nv = id => nivel(id) + carta(id);                       // melhoria da loja + carta da partida
const temNo = id => (save.arvore[id] ? 1 : 0);                // para a tela da árvore
const arv = id => (semMelhorias ? 0 : temNo(id));             // para a partida (só no infinito)
const xpParaNivel = n => 8 + 4 * n;

function iniciarCartas() {
  J.rng.cartas = JACKIE.rng(J.semente ^ 0x2545f491);
  J.rng.saque = JACKIE.rng(J.semente ^ 0x6c8e9cf5);           // moeda dupla, gorjetas
  J.vidaMax = J.vida = 100 + 20 * arv('vida1') + 30 * arv('vida2');
  J.rerrolagens = 1 + arv('rerrola1') + arv('rerrola2');
  J.gorjetas = 30 * arv('gorjeta');
  if (regra('meiaVida')) J.vidaMax = J.vida = 50;
  if (regra('pente')) { recalcular(); J.municao = J.s.pente; }
  if (arv('btCheio')) J.energia = 100;
  if (arv('inicio')) {
    const comuns = Object.keys(CARTAS).filter(id => CARTAS[id].rar === 'comum' && id !== 'cura');
    pegarCarta(escolhe(J.rng.cartas, comuns));
  }
}

// refaz J.s com os bônus das cartas por cima das melhorias da loja
function recalcular() {
  const s = stats(J.arma), b = ARMAS[J.arma], c = carta;
  const forte = (1 + 0.2 * c('dano')) * (c('rancor') ? 1.6 : 1);
  s.dano *= forte * (b.perfura >= 99 || b.raio ? 1 + 0.15 * c('perfura') : 1);
  s.danoBala *= forte;
  s.danoTiro = s.dano * s.tiros;
  s.perfura += c('perfura');
  s.intervalo /= (1 + 0.12 * c('cadencia')) * (c('cafeina') ? 1.4 : 1);
  s.pente = Math.ceil(s.pente * (1 + 0.25 * c('pente'))) * (c('acumulador') ? 2 : 1);
  if (regra('pente')) s.pente = Math.ceil(s.pente / 2);
  s.recarga *= Math.pow(0.88, c('recarga')) * (c('acumulador') ? 1.5 : 1);
  s.calibre += 6 * c('calibre');
  if (s.raio) s.raio += 12 * c('calibre');
  s.coice *= Math.pow(0.85, c('precisao'));
  s.espalha *= Math.pow(0.85, c('precisao')) * (c('cafeina') ? 1.6 : 1);
  s.cabeca *= 1 + 0.2 * c('cabeca');
  s.btDur += c('btDuracao');
  s.btCarga *= 1 + 0.25 * c('btCarga');
  J.s = s;
}

function pegarCarta(id) {
  J.cartas[id] = carta(id) + 1;
  J.cartasPegas++;
  if (CARTAS[id].par) save.est.evolucoes++;
  if (id === 'vida') { J.vidaMax += 20; J.vida += 20; }
  else if (id === 'cura') J.vida = Math.min(J.vidaMax, J.vida + 35);
  else if (id === 'agiota') { J.vidaMax -= 30; J.vida = Math.min(J.vida, J.vidaMax); }
  else if (id === 'coracoes') J.coracoes++;
  const antes = J.s.pente;
  recalcular();
  if (J.s.pente > antes && !J.recarregando) J.municao += J.s.pente - antes;   // pente maior já vem com as balas
}

// ---------- sorteio ----------
const podeSair = id => carta(id) < CARTAS[id].max && !(id === 'cura' && J.vida >= J.vidaMax) && !(id === 'dedoQ' && !J.qId) && !(regra('semBT') && (id === 'btDuracao' || id === 'btCarga'));

function sortearCartas(quantas, comMaldita) {
  const r = J.rng.cartas, out = [];
  const evolucoes = Object.keys(CARTAS).filter(id => CARTAS[id].par && podeSair(id) && CARTAS[id].par.every(p => carta(p) >= CARTAS[p].max));
  if (evolucoes.length) out.push(escolhe(r, evolucoes));      // evolução pronta sempre aparece
  if (comMaldita && (J.onda >= 3 || regra('malditas')) && r() < (regra('malditas') ? 0.55 : 0.12) && out.length < quantas) {
    const m = Object.keys(CARTAS).filter(id => CARTAS[id].maldita && podeSair(id));
    if (m.length) out.push(escolhe(r, m));
  }
  const sorte = 1 + 0.5 * arv('sorte1') + 0.5 * arv('sorte2');
  const R = JACKIE.dados.raridades, pesos = { comum: R.comum.peso, raro: R.raro.peso * sorte, epico: R.epico.peso * sorte };
  while (out.length < quantas) {
    const livres = Object.keys(CARTAS).filter(id => !CARTAS[id].par && !CARTAS[id].maldita && podeSair(id) && !out.includes(id));
    if (!livres.length) break;
    const rars = Object.keys(pesos).filter(q => livres.some(id => CARTAS[id].rar === q));
    const rar = sortearPeso(r, rars, q => pesos[q]);
    out.push(sortearPeso(r, livres.filter(id => CARTAS[id].rar === rar), id => carta(id) ? 2 : 1));   // quem você já tem sai mais: facilita fechar a build
  }
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}

function sortearPeso(r, lista, peso) {
  let x = r() * lista.reduce((t, i) => t + peso(i), 0);
  for (const i of lista) { x -= peso(i); if (x < 0) return i; }
  return lista[lista.length - 1];
}

// ---------- XP da partida, gorjetas e moeda dupla ----------
function ganharXpPartida(q) {
  J.xpRun += q * (1 + 0.15 * arv('estudo'));
  while (J.xpRun >= xpParaNivel(J.nivelRun)) { J.xpRun -= xpParaNivel(J.nivelRun); J.nivelRun++; J.pendentes++; }
}

// chamado por ferir() quando alguém leva um fora; devolve o multiplicador de fragmentos
function saqueDoAbate(e, p) {
  const elite = e.chefe && e.tipo.elite;
  ganharXpPartida(elite ? 20 : e.chefe ? 12 : 1);
  const dobro = (J.rng.saque() < 0.12 * carta('moeda') ? 2 : 1) * (carta('agiota') ? 2 : 1);
  const g = (elite ? 20 : e.chefe ? 8 : J.rng.saque() < 0.2 ? 1 : 0) * dobro * (regra('gorjetas') ? 2 : 1);
  if (g) { J.gorjetas += g; texto3d(p.x, p.topo - 12, `+${g} 🍺`, '#ffd86b', 18); }
  if (elite) J.fila.push('bau');
  return dobro;
}

// bônus de dano que muda a todo momento (Embalo); 1 na campanha
const danoDaPartida = () => 1 + 0.005 * carta('embalo') * Math.min(40, J.combo || 0);

// ---------- elite (a cada 5 ondas) ----------
function chefeElite(n) {
  const base = chefeDaFase(1 + Math.floor(rnd() * Math.min(TOTAL_FASES, n * 2)));
  return {
    ...base, elite: true, nome: 'ELITE · ' + base.nome, vida: base.vida * Math.min(1.6, 0.9 + n * 0.04),
    dica: base.dica + ' Vale um baú!',
    agir(e, dt) {
      const k = base.agir(e, dt);
      e.tElite = (e.tElite || 4) - dt;
      if (e.tElite <= 0) { e.tElite = 4; lancar(e, 'flecha'); }
      return k;
    },
  };
}

// ---------- telas entre um tiro e outro: escolha de carta, baú e bar ----------
// chamada no fim de atualizar() e ao fechar cada uma dessas telas
function proximaTela() {
  if (J.pendentes > 0) { J.pendentes--; abrirEscolha(); return; }
  const t = J.fila.shift();
  if (t === 'bau') abrirBau();
  else if (t === 'bar') abrirBar();
  else tela = 'jogo';
}

function abrirTela(nome, dados) {
  tela = nome;
  mouse.baixo = mouse.toque = false;
  J.painel = { t0: relogio, ...dados };
}

const melhorRaridade = ids => JACKIE.dados.ordemRaridade[Math.max(0, ...ids.map(id => JACKIE.dados.ordemRaridade.indexOf(CARTAS[id].rar)))];

function abrirEscolha() {
  const ids = sortearCartas(3 + arv('quarta') + carta('indeciso'), true);
  if (!ids.length) { proximaTela(); return; }
  abrirTela('cartas', { ids });
  sequencia([523, 784, 1047], 0.07, 'triangle', 0.09);
  somRaridade(melhorRaridade(ids));
}

function escolherCarta(i) {
  const id = J.painel.ids[i];
  if (!id || !painelPronto()) return;
  pegarCarta(id);
  som(660, 0.2, 'triangle', 0.1, 1.6);
  proximaTela();
}

function rerrolar() {
  if (J.rerrolagens <= 0 || !painelPronto()) return;
  J.rerrolagens--;
  abrirEscolha();
}

// meio segundo sem aceitar clique: o tiro que subiu de nível não escolhe carta sem querer
const painelPronto = () => relogio - J.painel.t0 > 500;

function abrirBau() {
  const r = J.rng.cartas(), n = Math.max(1 + arv('bauCheio'), r < 0.15 ? 3 : r < 0.5 ? 2 : 1), ids = [];
  for (let i = 0; i < n; i++) {   // uma por vez: cada carta já conta para a próxima
    const [id] = sortearCartas(1, false);
    if (id) { ids.push(id); pegarCarta(id); }
  }
  abrirTela('bau', { ids });
  sequencia([262, 330, 392, 523, 659, 784], 0.08, 'triangle', 0.1);
  somRaridade(melhorRaridade(ids));
}

function abrirBar() {
  abrirTela('bar', { ids: sortearCartas(3, true), vendidas: [], frase: sorteia(BAR), curas: 0, dados: 0 });
  sequencia([196, 247, 294, 370], 0.12, 'sine', 0.12);
}

const precoNoBar = {
  carta: id => PRECO_BAR[CARTAS[id].rar],
  cura: () => PRECO_BAR.cura * (1 + J.painel.curas),
  rerrolar: () => PRECO_BAR.rerrolar * (1 + J.painel.dados),
};

function comprarNoBar(tipo, i) {
  const p = J.painel, id = p.ids[i];
  if (tipo === 'carta' && (!id || p.vendidas.includes(i) || carta(id) >= CARTAS[id].max)) return false;
  if (tipo === 'cura' && J.vida >= J.vidaMax) return false;
  const preco = precoNoBar[tipo](id);
  if (J.gorjetas < preco) return false;
  J.gorjetas -= preco;
  if (tipo === 'carta') { p.vendidas.push(i); pegarCarta(id); }
  else if (tipo === 'cura') { p.curas++; J.vida = Math.min(J.vidaMax, J.vida + 40); }
  else { p.dados++; J.rerrolagens++; }
  som(500, 0.2, 'triangle', 0.1, 2);
  return true;
}

// ---------- entre ondas e fim ----------
function fimDaOnda(acabou) {
  if (!carta('indeciso')) J.vida = Math.min(J.vidaMax, J.vida + (arv('repouso') ? 30 : 15));
  if (acabou % 10 === 0) J.fila.push('bar');
}

// nó "Recaída": uma vez por partida, em vez de perder
function segundaChance() {
  if (!J.infinito || J.usouChance || !arv('recaida')) return false;
  J.usouChance = true;
  J.vida = J.vidaMax / 2;
  for (const e of J.inimigos) if (e.proj !== 'caixa') { e.z = Math.max(e.z, 0.75); e.atordoado = 1.5; }
  J.grito = 'RECAÍDA!'; J.gritoTempo = 1.6;
  abalar(0.6);
  somRaridade('lendario');
  return true;
}

// ---------- Árvore Paranormal ----------
const noLiberado = id => !ARVORE[id].pede || temNo(ARVORE[id].pede);
function comprarNo(id) {
  const n = ARVORE[id];
  if (temNo(id) || !noLiberado(id) || save.fragmentos < n.preco) return false;
  save.fragmentos -= n.preco;
  save.arvore[id] = true;
  gravar();
  sequencia([392, 523, 784], 0.08, 'triangle', 0.1);
  return true;
}
