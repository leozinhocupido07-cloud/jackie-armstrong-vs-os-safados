'use strict';

// Conta do Jackie: XP, nível, desbloqueios e a tela de "subiu de nível".
const NIVEIS = JACKIE.dados.niveis;
const nivelJackie = () => NIVEIS.nivelDe(save.xp);

function ganharXP(q) {
  const antes = nivelJackie();
  save.xp += q;
  if (J) J.xpGanho += q;
  const depois = nivelJackie();
  if (depois > antes && J && tela === 'jogo') {
    J.grito = 'NÍVEL ' + depois + '!';
    J.gritoTempo = 1.5;
    somNivel();
  }
}

const somNivel = () => sequencia([523, 659, 784, 1047, 1319, 1568], 0.08, 'square', 0.07);

// em que nível uma recompensa libera (ou 0 se não existe na tabela)
function nivelDaRecompensa(tipo, id) {
  const r = NIVEIS.recompensas.find(r => r.tipo === tipo && r.id === id);
  return r ? r.nivel : 0;
}
const habDesbloqueada = id => nivelJackie() >= nivelDaRecompensa('habilidade', id);
const slotQLiberado = () => nivelJackie() >= nivelDaRecompensa('slotQ', 'q');

// habilidade escolhida para o Q (se a salva não vale, usa a primeira liberada)
function habEscolhida() {
  if (!slotQLiberado()) return '';
  if (save.habQ && habDesbloqueada(save.habQ)) return save.habQ;
  return Object.keys(JACKIE.dados.habilidadesQ).find(habDesbloqueada) || '';
}

// recompensa já funciona no jogo? (o que ainda não existe aparece como "em breve")
function recompensaExiste(r) {
  if (r.tipo === 'arma') return !!(JACKIE.dados.armas && JACKIE.dados.armas[r.id]);
  if (r.tipo === 'bau') return !!JACKIE.dados.baus;
  return true;
}

function textoRecompensa(r) {
  if (r.tipo === 'habilidade') return 'Habilidade: ' + JACKIE.dados.habilidadesQ[r.id].nome;
  if (r.tipo === 'dinheiro') return `Bônus: $ ${r.valor}`;
  if (r.tipo === 'fragmentos') return `Bônus: ✦ ${r.valor} fragmentos`;
  if (r.tipo === 'arma') return 'Arma: ' + r.nome;
  return r.nome;
}

// ---------- tela "subiu de nível" ----------
let nivelTela = null;     // { nivel, lista, pagina }
let aposNivel = null;     // o que fazer depois de fechar a tela

// roda a ação; se o Jackie subiu de nível desde a última vez, mostra os desbloqueios antes
function seguirOuNivel(acao) {
  if (nivelJackie() <= save.nivelVisto) { acao(); return; }
  const nivel = nivelJackie();
  const lista = NIVEIS.recompensas.filter(r => r.nivel > save.nivelVisto && r.nivel <= nivel);
  for (const r of lista) {   // bônus em dinheiro/fragmentos são entregues aqui, uma vez só
    if (r.tipo === 'dinheiro') save.dinheiro += r.valor;
    if (r.tipo === 'fragmentos') save.fragmentos += r.valor;
    if (r.tipo === 'bau') { if (r.id === 'lendario') save.bausLendarios++; else save.baus++; }
  }
  const coracoes = JACKIE.dados.baus.ganhos.nivel * (nivel - save.nivelVisto);
  save.coracoes += coracoes;
  save.nivelVisto = nivel;
  gravar();
  nivelTela = { nivel, lista, pagina: 0, coracoes };
  aposNivel = acao;
  tela = 'nivelUp';
  somNivel();
  somRaridade('epico');
}

const POR_PAGINA = 8;

function telaNivelUp() {
  fundo();
  ret(0, 0, W, H, '#000a');
  txt('SUBIU DE NÍVEL!', W / 2, 80, 46, '#f0a6ff');
  txt('NÍVEL ' + nivelTela.nivel, W / 2, 150, 72, '#fff');
  txt(`+${nivelTela.coracoes} 💔 Corações Partidos`, W / 2, 196, 18, '#ff9bc8');
  const total = nivelTela.lista.length, paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const itens = nivelTela.lista.slice(nivelTela.pagina * POR_PAGINA, (nivelTela.pagina + 1) * POR_PAGINA);
  if (!total) txt('Continue jogando para desbloquear mais coisas!', W / 2, 330, 24, '#dcb8ff', 'center', 'normal');
  itens.forEach((r, i) => {
    const y = 215 + i * 46, existe = recompensaExiste(r);
    caixa(280, y, 720, 40, '#150d24ee', existe ? '#a24bff' : '#444');
    txt('Nv ' + r.nivel, 300, y + 20, 18, '#c58bff', 'left');
    txt(textoRecompensa(r) + (existe ? '' : '  (em breve)'), 380, y + 20, 22, existe ? '#fff' : '#8a7aa5', 'left');
  });
  if (paginas > 1) txt(`${nivelTela.pagina + 1} / ${paginas}`, W / 2, 595, 16, '#9a88bb', 'center', 'normal');
  const ultima = nivelTela.pagina >= paginas - 1;
  botao(ultima ? 'CONTINUAR' : 'PRÓXIMA', W / 2 - 160, 620, 320, 60, () => {
    if (ultima) { tela = 'menu'; const a = aposNivel; aposNivel = null; if (a) a(); }
    else nivelTela.pagina++;
  });
}
